import express from 'express';
import { createContactMessage } from '../controllers/contactController.js';
import { contactSchema, validate } from '../middleware/validate.js';

const router = express.Router();

// Public route - no auth required. The per-IP rate limit (5/hour) is applied
// in index.js.
router.post('/', validate(contactSchema), createContactMessage);

export default router;
