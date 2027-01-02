const $=id=>document.getElementById(id),root=$('app'),book=$('book'),dialog=$('movie'),settings=$('profile');
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fmt=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const icon=n=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">'+(ICONS[n]||'')+'</svg>';
const btn=(a,h,cls='',opts='')=>'<button type="button" class="'+cls+'" data-act="'+a+'" '+opts+'>'+h+'</button>';
const next=(a,h,cls='')=>btn(a,h+icon('ArrowRight'),'primary '+cls);
const ib=(a,n,h,cls='')=>btn(a,icon(n),'ib '+cls,'aria-label="'+h+'" title="'+h+'"');
const closeButton=ib('close','X','Close');
const {lesson,trans}=COURSE;
const blank=()=>({name:Garden.firstName(journey.firstName)||'',part:0,watched:{},clipTime:{},fixed:[],misses:[],redo:null,path:'cinema',backToPart:null,intro:0,lessonStep:0,readWords:{},triedYard:{},start:false,current:'steps',mini:0,tries:[],done:[],filmAt:0,round:0,game:[],pack:0,index:0,practice:{},card:0,say:0,mute:false,cc:true,checked:[],seen:[],album:false});
let s=blank(),view='home',toastTime,busy=false;
if(journey.state)Object.assign(s,journey.state);
if(journey.firstName&&!s.customName)s.name=Garden.firstName(journey.firstName)||'';
const save=()=>journey.save(s);
const audio=new Audio();
function toast(msg){clearTimeout(toastTime);$('toast').hidden=false;$('toast').textContent=msg;toastTime=setTimeout(()=>$('toast').hidden=true,2300)}
function mark(key){if(!s.done.includes(key))s.done.push(key);save()}
const routes=['learn','review','film','play','practice'],labels=['Photo game','My answers','Full story','Play along','Practise'],symbols=['Camera','Images','Clapperboard','Gamepad2','PencilLine'];
function renderHeader(){
 $('nav').innerHTML=(view==='steps'?btn('level',icon('ChevronLeft')+'Chapters','nav out'):btn('steps',icon('ChevronLeft')+'Chapter 1','nav out'))+btn('home',icon('Route')+'My journey','nav picked')+btn('contents',icon('BookOpen')+'Course content','nav')+(view==='cinema'?btn('shelf',icon('BookOpen')+'My words','nav'):'');
 $('user').innerHTML=btn('level','A1 Grammar','level')+btn('profile','<span class="avatar">'+(s.name?esc(Array.from(s.name)[0].toUpperCase()):icon('PencilLine'))+'</span>'+icon('ChevronDown'),'profile','aria-label="My settings"')
}
function stageCanvas(id,alt){return '<canvas id="'+id+'" width="1248" height="702" role="img" aria-label="'+esc(alt)+'"></canvas>'}
function scene(id,caption='',actions=''){
 return '<div class="stage">'+stageCanvas('stage',caption||'German photo booth scene')+actions+'</div>'
}
function mount(id,caption){let canvas=$('stage');canvas.dataset.id=id;Stage.mount(canvas,id,{caption})}
function go(to,autoplay=false){
 if(to==='learn'&&!readyFor(chapterOf(s.mini)))return routeToClip(chapterOf(s.mini));
 if(to==='play'&&!readyFor(8))return routeToClip(8);
 if(to==='cinema'){s.current='cinema';s.path='cinema';s.inIntro=false}
 if(to!=='first'&&view==='first')s.backToPart=null;
 LivReader.leave();LivStep.leave();
 stopSequence();
 if(dialog.open)returnFromFilm();if(book.open)book.close();if(settings.open)settings.close();
 clearIntro();unmount();Stage.pause();view=to;$('toast').hidden=true;let i=routes.indexOf(to);
 if(i>=0){s.path=to;s.current=to;s.start=true;s.inIntro=false}
 s.readerOpen=to==='reader';
 save();renderHeader();root.innerHTML='';document.title='Deutschklinik · A1 · '+(labels[i]||'Photo day');
 ({home,steps,reader:()=>LivReader.mount(1,root,s,save,k=>s.fromFilm?routeToClip(k):go('steps'),window.LivStep?.has(1)?LivStep.artwork:null),cinema:()=>cinema(autoplay),first:showIntro,learn,review,film:()=>watch(autoplay),play,practice,packs,speaking,examples,finish,guide,report}[to])();
 if(!['steps','reader'].includes(to)){LivHelp.from(helpTask);LivTutor.connect(LivHelp.desk(labels[i]||to,{home:()=>go('steps')}))}
 root.focus({preventScroll:true});scrollTo(0,0);callPanel?.refresh()
}
// Where the learner is, for feedback (../feedback.mjs, added by the course page). spot reopens the same place.
window.livPause=()=>{if(typeof video==='object'&&video?.run)toggle();stopVoice();pauseExamples();window.LivStep?.quiet();window.LivReader?.pause();};
window.livSpot=()=>{
 if(view==='steps'&&window.LivStep?.where())return LivStep.where();
 const text=sel=>root.querySelector(sel)?.textContent.replace(/\s+/g,' ').trim()||'';
 const names={home:'Chapter start',first:'Introduction',learn:'Photo game',review:'My answers',film:'Full story',cinema:'Clips',play:'Play along',practice:'Practise',packs:'Practise sets',speaking:'Speaking',examples:'Examples',finish:'Finish',guide:'Guide',report:'Play along results',reader:'Read and listen'};
 const at={learn:[s.mini],play:[s.round],practice:[s.pack,s.index],speaking:[s.say],cinema:[s.part]}[view]||[];
 const item={learn:`Question ${s.mini+1}`,play:`Round ${s.round+1}`,practice:`Set ${s.pack+1} · task ${s.index+1}`,speaking:`Card ${s.say+1}`,cinema:`Clip ${s.part+1}`}[view];
 const film=['film','cinema'].includes(view)&&typeof video==='object'&&video;
 return {section:names[view]||view,item,label:view==='practice'?lesson.exercises[s.pack]?.title:view==='cinema'?CLIPS[s.part]?.title:text('h1, h2'),
  text:text('[lang=de]'),spot:[view,...at].join('.'),time:film?video.t:undefined};
};
// What "How does this work?" needs to know about the open exercise. The solution stays on this page (help.js).
const bank=window.LivBank[1];
function helpTask(){
 const at={chapter:1},gap=(line,answer)=>line.replace('___',answer);
 if(view==='learn'){
  const n=s.mini,q=tiny[n],answer=q.choices[q.correct],solved=mastered(n);
  const verb=q.id==='they'&&q.line==='Sie …',names=n>=12&&n<15,open=q.line.includes('___')||verb;
  const sort=verb?'ending':n===15?'girl':['person','address','who','thing','who'][q.group];
  const task={...at,answers:[answer],solved,question:q.question,choices:q.choices};
  if(open)return {...task,kind:'gap',sort:sort==='who'?'person':sort,how:verb?bank.how.ending:sort==='thing'?bank.how.thing:undefined,line:verb?'Sie kommen.':gap(q.line,answer),sentence:verb?'Sie ___.':q.line};
  return {...task,kind:'who',sort:'who',how:names?bank.how.names:bank.how.who,line:q.line};
 }
 if(view==='play'){
  const n=s.round,q=MOVIE.games[n],task={...at,answers:[q.answer],solved:!!s.game[n]?.ok,question:q.prompt,choices:q.choices.length?q.choices:null};
  if(q.kind==='order')return {...task,kind:'build',how:bank.how.play.order,line:q.answer,choices:q.choices};
  if(!q.sentence.includes('___'))return {...task,kind:'who',sort:'who',how:bank.how.names,line:q.sentence};
  return {...task,kind:'gap',sort:LivHelp.sortOf(1,q.sentence,q.answer),how:bank.how.play[q.kind],line:gap(q.sentence,q.answer),sentence:q.sentence};
 }
 if(view==='practice'){
  const p=lesson.exercises[s.pack],text=p.items[s.index],answers=[],plain=text.replace(/\[\[(.*?)\]\]|\(\((.*?)\)\)/g,(_,a,b)=>{answers.push(a||b.split('|')[0]);return a||b.split('|')[0]});
  const who=bank.sets[p.id]==='who',choices=text.match(/\(\((.*?)\)\)/)?.[1].split('|').sort()||null;
  return {...at,kind:who?'who':p.type==='choice'?'select':'type',sort:bank.sets[p.id],how:bank.how[p.id],answers,line:who?plain.split('→')[0]:plain,
   sentence:text.replace(/\[\[.*?\]\]|\(\(.*?\)\)/g,'___'),choices,solved:!!s.practice[s.pack+'-'+s.index]?.ok};
 }
 if(view==='speaking'){const said=['say','alt'].map(k=>COURSE.audios[k+s.say]);return {...at,kind:'speak',sort:'speak',how:bank.how.speak,answers:said,line:said.join(' '),question:speakCue[s.say]+' '+askCue[s.say]}}
 return {...at,kind:'home'};
}
const told=(ok,chose,first)=>LivTutor.tell(ok?'solved':'mistake',ok?{at:LivTutor.here,first}:{at:LivTutor.here,chose});
// The chapter in small steps comes first. The clips, games and film stay one tap away.
LivStep.has(1);
const SOUNDS=Object.fromEntries(Object.entries(SOUND).map(([id,url])=>[id,{url}]));
LivHelp.setup({chapter:1,esc,icon,lines:SOUNDS,picture:LivStep.picture,quiet:()=>{LivStep.quiet();LivReader.pause();stopVoice()},notice:toast});
let visuals=journey.createVisuals?.();
function steps(){
 s.current='steps';save();
 LivStep.mount({root,visuals,callActive:()=>!!callPanel?.running,state:s,save,chapter:1,lines:SOUNDS,icon,esc,notice:toast,scene(){},more:[['home','Camera','Photo games and clips']],following:next2()})
}
function head(i,title,lead=''){
 return '<div class="between crumbs"><div class="row">'+btn('home',icon('ChevronLeft')+'My journey','link')+icon('ChevronRight')+'<span>Chapter 1</span>'+icon('ChevronRight')+'<span>'+(labels[i]||'Explore')+'</span></div><div class="ticks">'+routes.map((r,j)=>btn(r,'',i===j?'now':s.done.includes(r)?'done':'','title="'+labels[j]+'" aria-label="'+labels[j]+'"')).join('')+'</div></div><div class="pageTitle"><h1>'+title+'</h1>'+(lead?'<p>'+lead+'</p>':'')+'</div>'
}
function photoTiles(){
 const done=s.done;
 let details=['7 mini-games','Photo album',fmt(MOVIE.duration)+' film','10 rounds','8 sets'];
 if(s.tries.length)details[0]=tiny.filter((_,i)=>mastered(i)).length+' / '+tiny.length+' shots';
 if(s.game.length)details[3]=s.game.filter(x=>x?.ok).length+' / 10 rounds';
 if(s.filmAt>1&&!done.includes('film'))details[2]='At '+fmt(s.filmAt);
 if(Object.keys(s.practice).length)details[4]=Object.values(s.practice).filter(x=>x.ok).length+' / 59 tasks';
 return '<div class="tiles">'+routes.map((r,i)=>btn(r,'<span class="tileIcon c'+i+'">'+icon(symbols[i])+'</span><span><strong>'+labels[i]+'</strong><small>'+details[i]+'</small></span><span class="number">'+(done.includes(r)?icon('Check'):i+1)+'</span>','tile '+(r===s.current?'current ':'')+(done.includes(r)?'complete':''))).join('')+'</div>'
}
function home(){
 const cta=s.inIntro?'Continue with Liv':{steps:s.steps?.at&&Object.keys(s.steps.at).length?'Continue step by step':'Start step by step',cinema:!s.part?'Meet Liv':'Back to clip '+s.part,learn:'Back to my question',review:'See my answers',film:'Continue the story',play:'Play round '+(s.round+1),practice:'Continue practising',finish:'My photo album'}[s.current];
 const lead={steps:'Small steps at your own pace: see it, hear it, say it, use it.',cinema:'Watch one little scene at a time. Then try the game that goes with it.',learn:'You’re on question '+(s.mini+1)+' of 16. You can always replay the clue.',review:'Your photos are ready. Try changing who’s talking.',film:'One coin and two photo booths. Will the family get their picture?',play:'Help the family earn ten photo prints.',practice:'Your last answer is waiting.',finish:'You finished Chapter 1!'};
 root.innerHTML='<div class="welcome between"><h1>'+(s.start?'Welcome back':'Hallo')+(s.name?', '+esc(s.name):'')+'! <span class="sunny">✳</span></h1>'+btn('contents','<strong>Chapter 1 <span>of 30</span></strong><progress max="30" value="'+(s.done.length===5?1:0)+'" aria-label="Chapters complete"></progress>','progress')+'</div>'+
 '<section class="hero"><div class="copy"><div class="tag">'+icon('Camera')+' Chapter 1 &nbsp;·&nbsp; Personalpronomen</div><h2>Who’s in<br><em>the photo?</em></h2><p>'+lead[s.current]+'</p>'+next('continuePath',cta)+'<div class="quiet">'+icon('Clock')+(s.start?'Pick up where you left off':'Start with one minute of German')+'</div></div><div class="world">'+scene('home','Mia, Opa and Lena at the photo booth',ib('greet','Volume2','Hear Mia say hello','greet')+'<div id="welcomeCC" hidden>Hallo, ich bin Mia. Machst du mit?</div>')+'</div></section>'+
 '<div class="between stripTitle"><h2>Today’s adventure</h2><span>'+s.done.length+' of 5 steps complete</span></div>'+photoTiles()+LivReader.links(1,0)+'<div class="mapExtras">'+btn('steps',icon('Route')+'Step by step','link')+btn('watchPath',icon('Clapperboard')+'Short clips','link')+btn('introResume',icon('Sun')+(s.introDone?'Revisit first words':'Keep learning with Liv'),'link')+btn('shelf',icon('BookOpen')+'My words','link')+'</div>'+
 '<div class="extras">'+btn('guide',icon('BookOpen')+'Word guide','link')+btn('examples',icon('Quote')+'Examples','link')+btn('speaking',icon('Mic')+'Speaking','link')+'</div>';
 mount('home')
}
function choices(opts,answer,selected,act='pick',more=''){
 return '<div class="choices '+more+'">'+opts.map((value,i)=>{
  let picked=selected!=null,cls=picked&&answer===i?'good':picked&&selected===i?'bad':'';
  return btn(act+':'+i,(cls?icon(cls==='good'?'Check':'X'):'')+'<span>'+esc(value)+'</span>',cls,(picked?'disabled ':'')+'lang="de"')
 }).join('')+'</div>'
}
const repeatCues=['Touch your chest and say ich.','Point at yourself, then at Opa. Say wir.','Turn to a friend. Say Du bist hier.','Wave at both. Say Kommt ihr?','One helper. Say Kommen Sie?','Point at Opa. Say Er kommt.','Say sie kommt. Can you hear the t?','Listen to the ending in kommen.','Wobble like the chair. Say Er wackelt!','Make a camera with your hands. Say Sie ist alt.','Use two fingers to show how small. Say Es ist klein.','Hop with both feet. Say Sie sind neu.','Ask about her. Say Wie heißt sie?','Point at both people. Say Wie heißen sie?','Turn to the helpers. Say Wie heißen Sie?','Say Es lacht. Now switch to Mia’s name.'];
const switches={0:['Let Opa speak','opa','o01','Opa says ich. Now it means Opa.','Let Mia speak'],9:['Try a bag','bag','d33','Die Tasche. Watch the bag fill up.','The camera'],10:['Try a window','window','d34','Das Fenster. See how it shines!','The photo'],4:['Add a helper','formal2','d5','Two helpers. Polite Sie stays the same.','One helper'],14:['Ask one helper','formal','d15','Same words, even for one helper.','Ask both'],15:['Use her name','hername','d17','Same girl. With Mia, say sie.','Use das Mädchen']};
function swap(el){
 const n=s.mini,q=tiny[n],pair=switches[n],alternate=el.dataset.alt!=='1';el.dataset.alt=alternate?'1':'0';
 el.innerHTML=icon('RefreshCcw')+pair[alternate?4:0];
 $('tryLine').textContent=alternate?pair[3]:repeatCues[n];
 let voice=alternate?pair[2]:q.after;
 root.querySelector('.task .sentence').outerHTML=rowAudio(voice,esc(voice==='o01'?'Ich mache das Foto.':COURSE.audios[voice]));
 root.querySelector('.task h2').textContent=alternate?({0:'Who says ich now?',4:'Ask both helpers politely.',9:'Which word replaces die Tasche?',10:'Which word replaces das Fenster?',14:'Now ask just one helper.',15:'The caption says Mia.'}[n]):q.question;
 mount(alternate?pair[1]:q.result);speak(voice,0,true)
}
const wrapped=t=>esc(t).replace('___','<span class="gap">…</span>');
const rowAudio=(audioId,content)=>'<div class="sentence" lang="de"><span>'+content+'</span>'+(audioId?ib('hear:'+audioId,'Volume2','Listen in German'):'')+'</div>';
function learn(){
 const n=s.mini,q=tiny[n],group=q.group,ans=s.tries[n],answered=mastered(n),ok=answered;
 const i=chapterOf(n),part=CLIPS[i],miss=s.redo===n&&!answered;
 const items=tiny.slice(part.from,part.to+1),nth=n-part.from;
 const people=n===0,prop=group===3,photo=group===2&&n!==7;
 let taps=people?q.choices.map((name,i)=>btn('pick:'+i,'','hit hit'+i,'aria-label="Choose '+name+'"')).join(''):'';
 if(photo)taps=q.choices.map((name,i)=>btn('pick:'+i,'','hit cardHit hit'+i,'aria-label="Choose '+name+'"')).join('');
 if(answered||miss)taps='';
 const playId=answered?q.result:n===1?'invite':q.id;
 const word=answered?q.line.replace('___',q.choices[q.correct]).replace('Sie …','Sie kommen.'):q.line;
 let display=word;
 const type=prop?'baskets':photo?'prints':people?'people':'';
 const outcome=answered?'<div class="answerBox yes" role="status"><strong>'+icon('Check')+'Richtig!</strong><p>'+q.why+'</p></div>'+next('advanceTiny',n===tiny.length-1?'See my answers':n===part.to?'Watch clip '+(i+1):'Next question','full'):'';
 const retry=miss?'<div class="answerBox again" role="status">'+rescue(n)+'</div><div class="retryLinks">'+rewatchLabel(n)+btn('photoRetry',icon('RotateCcw')+'Try again','primary full')+'</div>':'';
 root.innerHTML=head(0,part.title)+trailHTML(i)+
 '<div class="split game"><div class="panel scenePanel">'+scene(playId,q.question,taps)+'<div class="inset row"><span class="spark">'+icon(people?'MousePointerClick':'Lightbulb')+'</span><span>'+(answered?'<span class="extraTry"><span id="tryLine">'+repeatCues[n]+'</span>'+(switches[n]?btn('swap',icon('RefreshCcw')+switches[n][0],'link'):'')+'</span>':q.hint)+'</span></div></div>'+
 '<div><section class="panel task"><div class="between"><div class="tag">Clip '+i+' · Question '+(nth+1)+' of '+items.length+'</div>'+(answered?'':LivHelp.how())+'<div class="dots">'+items.map((z,i)=>'<i class="'+(i===nth?'now':mastered(tiny.indexOf(z))?'done':'')+'"></i>').join('')+'</div></div><div class="action">'+q.action+'</div><h2>'+q.question+'</h2>'+
 rowAudio(answered?q.after:q.before,wrapped(display))+(prop&&!answered&&!miss?'<div id="dragPiece" role="button" tabindex="0" draggable="true" aria-label="Drag a word into a tray">'+icon('Image')+['der Stuhl','die Kamera','das Foto','die Schuhe'][n-8]+'</div>':'')+
 (miss?retry:!answered?(prop?'<small>Drag the card to a tray, or tap a word.</small>':people?'<small>Tap a person in the scene or pick a name.</small>':photo?'<small>Tap a photo or choose a name.</small>':'')+choices(q.choices,q.correct,null,'pick',type):outcome)+
 '</section><div class="between foot">'+btn('clip:part-'+i,icon('CirclePlay')+'Watch clip '+i,'link')+(miss?'':rewatchLabel(n))+'</div></div></div>';
 mount(playId);
 if(!answered&&!miss&&q.before)speak(q.before);
 if(prop&&!answered&&!miss){
  const piece=$('dragPiece');dragging(piece);piece.ondragstart=e=>e.dataTransfer.setData('text/plain','prop');piece.onclick=()=>speak(q.before,0,true);
  piece.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')piece.click()};
  root.querySelectorAll('.baskets button').forEach((el,i)=>{el.ondragover=e=>{e.preventDefault();el.classList.add('over')};el.ondragleave=()=>el.classList.remove('over');el.ondrop=e=>{e.preventDefault();if(e.dataTransfer.getData('text/plain')==='prop')pick(i)}})
 }
}
function pick(i){
 const n=s.mini;if(mastered(n)||s.redo===n)return;
 const q=tiny[n],correct=i===q.correct;
 if(s.tries[n]==null)s.tries[n]=i;
 s.redo=correct?null:n;
 if(correct)s.fixed[n]=true;else s.misses[n]=(s.misses[n]||0)+1;
 if(tiny.every((_,j)=>mastered(j)))mark('learn');
 save();stopVoice();learn();told(correct,q.choices[i],!s.misses[n]);
 if(correct)speak(q.after);Stage.react(correct,correct?q.result:null);
 const el=root.querySelector(mobileChoice());
 if(el&&innerWidth<=740)el.scrollIntoView({block:'nearest'})
}
function mobileChoice(){return s.redo===s.mini?'.retryLinks .primary':'.task .primary'}
const roleModes=[['About them','pair','d18','Opa points to Lena and Mia in the photo.'],['Call them','you','d19','Opa turns and speaks to both of them.'],['Join them','us','d20','Opa steps in. Now he’s in the group too!']];
function switchRole(i){
 const [label,id,voice,hint]=roleModes[i];
 mount(id);speak(voice,0,true);
 root.querySelectorAll('.roles button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 $('roleTip').textContent=hint;
 $('roleWords').innerHTML=rowAudio(voice,esc(COURSE.audios[voice]))
}
function review(){
 const all=tiny.every((q,i)=>mastered(i)),count=tiny.filter((q,i)=>s.tries[i]===q.correct).length;
 const missed=tiny.find((q,i)=>s.tries[i]!=null&&s.tries[i]!==q.correct);
 let cards=stops.map((group,g)=>{
 const list=tiny.filter(x=>x.group===g);
 return '<details class="album" '+((missed?missed.group:0)===g?'open':'')+'><summary><span class="sticker c'+g+'">'+icon(symbols[g])+'</span><span>'+group[0]+'<small>'+group[2]+'</small></span>'+icon('ChevronDown')+'</summary>'+
 list.map(q=>{let n=tiny.indexOf(q),sel=s.tries[n],ok=sel===q.correct;return '<div class="result"><div class="row">'+icon(ok?'CircleCheck':'Lightbulb')+'<strong>'+esc(q.line.includes('___')?q.line.replace('___',q.choices[q.correct]):q.line.replace('Sie …','Sie kommen.')+(q.line.includes('?')||[0,5,6].includes(n)?' → '+q.choices[q.correct]:''))+'</strong>'+ib('hear:'+q.after,'Volume2','Hear the example')+'</div>'+(!ok&&sel!=null?'<small>You picked '+esc(q.choices[sel])+'.</small>':'')+'<p>'+q.why+'</p></div>'}).join('')+'</details>'
 }).join('');
 root.innerHTML=head(1,'Your photo album',all?'You got '+count+' of '+tiny.length+' on your first try. Open any game to hear the answers again.':'Try the little games first, or look through the answers here.')+
 '<div class="split albumGrid"><div>'+cards+'</div><div><div class="panel">'+scene('pair','Opa points at a photo of Lena and Mia')+'<div class="pad"><h2>Give Opa a turn</h2><p>Choose what he does. Copy his words.</p><div class="roles">'+roleModes.map((m,i)=>btn('role:'+i,m[0],'','aria-pressed="'+(!i)+'"')).join('')+'</div><div id="roleWords">'+rowAudio('d18','Sie sind da.')+'</div><small id="roleTip" aria-live="polite">'+roleModes[0][3]+'</small><p>'+'Watch how Opa changes his words when he joins the group.</p>'+next('openClip:8','Team challenge · '+shortTime(CLIPS[8].duration),'full')+
 btn('again','Play the photo game again','link full')+'</div></div><div class="extras">'+btn('examples',icon('Quote')+'Examples','link')+btn('speaking',icon('Mic')+'Say it aloud','link')+'</div></div></div>';
 mount('pair');if(all){mark('review');s.album=true;save()}
}
function guide(){
 const chapters=[['1. Person · Who’s talking?','ich · I','wir · we','If I am in the group, it’s wir.'],['2. Person · Who’s listening?','du · you, one friend','ihr · you, several friends','Du plus a friend becomes ihr.'],['Meeting an adult','Sie · one adult','Sie · several adults','Use a big S with Herr or Frau. Kommen Sie? works for one or more people.'],['3. Person · Who is in the photo?','er · he, sie · she, es · it','sie · they','A group you are talking about is sie.'],['Look at the article','der Stuhl → er · die Tasche → sie','das Fenster → es · die Schuhe → sie','Das Baby can be es. Das Mädchen can be es too. Use her name, Mia, and say sie.'],['A clue you can hear','sie kommt · she comes','sie kommen · they come','Sie kommen can also mean polite you. Every sentence starts with a capital, so look at who is listening.']];
 root.innerHTML=head(5,'Your word guide','Personalpronomen are short words you can use in place of names.')+'<div class="split"><div class="guideCards">'+chapters.map((a,i)=>'<div class="panel pad"><h3>'+a[0]+'</h3><p>'+a[1]+'<br>'+a[2]+'</p><small>'+a[3]+'</small>'+btn('demo:'+i,icon('CirclePlay')+'Show me','link')+'</div>').join('')+'</div><div class="panel guideAside">'+scene('join','Mia shows the pronouns')+'<div class="pad"><h2 id="demoText">Ich + du = wir</h2><p>Singular means one. Plural means more than one.</p>'+next('resume','Back to my adventure')+'</div></div></div>';mount('join')
}
function gameRec(){return s.game[s.round]??={answer:'',order:[],miss:0,ok:false,bad:false}}
function play(){
 const n=s.round,q=MOVIE.games[n],r=gameRec(),key=gameKeys[n];
 let stage=gameScenes[n],field='',display=q.sentence;
 if(q.kind==='type'){
  field='<form id="typed"><input type="text" id="answer" value="'+esc(r.answer)+'" lang="de" autocomplete="off" autocapitalize="none" spellcheck="false" aria-label="Your pronoun" placeholder="One German word" '+(r.ok?'disabled':'')+'>'+(r.ok?'':'<button class="primary full">Check answer</button>')+'</form>'
 }else if(q.kind==='choice'){
  field=choices(q.choices,q.choices.indexOf(q.answer),r.ok||r.bad?q.choices.indexOf(r.answer):null,'gameChoice',n===8?'stack':'');
 }else{
  field='<div class="wordbox">'+r.order.map((j,k)=>btn('undo:'+k,esc(q.choices[j]),'',r.ok?'disabled':'')).join('')+'</div><div class="tilesBank">'+q.choices.map((word,j)=>r.order.includes(j)?'':btn('word:'+j,esc(word))).join('')+'</div>'+(r.ok?'':btn('checkGame','Check answer','primary full'))
 }
 let feed=r.ok?'<div class="answerBox yes"><strong>'+icon('Check')+'Foto '+(n+1)+'!</strong><p>'+gameTips[n]+'</p></div>'+next('nextGame',n===9?'See the family photo':'Next round','full'):r.bad?'<div class="answerBox again"><strong>Try this clue</strong><p>'+gameTips[n]+'</p></div>'+(q.kind==='choice'?btn('retryGame',icon('RotateCcw')+'Try again','primary full'):''):'';
 if(r.ok)display=display?display.replace('___',q.answer):q.answer;
 root.innerHTML=head(3,'Get everyone in the photo','Collect a print with every answer. You can try as often as you like.')+
 '<div class="split game"><div class="aside">'+scene(stage,q.prompt)+'<div class="printsBar">'+MOVIE.games.map((_,j)=>'<span class="'+(s.game[j]?.ok?'got':j===n?'now':'')+'">'+(s.game[j]?.ok?icon('Check'):j+1)+'</span>').join('')+'</div><div class="desk">'+help(key,r.miss)+'</div></div><div><section class="panel task"><div class="between"><div class="tag">Play along &nbsp;·&nbsp; '+(n+1)+' of 10</div>'+(r.ok?'':LivHelp.how())+'</div><div class="taskHelp">'+LivHelp.button()+'</div><h2>'+esc(q.prompt)+'</h2>'+(display?rowAudio(r.ok?gameAudio[n]:null,wrapped(display)):'')+field+'<div role="status" id="status">'+feed+'</div></section><div class="phone">'+help(key,r.miss)+'</div><div class="between foot">'+btn(n?'prevGame':'chooseClip:8',icon('ChevronLeft')+'Back','link')+(r.ok?btn('packs','Practise '+icon('ChevronRight'),'link'):btn('nextGame','Skip for now'+icon('ChevronRight'),'link'))+'</div></div></div>';
 mount(stage);
 if($('typed')){$('answer').oninput=e=>{r.answer=e.target.value;save()};$('typed').onsubmit=e=>{e.preventDefault();checkGame()}}
 save()
}
function checkGame(){
 let n=s.round,q=MOVIE.games[n],r=gameRec();if(r.ok)return;
 if(q.kind==='order')r.answer=r.order.map(i=>q.choices[i]).join(' ')+'!';
 if(!r.answer.trim()||q.kind==='order'&&r.order.length<4){$('status').textContent='Give it a try first.';return}
 r.ok=r.answer.trim().normalize('NFC')===q.answer;r.bad=!r.ok;
 if(!r.ok)r.miss++;else if(s.game.filter(x=>x?.ok).length===10)mark('play');
 play();told(r.ok,r.answer,!r.miss);Stage.react(r.ok);speak(r.ok?gameAudio[n]:q.retry);save()
}
function report(){
 const count=s.game.filter(x=>x?.ok&&!x.miss).length;
 const order=s.game.map((x,i)=>[x?.miss||0,i]).sort((a,b)=>b[0]-a[0]);
 root.innerHTML=head(3,'Everyone made it!')+'<div class="split game">'+scene('done','Mia, Lena and Opa celebrate')+'<div><div class="panel pad"><div class="tag">10 of 10 photos</div><h2>Gut gemacht!</h2><p>You got '+count+' on the first try. '+(count<6?'Give the film another watch.':count<10?'Try the short replay below to hear the trickiest part again.':'Ready for a new challenge?')+'</p>'+next('packs','Choose an exercise','full')+btn('againPlay','Play again','link full')+'</div>'+help(count===10?'e18':gameKeys[order[0][1]],count<6?3:1)+'</div></div>';
 root.insertAdjacentHTML('beforeend',LivReader.links(1,8));
 mount('done');speak('d57')
}
function packs(){
 root.innerHTML=head(4,'Pick a challenge','The exercises from Chapter 1. Take them one at a time.')+'<div class="packlist">'+lesson.exercises.map((p,i)=>{
 let count=p.items.filter((_,j)=>s.practice[i+'-'+j]?.ok).length;
 return btn('pack:'+i,'<span class="sticker c'+(i%5)+'">'+(p.items.length===count?icon('Check'):i+1)+'</span><span><strong>'+esc(p.title)+'</strong><small>'+esc(trans[p.title])+'</small><progress max="'+p.items.length+'" value="'+count+'"></progress></span><span class="total">'+count+'/'+p.items.length+'</span>'+icon('ChevronRight'),'pack')
 }).join('')+'</div><div class="extras">'+btn('speaking',icon('Mic')+'Speaking','link')+btn('examples',icon('Quote')+'Examples','link')+'</div>'+LivReader.links(1,8)
}
const practiceRec=()=>s.practice[s.pack+'-'+s.index]??={values:[],miss:0,ok:false,wrong:false};
function promptParts(){
 let gaps=[],p=lesson.exercises[s.pack],str=p.items[s.index],r=practiceRec();
 let body=esc(str).replace(/\[\[(.*?)\]\]|\(\((.*?)\)\)/g,(_,fill,choice)=>{
  let options=choice?choice.split('|'):null,i=gaps.length,correct=options?.[0]||fill,v=r.values[i]||'';gaps.push(correct);
  const tag=' data-field="'+i+'" aria-label="Answer '+(i+1)+'" '+(r.ok?' disabled ':'')+'class="'+(r.ok||r.wrong?(v.trim()===correct?'valid':'invalid'):'')+'"';
  if(options){
   let k=(1+s.index+i+s.pack)%options.length;options=options.slice(k).concat(options.slice(0,k));
   return '<select'+tag+'><option value="">…</option>'+options.map(x=>'<option '+(x===v?'selected':'')+'>'+x+'</option>').join('')+'</select>'
  }
  return '<input type="text" lang="de" spellcheck="false" autocomplete="off" autocapitalize="none" value="'+esc(v)+'"'+tag+'>'
 });
 let first=gaps.find((a,i)=>a!==(r.values[i]||'').trim())||gaps[0],key=({er:'mi07',es:'o03',du:'mi03',ihr:'mi04',wir:'mi02',sie:'e13',ich:'e03'})[first?.toLowerCase()]||'e14';
 if(s.pack===3)key=first==='Er'||first==='er'?'e10':first==='Es'?'o03':'l04';
 else if(first==='Sie'&&/Herr|Frau|Kellner|Ärztin|Kassiererin|Entschuldigung/.test(str))key='mi06';
 if(s.pack>=6)key='e14';
 if(first==='Sie'&&s.pack===0&&s.index===5)key='mi08';
 if(s.pack===3&&/\bsind\b/.test(str))key='mi09';
 return {body,gaps,key}
}
const connections={
 e03:['mia','d26','The speaker means just herself.'],mi02:['join','d1','The speaker is part of the group.'],mi03:['du','d44','She calls one friend.'],mi04:['ihr','d45','She calls two people she knows.'],mi06:['formal','d4','She asks an adult politely.'],mi07:['he','d6','She talks about Opa.'],mi08:['she','d7','She talks about Lena.'],e13:['they','d8','Listen for the ending. How many people are there?'],e14:['formal2','d15','Is she talking to them or about them?'],e10:['chair','d9','Look for der.'],l04:['camera','d10','Look for die.'],o03:['photo','d11','Look for das.'],mi09:['shoes','d12','Several things go with a plural verb.']
};
function showClue(key){
 const [id,v,tip]=connections[key];
 $('clue').innerHTML='<div class="panel">'+scene(id,tip)+'<div class="pad"><strong>'+tip+'</strong>'+rowAudio(v,esc(COURSE.audios[v]))+btn('backToAnswer','Back to my answer','link')+'</div></div>';
 mount(id);speak(v,0,true);$('clue').scrollIntoView({block:'center'})
}
function practice(){
 if(prepBefore('practice',s.pack,s.index))return;
 const p=lesson.exercises[s.pack],r=practiceRec(),{body,gaps,key}=promptParts();
 const example=p.items[s.index].replace(/\[\[(.*?)\]\]|\(\((.*?)\)\)/g,(_,a,b)=>a||b.split('|')[0]);
 root.innerHTML=head(4,'Practise · '+esc(p.title))+'<div class="exerciseWrap"><section class="panel task"><div class="between"><div class="tag">Set '+(s.pack+1)+' · '+(s.index+1)+' of '+p.items.length+'</div>'+btn('againWords',icon('BookOpen')+'These words','link')+btn('packs',icon('ListChecks')+'All exercises','link')+'</div><h2>'+esc(trans[p.title])+'</h2><p>'+esc(trans[p.instr]||p.instr)+'</p>'+'<div class="taskHelp">'+(r.ok?'':LivHelp.how())+LivHelp.button()+'</div><form id="exercise"><div class="exercise" lang="de">'+body+'</div>'+
 (r.ok?'<div class="answerBox yes"><strong>Richtig!</strong><p>'+esc(example)+'</p></div>'+next('advancePractice',s.index===p.items.length-1?'Finish this set':'Next question','full'):(r.wrong?'<div class="answerBox again" role="status"><strong>Check the orange gaps.</strong><p>Look at who’s speaking and check the capital letters.</p><details><summary>Show answer</summary>'+esc(example)+'</details></div>':'')+'<button class="primary full">Check answer</button>')+'</form></section><div id="clue">'+(r.ok?'':btn('clue:'+key,icon('Sparkles')+'Show me a moving example','link full'))+'</div>'+help(key,r.miss)+'<div class="between foot">'+btn(s.index?'prevPractice':'packs',icon('ChevronLeft')+'Previous','link')+(r.ok?btn('home','Save & exit','link'):btn('advancePractice','Skip for now'+icon('ChevronRight'),'link'))+'</div></div>';
 root.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>{r.values[+el.dataset.field]=el.value;el.className='';save()});
 $('exercise').onsubmit=e=>{e.preventDefault();if(r.ok)return;
 const given=gaps.map((_,i)=>(r.values[i]||'').trim());
 if(!given.some(Boolean)){toast('Answer first, or tap “Skip for now”.');return}
 if(!r.first)r.first=given;
 r.ok=gaps.every((a,i)=>a===(r.values[i]||'').trim());r.wrong=!r.ok;if(r.wrong)r.miss++;
 // Send the first attempt at each prompt once per set. A retry is for learning.
 if(r.ok && !s.reported?.[p.id]){
  const attempts=p.items.map((_,i)=>s.practice[s.pack+'-'+i]);
  if(attempts.every(a=>a?.ok && a.first) && journey.submit(p.id,attempts.map(a=>a.first))){
   (s.reported??={})[p.id]=true;
  }
 }
 if(Object.values(s.practice).filter(x=>x.ok).length===lesson.exercises.reduce((a,q)=>a+q.items.length,0))mark('practice');
 stopVoice();practice();told(r.ok,given.join(' · '),!r.miss);save()};save()
}
// Keep the chapter's own paths. Move the shoulder and hand as a single joint.
function bookScene(id){
 if(id!=='book'){
  $('art').innerHTML=scene(id,'Watch the words in the example come to life');
  mount(id);
  return
 }
 const el=$('art');el.append($('original').content.cloneNode(true));
 const svg=el.querySelector('svg'),layers=Array.from(svg.children);
 if(view==='examples')layers[18].querySelector('text').childNodes[1].textContent=' bin Kato. Und ';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const part=(obj,index,origin,poses,duration,delay=0)=>{
  if(reduced)return;
  const group=document.createElementNS(svg.namespaceURI,'g');
  let path=Array.from(obj.children);obj.insertBefore(group,path[index[0]]);
  index.forEach(i=>group.append(path[i]));
  group.style.transformOrigin=origin;
  group.animate(poses,{duration,delay,iterations:Infinity,easing:'ease-in-out'})
 };
 part(layers[13],[7,8],'21px -122px',[{rotate:'0deg'},{rotate:'17deg',offset:.18},{rotate:'0deg',offset:.4},{rotate:'0deg'}],5100);
 part(layers[14],[5,6],'-21px -122px',[0,0,0,0,12,-10,14,-10,0,0].map(a=>({rotate:a+'deg'})),5100);
 for(let i of [13,14]){
  let face=layers[i],mouth=Array.from(face.children).at(-2);
  mouth.style.transformBox='fill-box';mouth.style.transformOrigin='center';
  if(!reduced)mouth.animate([1,1.8,.8,1.6,1,1,1,1,1,1,1,1].map(a=>({scale:'1 '+a})),{duration:5100,delay:i===13?0:2430,iterations:Infinity})
 }
 if(!reduced){
  for(let i of [18,19]){
   layers[i].style.transformBox='fill-box';layers[i].style.transformOrigin='center bottom';
   layers[i].animate([{opacity:.26,scale:'.9'},{opacity:1,scale:'1.04',offset:.08},{opacity:1,scale:'1',offset:.42},{opacity:.26,scale:'.9',offset:.54},{opacity:.26,scale:'.9'}],{duration:5100,iterations:Infinity,delay:i===18?0:-2550})
  }
  layers[4].animate([{translate:'-26px'},{translate:'40px'}],{duration:11200,direction:'alternate',iterations:Infinity})
 }
 const verbs=['d37','d38','d39'];
 el.insertAdjacentHTML('beforeend','<div class="inset row"><span>Tap a word</span>'+verbs.map((v,i)=>btn('picture:'+i,COURSE.audios[v],'link')).join('')+'</div>');
 verbs.forEach((voice,i)=>{let sticker=layers[15+i];sticker.style.cursor='pointer';sticker.onclick=()=>picture(i)})
}
function picture(i){
 const svg=$('art').querySelector('svg'),person=svg.children[10+i];speak('d'+(37+i),0,true);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)person.animate([0,-5,-18,-4,0].map(a=>({translate:'0 '+a+'px'})),{duration:650,easing:'ease-in-out'});
}
function dragging(piece){
 let origin,copy,over;
 const clear=()=>{copy?.remove();over?.classList.remove('over');copy=over=origin=null};
 piece.onpointerdown=e=>{
  if(e.pointerType==='mouse')return;
  origin={x:e.clientX,y:e.clientY};piece.setPointerCapture(e.pointerId);
 };
 piece.onpointermove=e=>{
  if(!origin||Math.hypot(e.clientX-origin.x,e.clientY-origin.y)<7&&!copy)return;
  if(!copy){copy=piece.cloneNode(true);copy.removeAttribute('id');copy.className='dragShadow';document.body.append(copy)}
  copy.style.left=e.clientX+'px';copy.style.top=e.clientY+'px';
  over?.classList.remove('over');over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.baskets button');over?.classList.add('over')
 };
 piece.onpointercancel=clear;
 piece.onpointerup=e=>{let hit=over;clear();if(hit){e.preventDefault();hit.click()}};
}

function examples(){
 if(prepBefore('examples','examples',s.card))return;
 const i=s.card;
 root.innerHTML=head(5,'See it in a sentence','Listen to the examples from Chapter 1, then try saying each one.')+'<div class="split game"><div class="panel bookArt" id="art"></div><div class="panel task"><div class="tag">Example '+(i+1)+' of 8</div>'+rowAudio('ex'+i,esc(lesson.examples[i]).replace(/\{e:([^}]+)\}/g,'<b>$1</b>'))+'<p>'+exampleEN[i]+'</p><div class="between foot">'+btn('exback',icon('ArrowLeft')+'Back','link')+btn('againWords','Words','link')+next(i===7?'resume':'exnext',i===7?'My journey':'Next')+'</div></div></div>';
 bookScene(['book','sheBook','taxi','bookWe','children','example-formal','phone','bananas'][i]);speak('ex'+i)
}
function speaking(){
 if(prepBefore('speaking','speaking',s.say))return;
 const i=s.say;
 root.innerHTML=head(5,'Your turn to speak','Say it in German first, then check and listen. Nothing is recorded.')+
 '<div class="split game"><div class="panel bookArt" id="art"></div><div class="panel task"><div class="between"><div class="tag">Speak · '+(i+1)+' of 8</div>'+LivHelp.how()+'</div>'+['say','alt'].map((k,j)=>'<h3>'+esc((j?askCue:speakCue)[i])+'</h3><details><summary>Show me</summary>'+rowAudio(k+i,esc(COURSE.audios[k+i]))+'</details>').join('')+'<div class="between foot">'+btn('sayback',icon('ArrowLeft')+'Back','link')+btn('againWords','Words','link')+next(i===7?'resume':'saynext',i===7?'My journey':'Next')+'</div></div></div>';
 bookScene(['sheBook','heBook','theyBook','baby','mia','bookWe','lamp','example-formal2'][i])
}
function finish(){
 root.innerHTML=head(4,'Chapter 1 complete!')+'<div class="split game">'+scene('done','Family portrait')+'<div class="panel pad"><h2>Geschafft'+(s.name?', '+esc(s.name):'')+'!</h2><p>All 59 tasks are done. Tell someone one thing you learned.</p>'+next('speaking','Practise speaking')+btn('contents','Open course content','link full')+'</div></div>'+LivReader.links(1,8);mount('done')
}
function pauseMenu(){LivReader.pause();pauseIntro();if(video?.run)toggle();else stopVoice();Stage.pause();save()}
function profile(){
 pauseMenu();settings.innerHTML='<div class="between"><h2>My settings</h2>'+closeButton+'</div><p>This device remembers your place. Your name here only changes Liv’s greeting.</p><p class="voiceNote">Liv · '+tone('w0')+'<br>Film · '+(TIMES.e01.cloud?'Google Chirp 3 HD':availableVoice('en-us')&&availableVoice('de')?'Google browser voices':'Offline preview')+'</p><form id="setName"><label>First name<input id="name" type="text" maxlength="18" value="'+esc(s.name)+'" required></label><div class="between foot">'+btn('reset','Restart chapter','link')+'<button class="primary">Save</button></div></form>';
 settings.showModal();$('setName').onsubmit=e=>{e.preventDefault();s.name=Garden.firstName($('name').value)||'';s.customName=true;save();settings.close();renderHeader();if(['home','finish','first','cinema','steps'].includes(view))go(view)}
}
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-act]');if(!el||el.disabled)return;
 const [key,arg]=el.dataset.act.split(':'),i=+arg;
 if(['home','steps','learn','review','play','film','practice','packs','guide','examples','speaking','finish'].includes(key)){go(key);return}
 switch(key){
 case 'study': LivReader.select(1,s,arg);s.fromFilm=['cinema','learn'].includes(s.current);s.start=true;go('reader');break;
 case 'contents':pauseMenu();journey.content();break;
 case 'level':pauseMenu();journey.level();break;
 case 'following':pauseMenu();journey.openChapter(next2().number);break;
 case 'profile':profile();break;
 case 'resume':continuePath();break;
 case 'reset':if(!el.dataset.sure){el.dataset.sure=true;el.textContent='Confirm restart';return}visuals?.dispose();visuals=journey.createVisuals?.();s={...blank(),name:s.name};go('cinema');break;
 case 'close':el.closest('dialog')===dialog?returnFromFilm():el.closest('dialog').close();break;
 case 'greet':speak('d56',0,true);$('welcomeCC').hidden=false;Stage.react(true);break;
 case 'hear':speak(arg,0,true);el.classList.add('speaking');break;
 case 'clue':showClue(arg);break;
 case 'backToAnswer':root.querySelector('[data-field]')?.focus();$('exercise').scrollIntoView({block:'center'});break;
 case 'picture':picture(i);break;
 case 'swap':swap(el);break;
 case 'role':switchRole(i);break;
 case 'pick':pick(i);break;
 case 'prevTiny':showStep(s.mini-1);break;
 case 'advanceTiny':handOff(s.mini);break;
 case 'again':s.tries=[];s.fixed=[];s.misses=[];s.redo=null;s.mini=0;s.done=s.done.filter(x=>!['learn','review'].includes(x));routeToClip(1);break;
 case 'watchNow':go('film',true);break;
 case 'demo':{let k=['join','ihr','formal2','they','chair','she'][i],voice=['d46','d45','d5','d8','d9','d7'][i];mount(k);$('demoText').textContent=COURSE.audios[voice];speak(voice,0,true);if(innerWidth<900)$('stage').scrollIntoView({block:'center'});break}
 case 'bookFilm':replay('all');break;
 case 'clip':replay(arg);break;
 case 'return':returnFromFilm();break;
 case 'toggle':toggle();break;
 case 'jump':seek(MOVIE.sections[i].start);if(innerWidth<900)$('player').scrollIntoView({block:'center'});break;
 case 'back':seek(video.t-10,video.run);break;
 case 'captions':s.cc=!s.cc;save();paintFilm(true);break;
 case 'sound':s.mute=!s.mute;audio.muted=s.mute;save();seek(video.t,video.run);break;
 case 'expand':if(document.fullscreenElement)document.exitFullscreen();else $('player').requestFullscreen?.().catch(()=>toast('Full screen is unavailable.'));break;
 case 'retryGame':Object.assign(gameRec(),{answer:'',bad:false});stopVoice();play();break;
 case 'gameChoice':gameRec().answer=MOVIE.games[s.round].choices[i];checkGame();break;
 case 'nextGame':if(s.round===9)go('report');else{s.round++;go('play')}break;
 case 'prevGame':s.round--;go('play');break;
 case 'againPlay':s.game=[];s.round=0;s.done=s.done.filter(x=>x!=='play');go('play');break;
 case 'word':case 'undo':{let r=gameRec();if(key==='word')r.order.push(i);else r.order.splice(i,1);r.bad=false;play();break}
 case 'checkGame':checkGame();break;
 case 'pack':s.pack=i;s.index=Math.max(0,lesson.exercises[i].items.findIndex((x,j)=>!s.practice[i+'-'+j]?.ok));go('practice');break;
 case 'advancePractice':if(s.index<lesson.exercises[s.pack].items.length-1){s.index++;go('practice')}else go(s.done.length===5?'finish':'packs');break;
 case 'prevPractice':s.index--;go('practice');break;
 case 'saynext':s.say++;go('speaking');break;
 case 'sayback':if(s.say){s.say--;go('speaking')}else go('home');break;
 case 'exnext':s.card++;go('examples');break;
 case 'exback':if(s.card){s.card--;go('examples')}else go('home');break
 }
});
for(let d of [dialog,settings,book]){
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d===dialog?returnFromFilm():d.close()}});
 if(d!==dialog)d.onclose=()=>{if(!dialog.open&&d===book&&talk?.id?.startsWith('w'))stopVoice();if(!dialog.open){Stage.resume();if(view==='first'&&!settings.open&&!book.open)restartIntro(false)}};
 else d.oncancel=e=>{e.preventDefault();returnFromFilm()}
}
document.addEventListener('keydown',e=>{
 if(!video||book.open||settings.open||e.target.matches('button,input,select,textarea,summary'))return;
 if(e.code==='Space'){e.preventDefault();toggle()}if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();seek(video.t+(e.code==='ArrowRight'?5:-5),video.run)}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(video?.run)toggle();stopVoice()}});
window.addEventListener('pagehide',save);
const next2=()=>journey.following??journey.chapters?.find(c=>c.number===2);
let callPanel=null;
if(journey.practice) LivReader.select(1,s,journey.practice);
go(journey.practice||s.readerOpen?'reader':s.inIntro?'first':[...routes,'cinema','steps','packs','speaking','examples'].includes(s.current)?s.current:'home');
window.livReady();

// Liv's live voice (live-call.mjs). The lesson and all course checks are independent of it.
const callDesk={
  root,notice:toast,title:'Chapter 1 · Personal pronouns',garden:async()=>Garden,
  pause(){pauseExamples();stopSequence();pauseMenu()},
  rig:()=>view==='first'&&$('field')&&live?live:null,gesture:()=>latest?.gesture||'nod',mode:()=>latest?.mode||'',
  film:()=>callScenes?.buildLesson(CLIPS,shots,frames,COURSE.lesson.examples),
  boards:()=>({chapter:1,steps:window.LivSteps?.[1],...callFilm}),
  // the pages that tutor.js knows nothing about
  example(){
    if(['steps','reader','learn','play','practice','speaking','home'].includes(view))return '';
    if(view==='first'){
      const i=s.intro;
      if(i===0)return 'Hallo!';
      if(i===5)return 'Du bist …';
      const item=i<8?(i===3&&s.tired?PATH.feel:PATH.welcome[i]):null;
      return item?item[0].replace('@','…'):currentIntro().de;
    }
    if((view==='film'||view==='cinema')&&video&&callScenes)return callScenes.filmContext(video,CLIPS,shots,frames);
    if(view==='examples'||view==='review')return root.querySelector('#roleWords,.sentence[lang=de],.sentence')?.textContent.trim()||callDesk.title;
    return [CLIPS[s.part]?.title,CLIPS[s.part]?.line].filter(Boolean).join(' · ')||callDesk.title;
  }
};
let callScenes=null,callFilm=null;
LivTutor.voice({voice:async()=>{const config=await journey.voice?.();if(config)[callScenes,callFilm]=await Promise.all([import('./live-scenes.mjs?v=4'),Promise.race([Promise.resolve(journey.boards?.()).catch(()=>null),new Promise(r=>setTimeout(r,5000,null))])]);return config}},callDesk).then(panel=>{callPanel=panel});
