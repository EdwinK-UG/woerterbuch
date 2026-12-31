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

test("case labels survive a retry and report the original attempt in textbook order",()=>{
  const {context,attempts,q}=player({
    id:"tags", type:"cases", title:"Cases", items:["{n:Ich} gebe {d:dir} {a:das Foto}."]
  });
  context.task();
  const choose=(i,key)=>{
    const field=q('select[data-field="'+i+'"]');
    field.value=key;
    field.oninput();
  };
  const submit=()=>q("#answer").requestSubmit();
  choose(0,"n"); choose(1,"a"); submit();
  assert.equal(context.currentTask().rec.first,undefined);
  choose(2,"a"); submit();
  assert.ok(q(".again"));
  assert.equal(q('[data-field="1"]').value,"a");
  assert.match(q(".again details").textContent,/dir \(Dativ\)/);
  assert.equal(attempts.length,0);
  choose(1,"d"); submit();
  assert.ok(q(".yes"));
  assert.equal(attempts.length,1);
  assert.equal(attempts[0].score,0);
  assert.equal(attempts[0].ans[0],"naa");
  const score=row=>context.gradeLivRow(context.fixture.exercises[0],0,row)?.score;
  assert.equal(score(["n","d","a"]),1);
  assert.equal(score(["n","d"]),undefined);
  assert.equal(score(["n","x","a"]),undefined);
});

test("guided chapters keep the answer and give a specific clue before a replay",()=>{
  const {context,q,attempts}=player({});
  vm.runInContext(`
    chapter=11;
    state={view:"game",part:1,round:0,games:{}};
    clips=[{}, {title:"Try",tip:"Listen to the ending.", tasks:[
      {kind:"choice",q:"Choose.",options:["A","B"],right:1,cue:"e07"}
    ]},{}];
    task()
  `,context);
  q('[data-act="pick:0"]').click();
  q("#answer").requestSubmit();
  assert.equal(q(".task > p").textContent,"Listen to the ending.");
  assert.equal(q(".choices .selected").textContent,"A");
  assert.ok(q('[data-act="replay:e07"]'));
  assert.equal(attempts.length,0);
});
