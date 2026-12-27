# Willkommen in Seedorf

The walk-in world of the vocabulary topic "Person" (A1, chapter 201). It opens over the whole screen from a card at the
top of the topic (`WELTEN`, `weltCard` and `openWelt` in `grammatik/grammatik.js`); the word list, tips and exercises below it are unchanged.

- `grammatik/seedorf/`: the code. `start.js` asks the app page for the topic's private files and starts `welt.js` (street,
  people, the 50 word scenes); `spiele.js` holds the ten games, `ton.js` the sound, `formular.js` the form, `karte.js` the map.
- `assets/seedorf/`: pictures drawn in 3D, fonts (SIL Open Font License), the Rive player (`@rive-app/canvas-single` 2.61.0, MIT) and three.js 0.188 (MIT).
- Private bucket, `k201/`: the words, sentences and board texts (`worte.json`; the code names them `TX[n]`), voices and
  sounds in one pack per place, and one Rive file per person. They are named by their content like recordings and listed in
  `k201/manifest.json` as `seedorf|<name>`; the film-audio route signs the links. The frame keeps them in the browser's
  cache (`wb-seedorf`), so a second visit loads almost nothing.
- The files here are built from the world's own sources. To change it, build again, upload the new private files first and
  the manifest last, then merge. The version in `grammatik.js` and in every file is one and the same (`tests/seedorf.test.cjs`).
- To take it out of the app, remove the entry in `WELTEN`.
