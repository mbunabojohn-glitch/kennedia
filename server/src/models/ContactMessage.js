import mongoose from 'mongoose';

// A message sent through the public contact form. No email is sent yet - the
// message is only stored so support can pick it up later.
const contactMessageSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true,
    maxlength: 80,
    required: true,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: 254,
    required: true,
  },
  subject: {
    type: String,
    trim: true,
    maxlength: 120,
    required: true,
  },
  // Capped at 2000 characters, matching the validator.
  message: {
    type: String,
    trim: true,
    maxlength: 2000,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ContactMessage = mongoose.model('ContactMessage', contactMessageSchema);

export default ContactMessage;
