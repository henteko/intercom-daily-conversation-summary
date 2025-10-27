export interface GeminiSummaryRequest {
  conversations: Array<{
    id: string;
    title: string;
    messages: Array<{
      author: string;
      body: string;
    }>;
  }>;
  options?: {
    language?: string;
    maxLength?: number;
    focusPoints?: string[];
  };
}

export interface TopicItem {
  topic: string;
  conversationIds: string[];
}

export interface GeminiSummaryResponse {
  summary: string;
  keyTopics: TopicItem[];
  urgentIssues: TopicItem[];
  trends: TopicItem[];
  generatedAt: Date;
}

export interface GeminiConfig {
  apiKey: string;
  model?: string;
  temperature?: number;
  maxOutputTokens?: number;
}
