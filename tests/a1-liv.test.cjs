const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");

const engine=fs.readFileSync("grammatik/grammatik.js","utf8");
const host=engine.slice(engine.indexOf("const livRoute ="),engine.indexOf("async function chapter(n, anchor)"));

function setup() {
  const attempts=[], events={}, local=new Map();
  const context=vm.createContext({
    window:{addEventListener:(type,callback)=>events[type]=callback},
    acct:()=>context.account, account:null, allowed:()=>true,
    record:r=>attempts.push(r), PASS:.7, clearTimeout, setTimeout,
    location:{hash:'#/g/1/liv'},lessonEpoch:0,
    V:()=>context.view, view:{}, document:{createElement:()=>assert.fail("stale film loaded")},
    css(){},icn:()=>'',en:()=>true,
    localStorage:{getItem:key=>local.get(key)}
  });
  vm.runInContext(host,context);
  return {context,attempts,events,local};
}

test("the first chapter has distinct course and journey links and resumes by learner",()=>{
  const {context,local}=setup();
  const html=context.livCard();
  assert.match(html,/href="#\/g\/1\/liv"/);
  assert.match(html,/href="#\/g\/1">.*Course content/);
  local.set(vm.runInContext("livKey()",context),JSON.stringify({clipTime:{0:22}}));
  assert.match(context.livCard(),/Continue with Liv/);
  context.account={id:"second"};
  assert.match(context.livCard(),/Start with Liv/);
});

test("a late film grant cannot reopen a previous learner's lesson",async()=>{
  const {context,events}=setup();
  let release;
  context.filmAudio=()=>new Promise(resolve=>release=resolve);
  const opening=context.openLiv();
  events['acct:out']();
  context.account={id:'other'};
  release({intro:{},'a1-liv|data|-':{}});
  await opening;
  assert.equal(vm.runInContext('livSession',context),null);
});

test("Liv marks Üben with the live per-gap and case rules and refuses malformed attempts",()=>{
  const {context,attempts}=setup();
  const chapter={exercises:[
    {id:'a',type:'fill',items:['[[One]] [[two]]','[[three]]'],perGap:true,strictCase:true},
    {id:'b',type:'choice',items:['((first|second))'],perGap:true}
  ]};
  const submit=(id,rows)=>context.recordLivSet(chapter,id,rows);
  assert.equal(submit('unknown',[]),false);
  assert.equal(submit('a',[['One','two']]),false);
  assert.equal(submit('b',[[{}]]),false);
  assert.equal(attempts.length,0);
  assert.equal(submit('a',[['one','two'],['three']]),true);
  assert.equal(submit('b',[['first']]),true);
  assert.deepEqual(attempts.map(a=>[a.ch,a.ex,a.score,a.total,a.passed]),[[1,'a',2,3,false],[1,'b',1,1,true]]);
});

test("no recording or private manifest ships with the browser player",()=>{
  const files=fs.readdirSync('grammatik/mit-liv',{recursive:true});
  assert.ok(files.some(f=>f.endsWith('meet-liv.mp4')));
  assert.deepEqual(files.filter(f=>/\.(mp3|wav|m4a|json)$/i.test(f)),[]);
});
