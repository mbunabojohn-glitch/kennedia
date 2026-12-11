// Serializers for application responses.
//
// AI-derived assessment values - the quiz score, the AI CV match score, the
// matched and missing skills and the AI's written reason - are decision
// support for the employer. They must never reach the applicant.
//
// AI_SCORE_FIELDS is the single list of those fields. Any response that is
// seeker-facing goes through toSeekerApplication(), which is a whitelist: it
// cannot leak a new field even if the schema grows. toEmployerApplication()
// only adds the AI fields when the caller has confirmed the viewer is allowed
// to see them.
export const AI_SCORE_FIELDS = [
  'score',
  'passed',
  'cvScore',
  'matchedSkills',
  'missingSkills',
  'cvReason',
];

/**
 * Whether a signed-in user may see the AI-derived values for a job.
 * Only the employer who owns the job, or an admin, may. Everything else -
 * including the applicant themself - may not.
 */
export function canViewAiScores(viewer, job) {
  if (!viewer) return false;
  if (viewer.role === 'admin') return true;

  const owner = job?.postedBy;
  if (!owner || !viewer._id) return false;

  // postedBy may be a populated document or a raw ObjectId.
  const ownerId = owner._id ?? owner;
  return String(ownerId) === String(viewer._id);
}

const jobSummary = (job) =>
  job ? { _id: job._id, title: job.title, company: job.company } : null;

/**
 * The seeker's own application. Whitelisted fields only - the quiz score, the
 * AI match score, the skills breakdown and the AI reason are deliberately
 * absent, so an applicant only ever learns that the application was received.
 */
export function toSeekerApplication(application) {
  return {
    _id: application._id,
    job: jobSummary(application.job),
    coverNote: application.coverNote,
    status: application.status,
    createdAt: application.createdAt,
  };
}

/**
 * A row in the employer's applicant list. `includeAi` comes from
 * canViewAiScores(); when it is false the row is the same shape as the
 * seeker-facing one, minus the job summary.
 */
export function toEmployerApplication(application, includeAi) {
  const row = {
    _id: application._id,
    name: application.applicant?.name ?? 'Unknown applicant',
    email: application.applicant?.email ?? '',
    coverNote: application.coverNote,
    status: application.status,
    createdAt: application.createdAt,
  };

  if (!includeAi) return row;

  return {
    ...row,
    score: application.score ?? null,
    passed: application.passed ?? null,
    cvScore: application.cvScore ?? null,
    matchedSkills: application.matchedSkills ?? [],
    missingSkills: application.missingSkills ?? [],
    cvReason: application.cvReason ?? null,
  };
}
