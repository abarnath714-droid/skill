import { Router } from 'express';
import { db } from '../database/jsonStore.ts';
import { requireAuth, sanitizeUser } from '../middleware/auth.ts';
import type { AuthenticatedRequest } from '../middleware/auth.ts';
import type { SkillEntry, SkillLevel } from '../types.ts';

const router = Router();
const VALID_LEVELS = new Set<SkillLevel>(['Beginner', 'Intermediate', 'Advanced']);
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.get('/', requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ profile: req.user });
});

router.put('/', requireAuth, (req: AuthenticatedRequest, res) => {
  const userId = req.user!.id;
  const { name, email, education, college, targetJobRole, skills } = req.body ?? {};

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 80) {
    res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
    return;
  }
  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    res.status(400).json({ error: 'Please provide a valid email address.' });
    return;
  }
  if (typeof education !== 'string' || education.trim().length > 120) {
    res.status(400).json({ error: 'Education field is invalid.' });
    return;
  }
  if (typeof college !== 'string' || college.trim().length > 140) {
    res.status(400).json({ error: 'College field is invalid.' });
    return;
  }
  if (typeof targetJobRole !== 'string' || targetJobRole.trim().length > 80) {
    res.status(400).json({ error: 'Target job role is invalid.' });
    return;
  }

  let validatedSkills: SkillEntry[] = [];
  if (Array.isArray(skills)) {
    const seen = new Set<string>();
    for (const item of skills) {
      if (
        item &&
        typeof item.name === 'string' &&
        item.name.trim().length > 0 &&
        item.name.trim().length <= 60 &&
        VALID_LEVELS.has(item.level)
      ) {
        const key = item.name.trim().toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          validatedSkills.push({
            name: item.name.trim(),
            level: item.level,
          });
        }
      }
    }
  }

  const normalizedEmail = email.trim().toLowerCase();
  const users = db.getUsers();
  const duplicateEmail = users.some(
    (u) => u.id !== userId && u.email.toLowerCase() === normalizedEmail
  );
  if (duplicateEmail) {
    res.status(409).json({ error: 'That email address is already in use by another account.' });
    return;
  }

  const idx = users.findIndex((u) => u.id === userId);
  if (idx === -1) {
    res.status(404).json({ error: 'User profile not found.' });
    return;
  }

  users[idx] = {
    ...users[idx],
    name: name.trim(),
    email: normalizedEmail,
    education: education.trim(),
    college: college.trim(),
    targetJobRole: targetJobRole.trim(),
    skills: validatedSkills,
    updatedAt: new Date().toISOString(),
  };

  db.saveUsers(users);
  res.json({
    profile: sanitizeUser(users[idx]),
    message: 'Profile updated successfully.',
  });
});

export default router;
