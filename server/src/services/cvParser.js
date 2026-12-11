import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

const PDF_EXTENSION = '.pdf';
const DOCX_EXTENSION = '.docx';

/**
 * Pulls plain text out of an uploaded CV. The extension and the file's magic
 * bytes have already been checked before this is called, so only ".pdf" and
 * ".docx" reach here. Throws when the document cannot be read.
 */
export async function extractCvText(buffer, extension) {
  if (extension === PDF_EXTENSION) {
    const parser = new PDFParse({ data: buffer });
    try {
      const { text } = await parser.getText();
      // pdf-parse joins pages with a "-- N of M --" marker; drop it so only the
      // document's own words are kept.
      return (text ?? '').replace(/--\s*\d+\s+of\s+\d+\s*--/g, ' ');
    } finally {
      await parser.destroy();
    }
  }

  if (extension === DOCX_EXTENSION) {
    const { value } = await mammoth.extractRawText({ buffer });
    return value ?? '';
  }

  throw new Error('Unsupported file type');
}
