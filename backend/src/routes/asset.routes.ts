import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  createAssetSchema,
  updateAssetSchema,
} from '../validators/asset.validator.js';
import {
  getAssets,
  getAssetDetail,
  createAsset,
  updateAsset,
  deleteAsset,
  syncAssetPrices,
} from '../controllers/asset.controller.js';

const router = Router();
router.use(authenticate, auditLogger('Asset'));

router.get('/', getAssets);
router.post('/sync-prices', syncAssetPrices);
router.get('/:id', getAssetDetail);
router.post('/', validateBody(createAssetSchema), createAsset);
router.patch('/:id', validateBody(updateAssetSchema), updateAsset);
router.delete('/:id', deleteAsset);

export default router;