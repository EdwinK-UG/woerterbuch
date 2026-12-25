import { screenshotCount, screenshotSize } from '../../grammatik/buehne/feedback-attachments.mjs';

const metadataLimit = 128_000; // 32,000 UTF-16 characters, plus multipart headers
const invalid = (status, error) => ({ status, error });

async function boundedBody(req, limit) {
  if (Number(req.headers.get('Content-Length')) > limit) return null;
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function imageType(bytes) {
  const starts = (signature, offset = 0) => signature.every((n, i) => bytes[offset + i] === n);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length >= 45 && starts([137, 80, 78, 71, 13, 10, 26, 10])
      && view.getUint32(8) === 13 && starts([73, 72, 68, 82], 12)
      && view.getUint32(16) > 0 && view.getUint32(20) > 0
      && starts([0, 0, 0, 0, 73, 69, 78, 68, 174, 66, 96, 130], bytes.length - 12)) return 'png';
  if (bytes.length >= 8 && starts([255, 216, 255]) && starts([255, 217], bytes.length - 2)) return 'jpg';
  if (bytes.length >= 21 && starts([82, 73, 70, 70]) && starts([87, 69, 66, 80], 8)
      && starts([86, 80, 56], 12) && [32, 76, 88].includes(bytes[15])
      && view.getUint32(4, true) === bytes.length - 8) return 'webp';
  return '';
}

export const screenshotMime = (extension) => ({ png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp' })[extension];

export function storedScreenshots(keys) {
  return JSON.parse(keys).map(key => {
    const [, extension] = /^feedback-screenshots\/[0-9a-f-]{36}\/[1-5]\.(png|jpg|webp)$/.exec(key);
    return { key, extension };
  });
}

export async function feedbackBody(req) {
  const contentType = req.headers.get('Content-Type') || '';
  const isMultipart = /^multipart\/form-data\s*;/i.test(contentType);
  try {
    const bytes = await boundedBody(req, metadataLimit + (isMultipart ? screenshotSize * screenshotCount : 0));
    if (!bytes) return invalid(413, 'Feedback or screenshots are too large.');
    let raw;
    const screenshots = [];
    if (isMultipart) {
      const form = await new Response(bytes, { headers: { 'Content-Type': contentType } }).formData();
      const metadata = form.getAll('feedback'), images = form.getAll('screenshot');
      if (metadata.length !== 1 || typeof metadata[0] !== 'string')
        return invalid(400, 'Invalid feedback.');
      if (images.length > screenshotCount) return invalid(400, 'Too many screenshots.');
      raw = metadata[0];
      for (const file of images) {
        if (typeof file === 'string') return invalid(415, 'Choose a PNG, JPEG or WebP screenshot.');
        if (file.size > screenshotSize) return invalid(413, 'Screenshot is too large.');
        const data = new Uint8Array(await file.arrayBuffer());
        const extension = imageType(data);
        if (!extension) return invalid(415, 'Choose a PNG, JPEG or WebP screenshot.');
        screenshots.push({ data, extension });
      }
    } else {
      raw = new TextDecoder().decode(bytes);
    }
    if (raw.length > 32_000) return invalid(413, 'Feedback is too long.');
    return { body: JSON.parse(raw), screenshots };
  } catch {
    return invalid(400, 'Invalid feedback.');
  }
}
