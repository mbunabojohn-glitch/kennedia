import path from 'node:path';
import mongoose from 'mongoose';
import Application from '../models/Application.js';
import CvScoreQuota from '../models/CvScoreQuota.js';
import Job from '../models/Job.js';
import ScreeningAttempt from '../models/ScreeningAttempt.js';
import {
  canViewAiScores,
  toEmployerApplication,
  toSeekerApplication,
} from '../serializers/application.js';
import { scoreCv } from '../services/aiScreening.js';
import { extractCvText } from '../services/cvParser.js';
import { syncApplicationToPool } from '../services/talentPool.js';
// Registers the "User" model so populate('applicant') can resolve the ref.
import '../models/User.js';

const PAGE_SIZE = 10;
const ATTEMPT_TTL_MS = 30 * 60 * 1000; // 30 minutes
const CV_TEXT_LIMIT = 20000;

// Fisher-Yates shuffle on a copy - never mutates the source array.
const shuffle = (items) => {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

const pickRandom = (items) => items[Math.floor(Math.random() * items.length)];

// The questions as they should be shown for the very first time: a random
// subset of the pool, one random wording per question, and shuffled options.
// Only the pool index and the shuffled order are persisted.
const buildSnapshot = (questions, count) => {
  const poolIndexes = shuffle(questions.map((_, index) => index)).slice(
    0,
    Math.min(count, questions.length),
  );

  return poolIndexes.map((questionIndex) => {
    const question = questions[questionIndex];
    const wordings = [question.text, ...(question.variants ?? [])];

    return {
      questionIndex,
      text: pickRandom(wordings),
      optionOrder: shuffle([0, 1, 2, 3]),
    };
  });
};

// Rebuilds the presentation from a stored snapshot. The correct option and the
// original positions are deliberately left out.
const presentQuestions = (questions, snapshot) =>
  snapshot.map((item) => ({
    text: item.text,
    options: item.optionOrder.map(
      (originalIndex) => questions[item.questionIndex].options[originalIndex],
    ),
  }));

const loadJob = async (jobId) => {
  if (!mongoose.isValidObjectId(jobId)) return null;
  return Job.findById(jobId);
};

// Reads an attached CV into trimmed plain text. Returns null when no file was
// attached, and throws a friendly message when the file has no usable text.
const readCvText = async (file) => {
  if (!file) return null;

  const extension = path.extname(file.originalname || '').toLowerCase();
  let text;
  try {
    text = await extractCvText(file.buffer, extension);
  } catch {
    throw new Error('We could not read that file. Please attach a different PDF or DOCX.');
  }

  const trimmed = text.replace(/\s+/g, ' ').trim().slice(0, CV_TEXT_LIMIT);
  if (!trimmed) {
    throw new Error('That CV has no readable text. Please attach a text-based PDF or DOCX.');
  }
  return trimmed;
};

/**
 * Scores an attached CV and stores the result. The daily cap is checked first,
 * and a failed AI call is swallowed: an application is never blocked or undone
 * because scoring could not run.
 */
const scoreApplicationCv = async (application, cvText, job, userId) => {
  let withinLimit;
  try {
    withinLimit = await CvScoreQuota.consume(userId);
  } catch {
    return { score: null, error: 'CV scoring is unavailable right now' };
  }
  if (!withinLimit) {
    return { score: null, error: 'Daily CV scoring limit reached' };
  }

  const result = await scoreCv(cvText, job);
  await Application.updateOne(
    { _id: application._id },
    {
      cvScore: result.score,
      matchedSkills: result.matchedSkills,
      missingSkills: result.missingSkills,
      cvReason: result.reason,
    },
  );
  return result;
};

// POST /api/applications/start - seekers only.
export async function startApplication(req, res) {
  const job = await loadJob(req.body.jobId);
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const alreadyApplied = await Application.exists({
    job: job._id,
    applicant: req.user._id,
  });
  if (alreadyApplied) {
    return res.status(409).json({ message: 'You have already applied for this job' });
  }

  const questions = job.screening?.questions ?? [];
  if (questions.length === 0) {
    return res.json({ screening: false });
  }

  const now = new Date();
  // Reusing an unexpired, unsubmitted attempt means a restart cannot re-roll
  // the questions or the answer key.
  let attempt = await ScreeningAttempt.findOne({
    job: job._id,
    applicant: req.user._id,
    submitted: false,
    expiresAt: { $gt: now },
  }).sort({ createdAt: -1 });

  if (!attempt) {
    attempt = await ScreeningAttempt.create({
      job: job._id,
      applicant: req.user._id,
      expiresAt: new Date(now.getTime() + ATTEMPT_TTL_MS),
      snapshot: buildSnapshot(
        questions,
        job.screening.questionsPerApplicant ?? questions.length,
      ),
    });
  }

  res.json({
    screening: true,
    attemptId: attempt._id,
    expiresAt: attempt.expiresAt,
    questions: presentQuestions(questions, attempt.snapshot),
  });
}

// POST /api/applications/submit - seekers only.
export async function submitApplication(req, res) {
  const { jobId, attemptId, answers, coverNote, consentToPool } = req.body;

  const job = await loadJob(jobId);
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }

  const alreadyApplied = await Application.exists({
    job: job._id,
    applicant: req.user._id,
  });
  if (alreadyApplied) {
    return res.status(409).json({ message: 'You have already applied for this job' });
  }

  const questions = job.screening?.questions ?? [];

  // Parse the optional CV before anything is written, so a bad file is
  // reported instead of half-creating an application.
  let cvText;
  try {
    cvText = await readCvText(req.file);
  } catch (error) {
    return res.status(400).json({ message: error.message });
  }

  // No screening: accept the application with just the cover note.
  if (questions.length === 0) {
    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      coverNote,
      consentToPool,
      ...(cvText ? { cvText } : {}),
    });

    if (cvText) await scoreApplicationCv(application, cvText, job, req.user._id);

    // The applicant is only told the application was received. The quiz score,
    // the AI match score and the AI reason are employer-only (see the
    // serializers) - so nothing about the assessment is echoed back here.
    return res.status(201).json({ message: 'Application received' });
  }

  if (!attemptId) {
    return res.status(400).json({ message: 'A screening attempt is required for this job' });
  }

  const attempt = await ScreeningAttempt.findOne({
    _id: attemptId,
    job: job._id,
    applicant: req.user._id,
  });
  if (!attempt) {
    return res.status(404).json({ message: 'Screening attempt not found' });
  }
  if (attempt.submitted) {
    return res
      .status(409)
      .json({ message: 'This screening has already been submitted' });
  }
  if (attempt.expiresAt.getTime() <= Date.now()) {
    return res
      .status(410)
      .json({ message: 'This screening has expired. Please start a new attempt.' });
  }
  if (answers.length !== attempt.snapshot.length) {
    return res.status(400).json({
      message: `Expected ${attempt.snapshot.length} answers but received ${answers.length}`,
    });
  }

  // Mark the answers against the snapshot and the pool.
  let correct = 0;
  attempt.snapshot.forEach((item, index) => {
    const originalIndex = item.optionOrder[answers[index]];
    if (originalIndex === questions[item.questionIndex].correctIndex) {
      correct += 1;
    }
  });

  const score = Math.round((correct / attempt.snapshot.length) * 100);
  const passed = score >= (job.screening.passMark ?? 60);

  // The quiz result is saved first; the CV is scored afterwards, so a failure
  // in the AI call cannot lose the application.
  const application = await Application.create({
    job: job._id,
    applicant: req.user._id,
    coverNote,
    score,
    passed,
    consentToPool,
    ...(cvText ? { cvText } : {}),
  });
  attempt.submitted = true;
  await attempt.save();

  if (cvText) await scoreApplicationCv(application, cvText, job, req.user._id);

  // Neither the answer key nor the score is returned. An applicant only learns
  // that the application was received; the scorecard belongs to the employer.
  res.status(201).json({ message: 'Application received' });
}

// GET /api/applications/mine - the signed-in seeker's own applications.
export async function listMyApplications(req, res) {
  const applications = await Application.find({ applicant: req.user._id })
    .sort({ createdAt: -1 })
    .populate('job', 'title company');

  res.json({
    // Seeker-facing: the serializer deliberately omits the quiz score, the AI
    // match score and the AI reason, so they cannot leak here by accident.
    applications: applications.map(toSeekerApplication),
    total: applications.length,
  });
}

// GET /api/jobs/:id/applications - only the employer who owns the job (or an
// admin). This is the one place the AI-derived scores are returned.
export async function listJobApplications(req, res) {
  const job = await loadJob(req.params.id);
  if (!job) {
    return res.status(404).json({ message: 'Job not found' });
  }
  if (!canViewAiScores(req.user, job)) {
    return res
      .status(403)
      .json({ message: 'Only the employer who posted this job can view its applicants' });
  }

  const { page, sort } = req.validatedQuery;
  const [total, applications] = await Promise.all([
    Application.countDocuments({ job: job._id }),
    Application.find({ job: job._id })
      .sort({ [sort]: -1, createdAt: -1 })
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .populate('applicant', 'name email'),
  ]);

  res.json({
    job: {
      _id: job._id,
      title: job.title,
      company: job.company,
      hasScreening: (job.screening?.questions?.length ?? 0) > 0,
    },
    // The owning employer (or an admin) sees the AI fields; anyone else gets
    // the same shape without them.
    applications: applications.map((application) =>
      toEmployerApplication(application, canViewAiScores(req.user, job)),
    ),
    total,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(Math.ceil(total / PAGE_SIZE), 1),
    sort,
  });
}

// PATCH /api/applications/:id/status - owner employer only (shortlist/reject).
export async function updateApplicationStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Application not found' });
  }

  const application = await Application.findById(req.params.id).populate(
    'job',
    'postedBy title',
  );
  if (!application) {
    return res.status(404).json({ message: 'Application not found' });
  }
  if (!application.job || !application.job.postedBy.equals(req.user._id)) {
    return res
      .status(403)
      .json({ message: 'Only the employer who posted this job can update applications' });
  }

  application.status = req.body.status;
  await application.save();

  // Pooling is a side effect of the decision: a rejected applicant who
  // consented is kept for future roles, while a shortlisted one is not. A
  // failure here must never undo the status change that already succeeded.
  try {
    await syncApplicationToPool(application, application.job);
  } catch (error) {
    console.error('Talent pool sync failed', error);
  }

  res.json({ _id: application._id, status: application.status });
}
