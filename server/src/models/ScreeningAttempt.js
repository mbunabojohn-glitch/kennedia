import mongoose from 'mongoose';

// One presented question, exactly as the applicant saw it. `questionIndex`
// points back at the pool entry, `text` is the wording shown (the original or
// one paraphrase), and `optionOrder` maps each displayed position to the
// original option index. The correct answer is never stored in a readable
// place - it is only recoverable through the pool's correctIndex.
const snapshotItemSchema = new mongoose.Schema(
  {
    questionIndex: {
      type: Number,
      required: true,
      min: 0,
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    optionOrder: {
      type: [Number],
      required: true,
      validate: {
        validator: (value) =>
          value.length === 4 &&
          new Set(value).size === 4 &&
          value.every((index) => index >= 0 && index <= 3),
        message: 'Each snapshot item needs a shuffled permutation of the 4 options',
      },
    },
  },
  { _id: false },
);

// A single timed screening session. Reusing an unexpired, unsubmitted attempt
// is what stops a restart from re-rolling the questions.
const screeningAttemptSchema = new mongoose.Schema({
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
  snapshot: {
    type: [snapshotItemSchema],
    default: [],
  },
  expiresAt: {
    type: Date,
    required: true,
  },
  submitted: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ScreeningAttempt = mongoose.model('ScreeningAttempt', screeningAttemptSchema);

export default ScreeningAttempt;
