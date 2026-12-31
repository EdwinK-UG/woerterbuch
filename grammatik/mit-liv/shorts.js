// All mini films use the story's Google recordings and caption map. Their clocks start at zero.
const shortTime=t=>fmt(Math.round(t));
const chapterOf=n=>CLIPS.findIndex(c=>c.from<=n&&n<=c.to);
const mastered=n=>s.tries[n]===tiny[n].correct||s.fixed[n]===true;
const readyFor=i=>!!s.watched[i];
function pending(c){return tiny.findIndex((_,i)=>i>=c.from&&i<=c.to&&!mastered(i))}
function routeToClip(i,autoplay=false){
 s.part=i;s.start=true;s.inIntro=false;s.current='cinema';s.path='cinema';
 go('cinema',autoplay)
}
function cueList(i){
 return CLIPS[i].lines.map(x=>({...lineById.get(x.id),start:x.start,end:x.end}))
}
function clipLabel(i){return !i?'Welcome':CLIPS[i].bonus?'Team challenge':'Clip '+i+' of 7'}
function mainAction(i){
 const c=CLIPS[i],hasPlayed=readyFor(i);
 if(!hasPlayed)return btn('toggle',icon('Play')+(s.clipTime[i]>.05?'Continue watching':c.bonus?'Watch challenge':i?'Watch clip '+i:'Watch with Liv'),'primary watchAction');
 if(!i)return next('openClip:1','Start clip 1','goQuiz');
 if(c.bonus)return next('playFromTeam','Play along','goQuiz');
 const n=pending(c);
 return next('questions:'+i,n<0?'Play again':n>c.from?'Back to question '+(n-c.from+1):'Try '+(c.to===c.from?'one question':(c.to-c.from+1)+' questions'),'goQuiz')
}
function clipIndex(){
 const i=s.part,complete=CLIPS.slice(1,8).filter(c=>pending(c)<0).length;
 return '<aside class="reelList"><div class="between reelHead"><h2>Your clips</h2><span>'+complete+' / 7 games</span></div>'+CLIPS.slice(0,8).map((c,k)=>{
  const on=k===i,won=k?pending(c)<0:readyFor(0);
  return btn('chooseClip:'+k,'<span class="miniStill"><img src="'+c.poster+'" alt="">'+(won?icon('CircleCheck'):'')+'</span><span><strong>'+(k?k+'. ':'')+esc(k?c.title:'Meet Liv')+'</strong><small>'+esc(c.line)+'</small></span><time>'+shortTime(c.duration)+'</time>','reelItem'+(on?' selected':''),on?'aria-current="step"':'')
 }).join('')+'<div class="reelFoot">'+btn('chooseClip:8',icon('Gamepad2')+'Team challenge','link')+btn('film',icon('Clapperboard')+'Full story','link')+'</div></aside>'
}
function cinema(run=false){
 const i=s.part,c=CLIPS[i],at=s.clipTime[i]||0,atEnd=at>=c.duration-.08;
 const subtitle=i?clipLabel(i)+' · '+c.line:'Chapter 1 · '+c.line;
 const heading=i?esc(c.title):'First words with Liv';
 root.innerHTML='<div class="cinema">'+
 '<div class="twoReels"><section class="watchColumn"><div class="reelTitle"><div class="tag">'+icon(i?'Clapperboard':'Sun')+(i?esc(subtitle):'Hallo'+(s.name?', '+esc(s.name):'')+'!')+'</div><h1>'+heading+'</h1></div>'+
 playerHTML(!i)+
 '<div class="clipFoot"><div class="brief"><strong id="briefTitle">'+(i?'Look and listen':'Your first minute of German')+'</strong><p id="briefWords">'+esc(c.tip)+'</p></div><div id="shortAction">'+mainAction(i)+'</div></div>'+
 '<div class="between belowReel">'+btn('warmup:'+i,icon(i?'BookOpen':'Cat')+(i?'Explore these words':'Play with Liv and Minka'),'link')+
 (readyFor(i)?btn('startOver',icon('RotateCcw')+'Watch again','link'):'<span>'+icon('Headphones')+'Sound '+(s.mute?'off':'on')+'</span>')+'</div>'+LivReader.links(1,i)+'</section>'+clipIndex()+'</div></div>';
 const holder=$('player');holder.classList.add('miniMovie');
 if(!run&&!at)holder.classList.add('unplayed');
 if(i){
  const img=document.createElement('img');img.alt='';img.src=c.poster;img.className='reelPoster';holder.querySelector('.screen').prepend(img)
 }
 mountFilm(0,c.duration,atEnd?0:at,run,false,{clip:i,frames:i?cueList(i):null,native:!i?new Audio():null,picture:!i?$('opener'):null});
 if(readyFor(i)&&!run)completePanel()
}
function completePanel(){
 if(view!=='cinema'||!$('shortAction'))return;
 const i=s.part;
 $('briefTitle').textContent=!i?'Ready for the photo booth?':i===8?'Ready to play along?':'Your turn';
 $('briefWords').textContent=!i?'Mia and Opa are taking a photo. Watch who says ich.':i===8?'Help the family collect ten photos.':CLIPS[i].tip;
 $('shortAction').innerHTML=mainAction(i);
 const foot=root.querySelector('.belowReel');
 if(foot&&foot.lastElementChild?.tagName==='SPAN')foot.lastElementChild.outerHTML=btn('startOver',icon('RotateCcw')+'Watch again','link');
 const item=root.querySelector('.reelItem.selected .miniStill');
 if(!i&&item&&!item.querySelector('svg'))item.insertAdjacentHTML('beforeend',icon('CircleCheck'))
}
function shortEnded(){
 const i=video.clip;
 s.clipTime[i]=0;s.watched[i]=true;
 if(CLIPS.slice(1,8).every((_,j)=>s.watched[j+1]))mark('film');
 save();completePanel();
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 $('shortAction')?.querySelector('button')?.focus({preventScroll:true})
}
// Signed German and English narration drives the clock. The picture contains no audio.
function syncIntro(v,force=false){
 const picture=v.picture,el=v.native;
 if(picture.readyState>=1&&(force||Math.abs(picture.currentTime-v.t)>.16))picture.currentTime=v.t;
 if(v.run&&!el.paused&&picture.paused&&!picture.ended)picture.play().catch(()=>{});
}
let welcomeStreams;
function welcomeFiles(){
 // Reading the pair once also enables seeks on hosts which ignore Range requests.
 const file=async url=>{
  const response=await fetch(url,{credentials:'omit'});
  if(!response.ok)throw Error('Intro unavailable');
  return URL.createObjectURL(await response.blob())
 };
 return welcomeStreams??=Promise.all([file(CLIPS[0].src),file(SOUND.intro)]).catch(e=>{
   welcomeStreams=null;throw e
 })
}
function bindIntro(v){
 const el=v.native,picture=v.picture;
 el.muted=s.mute;el.preload='auto';picture.preload='auto';picture.muted=true;
 const fail=()=>{if(video===v){v.run=false;el.pause();picture.pause();paintFilm(true);toast('Could not load the welcome film. Reopen the lesson to try again.')}};
 el.onerror=picture.onerror=fail;
 el.onended=()=>{if(video!==v)return;v.t=v.limit;v.run=false;picture.pause();paintFilm(true);shortEnded()};
 el.ontimeupdate=()=>{if(video===v&&v.loaded&&!el.seeking){v.t=el.currentTime;syncIntro(v);paintFilm()}};
 el.onwaiting=()=>picture.pause();
 el.onplaying=()=>{if(video===v)syncIntro(v,true)};
 const ready=()=>{
   if(video===v&&!v.loaded&&el.readyState>=1&&picture.readyState>=1){
    v.loaded=true;seek(v.t,v.run)
   }
 };
 el.onloadedmetadata=picture.onloadedmetadata=ready;
 welcomeFiles().then(([pic,sound])=>{
  if(video===v){picture.src=pic;el.src=sound}
 }).catch(fail);
 paintFilm(true)
}
function playIntro(v){
 const el=v.native;el.muted=s.mute;
 if(!v.loaded)return;
 syncIntro(v,true);
 if(v.run){
  v.picture.play().catch(()=>{});
  el.play().catch(e=>{if(video===v&&e.name!=='AbortError'){v.run=false;v.picture.pause();paintFilm(true);toast('Tap play to start with sound.')}})
 }else {el.pause();v.picture.pause()}
}
function shortSave(v){
 if(view!=='cinema')return;
 if(v.t>0&&v.t<v.limit-.06){s.clipTime[v.clip]=v.t;if(Date.now()-v.lastUpdate>850){v.lastUpdate=Date.now();save()}}
 const prompt=root.querySelector('.watchAction');
 const loading=v.run&&v.native&&!v.loaded;
 if(prompt&&prompt.dataset.play!==(loading?'loading':String(v.run))){
  prompt.dataset.play=loading?'loading':String(v.run);
  prompt.innerHTML=loading?'Loading…':icon(v.run?'Pause':'Play')+(v.run?'Pause':v.t>.05?'Continue watching':CLIPS[v.clip].bonus?'Watch challenge':v.clip?'Watch clip '+v.clip:'Watch with Liv')
 }
 const sound=root.querySelector('.belowReel>span');
 if(sound&&sound.dataset.muted!==String(s.mute)){sound.dataset.muted=s.mute;sound.innerHTML=icon('Headphones')+'Sound '+(s.mute?'off':'on')}
}
function beginQuiz(i){
 const c=CLIPS[i];let n=pending(c);
 if(n<0){
  for(let k=c.from;k<=c.to;k++){s.tries[k]=null;s.fixed[k]=false;s.misses[k]=0}
  s.done=s.done.filter(x=>!['learn','review'].includes(x));n=c.from
 }
 s.mini=n;s.path='learn';go('learn')
}
function showStep(n){
 if(n<0)return routeToClip(0);
 if(n>=tiny.length){
  n=tiny.findIndex((_,j)=>!mastered(j));if(n<0)return go('review')
 }
 const i=chapterOf(n);
 s.mini=n;
 if(!readyFor(i))return routeToClip(i);
 s.path='learn';go('learn')
}
function continuePath(){
 if(s.inIntro)return go('first');
 if(s.path==='learn')return showStep(s.mini);
 if(s.current==='cinema')return routeToClip(s.part);
 go(s.current)
}
function handOff(n){
 if(n===tiny.length-1)return showStep(n+1);
 if(n===CLIPS[chapterOf(n)].to)return routeToClip(chapterOf(n)+1);
 showStep(n+1)
}
// First miss directs the eyes or ears. A second miss models the right answer.
const rescueTips=[
 'Watch the girl in the middle. Who says ich when she points to herself?',
 'Say “Grandpa and I” in one word. Would you say “I” or “we”?',
 'Point to Lena alone. You need the word that goes with kommst.',
 'Count the two people who turn around. Mia wants both of them to come.',
 'Mia calls him Herr Berger. Look for the polite word with a capital letter.',
 'Listen for er in Er kommt. Find the picture of Grandpa on his own.',
 'She’s on her way. Pick the picture with just one girl.',
 'Two people are coming. Listen for the extra sound at the end of the longer word.',
 'Cover the first letter of der with your finger. What’s left?',
 'The camera’s word rhymes with die. Listen for it just after the flash.',
 'Look for the word with two letters that ends in s. Try saying it with klein.',
 'Imagine the shoes hopping together. Which choice says “they are”?',
 'Mia asks about one girl. Whose name does she want to know?',
 'Look where Mia is pointing. The little s tells you she means the people in the picture.',
 'Mia turns to face the helpers. She wants them to tell her their names.',
 'Try the same word you used for das Foto. Both start with das.'
];
function rescue(n){
 const q=tiny[n];
 return s.misses[n]>1?'<strong>'+icon('Lightbulb')+'Try “'+esc(q.choices[q.correct])+'”</strong><p>'+esc(q.why)+'</p>':'<strong>'+icon('Lightbulb')+'Take another look</strong><p>'+esc(rescueTips[n])+'</p>'
}
function rewatchLabel(n){
 const key=n===5||n===6?'e09':tiny[n].clip,[label,a,b]=moments[key],seconds=lineById.get(b).end-lineById.get(a).start;
 return btn('clip:'+key,icon('CirclePlay')+'Replay the clue · '+shortTime(seconds),'link shortHelp','title="'+esc(label)+'"')
}
function trailHTML(i){
 return '<div class="clipProgress" aria-label="Your short lessons">'+CLIPS.slice(1,8).map((c,k)=>btn('chooseClip:'+(k+1),pending(c)<0?icon('Check'):k+1,k+1===i?'selected':pending(c)<0?'won':'','title="'+esc(c.title)+'" aria-label="Clip '+(k+1)+' · '+esc(c.title)+'"')).join('')+'</div>'
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
 const [key,id]=b.dataset.act.split(':'),i=+id;
 switch(key){
 case 'chooseClip':routeToClip(i);break;
 case 'openClip':routeToClip(i,true);break;
 case 'startOver':seek(0,true);break;
 case 'questions':beginQuiz(i);break;
 case 'continuePath':continuePath();break;
 case 'watchPath':routeToClip(s.part);break;
 case 'playFromTeam':go('play');break;
 case 'warmup':s.backToPart=i;turnIntro(...CLIPS[i].cards);break;
 case 'leaveWords':s.backToPart=null;routeToClip(i);break;
 case 'photoRetry':s.redo=null;save();stopVoice();learn();break;
 }
})
