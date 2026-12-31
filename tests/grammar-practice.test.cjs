const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {JSDOM}=require('jsdom');
const dir='grammatik/leseraum/';
const load=path=>fs.readFileSync(path,'utf8');
const window={};
vm.runInNewContext(load(dir+'course.js')+'\n'+load(dir+'timing.js'),{window});
const catalog=window.GRAM_PRACTICE;

test('Only A2–C1 grammar chapters appear in the reading catalogue, in course numbering',()=>{
  const engine=load('grammatik/grammatik.js');
  const chapters=vm.runInNewContext(engine.slice(engine.indexOf('const GROUPS ='),engine.indexOf('const TOTAL ='))+
    engine.slice(engine.indexOf('const A1B1_NO ='),engine.indexOf('const numLabel ='))+
    "GROUPS.filter(g=>!g.vocab&&!g.ref).flatMap(g=>g.ch.filter(c=>c[3]!=='A1').map(([id,title,_,level])=>({id,title,level,number:gNo(id)})))");
  assert.equal(Object.keys(catalog).length,chapters.length);
  for(const item of chapters){
    const row=catalog[item.id];
    for(const key of ['level','number','title'])assert.equal(row[key],item[key],item.id+' '+key);
  }
});

test('Every section reading, audio-first story, question and model has a matching file',async()=>{
  const {parseChapter,recordingScript}=await import('../grammatik/leseraum/parse.mjs');
  const passages=new Set(),expectedFiles=[],timed=[];
  for(const [key,meta] of Object.entries(catalog)){
    const chapter=parseChapter(+key,load(dir+'texts/'+key+'.txt'),meta.art);
    const stories=[...chapter.readings,...chapter.listening];
    assert.equal(stories.length,6);
    assert.equal(new Set(stories.map(item=>item.title)).size,6);
    for(const item of stories){
      assert.ok(fs.existsSync('assets/grammar/'+item.art+'.webp'),key+' '+item.art);
      assert.ok(item.lines.length>=3);
      const text=item.lines.join(' ');
      assert.ok(!passages.has(text),key);
      passages.add(text);
    }
    chapter.readings.forEach((r,i)=>{
      assert.equal(r.section,meta.sections[i]);
      assert.ok(Number.isInteger(r.section) && r.section>(meta.sections[i-1]||0));
      assert.equal(r.title,meta.readings[i]);
      assert.equal(new Set(r.check.slice(1)).size,3);
      assert.ok(r.check[r.right+1]);
    });
    for (const story of chapter.listening){
      assert.equal(story.questions.length,2);
      for(const [prompt,...answers] of story.questions){
        assert.equal(new Set(answers).size,3);
        assert.ok(prompt.endsWith('?'),key+' '+prompt);
      }
    }
    const script=recordingScript(key,chapter);
    assert.equal(Object.keys(script).length,18);
    for(const [track,lines] of Object.entries(script)){
      const path='assets/lesen-kurs/'+track+'.mp3';
      const bytes=fs.statSync(path).size;
      assert.ok(bytes>4200,track);
      expectedFiles.push(track+'.mp3');
      if(lines.length===1)continue;
      const starts=window.LivLineTimes[track];
      timed.push(track);
      assert.equal(starts.length,lines.length,track);
      assert.equal(starts[0],0);
      assert.ok(starts.every((s,i)=>Number.isFinite(s)&&(!i||s>starts[i-1])),track);
    }
  }
  assert.deepEqual(fs.readdirSync('assets/lesen-kurs').sort(),expectedFiles.sort());
  assert.deepEqual(Object.keys(window.LivLineTimes).sort(),timed.sort());
});

test('Picking a reading and completing a listening story keeps progress across separate launches',async()=>{
  const {parseChapter}=await import('../grammatik/leseraum/parse.mjs');
  for(const id of [13,54,86,401]){
    const {window:w}=new JSDOM('<main></main>',{runScripts:'outside-only'});
    w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
    let active;
    w.Audio=class extends w.EventTarget{
      constructor(){super();this.paused=true;this.currentTime=0;this.duration=10}
      async play(){this.paused=false;active=this;this.dispatchEvent(new w.Event('play'))}
      load(){} pause(){this.paused=true} removeAttribute(){}
    };
    const meta=catalog[id];
    const data=parseChapter(id,load(dir+'texts/'+id+'.txt'),meta.art);
    w.LivStories={[id]:data};
    w.LivLineTimes=window.LivLineTimes;
    w.eval(load('grammatik/mit-liv/art.js')+'\n'+load('grammatik/mit-liv/reader.js'));
    const reader=w.LivReader;
    const q=s=>w.document.querySelector(s);
    const tap=key=>q('[data-read="'+key+'"]').click();
    let saved='{}',returned;
    function open(mode){
      const state=JSON.parse(saved);
      reader.select(id,state,mode);
      reader.mount(id,q('main'),state,()=>{saved=JSON.stringify(state)},part=>{returned=part;reader.leave()},
        {still:name=>'<img alt="" src="'+name+'.webp">'},meta);
    }
    open('r2');
    assert.ok(q('.lr-lead').textContent.includes(meta.level+' · Chapter '+meta.number));
    assert.equal(q('h1').textContent,data.readings[1].title);
    tap('line:1');
    assert.ok(active.src.includes('/lesen-kurs/'+id+'-r2.mp3'));
    tap('pick:'+((data.readings[1].right+1)%3));
    assert.match(q('.lr-feedback').textContent,/text/);
    tap('pick:'+data.readings[1].right);tap('exit');
    assert.equal(returned,2);
    open('listen');
    assert.equal(q('details'),null);
    assert.equal(q('.lr-question'),null);
    tap('play');active.dispatchEvent(new w.Event('ended'));
    assert.equal(q('details').open,false);
    for(const j of [0,1]){
      assert.equal(q('.lr-choice'),null);
      tap('question');assert.ok(active.src.endsWith('-l1q'+j+'.mp3'));
      tap('reveal');tap('pick:'+((id+1+j)%3));tap('answer');
      assert.equal(q('.lr-correct [lang]').textContent,data.listening[0].questions[j][1]);
      assert.ok(active.src.endsWith('-l1a'+j+'.mp3'));
      if(!j)tap('next');
    }
    tap('exit');assert.equal(returned,0);
    open('listen');
    assert.equal(q('.lr-row[aria-current]').dataset.read,'open:l2');
    assert.ok(q('.lr-count').textContent.includes('2 of 6'));
    reader.leave();w.close();
  }
});

test('Curated story art avoids misleading German substrings and picture repeats',()=>{
  for(const [id,row] of Object.entries(catalog)){
    assert.equal(new Set(row.art).size,6,id);
    const lines=load(dir+'texts/'+id+'.txt').trim().split('\n');
    row.art.forEach((name,i)=>{
      const fields=lines[i].split('|');
      const text=fields[i<3?3:1];
      for(const [word,wrong] of [[/gestern/i,'telescope'],[/Bahnsteig/i,'flour'],[/Pflaster/i,'van'],
        [/Jahrhundert/i,'dog'],[/Rezeption/i,'cooking'],[/dachte|gedacht/i,'roof']]){
        if(word.test(text))assert.notEqual(name,wrong,id+' '+fields[i<3?1:0]);
      }
    });
  }
  assert.equal(catalog[401].art[1],'canal');
  assert.equal(catalog[24].art[5],'swim');
  assert.equal(catalog[36].art[4],'cat');
});

test('Timed-out chapter frames offer recovery and cannot replace a newer page',async()=>{
  const src=load('grammatik/grammatik.js');
  const {window:w}=new JSDOM('<main></main>',{url:'https://example.org/#/g/13/lesen'});
  const main=w.document.querySelector('main');
  let timer,cancelled;
  const ctx=vm.createContext({
    window:{GRAM_PRACTICE:catalog},document:w.document,location:w.location,
    acct:()=>({id:1}),lessonEpoch:0,allowed:()=>true,lessonFilm:null,
    V:()=>main,$:id=>w.document.getElementById(id),en:()=>true,hashOf:n=>'#/g/'+n,
    cur:null,curView:null,livSession:null,
    setTimeout:fn=>(timer=fn),clearTimeout:token=>{cancelled=token}
  });
  vm.runInContext(src.slice(src.indexOf('function closeLiv()'),src.indexOf('function gradeLivRow('))+
    src.slice(src.indexOf('function openPractice('),src.indexOf('async function chapter(')),ctx);
  ctx.openPractice(13,'lesen');
  const original=timer;
  timer();
  assert.ok(main.querySelector('#practice-retry'));
  assert.equal(main.querySelector('a').hash,'#/g/13');
  ctx.openPractice(13,'lesen');
  const next=main.querySelector('iframe');
  original();
  assert.equal(main.querySelector('iframe'),next);
  next.contentWindow.startPractice=async()=>{};
  await next.onload();
  assert.equal(cancelled,timer);
  w.location.hash='#/g/54';
  timer();
  assert.equal(main.querySelector('iframe'),next);
  w.close();
});

test('The microphone has local feedback and personal playback stays at natural speed',async()=>{
  const {parseChapter}=await import('../grammatik/leseraum/parse.mjs');
  const {window:w}=new JSDOM('<main></main>',{runScripts:'outside-only',pretendToBeVisual:true});
  const id=13, meta={...catalog[id],lang:'de'};
  w.LivStories={[id]:parseChapter(id,load(dir+'texts/13.txt'),meta.art,'de')};
  w.LivLineTimes=window.LivLineTimes;
  w.isSecureContext=true;
  w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
  const sounds=[];
  w.Audio=class extends w.EventTarget{
    constructor(){super();sounds.push(this);this.duration=129;this.currentTime=64;this.paused=true}
    play(){this.paused=false;return Promise.resolve()}
    pause(){this.paused=true} load(){} removeAttribute(){}
  };
  w.navigator.mediaDevices={getUserMedia:async()=>{throw Error('denied')}};
  w.MediaRecorder=class{
    constructor(stream){this.stream=stream}
    start(){this.state='recording'}
    stop(){
      this.state='inactive';
      this.ondataavailable({data:new w.Blob(['sample'])});
      queueMicrotask(()=>this.onstop?.());
    }
  };
  w.URL.createObjectURL=()=>'blob:local';
  w.URL.revokeObjectURL=()=>{};
  w.eval(load('grammatik/mit-liv/art.js')+'\n'+load('grammatik/mit-liv/reader.js'));
  const q=sel=>w.document.querySelector(sel);
  const tap=async key=>{
    q('[data-read="'+key+'"]').click();
    await new Promise(resolve=>setImmediate(resolve));
  };
  w.LivReader.mount(id,q('main'),{reader:{active:'l1',slow:true,l1:{heard:true}}},()=>{},()=>{},{still:()=>''},meta);
  assert.equal(q('.lr-time').textContent,'1:04 / 2:09');
  await tap('record');
  assert.match(q('.lr-voice [role=status]').textContent,/Mikrofon/);
  assert.equal(q('.lr-notice').textContent,'');
  w.navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[]});
  await tap('record');
  await tap('record');
  assert.equal(q('.lr-voice [role=status]').textContent,'');
  await tap('mine');
  assert.equal(sounds[1].playbackRate,1);
  await tap('question');
  assert.equal(sounds[1].playbackRate,0.8);
  await tap('open:l1');
  assert.equal(sounds.length,2);
  assert.ok(q('[data-read="mine"]'));
  w.LivReader.leave();
  w.close();
});
