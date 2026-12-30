const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { JSDOM } = require("jsdom");

const engine = fs.readFileSync("grammatik/grammatik.js", "utf8");
const grading = engine.slice(engine.indexOf("function gradeLivRow("), engine.indexOf("async function openLiv("));
const folder = "grammatik/mit-liv/";

test("Liv accepts each listed fill spelling and respects exact case when required", () => {
  const context = vm.createContext({});
  vm.runInContext(grading, context);
  const pack = {type:"fill", items:["[[A|B]] [[C|D]]"], perGap:true};
  const score = (...row) => context.gradeLivRow(pack, 0, row)?.score;
  assert.equal(score("A", "C"), 2);
  assert.equal(score("b", " d "), 2);
  assert.equal(score("A|B", "D"), 1);
  assert.equal(score("B"), undefined);
  pack.strictCase = true;
  assert.equal(score("B", "D"), 2);
  assert.equal(score("b", "D"), 1);
  pack.perGap = false;
  assert.equal(score("b", "D"), 0);
});

function player(pack) {
  const {window} = new JSDOM(fs.readFileSync(folder + "verbs.html", "utf8"));
  const attempts = [], fixture = {n:49, exercises:[pack]};
  const context = vm.createContext({
    window, document:window.document, Image:window.Image, Audio:class { pause() {} },
    ICONS:{}, MOVES:{}, setTimeout(){}, clearTimeout(){}, fixture, PASS:.7,
    record:attempt=>attempts.push(attempt)
  });
  vm.runInContext(grading + fs.readFileSync(folder + "verbs.js", "utf8"), context);
  vm.runInContext(`
    host = {
      save() {},
      check:(k,i,row)=>gradeLivRow(fixture.exercises[k], i, row),
      submit:(id,rows)=>recordLivSet(fixture, id, rows)
    };
    lesson = fixture;
    film = {start:{title:"Lesson"}};
    lines = {};
    state = {view:'practice',pack:0,index:0,practice:{},reported:{}};
    ruleFor = ()=>'cue';
    gameScene = ()=>{};
  `, context);
  return {context, attempts, q:selector=>window.document.querySelector(selector)};
}

test("course choices require every gap and retain the first answer on retry", () => {
  const {context, attempts, q} = player({
    id:"x", type:"choice", title:"Title", instr:"Pick twice", perGap:true,
    before:{type:"cards", items:[{t:"Card", p:"Read me"}]},
    items:["((A|B)) and ((C|D))"]
  });
  context.task();
  const choose = value => q('[data-value="'+value+'"]').click();
  const submit = () => q("#answer").requestSubmit();
  assert.match(q("#answer").textContent, /Read me/);
  choose("D");
  submit();
  assert.equal(context.currentTask().rec.first, undefined);
  choose("A");
  submit();
  assert.ok(q(".again"));
  assert.equal(attempts.length, 0);
  choose("C");
  submit();
  assert.ok(q(".yes"));
  assert.equal(attempts.length, 1);
  assert.equal(attempts[0].ans[0], "A|D");
  assert.equal(attempts[0].score, 1);
  assert.equal(attempts[0].total, 2);
});

test("film choices and typed alternatives work independently of course grading", () => {
  const {context, attempts, q} = player({});
  vm.runInContext(`
    state = {view:"game",part:0,round:0,games:{}};
    clips = [{title:"Game", tasks:[
      {kind:"choice",q:"Choose a letter.",options:["X","Y"],right:1},
      {kind:"type",q:"Type a letter.",ok:["A","B"]}
    ]}];
    task();
  `, context);
  q('[data-act="pick:1"]').click();
  q("#answer").requestSubmit();
  assert.equal(q(".yes p").textContent, "Y");
  vm.runInContext("state.round=1; task()", context);
  q("[data-field]").value = "b!";
  q("#answer").requestSubmit();
  assert.ok(q(".yes"));
  assert.equal(attempts.length, 0);
});
