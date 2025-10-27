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

Please analyze the following ${conversationCount} customer support conversations and provide a comprehensive daily summary in ${language}.

${conversationsText}

Please provide your analysis in the following JSON format:
{
  "summary": "A comprehensive summary of the day's conversations (2-3 paragraphs)",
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
- Summary should be concise but comprehensive
- Key topics should highlight the main themes discussed, with references to the conversation IDs where these topics appear
- Urgent issues should identify critical problems requiring immediate attention, with conversation IDs
- Trends should identify patterns or recurring themes, with conversation IDs showing the pattern
- For each topic/issue/trend, include the conversation IDs (from the "ID:" field above) that are relevant to that item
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

      // Helper function to normalize topic items
      const normalizeTopicArray = (arr: any[]): Array<{ topic: string; conversationIds: string[] }> => {
        if (!Array.isArray(arr)) return [];

        return arr.map((item) => {
          // If item is a string, convert to object format
          if (typeof item === 'string') {
            return { topic: item, conversationIds: [] };
          }
          // If item is already an object, ensure it has the right structure
          return {
            topic: item.topic || String(item),
            conversationIds: Array.isArray(item.conversationIds) ? item.conversationIds : [],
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
