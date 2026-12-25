const milliseconds = value => Number.isInteger(value) && value >= 0 && value <= 3_600_000;
const lineId = value => typeof value === 'string' && /^[a-z][a-z0-9_]{0,31}$/.test(value);

export function feedbackPosition(value) {
  if (!value || !['watch', 'practice'].includes(value.part) ||
      !Number.isInteger(value.index) || value.index < 1 || value.index > 100 || !milliseconds(value.ms)) return null;
  const position = { part: value.part, index: value.index, ms: value.ms, muted: value.muted === true };
  if (value.part === 'watch' && lineId(value.cue) && Number.isInteger(value.take) &&
      value.take >= 1 && value.take <= 100 && milliseconds(value.cueMs)) {
    Object.assign(position, { cue: value.cue, take: value.take, cueMs: value.cueMs });
  }
  return position;
}

export function readFeedbackPosition(json) {
  try { return feedbackPosition(JSON.parse(json)); } catch { return null; }
}

export function feedbackTime(ms) {
  const seconds = Math.floor(ms / 1000);
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') + '.' + String(ms % 1000).padStart(3, '0');
}

export function feedbackJump(row) {
  if (!/^k\d{1,4}$/.test(row.scene) || !/^(de|en|sw|fr)-long$/.test(row.version)) return '';
  const position = feedbackPosition(row.position);
  if (!position) return '';
  const query = new URLSearchParams({ edition: row.animation || 'archive', lang: row.version.slice(0, 2), seek: JSON.stringify(position) });
  return '#/g/'+Number(row.scene.slice(1))+'/film?'+query;
}
