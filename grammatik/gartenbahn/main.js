/* k415 · Die Gartenbahn: the engine is the verb that changes, the three wagons are the verbs at the end. It goes on where
   the chapter's opening film stops, so the scene file starts after the lines that film tells. Its places, pictures, things,
   sounds and the clothes of its two people are its own (assets/film/k415/). */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k415', set: 'garten', cast: ['lena', 'huber'], sets: ['teich'], cases: false, langs: ['en'], hook: '__gartenbahn', minW: 3.7, z0: 2.55, edge: 2.84, roomy: true, art: true, corner: true, clothes: ['lena', 'huber'] });
