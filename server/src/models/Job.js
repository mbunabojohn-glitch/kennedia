import mongoose from 'mongoose';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'remote', 'internship'];

const SALARY_PERIODS = ['month', 'year'];

// The categories a job can belong to. Kept in one place so the model, the
// request validation and, on the client, the filter and form lists agree.
const CATEGORIES = [
  'Technology',
  'Healthcare',
  'Finance',
  'Engineering',
  'Marketing',
  'Education',
  'Sales',
  'Hospitality',
  'Oil & Gas',
  'HR',
];

// One screening question. `variants` holds up to two paraphrases of the same
// question, and `options` always has exactly four answers.
const screeningQuestionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    variants: {
      type: [String],
      default: [],
      validate: {
        validator: (value) => value.length <= 2,
        message: 'A question can have at most 2 paraphrase variants',
      },
    },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (value) => value.length === 4,
        message: 'Each question must have exactly 4 options',
      },
    },
    correctIndex: {
      type: Number,
      required: true,
      min: 0,
      max: 3,
    },
  },
  { _id: false },
);

// Optional screening assessment: a pool of 20-25 questions, where each
// applicant is asked a random subset of `questionsPerApplicant` questions.
const screeningSchema = new mongoose.Schema(
  {
    questions: {
      type: [screeningQuestionSchema],
      default: [],
    },
    passMark: {
      type: Number,
      default: 60,
      min: 0,
      max: 100,
    },
    questionsPerApplicant: {
      type: Number,
      default: 10,
    },
  },
  { _id: false },
);

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  company: {
    type: String,
    required: true,
    trim: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  },
  jobType: {
    type: String,
    enum: JOB_TYPES,
    required: true,
  },
  category: {
    type: String,
    enum: CATEGORIES,
    required: true,
    trim: true,
  },
  salaryMin: {
    type: Number,
    min: 0,
  },
  salaryMax: {
    type: Number,
    min: 0,
  },
  salaryPeriod: {
    type: String,
    enum: SALARY_PERIODS,
    default: 'month',
  },
  description: {
    type: String,
    required: true,
  },
  requirements: {
    type: [String],
    default: [],
  },
  // Optional. Left undefined when the employer does not use screening.
  screening: {
    type: screeningSchema,
    default: undefined,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  // Marks a listing created by the seed script, so all seeded jobs can be
  // removed together without touching real employer listings.
  isSeed: {
    type: Boolean,
    default: false,
  },
});

// Powers the `keyword` filter on the list endpoint.
jobSchema.index({ title: 'text', company: 'text', description: 'text' });

const Job = mongoose.model('Job', jobSchema);

export { JOB_TYPES, SALARY_PERIODS, CATEGORIES };
export default Job;
