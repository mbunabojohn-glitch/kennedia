import Job from '../models/Job.js';
import User from '../models/User.js';

// GET /api/stats - public site-wide counters. Counts only; no listing or
// personal data is returned.
export async function getStats(req, res) {
  const [totalJobs, categories, totalEmployers] = await Promise.all([
    Job.countDocuments(),
    Job.distinct('category'),
    User.countDocuments({ role: 'employer' }),
  ]);

  res.json({
    totalJobs,
    totalCategories: categories.length,
    totalEmployers,
  });
}
