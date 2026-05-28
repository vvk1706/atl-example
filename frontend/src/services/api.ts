import axios from 'axios';
import type {
  Conversation,
  Message,
  ModelPricing,
  AnalyticsOverview,
  ModelAnalytics,
  TimelineDataPoint,
  PaginatedResponse,
  CreateConversationRequest,
  CreateMessageRequest,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Conversations
export const conversationsApi = {
  create: (data: CreateConversationRequest) =>
    api.post<Conversation>('/conversations', data),
  
  getAll: (params?: { page?: number; limit?: number; userId?: string }) =>
    api.get<PaginatedResponse<Conversation>>('/conversations', { params }),
  
  getById: (id: string) =>
    api.get<Conversation>(`/conversations/${id}`),
  
  delete: (id: string) =>
    api.delete(`/conversations/${id}`),
  
  end: (id: string) =>
    api.patch<Conversation>(`/conversations/${id}/end`),
};

// Messages
export const messagesApi = {
  create: (conversationId: string, data: CreateMessageRequest) =>
    api.post<Message>(`/conversations/${conversationId}/messages`, data),
  
  getByConversation: (conversationId: string) =>
    api.get<Message[]>(`/conversations/${conversationId}/messages`),
  
  delete: (conversationId: string, messageId: string) =>
    api.delete(`/conversations/${conversationId}/messages/${messageId}`),
};

// Analytics
export const analyticsApi = {
  getOverview: (params?: { startDate?: string; endDate?: string; userId?: string }) =>
    api.get<AnalyticsOverview>('/analytics/overview', { params }),
  
  getModels: (params?: { startDate?: string; endDate?: string; userId?: string }) =>
    api.get<{ models: ModelAnalytics[] }>('/analytics/models', { params }),
  
  getTimeline: (params?: { 
    interval?: 'hour' | 'day' | 'week'; 
    startDate?: string; 
    endDate?: string; 
    userId?: string;
  }) =>
    api.get<{ timeline: TimelineDataPoint[] }>('/analytics/timeline', { params }),
};

// Pricing
export const pricingApi = {
  getAll: () =>
    api.get<ModelPricing[]>('/pricing/models'),
  
  createOrUpdate: (data: { 
    modelName: string; 
    inputTokenPrice: number; 
    outputTokenPrice: number;
  }) =>
    api.post<ModelPricing>('/pricing/models', data),
};

export default api;

// Made with Bob
