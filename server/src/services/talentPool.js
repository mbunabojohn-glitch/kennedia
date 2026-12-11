import Application from '../models/Application.js';
import TalentProfile from '../models/TalentProfile.js';
// Registers the "User" model so the applicant's name and email can be read.
import User from '../models/User.js';

// The best score to keep for a profile: the higher of the CV match score and
// the quiz score, when either was recorded.
const bestOf = (...scores) => {
  const values = scores.filter((value) => typeof value === 'number');
  return values.length ? Math.max(...values) : null;
};

const normalizeSkills = (skills) =>
  (Array.isArray(skills) ? skills : [])
    .map((skill) => (typeof skill === 'string' ? skill.trim() : ''))
    .filter(Boolean);

// The one place that writes a pool profile. Matched by user, so a repeat
// application updates the same row: skills are merged, the best score is kept
// and the source job is recorded. Only ever called for consenting applicants.
const upsertPoolProfile = async ({ application, job }) => {
  const applicant = await User.findById(application.applicant).select('name email');
  if (!applicant) return;

  const update = {
    $set: {
      name: applicant.name ?? '',
      email: applicant.email ?? '',
      headline: job?.title ?? '',
      consent: true,
    },
    $addToSet: { sourceJobs: application.job },
  };

  const skills = normalizeSkills(application.matchedSkills);
  if (skills.length) update.$addToSet.skills = { $each: skills };

  if (application.cvText) update.$set.cvText = application.cvText;

  const score = bestOf(application.cvScore, application.score);
  if (score !== null) update.$max = { bestScore: score };

  await TalentProfile.updateOne({ user: application.applicant }, update, {
    upsert: true,
  });
};

/**
 * Adds a single application to the pool after the employer acts on it.
 * Applicants who did not consent, or who were shortlisted, are never pooled.
 */
export async function syncApplicationToPool(application, job) {
  if (!application.consentToPool) return;
  if (application.status === 'shortlisted') return;
  await upsertPoolProfile({ application, job });
}

/**
 * Adds every consented, non-shortlisted applicant for a job. Used when a job
 * closes (is removed), so nobody who wanted to be considered is lost.
 */
export async function syncJobApplicantsToPool(job) {
  const applications = await Application.find({
    job: job._id,
    consentToPool: true,
    status: { $ne: 'shortlisted' },
  });

  await Promise.all(
    applications.map((application) => upsertPoolProfile({ application, job })),
  );
}
