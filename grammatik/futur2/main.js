/* "Lenas Umzug auf dem Zeitband" – C1 (internal id 439, Futur II: Vermutungen über Vergangenes und Abschlüsse in der
   Zukunft). Moving day: in Antons Werkstatt and in Lena's new flat a glowing time band lies on the floor; guesses about
   what has happened float as see-through bubbles that fill in when they turn out true, and the camera flies ahead to
   Friday to look back at what will be done. Everything the scene does – sets, cast, props, film, practice – is data in
   its private file (.local/scenes/k439-long/lines.json with ?local, or from the lesson page when embedded), played by
   the shared player (grammatik/buehne/szene.js, format v1: docs/scene-format.md). This file only names the scene. */
// Since 25 Dec 2026 a film tells the start of the story (WERKSTATT 439, opening), so the web page plays k439b: k439 without
// those seven lines. k439 itself, the whole story, stays in the private cues for players that have no opening film.
import { playScene } from '../buehne/szene.js?v=3485591113';

playScene({ base: 'k439b', set: 'wohnung', cast: ['lena', 'huber', 'anton'], sets: ['werkstatt'], feedback: 'k439', langs: ['de', 'en'], hook: '__futur2', roomy: true });
