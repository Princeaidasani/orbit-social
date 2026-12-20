import multer from 'multer';
import { ZodError } from 'zod';
import { HttpError } from '../utils/httpError.js';

export const notFound = (_req, _res, next) => next(new HttpError(404, 'Not found'));

/** Every failure ends here, so all errors reach the client in one shape: { message, fields? }. */
export function errorHandler(err, _req, res, next) {
  if (res.headersSent) return next(err);
  const { status, message, fields } = describe(err);
  if (status >= 500) console.error(err);
  return res.status(status).json({ message, ...(fields && { fields }) });
}

function describe(err) {
  if (err instanceof HttpError) return err;

  if (err instanceof ZodError) {
    const fields = {};
    for (const { path, message } of err.issues) fields[path[0] ?? 'text'] ??= message;
    return { status: 400, message: err.issues[0].message, fields };
  }

  if (err instanceof multer.MulterError) {
    const tooBig = err.code === 'LIMIT_FILE_SIZE';
    return { status: tooBig ? 413 : 400, message: tooBig ? 'The image must be under 2 MB' : err.message };
  }

  // Duplicate key: two people cannot take the same username or email, even at the same moment.
  if (err.code === 11000 && err.keyPattern) {
    const [field] = Object.keys(err.keyPattern);
    const message = `That ${field} is already taken`;
    return { status: 409, message, fields: { [field]: message } };
  }

  // Errors from Express itself, such as a malformed JSON body.
  if (err.expose && err.status < 500) return { status: err.status, message: 'The request is not valid' };

  return { status: 500, message: 'Something went wrong on our side. Try again.' };
}
