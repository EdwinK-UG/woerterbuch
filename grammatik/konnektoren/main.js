/* k87 · Sturm am Bahnhof: the station, its word trains and connectors. */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k87', set: 'bahnhof', cast: ['adler', 'berger'], cases: false, feedback: 'k87', langs: ['de', 'en'], hook: '__konnektoren' });
