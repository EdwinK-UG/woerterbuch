// The A1 edition supplies the film, narration and final game. Only the host
// can load the lesson, save progress or report a completed exercise set.
'use strict';
const $ = id => document.getElementById(id);
const root = $('app'), replay = $('replay');
const esc = x => String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icon = name => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
const button = (act, label, cls='link', attrs='') => `<button type="button" class="${cls}" data-act="${act}" ${attrs}>${label}</button>`;
const next = (act,label) => button(act,label+icon('ArrowRight'),'primary');
const plain = t => t.replace(/\{\w+:([^}]+)\}/g,'$1');
let lessonId=2, chapter=2, place=2, tag, dataKey, unit;
let host, lesson, film, lines, clips, state, player;
const fresh = () => ({
  part:0, view:'cinema', watched:{}, positions:{}, games:{}, practice:{}, reported:{},
  pack:0, index:0, round:0, say:0
});
const save = () => host.save(state);
const voice = new Audio();

// Each act opens with a staging beat. Keep that beat when isolating a
// particular explanation so its actors and props start in the right places.
const cueOf = beat => {
  const say = beat.find(step=>step.say)?.say;
  return say?.id || say;
};
function excerpt(acts, from, to) {
  let taking = false;
  const result = [];
  for (const act of acts) {
    const [setup,...beats] = act.beats;
    const cut = [setup];
    for (const beat of beats) {
      const cue = cueOf(beat);
      if (cue===from) taking=true;
      if (!taking) continue;
      cut.push(beat);
      if (cue===to) return [...result,{...act,beats:cut}];
    }
    if (cut.length>1) result.push({...act,beats:cut});
  }
  throw Error('The A1 film has changed');
}

function sequence() {
  // The highlighted endings come from the learner's own chapter.
  function ending(i, cue) {
    const example = lesson.examples[i];
    const answer = example.match(/\{e:([^}]+)\}/)[1];
    const options = [...new Set(['e','st','t','en',answer])].sort();
    return {kind:'choice',q:example.replace(/\{e:[^}]+\}/,'___'),options,right:options.indexOf(answer),cue};
  }
  function order(id, cue) {
    const sentence = plain(lines[id].say).replace(/[.?!]$/,'');
    return {kind:'order', q:'Build the question.', tiles:sentence.split(' ').reverse(), ok:[sentence],end:'?',cue};
  }
  const challenge = film.practice.map((item,i)=>({...item, cue:['e04','e09','e06','e07','e07','e08','e10','e13','e14','e12'][i]}));
  const parts = [
    ['The last dance ticket','A minute in the kitchen','e01','e03',
      'Anton wants to dance. Who’s going to cook? Listen for the part of kochen that stays the same.',[]],
    ['One cook, two endings','ich · du','e04','e05',
      'Say the verb once for yourself and once for a friend. What changes?', [ending(0,'e04'),ending(1,'e04')]],
    ['The six aprons','er · wir · ihr · Sie','l02','e08',
      'Listen closely when Anton says ihr. Did he include himself?', [ending(3,'e07'),ending(4,'e07'),ending(5,'e08')]],
    ['At the kitchen door','Statements and questions','h03','a04',
      'Listen to Frau Huber. The verb moves when she asks a question. Does its ending change?', [order('h04','e09'),order('h05','e09')]],
    ['Room for one more','An extra e','e10','e12',
      'Try saying the words slowly. Listen for the extra syllable before the ending.', [ending(2,'e10'),ending(7,'e12')]],
    ['On the dance floor','Shorter endings','a05','e14',
      'What happens to the s in -st after a sharp sound?', [ending(6,'e13')]],
    ['Tap the beat','Switch the verb','e15','e18',
      'Tap once for each person. Can you change the verb and keep the rhythm?',
      [{kind:'type',q:'Use spielen. „Du ___.“',ok:['spielst'],cue:'e18'},
       {kind:'type',q:'Use spielen. „Er ___.“',ok:['spielt'],cue:'e18'}]],
    ['Everyone dances','Team challenge','e19','e22',
      'Listen for three ways to ask someone’s name. Then get every cook onto the dance floor.',challenge]
  ];
  return parts.map(([title,sub,from,to,tip,tasks])=>{
    const acts = excerpt(film.acts,from,to);
    const seconds = acts.flatMap(a=>a.beats).reduce((sum,b)=>sum+(lines[cueOf(b)]?.seconds||0),0);
    return {title,sub,acts,tip,tasks,seconds:Math.round(seconds)};
  });
}

window.startLiv = async opts => {
  if (window===parent || host) throw Error('Open the lesson from the course');
  host=opts;
  lesson=host.lesson;
  lessonId=host.lessonId;
  tag='a1-k'+lessonId+'-en-long';
  dataKey=tag+'|data|-';
  film=JSON.parse(host.cues[dataKey].say);
  lines=Object.fromEntries(Object.entries(host.cues).filter(([id])=>id.startsWith(tag+'|') && id!==dataKey)
    .map(([id,line])=>[id.split('|')[1],line]));
  chapter=film.appChapter;                       // names the files; learners see its place in the course
  place=host.chapters.find(c=>c.number===chapter)?.place??chapter;
  if(film.start?.text)film.start.text=film.start.text.replace(/Chapter \d+/,'Chapter '+place);
  unit=LIV_UNITS[chapter];
  if (film.world!==(chapter===2?'kitchen':unit?.world) || film.practice.length!==(unit?unit.review.split(' ').length:10) ||
      film.acts.some(a=>a.beats.some(b=>cueOf(b) && !lines[cueOf(b)]?.url))) throw Error('Incomplete A1 film');
  if (chapter>=11) {
    const art=await import('./exhibits.js?v=1');
    journeyScene.exhibit=art.exhibit;
    journeyScene.discoveries=art.discoveries;
  }
  // A missing reading must not make the chapter's film and games unavailable.
  if (unit) {
    try { await import('./readings/'+chapter+'.js?v=1'); }
    catch { console.warn('Reading activities unavailable for chapter',chapter); }
  }
  // The chapter needs its own steps. A scene that comes back from another chapter may be late: it joins when it is here.
  const guests=Promise.all((host.back||[]).map(b=>window.LivStep?.load(b.number)));
  let waiting=!!host.back?.length;
  await window.LivStep?.load(chapter);
  await Promise.race([guests.then(()=>{waiting=false}),new Promise(done=>setTimeout(done,2000))]);
  if (chapter===2) stageKitchen(film);
  clips=unit?lessonSequence(unit, chapter, film, lines):sequence();
  const select=$('chapters');
  select.innerHTML=host.chapters.map(({number,place,title})=>
    `<option value="${number}">${place??number} · ${esc(title)}</option>`).join('');
  select.value=chapter;
  $('current').textContent='A1 · '+place;
  select.onchange=()=>host.openChapter(+select.value);
  if (opts.visualPractice) {
    try {
      const {chapterPractice}=await import('./liv-visual.mjs?v=2');
      startVisuals=await chapterPractice(chapter,{busy:()=>!!tutor?.running,quiet:()=>LivStep.quiet(),notice,reviews:opts.visualPractice?.reviews});
      visuals=startVisuals?.();
    } catch { console.warn('Extra practice unavailable'); }
  }
  state={...fresh(),name:opts.firstName,...opts.state};
  if (!window.LivStories[chapter] && state.view==='reader') state.view='cinema';
  if (window.LivStories[chapter] && opts.practice) {
    LivReader.select(chapter,state,opts.practice);
    state.view='reader';
  }
  window.LivPlace=place;
  render();
  if(waiting)guests.then(()=>window.LivStep?.joined());
  // Liv's live voice (live-call.mjs), for people who may use it. The lesson never waits for it.
  tutor=null;
  LivTutor.voice(host,{
    root,notice,title:'Chapter '+place+' · '+(host.chapters.find(c=>c.number===chapter)?.title??film.start?.title??''),garden:loadGarden,boards:()=>({chapter,steps:window.LivSteps?.[chapter],film,lines}),
    pause(){LivReader.pause();voice.pause();window.speechSynthesis?.cancel();if(player?.api?.S.mode==='watch')player.api.B.setPaused(true)}
  }).then(panel=>{tutor=panel;panel.refresh()});
};
let visuals, startVisuals;
let tutor=null;                                   // Liv's call window; it is told about every new page
// The picture of Liv in the call window. Chapter 1 has it on its page.
let garden=null;
const loadGarden=()=>garden??=new Promise((done,no)=>{
  window.LIVMODEL=new URL('../liv/liv.vrm',document.baseURI).href;
  const s=document.createElement('script');s.src='liv/garden.js';s.onload=()=>done(Garden);s.onerror=no;document.head.append(s);
});

// Let the regular A1 player render the selected beats, including its native
// audio unlock, captions and fullscreen controls. Never change the cached edition.
function mountFilm(container, acts, key, ended) {
  const frame = document.createElement('iframe');
  frame.title = acts[0].name;
  frame.allow='autoplay; fullscreen';
  frame.src='../a1/index.html?chapter='+lessonId+'&hero=1&lang=en';
  frame.className='kitchen';
  const instance = player = {frame,acts,key,ended};
  container.replaceChildren(frame);
  instance.timer=setTimeout(()=>filmError(instance),25000);
}
function filmError(instance) {
  if (player!==instance) return;
  const container = instance.frame.parentNode;
  stopFilm();
  if ($('poster')) $('poster').hidden=true;
  container.innerHTML=`<div class="panel pad">The film couldn’t load. ${button('retry','Try again')} · ${button('contents','Course content')}</div>`;
}
function stopFilm() {
  if (!player) return;
  clearTimeout(player.timer);
  player.frame.remove();
  player=null;
}
window.addEventListener('message',async e=>{
  if (e.origin!==location.origin || !player || e.source!==player.frame.contentWindow) return;
  const current=player, {frame,acts,key,ended}=current;
  if (e.data?.type==='werkstatt-max') {
    frame.classList.toggle('expanded',e.data.on);
    return;
  }
  if (e.data?.type!=='werkstatt-ready' || e.data.scene!==tag) return;
  const audio={...host.cues,[dataKey]:{say:JSON.stringify({...film,acts,start:{title:acts[0].name,text:''}})}};
  e.source.postMessage({type:'werkstatt-audio',audio},location.origin);
  try {
    const api=e.source.__a1Film;
    if (!await api.ready) throw Error('Stage unavailable');
    if (player!==current) return;
    clearTimeout(current.timer);
    const {B,S}=api;
    current.api=api;
    const poster=key==null?null:$('poster');
    const pos=key==null?null:state.positions[key];
    if (chapter>=11) {
      const sound=B.$('sound');
      if (state.muted && !S.muted) sound.click();
      sound.addEventListener('click',()=>{state.muted=S.muted;save()});
    }
    if (chapter===2) festivalSet(api);
    else if (chapter<=10) stageJourney(api);
    const spotlight=B.$("stage").querySelector(".spot");
    if (spotlight) spotlight.style.opacity=".52";
    for (const id of ['goTry','try']) B.$(id).style.display='none';
    const control=$('prompt')?.querySelector('[data-act="watch"]');
    B.$('goWatch').textContent=key==null?'▶ Replay':'▶ Watch';
    if (poster) {
      poster.disabled=false;
      poster.removeAttribute('aria-busy');
      B.$('start').style.visibility='hidden';
      B.$('goWatch').addEventListener('click',()=>{
        poster.hidden=true;
        const discover=root.querySelector('.discover');
        if (discover) discover.hidden=true;
      });
    }
    S.onEnd=()=>{
      if (player!==current) return;
      if (key!=null) delete state.positions[key];
      B.$('start').style.display='';
      B.$('goWatch').textContent='▶ Watch again';
      if (frame.contentDocument.fullscreenElement) frame.contentDocument.exitFullscreen().catch(()=>{});
      if (poster) poster.hidden=false;
      const discover=root.querySelector('.discover');
      if (discover) discover.hidden=false;
      ended();
    };
    let last=-1;
    B.onFrame.push(()=>{
      if (control && control.isConnected && key!=null) {
        const label=S.mode!=='watch'?'Watch clip':S.paused?'Continue':'Pause';
        control.disabled=!!S.feedbackSeeking;
        if (control.textContent!==label) control.innerHTML=icon(label==='Pause'?'Pause':'Play')+label;
      }
      if (player!==current || key==null || S.mode!=='watch' || S.feedbackSeeking || Math.floor(S.t)===last) return;
      last=Math.floor(S.t);
      const pos=B.feedbackPosition();
      if (pos) { state.positions[key]=pos; state.start=true; save(); }
    });
    if (current.phrase) B.$('goWatch').click();
    if (pos && pos.index<=acts.length && pos.index>0) {
      poster.hidden=true;
      const discover=root.querySelector('.discover');
      if (discover) discover.hidden=true;
      B.$('start').style.display='none';
      B.watch(pos.index-1,chapter>=11?{...pos,muted:!!state.muted}:pos); // the stage restores the picture and pauses for a tap
    }
  } catch { filmError(current); }
});


function guide(title, text, gesture='explain') {
  return `<div class="guide"><canvas width="474" height="345" data-gesture="${gesture}" aria-hidden="true"></canvas>
    <div class="brief"><strong>${esc(title)}</strong><p>${esc(text)}</p></div></div>`;
}
function animateLiv() {
  const canvas=root.querySelector('[data-gesture]');
  if (!canvas) return;
  const img=new Image();
  img.onload=()=>{
    const ctx=canvas.getContext('2d');
    let i=matchMedia('(prefers-reduced-motion: reduce)').matches ? 8 : 0;
    function draw() {
      if (!canvas.isConnected) return;
      ctx.clearRect(0,0,474,345);
      ctx.drawImage(img,i%5*474,Math.floor(i/5)*345,474,345,0,0,474,345);
      if (++i<20 && !matchMedia('(prefers-reduced-motion: reduce)').matches) setTimeout(draw,100);
    }
    draw();
  };
  img.src=MOVES[canvas.dataset.gesture];
}

const gameKey = (k,i) => k+'-'+i;
const pending = k => clips[k].tasks.findIndex((_,i)=>!state.games[gameKey(k,i)]?.ok);
const complete = k => state.watched[k] && pending(k)<0;
function still(k, mini=false) {
  if (!unit) return `<img alt="" src="short/kitchen${k||''}.webp?v=2">`;
  return `<canvas width="${mini?208:1040}" height="${mini?117:585}" data-still="${k}" aria-hidden="true"></canvas>`;
}
function paintStills(scope) {
  for (const canvas of scope.querySelectorAll('[data-still]')) {
    const ctx=canvas.getContext('2d');
    ctx.scale(canvas.width/1040,canvas.height/585);
    journeyScene(ctx,chapter,+canvas.dataset.still,chapter>=11?1.5:.85,false);
  }
}
function clipList() {
  const list=clips.map((c,k)=>{
    const time=Math.floor(c.seconds/60)+':'+String(c.seconds%60).padStart(2,'0');
    const selected=k===state.part;
    return button('clip:'+k,`<span class="miniStill">${still(k,true)}${complete(k)?icon('CircleCheck'):''}</span>
      <span><strong>${k?k+'. ':''}${esc(c.title)}</strong><small>${esc(c.sub)}</small></span><time>${time}</time>`,
      'reelItem'+(selected?' selected':''),selected?'aria-current="step"':'');
  }).join('');
  return `<aside class="reelList"><div class="between reelHead"><h2>Your clips</h2>
    <span>${clips.slice(1).filter((_,i)=>complete(i+1)).length} / ${clips.length-1} games</span></div>${list}
    <div class="reelFoot">${button('full',icon('Clapperboard')+'Full story')}${button('packs',icon('PencilLine')+'Practise')}</div></aside>`;
}
// A child can explore the dialogue without first passing a game. Use the
// signed German takes and translations from the very same film as the clip.
function phrases(k) {
  if (chapter<11) return '';
  const ids=Object.keys(film.glosses).filter(id=>film.glosses[id] && lines[id]?.url &&
    (!k || clips[k].acts.some(a=>a.beats.some(b=>cueOf(b)===id))));
  if (!ids.length) return '';
  const rows=ids.map(id=>button('phrase:'+id,icon('Volume2')+
    '<span><strong lang="de">'+esc(plain(lines[id].say))+'</strong><small>'+esc(film.glosses[id])+'</small></span>','phrase')).join('');
  return '<details class="phrases"><summary>Hear the words in the story</summary>'+rows+'</details>';
}
function discovery() {
  if (chapter<11 || state.part===clips.length-1) return '';
  if (state.part) {
    const clip=clips[state.part];
    const [word,gloss]=clip.sub.split(' · ');
    // Prefer the actor's own line when the word occurs there. A grammar
    // explanation models the form in context when the clip has no dialogue.
    const matches=id=>plain(lines[id].say).toLowerCase().includes(word.toLowerCase());
    const ids=clip.acts.flatMap(a=>a.beats.map(cueOf).filter(Boolean));
    const cue=ids.find(id=>film.glosses[id] && matches(id)) || ids.find(matches) || clip.tasks[0].cue;
    return button('listen:'+cue,icon('Volume2')+'<span lang="de">'+esc(word)+'</span> · '+esc(gloss)+
      '<small>Hear in context</small>','wordModel');
  }
  const words=journeyScene.discoveries[chapter];
  return `<div class="discover" role="group" aria-label="Try both pictures">
    ${[0,1].map(i=>button('discover:'+i,
      '<strong lang="de">'+esc(words[i*2])+'</strong><small>'+esc(words[i*2+1])+'</small>',
      'explore','aria-pressed="'+!i+'"')).join('')}</div>`;
}
function cinema() {
  const k=state.part, c=clips[k], name=state.name?', '+state.name:'';
  root.innerHTML=`<div class="cinema"><div class="twoReels"><section class="watchColumn">
    <div class="reelTitle"><div class="tag">${icon('Clapperboard')}A1 · Chapter ${place} · ${k?'Clip '+k+' of '+(clips.length-1):'Learn with Liv'}</div>
    <h1>${esc(c.title)}</h1>
    ${unit?`<p class="target"${k?'':' lang="de"'}>${esc(k?c.sub:unit.example)}</p>`:''}</div>
    <div class="filmBox"><div id="screen"></div>
    <button id="poster" aria-busy="true" data-act="watch" aria-label="Play ${esc(c.title)}" disabled>
      ${still(k)}${icon('Play')}</button></div>${discovery()}<div class="clipFoot" id="prompt"></div>
    ${phrases(k)}<div class="between belowReel">${button('examples',icon('BookOpen')+'Examples')}
    ${button('speak',icon('Mic')+'Speaking')}</div>${LivReader.links(chapter,k)}</section>${clipList()}</div></div>`;
  function prompt() {
    const seen=state.watched[k];
    const action=!k?next('clip:1','Start clip 1'):next('game',complete(k)?'Play again':k===clips.length-1?'Play along':'Your turn');
    $('prompt').innerHTML=guide(!k?'Hallo'+name+'!':seen?'Ready to play?':'Listen with Liv',c.tip,!k?'wave':seen?'thumb':'present')+
      (seen?action:button('watch',icon('Play')+(state.positions[k]?'Continue':'Watch clip'),'primary watchAction','disabled'));
    animateLiv();
  }
  prompt();
  paintStills(root);
  if (chapter>=11) gameScene($('poster').querySelector('canvas'),k,{choice:k?undefined:0});
  mountFilm($('screen'),c.acts,k,()=>{
    state.start=true;
    state.watched[k]=true;
    save();
    prompt();
    root.querySelector('.reelList').outerHTML=clipList();
    paintStills(root.querySelector('.reelList'));
    $('prompt').querySelector('button').focus({preventScroll:true});
  });
}

function openReplay(cue,phrase=false) {
  voice.pause();
  stopFilm();
  const full=!cue;
  replay.innerHTML=`<div class="between"><h2>${full?'Full story':phrase?esc(film.glosses[cue]||clips[state.part].sub):'Listen again'}</h2>${button('close',icon('X')+' Back')}</div><div id="snippet"></div>`;
  replay.showModal();
  mountFilm($('snippet'),full?film.acts:excerpt(film.acts,cue,cue),null,()=>replay.querySelector('button').focus());
  player.phrase=phrase;
}
replay.onclose=()=>{
  stopFilm();
  if (state.view==='cinema') render();
};

function packs() {
  const sets=lesson.exercises.map((p,k)=>{
    const count=p.items.filter((_,j)=>state.practice[gameKey(k,j)]?.ok).length;
    return button('pack:'+k,`<span class="sticker c${k%5}">${count===p.items.length?icon('Check'):k+1}</span>
      <span><strong>${esc(p.title)}</strong><small>${esc(host.trans?.[p.title]||'')}</small>
      <progress value="${count}" max="${p.items.length}"></progress></span>
      <span class="total">${count}/${p.items.length}</span>${icon('ChevronRight')}`,'pack');
  }).join('');
  const done=lesson.exercises.every(p=>state.reported[p.id]);
  root.innerHTML=`<div class="reelTitle"><div class="tag">Chapter ${place} · Practise</div><h1>${done?'Geschafft!':'Pick a challenge'}</h1></div>
    <div class="packlist">${sets}</div><div class="extras">${button('speak',icon('Mic')+'Speaking')}${button('examples',icon('BookOpen')+'Examples')}</div>${LivReader.links(chapter,0)}`;
}

function speakingPrompt(item) {
  return item.cue.map(c=>c[2]).filter(Boolean).map(plain).join(' · ');
}
function languageCards() {
  const speak=state.view==='speak';
  const list=speak?lesson.speak.items:lesson.examples;
  const i=state.say, item=list[i];
  const text=speak?speakingPrompt(item):plain(item);
  const title=speak?(unit?.speaking||'Say it about yourself.'):(unit?.topic||'Listen for the ending');
  const body=speak?`<details><summary>Check your answer</summary>${esc(plain(item.say))} ${item.alt?`<p>${esc(plain(item.alt))}</p>`:''} ${button('hearAnswer',icon('Volume2'),'ib','aria-label="Hear the answer"')}</details>`
    :esc(item).replace(/\{\w+:([^}]+)\}/g,'<mark>$1</mark>');
  root.innerHTML=`<div class="exerciseWrap"><section class="panel task">
    <div class="tag">${speak?'Speaking':'Examples'} · ${i+1} of ${list.length}</div>
    ${guide(title,speak?'Say your answer aloud, then check it.':(unit?.goal||'Say the sentence with Liv. Which person does the ending fit?'))}
    <div class="exercise" lang="de">${speak?esc(text):body} ${button('hear',icon('Volume2'),'ib','aria-label="Hear the sentence"')}</div>
    ${speak?body:''}${speak&&guided()?LivHelp.how():''}<div class="between foot">${button(i?'prevCard':'home','Previous')}${i+1<list.length?next('nextCard','Next'):next('packs','Practise')}</div></section></div>`;
  animateLiv();
}
function pronounce(answer) {
  const item=lesson.speak.items[state.say];
  const text=state.view==='examples'?plain(lesson.examples[state.say]):answer?plain(item.say):speakingPrompt(item);
  if (chapter>=11) {
    const cue=Object.keys(film.glosses).find(id=>lines[id]?.url && plain(lines[id].say)===text);
    if (cue) return openReplay(cue,true);
  }
  if (!window.speechSynthesis) return notice('Speech isn’t available on this device.');
  const msg=new SpeechSynthesisUtterance(text);
  msg.lang='de-DE';
  if (chapter>=11) {
    const de=speechSynthesis.getVoices().filter(v=>/^de[-_]DE$/i.test(v.lang));
    const preferred=de.find(v=>/Google/i.test(v.name))||de[0];
    if (preferred) msg.voice=preferred;
  }
  msg.rate=.88;
  msg.onerror=e=>{if (e.error!=='interrupted' && e.error!=='canceled') notice('German speech isn’t available on this device.')};
  speechSynthesis.cancel();
  speechSynthesis.speak(msg);
}


function gameScene(canvas,part,rec) {
  const ctx=canvas.getContext('2d'), img=new Image();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const focus=['pot','carrot','apron','question','clock','shoe','drum','ticket'][part];
  const start=performance.now();
  const token=canvas.animation=Symbol();
  function draw(now) {
    if (!canvas.isConnected || token!==canvas.animation) return;
    const t=reduced?(chapter>=11?2:1):(now-start)/1000;
    if (unit) {
      journeyScene(ctx,chapter,part,t,rec.ok,rec.choice);
      if (!reduced && t<3) requestAnimationFrame(draw);
      return;
    }
    kitchen(ctx,t,rec.ok?'dance':focus);
    const i=Math.min(19,Math.floor(t*10));
    if (img.naturalWidth) ctx.drawImage(img,i%5*474,Math.floor(i/5)*345,474,345,-180,72,742,540);
    if (!reduced && img.naturalWidth && t<3) requestAnimationFrame(draw);
  }
  if (unit) return draw(start);
  img.onload=()=>draw(performance.now());
  img.src=MOVES[rec.ok?'thumb':rec.wrong?'explain':'present'];
  draw(start);
}

function currentTask() {
  const game=state.view==='game';
  const pack=game?clips[state.part]:lesson.exercises[state.pack];
  const items=game?pack.tasks:pack.items;
  const i=game?state.round:state.index;
  const key=game?gameKey(state.part,i):gameKey(state.pack,i);
  const records=game?state.games:state.practice;
  const rec=records[key]??={values:[],order:[]};
  const item=items[i];
  return {game,pack,items,i,rec,item,kind:game?item.kind:pack.type};
}
function ruleFor({kind,item,pack}) {
  if (unit) return unit.rules[pack.id]||unit.review.split(' ')[0];
  if (kind==='order' || kind==='match') return 'e09';
  if (pack.id==='t1' || pack.id==='t2') return 'e21';
  const text=typeof item==='string'?item:item.q;
  if (/öffn/i.test(text)) return 'e12';
  if (/find|red/i.test(text)) return 'e11';
  if (/arbeit|wart/i.test(text)) return 'e10';
  if (/tanz|heiß|reis/i.test(text)) return 'e13';
  if (/\b(ihr|wir|sie)\b/i.test(text)) return 'e07';
  return 'e04';
}
const caseNames={n:'Nominativ',a:'Akkusativ',d:'Dativ'};
function answerForm({pack,kind,item,rec}) {
  const input=j=>`<input type="text" aria-label="Answer ${j+1}" data-field="${j}" maxlength="256" spellcheck="false" autocomplete="off" autocapitalize="none" value="${esc(rec.values[j]||'')}" ${rec.ok?'disabled':''}>`;
  const box=t=>`<div class="exercise" lang="de">${t}</div>`;
  // A learner can resume on any question, including the middle of a dialogue.
  // Keep the reading passage, role card or word bank beside every prompt.
  const cards=pack?.before?.type==='cards' ? pack.before.items.map(card=>
    `<div class="answerBox" lang="de"><strong>${esc(card.t)}</strong><p>${esc(card.p)}</p></div>`).join('') : '';
  const context=cards+(pack?.bank?`<p lang="de"><strong>${esc(pack.bank.join(' · '))}</strong></p>`:'')+
    (pack?.subject?`<h2 lang="de">${esc(pack.subject)}</h2>`:'');
  if (kind==='cases') {
    let j=0;
    const keys=chapter===13?['n','a']:['n','a','d'];
    return box(esc(item).replace(/\{[nda]:([^}]*)\}/g,(_,text)=>{
      const i=j++;
      return `<label class="caseWord">${text}<select data-field="${i}" ${rec.ok?'disabled':''}>
        <option value="">?</option>${keys.map(key=>`<option value="${key}" ${rec.values[i]===key?'selected':''}>${caseNames[key]}</option>`).join('')}
        </select></label>`;
    }));
  }
  if (kind==='fill') {
    let j=0;
    // Article drills can put four gaps on a single line. Pick the width for
    // the entire set so a field's size never gives away an individual answer.
    const short=pack?.items?.every(text=>Array.from(text.matchAll(/\[\[(.*?)\]\]/g),
      m=>m[1].split('|').every(word=>word.length<=3)).every(Boolean));
    return context+box(esc(item).replace(/([\p{L}]*)\[\[.*?\]\]/gu,(_,stem)=>
      `<span class="${stem||short?'stem':'verb'}">${stem}${input(j++)}</span>`));
  }
  // Course choices have one or more gaps in a sentence. Film games instead
  // supply a single question object and a separate options list.
  if (kind==='choice' && typeof item==='string') {
    const groups=[];
    const sentence=item.replace(/\(\((.*?)\)\)/g,(_,options)=>{
      const j=groups.length;
      groups.push(options.split('|').sort((a,b)=>a.localeCompare(b,'de')));
      return rec.values[j]||'___';
    });
    const whole=groups.length===1 && item.startsWith('((') && item.endsWith('))');
    return context+(whole?'':`<h2 lang="de">${esc(sentence)}</h2>`)+groups.map((opts,j)=>{
      const buttons=opts.map((v,k)=>{
        const picked=rec.values[j]===v;
        return button('gap:'+j+':'+k,esc(v),picked?'selected':'',
          `data-value="${esc(v)}" aria-pressed="${picked}" ${rec.ok?'disabled':''}`);
      }).join('');
      return `${groups.length>1?`<p>Gap ${j+1}</p>`:''}<div lang="de" class="choices ${opts.some(v=>v.length>18)?'stack':''}">${buttons}</div>`;
    }).join('');
  }
  const prompt=context+(item.q||item.l ? `<h2>${esc(item.q||item.l)}</h2>` : '');
  if (kind==='type') return prompt+box(esc(item.pre||'')+' '+input(0)+esc(item.end||''));
  if (kind==='order') {
    const tiles=rec.order.map((k,j)=>button('undo:'+j,esc(item.tiles[k]),'tileWord',rec.ok?'disabled':'')).join('');
    const pool=item.tiles.map((v,k)=>[v,k]).sort(([a],[b])=>a.localeCompare(b,'de')).filter(([,k])=>!rec.order.includes(k));
    return prompt+`<div class="choices built">${tiles}${esc(item.end)}</div><div class="choices">${
      pool.map(([v,k])=>button('word:'+k,esc(v),'tileWord')).join('')}</div>`;
  }
  const options=kind==='match'?pack.items.map(it=>it.r).sort():item.options;
  return prompt+`<div class="choices ${kind==='match'?'stack':''}">${options.map((v,k)=>{
    const picked=rec.values.includes(v);
    return button('pick:'+k,esc(v),picked?'selected':'',`aria-pressed="${picked}" ${rec.ok?'disabled':''}`);
  }).join('')}</div>`;
}
function answerText({item,kind}) {
  if (kind==='cases') return item.replace(/\{([nda]):([^}]*)\}/g,(_,key,text)=>text+' ('+caseNames[key]+')');
  if (kind==='fill') return item.replace(/\[\[(.*?)\]\]/g,(_,keys)=>keys.split('|')[0]);
  if (kind==='choice' && typeof item==='string') return item.replace(/\(\((.*?)\)\)/g,(_,opts)=>opts.split('|')[0]);
  if (kind==='choice') {
    const value=item.options[item.right];
    return item.q.includes('___')?item.q.replace('___',value):value;
  }
  if (kind==='match') return item.r;
  if (kind==='select') return item.ok.join(' · ');
  return ((item.pre||'')+' '+item.ok[0]+(item.end||'')).trim();
}
function task() {
  const ctx=currentTask(), {game,pack,items,i,item,rec,kind}=ctx;
  const cue=game?item.cue:ruleFor(ctx);
  const hint=lines[item.react?.[0]];
  const title=pack.title;
  const instruction=kind==='cases'?'Choose a case for each marked group of words.':game?({order:'Tap the words in order. Tap again to undo.',choice:'Choose the correct answer.',type:'Type your answer.'})[kind]:host.trans?.[pack.instr]||pack.instr;
  const clue=game && chapter>=11 && state.part<clips.length-1 ? pack.tip : '';
  const tip=rec.wrong ? (hint?plain(hint.say):clue||instruction) : instruction;
  const firstRight=game && rec.ok && !rec.missed;
  const feedback=rec.ok?`<div class="answerBox yes" role="status"><strong>${firstRight?'Richtig! First try!':'Richtig!'}</strong><p>${esc(answerText(ctx))}</p></div>
     ${button('advance',(i+1<items.length?'Next question':game?'See results':'Finish this set')+icon('ArrowRight'),'primary full')}`:
    `${rec.wrong?`<div class="answerBox again" role="status"><strong>Try again.</strong>
       <details><summary>Show answer</summary>${esc(answerText(ctx))}</details>${hint?button('hint',icon('Volume2')+'Hear hint'):''}</div>`:''}
     <button class="primary full">Check answer</button>`;
  root.innerHTML=`<div class="${game?'verbGame':'exerciseWrap'}">
    ${game?`<div class="gameScene"><canvas width="1040" height="585" aria-label="Liv · ${esc(film.start.title)}" role="img"></canvas></div>`:''}
    <section class="panel task">
    <div class="between"><div class="tag">${game?'Game':'Practise'} · ${i+1} of ${items.length}</div>
    ${button(game?'home':'packs',icon('ListChecks')+(game?'Your clips':'All exercises'))}</div>
    ${game?`<h2>${esc(title)}</h2><p>${esc(tip)}</p>`:guide(title,tip,rec.ok?'thumb':rec.wrong?'explain':'your')}
    <div class="taskHelp">${rec.ok||!guided()?'':LivHelp.how()}${guided()?LivHelp.button():''}${button('replay:'+cue,icon('RotateCcw')+'Replay the rule')}</div>
    <form id="answer" class="${kind}">${answerForm(ctx)}${feedback}</form>
    <div class="between foot">${button('back',icon('ChevronLeft')+'Previous')}${rec.ok?'':button('advance','Skip for now'+icon('ChevronRight'))}</div>
  </section></div>`;
  if (game) gameScene(root.querySelector('.gameScene canvas'),state.part,rec);
  else animateLiv();
  root.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>{
    rec.values[+el.dataset.field]=el.value;
    save();
  });
  $('answer').onsubmit=e=>{e.preventDefault();check(ctx)};
}
// What "How does this work?" needs to know about the open exercise. The solution stays on this page (help.js).
const guided=()=>!!window.LivStep?.has(chapter);
function helpTask() {
  if (state.view==='speak') {
    const item=lesson.speak.items[state.say], said=[item.say,item.alt].filter(Boolean).map(plain);
    return {chapter,kind:'speak',answers:said,line:said.join(' '),question:speakingPrompt(item)};
  }
  if (!['game','practice'].includes(state.view)) return {chapter,kind:'home'};
  const ctx=currentTask(), {item,kind,rec}=ctx, at={chapter,solved:!!rec.ok,question:item.q||item.l||ctx.pack.title};
  const text=typeof item==='string'?item:item.q||'', gap=/\[\[(.*?)\]\]|\(\((.*?)\)\)/g;
  if (kind==='fill' || kind==='choice') {
    if (typeof item!=='string') return {...at,kind:'select',answers:[item.options[item.right]],line:answerText(ctx),sentence:text.includes('___')?text:null,choices:item.options};
    // An ending belongs to its word: arbeit + et.
    const answers=Array.from(item.matchAll(/([\p{L}]*)(?:\[\[(.*?)\]\]|\(\((.*?)\)\))/gu),([,stem,a,b])=>(a?a.split('|'):[b.split('|')[0]]).flatMap(x=>stem?[stem+x,x]:[x])).flat();
    const groups=Array.from(item.matchAll(/\(\((.*?)\)\)/g),m=>m[1].split('|').sort((a,b)=>a.localeCompare(b,'de')));
    return {...at,kind:kind==='fill'?'type':'select',answers,line:answerText(ctx),sentence:item.replace(gap,'___'),choices:groups.length===1?groups[0]:null};
  }
  if (kind==='order') return {...at,kind:'build',answers:item.ok,line:item.ok[0],choices:item.tiles};
  // pool and pairs only keep the made-up example away from this page's own questions and answers (help.js).
  if (kind==='match') return {...at,kind,answers:[item.r],line:item.r,pool:ctx.pack.items.flatMap(it=>[it.l,it.r])};
  if (kind==='cases') {
    const text=item.replace(/\{[nda]:([^}]*)\}/g,'$1'), pairs=Array.from(item.matchAll(/\{([nda]):([^}]*)\}/g),m=>[m[2],caseNames[m[1]]]);
    return {...at,kind,answers:pairs.map(p=>p.join(' ')),pairs,line:'',sentence:text,pool:[text]};
  }
  if (kind==='select') return {...at,kind,how:'More than one answer can fit. Look at each one, then tap all that are right.',answers:item.ok,choices:item.options};
  return {...at,kind:'type',answers:item.ok,line:answerText(ctx),sentence:/\p{L}/u.test((item.pre||'')+(item.end||''))?((item.pre||'')+' ___'+(item.end||'')).trim():null};
}
let noticeTimer;
function notice(text) {
  $('toast').textContent=text;
  $('toast').hidden=false;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('toast').hidden=true,2500);
}
function check({game,kind,pack,items,item,i,rec}) {
  if (rec.ok) return;
  let row=rec.values.slice();
  if (kind==='order') {
    if (rec.order.length!==item.tiles.length) return notice('Use every word.');
    row=[rec.order.map(k=>item.tiles[k]).join(' ')];
  }
  if (kind==='fill' || kind==='type') row=Array.from(root.querySelectorAll('[data-field]'),el=>el.value.trim());
  if (kind==='cases') row=Array.from(root.querySelectorAll('[data-field]'),el=>el.value);
  if (!game && kind==='choice') row=Array.from(item.matchAll(/\(\((.*?)\)\)/g),(_,j)=>rec.values[j]);
  if (!row.length || Array.from(row).some(v=>!v)) return notice('Answer first, or tap “Skip for now”.');
  voice.pause();
  if (game) {
    const clean=s=>s.normalize('NFC').toLowerCase().replace(/[.,!?;:„“"'»«]/g,' ').replace(/\s+/g,' ').trim();
    rec.ok=kind==='choice'?row[0]===item.options[item.right]:
      item.ok.some(a=>clean(a)===clean(row[0]));
  } else {
    const result=host.check(state.pack,i,row);
    if (!result) return notice('Please reopen the chapter.');
    rec.first??=row;
    rec.ok=result.score===result.total;
    if (rec.ok && !state.reported[pack.id]) {
      const records=items.map((_,j)=>state.practice[gameKey(state.pack,j)]);
      if (records.every(r=>r?.ok && r.first) && host.submit(pack.id,records.map(r=>r.first))) {
        state.reported[pack.id]=true;
      }
    }
  }
  rec.wrong=!rec.ok;
  if (rec.wrong) rec.missed=true;
  save();
  task();
  LivTutor.tell(rec.ok?'solved':'mistake',rec.ok?{at:LivTutor.here,first:!rec.missed}:{at:LivTutor.here,chose:row.join(' · ')});
  root.querySelector('[data-act="advance"], [data-field], .choices button')?.focus({preventScroll:true});
}

function results() {
  const k=state.part,c=clips[k];
  const misses=c.tasks.filter((_,i)=>state.games[gameKey(k,i)].missed);
  const more=k+1<clips.length;
  root.innerHTML=`<div class="exerciseWrap"><section class="panel pad">
    <div class="tag">${esc(c.title)}</div>
    ${guide('Gut gemacht!',`You got ${c.tasks.length-misses.length} of ${c.tasks.length} right on your first try.`,'thumb')}
    ${misses.length?button('replay:'+misses[0].cue,icon('RotateCcw')+'Review a tricky part'):''}
    <div class="between foot">${button('game','Play again')}${more?next('clip:'+(k+1),'Next clip'):next('packs','Practise')}</div>
  </section>${LivReader.links(chapter,k)}</div>`;
  animateLiv();
}

const following=()=>host.following??host.chapters[host.chapters.findIndex(c=>c.number===chapter)+1];
// The recordings of an earlier chapter, for its scene that comes back here.
async function recordings(number) {
  const cues=await host.recordings?.(number);
  return cues && Object.fromEntries(Object.entries(cues).filter(([id])=>/^a1-k\d+-en-long\|/.test(id)).map(([id,line])=>[id.split('|')[1],line]));
}
function render() {
  window.LivReader?.leave();
  window.LivStep?.leave();
  stopFilm();
  voice.pause();
  window.speechSynthesis?.cancel();
  $('toast').hidden=true;
  $('avatar').innerHTML=state.name?esc(Array.from(state.name)[0].toUpperCase()):icon('PencilLine');
  const exercise=['packs','practice'].includes(state.view);
  const front=state.view==='cinema'&&!(window.LivStep?.has(chapter)&&state.film);
  $('nav').innerHTML=button(front?'level':'home',icon('ChevronLeft')+(front?'Chapters':'Chapter '+place),'nav out')+button('home',icon('Route')+'My journey','nav'+(exercise?'':' picked'))+
    button('packs',icon('PencilLine')+'Practise','nav'+(exercise?' picked':''))+
    button('contents',icon('BookOpen')+'Course content','nav');
  const reader=()=>LivReader.mount(chapter,root,state,save,part=>go('cinema',{part}),window.LivStep?.has(chapter)?LivStep.artwork:unit?{still,paintStills}:null);
  const guided=window.LivStep?.has(chapter);
  const home=()=>guided&&!state.film?LivStep.mount({root,state,save,chapter,lines,icon,esc,notice,visuals,callActive:()=>!!tutor?.running,place,following:following(),later:host.later,back:host.back,recordings}):cinema();
  const views={reader,cinema:home,game:task,results,packs,practice:task,examples:languageCards,speak:languageCards};
  if (guided) {
    LivHelp.setup({chapter,number:place,esc,icon,lines,picture:LivStep.picture,quiet:()=>{LivStep.quiet();LivReader.pause();voice.pause();window.speechSynthesis?.cancel()},notice});
    LivHelp.from(helpTask);
    LivTutor.connect(LivHelp.desk(state.view,{home:()=>go('cinema',{film:false})}));
  }
  views[state.view]();
  root.focus({preventScroll:true});
  scrollTo(0,0);
  tutor?.refresh();
}
// Where the learner is, for feedback (../feedback.mjs, added by the course page). spot reopens the same place.
window.livPause=()=>{player?.api?.B.setPaused(true);voice.pause();window.speechSynthesis?.cancel();window.LivStep?.quiet();window.LivReader?.pause();};
window.livSpot=()=>{
  const v=state.view, text=sel=>root.querySelector(sel)?.textContent.replace(/\s+/g,' ').trim()||'';
  if (v==='cinema' && window.LivStep?.has(chapter) && !state.film) return LivStep.where();
  const names={cinema:'Film',reader:'Read and listen',game:'Play along',results:'Play along results',packs:'Practise',practice:'Practise',examples:'Examples',speak:'Speaking'};
  const at={cinema:[state.part],game:[state.part,state.round],results:[state.part],practice:[state.pack,state.index],examples:[state.say],speak:[state.say]}[v]||[];
  const position=player?.api?.B.feedbackPosition?.();
  const item={cinema:`Clip ${state.part+1}`,game:`Clip ${state.part+1} · task ${state.round+1}`,results:`Clip ${state.part+1}`,
    practice:`Set ${state.pack+1} · task ${state.index+1}`,examples:`Card ${state.say+1}`,speak:`Card ${state.say+1}`}[v];
  return {section:names[v]||v,item,label:['cinema','game','results'].includes(v)?clips[state.part]?.title:v==='practice'?lesson.exercises[state.pack]?.title:text('h1, h2'),
    text:v==='reader'?text('[lang=de]'):v==='cinema'?'':text('[lang=de], .panel h2, .panel p'),
    spot:[v==='cinema'?'film':v,...at].join('.'),
    time:position?position.ms/1000:undefined,version:position?'a1-film · '+position.part+' '+position.index:undefined};
};
function go(view, update={}) {
  Object.assign(state,update,{view,start:true});
  save();
  render();
}
const settings=$('settings');
settings.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  state.name=$('firstName').value.trim().split(/\s+/)[0];
  settings.close();
  save();
  render();
};
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const [act,arg]=el.dataset.act.split(':'), n=+arg;
  switch (act) {
    case 'study':
      if(!window.LivStories[chapter])return;
      LivReader.select(chapter,state,arg);
      return go('reader');
    case 'settings':
      window.LivReader?.pause();
      if (player?.api?.S.mode==='watch') player.api.B.setPaused(true);
      voice.pause();
      $('firstName').value=state.name||'';
      $('confirmRestart').hidden=true;
      settings.querySelector('[data-act="restart"]').textContent='Restart chapter';
      return settings.showModal();
    case 'cancelSettings': return settings.close();
    case 'restart':
      if ($('confirmRestart').hidden) {
        $('confirmRestart').hidden=false;
        el.textContent='Confirm restart';
        return;
      }
      visuals?.dispose();
      visuals = startVisuals?.();
      state={...fresh(),name:state.name};
      settings.close();
      save();
      return render();
    case 'contents': return host.content();
    case 'level': return host.level();
    case 'following': return host.openChapter(following().number);
    case 'retry': if (replay.open) replay.close(); else render(); return;
    case 'home': if(state.steps)state.steps.open=null; return go('cinema',{film:false});
    case 'film': return go('cinema',{film:true,part:0});
    case 'clip': return go('cinema',{part:n});
    case 'discover': {
      const poster=$('poster');
      if (!poster || poster.hidden) return;
      root.querySelectorAll('.explore').forEach(btn=>btn.setAttribute('aria-pressed',String(btn===el)));
      gameScene(poster.querySelector('canvas'),0,{choice:n});
      return;
    }
    case 'watch': {
      const B=player?.api?.B;
      if (B) B.$(B.S.mode==='watch'?'play':'goWatch').click();
      return;
    }
    case 'close': return replay.close();
    case 'full': return openReplay();
    case 'phrase': case 'listen': return openReplay(arg,true);
    case 'replay': return openReplay(arg);
    case 'examples': case 'speak': return go(act,{say:0});
    case 'hear': case 'hearAnswer': return pronounce(act==='hearAnswer');
    case 'nextCard': case 'prevCard': return go(state.view,{say:state.say+(act==='nextCard'?1:-1)});
    case 'game': {
      const k=state.part, at=pending(k);
      if (at<0) clips[k].tasks.forEach((_,i)=>delete state.games[gameKey(k,i)]);
      return go('game',{round:Math.max(0,at)});
    }
    case 'packs': return go('packs');
    case 'pack': {
      const at=lesson.exercises[n].items.findIndex((_,i)=>!state.practice[gameKey(n,i)]?.ok);
      return go('practice',{pack:n,index:Math.max(0,at)});
    }
  }
  if (!['game','practice'].includes(state.view)) return;
  const {game,item,pack,kind,rec,i,items}=currentTask();
  if (act==='advance' || act==='back') {
    const at=i+(act==='advance'?1:-1);
    if (at<0) return go(game?'cinema':'packs');
    if (at>=items.length) return go(game?'results':'packs');
    return go(state.view,game?{round:at}:{index:at});
  }
  if (rec.ok) return;
  if (act==='hint') {
    voice.src=lines[item.react[0]].url;
    voice.play().catch(()=>notice('Read Liv’s hint above.'));
    return;
  }
  if (act==='word') rec.order.push(n);
  if (act==='undo') rec.order.splice(n,1);
  if (act==='gap') rec.values[n]=el.dataset.value;
  if (act==='pick') {
    const value=kind==='match'?pack.items.map(it=>it.r).sort()[n]:item.options[n];
    rec.values=kind!=='select'?[value]:rec.values.includes(value)?rec.values.filter(v=>v!==value):[...rec.values,value];
  }
  rec.wrong=false;
  save();
  task();
  root.querySelector(`[data-act="${el.dataset.act}"]`)?.focus({preventScroll:true});
});
document.addEventListener('visibilitychange',()=>{
  if (!document.hidden) return;
  player?.api?.B.setPaused(true);
  voice.pause();
  window.speechSynthesis?.cancel();
});
