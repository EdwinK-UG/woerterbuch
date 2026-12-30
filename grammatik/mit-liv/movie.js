// The cue sheet drives the same cast for the long film and every focused replay.
const shots={
 e01:[[0,'story'],[2.8,'storymia'],[4.75,'storylena'],[6.51,'storyopa']],
 o01:[[0,'handOpa','Opa   ·   ich']],l01:[[0,'toOpa','Lena → Opa   ·   du']],l02:[[0,'handLena','Lena   ·   ich']],mi01:[[0,'mia']],
 e02:[[0,'opa','Ich mache das Foto.'],[5.64,'lena','Ich mache das Foto.'],[8,'mia','ich   ·   I']],
 e03:[[0,'opa','ich   ·   I'],[2.84,'opa','ich mache'],[6.92,'lena','ich mache'],[10.9,'story','Opa + Mia  →  ?']],
 mi02:[[0,'join','Opa + Mia  →  wir']],e04:[[0,'join','wir   ·   we'],[5.6,'mia','ich'],[8.9,'join','die Personalpronomen'],[11.6,'join','1. Person   ·   ich / wir']],
 mi03:[[0,'du','du kommst']],mi04:[[0,'ihr','ihr kommt']],e05:[[0,'du','Who is listening?'],[4.85,'ihr','2. Person   ·   du / ihr'],[9.8,'du','du kommst   ·   one'],[13.55,'ihr','ihr kommt   ·   several']],
 e06:[[0,'du','Singular   ·   one'],[5.06,'ihr','Plural   ·   more than one'],[6.08,'siblings','Kommt … auch?']],mi05:[[0,'siblings','Kommt ihr auch?']],
 mi06:[[0,'formal','Kommen Sie?']],e07:[[0,'du','Lena, kommst du?'],[3.4,'formal','Herr Berger'],[7.1,'formal','Kommen Sie?'],[10.6,'formal','Sie   ·   polite you']],
 e08:[[0,'formal','Kommen Sie?'],[1.66,'formal2','Kommen Sie beide?'],[8.05,'formal2','Always a big S   ·   Sie']],
 mi07:[[0,'he','er']],o02:[[0,'opa']],mi08:[[0,'she','sie']],
 e09:[[0,'he','Who is in the photo?'],[3.77,'she','3. Person   ·   about someone'],[6.41,'he','Er kommt.'],[7.31,'she','Sie kommt.'],[8.081,'he','Er kommt.'],[9.052,'she','Sie kommt.'],[10.116,'they','Sie kommen.']],
 l03:[[0,'chair','der Stuhl   →   er']],e10:[[0,'chair','it   →   ?'],[3.99,'camera','die  →  ?'],[6.94,'chair','der Artikel'],[8.53,'chair','der Stuhl   →   er'],[11.13,'chair','Er ist zu klein.']],
 l04:[[0,'camera','die Kamera   →   sie']],o03:[[0,'photo','das Foto   →   es']],
 e11:[[0,'camera','sie ist'],[2.61,'photo','es ist'],[5.3,'shoes','die Schuhe   →   ?']],mi09:[[0,'shoes','sie sind']],e12:[[0,'shoes','die Schuhe   ·   Plural'],[3.62,'they','sie   ·   they'],[6.72,'shoes','sie sind']],
 e13:[[0,'she','Wie heißt sie?'],[3.39,'they','Wie heißen sie?'],[6.6,'she','heißt   ·   she'],[9.23,'they','heißen   ·   they']],
 e14:[[0,'formal','Wie heißen Sie?'],[3.87,'they','Wie heißen sie?'],[6.45,'formal2','Wie heißen Sie?'],[12.3,'formal2','Sie kommen.   ·   You’re coming.'],[15,'they','Sie kommen.   ·   They’re coming.']],
 o04:[[0,'you','ihr seid']],l05:[[0,'our','wir sind']],e15:[[0,'you','ihr seid   ·   you are'],[2.15,'our','Is the speaker in the group?'],[8.42,'our','wir sind   ·   we are']],
 e16:[[0,'pair','About them'],[5.45,'pair','Sie sind da.'],[7.45,'you','Ihr seid da.'],[10.78,'us','… sind da.']],o05:[[0,'us','Wir sind da!']],
 e17:[[0,'story','Try it with your hand'],[1.51,'mia','Touch your chest'],[2.53,'mia','Ich bin hier.'],[4.8,'du','Du bist hier.'],[8.66,'he','Er ist hier.']],
 e18:[[0,'mia','ich'],[2.78,'join','wir'],[4.56,'du','du'],[5.71,'ihr','ihr'],[6.6,'formal','Sie'],[8.45,'he','er'],[10.62,'she','sie'],[11.15,'photo','es'],[12.2,'they','sie kommen']],
 e19:[[0,'girl','das Mädchen'],[3.75,'girl','Es lacht.'],[7.61,'girl','das   →   es'],[12.68,'hername','Mia   →   sie'],[13.66,'hername','Sie lacht.']],
 e20:[[0,'she','Sprechen   ·   say it aloud'],[4.56,'du','Ask a friend'],[7.91,'ihr','Üben   ·   try it yourself'],[11.42,'snap']],o06:[[0,'result']],e21:[[0,'empty','Play along!']]
};
const lineById=new Map(MOVIE.movie.map(x=>[x.id,x])),frames=MOVIE.movie;
for(const l of frames)if(l.warp){
 const map=l.warp;
 for(const point of shots[l.id]){
  const t=point[0],i=Math.max(0,map.findLastIndex(([a])=>a<=t));
  const [from,to]=map[i],end=map[i+1];
  point[0]=to+(t-from)*(end?(end[1]-to)/Math.max(.001,end[0]-from):1)
 }
}
let video=null;
function playerHTML(intro=false){
 return '<div class="player" id="player"><div class="screen">'+ (intro?'<video id="opener" preload="metadata" playsinline poster="'+CLIPS[0].poster+'" ></video>':stageCanvas('movieStage','The photo booth film'))+'<div id="cc" class="cc"></div><button data-act="toggle" class="cover" aria-label="Play film">'+icon('Play')+'</button></div><input type="range" id="timeline" step=".01" aria-label="Film position"><div class="controls">'+ib('toggle','Play','Play film','playbutton')+ib('back','RotateCcw','Back 10 seconds')+'<time id="time"></time>'+ib('sound',s.mute?'VolumeX':'Volume2','Sound','sound')+ib('captions','Captions','Subtitles','subtitles')+ib('expand','Expand','Full screen')+'</div></div>'
}
function mountFilm(start,limit,at,run,overlay,opts={}){
 stopVoice();video={start,limit,t:at,run,overlay,now:performance.now(),line:'',prev:'',lastUpdate:0,...opts};
 if(!video.native)Stage.mount($('movieStage'),'story',{external:true});
 let bar=$('timeline');bar.min=start;bar.max=limit;bar.value=at;
 bar.oninput=()=>seek(+bar.value,video.run);if(video.native)bindIntro(video);else paintFilm(true)
}
function filmTime(t){
 const active=video?.frames||frames;
 return active.find(l=>l.end>t)||active.at(-1)
}
function paintFilm(force=false){
 const v=video;if(!v||!$('player'))return;
 let l=filmTime(Math.min(v.t,v.limit-.0001)),u=v.t-l.start;
 const player=$('player');
 if(v.run||v.t>0)player.classList.remove('unplayed');
 if(!v.native){
 let parts=shots[l.id],i=parts.findLastIndex(q=>q[0]<=u+.001);
 const [base,id,heading]=parts[Math.max(i,0)];
 let offset=base;
 while(i>0&&parts[i-1][1]===id)offset=parts[--i][0];
 Stage.movie(id,Math.max(0,u-offset),heading);
 if(v.run&&u<l.dur){
  if(l.id!==v.line||force){speak(l.id,Math.max(0,u));v.line=l.id}
  else if(!talk?.web&&!audio.paused&&Math.abs(audio.currentTime-u)>.36)audio.currentTime=u;
 }else if(v.line){stopVoice();v.line=''}
 }
 let cap=v.native?CLIPS[0].subs.findLast(x=>x[0]<=v.t):l.caps.findLast(a=>a[0]<=u)||l.caps[0];
 if(v.native&&cap&&v.t-cap[0]>Math.max(1.94,cap[1].length*.086+.7))cap=null;
 const cc=$('cc');
 if(v.prev!==cap||force){
  v.prev=cap;cc.innerHTML=!cap?'':'<span>'+esc(cap[1])+'</span>'+(cap[2]?'<br><span class="gloss">'+esc(cap[2])+'</span>':'');
 }
 cc.hidden=!s.cc||!cap||player.classList.contains('unplayed');
 const bar=$('timeline');bar.value=v.t;bar.style.setProperty('--played',100*(v.t-v.start)/(v.limit-v.start)+'%');
 $('time').textContent=(v.t>=v.limit-.01?shortTime(v.limit-v.start):fmt(v.t-v.start))+' / '+shortTime(v.limit-v.start);
 let el=$('player');
 if(force||el.dataset.run!==String(v.run)){
  el.dataset.run=String(v.run);
  el.querySelectorAll('[data-act=toggle]').forEach(b=>{b.innerHTML=icon(v.run?'Pause':'Play');b.setAttribute('aria-label',v.run?'Pause film':'Play film')});
  const sub=el.querySelector('.subtitles');sub.setAttribute('aria-pressed',s.cc);
  el.querySelector('.sound').innerHTML=icon(s.mute?'VolumeX':'Volume2');
 }
 if(v.clip!=null&&!v.overlay)shortSave(v);
 else if(!v.overlay){
  if(s.filmAt!==v.t){s.filmAt=v.t;if(Date.now()-v.lastUpdate>900){v.lastUpdate=Date.now();save()}}
  if($('scene'+l.chapter)&&!$('scene'+l.chapter).classList.contains('selected')){
   document.querySelectorAll('.jump').forEach(e=>e.classList.remove('selected'));let entry=$('scene'+l.chapter);entry.classList.add('selected');entry.parentElement.scrollTop=entry.offsetTop-65
  }
 }
}
function seek(t,run=true){
 clearTimeout(autoReturn);if(!video)return;
 let v=video;v.t=Math.min(v.limit,Math.max(v.start,t));v.run=run;v.now=performance.now();
 stopVoice();v.line='';if(v.native){v.native.muted=s.mute;if(v.loaded){if(Math.abs(v.native.currentTime-v.t)>.01)v.native.currentTime=v.t;playIntro(v)}}paintFilm(true)
}
function toggle(){
 let v=video;if(!v)return;
 if(v.run){v.run=false;v.native?.pause();v.picture?.pause();stopVoice();paintFilm(true);save()}
 else seek(v.t>=v.limit-.08?v.start:v.t,true);
}
function unmount(){
 const el=video?.native;
 if(el){
  el.onwaiting=el.onplaying=el.onloadedmetadata=el.onended=el.ontimeupdate=el.onerror=null;el.pause();
  video.picture.onloadedmetadata=video.picture.onerror=null;video.picture.pause()
 }
 stopVoice();video=null;clearTimeout(autoReturn)
}
function heartbeat(now){
 requestAnimationFrame(heartbeat);let v=video;if(!v||document.hidden||v.native)return;
 if(!v.run){if(now-v.now>.25e3){v.now=now; paintFilm()}return}
 if(now-v.now<32)return;
 const playing=filmTime(v.t);
 if(talk?.id===playing.id && v.line===playing.id && v.run && !s.mute && !audio.error){
  // Audio may still be buffering over a mobile connection. Keep the caption and actor on its clock.
  v.t=Math.min(v.limit,playing.start+talk.elapsed())
 }
 else v.t=Math.min(v.limit,v.t+(now-v.now)/1000);
 v.now=now;
 if(v.t>=v.limit-.0001){
  v.run=false;stopVoice();paintFilm(true);
  if(v.overlay){autoReturn=setTimeout(returnFromFilm,450)}
  else if(v.clip!=null)shortEnded()
  else{mark('film');$('afterFilm').innerHTML='<p class="great">Now help the family get their photo.</p>';save()}
  return
 }
 paintFilm()
}
requestAnimationFrame(heartbeat);
function watch(autoplay){
 root.innerHTML=head(2,'The photograph with nobody in it','One coin. Two booths. Which button will Opa press?')+
 '<div class="split wide"><div>'+playerHTML()+'<div id="afterFilm"></div><div class="between foot">'+btn('review',icon('ChevronLeft')+'Answers','link')+next('play','Play along')+'</div></div><div class="panel chapters"><div class="between"><h3>In the film</h3><small>'+fmt(MOVIE.duration)+'</small></div><div class="scroller">'+MOVIE.sections.map((x,i)=>btn('jump:'+i,'<time>'+fmt(x.start)+'</time>'+esc(x.name),'jump','id="scene'+i+'"')).join('')+'</div></div></div>';
 mountFilm(0,MOVIE.duration,s.filmAt>MOVIE.duration-.1?0:s.filmAt,autoplay,false)
}
let restore=null,autoReturn;
function replay(key){
 if($('book').open)$('book').close();
 if(view==='cinema'||view==='film'){if(key==='all')go('film',true);return}
 if(!dialog.open){
  restore={y:window.scrollY,elem:document.activeElement,focus:root.querySelector('input[type=text]:not(:disabled)'),at:Stage.clock};save();Stage.pause()
 }
 clearTimeout(autoReturn);
 const item=key.startsWith('part-')?Number(key.slice(5)):null,c=CLIPS[item],all=key==='all';
 const moment=moments[key],a=all||c?0:lineById.get(moment[1]).start,b=all?MOVIE.duration:c?c.duration:lineById.get(moment[2]).end;
 const back=view==='learn'?'question '+(s.mini-CLIPS[chapterOf(s.mini)].from+1):view==='play'?'round '+(s.round+1):view==='practice'?'my answer':view==='review'?'my photos':'my place';
 const other=view==='learn'&&!c?btn('clip:part-'+chapterOf(s.mini),'Watch clip '+chapterOf(s.mini),'link'):'';
 dialog.innerHTML='<div class="between"><div><div class="tag">'+(all?'Full story':c?clipLabel(item):'Listen again')+' · '+shortTime(b-a)+'</div><h2>'+esc(all?'The photo booth':c?c.title:moment[0])+'</h2></div>'+closeButton+'</div>'+playerHTML()+'<div class="between foot">'+btn('return',icon('CornerUpLeft')+'Back to '+back,'primary')+(other||(all?'':btn('clip:all','Full story','link')))+'</div>';
 if(!dialog.open)dialog.showModal();mountFilm(a,b,a,true,true,c?{frames:cueList(item)}:{})
}
function returnFromFilm(){
 if(!restore)return;
 const old=restore;restore=null;unmount();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 dialog.close();dialog.replaceChildren();if($('stage')){
  Stage.mount($('stage'),$('stage').dataset.id,{offset:old.at})
 }
 if(view==='learn'&&s.redo===s.mini){
  s.redo=null;save();learn();const choice=root.querySelector('.choices button');
  choice?.focus({preventScroll:true});choice?.scrollIntoView({block:'nearest'});return
 }
 if(view==='play'&&gameRec().bad&&MOVIE.games[s.round].kind==='choice'){
  Object.assign(gameRec(),{answer:'',bad:false});play()
 }
 const el=old.focus||old.elem;if(el?.isConnected)el.focus({preventScroll:true});window.scrollTo(0,old.y);toast('Your place is saved.')
}
function help(key,errors=0){
 const [label,x,y]=moments[key],d=lineById.get(y).end-lineById.get(x).start;
 return '<aside class="help"><strong>'+icon('Lightbulb')+(errors?'Replay this clue, then try again':'Need a clue?')+'</strong><div class="row">'+btn('clip:'+key,icon('RotateCcw')+label+' · '+fmt(d),'link')+btn('clip:all',icon('CirclePlay')+'Full film · '+fmt(MOVIE.duration),'link')+'</div></aside>'
}
