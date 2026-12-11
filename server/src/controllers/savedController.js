import mongoose from 'mongoose';
import Job from '../models/Job.js';
import SavedJob from '../models/SavedJob.js';

const PAGE_SIZE = 12;

// The job fields the saved list needs to render a card. This is a whitelist,
// so it can never carry the AI-derived application fields (cvScore,
// matchedSkills, missingSkills, cvReason, score) into a seeker-facing response.
const CARD_FIELDS =
  'title company location jobType category salaryMin salaryMax createdAt';

// GET /api/saved - the signed-in seeker's bookmarks, newest first.
// ?ids=1 returns just the saved job ids, which the client uses to show the
// bookmark state on job cards without loading every saved job.
export async function listSavedJobs(req, res) {
  const { page, ids } = req.validatedQuery;

  if (ids) {
    const saved = await SavedJob.find({ user: req.user._id }).select('job');
    return res.json({ ids: saved.map((item) => String(item.job)) });
  }

  const [total, savedJobs] = await Promise.all([
    SavedJob.countDocuments({ user: req.user._id }),
    SavedJob.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('job', CARD_FIELDS),
  ]);

  res.json({
    // A saved job whose listing was removed is skipped rather than shown empty.
    savedJobs: savedJobs
      .filter((saved) => saved.job)
      .map((saved) => ({
        _id: saved._id,
        savedAt: saved.createdAt,
        job: saved.job,
      })),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(Math.ceil(total / PAGE_SIZE), 1),
  });
}

// POST /api/saved/:jobId - save a job. Idempotent: saving twice is a no-op.
export async function saveJob(req, res) {
  const { jobId } = req.params;

  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const job = await Job.findById(jobId).select('_id');
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const saved = await SavedJob.findOneAndUpdate(
    { user: req.user._id, job: job._id },
    { $setOnInsert: { user: req.user._id, job: job._id } },
    { upsert: true, returnDocument: 'after' },
  );

  res.status(201).json({ saved: true, jobId: String(saved.job) });
}

// DELETE /api/saved/:jobId - remove a bookmark. Idempotent: un-saving a job
// that is not saved still succeeds.
export async function unsaveJob(req, res) {
  const { jobId } = req.params;

  if (!mongoose.isValidObjectId(jobId)) {
    return res.status(404).json({ message: 'Job not found' });
  }

  await SavedJob.deleteOne({ user: req.user._id, job: jobId });

  res.json({ saved: false, jobId });
}
