const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const doc=require('../grammatik/liv-topics.json');
const api=import('../grammatik/mit-liv/liv-visual.mjs');
const src=file=>fs.readFileSync('grammatik/mit-liv/'+file,'utf8');

test('all A1 chapters point to the correct scene file, chapter ID and unique skill',async()=>{
  const {catalog}=await api, rows=catalog(doc);
  const source=fs.readFileSync('grammatik/grammatik.js','utf8');
  const ids=JSON.parse(source.match(/const A1_WAY = (\[.*?\]);/)[1]);
  const files=JSON.parse(source.match(/const A1B1_NO = (\{.*?\});/)[1]);
  assert.deepEqual(rows.map(t=>t.id),ids);
  for(const t of rows){
    assert.equal(t.file,files[t.id]);
    const window={};
    vm.runInNewContext(src('schritte/'+t.file+'.js'),{window});
    assert.ok(window.LivSteps[t.file]);
  }
  for(const edit of [{scene:'url'},{words:['x','x']},{tip:['<b>','x']},{other:true},{examples:['','']}])
    assert.throws(()=>catalog({v:2,topics:[{...rows[0],...edit}]}));
  assert.throws(()=>catalog({...doc,v:3}));
});

test('every possible diagnostic pattern in both follow-up orders, all topics',async()=>{
  const {practice,sides,solution}=await api;
  for(const t of doc.topics)for(const reverse of [true,false])for(let bits=0;bits<16;bits++){
    const s=practice(t,reverse), misses=[0,0];
    s.begin();
    for(let i=0;i<4;i++){
      const bit=(bits>>i)&1;
      assert.equal(s.current(),i);
      if(bit!==sides[i])misses[sides[i]]++;
      s.answer(i,bit);
      s.answer(i,1-bit);
    }
    const focus=misses.every(n=>n===2)?'both':misses[0]===2?0:misses[1]===2?1:null;
    assert.equal(s.focus,focus);
    if(focus===null){assert.equal(s.phase,'summary');continue}
    assert.equal(s.phase,'offer');
    s.advance();
    assert.deepEqual(s.order,focus===0?[1,0]:[0,1]);
    s.advance();
    assert.equal(s.phase,'check');
    for(const i of reverse?[5,4]:[4,5]){
      assert.equal(s.current(),i);assert.deepEqual(s.results,[]);
      assert.ok(solution(t,i).includes(t.words[sides[i]]));s.answer(i,sides[i]);
    }
    assert.equal(s.phase,'summary');assert.equal(s.results.filter(r=>r.correct).length,2);
    s.dismiss();s.advance();assert.equal(s.phase,'dismissed');
  }
});

test('duplicate, blank or assisted evidence cannot trigger an offer',async()=>{
  const {practice}=await api, t=doc.topics[2],s=practice(t);
  s.observe('A ___','sind','ist');
  s.observe('a _','sind','ist');
  s.observe('B','sind','ist',true);s.observe('B','sind','ist');
  s.observe('C','sind','');s.observe('C','sind','ist');
  s.observe('D','sind','war');
  assert.equal(s.suggested,false);
  s.observe('E','sind','ist');assert.ok(s.suggested);
  s.begin();assert.equal(s.phase,'compare');
  const repeated=practice(t);
  repeated.observe(t.stems[1],'sind','ist');
  repeated.begin();[0,0,1,0].forEach((v,i)=>repeated.answer(i,v));
  assert.equal(repeated.phase,'summary');
});

test('optional two-day check is isolated, expires and only stores a date',async()=>{
  const {reviewStore,practice}=await api,t=doc.topics[2],data=new Map();
  const storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),key:i=>[...data.keys()][i],get length(){return data.size}};
  const a=reviewStore(storage,'A'),b=reviewStore(storage,'B');
  assert.equal(a.status(t),'none');assert.equal(data.size,0);
  const day=86400000;
  assert.ok(a.schedule(t,day));
  assert.deepEqual([...data.values()],[String(3*day)]);
  assert.equal(b.status(t,day),'none');assert.equal(a.status(t,2*day),'waiting');
  assert.equal(a.status(t,3*day),'due');assert.equal(a.status(t,8*day),'none');
  a.schedule(t);b.schedule(t);a.clear();assert.equal(data.size,1);
  assert.equal(reviewStore(null,'').schedule(t),false);
  const s=practice(t,false);s.begin('later');assert.equal(s.current(),6);s.answer(6,0);assert.equal(s.current(),7);s.answer(7,0);
  assert.equal(s.phase,'summary');
});
test('the actual chapter gap excludes assisted answers and keeps the first independent miss', async t=>{
  const {JSDOM} = require('jsdom');
  for(const action of ['miss','help','replay','voice','hint','reveal','skip','correct']) {
    const w = new JSDOM('<main tabindex="-1"></main>',{runScripts:'outside-only'}).window;
    t.after(()=>w.close());
    const root = w.document.querySelector('main');
    const state = {steps:{at:{3:4},open:3}};
    let desk, active = action==='voice';
    Object.assign(w,{
      matchMedia:()=>({matches:true}),requestAnimationFrame:()=>0,scrollTo(){},
      LivHelp:{from(){},setup(){},button:()=>'',how:()=>'<button data-ask-liv="how">Help</button>'},
      LivStage:{words:()=>[],sheetsOf:()=>[],preload(){}},
      LivTutor:{connect(value){desk=value},tell(){}}
    });
    w.HTMLMediaElement.prototype.pause=()=>{};
    w.eval(src('schritte/3.js'));
    w.eval(src('steps.js'));
    w.LivStep.has(3);
    const events=[];
    const visuals={observe:(...args)=>events.push(args),offer(){}};
    w.LivStep.mount({root,state,lines:{},esc:x=>x,icon:()=>'',save(){},notice(){},visuals,callActive:()=>active});
    const click=key=>root.querySelector('[data-go="'+key+'"]').click();
    active=false;
    if(action==='help') root.querySelector('[data-ask-liv]').click();
    if(action==='replay') click('again');
    if(action==='hint') desk.hint('Count the people.');
    if(action==='reveal') { click('wait'); click('answer'); }
    if(action==='skip') { click('prev'); desk.show('c4s5'); }
    if(action!=='reveal' && action!=='correct') click('word:1');
    if(action!=='reveal') click('word:0');
    click('next');
    assert.ok(root.querySelector('.st-rule'));
    const s=(await api).practice(doc.topics[2]);events.forEach(args=>s.observe(...args));s.begin();[0,0,1,0].forEach((v,i)=>s.answer(i,v));
    assert.equal(s.focus,action==='miss'?1:null,action);
    assert.equal(JSON.stringify(state).includes('friends'),false);
  }
});

test('the chapter grader forwards only unassisted single-choice or fill mistakes',async()=>{
  const {practice}=await api;
  const source=fs.readFileSync('grammatik/grammatik.js','utf8');
  const snippet=source.slice(source.indexOf('function observeVisual('),source.indexOf('const exState = {};'));
  const {observeVisual}=vm.runInNewContext(snippet+'\n({observeVisual})');
  const v=practice(doc.topics[2]);
  let offers=0;
  const ue={closest:()=>({livVisual:{observe:v.observe,get suggested(){return v.suggested},offer(){offers++}}})};
  const wrong=[{given:'ist',ok:false,empty:false}];
  const fill={type:'fill',items:['A [[sind]].']};
  observeVisual(fill,ue,wrong);
  observeVisual(fill,ue,wrong);
  for(const item of ['B [[^sind]].','C [[sind|waren]].','D [[sind]] [[ist]].','(sein) E [[sind]].']){
    observeVisual({type:'fill',items:[item]},ue,wrong);
  }
  const revealed={type:'choice',items:['F ((sind|ist)).']};
  observeVisual(revealed,ue);
  observeVisual(revealed,ue,wrong);
  assert.equal(offers,0);
  observeVisual({type:'choice',items:['G ((sind|ist)).']},ue,wrong);
  assert.equal(offers,1);
  v.begin();
  assert.equal(v.phase,'compare');
  assert.equal(v.focus,1);
});
