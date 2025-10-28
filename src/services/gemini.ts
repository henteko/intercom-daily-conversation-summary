import { GoogleGenerativeAI } from '@google/generative-ai';
import { GeminiSummaryResponse, GeminiConfig } from '../types/gemini';
import { ConversationSummaryData } from '../types/intercom';

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: string;

  constructor(config: GeminiConfig) {
    this.genAI = new GoogleGenerativeAI(config.apiKey);
    this.model = config.model || 'gemini-2.5-pro';
  }

  async generateSummary(
    conversations: ConversationSummaryData[],
    options?: {
      language?: string;
      maxLength?: number;
      focusPoints?: string[];
    }
  ): Promise<GeminiSummaryResponse> {
    if (conversations.length === 0) {
      return {
        summary: 'No conversations found for the specified date range.',
        keyTopics: [],
        urgentIssues: [],
        trends: [],
        generatedAt: new Date(),
      };
    }

    const prompt = this.buildPrompt(conversations, options);

    try {
      const model = this.genAI.getGenerativeModel({ model: this.model });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      return this.parseResponse(text);
    } catch (error) {
      throw new Error(`Failed to generate summary with Gemini: ${error}`);
    }
  }

  private buildPrompt(
    conversations: ConversationSummaryData[],
    options?: {
      language?: string;
      maxLength?: number;
      focusPoints?: string[];
    }
  ): string {
    const language = options?.language || 'Japanese';
    const conversationCount = conversations.length;
    const conversationsText = this.formatConversationsForPrompt(conversations);

    let prompt = `You are a helpful assistant that analyzes customer support conversations and creates daily summaries.

Please analyze the following ${conversationCount} conversations.

**CRITICAL FILTERING REQUIREMENT:**
You MUST ONLY include INBOUND customer support inquiries from existing product users or customers who need help.
EXCLUDE ALL of the following:
- Outbound sales/marketing emails or cold outreach
- Webinar invitations or event promotions
- Partnership proposals or business development inquiries
- Recruitment or job-related messages
- Newsletter subscriptions or marketing content
- Internal team communications or DMs
- Test messages or automated system messages
- Any message that is NOT a customer seeking support/help with your product

After strictly filtering, provide a comprehensive daily summary in ${language} of ONLY the genuine customer support inquiries.

${conversationsText}

Please provide your analysis in the following JSON format:
{
  "summary": "A comprehensive summary of the day's customer support inquiries (2-3 paragraphs). If there are no genuine customer support inquiries after filtering, state this explicitly.",
  "keyTopics": [
    {"topic": "topic description", "conversationIds": ["conv_id_1", "conv_id_2"]},
    ...
  ],
  "urgentIssues": [
    {"topic": "urgent issue description", "conversationIds": ["conv_id_1"]},
    ...
  ],
  "trends": [
    {"topic": "trend description", "conversationIds": ["conv_id_1", "conv_id_2"]},
    ...
  ]
}

Guidelines:
- **CRITICAL: This is a CUSTOMER SUPPORT summary. Only analyze INBOUND support requests from existing customers/users.**
- **EXCLUDE ALL outbound messages:** sales emails, marketing campaigns, webinar invitations, partnership proposals, recruitment messages
- **EXCLUDE ALL non-support inquiries:** Even if from external parties, exclude anything not asking for product support
- A valid customer support inquiry MUST:
  - Be from an existing customer or product user (not a sales prospect)
  - Ask for help, report a problem, or request information about the product
  - Seek technical support, account assistance, or product guidance
- Valid examples: "How do I migrate my plan?", "I'm getting an error when...", "Can you help me understand this feature?", "I want to cancel my subscription"
- Invalid examples: "Would you like to try our service?", "Invitation to our webinar", "Partnership opportunity", "We offer M&A services"
- Summary should focus ONLY on actual customer support needs and issues
- If after filtering there are fewer than 3 genuine support inquiries, explicitly state the actual count
- Key topics, urgent issues, and trends should ONLY include customer support themes
- **IMPORTANT: Each conversation ID should appear only ONCE across all topics/issues/trends. Remove any duplicate conversation IDs.**
- For each topic/issue/trend, list only unique, relevant conversation IDs
- All text should be in ${language}`;

    if (options?.focusPoints && options.focusPoints.length > 0) {
      prompt += `\n- Pay special attention to: ${options.focusPoints.join(', ')}`;
    }

    if (options?.maxLength) {
      prompt += `\n- Keep the summary under ${options.maxLength} words`;
    }

    return prompt;
  }

  private formatConversationsForPrompt(conversations: ConversationSummaryData[]): string {
    const formattedConversations = conversations.map((conv, index) => {
      const messagesText = conv.messages
        .map((msg) => `  [${msg.authorType}] ${msg.author}: ${msg.body}`)
        .join('\n');

      return `
Conversation #${index + 1}
ID: ${conv.id}
Title: ${conv.title}
State: ${conv.state}
Tags: ${conv.tags.join(', ') || 'None'}
Created: ${conv.createdAt.toISOString()}
Updated: ${conv.updatedAt.toISOString()}

Messages:
${messagesText}
`;
    });

    return formattedConversations.join('\n---\n');
  }

  private parseResponse(text: string): GeminiSummaryResponse {
    try {
      // Remove markdown code blocks if present (```json ... ``` or ``` ... ```)
      let cleanedText = text.replace(/```(?:json)?\s*/g, '').replace(/```/g, '');

      // Try to extract JSON from the response
      const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]);

      // Helper function to normalize topic items and remove duplicate conversation IDs
      const normalizeTopicArray = (arr: any[]): Array<{ topic: string; conversationIds: string[] }> => {
        if (!Array.isArray(arr)) return [];

        return arr.map((item): { topic: string; conversationIds: string[] } => {
          // If item is a string, convert to object format
          if (typeof item === 'string') {
            return { topic: item, conversationIds: [] };
          }
          // If item is already an object, ensure it has the right structure
          const conversationIds = Array.isArray(item.conversationIds) ? item.conversationIds : [];
          // Remove duplicates from conversation IDs within each topic
          const stringIds = conversationIds.map((id: any) => String(id));
          const uniqueConversationIds: string[] = Array.from(new Set(stringIds));

          return {
            topic: item.topic || String(item),
            conversationIds: uniqueConversationIds,
          };
        });
      };

      return {
        summary: parsed.summary || 'No summary generated',
        keyTopics: normalizeTopicArray(parsed.keyTopics),
        urgentIssues: normalizeTopicArray(parsed.urgentIssues),
        trends: normalizeTopicArray(parsed.trends),
        generatedAt: new Date(),
      };
    } catch (error) {
      // Fallback: if JSON parsing fails, use the text as summary
      console.warn('Failed to parse Gemini response as JSON, using raw text');
      return {
        summary: text,
        keyTopics: [],
        urgentIssues: [],
        trends: [],
        generatedAt: new Date(),
      };
    }
  }
}
