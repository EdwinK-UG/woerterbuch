const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=path=>fs.readFileSync('grammatik/'+path,'utf8');
const C1Concepts=require('../grammatik/c1/concepts.js');
global.window={};
const C1Steps=require('../grammatik/c1/steps.js'), C1Rounds=require('../grammatik/c1/rounds.js');
const C1Explain=require('../grammatik/c1/explain.js');
const window={C1Concepts,C1Steps,C1Rounds,C1Explain};
vm.runInNewContext(read('c1/beats.js'),{window});
vm.runInNewContext(read('c1/guide.js'),{window});
const {sequence,plan,script,clipSource,lessonContext}=window.C1Guide;
const catalog=vm.runInNewContext(read('catalog.js')+'\nLESSON_EXERCISES');
const plain=x=>JSON.parse(JSON.stringify(x));

test('C1 chapters cover every graded catalog item once and each concept has a rule and a German check with feedback',()=>{
  const ids=Object.keys(catalog).map(Number).filter(n=>n>400&&n<490);
  assert.deepEqual(Object.keys(C1Concepts).map(Number),ids);
  assert.equal(ids.length,48);
  let clips=0,checks=0;
  for(const n of ids){
    const list=Array.from(catalog[n]).map(([id,title,flag])=>({id,title,graded:!(flag&2)}));
    const scenes=sequence(n,list,true);
    const ids=list.filter(x=>x.graded).map(x=>x.id).sort();
    assert.deepEqual(C1Concepts[n].flatMap(x=>x[2]).sort(),ids,'chapter '+n);
    assert.deepEqual(Array.from(scenes.flatMap(s=>s.tasks)).sort(),ids);
    assert.equal(scenes[0].title,'Opening scene');
    assert.equal(scenes.at(-1).title,'Further practice');
    for(const s of scenes.filter(s=>s.question)){
      const parts=s.question.split(/\[([^/\]]+)\/([^\]]+)\]/);
      assert.equal(parts.length,4,s.question);
      assert.notEqual(parts[1],parts[2]);
      assert.ok(s.hint.length>20);
      assert.ok(s.example?.length>8 && !s.example.includes('___'),n+' '+s.title);
      assert.notEqual(s.example,parts[0]+parts[1]+parts[3]);
      assert.ok(s.rule.length>30&&s.rule.length<150,n+' '+s.title);
      checks++;
    }
    clips+=scenes.length;
  }
  assert.equal(clips,485);
  assert.equal(checks,207);
});

test('every C1 concept is watched, explained, remembered, said and practised, and every film exercise comes exactly once',()=>{
  let silent=0;
  for(const n of Object.keys(C1Concepts).map(Number)){
    const list=Array.from(catalog[n]).map(([id,title,flag])=>({id,title,graded:!(flag&2)})), scenes=sequence(n,list,true), steps=plain(plan(n,scenes));
    assert.deepEqual(steps.flat().filter(s=>s.kind==='round').map(s=>s.k).sort((a,b)=>a-b),[...Array([410,412].includes(n)?9:10).keys()],'chapter '+n);
    assert.deepEqual(steps.flat().filter(s=>s.kind==='task').map(s=>s.id).sort(),C1Concepts[n].flatMap(x=>x[2]).sort());
    scenes.forEach((s,i)=>{
      const kinds=steps[i].map(x=>x.kind);
      if(s.last){assert.equal(kinds[0],'watch','the closing clip can also be selected');assert.equal(kinds.at(-1),'end');return;}
      assert.equal(kinds[0],'watch');
      if(!s.question){assert.deepEqual(kinds,['watch']);return;}
      assert.deepEqual(kinds.slice(1,3),['how','keep']);assert.ok(kinds.includes('ask'));if(!kinds.includes('say'))silent++;
      for(const [line,span,from,to] of [...steps[i][2].examples,...steps[i].filter(x=>x.kind==='say').map(x=>x.span)]){
        assert.ok(line||line===0);
        if(from!==undefined)assert.ok(span>=-1&&from>=0&&to>from+.3&&to<from+16,n+' '+line);
      }
    });
  }
  assert.ok(silent<10,'almost every concept has a sentence to say aloud');
});

test('the exercises of every kind of film are read into one shape and graded fairly',()=>{
  const film={practice:[
    {kind:'act',cue:'Der Ball ___ rund.',opts:['ist','sind'],right:0,why:['','Ein Ball.']},
    {kind:'choice',prompt:'[Bild: Ball] Der Ball ___ rund.',options:['sind','{v:ist}'],answers:['ist'],bad:{sind:'Ein Ball.'}},
    {kind:'order',q:'Bau den Satz.',tiles:['Morgen','spielen','wir','.'],why:{mid:'Verb auf Platz zwei.'}},
    {kind:'type',cue:'Beginne mit „Morgen …“.',ok:['Morgen spielen wir, weil es schön ist.']},
    {kind:'type',cue:'Schreib weiter.',lead:'Heute',answers:['üben wir Öl und Maß']}
  ]};
  const r=C1Rounds.read(film);
  assert.deepEqual(r.map(x=>x.kind),['choice','choice','order','type','type']);
  assert.equal(r[1].task,'Der Ball ___ rund.');
  assert.equal(r[1].why(0,'sind'),'Ein Ball.');
  assert.equal(r[0].why(1,'sind'),'Ein Ball.');
  assert.equal(C1Rounds.grade(r[0],'ist'),'ok');
  assert.equal(C1Rounds.grade(r[1],'sind'),'no');
  assert.equal(C1Rounds.grade(r[2],C1Rounds.joined(['Morgen','spielen','wir','.'])),'ok');
  assert.equal(C1Rounds.grade(r[2],'spielen Morgen wir.'),'no');
  assert.equal(r[3].lead,'Morgen');
  assert.equal(C1Rounds.grade(r[3],'morgen spielen wir, weil es schoen ist'),'ok');
  assert.equal(C1Rounds.grade(r[3],'Morgen Spielen wir, weil es schön ist.'),'case');
  assert.equal(C1Rounds.grade(r[3],'Morgen spielen wir weil es schön ist.'),'comma');
  assert.equal(C1Rounds.grade(r[3],'Morgen wir spielen, weil es schön ist.'),'no');
  assert.equal(C1Rounds.grade(r[3],''),'no');
  assert.equal(r[4].lead,'Heute');
  assert.equal(C1Rounds.grade(r[4],'Heute üben wir Oel und Mass'),'ok');
});

test('a board breaks its text into large lines and never ends a line with a stray mark',async()=>{
  const {boardRows}=await import('../grammatik/c1/board.js');
  const words='Der Ball ist rund | Die Bälle sind rund · the balls are round'.split(/( )/), widths=words.map(w=>w.length*14);
  const {rows,scale}=boardRows(words,widths,420,300);
  assert.ok(rows.length>1);assert.ok(scale>0);
  for(const [from,to] of rows){assert.ok(!/^[|·/]$/.test(words[from]),'begins with a mark');assert.ok(!/^[|·/]$/.test(words[to-1]??words[to]),'ends with a mark');}
});

test('a chapter finds its film, its sentences and nothing else of the recordings',()=>{
  for(const [n,key] of [[408,'k408-en-long|data|-'],[439,'k439b-en-long|data|-'],[413,'k413-film|data|-']])assert.equal(clipSource(n),key);
  const key=clipSource(408), audio={[key]:{say:JSON.stringify({lines:{b1:{gloss:'The ball is round.'}},practice:[]})},
    'k408-en-long|b1|lena':{say:'Der {v:Ball} ist rund,',seconds:2,url:'https://example.test/a'},
    'k408-en-long|e1|narrator':{say:'Listen: {de:Der Ball rollt} and {de:der Ball springt weg.}',seconds:5,url:'https://example.test/b'}};
  const s=script(408,audio);
  assert.deepEqual(plain(s.sentence(['b1'])),{de:'Der Ball ist rund.',en:'The ball is round.',who:'lena',span:['b1',null,null]});
  assert.equal(s.sentence(['e1',0,1,2]).de,'Der Ball rollt.');
  assert.equal(s.sentence(['e1',1,3,4]).de,'der Ball springt weg.');
  assert.equal(s.sentence(['none']),null);
  assert.throws(()=>script(408,{}));
});

test('Liv receives the current C1 rule and teaching examples without exercise solutions or learner data',async()=>{
  const c={n:408,title:'Satzbau',intro:'German word order',user:'private-name'};
  const scenes=sequence(c.n,[],false);
  const ctx=lessonContext(c,scenes,2,{kind:'task',title:'Ein Titel',items:['((hidden-key|choice))'],given:'private-input'},i=>i===2?[{de:'Die Kommission tagt.',en:'The commission is in session.',who:'lena',span:['b1']}]:[]);
  const {lessonPack,packed}=await import('../grammatik/mit-liv/live-pack.mjs');
  const {lessonIndex}=await import('../grammatik/mit-liv/live-context.mjs');
  const pack=packed(lessonPack({chapter:c.n,...ctx}));
  const index=lessonIndex({rows:ctx.rows,cards:new Map()},{cards:[],rows:[]},ctx.title);
  assert.match(ctx.focus,/Zwei Objekte/);
  for(const guide of [pack,index]){
    const json=JSON.stringify(guide);
    assert.ok(json.includes(scenes[2].rule));
    assert.ok(json.includes('Die Kommission tagt.'));
    assert.doesNotMatch(json,/hidden-key|private-|ihr es|https?:/);
  }
});

test('leaving the address inside a chapter keeps the lesson open; other addresses close it',()=>{
  const page=read('grammatik.js');
  assert.match(page,/lessonFilm\.go\(step\)/);
  assert.match(read('c1/guide.js'),/learn\(\?:-\[\\w-\]\{1,40\}\)\?\$/);
});

test('an open C1 exercise reaches Liv whole, recognisable and without a sign of the right choice',async()=>{
  const {screenOf,LONG}=await import('../grammatik/mit-liv/live-context.mjs');
  const task='Der Antrag war so lückenhaft, dass die Behörde ihn, obwohl alle Fristen längst verstrichen waren, noch einmal ___ zurückgeschickt hat.';
  const here=(choices,more={})=>({level:'C1',chapter:413,scene:'Irreale Folgen',step:'ask',exercise:{kind:'choice',task,choices,solved:false,example:{german:'Ein anderer Satz.',english:'A note about the rule.'},how:'Tap what fits the gap.',...more}});
  const line=screenOf(here(['vollständig','unbearbeitet']));
  assert.match(line,/^Exercise · Der Antrag/);
  assert.ok(line.includes(task),'the gap and the end of the sentence are there');
  assert.ok(line.includes('Choices: unbearbeitet / vollständig'));
  assert.equal(line,screenOf(here(['unbearbeitet','vollständig'])),'the order says nothing about the answer');
  assert.ok(line.includes('Section: Irreale Folgen')&&line.includes('Task: Tap what fits'));
  assert.ok(screenOf(here([],{task:'x '.repeat(2000)})).length<=LONG);
  assert.doesNotMatch(screenOf(here(['a','b'],{solved:true})),/^Exercise/);
  // A1 keeps its own short line.
  const a1=screenOf({scene:{n:2},exercise:{sentence:'Das ist ___ Koffer.',choices:['kein','nicht'],task:'Tap the word that fits.',example:{german:'Das ist kein Hund.'}}});
  assert.equal(a1,'Exercise in scene 2 · Das ist ___ Koffer. · Choices: kein / nicht · Example to use instead: Das ist kein Hund. · Task: Tap the word that fits.');
});

test('the lesson names its level for Liv',async()=>{
  const {lessonPack,packed}=await import('../grammatik/mit-liv/live-pack.mjs');
  const steps={title:'T',clips:[]};
  assert.equal(packed(lessonPack({chapter:408,level:'C1',steps})).level,'C1');
  assert.equal(packed(lessonPack({chapter:2,steps})).level,'A1');
  assert.match(read('c1/guide.js'),/level:'C1',steps:context\(\)\.steps/);
});

test('the opening adds a separate step without renumbering animation sections',()=>{
  for(const n of [401,407,408,410,412,415,439,482]){
    const scenes=sequence(n,[],true), steps=plain(plan(n,scenes,true));
    assert.deepEqual(steps[0],[{kind:'intro'},{kind:'watch'}]);
    assert.deepEqual(steps.slice(1),plain(plan(n,scenes)).slice(1));
  }
});

test('auch help uses the actual contrast, with a different sentence and no solution in the example',()=>{
  const {exampleFor}=window.C1Guide;
  window.LivGuard=require('../grammatik/mit-liv/guard.js');
  const list=Array.from(catalog[407]).map(([id])=>({id}));
  const scenes=sequence(407,list,true);
  assert.deepEqual(Array.from(scenes[1].tasks),['ga7-u1','ga7-u2','ga7-u3','ga7-uwritten']);
  const step={kind:'round',k:0}, secret={answers:['Ich kann auch nicht gut tanzen']};
  for(const en of [true,false]){
    const model=exampleFor(407,scenes[1],step,en,secret);
    assert.match(model.german,/auch nicht schwimmen/);
    assert.match(model.note,en?/before/:/davor/);
    assert.doesNotMatch(JSON.stringify(model),/tanzen|Wien/);
    assert.equal(model.lang,en?'en':'de');
  }
  assert.match(exampleFor(407,scenes[1],{kind:'round',k:1},true).german,/auch kein/);
  assert.match(exampleFor(407,scenes[2],{kind:'round',k:4},true).german,/auch donnerstags/);
  assert.match(exampleFor(408,sequence(408,[],true)[2],step,true).german,/es ihm/);
  assert.equal(exampleFor(408,{example:secret.answers[0]},step,true,secret),null);
});

test('mixed review rounds have independent examples even without a single parent concept',()=>{
  for(const n of Object.keys(C1Concepts).map(Number)){
    const scenes=sequence(n,[],true), last=plan(n,scenes).at(-1);
    for(const x of last.filter(s=>s.kind==='round')){
      const model=window.C1Guide.exampleFor(n,scenes.at(-1),x,true);
      assert.ok(model?.german.length>8,n+' round '+(x.k+1));
    }
  }
});

test('every C1 concept is built up in new sentences of its own, in both languages',()=>{
  const plainly=t=>t.toLowerCase().replace(/[*✗„“”"‚‘.,!?;:–…()]/g,' ').replace(/\s+/g,' ').trim();
  assert.deepEqual(Object.keys(C1Explain),Object.keys(C1Concepts));
  for(const [n,list] of Object.entries(C1Explain)){
    assert.equal(list.length,C1Concepts[n].length,'chapter '+n);
    list.forEach(([en,de,...lines],i)=>{
      const where=n+' '+C1Concepts[n][i][0], own=C1Concepts[n][i], question=plainly(own[1].replace(/\[([^/\]]+)\/[^\]]+\]/,'$1'));
      assert.ok(lines.length>=2&&lines.length<=4,where+': two to four lines');
      for(const t of [en,de])assert.ok(t.length>20&&t.length<=150,where+': '+t);
      for(const line of lines){
        assert.equal(line.length,3,where);
        const [sentence,...notes]=line;
        assert.equal((sentence.match(/\*/g)||[]).length%2,0,where+': '+sentence);
        for(const t of notes)assert.ok(t&&t.length<=120,where+': '+t);
        // the question of the concept and the sentence of its help stay fresh
        const said=plainly(sentence);
        if(said.split(' ').length>3)for(const other of [question,plainly(own[5])].filter(x=>x.split(' ').length>3))assert.ok(!other.includes(said)&&!said.includes(other),where+': '+sentence);
      }
      // the typical mistake comes after the right form
      assert.ok(!lines[0][0].startsWith('✗'),where);
    });
  }
});

test('a section of a film is told in short ideas: cut where a sentence ends, short answers kept together',()=>{
  const {split}=window.C1Beats;
  const say=(text,from,step=.4)=>({who:'narrator',text,words:text.split(/\s+/).map((_,i)=>from+i*step)});
  const long='The ball is round. It rolls down the hill, past the tree. Then it stops. '+'We look at it again and again and say what we see. '.repeat(3)+'That is all, e.g. here. Listen: {de:Der Ball rollt. Er hält an.} Done.';
  const a=say(long,.1), seconds=a.words.length*.4;
  const film={sections:['One','Two'],lines:{
    n1:{act:0,start:0,dur:seconds,words:a.words},
    l1:{act:1,start:0,dur:1.5,words:[0,.4,.8]}, o1:{act:1,start:2,dur:1.4,words:[0,.5]}, n2:{act:1,start:4,dur:9,words:[]},
    try:{act:2,start:0,dur:3,words:[]}}};
  const lines={n1:{who:'narrator',text:long},l1:{who:'lena',text:'Wo ist er?',gloss:'Where is it?'},o1:{who:'opa',text:'Im Garten.',gloss:'In the garden.'},n2:{who:'narrator',text:'A question and its answer.'}};
  const ideas=split(428,film,id=>lines[id]);
  assert.equal(ideas.length,2,'the exercises are not a section of their own');
  const [one,two]=plain(ideas);
  assert.ok(one.length>1);
  assert.equal(one.map(x=>x.lines[0].text).join(' '),long.replace(/\s+/g,' ').trim(),'every word is there once');
  for(const x of one){
    assert.ok(x.seconds<=15,x.seconds+' s');
    assert.match(x.lines[0].text,/[.!?}]$/);
    assert.equal((x.lines[0].text.match(/\{/g)||[]).length,(x.lines[0].text.match(/\}/g)||[]).length,'never inside a German example');
  }
  one.slice(1).forEach((x,k)=>assert.equal(x.from[1],one[k].to[1],'one idea begins where the last one ended'));
  assert.equal(one.at(-1).to[1],null);
  assert.deepEqual(two.map(x=>x.lines.map(l=>l.who)),[['lena','opa','narrator']]);
  assert.equal(two[0].lines[0].gloss,'Where is it?');
  // a character scene says some lines twice
  const scene={acts:[{beats:[[{say:'l1'},{wait:1},{say:{id:'n3'}}],[{say:'l1'}]]}],timing:{}};
  lines.n3={who:'narrator',text:'This one takes longer to say than the others do.',seconds:14};lines.l1.seconds=5;
  assert.deepEqual(plain(split(401,scene,id=>lines[id])[0].map(x=>x.from)),[['l1',0,1],['n3',0,1],['l1',0,2]]);
  // the 3D film has one clock for the whole chapter
  const clock={film:{sect:[{at:0},{at:20}],caps:[{a:0,b:9,who:'narrator',h:'One.'},{a:20,b:31,who:'narrator',h:'Two.'}]}};
  assert.deepEqual(plain(split(413,clock,()=>null).map(s=>s.map(x=>[x.from,x.to]))),[[[[0,0],[0,9]]],[[[1,20],[1,31]]]]);
  assert.deepEqual(plain(split(428,{},()=>null)),[]);
});

test('the film waits after every idea but the last, unless the learner lets it run through',async()=>{
  const {createTempo,savedSpeed,saveSpeed,CALM}=await import('../grammatik/c1/tempo.js');
  const kept={}, store={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v;}};
  assert.equal(savedSpeed(store),CALM,'calm until the learner chooses');
  assert.ok(CALM<1);
  saveSpeed(.75,store);assert.equal(savedSpeed(store),.75);
  kept['dk-c1-speed']='9';assert.equal(savedSpeed(store),CALM);
  assert.equal(savedSpeed(null),CALM);
  const rates=[], told=[], tempo=createTempo({apply:r=>rates.push(r),tell:(k,s)=>told.push(k+s),speed:.9});
  tempo.setIdeas([{from:0,to:5},{from:5,to:11},{from:11,to:20}]);
  tempo.follow(.1);tempo.follow(1);
  assert.equal(tempo.reached(4.9,5.01),0);tempo.ended(0);
  assert.equal(tempo.reached(5.01,5.1),-1);
  // the seek lands a hair before the idea that was asked for
  tempo.jump(1);tempo.follow(4.99);assert.equal(tempo.reached(4.99,5.02),-1);
  assert.equal(tempo.reached(10.9,11),1);
  assert.equal(tempo.reached(19.9,20.1),-1,'the last idea ends with the section');
  assert.deepEqual(told,['0play','0end','1play']);
  tempo.setSlow(true);tempo.setSlow(false);tempo.setSpeed(1);
  assert.deepEqual(rates,[.9,.72,.9,1]);
  tempo.breathe(1);assert.equal(tempo.resting(.6),true);assert.equal(tempo.resting(.6),true);assert.equal(tempo.resting(.6),false);
});

test('the guide and the films agree on the speeds',()=>{
  assert.match(read('c1/tempo.js'),/SPEEDS = \[0\.75, 0\.9, 1\]/);
  assert.match(read('c1/guide.js'),/\[\[\.75,[^\]]*\],\[\.9,[^\]]*\],\[1,/);
  for(const f of ['c1/tempo.js','c1/guide.js'])assert.match(read(f),/'dk-c1-speed'/);
});
