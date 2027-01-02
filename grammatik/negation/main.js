/* "Montagmorgen im Büro" – B2 Kapitel 6 (internal id 91, Satznegation und Teilnegation mit nicht).
   Monday morning in the planning office: Frau Huber and Herr Berger at the weekly-plan whiteboard, where nicht glides as
   a stone slider between known items on the left and manner, place and Verbgefährten on the right. */
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k91', set: 'redaktion', cast: ['huber', 'berger', 'anton', 'lena'], cases: false, feedback: 'k91', langs: ['de', 'en'], hook: '__negation' });
