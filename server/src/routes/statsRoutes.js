import express from 'express';
import { getStats } from '../controllers/statsController.js';

const router = express.Router();

// Public: the home page counters.
router.get('/', getStats);

export default router;
