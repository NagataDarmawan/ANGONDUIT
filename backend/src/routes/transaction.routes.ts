import { Router } from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateBody } from '../middlewares/validate.middleware.js';
import { auditLogger } from '../middlewares/audit-log.middleware.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
} from '../validators/transaction.validator.js';
import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../controllers/transaction.controller.js';

const router = Router();
router.use(authenticate, auditLogger('Transaction'));

router.get('/', getTransactions);
router.post('/', validateBody(createTransactionSchema), createTransaction);
router.patch('/:id', validateBody(updateTransactionSchema), updateTransaction);
router.delete('/:id', deleteTransaction);

export default router;