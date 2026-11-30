import { OAuth2Client } from 'google-auth-library';
import jwt from 'jsonwebtoken';
import { TOKEN_COOKIE } from '../middleware/auth.js';
import User from '../models/User.js';

const TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

// Verifies Google ID tokens. The audience (client id) is passed per call.
const googleClient = new OAuth2Client();

// Base options shared by the set and clear calls.
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
};

// Signs a 7 day token. It is only ever sent in the httpOnly cookie, never
// in the JSON body.
const signToken = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });

const setTokenCookie = (res, user) => {
  res.cookie(TOKEN_COOKIE, signToken(user), {
    ...cookieOptions,
    maxAge: TOKEN_MAX_AGE,
  });
};

export async function signup(req, res) {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(409).json({ message: 'Email is already registered' });
  }

  const user = await User.create({ name, email, password, role });
  setTokenCookie(res, user);
  res.status(201).json({ user });
}

export async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  // Same generic message whether the email is unknown, the password is wrong,
  // or the account is Google-only (no password set).
  if (!user || !user.password || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  setTokenCookie(res, user);
  res.json({ user });
}

// Signs in (or signs up) with a Google ID token. Reuses the same JWT cookie as
// the email/password flow and never returns the token in the body.
export async function google(req, res) {
  const { credential, role } = req.body;

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch {
    return res.status(401).json({ message: 'Invalid Google credential' });
  }

  if (!payload?.email_verified) {
    return res
      .status(401)
      .json({ message: 'Google account email is not verified' });
  }

  const email = payload.email.trim().toLowerCase();
  const { sub: googleId, name, picture: avatar } = payload;

  // 1. Returning Google user.
  let user = await User.findOne({ googleId });

  if (!user) {
    // 2. Existing email account - link the Google id to it.
    user = await User.findOne({ email });
    if (user) {
      user.googleId = googleId;
      await user.save();
    } else {
      // 3. Brand new account from the Google profile.
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        googleId,
        avatar,
        role,
      });
    }
  }

  setTokenCookie(res, user);
  res.json({ user });
}

export function logout(req, res) {
  res.clearCookie(TOKEN_COOKIE, cookieOptions);
  res.json({ message: 'Logged out' });
}

export function me(req, res) {
  res.json({ user: req.user });
}
