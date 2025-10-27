export interface IntercomConversation {
  id: string;
  created_at: number;
  updated_at: number;
  waiting_since: number | null;
  snoozed_until: number | null;
  source: {
    type: string;
    id: string;
    delivered_as: string;
    subject: string;
    body: string;
    author: {
      type: string;
      id: string;
      name: string;
      email: string;
    };
  };
  contacts: {
    type: string;
    contacts: Array<{
      type: string;
      id: string;
    }>;
  };
  teammates: {
    type: string;
    teammates: Array<{
      type: string;
      id: string;
    }>;
  };
  title: string;
  state: 'open' | 'closed' | 'snoozed';
  read: boolean;
  priority: 'priority' | 'not_priority';
  admin_assignee_id: string | null;
  team_assignee_id: string | null;
  tags: {
    type: string;
    tags: Array<{
      type: string;
      id: string;
      name: string;
    }>;
  };
  conversation_parts?: {
    type: string;
    conversation_parts: ConversationPart[];
    total_count: number;
  };
}

export interface ConversationPart {
  id: string;
  type: string;
  part_type: string;
  body: string;
  created_at: number;
  updated_at: number;
  notified_at: number;
  author: {
    type: string;
    id: string;
    name?: string;
    email?: string;
  };
  attachments?: Array<{
    type: string;
    name: string;
    url: string;
    content_type: string;
    filesize: number;
  }>;
}

export interface IntercomSearchResult {
  type: string;
  conversations: IntercomConversation[];
  total_count: number;
  pages: {
    type: string;
    page: number;
    per_page: number;
    total_pages: number;
  };
}

export interface IntercomSearchQuery {
  query: {
    operator: 'AND' | 'OR';
    value: Array<{
      field: string;
      operator: string;
      value: string | number;
    }>;
  };
  pagination?: {
    per_page?: number;
    page?: number;
  };
}

export interface ConversationSummaryData {
  id: string;
  title: string;
  state: string;
  createdAt: Date;
  updatedAt: Date;
  messages: Array<{
    author: string;
    authorType: 'user' | 'admin';
    body: string;
    createdAt: Date;
  }>;
  tags: string[];
}
