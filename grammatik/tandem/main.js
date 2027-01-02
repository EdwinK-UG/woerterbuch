/* k176 · Mit dem Tandem am Fluss: a sentence is a bike path, and road signs show where a comma stands. Its places, pictures,
   things, sounds and the figures whose hands can be led are its own (assets/film/k176/). The two short films of Anton
   writing show words of the lesson, so they come with the private recordings (cues k176-en-long|clip:…|-). */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k176', set: 'flussweg', cast: ['huber', 'anton', 'adler'], cases: false, langs: ['en'], hook: '__tandem', minW: 3.7, z0: 2.55, roomy: true, art: true, clothes: ['anton', 'huber', 'adler'] });
