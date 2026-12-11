import ContactMessage from '../models/ContactMessage.js';

// POST /api/contact - public. Stores a message from the contact form. No email
// is sent yet; the message is only persisted.
export async function createContactMessage(req, res) {
  const { name, email, subject, message, website } = req.body;

  // Honeypot: the "website" field is hidden from real users, so a value in it
  // means a bot filled the form. Reply as if it worked, but store nothing.
  if (website) {
    return res
      .status(201)
      .json({ message: 'Thanks - your message has been sent.' });
  }

  await ContactMessage.create({ name, email, subject, message });

  res.status(201).json({ message: 'Thanks - your message has been sent.' });
}
