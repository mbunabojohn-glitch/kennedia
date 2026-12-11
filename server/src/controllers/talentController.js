import TalentProfile from '../models/TalentProfile.js';
// Registers the "Job" model so populate('sourceJobs') can resolve the ref.
import '../models/Job.js';

// Shapes the pool entry for its owner. The pool is private to the seeker - it
// is never returned to employers or to other seekers.
//
// The AI-derived values are deliberately left out: `skills` is merged from the
// applications' AI matched skills, and `bestScore` is the best AI/quiz score
// recorded. Those are employer-only (see serializers/application.js), so an
// applicant cannot read their own assessment back out of this endpoint.
const toOwnerProfile = (profile) => ({
  _id: profile._id,
  name: profile.name ?? '',
  email: profile.email ?? '',
  headline: profile.headline ?? '',
  cvText: profile.cvText ?? '',
  // Jobs that contributed to the profile. A job that was closed and removed
  // resolves to null and is dropped.
  sourceJobs: (profile.sourceJobs ?? [])
    .filter(Boolean)
    .map((job) => ({ _id: job._id, title: job.title, company: job.company })),
  consent: profile.consent,
  createdAt: profile.createdAt,
  updatedAt: profile.updatedAt,
});

// GET /api/talent/me - the signed-in seeker's own pool entry (or null).
export async function getMyTalentProfile(req, res) {
  const profile = await TalentProfile.findOne({ user: req.user._id }).populate(
    'sourceJobs',
    'title company',
  );

  res.json({ profile: profile ? toOwnerProfile(profile) : null });
}

// PATCH /api/talent/me/consent - withdraw (false) or give (true) consent.
export async function updateMyTalentConsent(req, res) {
  const profile = await TalentProfile.findOneAndUpdate(
    { user: req.user._id },
    { $set: { consent: req.body.consent } },
    { returnDocument: 'after' },
  );

  if (!profile) {
    return res.status(404).json({ message: 'You do not have a talent profile' });
  }

  res.json({ consent: profile.consent });
}

// DELETE /api/talent/me - remove the entry from the database entirely.
export async function deleteMyTalentProfile(req, res) {
  const result = await TalentProfile.deleteOne({ user: req.user._id });

  if (result.deletedCount === 0) {
    return res.status(404).json({ message: 'You do not have a talent profile' });
  }

  res.json({ message: 'Talent profile deleted' });
}
