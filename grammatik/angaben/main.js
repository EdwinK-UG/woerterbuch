/* "Der Abend vor der Prüfung" – B2 Kapitel 4 (internal id 89, Zeit, Grund, Art und Ort: Angaben in der Satzmitte).
   Evening in Lena's flat before her university exam, with Frau Adler visiting, and the next morning on the way to the
   university: a wooden four-compartment shelf sorts Angaben by wann, warum, wie and wo (tekamolo). */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k89', set: 'wohnung', cast: ['lena', 'adler'], sets: ['dorf'], cases: false, feedback: 'k89', langs: ['de', 'en'], hook: '__angaben' });
