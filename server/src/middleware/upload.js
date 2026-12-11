import path from 'node:path';
import multer from 'multer';

const MAX_CV_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(['.pdf', '.docx']);

// Files are held in memory only. The raw upload is never written to disk or to
// a public folder - only the extracted text is kept, and it is stored on the
// application document.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CV_BYTES, files: 1 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname || '').toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(extension)) {
      return cb(new Error('Attach a PDF or DOCX file'));
    }
    cb(null, true);
  },
});

const hasPdfHeader = (buffer) =>
  buffer.length >= 5 && buffer.subarray(0, 5).toString('latin1') === '%PDF-';

// A DOCX is a ZIP archive, so it starts with the "PK" local file signature.
const hasZipHeader = (buffer) =>
  buffer.length >= 4 &&
  buffer[0] === 0x50 &&
  buffer[1] === 0x4b &&
  [0x03, 0x05, 0x07].includes(buffer[2]);

// Confirms the bytes really look like the format the extension claims, so a
// renamed file (or one with a spoofed MIME type) cannot slip through.
const contentMatchesExtension = (file) => {
  const extension = path.extname(file.originalname || '').toLowerCase();
  if (extension === '.pdf') return hasPdfHeader(file.buffer);
  if (extension === '.docx') return hasZipHeader(file.buffer);
  return false;
};

const uploadErrorMessage = (error) => {
  if (error.code === 'LIMIT_FILE_SIZE') return 'Your CV must be 5MB or smaller';
  if (error.code === 'LIMIT_FILE_COUNT') return 'Only one CV can be attached';
  if (error.code === 'LIMIT_UNEXPECTED_FILE') return 'Attach your CV in the "cv" field';
  return error.message || 'We could not read that file';
};

/**
 * Accepts an optional "cv" file on a multipart request (5MB max, PDF or DOCX
 * only), verifies its content, and normalises the JSON-encoded "answers" field
 * multipart sends as a string. Requests without a file (plain JSON) pass
 * straight through.
 */
export function handleCvUpload(req, res, next) {
  upload.single('cv')(req, res, (error) => {
    if (error) {
      return res.status(400).json({ message: uploadErrorMessage(error) });
    }

    if (req.file && !contentMatchesExtension(req.file)) {
      return res
        .status(400)
        .json({ message: 'That file is not a valid PDF or DOCX document' });
    }

    if (typeof req.body?.answers === 'string') {
      try {
        req.body.answers = JSON.parse(req.body.answers);
      } catch {
        // Leave the raw string in place so the validator rejects it clearly.
      }
    }

    // Multipart sends booleans as strings ("true"/"false"), so coerce the
    // consent flag before the schema (which expects a real boolean) sees it.
    if (typeof req.body?.consentToPool === 'string') {
      req.body.consentToPool = req.body.consentToPool === 'true';
    }

    next();
  });
}
