import mongoose from 'mongoose';
import Job from '../models/Job.js';
import { syncJobApplicantsToPool } from '../services/talentPool.js';
// Registers the "User" model so populate('postedBy') can resolve the ref.
import '../models/User.js';

const PAGE_SIZE = 12;
const MINE_PAGE_SIZE = 10;

// The editable fields a client is allowed to send.
const JOB_FIELDS = [
  'title',
  'company',
  'location',
  'jobType',
  'category',
  'salaryMin',
  'salaryMax',
  'salaryPeriod',
  'description',
  'requirements',
  'screening',
];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickJobFields = (body) => {
  const fields = {};
  for (const field of JOB_FIELDS) {
    if (body[field] !== undefined) fields[field] = body[field];
  }
  return fields;
};

// Public listings must never expose the answer key (correctIndex) or the full
// question pool. Applicants only learn whether screening exists and how many
// questions they will be asked.
const screeningSummary = (screening) => {
  const count = Array.isArray(screening?.questions) ? screening.questions.length : 0;
  return {
    hasScreening: count > 0,
    questionsPerApplicant: count > 0 ? (screening.questionsPerApplicant ?? 0) : 0,
  };
};

const toPublicJob = (job) => {
  const plain = typeof job.toObject === 'function' ? job.toObject() : job;
  return { ...plain, screening: screeningSummary(plain.screening) };
};

// GET /api/jobs - paginated list with keyword, location, category and jobType filters.
export async function listJobs(req, res) {
  const { keyword, location, category, jobType, page } = req.validatedQuery;
  const filter = {};

  if (keyword) {
    filter.$text = { $search: keyword };
  }
  if (location) {
    filter.location = { $regex: escapeRegex(location), $options: 'i' };
  }
  if (category) {
    filter.category = { $regex: `^${escapeRegex(category)}$`, $options: 'i' };
  }
  if (jobType) {
    filter.jobType = jobType;
  }

  const [total, jobs] = await Promise.all([
    Job.countDocuments(filter),
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      // Public route: only the employer's display name, never their email.
      .populate('postedBy', 'name'),
  ]);

  res.json({
    jobs: jobs.map(toPublicJob),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(Math.ceil(total / PAGE_SIZE), 1),
  });
}

// GET /api/jobs/mine - the signed-in employer's own listings, newest first.
// Ownership is taken from the session, never from the request. This is the only
// endpoint that returns the full screening pool, correct answers included.
// An optional ?id= returns a single owned job (used by the edit form).
export async function listMyJobs(req, res) {
  const { id, page } = req.validatedQuery;
  const filter = { postedBy: req.user._id };

  if (id) {
    filter._id = id;
  }

  const [total, jobs] = await Promise.all([
    Job.countDocuments(filter),
    Job.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * MINE_PAGE_SIZE)
      .limit(MINE_PAGE_SIZE),
  ]);

  res.json({
    jobs,
    total,
    page,
    pageSize: MINE_PAGE_SIZE,
    totalPages: Math.max(Math.ceil(total / MINE_PAGE_SIZE), 1),
  });
}

// GET /api/jobs/:id
export async function getJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Job not found' });
  }

  // Public route: only the employer's display name, never their email.
  const job = await Job.findById(req.params.id).populate('postedBy', 'name');
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  res.json(toPublicJob(job));
}

// POST /api/jobs - employers only (enforced by requireRole middleware).
export async function createJob(req, res) {
  const fields = pickJobFields(req.body);
  // null signals "no screening" - leave the field unset entirely.
  if (fields.screening === null) delete fields.screening;

  const job = await Job.create({ ...fields, postedBy: req.user._id });

  res.status(201).json(job);
}

// PUT /api/jobs/:id - only the employer who posted the job.
export async function updateJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const existing = await Job.findById(req.params.id);
  if (!existing) {
    return res.status(404).json({ message: 'Job not found' });
  }
  if (!existing.postedBy.equals(req.user._id)) {
    return res
      .status(403)
      .json({ message: 'Only the employer who posted this job can update it' });
  }

  const fields = pickJobFields(req.body);
  // null means "remove the screening pool" - unset the path instead of null.
  const removeScreening = fields.screening === null;
  if (removeScreening) delete fields.screening;

  const update = {};
  if (Object.keys(fields).length > 0) update.$set = fields;
  if (removeScreening) update.$unset = { screening: '' };

  const job = Object.keys(update).length
    ? await Job.findByIdAndUpdate(req.params.id, update, {
        returnDocument: 'after',
        runValidators: true,
      })
    : existing;

  res.json(job);
}

// DELETE /api/jobs/:id - only the employer who posted the job. Closing a job
// (removing it) first pools every applicant who consented and was not
// shortlisted, so they stay available for future roles.
export async function deleteJob(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const job = await Job.findById(req.params.id);
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  if (!job.postedBy.equals(req.user._id)) {
    return res
      .status(403)
      .json({ message: 'Only the employer who posted this job can delete it' });
  }

  // Pooling must not stop the deletion - log and carry on if it fails.
  try {
    await syncJobApplicantsToPool(job);
  } catch (error) {
    console.error('Talent pool sync failed', error);
  }

  await job.deleteOne();

  res.json({ message: 'Job deleted', id: job._id });
}
