import { z } from 'zod';
import { JOB_TYPES } from '../models/Job.js';
import { ALERT_FREQUENCIES } from '../models/JobAlert.js';

// At least 8 characters, with at least one letter and one number.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Za-z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

const email = z.string().trim().email('Enter a valid email address');

const name = z
  .string()
  .trim()
  .min(2, 'Name must be between 2 and 60 characters')
  .max(60, 'Name must be between 2 and 60 characters');

// "admin" is intentionally not part of the enum, so it can never be accepted.
const role = z.enum(['seeker', 'employer']).default('seeker');

export const signupSchema = z.object({ name, email, password, role });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

// Google sign-in: the Google ID token (credential) plus an optional role.
export const googleSchema = z.object({
  credential: z.string().min(1, 'Google credential is required'),
  role,
});

// The editable job fields, mirroring the Job model's own constraints so the
// client gets field-level errors (errors: [{ field, message }]).
const requiredText = (label, max = 120) =>
  z
    .string({ message: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

// One screening question: 5-300 character text, exactly four options of
// 1-150 characters, a correct answer index of 0-3, and up to two paraphrases.
const screeningQuestionSchema = z.object({
  text: z
    .string({ message: 'Question text is required' })
    .trim()
    .min(5, 'Question text must be 5 to 300 characters')
    .max(300, 'Question text must be 5 to 300 characters'),
  variants: z
    .array(
      z
        .string()
        .trim()
        .min(5, 'Each paraphrase must be 5 to 300 characters')
        .max(300, 'Each paraphrase must be 5 to 300 characters'),
    )
    .max(2, 'A question can have at most 2 paraphrase variants')
    .default([]),
  options: z
    .array(
      z
        .string({ message: 'Each option is required' })
        .trim()
        .min(1, 'Each option must be 1 to 150 characters')
        .max(150, 'Each option must be 1 to 150 characters'),
    )
    .length(4, 'Each question must have exactly 4 options'),
  correctIndex: z
    .number({ message: 'Mark the correct option' })
    .int('The correct option index must be a whole number')
    .min(0, 'The correct option must be between 0 and 3')
    .max(3, 'The correct option must be between 0 and 3'),
});

// The optional screening pool. When present it must hold 20-25 questions and
// no two questions may share the same text.
export const screeningSchema = z
  .object({
    questions: z
      .array(screeningQuestionSchema)
      .min(20, 'A screening pool needs at least 20 questions')
      .max(25, 'A screening pool can have at most 25 questions'),
    passMark: z
      .number({ message: 'Pass mark must be a number' })
      .int('Pass mark must be a whole number')
      .min(0, 'Pass mark must be between 0 and 100')
      .max(100, 'Pass mark must be between 0 and 100')
      .default(60),
    questionsPerApplicant: z
      .number({ message: 'Questions per applicant must be a number' })
      .int('Questions per applicant must be a whole number')
      .min(5, 'Questions per applicant must be at least 5')
      .default(10),
  })
  .superRefine((value, ctx) => {
    if (value.questionsPerApplicant > value.questions.length) {
      ctx.addIssue({
        code: 'custom',
        path: ['questionsPerApplicant'],
        message: `Questions per applicant cannot exceed the pool size (${value.questions.length})`,
      });
    }

    const seen = new Set();
    value.questions.forEach((question, index) => {
      const key = question.text.toLowerCase();
      if (seen.has(key)) {
        ctx.addIssue({
          code: 'custom',
          path: ['questions', index, 'text'],
          message: 'Another question in the pool already uses this text',
        });
      } else {
        seen.add(key);
      }
    });
  });

// --- Applications -----------------------------------------------------------

const objectId = (label) =>
  z
    .string({ message: `${label} is required` })
    .trim()
    .regex(/^[0-9a-fA-F]{24}$/, `${label} is not a valid id`);

// POST /api/applications/start
export const applicationStartSchema = z.object({
  jobId: objectId('Job id'),
});

// A chosen option position (0-3) in the shuffled list the applicant saw.
const answerPosition = z
  .number({ message: 'Each answer must be a number' })
  .int('Each answer must be a whole number')
  .min(0, 'Each answer must be between 0 and 3')
  .max(3, 'Each answer must be between 0 and 3');

// POST /api/applications/submit. attemptId is only needed when the job has
// screening; a job without screening accepts a cover note on its own.
export const applicationSubmitSchema = z.object({
  jobId: objectId('Job id'),
  attemptId: objectId('Attempt id').optional(),
  answers: z.array(answerPosition).default([]),
  coverNote: z
    .string()
    .trim()
    .max(1000, 'Cover note must be at most 1000 characters')
    .default(''),
});

// PATCH /api/applications/:id/status
export const applicationStatusSchema = z.object({
  status: z.enum(['shortlisted', 'rejected'], {
    message: 'Status must be either shortlisted or rejected',
  }),
});

// --- Saved jobs -------------------------------------------------------------

// POST/DELETE /api/saved/:jobId
export const jobIdParamSchema = z.object({ jobId: objectId('Job id') });

// --- Job alerts -------------------------------------------------------------

// An empty string means "any" for the match fields, mirroring the job filters.
const alertText = (label) =>
  z.string().trim().max(100, `${label} must be at most 100 characters`);

// A job type, or "" for "any type".
const alertJobType = z.union([z.enum(JOB_TYPES), z.literal('')], {
  message: 'Select a valid job type',
});

// POST /api/alerts
export const alertCreateSchema = z.object({
  keyword: alertText('Keyword').default(''),
  location: alertText('Location').default(''),
  category: alertText('Category').default(''),
  jobType: alertJobType.default(''),
  frequency: z.enum(ALERT_FREQUENCIES, {
    message: 'Frequency must be daily or weekly',
  }).default('daily'),
  active: z.boolean().default(true),
});

// PATCH /api/alerts/:id - every field is optional, but at least one is expected.
export const alertUpdateSchema = z.object({
  keyword: alertText('Keyword').optional(),
  location: alertText('Location').optional(),
  category: alertText('Category').optional(),
  jobType: alertJobType.optional(),
  frequency: z
    .enum(ALERT_FREQUENCIES, { message: 'Frequency must be daily or weekly' })
    .optional(),
  active: z.boolean().optional(),
});

const jobFields = {
  title: requiredText('Title'),
  company: requiredText('Company'),
  location: requiredText('Location'),
  jobType: z.enum(JOB_TYPES, { message: 'Select a valid job type' }),
  category: requiredText('Category'),
  salaryMin: z.coerce
    .number()
    .min(0, 'Minimum salary cannot be negative')
    .optional(),
  salaryMax: z.coerce
    .number()
    .min(0, 'Maximum salary cannot be negative')
    .optional(),
  description: z
    .string({ message: 'Description is required' })
    .trim()
    .min(1, 'Description is required'),
  requirements: z
    .array(
      z
        .string({ message: 'Requirement cannot be empty' })
        .trim()
        .min(1, 'Requirement cannot be empty'),
    )
    .default([]),
  // nullable means "remove the screening pool" on update.
  screening: screeningSchema.nullable().optional(),
};

export const jobSchema = z.object(jobFields);

// Updates send the same fields, but a partial body is allowed.
export const jobUpdateSchema = z.object(jobFields).partial();

// --- Query and params -------------------------------------------------------

// Page numbers are capped so a very large ?page= cannot make the server skip an
// unbounded number of documents. Non-numeric input falls back to page 1.
const MAX_PAGE = 1000;

const pageQuery = z
  .string()
  .optional()
  .transform((value) => {
    const parsed = Number.parseInt(value ?? '', 10);
    if (!Number.isFinite(parsed) || parsed < 1) return 1;
    return Math.min(parsed, MAX_PAGE);
  });

const optionalText = (max) => z.string().trim().max(max).optional();

// GET /api/jobs
export const jobListQuerySchema = z.object({
  keyword: optionalText(100),
  location: optionalText(100),
  category: optionalText(100),
  jobType: z.enum(JOB_TYPES).optional(),
  page: pageQuery,
});

// GET /api/jobs/mine
export const myJobsQuerySchema = z.object({
  id: objectId('Job id').optional(),
  page: pageQuery,
});

// GET /api/jobs/:id/applications
export const jobApplicationsQuerySchema = z.object({
  page: pageQuery,
});

// GET /api/applications/mine
export const myApplicationsQuerySchema = z.object({
  page: pageQuery,
});

// GET /api/saved. `ids=1` returns only the saved job ids.
export const savedListQuerySchema = z.object({
  page: pageQuery,
  ids: z.literal('1').optional(),
});

// The ":id" route params (Mongo ObjectIds).
export const idParamSchema = z.object({ id: objectId('Id') });

// Rejects any query value that is not a plain string. This stops MongoDB
// operators smuggled in as objects (e.g. ?keyword[$ne]=x) reaching a filter.
export function rejectObjectQuery(req, res, next) {
  for (const value of Object.values(req.query ?? {})) {
    if (typeof value !== 'string') {
      return res.status(400).json({ message: 'Invalid query parameters' });
    }
  }
  next();
}

const validationError = (res, result) =>
  res.status(400).json({
    message: 'Validation failed',
    errors: result.error.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    })),
  });

// Validates req.body with a zod schema and replaces it with the parsed data.
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) return validationError(res, result);

    req.body = result.data;
    next();
  };
}

// Validates req.query. req.query is a read-only getter in Express 5, so the
// parsed data is stored on req.validatedQuery instead of being assigned back.
export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);
    if (!result.success) return validationError(res, result);

    req.validatedQuery = result.data;
    next();
  };
}

// Validates req.params and replaces it with the parsed data.
export function validateParams(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) return validationError(res, result);

    req.params = result.data;
    next();
  };
}
