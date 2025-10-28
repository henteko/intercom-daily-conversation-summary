import { IntercomService } from '../services/intercom';
import { GeminiService } from '../services/gemini';
import { AppConfig, CLIOptions } from '../types/config';
import { GeminiSummaryResponse } from '../types/gemini';
import { getDateRange, formatDate } from '../utils/date';

export class SummaryController {
  private intercomService: IntercomService;
  private geminiService: GeminiService;

  constructor(config: AppConfig) {
    this.intercomService = new IntercomService(config.intercom.accessToken);
    this.geminiService = new GeminiService({
      apiKey: config.gemini.apiKey,
      model: config.gemini.model,
    });
  }

  async generateDailySummary(options: CLIOptions): Promise<GeminiSummaryResponse> {
    try {
      // Parse date range
      const dateRange = getDateRange(options.from, options.to, options.date, options.hours);

      console.log(
        `Fetching conversations from ${formatDate(dateRange.from)} to ${formatDate(dateRange.to)}...`
      );

      // Fetch conversations from Intercom
      const conversations = await this.intercomService.getConversationsByDateRange(
        dateRange.from,
        dateRange.to,
        {
          state: options.state,
          tags: options.tags,
        }
      );

      console.log(`Found ${conversations.length} conversations.`);

      if (conversations.length === 0) {
        console.log('No conversations found for the specified criteria.');
        return {
          summary: 'No conversations found for the specified date range and filters.',
          keyTopics: [],
          urgentIssues: [],
          trends: [],
          generatedAt: new Date(),
        };
      }

      // Generate summary using Gemini
      console.log('Generating summary with Gemini AI...');
      const summary = await this.geminiService.generateSummary(conversations, {
        language: 'Japanese',
      });

      console.log('Summary generated successfully.');

      return summary;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to generate daily summary: ${error.message}`);
      }
      throw new Error('Failed to generate daily summary: Unknown error');
    }
  }

  async getConversationsCount(options: CLIOptions): Promise<number> {
    try {
      const dateRange = getDateRange(options.from, options.to, options.date, options.hours);

      const conversations = await this.intercomService.getConversationsByDateRange(
        dateRange.from,
        dateRange.to,
        {
          state: options.state,
          tags: options.tags,
        }
      );

      return conversations.length;
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to count conversations: ${error.message}`);
      }
      throw new Error('Failed to count conversations: Unknown error');
    }
  }
}
