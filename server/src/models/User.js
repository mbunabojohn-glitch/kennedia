import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    // Required for email/password accounts, but Google-only accounts have none.
    required: function requiredPassword() {
      return !this.googleId;
    },
    minlength: 8,
    // Excluded from queries by default so it never leaks into responses.
    // Select it explicitly where needed: User.findOne({ email }).select('+password')
    select: false,
  },
  // Set for accounts created or linked through Google sign-in. Sparse so the
  // unique index still allows many accounts that have no googleId.
  googleId: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
  },
  avatar: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ['seeker', 'employer'],
    default: 'seeker',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Hash the password with bcrypt whenever it is set or changed.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

// Defence in depth: even if the password is selected, strip it from JSON output.
userSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.password;
    return ret;
  },
});

const User = mongoose.model('User', userSchema);

export default User;
