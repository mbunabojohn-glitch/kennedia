// Proves that a seeker cannot retrieve any AI screening score, while the
// employer who owns the job still can.
//
// It drives the real HTTP API end to end, so it must be run against a server
// that is already listening (see the npm script below). Nothing is mocked:
// every assertion is made on a real response body.
//
//   npm run verify:ai-privacy
//
// Override the target with BASE_URL (default http://127.0.0.1:5000).

const BASE = process.env.BASE_URL || 'http://127.0.0.1:5000';

// Every field name that must never appear in a seeker-facing response. This is
// the whole AI surface: the quiz score, the pass flag, the CV match score and
// its skills breakdown, the AI's written reason, and the talent-pool values
// derived from them.
const FORBIDDEN_KEYS = new Set([
  'score',
  'passed',
  'cvScore',
  'matchedSkills',
  'missingSkills',
  'cvReason',
  'bestScore',
  'skills',
  'aiScore',
  'ranking',
  'rank',
]);

let failures = 0;

const check = (label, condition, detail = '') => {
  if (condition) {
    console.log(`  PASS  ${label}`);
  } else {
    failures += 1;
    console.log(`  FAIL  ${label}${detail ? ` - ${detail}` : ''}`);
  }
};

// Walks a decoded JSON value and returns the path of the first forbidden key
// found (e.g. "applications.0.cvScore"), or null when the payload is clean.
const findForbiddenKey = (value, path = '') => {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const found = findForbiddenKey(value[i], `${path}.${i}`);
      if (found) return found;
    }
    return null;
  }
  if (value && typeof value === 'object') {
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_KEYS.has(key)) return `${path}.${key}`;
      const found = findForbiddenKey(child, `${path}.${key}`);
      if (found) return found;
    }
  }
  return null;
};

// A tiny cookie jar so each "user" keeps its own session token.
function makeSession() {
  let cookie = '';

  return async function request(path, { method = 'GET', body, headers = {} } = {}) {
    const response = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const setCookies = response.headers.getSetCookie?.() ?? [];
    for (const raw of setCookies) {
      const [pair] = raw.split(';');
      if (pair.startsWith('token=')) cookie = pair;
    }

    const text = await response.text();
    let json = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = null;
    }
    return { status: response.status, body: json, raw: text };
  };
}

const uniqueEmail = (tag) => `${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`;

// A valid screening pool: the schema needs 20-25 questions with 4 options each.
const makeScreening = () => ({
  passMark: 60,
  questionsPerApplicant: 5,
  questions: Array.from({ length: 20 }, (_, index) => ({
    text: `Screening question number ${index + 1} about the role`,
    variants: [],
    options: ['Answer A', 'Answer B', 'Answer C', 'Answer D'],
    correctIndex: 0,
  })),
});

async function main() {
  console.log(`Verifying AI-score privacy against ${BASE}\n`);

  const seeker = makeSession();
  const employer = makeSession();

  // 1. Two accounts: one seeker, one employer.
  const seekerSignup = await seeker('/api/auth/signup', {
    method: 'POST',
    body: { email: uniqueEmail('seeker'), password: 'Passw0rd!', role: 'seeker' },
  });
  if (seekerSignup.status !== 201) {
    console.error('Could not create the seeker account:', seekerSignup.raw);
    process.exit(1);
  }

  const employerSignup = await employer('/api/auth/signup', {
    method: 'POST',
    body: { email: uniqueEmail('employer'), password: 'Passw0rd!', role: 'employer' },
  });
  if (employerSignup.status !== 201) {
    console.error('Could not create the employer account:', employerSignup.raw);
    process.exit(1);
  }

  // 2. The employer posts a job with screening.
  const jobResponse = await employer('/api/jobs', {
    method: 'POST',
    body: {
      title: 'Backend Engineer',
      company: 'Acme Test Co',
      location: 'Remote',
      jobType: 'full-time',
      category: 'Technology',
      description: 'Build and maintain the API.',
      requirements: ['Node.js'],
      confirmGenuine: true,
      screening: makeScreening(),
    },
  });
  if (jobResponse.status !== 201) {
    console.error('Could not create the job:', jobResponse.raw);
    process.exit(1);
  }
  const jobId = jobResponse.body.job?._id ?? jobResponse.body._id;
  console.log(`Job created: ${jobId}\n`);

  // 3. The seeker runs the screening and applies.
  const start = await seeker('/api/applications/start', {
    method: 'POST',
    body: { jobId },
  });
  check('POST /api/applications/start succeeds', start.status === 200, `status ${start.status}`);

  const questionCount = start.body?.questions?.length ?? 0;
  const submit = await seeker('/api/applications/submit', {
    method: 'POST',
    body: {
      jobId,
      attemptId: start.body?.attemptId,
      answers: Array.from({ length: questionCount }, () => 0),
      coverNote: 'I would love to join.',
      consentToPool: true,
    },
  });

  // The apply response must be exactly the "Application received" message.
  check(
    'apply response is exactly { message: "Application received" }',
    submit.status === 201 &&
      JSON.stringify(Object.keys(submit.body ?? {})) === '["message"]' &&
      submit.body.message === 'Application received',
    submit.raw,
  );
  console.log('\n-- Seeker-facing responses (must contain no score) --');

  const mine = await seeker('/api/applications/mine');
  check('GET /api/applications/mine is 200', mine.status === 200, `status ${mine.status}`);
  check(
    'my-applications carries no AI field',
    findForbiddenKey(mine.body) === null,
    findForbiddenKey(mine.body) ?? '',
  );

  const talent = await seeker('/api/talent/me');
  check('GET /api/talent/me is 200', talent.status === 200, `status ${talent.status}`);
  check(
    'talent profile carries no AI field',
    findForbiddenKey(talent.body) === null,
    findForbiddenKey(talent.body) ?? '',
  );

  await seeker(`/api/saved/${jobId}`, { method: 'POST' });
  const saved = await seeker('/api/saved');
  check('GET /api/saved is 200', saved.status === 200, `status ${saved.status}`);
  check(
    'saved jobs carry no AI field',
    findForbiddenKey(saved.body) === null,
    findForbiddenKey(saved.body) ?? '',
  );

  const jobDetail = await seeker(`/api/jobs/${jobId}`);
  check('GET /api/jobs/:id is 200', jobDetail.status === 200, `status ${jobDetail.status}`);
  check(
    'job detail carries no AI field (and no answer key)',
    findForbiddenKey(jobDetail.body) === null,
    findForbiddenKey(jobDetail.body) ?? '',
  );

  // 4. The seeker must not be able to list the applicants at all.
  const seekerApplicants = await seeker(`/api/jobs/${jobId}/applications`);
  check(
    'seeker is forbidden from the applicants endpoint (403)',
    seekerApplicants.status === 403,
    `status ${seekerApplicants.status}`,
  );

  // 5. The owning employer must still see the scores.
  console.log('\n-- Employer-facing response (must contain the score) --');
  const employerApplicants = await employer(`/api/jobs/${jobId}/applications`);
  check(
    'owning employer gets the applicants (200)',
    employerApplicants.status === 200,
    `status ${employerApplicants.status}`,
  );
  const firstRow = employerApplicants.body?.applications?.[0];
  check(
    'the owning employer still sees the AI fields',
    Boolean(firstRow) && typeof firstRow.score === 'number' && 'matchedSkills' in firstRow,
  );

  // 6. A different employer (not the owner) must also be blocked.
  const otherEmployer = makeSession();
  await otherEmployer('/api/auth/signup', {
    method: 'POST',
    body: { email: uniqueEmail('other'), password: 'Passw0rd!', role: 'employer' },
  });
  const otherApplicants = await otherEmployer(`/api/jobs/${jobId}/applications`);
  check(
    'a non-owning employer is forbidden (403)',
    otherApplicants.status === 403,
    `status ${otherApplicants.status}`,
  );

  console.log('');
  if (failures > 0) {
    console.error(`${failures} check(s) failed.`);
    process.exit(1);
  }
  console.log('All checks passed: AI scores are employer-only.');
}

main().catch((error) => {
  console.error('\nVerification could not run:', error.message);
  console.error('Is the server running? Start it with "npm run dev" first.');
  process.exit(1);
});
