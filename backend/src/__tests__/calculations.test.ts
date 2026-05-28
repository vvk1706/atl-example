import { calculateCost, calculateTokensPerSecond, calculatePercentile } from '../utils/calculations';
import { ModelPricing } from '../types';

describe('Calculations Utils', () => {
  describe('calculateCost', () => {
    const mockPricing: ModelPricing = {
      id: 1,
      modelName: 'gpt-4',
      inputTokenPrice: 0.00003,
      outputTokenPrice: 0.00006,
      effectiveFrom: new Date(),
      effectiveUntil: null,
      createdAt: new Date(),
    };

    it('should calculate cost correctly', () => {
      const cost = calculateCost(1000, 500, mockPricing);
      expect(cost).toBe(0.06); // (1000/1000 * 0.00003) + (500/1000 * 0.00006)
    });

    it('should handle zero tokens', () => {
      const cost = calculateCost(0, 0, mockPricing);
      expect(cost).toBe(0);
    });

    it('should round to 6 decimal places', () => {
      const cost = calculateCost(333, 333, mockPricing);
      expect(cost.toString().split('.')[1]?.length || 0).toBeLessThanOrEqual(6);
    });
  });

  describe('calculateTokensPerSecond', () => {
    it('should calculate tokens per second correctly', () => {
      const tps = calculateTokensPerSecond(1000, 2000);
      expect(tps).toBe(500); // 1000 tokens / 2 seconds
    });

    it('should return null for zero response time', () => {
      const tps = calculateTokensPerSecond(1000, 0);
      expect(tps).toBeNull();
    });

    it('should round to 2 decimal places', () => {
      const tps = calculateTokensPerSecond(333, 1000);
      expect(tps).toBe(333);
    });
  });

  describe('calculatePercentile', () => {
    it('should calculate 50th percentile correctly', () => {
      const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const p50 = calculatePercentile(data, 50);
      expect(p50).toBe(5);
    });

    it('should calculate 95th percentile correctly', () => {
      const data = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      const p95 = calculatePercentile(data, 95);
      expect(p95).toBe(10);
    });

    it('should handle empty array', () => {
      const p50 = calculatePercentile([], 50);
      expect(p50).toBe(0);
    });

    it('should handle single element array', () => {
      const p50 = calculatePercentile([5], 50);
      expect(p50).toBe(5);
    });
  });
});

// Made with Bob
