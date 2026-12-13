import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import * as marketController from '../controllers/market.controller.js';

const router = Router();

router.use(authenticate);

router.get('/chart', marketController.getMarketChart);
router.get('/directory', marketController.getMarketDirectory);

export default router;