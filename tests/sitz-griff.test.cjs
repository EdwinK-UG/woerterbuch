'use strict';
// Nobody sits on air and nothing hangs beside a hand: seats (grammatik/buehne/sitz.js) and grips (grammatik/buehne/griff.js).
const { test, before } = require('node:test'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url'), ROOT = path.join(__dirname, '..'), at = (f) => pathToFileURL(path.join(ROOT, 'grammatik', 'buehne', f)).href;
let sitz, griff; before(async () => { sitz = await import(at('sitz.js')); griff = await import(at('griff.js')); });
const set = { V: { cam: { z: 100 } }, foot: (x) => ({ x: x * 100, y: 400, k: 1 }) };
const actor = (o) => ({ key: 'berger', x: 1, d: 0, left: false, show: true, sit: true, tx: null, bones: {}, ...o });
const chair = (o) => ({ thing: 'klappstuhl', x: 1, y: 0, d: 0, s: 1, show: true, ...o });

test('a chair goes under whoever sits on it, its back behind their back', () => {
  for (const left of [false, true]) {
    const p = chair(), a = actor({ left }); sitz.fitSeats({ base: 'k0', actors: [a], props: [p], set, dt: 0.02, now: true });
    assert.ok(p.taken); assert.ok(Math.abs(p.fit.x - (1 + (left ? 1 : -1) * sitz.REST.berger[0])) < 1e-9); assert.equal(p.fit.flip, left);
  }
});
test('nobody on it, or a film that lifts its sitter itself: the chair stays where the film puts it', () => {
  for (const a of [actor({ sit: false }), actor({ y: 0.2 }), actor({ show: false }), actor({ x: 4 }), actor({ tx: 2 })]) { const p = chair(); sitz.fitSeats({ base: 'k0', actors: [a], props: [p], set, dt: 0.02, now: true }); assert.ok(!p.taken && !p.fit); }
});
test('the hand goes to the handle, a second thing into the other hand, big things into both', () => {
  const A = { berger: actor({ sit: false }) }, on = { on: 'berger', show: true, d: 0, s: 1 };
  const bag = { ...on, thing: 'aktentasche', x: 0, y: 0.5 }, phone = { ...on, thing: 'handy', x: 0.27, y: 1 }, g = griff.gripGoals([bag, phone], A).get('berger');
  assert.equal(bag.hands, 'r'); assert.equal(phone.hands, 'l'); assert.ok(Math.abs(g.r.y - (griff.GRIPS.aktentasche.carry[1] + 0.44)) < 1e-9);
  const cake = { ...on, thing: 'kuchen', x: 0.3, y: 1 }; griff.gripGoals([cake], A); assert.equal(cake.hands, 'rl');
  const led = { ...on, thing: 'handy', x: 0, y: 0, grip: 'r' }; assert.equal(griff.held(led, A.berger), null, 'a film that leads the hand itself is left alone');
});
test('every figure whose hands are led has one shared file, and it is the one the films were made with', () => {
  const sum = (f) => crypto.createHash('md5').update(fs.readFileSync(path.join(ROOT, 'assets', f))).digest('hex');
  for (const [k, film] of Object.entries({ adler: 'k105b', berger: 'k100b', anton: 'k105b', huber: 'k109b', lena: 'k100b', opa: 'k137b', max: 'k100b', liv: 'k137b' })) assert.equal(sum(`figuren/${k}.riv`), sum(`film/${film}/${k}.riv`), k);
});
test('whoever a film puts at the newsroom desk sits on its chair; the films that arrange the room themselves are left alone', () => {
  assert.deepEqual(sitz.atDesk('redaktion', false, { x: -1.49 }, 'lena'), { x: -1.4, d: 0.02, y: 0 });
  assert.ok(sitz.atDesk('redaktion', false, { x: -1.49 }, 'huber').y > 0, 'a small person sits higher');
  for (const a of [['redaktion', true, { x: -1.49 }], ['redaktion', false, { x: 0 }], ['wiese', false, { x: -1.49 }]]) assert.equal(sitz.atDesk(...a), null);
});
