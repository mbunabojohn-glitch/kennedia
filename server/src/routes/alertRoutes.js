import express from 'express';
import {
  createAlert,
  deleteAlert,
  listAlerts,
  updateAlert,
} from '../controllers/alertController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  alertCreateSchema,
  alertUpdateSchema,
  idParamSchema,
  validate,
  validateParams,
} from '../middleware/validate.js';

const router = express.Router();

// Job alerts are a job-seeker feature only; each route is scoped to the owner
// inside the controller.
router.use(requireAuth, requireRole('seeker'));

router
  .route('/')
  .get(listAlerts)
  .post(validate(alertCreateSchema), createAlert);

router
  .route('/:id')
  .patch(validateParams(idParamSchema), validate(alertUpdateSchema), updateAlert)
  .delete(validateParams(idParamSchema), deleteAlert);

export default router;
