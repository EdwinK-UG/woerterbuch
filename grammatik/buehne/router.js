/* Generic scene entry point. Film identity is URL data; the player remains shared by every chapter. */
import { playScene } from './szene.js?v=9';

const q = new URLSearchParams(location.search);
const base = q.get('base') || '';
const set = q.get('set') || 'werkstatt';
const cast = (q.get('cast') || 'lena,anton').split(',').filter(Boolean);
const langs = (q.get('langs') || 'de').split(',').filter(Boolean);
if (!/^k\d{1,4}$/.test(base)) throw new Error('Missing scene base');
playScene({ base, set, cast, cases: q.get('cases') === '1', feedback: base, langs, hook: '__generic_scene' });
