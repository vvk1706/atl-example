import pool from '../config/database';
import { Message, CreateMessageRequest } from '../types';
import { AppError } from '../middleware/errorHandler';
import { PricingService } from './pricing.service';
import { calculateCost, calculateTokensPerSecond } from '../utils/calculations';

export class MessageService {
  private pricingService: PricingService;

  constructor() {
    this.pricingService = new PricingService();
  }

  async createMessage(conversationId: string, data: CreateMessageRequest): Promise<Message> {
    const { role, content, model, inputTokens, outputTokens, responseTimeMs, timeToFirstTokenMs, metadata } = data;
    
    // Get pricing for the model
    const pricing = await this.pricingService.getPricingByModel(model);
    
    // Calculate cost and tokens per second
    const cost = calculateCost(inputTokens, outputTokens, pricing);
    const totalTokens = inputTokens + outputTokens;
    const tokensPerSecond = calculateTokensPerSecond(outputTokens, responseTimeMs);
    
    const query = `
      INSERT INTO messages (
        conversation_id, role, content, model, input_tokens, output_tokens,
        total_tokens, response_time_ms, time_to_first_token_ms, tokens_per_second,
        cost, metadata
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *
    `;
    
    const values = [
      conversationId,
      role,
      content,
      model,
      inputTokens,
      outputTokens,
      totalTokens,
      responseTimeMs,
      timeToFirstTokenMs || null,
      tokensPerSecond,
      cost,
      metadata ? JSON.stringify(metadata) : null
    ];
    
    const result = await pool.query(query, values);
    return this.mapRowToMessage(result.rows[0]);
  }

  async getMessagesByConversationId(conversationId: string): Promise<Message[]> {
    const query = `
      SELECT * FROM messages
      WHERE conversation_id = $1
      ORDER BY created_at ASC
    `;
    
    const result = await pool.query(query, [conversationId]);
    return result.rows.map(row => this.mapRowToMessage(row));
  }

  async getMessageById(id: string): Promise<Message> {
    const query = 'SELECT * FROM messages WHERE id = $1';
    const result = await pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      throw new AppError('Message not found', 404);
    }
    
    return this.mapRowToMessage(result.rows[0]);
  }

  async deleteMessage(id: string): Promise<void> {
    const result = await pool.query('DELETE FROM messages WHERE id = $1', [id]);
    
    if (result.rowCount === 0) {
      throw new AppError('Message not found', 404);
    }
  }

  private mapRowToMessage(row: any): Message {
    return {
      id: row.id,
      conversationId: row.conversation_id,
      role: row.role,
      content: row.content,
      model: row.model,
      inputTokens: row.input_tokens,
      outputTokens: row.output_tokens,
      totalTokens: row.total_tokens,
      responseTimeMs: row.response_time_ms,
      timeToFirstTokenMs: row.time_to_first_token_ms,
      tokensPerSecond: row.tokens_per_second ? parseFloat(row.tokens_per_second) : null,
      cost: parseFloat(row.cost),
      createdAt: row.created_at,
      metadata: row.metadata
    };
  }
}

// Made with Bob
