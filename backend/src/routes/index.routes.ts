import { Router } from 'express';
import { sendSuccess } from '../helpers/response.helper.js';
import authRoutes from './auth.routes.js';
import platformRoutes from './platform.routes.js';
import categoryRoutes from './category.routes.js';
import assetRoutes from './asset.routes.js';
import transactionRoutes from './transaction.routes.js';
import ipoRoutes from './ipo.routes.js';
import logRoutes from './log.routes.js';
import reportRoutes from './report.routes.js';
import settingRoutes from './setting.routes.js';
import marketRoutes from './market.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  sendSuccess(res, 'AngonDuit API berjalan normal', {
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/platforms', platformRoutes);
router.use('/categories', categoryRoutes);
router.use('/assets', assetRoutes);
router.use('/transactions', transactionRoutes);
router.use('/ipos', ipoRoutes);
router.use('/logs', logRoutes);
router.use('/reports', reportRoutes);
router.use('/settings', settingRoutes);
router.use('/market', marketRoutes);

export default router;