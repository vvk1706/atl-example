import { Router } from 'express';
import * as pricingController from '../controllers/pricing.controller';

const router = Router();

router.get('/models', pricingController.getAllPricing);
router.post('/models', pricingController.createOrUpdatePricing);

export default router;

// Made with Bob
