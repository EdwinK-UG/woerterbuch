/* One page for the B2 films in filme.js: index.html?film=<chapter>. */
import { playScene } from '../buehne/szene.js?v=3485591113';
import { FILME } from './filme.js?v=2141090705';

const n = new URLSearchParams(location.search).get('film'), film = Object.hasOwn(FILME, n) ? FILME[n] : null;
if (film) {
  const [set, cast, title, story, more = {}] = film;       // more: a film's own options (base, art, clothes, roomy …), as playScene takes them
  document.title = title; document.getElementById('stage').setAttribute('aria-label', `${title}: ${story}`);
  playScene({ base: 'k' + n, set, cast: cast.split(' '), cases: false, langs: ['en'], hook: '__film', details: true, z0: 4, ...more });
} else document.getElementById('load').textContent = 'Diesen Film gibt es hier nicht.';
