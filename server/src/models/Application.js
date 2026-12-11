import mongoose from 'mongoose';

const APPLICATION_STATUSES = ['submitted', 'shortlisted', 'rejected'];

// One applicant's application to one job. Kept separate from ScreeningAttempt
// so an application still exists when the job has no screening at all.
const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  coverNote: {
    type: String,
    trim: true,
    maxlength: 1000,
    default: '',
  },
  status: {
    type: String,
    enum: APPLICATION_STATUSES,
    default: 'submitted',
  },
  // Only set when the job has screening.
  score: {
    type: Number,
    min: 0,
    max: 100,
  },
  passed: {
    type: Boolean,
  },
  // Text extracted from an attached CV, trimmed to 20000 characters so a large
  // document cannot bloat the record. The raw file is never stored.
  cvText: {
    type: String,
    trim: true,
    maxlength: 20000,
  },
  // The AI skills-match score (0-100), or null when scoring failed or was
  // skipped. Never used as an automatic decision.
  cvScore: {
    type: Number,
    min: 0,
    max: 100,
    default: null,
  },
  matchedSkills: {
    type: [String],
    default: [],
  },
  missingSkills: {
    type: [String],
    default: [],
  },
  cvReason: {
    type: String,
    trim: true,
    maxlength: 300,
  },
  // Whether the applicant agreed to be kept in the talent pool. Only consenting
  // applicants are ever added to the pool.
  consentToPool: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Nobody can apply to the same job twice.
applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);

export { APPLICATION_STATUSES };
export default Application;
