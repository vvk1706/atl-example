import { Request, Response } from 'express';
import { PricingService } from '../services/pricing.service';
import { asyncHandler } from '../middleware/errorHandler';

const pricingService = new PricingService();

export const getAllPricing = asyncHandler(async (_req: Request, res: Response) => {
  const pricing = await pricingService.getAllPricing();
  res.json(pricing);
});

export const createOrUpdatePricing = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { modelName, inputTokenPrice, outputTokenPrice } = req.body;
  
  if (!modelName || inputTokenPrice === undefined || outputTokenPrice === undefined) {
    res.status(400).json({
      error: 'Missing required fields: modelName, inputTokenPrice, outputTokenPrice'
    });
    return;
  }
  
  const pricing = await pricingService.createOrUpdatePricing(
    modelName,
    inputTokenPrice,
    outputTokenPrice
  );
  
  res.status(201).json(pricing);
});

// Made with Bob
