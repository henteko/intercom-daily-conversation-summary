import { Client, Operators } from 'intercom-client';
import { ConversationSummaryData } from '../types/intercom';
import { dateToUnixTimestamp, unixTimestampToDate } from '../utils/date';

export class IntercomService {
  private client: Client;

  constructor(accessToken: string) {
    this.client = new Client({ tokenAuth: { token: accessToken } });
  }

  async getConversationsByDateRange(
    fromDate: Date,
    toDate: Date,
    options?: {
      state?: 'open' | 'closed' | 'all';
      tags?: string[];
    }
  ): Promise<ConversationSummaryData[]> {
    const fromTimestamp = dateToUnixTimestamp(fromDate);
    const toTimestamp = dateToUnixTimestamp(toDate);

    const queryValue: any[] = [
      {
        field: 'updated_at',
        operator: Operators.GREATER_THAN,
        value: fromTimestamp,
      },
      {
        field: 'updated_at',
        operator: Operators.LESS_THAN,
        value: toTimestamp,
      },
    ];

    // Add state filter if specified
    if (options?.state && options.state !== 'all') {
      queryValue.push({
        field: 'state',
        operator: Operators.EQUALS,
        value: options.state,
      });
    }

    const searchRequest = {
      data: {
        query: {
          operator: Operators.AND,
          value: queryValue,
        },
        pagination: {
          per_page: 50,
        },
      },
    };

    try {
      const result = await this.client.conversations.search(searchRequest);
      const conversations = await this.enrichConversationsWithParts(result.conversations);

      let summaryData = conversations.map((conv) => this.convertToSummaryData(conv));

      // Filter by tags if specified
      if (options?.tags && options.tags.length > 0) {
        summaryData = summaryData.filter((conv) =>
          options.tags!.some((tag) =>
            conv.tags.some((convTag) => convTag.toLowerCase().includes(tag.toLowerCase()))
          )
        );
      }

      return summaryData;
    } catch (error) {
      throw new Error(`Failed to fetch conversations from Intercom: ${error}`);
    }
  }

  private async enrichConversationsWithParts(conversations: any[]): Promise<any[]> {
    const enrichedConversations: any[] = [];

    for (const conversation of conversations) {
      try {
        const fullConversation = await this.client.conversations.find({
          id: conversation.id,
        });
        enrichedConversations.push(fullConversation);
      } catch (error) {
        console.warn(`Failed to fetch conversation parts for ${conversation.id}:`, error);
        enrichedConversations.push(conversation);
      }
    }

    return enrichedConversations;
  }

  private convertToSummaryData(conversation: any): ConversationSummaryData {
    const messages = [];

    // Add the initial message from source
    if (conversation.source?.body) {
      const authorName =
        conversation.source.author?.name ||
        conversation.source.author?.email ||
        'User';
      messages.push({
        author: authorName,
        authorType: conversation.source.author?.type === 'admin' ? ('admin' as const) : ('user' as const),
        body: conversation.source.body,
        createdAt: unixTimestampToDate(conversation.created_at),
      });
    }

    // Add conversation parts
    if (conversation.conversation_parts?.conversation_parts) {
      for (const part of conversation.conversation_parts.conversation_parts) {
        if (part.body) {
          const authorName = part.author?.name || part.author?.email || 'Unknown';
          messages.push({
            author: authorName,
            authorType: part.author?.type === 'admin' ? ('admin' as const) : ('user' as const),
            body: part.body,
            createdAt: unixTimestampToDate(part.created_at),
          });
        }
      }
    }

    return {
      id: conversation.id,
      title: conversation.title || conversation.source?.subject || 'No title',
      state: conversation.state,
      createdAt: unixTimestampToDate(conversation.created_at),
      updatedAt: unixTimestampToDate(conversation.updated_at),
      messages,
      tags: conversation.tags?.tags?.map((tag: any) => tag.name) || [],
    };
  }
}
