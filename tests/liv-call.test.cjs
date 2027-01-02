const {test}=require('node:test');
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');

test('a malformed invite never opens the live service',async()=>{
  const {invitation}=await import('../grammatik/mit-liv/live-channel.mjs');
  await assert.rejects(invitation(''),/code/);
  await assert.rejects(invitation('sk-mistaken-api-key'),/code/);
});
test('the channel delivers authenticated messages without disclosing the invitation, voice or text on the wire',async()=>{
  const {invitation,joinRoom}=await import('../grammatik/mit-liv/live-channel.mjs');
  const code=randomBytes(6).toString('hex')+'.'+randomBytes(32).toString('base64url');
  const invite=await invitation(code);
  const frames=[],ends=[],received=[];
  function open(url){
    assert.ok(!url.includes(code));
    const ws=new EventTarget();
    ws.readyState=1; ends.push(ws);
    ws.close=()=>{ws.readyState=3};
    const message=(w,m)=>w.dispatchEvent(new MessageEvent('message',{data:JSON.stringify(m)}));
    ws.send=data=>{
      frames.push(data);
      const m=JSON.parse(data);
      if(m.event==='phx_join')message(ws,{...m,event:'phx_reply',payload:{status:'ok'}});
      if(m.event==='broadcast')for(const w of ends)if(w!==ws)message(w,m);
    };
    queueMicrotask(()=>ws.dispatchEvent(new Event('open')));
    return ws;
  }
  const config={invite,config:{supabaseUrl:'https://example.org',supabaseKey:'public'},open,closed(){},receive:m=>received.push(m)};
  const a=await joinRoom({...config,role:'tester'}),b=await joinRoom({...config,role:'tutor'});
  try{
    const session=crypto.randomUUID();
    const data={text:'private test message',audio:'private sound'};
    await a.send(session,1,data);
    for(let i=0;i<40&&!received.length;i++)await new Promise(r=>setTimeout(r,5));
    assert.deepEqual(received.map(m=>m.data),[data]);
    assert.equal(received[0].session,session);
    assert.ok(frames.every(f=>!f.includes('private')&&!f.includes(code.split('.')[1])));
  }finally{a.close();b.close()}
});
test('Chapter 1 animates the correct roles on the spoken timeline',async()=>{
  const {timedWords,lessonCue}=await import('../grammatik/mit-liv/live-speech.mjs');
  const words=['wir','spielen','mit','dem','ball'];
  assert.equal(lessonCue(words,0,'')[0],'team');
  assert.equal(lessonCue(words,2,'team')[0],'team');
  assert.equal(lessonCue(['ich','spiele'],0,'')[0],'solo');
  assert.equal(lessonCue(['du','spielst'],0,'')[0],'your');
  const times=timedWords(words,0,{lang:'de',gap:100,ms:2800,text:'Wir spielen mit dem Ball.'},1);
  assert.equal(times[0].at,1.1);
  assert.ok(times[4].at<3.8);
});

test('the newer Liv lights up every word at its own time, and points at whole German phrases',async()=>{
  const {follow,lessonCue}=await import('../grammatik/mit-liv/live-class.mjs');
  assert.equal(lessonCue(['wir','spielen','mit','dem','ball'],2,'team')[0],'team');
  const words=['wir','spielen','mit','dem','ball'];
  // Also where speech and writing cut a word differently.
  const times=follow(words,{i:0,at:0},{text:'Wir spielen mit dem Ball.',words:[[100,1],[420,1],[900,1],[1150,1],[1400,1]]},1);
  assert.deepEqual(times.map(w=>w.i),[0,1,2,3,4]);
  assert.equal(times[0].at,1.1);
  assert.ok(times.every(w=>w.lang==='de')&&times[4].at<3.8);
  const place={i:0,at:0};
  assert.deepEqual(follow(['a','derword'],place,{text:'a der word',words:[[0,0],[200,1],[500,0]]},0).map(w=>[w.i,w.lang]),[[0,'en'],[1,'de'],[1,'en']]);
});
test('the newer Liv gets the boards of the chapter and no solution of an exercise',async()=>{
  const {lessonPack,packed}=await import('../grammatik/mit-liv/live-pack.mjs');
  const fs=require('node:fs'),vm=require('node:vm'),window={};
  vm.runInNewContext(fs.readFileSync('grammatik/mit-liv/schritte/2.js','utf8'),{window,LivSteps:window.LivSteps={},Object,Array});
  const steps=window.LivSteps[2],pack=lessonPack({chapter:2,title:'Verbs',steps,film:null,lines:null,shows:()=>''}),sent=packed(pack);
  assert.ok(pack.boards.size>10);
  assert.equal(sent.chapter,2);
  assert.ok(JSON.stringify(sent).length<60000);
  for(const key of ['answer','solution','right'])assert.ok(!JSON.stringify(sent).includes('"'+key+'"'),key);
});
test('the page uses the newer Liv only when the voice service says so',()=>{
  const code=require('node:fs').readFileSync('grammatik/mit-liv/live-call.mjs','utf8');
  assert.match(code,/use\(state\.teacher==='class'\?'class':'earlier'\)/);
  assert.match(code,/choice:\{'class\/1':'Liv'\}/);
});

test('a delayed packet inside a word cannot break the phrase into separate sounds',async()=>{
  const {collectPhrase,openingWait,schedule}=await import('../grammatik/mit-liv/live-audio.mjs');
  const first=collectPhrase(742),piece=new Int16Array(6000).fill(12);
  assert.equal(first(piece),null);
  assert.equal(first(piece),null);
  const pcm=first(new Int16Array(5808).fill(23));
  assert.equal(pcm.length,17808);
  assert.equal(pcm[11999],12);
  assert.equal(pcm[12000],23);
  assert.throws(()=>collectPhrase(Infinity));
  assert.throws(()=>collectPhrase(1)(piece));
  // A short opening followed by a slower explanation, with measured
  // packet arrival times from a synthetic Chapter 1 call.
  assert.equal(openingWait(1.6),0);
  assert.equal(openingWait(.742),600);
  const opening=schedule(1.717+openingWait(.742)/1000,0,true,0);
  const next=opening.at+.742;
  assert.deepEqual(schedule(2.581,next,false,100),{at:next,skip:0});
  // Under higher jitter, reclaim only known server silence.
  assert.equal(schedule(next+.3,next,false,100).skip,2400);
  assert.equal(schedule(next+.3,next,false,0).skip,0);
});

test('device-rate capture preserves the voice pitch and time, rejecting aliases',async()=>{
  const {micSource}=await import('../grammatik/mit-liv/live-audio.mjs');
  const vm=require('node:vm');
  function record(sampleRate,hz){
    let Mic;
    const chunks=[];
    vm.runInNewContext(micSource,{
      sampleRate,registerProcessor:(_,m)=>{Mic=m;},
      AudioWorkletProcessor:class{port={postMessage:buf=>chunks.push(new Int16Array(buf))}}
    });
    const mic=new Mic();
    const count=sampleRate*.3;
    for(let off=0;off<count;off+=128){
      const a=Float32Array.from({length:Math.min(count-off,128)},(_,j)=>.5*Math.sin(2*Math.PI*hz*(off+j)/sampleRate));
      mic.process([[a]]);
    }
    assert.equal(chunks.length,5);
    assert.ok(chunks.every(x=>x.length===1440));
    return chunks.flatMap(c=>[...c]).slice(1200);
  }
  for(const rate of [24000,44100,48000,96000]){
    const y=record(rate,1000);
    const crossings=y.filter((v,i)=>v>=0&&y[i-1]<0);
    assert.ok(Math.abs(crossings.length-250)<=1);
    assert.ok(Math.max(...y)>15500);
    if(rate!==24000)assert.ok(Math.max(...record(rate,18000))<100);
  }
});

test('the tutor resolves examples only to real Chapter 1 shots',async()=>{
 const {buildLesson,pictureFor}=await import('../grammatik/mit-liv/live-scenes.mjs');
 const movie=require('node:fs').readFileSync('grammatik/mit-liv/movie.js','utf8').split('const lineById')[0];
 const shots=require('node:vm').runInNewContext(movie+';shots;');
 const clips=[{duration:20,subs:[[3,'Ich spiele.','I play.']]},{title:'Story',lines:Object.keys(shots).map(id=>({id}))}];
 const {cards}=buildLesson(clips,shots,[]);
 for(const key of ['solo','du','ihr','chair','girl','mia','about','us'])assert.ok(cards.has(key),key);
 for(const [id,[clip,cue,n]] of cards){
   if(clip)assert.ok(shots[cue]?.[n]?.[1],id);
   else assert.ok(cue>0&&cue<60);
 }
 // Nothing is guessed from single words: only the picture the tutor names, and only if the lesson has it.
 assert.equal(pictureFor({lang:'de',text:'der Stuhl'},cards),undefined);
 assert.equal(pictureFor({lang:'de',text:'sie',board:'she'},cards),'she');
 assert.equal(pictureFor({lang:'de',text:'sie',board:'nothere'},cards),undefined);
 assert.equal(pictureFor({lang:'en',text:'chair',board:'https://example.com'},cards),undefined);
 assert.equal(pictureFor({lang:'en',text:'x',board:'__proto__'},cards),undefined);
});
test('Liv learns what every picture shows, and only pictures of the step lesson are offered',async()=>{
 const {lessonIndex,describe}=await import('../grammatik/mit-liv/live-context.mjs');
 assert.equal(describe(['strasse','lena walk','adler idle','kamera']),'strasse, Lena walking, Frau Adler, kamera');
 const steps={cards:new Map([['c1s1',[1,'','strasse | opa:walk','Er kommt.','He’s coming.','Liv','Opa is a man: er.']]]),rows:[['He','Er kommt.',[['c1s1','Er kommt.']],'er is he','scene','For a man you say [er].']]};
 const film={cards:new Map([['he',[1,'x',0,'Er kommt.','','']]]),rows:[['Clip','x',[['he','Er kommt.']],'what they say','clip']]};
 const {cards,rows}=lessonIndex(steps,film,'Title',shot=>shot);
 assert.deepEqual([...cards.keys()],['c1s1']);
 // Each sentence brings its picture and the lesson's own reason, each scene its rule.
 assert.deepEqual(rows[1][2],[['c1s1','Er kommt.','He’s coming.','strasse | opa:walk','Opa is a man: er.']]);
 assert.equal(rows[1][5],'For a man you say [er].');
 assert.deepEqual(rows[2].slice(2,4),[[],'what they say']);
 assert.deepEqual([...lessonIndex(null,film).cards.keys()],['he']);
});
test('the paused film supplies the current shot, even with subtitles off',async()=>{
 const {filmContext}=await import('../grammatik/mit-liv/live-scenes.mjs');
 const lines=[{start:1,end:15,id:'e05',caps:[[0,'one'],[3,'several'],[8,'future']]}];
 const shots={e05:[[0,'du','du kommst'],[3,'ihr','ihr kommt']]};
 const txt=filmContext({clip:1,frames:lines,t:4.5},[{}, {title:'Calling friends'}],shots,[]);
 assert.match(txt,/Clip 1 • Calling friends.*ihr kommt.*several.*one/);
 assert.doesNotMatch(txt,/future/);
});

test('the guide follows lesson edits, new cues and reordered or deleted clips on reload',async()=>{
 const {buildLesson}=await import('../grammatik/mit-liv/live-scenes.mjs');
 const welcome={title:'Welcome',duration:26,subs:[[1,'Ich spiele.','I play.']]};
 const original={title:'A call',lines:[{id:'ask'}],answers:['private answer'],name:'private name'};
 const shots={ask:[[0,'du','du kommst']],new:[[0,'handLena','Ich lese.']]};
 const frames=[{id:'ask',caps:[[0,'Kommst du?','Are you coming?']]}];
 const first=buildLesson([welcome,original],shots,frames);
 assert.deepEqual(first.cards.get('du').slice(0,5),[1,'ask',0,'Kommst du?','Are you coming?']);
 const added={title:'Reading',lines:[{id:'new'}],line:'lesen'};
 frames[0].caps=[[0,'Look here.'],[1,'Und du, kommst du?','And you, are you coming?']];
 shots.ask.unshift([0,'story']);
 shots.ask[1][0]=1;
 original.title='With my friends';
 const next=buildLesson([welcome,added,original],shots,frames,['{e:Ich} lese gern.']);
 assert.equal(next.rows[2][0],original.title);
 assert.deepEqual(next.cards.get('du').slice(0,5),[2,'ask',1,'Und du, kommst du?','And you, are you coming?']);
 assert.equal(next.cards.get(next.rows[1][2][0][0])[3],'Ich lese.');
 assert.equal(next.rows.at(-1)[3],'Ich lese gern.');
 assert.doesNotMatch(JSON.stringify(next.rows),/private|A call/);
 assert.ok(!buildLesson([welcome,added],shots,frames).cards.has('du'));
 const long=buildLesson([welcome,...Array(14).fill(original)],shots,[{id:'ask',caps:[[0,'x'.repeat(20000)]]}]);
 assert.equal(long.rows.length,15);
 assert.ok(JSON.stringify(long.rows).length<=13500);
});

test('a brief noise leaves Liv alone and sustained speech softens the current reply',async()=>{
 const {micActivity,openingWait}=await import('../grammatik/mit-liv/live-audio.mjs');
 const hear=micActivity();
 const quiet=new Int16Array(1440).fill(80),loud=new Int16Array(1440).fill(3600);
 assert.equal(hear(quiet,false),false);
 assert.equal(hear(loud,true),false);
 assert.equal(hear(quiet,true),false);
 assert.equal(hear(loud,true),false);
 assert.equal(hear(loud,true),true);
 assert.equal(hear(quiet,true),false);
 assert.equal(hear(loud,false),false);
 assert.equal(hear(loud,true),false);
 assert.equal(openingWait(.42,true),220);
 assert.equal(openingWait(1,true),0);
});

test('the answer about the age goes to the service once, and a refusal says from which age a parent may agree',async()=>{
  const {directTransport}=await import('../grammatik/mit-liv/live-direct.mjs');
  const asked=[],real=global.fetch;
  global.fetch=async(url,o)=>{const sent=JSON.parse(o.body);asked.push(sent);
    return sent.confirm?Response.json({id:'x',remaining:1}):Response.json({error:'consent',from:16,company:'Google'},{status:403})};
  try{
    const line=await directTransport({token:async()=>'t'},'https://voice.example');
    await assert.rejects(line.access(false),e=>e.message==='consent'&&e.from===16&&e.company==='Google');
    assert.equal((await line.access(false,undefined,'adult')).remaining,1);
    assert.deepEqual(asked,[{start:false},{start:false,confirm:'adult'}]);
  }finally{global.fetch=real}
});

test('the page says whether the minutes of the day or of the month are left',()=>{
  for(const name of ['live-class','live-speech']){
    const text=require('node:fs').readFileSync(require('node:path').join(__dirname,'../grammatik/mit-liv/'+name+'.mjs'),'utf8');
    assert.match(text,/' left '\+\(per==='day'\?'today':'this month'\)/);
    assert.match(text,/per=state\.per\|\|per/);
    assert.match(text,/reason==='limit'&&!remaining\?usedUp\(\)/);
  }
});

test('Liv listens first: what is said before the line opens is kept, and nothing but her words decides about her volume',()=>{
  const text=require('node:fs').readFileSync('grammatik/mit-liv/live-class.mjs','utf8');
  assert.match(text,/if\(!ready\)\{early\.push\(e\.data\)/);
  assert.match(text,/send\(\{type:'cue',cue:'open'\}\);for\(const data of early\.splice\(0\)\)speak\(data\)/);
  assert.ok(!/case 'duck'/.test(text));
  // A board that was planned and cut off is reported, so that she does not believe it is on the screen.
  assert.match(text,/if\(lost\)explainView\(/);
});

test('a C1 section gives Liv its idea line by line, and a sentence without a picture has no empty frame',async()=>{
  const {lessonPack,packed}=await import('../grammatik/mit-liv/live-pack.mjs');
  const steps={title:'Test',clips:[{en:'A',de:'A',steps:[{kind:'say',de:'Hätte ich bloß gefragt!',en:'',shot:'',who:''},
    {kind:'keep',rule:'Regel',rows:[['Hätte ich bloß gefragt!']],more:{t:'A',p:'Der Gedanke',rows:[['Ich habe nicht gefragt.','','',null,'So war es.']]}}]}]};
  const pack=lessonPack({chapter:401,level:'C1',title:'Test',steps});
  assert.ok(pack.boards.get('c1m'));
  assert.equal(pack.boards.get('c1m').tongue,'de');
  assert.ok(JSON.stringify(packed(pack)).includes('c1m'));
  const slides=require('node:fs').readFileSync('grammatik/mit-liv/live-slides.mjs','utf8');
  assert.match(slides,/drawn=b=>b\?\.kind==='picture'&&!!b\.shot/);
  // LivStage is a constant of the page, not a property of window.
  assert.ok(!/window\.LivStage/.test(slides));
});

test('the files of a picture are known without opening them',()=>{
  const fs=require('node:fs'),vm=require('node:vm');let made=0;
  const ctx=new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):/Gradient/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
  const room={document:{createElement:()=>({getContext:()=>ctx,width:0,height:0})},Image:class{constructor(){made++}},Path2D:class{moveTo(){}lineTo(){}},matchMedia:()=>({matches:true}),requestAnimationFrame(){},console};
  const read=f=>fs.readFileSync('grammatik/mit-liv/'+f,'utf8');
  room.window=room;vm.createContext(room);
  const order=[...read('verbs.html').matchAll(/<script src="((?!http)[\w-]+\.js)[^"]*"/g)].map(m=>m[1]);
  let known=null;
  try{vm.runInContext(order.slice(0,order.indexOf('steps-scenes.js')+1).map(read).join(';\n')+';globalThis.stage=LivStage',room);known=room.stage.files('kitchen | lena:ask@240,470; theke@520,590,95; topf@660,500,130')}catch(e){known=e}
  assert.ok(Array.isArray(known),String(known?.stack||known));
  assert.ok(known.length&&known.every(f=>/^[\w/-]+\.webp$/.test(f)),known.join());
  assert.equal(made,0);
});
