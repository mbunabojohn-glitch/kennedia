import express from 'express';
import {
  deleteMyTalentProfile,
  getMyTalentProfile,
  updateMyTalentConsent,
} from '../controllers/talentController.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { talentConsentSchema, validate } from '../middleware/validate.js';

const router = express.Router();

// The pool is private: only the seeker who owns an entry can reach it, and the
// routes are seeker-only. There is no endpoint that exposes another person's
// entry, and none that exposes the pool to employers.
router.use(requireAuth);
router.use(requireRole('seeker'));

router.get('/me', getMyTalentProfile);
router.patch('/me/consent', validate(talentConsentSchema), updateMyTalentConsent);
router.delete('/me', deleteMyTalentProfile);

export default router;
