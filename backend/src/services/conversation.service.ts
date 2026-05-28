import pool from '../config/database';
import { Conversation, CreateConversationRequest, PaginatedResponse } from '../types';
import { AppError } from '../middleware/errorHandler';

export class ConversationService {
  async createConversation(data: CreateConversationRequest): Promise<Conversation> {
    const { userId, title } = data;
    
    const query = `
      INSERT INTO conversations (user_id, title)
      VALUES ($1, $2)
      RETURNING *
    `;
    
    const result = await pool.query(query, [userId, title || null]);
    return this.mapRowToConversation(result.rows[0]);
  }

  async getConversationById(id: string): Promise<Conversation> {
    const query = 'SELECT * FROM conversations WHERE id = $1';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      throw new AppError('Conversation not found', 404);
    }
    
    return this.mapRowToConversation(result.rows[0]);
  }

  async getConversations(
    page: number = 1,
    limit: number = 20,
    userId?: string
  ): Promise<PaginatedResponse<Conversation>> {
    const offset = (page - 1) * limit;
    
    let query = 'SELECT * FROM conversations';
    let countQuery = 'SELECT COUNT(*) FROM conversations';
    const params: any[] = [];
    
    if (userId) {
      query += ' WHERE user_id = $1';
      countQuery += ' WHERE user_id = $1';
      params.push(userId);
    }
    
    query += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);
    
    const [dataResult, countResult] = await Promise.all([
      pool.query(query, params),
      pool.query(countQuery, userId ? [userId] : [])
    ]);
    
    const total = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(total / limit);
    
    return {
      data: dataResult.rows.map(row => this.mapRowToConversation(row)),
      total,
      page,
      limit,
      totalPages
    };
  }

  async deleteConversation(id: string): Promise<void> {
    const result = await pool.query('DELETE FROM conversations WHERE id = $1', [id]);
    
    if (result.rowCount === 0) {
      throw new AppError('Conversation not found', 404);
    }
  }

  async endConversation(id: string): Promise<Conversation> {
    const conversation = await this.getConversationById(id);
    
    if (conversation.endedAt) {
      throw new AppError('Conversation already ended', 400);
    }
    
    const duration = Date.now() - new Date(conversation.createdAt).getTime();
    
    const query = `
      UPDATE conversations
      SET ended_at = CURRENT_TIMESTAMP, total_duration_ms = $1
      WHERE id = $2
      RETURNING *
    `;
    
    const result = await pool.query(query, [duration, id]);
    return this.mapRowToConversation(result.rows[0]);
  }

  private mapRowToConversation(row: any): Conversation {
    return {
      id: row.id,
      userId: row.user_id,
      title: row.title,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      endedAt: row.ended_at,
      totalDurationMs: row.total_duration_ms,
      totalCost: parseFloat(row.total_cost),
      totalTokens: row.total_tokens,
      messageCount: row.message_count
    };
  }
}

// Made with Bob
