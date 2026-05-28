import pool from '../config/database';
import { AnalyticsOverview, ModelAnalytics, TimelineDataPoint } from '../types';

export class AnalyticsService {
  async getOverview(
    startDate?: string,
    endDate?: string,
    userId?: string
  ): Promise<AnalyticsOverview> {
    let whereClause = '';
    const params: any[] = [];
    let paramIndex = 1;

    if (startDate || endDate || userId) {
      const conditions: string[] = [];
      
      if (startDate) {
        conditions.push(`c.created_at >= $${paramIndex++}`);
        params.push(startDate);
      }
      
      if (endDate) {
        conditions.push(`c.created_at <= $${paramIndex++}`);
        params.push(endDate);
      }
      
      if (userId) {
        conditions.push(`c.user_id = $${paramIndex++}`);
        params.push(userId);
      }
      
      whereClause = 'WHERE ' + conditions.join(' AND ');
    }

    const query = `
      SELECT 
        COUNT(DISTINCT c.id) as total_conversations,
        COUNT(m.id) as total_messages,
        COALESCE(SUM(m.total_tokens), 0) as total_tokens,
        COALESCE(SUM(m.cost), 0) as total_cost,
        COALESCE(AVG(m.response_time_ms), 0) as average_response_time,
        COALESCE(AVG(m.total_tokens), 0) as average_tokens_per_message
      FROM conversations c
      LEFT JOIN messages m ON c.id = m.conversation_id
      ${whereClause}
    `;

    const result = await pool.query(query, params);
    const row = result.rows[0];

    return {
      totalConversations: parseInt(row.total_conversations),
      totalMessages: parseInt(row.total_messages),
      totalTokens: parseInt(row.total_tokens),
      totalCost: parseFloat(row.total_cost),
      averageResponseTime: parseFloat(row.average_response_time),
      averageTokensPerMessage: parseFloat(row.average_tokens_per_message)
    };
  }

  async getModelAnalytics(
    startDate?: string,
    endDate?: string,
    userId?: string
  ): Promise<ModelAnalytics[]> {
    let whereClause = '';
    const params: any[] = [];
    let paramIndex = 1;

    if (startDate || endDate || userId) {
      const conditions: string[] = [];
      
      if (startDate) {
        conditions.push(`m.created_at >= $${paramIndex++}`);
        params.push(startDate);
      }
      
      if (endDate) {
        conditions.push(`m.created_at <= $${paramIndex++}`);
        params.push(endDate);
      }
      
      if (userId) {
        conditions.push(`c.user_id = $${paramIndex++}`);
        params.push(userId);
      }
      
      whereClause = 'WHERE ' + conditions.join(' AND ');
    }

    const query = `
      SELECT 
        m.model as name,
        COUNT(m.id) as message_count,
        COALESCE(SUM(m.total_tokens), 0) as total_tokens,
        COALESCE(SUM(m.cost), 0) as total_cost,
        COALESCE(AVG(m.response_time_ms), 0) as average_response_time
      FROM messages m
      JOIN conversations c ON m.conversation_id = c.id
      ${whereClause}
      GROUP BY m.model
      ORDER BY total_cost DESC
    `;

    const result = await pool.query(query, params);

    return result.rows.map(row => ({
      name: row.name,
      messageCount: parseInt(row.message_count),
      totalTokens: parseInt(row.total_tokens),
      totalCost: parseFloat(row.total_cost),
      averageResponseTime: parseFloat(row.average_response_time)
    }));
  }

  async getTimeline(
    interval: 'hour' | 'day' | 'week',
    startDate?: string,
    endDate?: string,
    userId?: string
  ): Promise<TimelineDataPoint[]> {
    let truncFunction: string;
    switch (interval) {
      case 'hour':
        truncFunction = "date_trunc('hour', m.created_at)";
        break;
      case 'day':
        truncFunction = "date_trunc('day', m.created_at)";
        break;
      case 'week':
        truncFunction = "date_trunc('week', m.created_at)";
        break;
      default:
        truncFunction = "date_trunc('day', m.created_at)";
    }

    let whereClause = '';
    const params: any[] = [];
    let paramIndex = 1;

    if (startDate || endDate || userId) {
      const conditions: string[] = [];
      
      if (startDate) {
        conditions.push(`m.created_at >= $${paramIndex++}`);
        params.push(startDate);
      }
      
      if (endDate) {
        conditions.push(`m.created_at <= $${paramIndex++}`);
        params.push(endDate);
      }
      
      if (userId) {
        conditions.push(`c.user_id = $${paramIndex++}`);
        params.push(userId);
      }
      
      whereClause = 'WHERE ' + conditions.join(' AND ');
    }

    const query = `
      SELECT 
        ${truncFunction} as timestamp,
        COUNT(m.id) as message_count,
        COALESCE(SUM(m.total_tokens), 0) as total_tokens,
        COALESCE(SUM(m.cost), 0) as total_cost,
        COALESCE(AVG(m.response_time_ms), 0) as average_response_time
      FROM messages m
      JOIN conversations c ON m.conversation_id = c.id
      ${whereClause}
      GROUP BY timestamp
      ORDER BY timestamp ASC
    `;

    const result = await pool.query(query, params);

    return result.rows.map(row => ({
      timestamp: row.timestamp.toISOString(),
      messageCount: parseInt(row.message_count),
      totalTokens: parseInt(row.total_tokens),
      totalCost: parseFloat(row.total_cost),
      averageResponseTime: parseFloat(row.average_response_time)
    }));
  }
}

// Made with Bob
