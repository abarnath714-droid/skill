import crypto from 'crypto';
import { Router } from 'express';
import { db } from '../database/jsonStore.ts';
import {
  clearSessionCookie,
  requireAuth,
  sanitizeUser,
  setSessionCookie,
} from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import { hashPassword, signSessionToken, verifyPassword } from '../services/authService.ts';
import type { UserRecord } from '../types.ts';

const router = Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', (req, res) => {
  const { name, email, password, confirmPassword } = req.body ?? {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    return;
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (typeof password !== 'string' || password.length < 6 || password.length > 100) {
    res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    return;
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    res.status(400).json({ error: 'Passwords do not match.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = db.getUsers();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const now = new Date().toISOString();
  const newUser: UserRecord = {
    id: `usr_${crypto.randomUUID().slice(0, 10)}`,
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    education: 'Undergraduate Student',
    college: 'University / College',
    targetJobRole: 'Full Stack Developer',
    skills: [
      { name: 'HTML', level: 'Intermediate' },
      { name: 'CSS', level: 'Beginner' },
      { name: 'Python', level: 'Beginner' },
    ],
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  db.saveUsers(users);

  const token = signSessionToken(newUser.id, newUser.email);
  setSessionCookie(req, res, token);
  res.status(201).json({
    user: sanitizeUser(newUser),
    token,
  });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = db.getUsers();
  const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  const token = signSessionToken(user.id, user.email);
  setSessionCookie(req, res, token);
  res.json({
    user: sanitizeUser(user),
    token,
  });
});

router.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

export default router;
