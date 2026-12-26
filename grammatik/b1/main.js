import { playScene } from '../buehne/szene.js?v=20';
import { B1_FILMS } from './catalog.js?v=1';
import { b1Stage, prepareArt } from './drawing.js?v=1';
import { makeMiaSprites, makeSprites } from '../a1/mia.js?v=2';

const id = new URLSearchParams(location.search).get('chapter');
const film = Object.hasOwn(B1_FILMS, id) ? B1_FILMS[id] : null;
const makeFinn = (actor, stage) => makeSprites(actor, stage, { folder: 'finn-a2', extension: 'png', offset: .056, sit: false });
if (film) {
  playScene({
    base: film.scene, sceneTag: film.tag, set: film.chapter === 51 ? 'b1press' : 'b1series',
    cast: film.cast, langs: ['en'], minW: film.minW, hook: '__b1Film',
    sprites: { mia: makeMiaSprites, finn: makeFinn }, keepTrying: true,
    feedback: { scene: film.scene, animation: film.animation },
    makeSet: (_, background, foreground) => b1Stage(film, background, foreground),
    onSceneLoad: prepareArt,
  });
} else {
  document.querySelector('#load').textContent = 'Choose a B1 lesson in Deutschklinik to watch its film.';
}
