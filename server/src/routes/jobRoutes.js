import express from 'express';
import { listJobApplications } from '../controllers/applicationController.js';
import {
  createJob,
  deleteJob,
  getJob,
  listJobs,
  listMyJobs,
  updateJob,
} from '../controllers/jobController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import {
  idParamSchema,
  jobApplicationsQuerySchema,
  jobListQuerySchema,
  jobSchema,
  jobUpdateSchema,
  myJobsQuerySchema,
  validate,
  validateParams,
  validateQuery,
} from '../middleware/validate.js';

const router = express.Router();

// Must be registered before "/:id" so "mine" is not read as an id.
router.get(
  '/mine',
  requireAuth,
  requireRole('employer'),
  validateQuery(myJobsQuerySchema),
  listMyJobs,
);

// The applicants for one job - only the employer who posted it.
router.get(
  '/:id/applications',
  requireAuth,
  requireRole('employer'),
  validateParams(idParamSchema),
  validateQuery(jobApplicationsQuerySchema),
  listJobApplications,
);

router
  .route('/')
  .get(validateQuery(jobListQuerySchema), listJobs)
  .post(requireAuth, requireRole('employer'), validate(jobSchema), createJob);

router
  .route('/:id')
  .get(validateParams(idParamSchema), getJob)
  .put(
    requireAuth,
    requireRole('employer'),
    validateParams(idParamSchema),
    validate(jobUpdateSchema),
    updateJob,
  )
  .delete(
    requireAuth,
    requireRole('employer'),
    validateParams(idParamSchema),
    deleteJob,
  );

export default router;
