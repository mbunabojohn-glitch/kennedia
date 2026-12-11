import express from 'express';
import {
  listMyApplications,
  startApplication,
  submitApplication,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { handleCvUpload } from '../middleware/upload.js';
import {
  applicationStartSchema,
  applicationStatusSchema,
  applicationSubmitSchema,
  idParamSchema,
  myApplicationsQuerySchema,
  validate,
  validateParams,
  validateQuery,
} from '../middleware/validate.js';

const router = express.Router();

router.use(requireAuth);

router.get(
  '/mine',
  requireRole('seeker'),
  validateQuery(myApplicationsQuerySchema),
  listMyApplications,
);
router.post(
  '/start',
  requireRole('seeker'),
  validate(applicationStartSchema),
  startApplication,
);
router.post(
  '/submit',
  requireRole('seeker'),
  handleCvUpload,
  validate(applicationSubmitSchema),
  submitApplication,
);
router.patch(
  '/:id/status',
  requireRole('employer'),
  validateParams(idParamSchema),
  validate(applicationStatusSchema),
  updateApplicationStatus,
);

export default router;
