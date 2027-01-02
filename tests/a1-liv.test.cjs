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

test("a learner sees one chapter to start or go on with, kept apart per learner",()=>{
  const {context,local}=setup();
  const key=n=>vm.runInContext('livKey('+n+')',context);
  const done=count=>JSON.stringify({steps:{at:{},done:Object.fromEntries(Array.from({length:count},(_,i)=>[i,true]))}});
  const next=()=>context.livCard().match(/href="#\/g\/(\d+)\/liv"/)[1];
  assert.equal(next(),'1');
  assert.match(context.livCard(),/Start with Liv/);
  local.set(key(1),JSON.stringify({clipTime:{0:22}}));
  assert.equal(next(),'1');
  assert.match(context.livCard(),/Continue with Liv/);
  local.set(key(1),done(3));
  assert.match(context.livCard(),/3 of 7 scenes done/);
  local.set(key(1),done(7));
  assert.equal(next(),'2');                        // finished: the next one
  local.set(key(2),done(2));
  assert.equal(next(),'2');
  context.account={id:"second"};
  assert.equal(next(),'1');
  assert.match(context.livCard(),/Start with Liv/);
});

test("the chapter list marks finished chapters and shows only what the learner may open",()=>{
  const {context,local}=setup(2);
  assert.equal(vm.runInContext("livRoute(13)",context),null);
  assert.match(context.livCards(),/class="next" aria-current="step"/);
  assert.match(context.livCards(),/<details class="gr-part" open><summary><b>[^<]+<\/b><small>Chapters 1–4</);
  assert.doesNotMatch(context.livCards(false),/ open>/);
  local.set(vm.runInContext("livKey(1)",context),JSON.stringify({steps:{done:{0:1,1:1,2:1,3:1,4:1,5:1,6:1}}}));
  assert.match(context.livCards(),/<small>Chapters 1–4 · 1 done<\/small>/);
  context.allowed=n=>n===1;
  assert.doesNotMatch(context.livCards(),/#\/g\/2/);
  context.allowed=()=>false;
  assert.equal(context.livCards(),'');
});

test("chapter 2 checks access before opening Liv and keeps exercise links on course content",async()=>{
  const {context}=setup(2);
  const calls=[];
  Object.assign(context,{
    READY:{2:true},lessonFilm:null,isV:()=>false,allowed:()=>false,chLevel:()=>'A1',
    H:x=>x,lockBtn:()=>'',icons(){},c1Films:new Set(),onCh:()=>true,helpLang:()=>'de',
    loadChapter:async n=>calls.push(['load',n]),openLiv:n=>calls.push(['liv',n]),warmLesson(){},warmFilm(){},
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
    scrollTo(){}, ICONS:{}, MOVES:{},
    LivTutor:{voice:async()=>({refresh(){}}),connect(){},tell(){}}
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
  const ids=[1,2,3,10,49,15,14,16,11,12,19,47,17,4,18,20,21,32,5,6,7,8,48,9,33,34,35,25,26,44];
  const {context,local}=setup(49);
  const html=context.livCards();
  const links=[...html.slice(html.indexOf('<ol>')).matchAll(/href="#\/g\/(\d+)\/liv"/g)].map(match=>+match[1]);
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

test("a scene that waits for its topic is done in the later chapter, and a chapter is finished without it",()=>{
  const {context,local}=setup();
  const run=code=>vm.runInContext(code,context), key=n=>run('livKey('+n+')');
  const done=(...scenes)=>({steps:{at:{},done:Object.fromEntries(scenes.map(s=>[s-1,true]))}});
  const waits=run('Object.entries(livLater).flatMap(([from,s])=>Object.entries(s).map(([scene,to])=>[+from,+scene,to]))');
  assert.equal(waits.length,11);
  const place=no=>run('livPlace('+no+')'), id=no=>run('livIds.find(n=>fileNo(n)==='+no+')');
  for(const [from,scene,to] of waits){
    assert.ok(place(to)>place(from),from+'.'+scene+' comes back later');
    assert.ok(run('livWay('+id(to)+')').back.some(b=>b.number===from&&b.scene===scene),to+' brings back '+from+'.'+scene);
    assert.equal(run('livWay('+id(from)+')').later[scene].place,place(to));
  }
  // Questions (file 6) has scenes 3 and 4 waiting: the other five finish it.
  assert.equal(run('livFull('+id(6)+')'),false);
  local.set(key(id(6)),JSON.stringify(done(1,2,5,6,7)));
  assert.equal(run('livFull('+id(6)+')'),true);
  assert.equal(run('livWay('+id(18)+')').back.find(b=>b.number===6).done,false);
});

test("everybody gets the way to the live voice, and the voice service decides who may talk",async()=>{
  const source=engine.slice(engine.indexOf('async function livVoice()'),engine.indexOf('async function mountSpeak('));
  const ask=(config,search='')=>vm.runInNewContext(source+';livVoice()',
    {window:{APP_CONFIG:config,ACCT:{}},location:{search},URLSearchParams});
  const online={livUrl:'https://voice.example',workerUrl:'w',supabaseUrl:'s',supabaseKey:'k'};
  assert.equal(await ask({...online,livUrl:''}),null);
  const mine=await ask(online);
  assert.equal(mine.livUrl,online.livUrl);assert.equal(mine.open,false);
  assert.equal((await ask(online,'?liv=call')).open,true);
});

test("a late scene from another chapter never holds a chapter back, and joins when it arrives",async()=>{
  const ctx=player();let arrive,mounted=0,joined=0;
  const late=new Promise(done=>arrive=done);
  vm.runInContext(fs.readFileSync('grammatik/a1/catalog.js','utf8').replace('export const','const')+'\n'+fs.readFileSync('grammatik/mit-liv/units.js','utf8'),ctx);
  const n=10,unit=vm.runInContext('LIV_UNITS['+n+']',ctx),shelf=vm.runInContext('Object.values(A1_FILMS).find(f=>f.chapter==='+n+')',ctx);
  const ids=[unit.opening,...unit.clips.map(c=>c[2]),unit.closing].flatMap(s=>s.split(' ')),tag='a1-k15-en-long';
  const film={appChapter:n,world:unit.world,acts:[{beats:[[{place:'stage'}],...ids.map(id=>[{say:{id}}])]}],start:{title:'Test'},
    practice:Array.from({length:shelf.rounds},()=>({kind:'type'}))};
  const LivStep={has:()=>true,load:no=>no===7?late:Promise.resolve(true),leave(){},mount(){mounted++},joined(){joined++}};
  const quiet=new Proxy({},{get:()=>()=>''});
  Object.assign(ctx,{parent:{},console:{warn(){}},setTimeout:f=>setTimeout(f,0),clearTimeout,LivStep,LivReader:quiet,LivHelp:quiet});
  Object.assign(ctx.window,{LivStep,LivReader:quiet,LivStories:{}});
  await ctx.window.startLiv({lessonId:15,lesson:{examples:[],exercises:[],speak:{items:[]}},state:null,chapters:[{number:n,place:8,title:'x'}],
    back:[{number:7,scene:6,place:10}],cues:Object.fromEntries([[tag+'|data|-',{say:JSON.stringify(film)}],...ids.map(id=>[tag+'|'+id,{url:'x',seconds:1}])])});
  assert.equal(mounted,1);assert.equal(joined,0);
  arrive(true);await new Promise(r=>setTimeout(r,5));
  assert.equal(joined,1);
});

test('the learner can revisit any A1 step without completing the skipped scene',t=>{
  const dom=new JSDOM('<main tabindex="-1"></main>',{runScripts:'outside-only'});
  const w=dom.window;
  t.after(()=>w.close());
  const root=w.document.querySelector('main');
  const state={steps:{at:{0:1},done:{},open:0}};
  const clips=[{de:'Mein Name',en:'My name',art:'a|b',steps:[
    {kind:'you',de:'Ich bin',ask:'Your name?',en:'I am'},
    {kind:'keep',rows:[],rule:'An example'},
    {kind:'keep',rows:[],rule:'Final rule'}
  ]}];
  Object.assign(w,{
    matchMedia:()=>({matches:true}),requestAnimationFrame:()=>0,scrollTo(){},
    LivHelp:{from(){},setup(){},button(){return ''}},
    LivSteps:{1:{title:'A1',lead:'Hallo',clips}}
  });
  w.HTMLMediaElement.prototype.pause=()=>{};
  w.eval(fs.readFileSync('grammatik/mit-liv/steps.js','utf8'));
  w.LivStep.has(1);
  w.LivStep.mount({root,state,esc:x=>x,icon:()=>'',save(){}});
  const pick=()=>root.querySelector('.st-jump select');
  assert.equal(pick().value,'1');
  for(const step of [2,0]){
    pick().value=String(step);
    pick().dispatchEvent(new w.Event('change'));
    assert.equal(state.steps.at[0],step);
    assert.equal(pick().value,String(step));
    assert.deepEqual(state.steps.done,{});
  }
  root.querySelector('[data-go=home]').click();
  assert.ok(root.querySelector('.st-home'));
  assert.equal(state.steps.open,null);
  root.querySelector('[data-go="clip:0"]').click();
  pick().value='2';
  pick().dispatchEvent(new w.Event('change'));
  root.querySelector('[data-go=next]').click();
  assert.ok(root.querySelector('.st-home'));
  assert.deepEqual(state.steps.done,{});
  assert.equal(state.steps.at[0],1);
});

test('starting A1 again separates older saved scenes by learner and reset time',()=>{
  const {context,local}=setup();
  context.account={id:'learner'};
  const run=code=>vm.runInContext(code,context);
  const key=run('livKey(1)');
  local.set(key,JSON.stringify({steps:{done:{0:true}}}));
  assert.equal(run('livDone(1)'),1);
  context.window.LearnerJourney={resetAt:level=>level==='A1'?1700000000000:0};
  assert.notEqual(run('livKey(1)'),key);
  assert.equal(run('livDone(1)'),0);
  assert.ok(local.has(key));
});
