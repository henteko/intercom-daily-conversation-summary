export interface AppConfig {
  intercom: {
    accessToken: string;
    appId?: string;
  };
  gemini: {
    apiKey: string;
    model?: string;
  };
}

export interface CLIOptions {
  date?: string;
  from?: string;
  to?: string;
  format?: 'text' | 'json' | 'markdown';
  output?: string;
  tags?: string[];
  state?: 'open' | 'closed' | 'all';
}

export type OutputFormat = 'text' | 'json' | 'markdown';
