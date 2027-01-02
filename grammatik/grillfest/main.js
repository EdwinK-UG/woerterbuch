/* k412 · Frau Huber bleibt dabei: with selbst wenn and auch wenn the result stays the same. Its places, pictures and things are its own
   (assets/film/k412/). Its opening film tells the start of the story, so those lines are not in the scene. */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k412', set: 'garten', cast: ['huber', 'berger', 'lena'], cases: false, langs: ['en'], hook: '__grillfest', minW: 3.7, roomy: true, art: true });
