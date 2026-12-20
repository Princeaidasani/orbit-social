const MAX_SIDE = 1280;
const QUALITY = 0.82;

/**
 * Shrink a photo in the browser before uploading it. A 5 MB phone photo becomes about 200 KB,
 * which uploads fast on mobile data and keeps the database small.
 */
export async function compressImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error('That file could not be opened. Choose a JPG, PNG or WebP image.');
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));

  const context = canvas.getContext('2d');
  context.fillStyle = '#fff'; // JPEG has no transparency, so see-through areas become white
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise((resolve) => {
    canvas.toBlob(resolve, 'image/jpeg', QUALITY);
  });
  if (!blob) throw new Error('That image is too large for this device. Choose a smaller one.');
  return blob;
}
