export interface Conversation {
  id: string;
  userId: string;
  title: string | null;
  createdAt: Date;
  updatedAt: Date;
  endedAt: Date | null;
  totalDurationMs: number;
  totalCost: number;
  totalTokens: number;
  messageCount: number;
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
  createdAt: Date;
  metadata: Record<string, any> | null;
}

export interface ModelPricing {
  id: number;
  modelName: string;
  inputTokenPrice: number;
  outputTokenPrice: number;
  effectiveFrom: Date;
  effectiveUntil: Date | null;
  createdAt: Date;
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

export interface ApiError {
  error: string;
  message: string;
  statusCode: number;
}

// Made with Bob
