import { playScene } from '../buehne/szene.js?v=3485591113';
import { A1_FILMS } from './catalog.js?v=1785834109';
import { a1Stage, prepareArt } from './drawing.js?v=3606322212';
import { makeMiaSprites } from './mia.js?v=1913877810';
import { stageLesson, layoutPlayer } from './player.js?v=3631683585';

const id = new URLSearchParams(location.search).get('chapter');
const film = Object.hasOwn(A1_FILMS,id) ? A1_FILMS[id] : null;
if (film) {
  const player = playScene({
    base: film.scene, sceneTag: film.tag, set: 'a1', cast: film.cast, langs: ['en'],
    z0: 3.12, minW: film.minW, hook: '__a1Film', sprites: { mia: makeMiaSprites }, keepTrying: true,
    feedback: { scene: film.scene, animation: film.animation },
    makeSet: (_, background, foreground) => a1Stage(film, background, foreground),
    onSceneLoad(scene) { stageLesson(scene); prepareArt(scene); },
  });
  layoutPlayer(player);
} else {
  document.querySelector('#load').textContent='Choose an A1 lesson in Deutschklinik to watch its film.';
}
