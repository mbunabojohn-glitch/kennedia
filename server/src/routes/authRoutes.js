import express from 'express';
import {
  google,
  login,
  logout,
  me,
  signup,
  updateMe,
} from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import {
  googleSchema,
  loginSchema,
  profileUpdateSchema,
  signupSchema,
  validate,
} from '../middleware/validate.js';

const router = express.Router();

router.post('/signup', validate(signupSchema), signup);
router.post('/login', validate(loginSchema), login);
router.post('/google', validate(googleSchema), google);
router.post('/logout', logout);
router.get('/me', requireAuth, me);
router.patch('/me', requireAuth, validate(profileUpdateSchema), updateMe);

export default router;
