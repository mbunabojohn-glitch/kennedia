import mongoose from 'mongoose';

// A seeker's pooled profile, kept for future opportunities. Only ever created
// for applicants who consented (Application.consentToPool) and were not
// shortlisted. This collection is private: it is never exposed to employers or
// to other seekers - a seeker can only read and manage their own entry.
const talentProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    name: {
      type: String,
      trim: true,
      default: '',
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    headline: {
      type: String,
      trim: true,
      maxlength: 200,
      default: '',
    },
    // Skills merged from every application that fed this profile.
    skills: {
      type: [String],
      default: [],
    },
    // The most recent CV text we hold for this seeker, trimmed like the
    // application record. The raw file is never stored.
    cvText: {
      type: String,
      trim: true,
      maxlength: 20000,
    },
    // The best match score seen across the seeker's applications (0-100), or
    // null when no score was ever recorded.
    bestScore: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    // The jobs that contributed to this profile.
    sourceJobs: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Job',
        },
      ],
      default: [],
    },
    // The seeker's current consent. Withdrawing consent sets this to false.
    consent: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

// Full-text search over the fields a future matching feature would query.
talentProfileSchema.index({ skills: 'text', headline: 'text', cvText: 'text' });

const TalentProfile = mongoose.model('TalentProfile', talentProfileSchema);

export default TalentProfile;
