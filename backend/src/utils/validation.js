import mongoose from 'mongoose';
import { z } from 'zod';
import { HttpError } from './httpError.js';

export const signupSchema = z.object({
  username: z
    .string('Enter a username')
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Use 3 to 20 letters, numbers or underscores'),
  email: z.string('Enter your email').trim().toLowerCase().pipe(z.email('Enter a valid email')),
  // bcrypt ignores everything after 72 bytes, so longer passwords are rejected.
  password: z
    .string('Enter a password')
    .min(8, 'Use at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'Use a shorter password'),
});

export const loginSchema = z.object({
  email: z.string('Enter your email').trim().toLowerCase().min(1, 'Enter your email'),
  password: z.string('Enter your password').min(1, 'Enter your password'),
});

export const postTextSchema = z.string().trim().max(1000, 'Keep the post under 1000 characters').default('');

export const commentSchema = z.object({
  text: z
    .string('Write a comment first')
    .trim()
    .min(1, 'Write a comment first')
    .max(300, 'Keep the comment under 300 characters'),
});

/** Turn a string from the URL into an ObjectId, or answer 400. */
export function toObjectId(value, label = 'id') {
  if (typeof value !== 'string' || !/^[a-f\d]{24}$/i.test(value)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
  return new mongoose.Types.ObjectId(value);
}

/** Read ?limit= and keep it between 1 and max. */
export function toLimit(value, fallback, max) {
  const limit = Number.parseInt(value, 10);
  return Number.isNaN(limit) ? fallback : Math.min(Math.max(limit, 1), max);
}
