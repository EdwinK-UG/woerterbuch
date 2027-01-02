/* C1 chapter 9 in 3D · Im Reparaturcafé: Anton and Herr Berger are drawn in 3D with the real things in their hands (cast3d.js).
   Its places, things, sounds and movements are its own (assets/film/k417r/); the few pictures that show words of the
   lesson come with the private scene file (things, setItems). The chapter's other film (grammatik/c1/) stands below it. */
import { playScene } from '../buehne/szene.js?v=3485591113';
import { createCast3d } from '../buehne/cast3d.js?v=1141921434';

const cast3d = createCast3d({ dir: new URL('../../assets/film/k417r/cast/', import.meta.url) });
playScene({ base: 'k417r', set: 'cafe', cast: ['berger', 'anton'], cases: false, langs: ['en'], hook: '__reparaturcafe', minW: 3.7, z0: 2.55, edge: 3.42, roomy: true, art: true, corner: true,
  cast3d, sprites: { anton: cast3d.make('ai'), berger: cast3d.make('bst') } });
