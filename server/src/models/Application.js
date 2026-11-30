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
