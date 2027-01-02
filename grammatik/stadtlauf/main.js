/* k410 · Der Tag nach dem Stadtlauf: two verb parts at the end take wäre, three take hätte. Its places, pictures and things are its own
   (assets/film/k410/). Its opening film tells the start of the story, so those lines are not in the scene. */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k410', set: 'rathaus', cast: ['adler', 'berger', 'anton'], sets: ['markt', 'werkstatt'], cases: false, langs: ['en'], hook: '__stadtlauf', minW: 3.7, roomy: true, art: true });
