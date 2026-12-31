const { test } = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const { JSDOM } = require("jsdom");

const engine=fs.readFileSync("grammatik/grammatik.js","utf8");
const normalization=engine.slice(engine.indexOf('const keepApos ='),engine.indexOf('/* ---------- dictionary look-up'));
const host=engine.slice(engine.indexOf("const livRoute ="),engine.indexOf("function render(c, anchor)"));

function setup(n=1) {
  const attempts=[], events={}, local=new Map();
  const context=vm.createContext({
    window:{addEventListener:(type,callback)=>events[type]=callback},
    acct:()=>context.account, account:null, allowed:()=>true,
    record:r=>attempts.push(r), PASS:.7, clearTimeout, setTimeout,
    location:{hash:'#/g/'+n+'/liv'},lessonEpoch:0,
    CH:{[n]:{n,exercises:[]}},loadHelp:async()=>({}),
    V:()=>context.view, view:{}, document:{createElement:()=>assert.fail("stale film loaded")},
    css(){},icn:()=>'',en:()=>true,
    localStorage:{getItem:key=>local.get(key),setItem:(key,value)=>local.set(key,value)}
  });
  const numbering=engine.slice(engine.indexOf('const A1B1_NO ='),engine.indexOf('\n',engine.indexOf('const gNo =')));
  vm.runInContext(numbering+'\n'+normalization+host,context);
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

test("chapter 2 offers both routes and isolates progress from chapter 1 and other learners",()=>{
  const {context,local}=setup(2);
  const html=context.livCards();
  assert.match(html,/href="#\/g\/1\/liv"/);
  assert.match(html,/href="#\/g\/2\/liv"/);
  assert.match(html,/href="#\/g\/2">.*Course content/);
  assert.equal(vm.runInContext("livRoute(13)",context),null);
  local.set(vm.runInContext("livKey(2)",context),JSON.stringify({start:true}));
  assert.match(context.livCard(2),/Continue with Liv/);
  assert.match(context.livCard(1),/Start with Liv/);
  context.account={id:'new'};
  assert.match(context.livCard(2),/Start with Liv/);
  context.allowed=n=>n===1;
  assert.doesNotMatch(context.livCards(),/#\/g\/2/);
});

test("chapter 2 checks access before opening Liv and keeps exercise links on course content",async()=>{
  const {context}=setup(2);
  const calls=[];
  Object.assign(context,{
    READY:{2:true},lessonFilm:null,isV:()=>false,allowed:()=>false,chLevel:()=>'A1',
    H:x=>x,lockBtn:()=>'',icons(){},c1Films:new Set(),onCh:()=>true,helpLang:()=>'de',
    loadChapter:async n=>calls.push(['load',n]),openLiv:n=>calls.push(['liv',n]),
    render:(chapter,anchor)=>calls.push(['course',chapter.n,anchor]),jump(){},notePlace(){},pull:async()=>{}
  });
  await context.chapter(2,'liv');
  assert.match(context.view.innerHTML,/is locked/);
  assert.deepEqual(calls,[]);
  context.allowed=()=>true;
  await context.chapter(2,'liv');
  context.location.hash='#/g/2/ue-u1';
  await context.chapter(2,'ue-u1');
  assert.deepEqual(calls,[['load',2],['liv',2],['load',2],['course',2,'ue-u1']]);
});

for (const n of [1,2]) test("a late film grant cannot reopen a previous learner's chapter "+n,async()=>{
  const {context,events}=setup(n);
  let release;
  context.filmAudio=()=>new Promise(resolve=>release=resolve);
  const opening=context.openLiv(n);
  events['acct:out']();
  context.account={id:'other'};
  release({intro:{},'a1-liv|data|-':{}});
  await opening;
  assert.equal(vm.runInContext('livSession',context),null);
});

test("Liv marks Üben with the live per-gap and case rules and refuses malformed attempts",()=>{
  const {context,attempts}=setup();
  const chapter={n:1,exercises:[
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

test("chapter 2 requests the A1 edition and retries the same chapter after a missing recording",async()=>{
  const {context}=setup(2);
  const requests=[],retry={};
  context.filmAudioLists=new Map([['2:a1',{}],[2,{}],[9101,{}]]);
  context.filmAudio=(...args)=>{ requests.push(args); return null; };
  context.$=()=>retry;
  const page={};
  context.V=()=>page;
  context.view=(...args)=>requests.push(args);
  await context.openLiv(2);
  assert.match(page.innerHTML,/href="#\/g\/2"/);
  assert.deepEqual([...context.filmAudioLists.keys()],[2,9101]);
  retry.onclick();
  assert.deepEqual(requests,[[2,'a1'],['2/liv','g']]);
});

test("chapter 2 checks multiple selections, matching, word order and typed alternatives",()=>{
  const {context,attempts}=setup(2);
  const chapter={n:2,exercises:[
    {id:'s',type:'select',items:[{options:['a','b','c'],ok:['b','c']}]},
    {id:'m',type:'match',items:[{r:'ja'},{r:'nein'}]},
    {id:'o',type:'order',items:[{ok:['A B C']}]},
    {id:'t',type:'type',items:[{ok:['A B','C D']}]}
  ]};
  const submit=(id,...rows)=>context.recordLivSet(chapter,id,rows);
  assert.equal(submit('s',['b','b']),false);
  assert.equal(submit('s',['invalid']),false);
  assert.equal(submit('t',['A','B']),false);
  assert.equal(submit('s',['c','b']),true);
  assert.equal(submit('s',['b']),true);
  assert.equal(submit('m',['ja'],['ja']),true);
  assert.equal(submit('o',['A C B']),true);
  assert.equal(submit('t',['c   D!']),true);
  assert.deepEqual(attempts.map(x=>[x.ch,x.ex,x.score,x.total]),[
    [2,'s',1,1],[2,'s',0,1],[2,'m',1,2],[2,'o',0,1],[2,'t',1,1]
  ]);
});

function player() {
  const folder='grammatik/mit-liv/';
  const {window}=new JSDOM(fs.readFileSync(folder+'verbs.html','utf8'));
  const ctx=vm.createContext({
    window, document:window.document, Image:window.Image, Audio:class { pause(){} },
    scrollTo(){}, ICONS:{}, MOVES:{}
  });
  vm.runInContext(fs.readFileSync(folder+'verbs.js','utf8'),ctx);
  return ctx;
}

test("a focused replay keeps each act's setup without mutating the full film",()=>{
  const {excerpt}=player();
  const acts=[
    {beats:[[{place:1}],[{say:'a'}],[{say:{id:'b'}}],[{wait:1}]]},
    {beats:[[{place:2}],[{say:'c'}],[{say:'d'}]]}
  ];
  const original=structuredClone(acts);
  const cut=excerpt(acts,'b','c');
  assert.deepEqual(structuredClone(cut),[
    {beats:[[{place:1}],[{say:{id:'b'}}],[{wait:1}]]},
    {beats:[[{place:2}],[{say:'c'}]]}
  ]);
  assert.deepEqual(acts,original);
  assert.throws(()=>excerpt(acts,'missing','c'));
});

test("chapter 2 sentence builders can use just tiles and punctuation",()=>{
  const ctx=player();
  const item={tiles:['A','B'],end:'?',ok:['A B']};
  const html=ctx.answerForm({kind:'order',item,rec:{order:[1]}});
  assert.doesNotMatch(html,/undefined/);
  assert.match(html,/data-act="undo:0"[^>]*>B</);
  assert.match(html,/data-act="word:0"[^>]*>A</);
});

test("chapter 2 submits only first answers, once the whole Üben set is mastered",async()=>{
  const {context,attempts,local,events}=setup(2);
  const ctx=player();
  context.CH[2].exercises=[{id:'x',type:'fill',items:['[[a]] [[b]]','[[c]]'],perGap:true,title:'Title',instr:'Fill'}];
  context.filmAudio=()=>({});
  const frame={style:{},remove(){},contentWindow:{startLiv:opts=>{ctx.opts=opts}}};
  context.document.createElement=()=>frame;
  context.view={append(){},querySelectorAll:()=>[]};
  await context.openLiv(2);
  await frame.onload();
  vm.runInContext("host=opts; lesson=host.lesson; lines={}; state={practice:{},reported:{}}; go('practice',{pack:0,index:0})",ctx);
  const q=s=>ctx.document.querySelector(s);
  const answer=(...values)=>{
    values.forEach((value,i)=>{
      const field=q('[data-field="'+i+'"]');
      field.value=value;
      field.oninput();
    });
    q('#answer').requestSubmit();
  };
  answer('a','wrong');
  assert.ok(q('.again'));
  answer('a','b');
  assert.equal(attempts.length,0);
  q('[data-act="advance"]').click();
  answer('c');
  assert.equal(attempts.length,1);
  assert.deepEqual(structuredClone(attempts[0].ans),['a|wrong','c']);
  assert.equal(attempts[0].score,2);
  assert.equal(attempts[0].total,3);
  assert.equal(context.livState(2).reported.x,true);
  events['acct:out']();
  ctx.opts.save({start:false});
  assert.equal(ctx.opts.submit('x',[['a','b'],['c']]),false);
  assert.equal(attempts.length,1);
  assert.equal(local.size,1);
  assert.equal(context.livState(2).reported.x,true);
});

test("no recording or private manifest ships with the browser player",()=>{
  const files=fs.readdirSync('grammatik/mit-liv',{recursive:true});
  assert.ok(files.some(f=>f.endsWith('meet-liv.mp4')));
  assert.deepEqual(files.filter(f=>/\.(mp3|wav|m4a|json)$/i.test(f)),[]);
});

test("chapters 3–30 follow course order and keep progress by lesson and learner",async()=>{
  const ids=[1,2,3,4,10,11,12,14,49,15,16,47,17,18,19,20,21,5,6,7,8,48,9,32,33,34,35,25,26,44];
  const {context,local}=setup(49);
  const html=context.livCards();
  const links=[...html.matchAll(/href="#\/g\/(\d+)\/liv"/g)].map(match=>+match[1]);
  assert.deepEqual(links,ids);
  for(const n of ids) local.set(vm.runInContext('livKey('+n+')',context),JSON.stringify({id:n}));
  assert.equal(local.size,30);
  assert.equal(context.livState(49).id,49);
  context.account={id:'other'};
  assert.equal(context.livState(49),null);
  let options;
  const frame={style:{},remove(){},contentWindow:{startLiv:o=>{options=o}}};
  context.document.createElement=()=>frame;
  context.view={append(){},querySelectorAll:()=>[]};
  context.filmAudio=async(n,edition)=>({n,edition});
  await context.openLiv(49);
  await frame.onload();
  assert.equal(options.lessonId,49);
  assert.deepEqual(options.cues,{n:49,edition:'a1'});
  context.allowed=n=>n!==15;
  options.openChapter(10);
  assert.equal(context.location.hash,'#/g/49/liv');
  options.openChapter(8);
  assert.equal(context.location.hash,'#/g/14/liv');
});

test("each guided chapter starts with a goal and example, keeps scene setup and ends with the edition game",()=>{
  const ctx=player();
  const catalog=fs.readFileSync('grammatik/a1/catalog.js','utf8').replace('export const','const');
  vm.runInContext(catalog+'\n'+fs.readFileSync('grammatik/mit-liv/units.js','utf8'),ctx);
  for(let n=3;n<=30;n++) {
    const unit=vm.runInContext('LIV_UNITS['+n+']',ctx);
    const film=vm.runInContext('Object.values(A1_FILMS).find(f=>f.chapter==='+n+')',ctx);
    assert.equal(unit.world,film.world);
    assert.ok(unit.goal && unit.example && unit.speaking);
    const cues=[unit.opening,...unit.clips.map(c=>c[2]),unit.closing].flatMap(s=>s.split(' '));
    const lines=Object.fromEntries(cues.map(id=>[id,{seconds:1}]));
    const setup=[{place:'stage'}];
    const edition={acts:[{beats:[setup,...cues.map(id=>[{say:{id}}])]}],
      start:{title:film.title},practice:Array.from({length:film.rounds},()=>({kind:'type'}))};
    const clips=ctx.lessonSequence(unit,n,edition,lines);
    assert.equal(clips.length,9);
    assert.equal(clips[0].tip,unit.goal);
    assert.equal(clips.at(-1).tasks.length,film.rounds);
    assert.equal(unit.review.split(' ').length,film.rounds);
    assert.ok(clips.every(c=>c.acts[0].beats[0]===setup && c.seconds>0));
    clips.slice(1,-1).forEach((c,i)=>{
      const [question]=c.tasks;
      assert.equal(question.options[question.right],unit.clips[i][5].split('|')[0]);
      assert.equal(new Set(question.options).size,3);
      assert.ok(question.cue && question.q.includes('___'));
      if(n>=11) {
        assert.ok(unit.clips[i][2].split(' ').includes(question.cue));
        assert.ok(c.tip && c.sub.split(' · ').length===2);
        assert.ok(fs.existsSync('grammatik/mit-liv/short/journey'+n+'.webp'));
      }
    });
    assert.throws(()=>ctx.lessonSequence({...unit,opening:'missing'},n,edition,lines));
    assert.ok(!edition.practice[0].cue);
  }
});
