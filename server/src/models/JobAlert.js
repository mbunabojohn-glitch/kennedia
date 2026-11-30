import mongoose from 'mongoose';
import { JOB_TYPES } from './Job.js';

const ALERT_FREQUENCIES = ['daily', 'weekly'];

// A saved search for a seeker. The match fields mirror the filters on the
// public job list; an empty field means "any". No email is sent yet.
const jobAlertSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  keyword: {
    type: String,
    trim: true,
    maxlength: 100,
    default: '',
  },
  location: {
    type: String,
    trim: true,
    maxlength: 100,
    default: '',
  },
  category: {
    type: String,
    trim: true,
    maxlength: 100,
    default: '',
  },
  // An empty string means "any job type", matching the other match fields.
  jobType: {
    type: String,
    enum: [...JOB_TYPES, ''],
    default: '',
  },
  frequency: {
    type: String,
    enum: ALERT_FREQUENCIES,
    default: 'daily',
  },
  active: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Lists a single user's alerts, newest first.
jobAlertSchema.index({ user: 1, createdAt: -1 });

const JobAlert = mongoose.model('JobAlert', jobAlertSchema);

export { ALERT_FREQUENCIES };
export default JobAlert;
