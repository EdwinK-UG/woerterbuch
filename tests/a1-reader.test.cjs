const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');

function fixture(n) {
  const {window:w}=new JSDOM('<main tabindex="-1"></main>',{runScripts:'outside-only',url:'https://example.test/grammatik/mit-liv/'});
  const players=[];
  w.HTMLElement.prototype.scrollIntoView=w.scrollTo=()=>{};
  w.Audio=class extends w.EventTarget {
    constructor(){super();players.push(this);this.paused=true;this.currentTime=0;this.duration=10;this.readyState=1}
    emit(name){this.dispatchEvent(new w.Event(name))}
    async play(){this.paused=false;this.emit('play')}
    pause(){if(!this.paused){this.paused=true;this.emit('pause')}}
    finish(){this.ended=true;this.paused=true;this.emit('ended')}
    removeAttribute(){}
    load(){}
  };
  w.eval(['art','readings','line-times','reader'].map(f=>fs.readFileSync('grammatik/mit-liv/'+f+'.js','utf8')).join('\n'));
  const root=w.document.querySelector('main');
  const node=selector=>root.querySelector(selector);
  const state={part:1,reported:{u1:true},practice:{old:1},watched:{0:true}};
  const mount=()=>w.LivReader.mount(n,root,state,()=>{},()=>w.LivReader.leave());
  const tap=id=>{
    const el=node('[data-read="'+id+'"]');
    assert.ok(el,id);el.click();
  };
  return {w,node,state,tap,mount,players,data:w.LivStories[n]};
}

test('Only the first two chapters offer a reading for each teaching clip and an audio for each speaking prompt',()=>{
  const {w}=fixture(1);
  assert.deepEqual(Object.keys(w.LivStories),['1','2']);
  assert.equal(w.LivReader.links(3,1),'');
  const files=[];
  for(const [n,chapter] of Object.entries(w.LivStories)){
    assert.equal(chapter.readings.length,n==='1'?7:6);
    assert.equal(chapter.listening.length,3);
    for(const [type,list] of Object.entries(chapter)){
      list.forEach((item,i)=>{
        const key=n+'-'+type[0]+(i+1);
        files.push(key);
        const times=w.LivLineTimes[key];
        assert.equal(times.length,item.lines.length);
        assert.equal(times[0],0);
        assert.ok(times.every((t,j)=>!j||t>times[j-1]));
        if(type==='readings') {
          assert.ok(w.LivReader.links(n,i+1).includes(item.title));
          assert.ok(item.check[item.right+1]);
        } else {
          assert.equal(item.questions.length,2);
          item.questions.forEach((q,j)=>{
            assert.equal(new Set(q.slice(1)).size,3);
            files.push(key+'q'+j,key+'a'+j);
          });
        }
      });
    }
  }
  const folder='assets/lesen-a1/';
  assert.deepEqual(fs.readdirSync(folder).sort(),files.map(k=>k+'.mp3').sort());
  for(const k of files)assert.ok(fs.statSync(folder+k+'.mp3').size>5000);
});

for(const n of [1,2]) {
  test('Chapter '+n+' supports reading at both speeds, line replay, progress and teardown',()=>{
    const {w,node,tap,mount,state,players,data}=fixture(n);
    w.LivReader.select(n,state,'read');
    mount();tap('play');
    const track=players[0];
    assert.equal(track.paused,false);
    tap('speed');assert.equal(track.playbackRate,.8);
    tap('line:2');assert.equal(track.currentTime,w.LivLineTimes[n+'-r1'][2]);
    track.emit('timeupdate');
    assert.equal(node('.lr-active').textContent,data.readings[0].lines[2]);
    tap('play');assert.ok(track.paused);
    tap('replay');assert.equal(track.currentTime,0);
    for(const [i,item] of data.readings.entries()) {
      tap('pick:'+((item.right+1)%3));
      assert.ok(node('.lr-miss'));
      tap('pick:'+item.right);
      assert.equal(state.reader['r'+(i+1)].done,true);
      tap('next');
    }
    assert.equal(state.reader.active,'l1');
    assert.ok(track.paused);
    assert.deepEqual(state.reported,{u1:true});assert.deepEqual(state.practice,{old:1});
    w.LivReader.leave();
  });

  test('Chapter '+n+' unlocks speaking only after listening and keeps transcript and model optional',()=>{
    const {w,node,tap,mount,state,players,data}=fixture(n);
    w.LivReader.select(n,state,'listen');
    mount();
    for(const [i,item] of data.listening.entries()){
      assert.equal(node('.lr-question'),null);
      assert.equal(node('details'),null);
      tap('play');tap('play');
      assert.equal(node('.lr-question'),null);
      tap('play');players.at(-2).finish();
      assert.equal(node('details').open,false);
      assert.equal(node('.lr-line').textContent,item.lines[0]);
      for(const [j,[prompt,answer]] of item.questions.entries()){
        assert.equal(node('.lr-question h2').textContent,prompt);
        assert.equal(node('.lr-choice'),null);
        assert.equal(node('.lr-correct'),null);
        tap('question');assert.ok(players.at(-1).src.endsWith('q'+j+'.mp3'));
        tap('reveal');
        const right=(n+i+1+j)%3;
        tap('pick:'+((right+1)%3));
        assert.equal(node('.lr-correct'),null);
        tap('pick:'+right);
        assert.equal(node('.lr-correct [lang]').textContent,answer);
        tap('answer');assert.ok(players.at(-1).src.endsWith('a'+j+'.mp3'));
        if(!j) {
          assert.ok(!state.reader['l'+(i+1)].done);
          tap('next');mount();
        }
      }
      assert.ok(state.reader['l'+(i+1)].done);
      tap('next');
    }
    assert.ok(players.every(p=>p.paused));
    assert.deepEqual(state.watched,{0:true});
  });
}

test('Reading and listening layouts load in both Liv players',()=>{
  const css=fs.readFileSync('grammatik/mit-liv/reader.css','utf8');
  const {window:w}=new JSDOM('<style>'+css+'</style><main class="lr-columns"></main>');
  assert.equal(w.getComputedStyle(w.document.querySelector('main')).display,'grid');
  for(const page of ['index','verbs']){
    const html=fs.readFileSync('grammatik/mit-liv/'+page+'.html','utf8');
    assert.match(html,/href="reader\.css/);
  }
  w.close();
});
