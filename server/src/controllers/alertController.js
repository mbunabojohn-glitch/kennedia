import mongoose from 'mongoose';
import JobAlert from '../models/JobAlert.js';

// A seeker can keep at most this many alerts.
const MAX_ALERTS = 5;

const toAlert = (alert) => ({
  _id: alert._id,
  keyword: alert.keyword ?? '',
  location: alert.location ?? '',
  category: alert.category ?? '',
  jobType: alert.jobType ?? '',
  frequency: alert.frequency,
  active: alert.active,
  createdAt: alert.createdAt,
});

// Only these fields can be set from a request body.
const ALERT_FIELDS = ['keyword', 'location', 'category', 'jobType', 'frequency', 'active'];

const pickFields = (body) => {
  const fields = {};
  for (const field of ALERT_FIELDS) {
    if (body[field] !== undefined) fields[field] = body[field];
  }
  return fields;
};

// GET /api/alerts - the signed-in seeker's own alerts, newest first.
export async function listAlerts(req, res) {
  const alerts = await JobAlert.find({ user: req.user._id }).sort({
    createdAt: -1,
  });

  res.json({ alerts: alerts.map(toAlert), limit: MAX_ALERTS });
}

// POST /api/alerts - create an alert, up to the per-user maximum.
export async function createAlert(req, res) {
  const count = await JobAlert.countDocuments({ user: req.user._id });
  if (count >= MAX_ALERTS) {
    return res.status(400).json({
      message: `You can have at most ${MAX_ALERTS} job alerts. Delete one to add another.`,
    });
  }

  const alert = await JobAlert.create({
    ...pickFields(req.body),
    user: req.user._id,
  });

  res.status(201).json(toAlert(alert));
}

// PATCH /api/alerts/:id - owner only. Used to pause/resume and to edit.
export async function updateAlert(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Alert not found' });
  }

  const alert = await JobAlert.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!alert) {
    return res.status(404).json({ message: 'Alert not found' });
  }

  Object.assign(alert, pickFields(req.body));
  await alert.save();

  res.json(toAlert(alert));
}

// DELETE /api/alerts/:id - owner only.
export async function deleteAlert(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(404).json({ message: 'Alert not found' });
  }

  const alert = await JobAlert.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!alert) {
    return res.status(404).json({ message: 'Alert not found' });
  }

  res.json({ message: 'Alert deleted', id: alert._id });
}
