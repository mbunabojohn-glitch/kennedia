import mongoose from 'mongoose';

const DAILY_CV_SCORE_LIMIT = 5;

// One counter per user per calendar day (UTC). A dedicated counter means the
// daily cap holds even when the AI call fails, which a count over applications
// would not catch.
const cvScoreQuotaSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  day: {
    type: String,
    required: true,
  },
  count: {
    type: Number,
    default: 0,
  },
});

cvScoreQuotaSchema.index({ user: 1, day: 1 }, { unique: true });

/**
 * Records one CV-scoring attempt for the user and reports whether it is still
 * within the daily cap.
 */
cvScoreQuotaSchema.statics.consume = async function consume(userId) {
  const day = new Date().toISOString().slice(0, 10);
  const quota = await this.findOneAndUpdate(
    { user: userId, day },
    { $inc: { count: 1 } },
    { returnDocument: 'after', upsert: true, setDefaultsOnInsert: true },
  );
  return quota.count <= DAILY_CV_SCORE_LIMIT;
};

const CvScoreQuota = mongoose.model('CvScoreQuota', cvScoreQuotaSchema);

export { DAILY_CV_SCORE_LIMIT };
export default CvScoreQuota;
