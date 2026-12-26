import { playScene } from '../buehne/szene.js?v=19';
import { A2_FILMS } from './catalog.js?v=1';
import { a2Stage, prepareArt } from './drawing.js?v=1';
import { makeMiaSprites, makeSprites } from '../a1/mia.js?v=2';

const id = new URLSearchParams(location.search).get('chapter');
const film = Object.hasOwn(A2_FILMS, id) ? A2_FILMS[id] : null;
const makeFinn = (actor, stage) => makeSprites(actor, stage, { folder: 'finn-a2', extension: 'png', offset: .056, sit: false });
if (film) {
  playScene({
    base: film.scene, sceneTag: film.tag, set: film.chapter === 31 ? 'laundry' : 'a2studio',
    cast: film.cast, langs: ['en'], minW: film.minW, hook: '__a2Film',
    sprites: { mia: makeMiaSprites, finn: makeFinn }, keepTrying: true,
    feedback: { scene: film.scene, animation: film.animation },
    makeSet: (_, background, foreground) => a2Stage(film, background, foreground),
    onSceneLoad: prepareArt,
  });
} else {
  document.querySelector('#load').textContent = 'Choose an A2 lesson in Deutschklinik to watch its film.';
}
