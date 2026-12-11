import dns from 'node:dns';

dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1', '1.0.0.1']);

import 'dotenv/config';
import mongoose from 'mongoose';
import Application from './models/Application.js';
import Job from './models/Job.js';
import SavedJob from './models/SavedJob.js';
import ScreeningAttempt from './models/ScreeningAttempt.js';
import User from './models/User.js';

// The five employers created by the previous (pre-Nigeria) seed. Their
// addresses come from the earlier version of seed.js, which can be reviewed
// with: git log -p -- server/src/seed.js
const LEGACY_EMPLOYER_EMAILS = [
  'amara.okafor@northwind.example',
  'liam.tremblay@maplehealth.example',
  'sofia.nguyen@aurorafinancial.example',
  'noah.bennett@lakesidemfg.example',
  'priya.sharma@brightpath.example',
];

// Dry run by default: only report what would be removed. Pass --confirm to
// actually delete anything.
const CONFIRM = process.argv.includes('--confirm');

const cleanup = async () => {
  const { MONGODB_URI } = process.env;
  if (!MONGODB_URI) {
    console.error('MONGODB_URI is not set - cannot clean up legacy seed data');
    process.exit(1);
  }

  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  // Only ever these five accounts, matched by their email. Passwords are never
  // selected, so they cannot be printed.
  const legacyUsers = await User.find({
    email: { $in: LEGACY_EMPLOYER_EMAILS },
  }).select('_id email');
  const userIds = legacyUsers.map((user) => user._id);

  console.log(`\nFound ${legacyUsers.length} of ${LEGACY_EMPLOYER_EMAILS.length} legacy employer account(s):`);
  for (const email of LEGACY_EMPLOYER_EMAILS) {
    const found = legacyUsers.some((user) => user.email === email);
    console.log(`  ${found ? '[x]' : '[ ]'} ${email}`);
  }

  // Jobs posted by those employers. Anything flagged isSeed (created by the
  // current seed) is never touched, even if it somehow points at them.
  const legacyJobs = await Job.find({
    postedBy: { $in: userIds },
    isSeed: { $ne: true },
  }).select('_id');
  const jobIds = legacyJobs.map((job) => job._id);

  const [applications, screeningAttempts, savedJobs] = await Promise.all([
    Application.countDocuments({ job: { $in: jobIds } }),
    ScreeningAttempt.countDocuments({ job: { $in: jobIds } }),
    SavedJob.countDocuments({ job: { $in: jobIds } }),
  ]);

  console.log('\nRecords that reference the legacy jobs:');
  console.log(`  Jobs:               ${jobIds.length}`);
  console.log(`  Applications:       ${applications}`);
  console.log(`  Screening attempts: ${screeningAttempts}`);
  console.log(`  Saved jobs:         ${savedJobs}`);
  console.log(`  Employer accounts:  ${userIds.length}`);

  if (!CONFIRM) {
    console.log('\nDry run - nothing was deleted. Re-run with --confirm to delete.');
    await mongoose.disconnect();
    return;
  }

  console.log('\nDeleting (--confirm)...');
  const deletedApplications = await Application.deleteMany({ job: { $in: jobIds } });
  const deletedAttempts = await ScreeningAttempt.deleteMany({ job: { $in: jobIds } });
  const deletedSaved = await SavedJob.deleteMany({ job: { $in: jobIds } });
  const deletedJobs = await Job.deleteMany({
    _id: { $in: jobIds },
    isSeed: { $ne: true },
  });
  const deletedUsers = await User.deleteMany({ _id: { $in: userIds } });

  console.log(`Deleted ${deletedApplications.deletedCount} application(s)`);
  console.log(`Deleted ${deletedAttempts.deletedCount} screening attempt(s)`);
  console.log(`Deleted ${deletedSaved.deletedCount} saved job(s)`);
  console.log(`Deleted ${deletedJobs.deletedCount} job(s)`);
  console.log(`Deleted ${deletedUsers.deletedCount} employer account(s)`);

  await mongoose.disconnect();
  console.log('Done');
};

cleanup().catch(async (error) => {
  console.error('Cleanup failed:', error.message);
  await mongoose.disconnect();
  process.exit(1);
});
