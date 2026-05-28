import { Router } from 'express';
import * as analyticsController from '../controllers/analytics.controller';

const router = Router();

router.get('/overview', analyticsController.getOverview);
router.get('/models', analyticsController.getModelAnalytics);
router.get('/timeline', analyticsController.getTimeline);

export default router;

// Made with Bob
