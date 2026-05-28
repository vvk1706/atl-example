import { Request, Response } from 'express';
import { AnalyticsService } from '../services/analytics.service';
import { asyncHandler } from '../middleware/errorHandler';

const analyticsService = new AnalyticsService();

export const getOverview = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, userId } = req.query;
  
  const overview = await analyticsService.getOverview(
    startDate as string | undefined,
    endDate as string | undefined,
    userId as string | undefined
  );
  
  res.json(overview);
});

export const getModelAnalytics = asyncHandler(async (req: Request, res: Response) => {
  const { startDate, endDate, userId } = req.query;
  
  const models = await analyticsService.getModelAnalytics(
    startDate as string | undefined,
    endDate as string | undefined,
    userId as string | undefined
  );
  
  res.json({ models });
});

export const getTimeline = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { interval, startDate, endDate, userId } = req.query;
  
  const validInterval = (interval as string) || 'day';
  if (!['hour', 'day', 'week'].includes(validInterval)) {
    res.status(400).json({ error: 'Invalid interval. Must be hour, day, or week' });
    return;
  }
  
  const timeline = await analyticsService.getTimeline(
    validInterval as 'hour' | 'day' | 'week',
    startDate as string | undefined,
    endDate as string | undefined,
    userId as string | undefined
  );
  
  res.json({ timeline });
});

// Made with Bob
