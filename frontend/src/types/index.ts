export interface Conversation {
  id: string;
  userId: string;
  title: string | null;
  createdAt: string;
  updatedAt: string;
  endedAt: string | null;
  totalDurationMs: number;
  totalCost: number;
  totalTokens: number;
  messageCount: number;
  messages?: Message[];
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  responseTimeMs: number;
  timeToFirstTokenMs: number | null;
  tokensPerSecond: number | null;
  cost: number;
  createdAt: string;
  metadata: Record<string, any> | null;
}

export interface ModelPricing {
  id: number;
  modelName: string;
  inputTokenPrice: number;
  outputTokenPrice: number;
  effectiveFrom: string;
  effectiveUntil: string | null;
  createdAt: string;
}

export interface AnalyticsOverview {
  totalConversations: number;
  totalMessages: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
  averageTokensPerMessage: number;
}

export interface ModelAnalytics {
  name: string;
  messageCount: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
}

export interface TimelineDataPoint {
  timestamp: string;
  messageCount: number;
  totalTokens: number;
  totalCost: number;
  averageResponseTime: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateConversationRequest {
  userId: string;
  title?: string;
}

export interface CreateMessageRequest {
  role: 'user' | 'assistant' | 'system';
  content: string;
  model: string;
  inputTokens: number;
  outputTokens: number;
  responseTimeMs: number;
  timeToFirstTokenMs?: number;
  metadata?: Record<string, any>;
}

// Made with Bob
