import { ModelPricing } from '../types';

/**
 * Calculate the cost of tokens based on model pricing
 */
export const calculateCost = (
  inputTokens: number,
  outputTokens: number,
  pricing: ModelPricing
): number => {
  const inputCost = (inputTokens / 1000) * pricing.inputTokenPrice;
  const outputCost = (outputTokens / 1000) * pricing.outputTokenPrice;
  return Number((inputCost + outputCost).toFixed(6));
};

/**
 * Calculate tokens per second
 */
export const calculateTokensPerSecond = (
  outputTokens: number,
  responseTimeMs: number
): number | null => {
  if (responseTimeMs === 0) return null;
  return Number(((outputTokens / responseTimeMs) * 1000).toFixed(2));
};

/**
 * Calculate percentile from sorted array
 */
export const calculatePercentile = (sortedArray: number[], percentile: number): number => {
  if (sortedArray.length === 0) return 0;
  const index = Math.ceil((percentile / 100) * sortedArray.length) - 1;
  return sortedArray[Math.max(0, index)];
};

/**
 * Format duration in milliseconds to human-readable string
 */
export const formatDuration = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};

/**
 * Validate message role
 */
export const isValidRole = (role: string): role is 'user' | 'assistant' | 'system' => {
  return ['user', 'assistant', 'system'].includes(role);
};

// Made with Bob
