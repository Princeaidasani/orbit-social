import { imageSize } from 'image-size';
import multer from 'multer';
import { HttpError } from '../utils/httpError.js';

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

// The browser shrinks photos before sending them, so 2 MB leaves plenty of room.
export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_BYTES, files: 1 },
}).single('image');

const CONTENT_TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Find the real type from the file's bytes. The name and type sent by the client can be faked. */
export function readImage(file) {
  if (!file) return undefined;
  let info;
  try {
    info = imageSize(file.buffer);
  } catch {
    info = null;
  }
  const contentType = info && CONTENT_TYPES[info.type];
  if (!contentType || !info.width || !info.height) {
    throw new HttpError(400, 'Choose a JPG, PNG or WebP image');
  }
  return { data: file.buffer, contentType, width: info.width, height: info.height };
}
