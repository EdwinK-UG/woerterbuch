/* k408 · Im Wartezimmer: known things on the left, new ones on the right. Its places, pictures and things are its own
   (assets/film/k408/). */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k408', set: 'praxis', cast: ['huber', 'lena', 'opa', 'anton'], sets: ['sprechzimmer', 'linde'], cases: false, langs: ['en'], hook: '__wartezimmer', minW: 3.7, roomy: true, art: true });
