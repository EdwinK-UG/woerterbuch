/* C1 chapter 7 in 3D · Radio Dorfwelle, the morning after the storm: Frau Adler, Opa Sepp and Anton are drawn in 3D with the
   real things in their hands (cast3d.js). Its places, things, sounds and movements are its own (assets/film/k414/); the few
   pictures that show words of the lesson come with the private scene file (things). */
import { playScene } from '../buehne/szene.js?v=3485591113';
import { createCast3d } from '../buehne/cast3d.js?v=1141921434';

const cast3d = createCast3d({ dir: new URL('../../assets/film/k414/cast/', import.meta.url) });
playScene({ base: 'k414', set: 'funkwagen', sets: ['dorfwiese', 'dorfhalle', 'steinbruecke'], cast: ['adler', 'opa', 'anton'], cases: false, langs: ['en'], hook: '__dorfwelle', minW: 3.7, z0: 2.55, edge: 3.2, roomy: true, art: true, corner: true,
  cast3d, sprites: { adler: cast3d.make('di'), opa: cast3d.make('oi'), anton: cast3d.make('ai') } });
