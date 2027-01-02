/* "Das Schachfest" – B2 Kapitel 5 (internal id 90, Enge Begleiter des Verbs und ihre Position).
   Saturday on the village meadow: Opa Sepp and Herr Berger at the chess festival, with a row of folding chairs where the
   Verbgefährte takes the reserved seat right before the second verb part. */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k90', set: 'dorf', cast: ['opa', 'berger', 'huber'], cases: false, feedback: 'k90', langs: ['de', 'en'], hook: '__begleiter' });
