import express from 'express';
import {
  listSavedJobs,
  saveJob,
  unsaveJob,
} from '../controllers/savedController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  jobIdParamSchema,
  savedListQuerySchema,
  validateParams,
  validateQuery,
} from '../middleware/validate.js';

const router = express.Router();

// Saved jobs are a job-seeker feature only.
router.use(requireAuth, requireRole('seeker'));

router.get('/', validateQuery(savedListQuerySchema), listSavedJobs);
router.post('/:jobId', validateParams(jobIdParamSchema), saveJob);
router.delete('/:jobId', validateParams(jobIdParamSchema), unsaveJob);

export default router;
