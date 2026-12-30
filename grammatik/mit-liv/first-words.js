// The first visit begins with a conversation. No choices in the welcome are scored.
let live=null,loadRig=null,gardenCanvas=null,voiceFrame=0,clipFrame=0,pose=null,scenePlay=0,trouble=false,actionTimer=null;
let hearStart=0,latest=null,cardPreview=null,shelfKey='hello',shelfIndex=0,animatedCue=null;
let autoTimer=0,autoPlaying=false;
function pauseExamples(){
 clearTimeout(autoTimer);autoPlaying=false;
 const b=$('autoExamples');if(b)b.innerHTML=icon('CirclePlay')+'Play this part'
}
function nextExample(){
 if(!autoPlaying||view!=='first'||s.intro<18)return;
 if(book.open||settings.open)return pauseExamples();
 if(talk&&!s.mute){autoTimer=setTimeout(nextExample,180);return}
 if(s.lessonStep+1>=PATH.topics[s.intro-18][3].length)return pauseExamples();
 nextIntro()
}
function playExamples(){
 clearTimeout(autoTimer);
 if(!$('autoExamples'))return;
 autoPlaying=true;$('autoExamples').innerHTML=icon('Pause')+'Pause';
 const seconds=TIMES[voiceKey.get(latest.de)]?.dur||2;
 autoTimer=setTimeout(nextExample,Math.max(3800,seconds*1000+1500))
}
const sectors=[['Meet Liv','Hand',0],['In the garden','Cat',8],['Photo words','Images',18],['Short clips','Camera',24]];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const introLabels=['Welcome','A sunny morning','How you feel','Your reply','My turn','Your turn','Meet Edwin','Pass the turn'];
const gardenHelp=[
 'Tap the ball to bounce it.','Minka is a cat. Tap her to say hello.','Watch Liv kick. Tap Minka to pass it back.','Minka is asleep. Tap her to wake her up.',
 'Mit means with. Liv is playing with Minka.','Say mit dem Ball as one little piece.','Liv talks about herself. Listen to spiele.','Liv speaks to Minka. Now it’s spielst.','Both are playing. Hear the ending in spielen.'
];
const photoActions=[
 ['Give Opa a turn','Bring Mia in','Invite a friend'],
 ['Call two people','Meet Herr Berger','Add a helper','Look at the photos'],
 ['Switch to Lena','Put them together','Meet the props'],
 ['Try the camera','Print a photo','Bring out the shoes','Fill the bag','Make the window shine','Listen for clues'],
 ['Ask about both','Ask them directly','Meet the girl','Use her name','Enter the photo booth'],
 ['Call Lena and Mia','Join the group','See the little chair','Collect the words','Go to the clips']
];
const introGroup=n=>n<8?0:n<18?1:2;
function currentIntro(){
 const i=s.intro;
 if(i<8){
  const item=i===3&&s.tired?PATH.feel:PATH.welcome[i];
  const name=Garden.firstName(s.name);
  const fill=v=>name?v.replace('@',name):v.replace(', @','').replace(' @',' da');
  const [de,en,cta,mode,gesture,gloss]=item;
  return {de:fill(de),en:i===5&&!name?'You’re here!':fill(en),mode,gesture,gloss,cta:i===4?name?'Ich bin '+name+'.':'Ich bin da!':cta,
    guide:['I’m Liv. Let’s say our first words in German together.','The sun is up! Say it back to Liv.','Both replies are good. Pick one to hear it.','Try saying it with Liv.','Liv points to herself. Now say your name.','Liv is speaking to you. Du means you.','Edwin just moved to Munich from Uganda. When he says ich, he means himself.','Now Liv talks to Edwin. He hears du.'][i],name:i===6?'Edwin':'Liv'}
 }
 if(i<18){
  const [de,en,cta,mode,gesture,gloss]=PATH.garden[Math.min(8,i-8)];
  return {de,en,mode,gesture,gloss,cta,guide:gardenHelp[i-8]||'Tap the glowing pieces to say it together.',name:'Liv'}
 }
 const g=i-18,q=PATH.topics[g][3][s.lessonStep];
 return {de:q[0],en:q[1],mode:q[2],guide:q[3],gloss:q[4],cta:photoActions[g][s.lessonStep]}
}
const ribbon=(active)=>'<div class="pathRibbon">'+sectors.map(([t,k,n],j)=>btn('introJump:'+n,'<span>'+icon(j<active?'Check':k)+'</span><b>'+t+'</b>',(j===active?'passing':j<active?'past':''),'aria-label="'+t+'"')).join('')+'</div>';
function clearIntro(){
 pauseIntro();clearTimeout(actionTimer);scenePlay++;latest=null;

}
function pauseIntro(){
 clearTimeout(actionTimer);
 cancelAnimationFrame(voiceFrame);cancelAnimationFrame(clipFrame);pose=null;live?.stop()
}
function turnIntro(n,index=0){
 if(n>23){s.introDone=true;s.inIntro=false;s.start=true;s.current='learn';s.intro=23;save();routeToClip(s.part||1);return}
 s.intro=Math.max(0,n);s.lessonStep=index;s.parts=0;s.inIntro=true;save();go('first')
}
function nextIntro(){
 const g=s.intro-18;
 if(g>=0&&s.lessonStep+1<PATH.topics[g][3].length)turnIntro(s.intro,s.lessonStep+1);
 else turnIntro(s.intro+1)
}
function backIntro(){
 if(s.intro===0){go('home');return}
 if(s.intro>=18&&s.lessonStep)turnIntro(s.intro,s.lessonStep-1);
 else turnIntro(s.intro-1,s.intro>18?PATH.topics[s.intro-19][3].length-1:0)
}
function phraseButtons(gloss,part=false){
 if(!gloss)return '';
 return '<div class="tokens '+(part?'compact':'')+'">'+gloss.split('|').map(x=>{
  const [de,en]=x.split('~');return btn('listen:'+voiceKey.get(de),'<span><b lang="de">'+esc(de)+'</b><small>'+esc(en)+'</small></span>'+icon('Volume2'),'bit','aria-label="'+esc('Hear '+de+' · '+en)+'"')
 }).join('')+'</div>'
}
function reciteWords(text){
 return text.split(' ').map((x,i)=>'<span class="syllable ink'+i%4+'">'+esc(x)+'</span>').join(' ')
}
// Use the measured onset of each word. Keep Liv quiet through the pauses in real speech.
function mouthFor(word,t,start,end,timing){
 if(t<start||t>=end)return null;
 const shape=Garden.mouthAt(word,(t-start)/Math.max(.09,end-start));
 if(timing?.source!=='liv'||!timing.mouth)return shape;
 const level=Number(timing.mouth[Math.floor(t/.04)]||0);
 if(!level)return null;
 if(shape)return {...shape,value:shape.value*(.56+.44*level/9)};
 return level>=5?{key:'aa',value:.2*level/9}:null
}
function voicePose(text,token){
 const words=text.split(/\s+/),meta=token.meta,t=token.elapsed();
 const starts=meta.words||[0],i=starts.findLastIndex(x=>x<=t);
 return i<0||!words[i]?null:mouthFor(words[i],t,starts[i],starts[i+1]??meta.release??meta.dur,meta)
}
function readAlong(line,read=true){
 const stamp=performance.now();cancelAnimationFrame(voiceFrame);pose=null;root.querySelectorAll('.lit').forEach(x=>x.classList.remove('lit'));
 if(read)sayGerman(line.de);
 const nodes=[...root.querySelectorAll('.syllable')],token=read?talk:null;
 const timing=TIMES[voiceKey.get(line.de)];
 const natural=timing?.words?.length===nodes.length;
 const length=natural?timing.dur:Math.max(1.4,nodes.length*.37);
 const starts=natural?timing.words:nodes.map((x,i)=>length*i/nodes.length);
 let prev=-1;
 const tick=now=>{
  if(view!=='first'||!nodes.length||!nodes[0]?.isConnected)return;
  let t=token&&token===talk&&natural&&!s.mute?token.elapsed():(now-stamp)/1000;
  if(t>=length||now-stamp>length*1900+1200||token&&talk!==token&&now-stamp>length*880){
   nodes.forEach(n=>n.classList.remove('lit'));pose=null;live?.wake(270);return
  }
  let j=Math.max(0,starts.findLastIndex(v=>v<=t));
  if(j!==prev){nodes[prev]?.classList.remove('lit');nodes[j]?.classList.add('lit');prev=j}
  pose=mouthFor(nodes[j].textContent,t,starts[j],starts[j+1]??timing?.release??length,timing);
  live?.wake(260);voiceFrame=requestAnimationFrame(tick)
 };
 voiceFrame=requestAnimationFrame(tick)
}
function motionStrip(line){
 const target=$('strip');if(!target)return;const img=new Image(),stamp=performance.now();cancelAnimationFrame(clipFrame);
 const key=line.mode||line.gesture;
 const frame=now=>{
  if(!target.isConnected||live||!img.naturalWidth)return;
  const elapsed=(now-stamp)/1000;
  const f=reduced()?8:Math.min(19,Math.floor((elapsed%4.5)*9.8));
  const ctx=target.getContext('2d');ctx.clearRect(0,0,474,345);ctx.drawImage(img,f%5*474,Math.floor(f/5)*345,474,345,0,0,474,345);
  if(!reduced())clipFrame=requestAnimationFrame(frame)
 };
 img.onload=()=>{if(target.isConnected&&!live)frame(performance.now())};img.src=MOVES[key]||MOVES.wave
}
function animateGarden(line){
 const holder=$('field');if(!holder)return;
 if(!gardenCanvas){gardenCanvas=document.createElement('canvas');gardenCanvas.className='gardenActor';gardenCanvas.setAttribute('aria-hidden','true')}
 const holder2=$('renderBox');holder2.append(gardenCanvas);
 const ready=()=>{if(!live||!holder.isConnected)return;
   live.act(line.gesture,()=>pose,line.mode||'',false);
   holder2.classList.add('litRig')
 };
 if(live){ready();return}
 motionStrip(line);if(trouble)return;
 const fail=()=>{trouble=true;live=null;gardenCanvas?.parentNode?.classList.remove('litRig');if(latest)motionStrip(latest)};
 if(!loadRig){
   loadRig=Garden.init(gardenCanvas,fail).then(a=>{if(!trouble)live=a}).catch(fail)
 }
 loadRig.then(()=>{if(!live||!holder.isConnected)return;ready();if(!talk||s.mute)readAlong(line,false)})
}
function restartIntro(read=true){
 if(view!=='first'||!latest||book.open||settings.open)return;
 const line=latest;
 if(!read&&$('replies')?.querySelector('button:disabled.primary'))$('replies').innerHTML=btn('introNext',esc(line.cta)+icon('ArrowRight'),'primary gardenBtn');
 if(read)stopVoice();
 if($('stage')){if($('actingWord'))$('actingWord').hidden=true;mount(line.mode);if(s.intro===19)Stage.react(false)}
 else animateGarden(line);
 readAlong(line,read);
 if($('field')&&s.intro===1){const el=$('field');el.classList.remove('rise');void el.offsetWidth;el.classList.add('rise')}
}
function soundLabel(){
 return icon(s.mute?'VolumeX':'Volume2')+'<span>Sound '+(s.mute?'off':'on')+'</span>'
}
function refreshSound(){
 const el=root.querySelector('[data-act="introSound"]');if(el){el.innerHTML=soundLabel();el.setAttribute('aria-pressed',String(!s.mute))}
}
function builder(){
 const terms=['Wir','spielen','mit dem Ball'],step=s.parts||0;
 return '<div class="joinWords" aria-live="polite">'+terms.map((k,j)=>btn('joinWord:'+j,(j<step?icon('Check'):'')+k,j===step?'joinNow':j<step?'joined':'','lang="de" '+(j>step?'disabled':''))).join('')+'</div>'+(step<3?'<p class="builderCue">Tap <strong>'+terms[step]+'</strong> to add it.</p>':next('introNext','Meet Mia at the fair','gardenBtn'))
}
function showIntro(){
 s.inIntro=true;save();
 const i=s.intro,g=introGroup(i),j=s.lessonStep,photo=g===2,story=g===0,first=i===0;latest=currentIntro();
 const line=latest,isEd=i===6||i===7;
 const series=photo?PATH.topics[i-18]:null;
 const heading=photo?series[0]:story?'First words with Liv':'Playing with Minka';
 const pos=story?i:photo?j:i-8,total=story?8:photo?series[3].length:10;
 const details=first?btn('nameEdit',icon('PencilLine')+'Change name','link smallEdit'):i===2?'':i===17?'':i===1||i===3||i===4||i===5?phraseButtons(line.gloss,true):phraseButtons(line.gloss,!photo);
 let cta=btn('introNext',(first?icon('Hand'):i===1?icon('Sun'):i===4?icon('Mic'):'')+esc(line.cta)+icon('ArrowRight'),'primary gardenBtn');
 if(i===2)cta='<div class="feelings">'+[['Mir geht’s gut.','I’m good','Smile'],['Ich bin müde.','I’m tired','Moon']].map(([a,b,c],j)=>btn('feel:'+j,icon(c)+'<span><b>'+a+'</b><small>'+b+'</small></span>','feel')).join('')+'</div>';
 if(i===17)cta=builder();
 const bar=Array.from({length:total},(_,k)=>btn('wordBeat:'+k,'',k===pos?'on':k<pos?'completed':'','aria-label="Scene '+(k+1)+' of '+total+'"')).join('');
 const art=photo||isEd?scene(line.mode,line.en,btn('actIt','','sceneTouch','aria-label="Act out the phrase again"')+'<div id="actingWord" hidden></div>'):'<div class="gardenArt '+(i===1?'rise':'')+'" id="field"><div class="sunnyDisc"></div>'+Garden.hills+'<div id="renderBox"><canvas id="strip" width="474" height="345" aria-hidden="true"></canvas></div>'+
 (i===11?'<div class="sleeping">z <b>z</b> <strong>Z</strong></div>':'')+
 '<button class="poke '+(line.mode?'propTouch':'')+'" type="button" data-act="touchGarden" aria-label="'+esc(i===8?'Bounce the ball':i===9?'Pet Minka':i===10?'Pass the ball back':i===11?'Wake Minka':'Play the movement again')+'"></button>'+
 '<div class="nameFlag">'+icon(line.mode==='sleep'?'Cat':'MessageCircle')+(line.mode==='sleep'?'Minka':line.name)+'</div></div>';
 root.innerHTML='<div class="introPage"><div class="introNav between"><span class="row">'+btn('home',icon('ChevronLeft')+'My journey','link')+icon('ChevronRight')+'<span>Chapter 1</span></span><div class="row">'+btn('shelf',icon('BookOpen')+'My words','link')+btn('introSound',soundLabel(),'soundToggle','aria-pressed="'+!s.mute+'"')+'</div></div>'+
 '<div class="between introTitle"><h1>'+heading+'</h1><div class="beatNo"><div class="beatBar">'+bar+'</div><span>'+(pos+1)+' / '+total+'</span></div></div>'+
 '<div class="introCard '+(photo||isEd?'fair':'')+' '+(first?'firstHello':'')+'"><div class="demoStage">'+art+btn('introAgain',icon('RotateCcw')+'Again','againTag')+'</div>'+
 '<div class="introCopy"><div class="tag">'+icon(photo?'Camera':story?'Sun':'Cat')+(photo?'Photo words · '+(i-17)+' of 6':story?introLabels[i]:'In the garden')+'</div>'+
 '<div class="modelLine '+(line.de.length>26?'long':line.de.length>15?'medium':'')+'" aria-live="polite" lang="de">'+reciteWords(line.de)+'</div>'+
 '<div class="meaning">'+esc(line.en)+'</div><p class="sayHint" id="sayHint">'+esc(line.guide)+'</p>'+
 (first?'<div class="nameLine">'+details+'</div>':details)+'<div class="responses" id="replies">'+cta+'</div></div></div>'+
 '<div class="between underDemo">'+(first?btn('introJump:8',icon('Cat')+'Go to the garden','link'):btn('introBack',icon('ChevronLeft')+'Back','link'))+(photo?btn('autoExamples',icon('CirclePlay')+'Play this part','link','id="autoExamples"'):'')+(s.backToPart!=null?btn('leaveWords:'+s.backToPart,'Back to '+(s.backToPart?'clip '+s.backToPart:'Liv’s film')+icon('CornerUpLeft'),'link'):btn('home','All activities '+icon('ChevronRight'),'link'))+'</div>'+
 ribbon(g)+(photo?'<div class="topicLinks">'+PATH.topics.map((x,k)=>btn('introJump:'+(18+k),x[0],k===i-18?'chosen':'' )).join('')+'</div>':'')+'</div>';
 restartIntro();
 if(photo&&autoPlaying)playExamples()
}
function touchGarden(){
 const i=s.intro;if(!latest)return;
 if([8,9,10].includes(i)&&live){
   live.touch(i===8?'ball':i===9?'cat':'pass');readAlong(latest,true)
 }else if(i===11){nextIntro();return}
 else restartIntro();
 if(i===8||i===9||i===10){
  $('sayHint').textContent=['Boing! Der Ball means the ball.','Minka likes that! Die Katze means the cat.','Back to Liv! They’re playing together.'][i-8]
 }
}
function introProceed(){
 if(s.intro===4){
  const t=Garden.firstName(s.name);sayGerman(t?'Ich bin '+t+'.':'Ich bin da!');
  $('replies').innerHTML=next('introNext2','Let Liv reply','gardenBtn');$('sayHint').textContent='Your turn. Try saying it with your hand on your chest.';
  return
 }
 if(s.intro===0||s.intro===1){
   const b=$('replies').querySelector('button');b.disabled=true;b.innerHTML=icon('Hand')+(s.intro===0?'Hallo!':'Guten Morgen!');
   if($('field'))$('field').classList.add('echo');
   if(!s.mute)sayGerman(s.intro===0?'Hallo!':'Guten Morgen!');
   actionTimer=setTimeout(nextIntro,s.mute?620:Math.max(s.intro===0?1050:1550,(talk?.meta.dur||0)*1000+120));return
 }
 if(s.intro>=8&&s.intro<=10){
  touchGarden();
  const b=$('replies').querySelector('button');b.disabled=true;b.textContent=['Boing!','Hello, Minka!','Back to Liv!'][s.intro-8];
  actionTimer=setTimeout(nextIntro,Math.max([1210,1180,1070][s.intro-8],s.mute?0:(talk?.meta.dur||0)*1000+120));return
 }
 nextIntro()
}
const wordShelves=()=>[
 ['hello','Say hello',PATH.welcome.map(a=>a[5]).concat(PATH.feel[5])],
 ['garden','Minka’s garden',PATH.garden.map(a=>a[5])],
 ...PATH.topics.map((topic,j)=>['photo'+j,topic[0],topic[3].map(q=>q[4])]),
 ['story','Extra story words',PATH.more],['examples','Examples',PATH.practice.examples],['speaking','Sprechen',PATH.practice.speaking],
 ...lesson.exercises.map((v,j)=>['set'+j,'Üben '+(j+1)+' · '+trans[v.title],PATH.practice[j]])
];
function shelf(k){
 if(dialog.open)return;
 if(k)shelfKey=k;
 pauseMenu();
 const shelves=wordShelves();
 const [id,title,items]=shelves.find(q=>q[0]===shelfKey)||shelves[0];
 let rows=items.flatMap((line,i)=>line.split('|').map(pair=>[pair,i]));
 const seen=new Set();rows=rows.filter(([pair])=>{if(seen.has(pair))return false;seen.add(pair);return true});
 book.innerHTML='<div class="between"><h2>My words</h2>'+closeButton+'</div><p>Tap a word to listen. Your place is saved.</p><select id="topicShelf" aria-label="Word group">'+shelves.map(([key,t])=>'<option value="'+key+'" '+(key===id?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select><input id="findWord" type="search" aria-label="Search all words" placeholder="Search in German or English"><div id="wordShelf"></div><div class="shelfFoot">'+btn('close',icon('CornerUpLeft')+'Back to my place','primary full')+'</div>';
 $('topicShelf').onchange=e=>shelf(e.target.value);
 $('findWord').oninput=e=>{
   let query=e.target.value.toLowerCase().trim(),list=query?[...new Set(shelves.flatMap(z=>z[2].join('|').split('|')).filter(t=>t.toLowerCase().includes(query)))]:rows.map(z=>z[0]);
   $('wordShelf').innerHTML=list.length?phraseButtons(list.join('|')):'<p>Try another word.</p>'
 };$('findWord').oninput({target:$('findWord')});
 if(!book.open)book.showModal();book.scrollTop=0
}
function previewId(area,part,index){return area+'-'+part+'-'+index}
function prepBefore(area,part,index){
 const key=previewId(area,part,index);
 if(s.readWords[key])return false;
 const title=area==='practice'?'Set '+(+part+1)+' · '+(index+1)+' of '+lesson.exercises[part].items.length:area==='speaking'?'Speaking · '+(index+1)+' of 8':'Example '+(index+1)+' of 8';
 const group=PATH.practice[part][index];
 cardPreview={key,area,part,index};
 root.innerHTML=head(area==='practice'?4:5,'A few words first')+
 '<section class="preface panel"><div class="between"><div class="tag">'+title+'</div>'+btn('shelf',icon('BookOpen')+'My words','link')+'</div>'+
 '<div class="primerBox"><div class="tinyActor"><canvas id="cuePerson" width="270" height="235" aria-label="Liv waves to you"></canvas></div><div><h2>Listen with Liv</h2><p>Tap a phrase. Say it with Liv, then use it in the next '+(area==='practice'?'question.':'sentence.')+'</p></div></div>'+
 phraseButtons(group)+'<div class="row readyRow">'+btn('allWords',icon('Volume2')+'Hear them all','link')+next('tryPrompt',area==='practice'?'I’m ready':area==='examples'?'See the example':'Try speaking')+'</div></section>'+
 '<div class="preface between foot">'+btn(area==='practice'?'packs':'home',icon('ChevronLeft')+(area==='practice'?'All exercises':'My journey'),'link')+btn('home','Save & exit','link')+'</div>';
 const target=$('cuePerson'),ctx=target.getContext('2d'),img=new Image(),t=performance.now();img.src=MOVES.wave;
 function animate(now){
  if(!target.isConnected)return;
  if(img.naturalWidth){let frame=reduced()?8:Math.min(19,Math.floor((now-t)%5400/100));
  ctx.clearRect(0,0,270,235);ctx.drawImage(img,frame%5*474+66,Math.floor(frame/5)*345,342,299,0,0,270,235)}
  if(!reduced()||!img.naturalWidth)requestAnimationFrame(animate)
 }
 requestAnimationFrame(animate);return true
}
function nameEntry(){
 pauseMenu();
 settings.innerHTML='<div class="between"><h2>Meet Liv</h2>'+closeButton+'</div><p>Liv will use your first name. It stays on this device.</p><form id="givenName"><label>First name<input id="kid" type="text" value="'+esc(s.name)+'" maxlength="24" autocomplete="off"></label><button class="primary full">Say hello</button></form>';
 settings.showModal();$('kid').select();
 $('givenName').onsubmit=e=>{
  e.preventDefault();let name=Garden.firstName($('kid').value);if(!name){$('kid').setCustomValidity('Use a first name, like Amina.');$('kid').reportValidity();return}
  settings.close();s.name=name;s.customName=true;turnIntro(0)
 };
 $('kid').oninput=e=>e.target.setCustomValidity('')
}
let readTimer=0;
function stopSequence(){clearInterval(readTimer);readTimer=0}
function readSet(){
 const buttons=[...root.querySelectorAll('.bit')],play=root.querySelector('[data-act=allWords]');
 if(readTimer){stopSequence();stopVoice();play.innerHTML=icon('Volume2')+'Hear them all';return}
 let n=0;play.innerHTML=icon('Pause')+'Stop';
 const say=()=>{
  if(!play.isConnected||book.open||settings.open){stopSequence();return}
  if(n===buttons.length){stopSequence();play.innerHTML=icon('Volume2')+'Hear them all';return}
  const b=buttons[n++];buttons.forEach(x=>x.classList.remove('speaking'));speak(b.dataset.act.split(':')[1],0,true);b.classList.add('speaking')
 };
 say();readTimer=setInterval(()=>{if(!talk)say()},320)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]');if(!b||b.disabled)return;
 const [key,v]=b.dataset.act.split(':'),n=+v;
 if(key!=='allWords')stopSequence();
 if(key!=='autoExamples')pauseExamples();
 switch(key){
 case 'autoExamples':{
  if(autoPlaying){pauseExamples();stopVoice();break}
  autoPlaying=true;
  if(s.lessonStep===PATH.topics[s.intro-18][3].length-1)turnIntro(s.intro,0);
  else {restartIntro();playExamples()}
  break
 }
 case 'actIt':restartIntro();break;
 case 'introStart':turnIntro(0);break;
 case 'introYard':turnIntro(8);break;
 case 'introPhoto':turnIntro(18);break;
 case 'introResume':if(s.introDone)turnIntro(0);else turnIntro(s.intro,s.lessonStep);break;
 case 'introJump':if(n===24){s.start=true;routeToClip(s.part||1)}else turnIntro(n);break;
 case 'wordBeat':if(s.intro<8)turnIntro(n);else if(s.intro<18)turnIntro(n+8);else turnIntro(s.intro,n);break;
 case 'introNext':introProceed();break;
 case 'introNext2':nextIntro();break;
 case 'introBack':backIntro();break;
 case 'introAgain':restartIntro();break;
 case 'touchGarden':touchGarden();break;
 case 'nameEdit':nameEntry();break;
 case 'feel':s.tired=!!n;turnIntro(3);break;
 case 'introSound':s.mute=!s.mute;save();refreshSound();restartIntro();break;
 case 'joinWord':{
   if(s.parts===n)s.parts++;save();sayGerman(s.parts===3?'Wir spielen mit dem Ball.':['Wir','spielen','mit dem Ball'][n]);
   $('replies').innerHTML=builder();
   if(s.parts===3){$('sayHint').textContent='Wir means we. See Liv and Minka play together!';restartIntro()}
   break
 }
 case 'shelf':{
  const topic=view==='cinema'?s.part?'photo'+(CLIPS[s.part].cards[0]-18):'hello':view==='first'?s.intro<8?'hello':s.intro<18?'garden':'photo'+(s.intro-18):view==='practice'?'set'+s.pack:['examples','speaking'].includes(view)?view:'photo'+(view==='learn'?tiny[s.mini].group:0);
  shelf(topic);break
 }
 case 'listen':{
  if(!TIMES[v])return;
  if(!book.open&&view==='first'){pose=null;cancelAnimationFrame(voiceFrame);root.querySelectorAll('.lit').forEach(x=>x.classList.remove('lit'))}
  document.querySelectorAll('.bit.speaking').forEach(x=>x.classList.remove('speaking'));
  speak(v,0,true);refreshSound();b.classList.add('speaking');
  if(view==='first'&&!book.open&&latest){
    if($('actingWord')){
      mount(latest.mode);
      const word=$('actingWord');word.textContent=PATH.bank[v];word.hidden=false;
      setTimeout(()=>word.hidden=true,Math.max(1700,1000*TIMES[v].dur+300));
    }else if(live&&$('field')){
      if(latest.mode==='ball'||latest.mode==='cat')live.touch(latest.mode);
      else live.act(latest.gesture,()=>pose,latest.mode||'',false)
    }else if($('strip'))motionStrip(latest)
  }
  const current=talk;
  if(current&&view==='first'&&!book.open&&live&&$('field')){
   const word=PATH.bank[v];let start=performance.now();
   const say=now=>{
    if(talk!==current||now-start>6400){pose=null;return}
    pose=voicePose(word,current);live.wake(270);voiceFrame=requestAnimationFrame(say)
   };voiceFrame=requestAnimationFrame(say)
  }
  break
 }
 case 'allWords':readSet();break;
 case 'tryPrompt':if(cardPreview){s.readWords[cardPreview.key]=true;save();go(cardPreview.area)}break;
 case 'againWords':{
  const area=view,part=area==='practice'?s.pack:area,i=area==='practice'?s.index:area==='examples'?s.card:s.say;
  delete s.readWords[previewId(area,part,i)];go(area);break
 }
}
});
