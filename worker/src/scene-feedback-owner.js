import { A1_FILMS } from '../../grammatik/a1/catalog.js';
import { A2_FILMS } from '../../grammatik/a2/catalog.js';
import { readFeedbackPosition } from '../../grammatik/buehne/feedback-position.mjs';
import { authenticated } from './control.js';
import { screenshotMime, storedScreenshots } from './feedback-screenshot.js';

const reply = (status, value, headers) => new Response(JSON.stringify(value), {
  status,
  headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' },
});

async function isFounder(req, env) {
  const base = new URL(env.SUPABASE_URL);
  if (base.protocol !== 'https:') return false;
  const r = await fetch(new URL('/rest/v1/rpc/is_founder', base), {
    method: 'POST', body: '{}',
    headers: { apikey: env.SUPABASE_PUBLISHABLE_KEY, Authorization: req.headers.get('Authorization'), 'Content-Type': 'application/json' },
    redirect: 'manual', signal: AbortSignal.timeout(7000),
  });
  return r.ok && await r.json() === true;
}

const fields = `id, created, scene, version, animation, act, line, read_at, lang, device, watched, opened_at, position,
  preference, free, understand, pictures, practice, bugs, good, improve,
  screenshot_keys,
  rating_de, rating_en, rating_sw, rating_fr, rating_de_long, rating_en_long, rating_sw_long, rating_fr_long`;
const pageSize = 60;
const safeScene = (value) => typeof value === 'string' && /^k\d{1,4}$/.test(value);
const safeVersion = (value) => typeof value === 'string' && /^(?:(?:de|en|sw|fr)(?:-long)?)?$/.test(value);
const safeAnimation = (value) => typeof value === 'string' && /^(?:a[12]-k\d{1,4}-en-[a-f0-9]{20})?$/.test(value);
const safeRow = n => Number.isSafeInteger(n) && n >= 0;
const whereGroup = 'scene=?1 AND version=?2 AND animation=?3';

export async function sceneFeedbackOwner(req, env, h, checks = {}) {
  if (!['GET', 'POST'].includes(req.method)) return reply(405, { error: 'GET or POST only.' }, h);
  const user = await (checks.authenticate || authenticated)(req, env, h);
  if (user instanceof Response) return user;
  if (!await (checks.isFounder || isFounder)(req, env)) return reply(403, { error: 'Owner access required.' }, h);

  if (req.method === 'POST') {
    let body;
    try { body = await req.json(); } catch { return reply(400, { error: 'Invalid request.' }, h); }
    if (!body || !safeScene(body.scene) || !safeVersion(body.version) || !safeAnimation(body.animation) || !safeRow(body.through))
      return reply(400, { error: 'Invalid feedback group.' }, h);
    await env.DB.prepare(`UPDATE scene_feedback SET read_at=?5 WHERE ${whereGroup} AND id<=?4 AND read_at IS NULL`)
      .bind(body.scene, body.version, body.animation, body.through, new Date().toISOString()).run();
    return reply(200, { read: true }, h);
  }

  const query = new URL(req.url).searchParams;
  if (query.has('screenshot')) {
    const id = Number(query.get('screenshot')), position = Number(query.get('position'));
    if (!safeRow(id) || !id || !safeRow(position) || !position) return reply(400, { error: 'Invalid screenshot.' }, h);
    const row = await env.DB.prepare('SELECT screenshot_keys FROM scene_feedback WHERE id=?1').bind(id).first();
    const attachment = row && storedScreenshots(row.screenshot_keys)[position - 1];
    const image = attachment && await env.FILM_AUDIO?.get(attachment.key);
    if (!image) return reply(404, { error: 'Screenshot not found.' }, h);
    return new Response(image.body, {
      headers: { ...h, 'Content-Type': screenshotMime(attachment.extension), 'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, no-store', 'Content-Disposition': `attachment; filename="feedback-${id}-${position}.${attachment.extension}"` },
    });
  }

  if (!query.has('rows')) {
    const { results } = await env.DB.prepare(`SELECT scene, version, animation, COUNT(*) AS count,
      SUM(read_at IS NULL) AS unread, MAX(created) AS latest FROM scene_feedback
      GROUP BY scene, version, animation ORDER BY (SUM(read_at IS NULL)>0) DESC, latest DESC`).all();
    const groups = results.map(group => {
      const id = Number(group.scene.slice(1));
      const film = group.animation && (A1_FILMS[id] || A2_FILMS[id]);
      return { ...group, title: film?.title || group.scene, chapter: film?.chapter || null,
        level: film ? (A2_FILMS[id] ? 'A2' : 'A1') : null };
    });
    return reply(200, { groups }, h);
  }

  const after = Number(query.get('after') || 0), scene = query.get('scene');
  const version = query.get('version') || '', animation = query.get('animation') || '';
  if (!safeRow(after) || scene && (!safeScene(scene) || !safeVersion(version) || !safeAnimation(animation)))
    return reply(400, { error: 'Invalid feedback group or page.' }, h);
  let snapshot = Number(query.get('snapshot') || 0);
  if (!safeRow(snapshot)) return reply(400, { error: 'Invalid snapshot.' }, h);
  if (!query.has('snapshot')) {
    const boundary = await env.DB.prepare('SELECT COALESCE(MAX(id), 0) AS id FROM scene_feedback').first();
    snapshot = boundary.id;
  }
  const statement = scene
    ? env.DB.prepare(`SELECT ${fields} FROM scene_feedback WHERE ${whereGroup} AND id>?4 AND id<=?5 ORDER BY id LIMIT ?6`)
      .bind(scene, version, animation, after, snapshot, pageSize + 1)
    : env.DB.prepare(`SELECT ${fields} FROM scene_feedback WHERE id>?1 AND id<=?2 ORDER BY id LIMIT ?3`).bind(after, snapshot, pageSize + 1);
  const { results } = await statement.all();
  const rows = results.slice(0, pageSize).map(({ screenshot_keys, position, ...row }) => ({
    ...row, position: readFeedbackPosition(position), screenshots: storedScreenshots(screenshot_keys).map(({ extension }) => extension),
  }));
  return reply(200, { rows, snapshot, next: results.length > pageSize ? rows.at(-1).id : null }, h);
}
