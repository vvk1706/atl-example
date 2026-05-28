import pool from '../config/database';
import { ModelPricing } from '../types';
import { AppError } from '../middleware/errorHandler';

export class PricingService {
  async getPricingByModel(modelName: string): Promise<ModelPricing> {
    const query = `
      SELECT * FROM model_pricing
      WHERE model_name = $1
      AND (effective_until IS NULL OR effective_until > CURRENT_TIMESTAMP)
      ORDER BY effective_from DESC
      LIMIT 1
    `;
    
    const result = await pool.query(query, [modelName]);
    
    if (result.rows.length === 0) {
      throw new AppError(`Pricing not found for model: ${modelName}`, 404);
    }
    
    return this.mapRowToPricing(result.rows[0]);
  }

  async getAllPricing(): Promise<ModelPricing[]> {
    const query = `
      SELECT DISTINCT ON (model_name) *
      FROM model_pricing
      WHERE effective_until IS NULL OR effective_until > CURRENT_TIMESTAMP
      ORDER BY model_name, effective_from DESC
    `;
    
    const result = await pool.query(query);
    return result.rows.map(row => this.mapRowToPricing(row));
  }

  async createOrUpdatePricing(
    modelName: string,
    inputTokenPrice: number,
    outputTokenPrice: number
  ): Promise<ModelPricing> {
    // End current pricing if exists
    await pool.query(
      `UPDATE model_pricing 
       SET effective_until = CURRENT_TIMESTAMP 
       WHERE model_name = $1 AND effective_until IS NULL`,
      [modelName]
    );
    
    // Insert new pricing
    const query = `
      INSERT INTO model_pricing (model_name, input_token_price, output_token_price)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await pool.query(query, [modelName, inputTokenPrice, outputTokenPrice]);
    return this.mapRowToPricing(result.rows[0]);
  }

  private mapRowToPricing(row: any): ModelPricing {
    return {
      id: row.id,
      modelName: row.model_name,
      inputTokenPrice: parseFloat(row.input_token_price),
      outputTokenPrice: parseFloat(row.output_token_price),
      effectiveFrom: row.effective_from,
      effectiveUntil: row.effective_until,
      createdAt: row.created_at
    };
  }
}

// Made with Bob
