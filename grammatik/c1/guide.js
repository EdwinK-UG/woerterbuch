// A C1 chapter as a guided lesson, in the rhythm of A1: an overview of the sections, then one concept at a time. Every
// concept goes the same way:
//   1 watch       the film's own section, one idea after the other (beats.js); the film waits after each
//   2 understand  how it works: new sentences of our own that build the idea up, one line after the other (explain.js)
//   3 remember    the rule, with sentences of the film to hear
//   4 say it      one sentence to repeat
//   5 practise    a question, the film's own exercises, the chapter's graded exercises
// The learner decides when to go on, and every step can be opened directly. The film, its sentences and exercises are
// private and come with the chapter; concepts.js and steps.js only point to them.
(() => {
'use strict';

const noBonus = new Set([414,415,417,419,429,432,440,445,467,483]);
function sequence(n, exercises, en) {
  const points = window.C1Concepts[n], built = window.C1Explain?.[n] || [];
  const other = new Set(exercises.filter(x=>x.graded!==false).map(x=>x.id));
  const scenes = [{title:en?'Opening scene':'Einstieg', tasks:[]}];
  for (const [k, [title, question, ids, hint, rule, example]] of points.entries()) {
    scenes.push({title, question, hint, rule, example, built:built[k], tasks:ids.filter(id=>other.delete(id))});
  }
  const review = en ? ['Common mistakes','Memory aid','Summary'] : ['Typische Fehler','Merkhilfe','Zusammenfassung'];
  if (!noBonus.has(n)) review.push(en?'Bonus tip':'Zusatztipp');
  for (const title of review) scenes.push({title,tasks:[]});
  scenes.push({title:en?'Further practice':'Weiterüben',tasks:[...other],last:true});
  return scenes;
}

// Include the film’s final invitation to practise. Learners can jump over it like any other clip.
function plan(n, scenes, opening=false) {
  const S = window.C1Steps[n] || {r:[],e:[],s:[]}, used = new Set(S.r.flat());
  return scenes.map((scene, i) => {
    const steps = [{kind:'watch'}];
    if (!i && opening) steps.unshift({kind:'intro'});
    if (scene.question) {
      if (scene.built) steps.push({kind:'how'});
      steps.push({kind:'keep', examples:S.e[i-1]||[]});
      if (S.s[i-1]) steps.push({kind:'say', span:S.s[i-1]});
      steps.push({kind:'ask'});
      for (const k of S.r[i-1]||[]) steps.push({kind:'round', k:k-1});
    }
    if (scene.last) for (let k=1;k<=(S.n||10);k++) if (!used.has(k)) steps.push({kind:'round', k:k-1});
    for (const id of scene.tasks) steps.push({kind:'task', id});
    if (scene.last) steps.push({kind:'end'});
    return steps;
  });
}

// The steps of a section in five parts, the same in every section. Each part names its steps.
const PHASES = [['watch',['intro','watch']],['how',['how']],['keep',['keep']],['say',['say']],['round',['ask','round','task','end']]];
const phaseOf = kind => PHASES.findIndex(([,kinds])=>kinds.includes(kind));

function clipSource(n) {
  const prefix = 'k'+n+([439,482].includes(n)?'b':'');
  return prefix+(n===413?'-film':'-en-long')+'|data|-';
}

// The sentences and exercises of a chapter's film, whatever kind of film it is.
function script(n, audio) {
  const key = clipSource(n), prefix = key.split('|')[0]+'|', say = audio?.[key]?.say;
  if (!say) throw Error('Missing film');
  const film = JSON.parse(say), {bare} = window.C1Rounds, lines = new Map();
  for (const [id, cue] of Object.entries(audio)) {
    const [, line, who] = id.startsWith(prefix) ? id.split('|') : [];
    if (line && line!=='data' && cue.say) lines.set(line, {who, text:cue.say, seconds:cue.seconds, gloss:film.lines?.[line]?.gloss || film.glosses?.[line] || '', url:cue.url});
  }
  if (film.film?.caps) for (const [id, l] of Object.entries(film.lines||{})) lines.set(id, {who:l.who, text:l.text, gloss:l.gloss||''});
  const line = id => typeof id==='number' ? {who:film.film.caps[id].who, text:film.film.caps[id].h, gloss:film.film.caps[id].g||''} : lines.get(id);
  const names = film.sections || film.titleList || film.film?.sect?.map(x=>x.t) || film.acts?.map(x=>x.name) || [];
  return {
    film, line, rounds:window.C1Rounds.read(film), ideas:window.C1Beats?.split(n, film, line) || [],
    names:names.map(x=>String(x).replace(/^(Opening|Step \w+):\s*/,'').replace(/^\p{Ll}/u,x=>x.toUpperCase())),
    // the same sentence with the colours of the film
    marked([id, part=-1]) { const l = line(id); return l ? part<0 ? l.text : [...l.text.matchAll(/\{de:([^}]*)\}/g)][part]?.[1] || '' : ''; },
    sentence([id, part=-1, from, to]) {
      const l = line(id); if (!l) return null;
      const text = part<0 ? l.text : [...l.text.matchAll(/\{de:([^}]*)\}/g)][part]?.[1];
      return text ? {de:bare(text).replace(/\s*[,;:–]$/,'').replace(/^(\p{Lu}.*\s.*\s.*[^.!?…“])$/u,'$1.'), en:part<0 && l.who!=='narrator' ? bare(l.gloss) : '', who:l.who, span:[id,from,to]} : null;
    }
  };
}

// The instructions describe the control. The worked example belongs to the grammar being practised.
const HOW = {
  choice:['Choose the option that fits. You can try again after the feedback.',
    'Wähle die passende Antwort. Nach der Rückmeldung kannst du es erneut versuchen.'],
  order:['Tap the parts in order. Tap a part again to put it back.',
    'Tippe die Teile der Reihe nach an. Tippe erneut, um ein Teil zurückzulegen.'],
  type:['Write the whole sentence the way the task asks. Capital letters and commas count.',
    'Schreib den ganzen Satz so, wie die Aufgabe es verlangt. Großschreibung und Kommas zählen.'],
  fill:['Write the missing word in each gap. If there is a word in brackets, put it into the right form. Then tap “Prüfen”.',
    'Schreib in jede Lücke das fehlende Wort. Steht ein Wort in Klammern, bring es in die richtige Form. Tippe dann auf „Prüfen“.'],
  match:['Find the part that belongs to each line and choose its letter. Then tap “Prüfen”.',
    'Suche zu jeder Zeile den passenden Teil und wähle seinen Buchstaben. Tippe dann auf „Prüfen“.'],
  select:['Select the option or options requested in the instructions.',
    'Kreuze so viele Antworten an, wie in der Aufgabe verlangt.'],
  cases:['Tap a marked part until it shows the right case. Then tap “Prüfen”.',
    'Tippe einen markierten Teil so oft an, bis der richtige Fall dasteht. Tippe dann auf „Prüfen“.'],
  free:['Write your own sentences. There is no single right answer, so this one isn’t graded.',
    'Schreib eigene Sätze. Es gibt nicht nur eine richtige Lösung, deshalb wird hier nicht bewertet.'],
};

// Some rounds practise just one contrast from a longer explanation. Numbers refer to the original
// film, so moving an exercise in the guide never changes the example it uses.
function exampleFor(n,scene,step,en,secret){
  const model=step.kind==='round' && window.C1Steps[n]?.models?.[step.k+1];
  let german=model||scene.example, note=scene.rule, lang='de', before='';
  if(+n===407){
    const round=step.kind==='round'?step.k+1:0;
    if(round===1||step.id==='ga7-uwritten'){
      before='Nora: „Ich kann nicht schwimmen.“';
      german='Paul: „Ich kann auch nicht schwimmen.“';
      note=en?'Paul agrees with Nora. He keeps “nicht” and puts “auch” just before it.':'Paul stimmt Nora zu. Er behält „nicht“ und setzt „auch“ direkt davor.';
      lang=en?'en':'de';
    }else if(round===2){
      before='Nora: „Ich habe kein Fahrrad.“';
      german='Paul: „Ich habe auch kein Fahrrad.“';
      note=en?'The noun is negated with “kein”. To say the same is true for Paul, put “auch” before “kein”.':'„Kein“ verneint das Nomen. Für Paul gilt das Gleiche. Deshalb steht „auch“ vor „kein“.';
      lang=en?'en':'de';
    }else if(round===3||round===4||['ga7-u1','ga7-u2','ga7-u3'].includes(step.id)){
      german='Wir haben gestern wegen der Hitze auch im Garten gegessen.';
      note=en?'Here “auch” applies to the whole statement. Time and reason come before it, manner and place after it.':scene.rule;
      lang=en?'en':'de';
    }else if(round===5){
      german='Der Chor probt nicht nur montags. Er probt auch donnerstags.';
    }else if(round===8){
      german='Ausgerechnet am ersten Urlaubstag wurde ich krank.';
      note=en?'“Ausgerechnet” singles out a particularly unfortunate coincidence.':'„Ausgerechnet“ hebt einen besonders ungünstigen Zufall hervor.';
      lang=en?'en':'de';
    }
  }
  if(!german || window.LivGuard?.leaks(before+' '+german,secret))return null;
  return {before,german,note:note||'',lang};
}

const plain=s=>String(s||'').replace(/\{\w+:([^}]*)\}/g,'$1').replace(/<[^>]*>/g,'').replace(/\s+/g,' ').trim();

// What Liv may know of the lesson: teaching material only, never the learner's inputs, the key of a question, a
// solution, grades, the profile or a signed address. sentences(i) gives the film's example sentences of section i.
function lessonContext(c,scenes,index,step,sentences=()=>[]) {
  const title='C1 · '+plain(c.title), scene=scenes[index], summary=plain(c.intro).slice(0,340);
  const rule=scene.rule||summary||scene.title, task=step?.title?plain(step.title).slice(0,55):'';
  const doing=step?.solved?'Der Lernende hat die Übung gerade gelöst.':{intro:'Der Lernende sieht den Kurzfilm zum Einstieg.',watch:'Der Lernende sieht den Film dazu.',how:'Der Lernende liest, wie es funktioniert.',home:'Der Lernende sieht die Übersicht des Kapitels.',keep:'Der Lernende liest die Regel.',say:'Der Lernende hört und spricht einen Satz nach.',end:'Das Kapitel ist zu Ende.'}[step?.kind];
  const focus=('C1 · '+scene.title+' · '+(doing??(task?'Übung „'+task+'“. ':'Der Lernende löst eine Übung. ')+'Gib nur einen Hinweis mit einem neuen Beispiel.')+' '+title).slice(0,229);
  const clips=scenes.map((s,i)=>{
    // Liv's two boards of a section: the rule with sentences of the film, and the idea built up line by line (explain.js).
    const said=s.question?sentences(i):[], [,idea,...lines]=s.built||[], keep={kind:'keep',rule:s.rule||(i?s.title:summary||s.title),rows:said.length?said.map(x=>[x.de]):[[s.title]],
      ...(lines.length&&{more:{t:s.title,p:idea,rows:lines.map(([de,,note])=>[de,'','',,note])}})};
    return {en:s.title,de:s.title,steps:[...said.map(x=>({kind:'say',de:x.de,en:x.en||'',shot:'',who:x.who==='narrator'?'':x.who||''})),keep]};
  });
  const rows=scenes.map((s,i)=>[title.slice(0,60),s.title,[],i===index?[rule,...sentences(i).map(x=>x.de)].join(' '):s.title,'scene']);
  return {title,focus,steps:{title:title.replace('C1','C1, an advanced learner'),clips},rows};
}

let garden;
function loadGarden(){
  return garden??=new Promise((resolve,reject)=>{
    window.LIVMODEL=new URL(window.DK_LIV_MODEL || 'grammatik/liv/liv.vrm',document.baseURI).href;
    const script=document.createElement('script');
    script.src='grammatik/mit-liv/liv/garden.js';
    script.onload=()=>resolve(Garden);
    script.onerror=()=>{garden=null;reject(Error('Liv portrait unavailable'));};
    document.head.append(script);
  });
}

// Liv's window stays open while the learner goes through the chapter; she asks for what is on the page when she needs it.
function attachTutor({root,signal,config,pause,secret,notice,context,here,failText}) {
  const trigger=root.querySelector('.lh-talk'), ears=new Set();
  let panel, loading;
  const tutor={
    get here(){return here();},
    on(f){ears.add(f);return ()=>ears.delete(f);},
    lesson:()=>({cards:new Map(),rows:context().rows}),
    leaks:text=>{const s=secret();return s?window.LivGuard?.leaks(text,s)??false:false;}
  };
  async function connect(){
    const [voice,service]=await Promise.all([config(), import('../mit-liv/live-call.mjs?v=19')]);
    if(signal.aborted)return;
    if(!voice)throw Error('Voice unavailable');
    panel=service.install(voice,{root,title:context().title,signal,notice,pause,garden:loadGarden,tutor,
      // An open exercise is described by live-call.mjs itself (screenOf), from what here() says about it.
      example:()=>{const x=here().exercise;return x&&!x.solved?'':context().focus;}, boards:()=>({chapter:context().n,level:'C1',steps:context().steps})});
    panel.show();
  }
  trigger.onclick=()=>{
    pause();
    if(panel){panel.show();return;}
    if(loading)return;
    trigger.disabled=true;
    loading=connect().catch(()=>notice(failText)).finally(()=>{loading=null;trigger.disabled=false;});
  };
  return {stop:()=>panel?.stop(), moved(){for(const f of ears)f({type:'step'});}};
}

function mount(o) {
  const {view,c,chapter,en,H,icon,home,renderExercise,passed}=o;
  const T=(a,b)=>en?a:b, paint=()=>o.icons?.();
  const controller=new AbortController(),{signal}=controller;
  const scenes=sequence(c.n,c.exercises,en), steps=plan(c.n,scenes,o.opening);
  const base='#/g/'+c.n, clip=i=>base+'/learn-clip-'+i, task=id=>base+'/learn-try-'+id;
  const exs=c.exercises.filter(x=>x.graded!==false);
  const onward=o.chapters[o.chapters.findIndex(x=>x.n===c.n)+1];
  const button=(url,text,attr='')=>`<a class="btn sm" href="${url}" ${attr}>${text}</a>`;
  const rich=s=>H(String(s??'')).replace(/\{de:([^{}]*)\}/g,'<i lang="de">$1</i>').replace(/\{\w+:([^{}]*)\}/g,'<b lang="de">$1</b>').replace(/\{\w+:([^{}]*)\}/g,'$1');
  // which sections are done and where the learner stopped: on this device, per learner, until the level is reset
  const way=(()=>{
    const KEY='dk-c1-way', mine=o.user||'guest', read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{};}catch{return {};}};
    const own=()=>{const x=read()[mine]?.[c.n]; return x&&x.t>(o.since?.()||0)?x:{done:[]};};
    return {own, save(change){const all=read(); (all[mine]??={})[c.n]={...own(),...change,t:Date.now()}; try{localStorage.setItem(KEY,JSON.stringify(all));}catch{/* private mode */}}};
  })();
  const complete=(s,k=scenes.indexOf(s))=>s.tasks.length>0?s.tasks.every(passed):way.own().done.includes(k);
  const LIV=`<button class="btn sm lh-talk" type="button"><img src="assets/journey/liv.webp" alt="">${T('Talk to Liv','Mit Liv sprechen')}</button>`;
  view.innerHTML=`<article class="gr-ch focused-lesson c1-guide">
    <div class="cg-tools">
      ${button(home,icon('arrow-left')+`<span>${T('Today','Heute')}</span>`,`aria-label="${T('Back to Today','Zur Startseite')}"`)}
      ${button(base+'/learn',icon('layers')+`<span>${T('All sections','Alle Abschnitte')}</span>`,'data-sections')}
      ${LIV}
    </div>
    <div class="cg-home"></div>
    <div class="cg-head">
      <label class="cg-jump"><span></span>${icon('chevron-down')}<select data-clip aria-label="${T('Jump to a section','Zum Abschnitt springen')}">
        ${o.opening?`<option value="0.0">${T('Short film','Kurzfilm')} · ${H(o.opening.title)}</option>`:''}
        ${scenes.map((s,k)=>`<option value="${k}.${steps[k].findIndex(x=>x.kind==='watch')}">${k+1} · ${H(s.title)}</option>`).join('')}
      </select></label>
      <h1 lang="de" tabindex="-1"></h1>
      <nav class="cg-way" aria-label="${T('Steps of this section','Schritte in diesem Abschnitt')}"></nav></div>
    <p data-status role="status"></p>
    <div class="cg-main">
      <div class="cg-film"><div class="cg-wait"><span class="spin"></span><span>${T('Loading the film …','Der Film wird geladen …')}</span></div></div>
      <div class="cg-body" aria-live="off"></div>
    </div>
    <div class="cg-nav"><button class="btn" type="button" data-back>${icon('arrow-left')} ${T('Back','Zurück')}</button>
      <button class="btn primary" type="button" data-focus-next></button></div>
  </article>`;
  const root=view.querySelector('.c1-guide'), $=sel=>root.querySelector(sel);
  const body=$('.cg-body'), filmBox=$('.cg-film'), main=$('.cg-main'), nextBtn=$('[data-focus-next]'), backBtn=$('[data-back]');
  const notice=t=>{$('[data-status]').textContent=t||'';};

  let offOpening=null;
  const pause=()=>{player?.pause(); $('[data-opening]')?.pauseOpening?.();};
  let i=-1, j=0, atHome=false, story=null, film=null, player=null, lost=false, standing=-1, secret=null, turn=0, tutor=null, open=null;
  let idea=-1, heard=false, told=1;   // the idea of the film that is on (-1: not started), if it has been heard, and how much of the explanation is open
  const ready=()=>!signal.aborted;
  // the chapter's private film: sentences and exercises at once, the picture as soon as it can be drawn
  const loaded=o.audio().then(a=>{story=script(c.n,a);}).catch(()=>{story=null;});
  if(c.n===413){main.dataset.film='clock';}   // its words stand below the picture
  else if(!/(^|\/)c1\//.test(o.film)){main.dataset.film='scene';}   // a character scene has its caption and buttons below
  const sentences=k=>story&&scenes[k].question?(window.C1Steps[c.n]?.e[k-1]||[]).map(story.sentence).filter(Boolean):[];

  const NAMES={intro:T('Short film','Kurzfilm'),watch:T('Watch','Ansehen'),how:T('Understand','Verstehen'),keep:T('Remember','Merken'),say:T('Say it','Sprechen'),ask:T('Your turn','Du bist dran'),round:T('Practise','Üben'),task:T('Exercise','Übung'),end:T('Done','Geschafft')};
  const PEOPLE={lena:'Lena',anton:'Meister Anton',opa:'Opa Sepp',huber:'Frau Huber',berger:'Herr Berger',adler:'Frau Adler',liv:'Liv',max:'Max',jonas:'Jonas',selin:'Selin',kato:'Kato'};
  const who=x=>PEOPLE[x]||'';

  // ---------- the film
  const hasPicture=step=>!['intro','task','end'].includes(step.kind);
  const stage=()=>film?.size(main.dataset.kind!=='watch');
  // on a phone the bar with Back and Next would cover the buttons of a playing film: the page moves up just enough
  function reveal(){
    if(main.dataset.kind!=='watch'||film.frame.classList.contains('werk-max'))return;
    const f=filmBox.getBoundingClientRect(), by=Math.min(f.bottom-Math.min($('.cg-nav').getBoundingClientRect().top,innerHeight),f.top);
    if(by>0)scrollBy({top:Math.ceil(by),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  function startFilm(index){
    filmBox.classList.add('busy');
    film=window.C1Film.open({holder:filmBox,src:o.film,title:c.title,signal,index,audio:o.audio,sound:id=>story?.line(id),
      onTouch:()=>tutor?.stop(), onClick:reveal,texts:{play:'▶ '+T('Play clip','Clip starten'),again:'▶ '+T('Watch again','Noch einmal'),seek:T('Seek in this clip','Im Clip springen'),seeking:T('Seeking…','Suche…')},
      onIdea(k,state){ if(ready()&&watching()){ if(state==='play'){ if(k!==idea||heard){idea=k;heard=false;read();} } else {idea=k;over();} } },
      onDone(){ if(ready()&&watching()){ idea=Math.max(idea,ideas().length-1); over(); notice(''); } }});
    standing=index;
    film.ready.then(p=>{ if(!ready())return; player=p; p.pace?.(pace); filmBox.classList.remove('busy'); filmBox.classList.add('there'); stage(); o.ready(film.frame); picture(); },
      ()=>{ if(!ready())return; lost=true; nextText(); filmBox.classList.remove('busy'); filmBox.innerHTML=`<p class="cg-lost">${T('The film can’t load right now. You can go on with the exercises.','Der Film kann gerade nicht geladen werden. Du kannst mit den Übungen weitermachen.')} <button class="btn sm" type="button">${T('Try again','Noch einmal')}</button></p>`; filmBox.querySelector('button').onclick=()=>location.reload(); });
  }
  // brings the picture of the open step onto the stage
  let drawn=0;
  async function picture(){
    const step=steps[i][j], me=++turn;
    if(!player||atHome||!hasPicture(step)){ player?.pause(); return; }
    player.pause(); player.bare(step.kind!=='watch'); stage(); drawn=film.frame.clientWidth;
    const waiting=setTimeout(()=>{if(me===turn)filmBox.classList.add('busy');},200);
    try{
      if(step.kind==='round'){ standing=-1; await player.round(step.k); return; }
      if(standing!==i||step.kind==='watch'){ standing=i; await player.part(i); }
      if(me!==turn||!ready())return;
      if(step.kind==='watch'){ await loaded; if(me!==turn||!ready())return; player.ideas?.(ideas()); if(idea>=0)play(idea); }
      const span=step.kind==='say'?step.span:step.kind==='watch'?null:step.examples?.[0]||steps[i].find(s=>s.examples)?.examples[0];
      if(span){ await player.still([span[0],span[2],span[3],story?.sentence(span)?.de]); if(me!==turn||!ready())return; }
      if(step.kind==='watch'&&scenes[i+1])player.ahead(i+1);
    }catch{ if(me===turn&&ready())notice(T('This clip can’t load right now. Check your connection and try again.','Dieser Clip kann gerade nicht geladen werden. Prüfe die Verbindung und versuche es noch einmal.')); }
    finally{ clearTimeout(waiting); if(me===turn)filmBox.classList.remove('busy'); }
  }
  function hear(x,button,slow){
    if(!player)return; tutor?.stop();
    for(const b of body.querySelectorAll('.on'))b.classList.remove('on');
    button.classList.add('on'); turn++; filmBox.classList.remove('busy');
    const at=turn; player.line(x.span,slow,x).then(()=>{if(at===turn)button.classList.remove('on');});
  }

  // ---------- one idea after the other
  const watching=()=>!atHome&&steps[i]?.[j]?.kind==='watch', ideas=()=>story?.ideas[i]||[];
  // the learner's own pace, for every chapter on this device (the films read the same speed, tempo.js)
  const PACE={speed:'dk-c1-speed',through:'dk-c1-through'}, SPEEDS=[[.75,T('Slow','Langsam')],[.9,T('Calm','Ruhig')],[1,T('Normal','Normal')]];
  const kept=k=>{try{return localStorage.getItem(PACE[k]);}catch{return null;}}, keepPace=k=>{try{localStorage.setItem(PACE[k],String(Number(pace[k])));}catch{/* private mode */} player?.pace?.({[k]:pace[k]});};
  const pace={speed:SPEEDS.some(x=>x[0]===Number(kept('speed')))?Number(kept('speed')):.9,through:kept('through')==='1'};
  function play(k,slow){
    // on a phone the picture and its words fill the screen once the film runs
    if(idea<0&&matchMedia('(max-width:899px)').matches)main.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    idea=k; heard=false; tutor?.stop(); read(); nextText();
    if(!player?.idea)return;
    const me=++turn, waiting=setTimeout(()=>{if(me===turn)filmBox.classList.add('busy');},250);
    Promise.resolve(player.idea(k,slow)).finally(()=>{clearTimeout(waiting); if(me===turn)filmBox.classList.remove('busy');});
  }
  // the idea has been heard: now it is the learner's turn
  function over(){ heard=true; read(); nextText(); nextBtn.classList.add('cg-call'); }
  // small dots for the parts of a step; each can be opened
  const dots=(n,at,name)=>n<2?'':`<span class="cg-dots">${Array.from({length:n},(_,k)=>`<button type="button" data-dot="${k}" class="${k<at?'past':''}" ${k===at?'aria-current="step"':''} aria-label="${name} ${k+1} ${T('of','von')} ${n}"></button>`).join('')}</span>`;
  const count=(k,n)=>n>1?` · ${k} ${T('of','von')} ${n}`:'';
  const settings=()=>`<details class="cg-set"><summary>${icon('sliders-horizontal')}<span data-pace></span></summary><div>
      <p id="cg-speed">${T('How fast should the film run?','Wie schnell soll der Film laufen?')}</p>
      <div class="cg-speed" role="group" aria-labelledby="cg-speed">${SPEEDS.map(([v,t])=>`<button type="button" data-speed="${v}" aria-pressed="${v===pace.speed}">${t}</button>`).join('')}</div>
      <label><input type="checkbox" data-wait ${pace.through?'':'checked'}> ${T('Stop after every part','Nach jedem Teil anhalten')}</label></div></details>`;
  const tellPace=()=>{const x=$('[data-pace]'); if(x)x.textContent=SPEEDS.find(x=>x[0]===pace.speed)[1]+' · '+(pace.through?T('runs through','läuft durch'):T('stops after every part','hält nach jedem Teil an'));};
  // the words of the open idea beside the picture
  function read(){
    const list=ideas(), box=$('.cg-words'); if(!box)return;
    $('.cg-kicker').innerHTML=NAMES.watch+(idea<0||!list.length?'':count(idea+1,list.length))+dots(list.length,idea,T('Part','Teil'));
    const x=list[idea], talk=x?.lines||[];
    box.innerHTML=x?talk.map((l,k)=>l.who==='narrator'?`<p class="cg-told">${rich(l.text)}</p>`
      :`<p class="cg-line-said">${who(l.who)&&talk[k-1]?.who!==l.who?`<small>${H(who(l.who))}</small>`:''}<span lang="de">${rich(l.text)}</span>${l.gloss?`<small class="cg-en">${rich(l.gloss)}</small>`:''}</p>`).join('')
      :`<p class="cg-lead">${!i?T('A scene to begin with. After that we take one point at a time.','Zuerst eine Szene. Danach nehmen wir uns einen Punkt nach dem anderen vor.')
        :scenes[i].question?T('First watch what it is about.','Sieh dir zuerst an, worum es geht.'):T('Watch and check what you remember.','Sieh zu und prüfe, was du noch weißt.')}</p>
        ${list.length>1?`<p class="cg-note">${pace.through?T('The film runs through. The words stand here.','Der Film läuft durch. Der Text steht hier.'):`${list.length} ${T('short parts. The film waits after each one until you go on.','kurze Teile. Nach jedem wartet der Film, bis du weitergehst.')}`}</p>`:''}`;
    $('.cg-again').hidden=!x; main.classList.toggle('heard',heard); paint();
  }

  // ---------- the parts of a step
  const kicker=t=>`<p class="cg-kicker">${t}</p>`;
  // the exercises of a section, one after the other
  const tasks=()=>steps[i].map((x,k)=>k).filter(k=>['ask','round','task'].includes(steps[i][k].kind));
  const practice=()=>{const all=tasks(), at=all.indexOf(j); return NAMES.round+count(at+1,all.length)+dots(all.length,at,T('Exercise','Übung'));};
  // the sentence as it stands in the film, with its colours
  const coloured=x=>{const t=x.marked.trim(), m=t.replace(/\s*[,;:–](\}*)$/,'$1'); return rich(window.C1Rounds.bare(m)+'.'===x.de?m+'.':m);};
  let model=null;
  function how(kind,guard){
    const directions=HOW[kind]?.[en?0:1]; if(!directions)return '';
    model=exampleFor(c.n,scenes[i],steps[i][j],en,guard);
    const title=scenes[i].last?T('Another example','Ein weiteres Beispiel'):scenes[i].title;
    return `<details class="cg-how"><summary>${icon('circle-help')} ${T('How does this work?','Wie geht das?')}</summary>
      <div><p>${H(directions)}</p>${model?`<p class="cg-eg" lang="de"><small>${H(title)}</small>
        ${model.before?`<span>${H(model.before)}</span>`:''}<b>${H(model.german)}</b></p>
        ${model.note?`<p lang="${model.lang}">${H(model.note)}</p>`:''}`:''}</div></details>`;
  }
  const CALL={LENA:'Lena',OPA:'Opa',HUBER:'Frau Huber',ADLER:'Frau Adler',BERGER:'Herr Berger',ANTON:'Meister Anton',SELIN:'Selin',MAX:'Max'};
  const named=s=>s.replace(/(^|[.?!] |to )(LENA|OPA|HUBER|ADLER|BERGER|ANTON|SELIN|MAX)\b/g,(m,a,x)=>a+CALL[x]);
  const quoted=s=>H(named(s)).replace(/„([^„“]*)“/g,(m,t)=>t.includes('___')||t.length>34?`<span class="cg-q" lang="de">${t}</span>`:`<i lang="de">„${t}“</i>`).replace(/___+/g,'<b class="cg-gap">…</b>');
  const say=(h,kind)=>{const f=$('.cg-say');f.className='cg-say '+kind;f.innerHTML=h;f.hidden=false;f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});};
  const mix=a=>{const b=a.map((x,k)=>k);for(let k=b.length-1;k>0;k--){const m=Math.floor(Math.random()*(k+1));[b[k],b[m]]=[b[m],b[k]];}return b;};
  const words={ok:T('Right!','Richtig!'),no:T('Not quite.','Noch nicht ganz.'),again:T('Try again','Noch einmal'),show:T('Show me the answer','Lösung zeigen'),answer:T('The answer:','Die Lösung:')};

  // an exercise of any kind: choose, build or write. check(value, index) → ok | case | comma | no
  function exercise(x){
    const {kind,options=[],lead=''}=x; let miss=0, over=false, placed=[], order=mix(options);
    if(kind==='order'&&order.length>1&&order.every((v,k)=>v===k))order.reverse();
    body.innerHTML=`${kicker(x.label)}<div class="cg-task">${x.big?`<span class="cg-q" lang="de">${H(x.task).replace('___','<b class="cg-gap">…</b>')}</span>`:quoted(x.task)}</div>${x.note?`<p class="cg-note">${H(x.note)}</p>`:''}
      <form class="cg-try" autocomplete="off">${kind==='choice'?`<div class="cg-options">${order.map(k=>`<button class="cg-pill" type="button" lang="de" data-k="${k}">${H(options[k])}</button>`).join('')}</div>`
        :kind==='order'?`<div class="cg-line" lang="de" aria-label="${T('Your sentence','Dein Satz')}"></div><div class="cg-bank" lang="de"></div>`
        :`<textarea lang="de" rows="2" autocapitalize="sentences" spellcheck="false" aria-label="${T('Your answer in German','Deine Antwort auf Deutsch')}" placeholder="${T('Write in German …','Schreib auf Deutsch …')}">${H(lead?lead+' ':'')}</textarea><div class="cg-keys">${['ä','ö','ü','ß','Ä','Ö','Ü'].map(k=>`<button type="button" tabindex="-1">${k}</button>`).join('')}</div>`}
        ${kind==='choice'?'':`<button class="btn primary cg-check" type="submit">${T('Check','Prüfen')}</button>`}</form>
      <div class="cg-say" aria-live="polite" hidden></div>${how(kind,x.secret)}`;
    const form=$('.cg-try'), field=form.querySelector('textarea'), line=form.querySelector('.cg-line'), bank=form.querySelector('.cg-bank');
    const lock=()=>{for(const b of form.querySelectorAll('button,textarea'))b.disabled=true;};
    function tiles(){
      const tile=(k,at)=>{const b=document.createElement('button');b.type='button';b.className='cg-tile';b.textContent=options[k];b.onclick=()=>{if(over)return;if(at<0)placed.push(k);else placed.splice(at,1);if(!$('.cg-say').hidden)$('.cg-say').hidden=true;tiles();(at<0?bank:line).querySelector('button')?.focus({preventScroll:true});};return b;};
      line.replaceChildren(...placed.map(tile)); bank.replaceChildren(...order.filter(k=>!placed.includes(k)).map(k=>tile(k,-1)));
      form.querySelector('.cg-check').disabled=placed.length<2;
    }
    if(kind==='order')tiles();
    function finish(shown){
      over=true; secret=null; lock(); const right=x.answers[0];
      for(const b of form.querySelectorAll('[data-k]'))if(options[b.dataset.k]===right)b.classList.add('ok');
      const gap=body.querySelector('.cg-gap'); if(gap&&kind==='choice'){gap.textContent=right;gap.classList.add('full');}
      say(`<p><b>${shown?words.answer:words.ok}</b>${gap&&kind==='choice'&&!shown?'':` <span lang="de">${H(shown||kind==='choice'?right:'')}</span>`}</p>${x.after&&miss?`<p lang="de">${H(x.after)}</p>`:''}${!shown&&kind==='type'&&x.answers.length>1?`<details><summary>${T('Also right','Auch richtig')}</summary>${x.answers.slice(0,6).map(a=>`<p lang="de">${H(a)}</p>`).join('')}</details>`:''}`,'good');
      nextBtn.classList.add('primary','cg-call'); nextText(); paint(); tutor?.moved();
    }
    function check(value,index,el){
      if(over||!String(value).trim())return; tutor?.stop();
      const r=x.check(value);
      if(r==='case'||r==='comma'){say(`<p><b>${T('Almost!','Fast!')}</b> ${r==='case'?T('Check the capital letters.','Achte auf die Großschreibung.'):H(x.comma)||T('Check the commas.','Achte auf die Kommas.')}</p>`,'near');return;}
      x.react?.(r==='ok',value,placed.slice(),index);
      if(r==='ok'){finish(false);return;}
      miss++; if(el){el.classList.add('no');el.disabled=true;}
      say(`<p><b>${words.no}</b> ${x.why(index,value)}</p>${miss>1?`<button class="btn sm" type="button">${words.show}</button>`:''}`,'bad');
      const b=$('.cg-say button'); if(b)b.onclick=()=>{x.react?.(true,x.answers[0],[],options.indexOf(x.answers[0]));finish(true);};
      tutor?.moved();
    }
    form.onsubmit=e=>{e.preventDefault();check(kind==='order'?window.C1Rounds.joined(placed.map(k=>options[k])):field.value);};
    form.onclick=e=>{
      const b=e.target.closest('[data-k]'); if(b){check(options[b.dataset.k],Number(b.dataset.k),b);return;}
      const k=e.target.closest('.cg-keys button'); if(k&&!field.disabled){field.setRangeText(k.textContent,field.selectionStart,field.selectionEnd,'end');field.focus();}
    };
    if(field){field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit();}};field.oninput=()=>{$('.cg-say').hidden=true;};field.setSelectionRange(field.value.length,field.value.length);}
    secret=x.secret; open={kind,task:x.task,choices:options,get solved(){return over;}};
  }

  const draw={
    intro(){
      body.innerHTML=o.opening.html+`<p class="cg-lead">${H(o.opening.text)}</p>`;
      offOpening=o.opening.mount(body,()=>move(0,1));
      const video=body.querySelector('video');
      video.addEventListener('play',()=>{tutor?.stop(); nextBtn.hidden=false;});
      // The end card already offers the animation and replay.
      video.addEventListener('ended',()=>{if(body.contains(video))nextBtn.hidden=true;});
    },
    watch(){
      body.innerHTML=`${kicker('')}<div class="cg-words" aria-live="polite"></div>
        <div class="cg-hear cg-again" hidden><button class="cg-pill" type="button">${icon('rotate-ccw')} ${T('Again','Noch einmal')}</button><button class="cg-pill" type="button">${T('Slowly','Langsam')}</button></div>${settings()}`;
      const [a,b]=body.querySelectorAll('.cg-again button'); a.onclick=()=>play(Math.max(0,idea)); b.onclick=()=>play(Math.max(0,idea),true);
      for(const x of body.querySelectorAll('[data-speed]'))x.onclick=()=>{pace.speed=Number(x.dataset.speed); keepPace('speed'); for(const y of body.querySelectorAll('[data-speed]'))y.setAttribute('aria-pressed',y===x); tellPace();};
      $('[data-wait]').onchange=e=>{pace.through=!e.target.checked; keepPace('through'); tellPace(); if(idea<0)read();};
      tellPace(); read();
      if(!story){ const me=turn; loaded.then(()=>{ if(ready()&&watching()&&(me===turn||idea<0)){read(); nextText();} }); }
    },
    // our own sentences build the idea up. They are short, and the learner opens one after the other.
    how(){
      const [en1,de1,...lines]=scenes[i].built, at=en?0:1, lang=en?'en':'de', mark=t=>H(t).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
      const inside=t=>H(t).replace(/“([^“”]+)”/g,(m,x)=>en?`“<i lang="de">${x}</i>”`:m);
      body.innerHTML=`${kicker(NAMES.how+dots(lines.length,told-1,T('Line','Zeile')))}<p class="cg-rule" lang="${lang}">${inside([en1,de1][at])}</p>
        <ol class="cg-built">${lines.slice(0,told).map(([de,...note],k)=>{const no=de.startsWith('✗ ');
          return `<li class="${no?'no':''}${k===told-1?' new':''}">${no?`<span class="cg-no">${icon('x')}<span class="cg-sr">${T('Not like this:','So nicht:')}</span></span>`:''}<p lang="de">${mark(no?de.slice(2):de)}</p><small lang="${lang}">${inside(note[at])}</small></li>`;}).join('')}</ol>`;
      if(told>1&&matchMedia('(max-width:899px)').matches)body.querySelector('.new').scrollIntoView({block:'nearest',behavior:'smooth'});
    },
    keep(step){
      const list=step.examples.map(x=>{const y=story?.sentence(x); return y&&{...y,marked:story.marked(x)};}).filter(Boolean);
      body.innerHTML=`${kicker(NAMES.keep)}<p class="cg-rule" lang="de">${H(scenes[i].rule)}</p>${list.length?`<ul class="cg-ex">${list.map((x,k)=>`<li><button type="button" data-x="${k}"><span class="cg-ear">${icon('volume-2')}</span><span><span lang="de">${coloured(x)}</span>${x.en?`<small>${who(x.who)?H(who(x.who))+' · ':''}${H(x.en)}</small>`:''}</span></button></li>`).join('')}</ul>`:''}`;
      for(const b of body.querySelectorAll('[data-x]'))b.onclick=()=>hear(list[b.dataset.x],b);
    },
    say(step){
      const x=story?.sentence(step.span); if(!x){body.innerHTML=kicker(NAMES.say)+`<p class="cg-rule" lang="de">${H(scenes[i].rule)}</p>`;return;}
      body.innerHTML=`${kicker(NAMES.say)}${who(x.who)?`<p class="cg-who">${H(who(x.who))}</p>`:''}<p class="cg-de" lang="de">${H(x.de)}</p>${x.en?`<p class="cg-en">${H(x.en)}</p>`:''}
        <div class="cg-hear"><button class="cg-pill" type="button">${icon('volume-2')} ${T('Listen','Hören')}</button><button class="cg-pill" type="button">${T('Slowly','Langsam')}</button></div>
        <p class="cg-note">${T('Listen first. Then say the sentence out loud, without looking if you can.','Hör zuerst zu. Sprich den Satz dann laut nach, am besten ohne hinzusehen.')}</p>`;
      const [a,b]=body.querySelectorAll('.cg-hear button'); a.onclick=()=>hear(x,a); b.onclick=()=>hear(x,b,true);
    },
    ask(){
      const s=scenes[i], [before,right,other,after]=s.question.split(/\[([^/\]]+)\/([^\]]+)\]/), full=before+right+after;
      // the gap stands in the sentence; where whole sentences are compared, or the question is complete, there is none
      const gap=before+'___'+after, bare=gap.trim()==='___'?T('Which sentence is right?','Welcher Satz ist richtig?'):gap.trim().replace(/([?:])\s*___$/,'$1');
      exercise({label:practice(),kind:'choice',big:bare.includes('___')&&!/[„?]/.test(bare),task:bare,options:[right,other],answers:[right],check:v=>v===right?'ok':'no',why:()=>`<span lang="de">${H(s.hint)}</span>`,after:s.rule,
        secret:window.LivGuard.secretOf(gap,[right]),full});
    },
    round(step){
      const r=story?.rounds[step.k]; if(!r){body.innerHTML=kicker(practice())+`<p class="cg-note">${T('This exercise comes with the film, which can’t load right now.','Diese Übung gehört zum Film, der gerade nicht geladen werden kann.')}</p>`;return;}
      const explain=(at,value)=>{
        // the film's two voices keep their order: "So there's a comma there" follows the sentence it is about
        const own=r.why(at,value), lines=r.react.map(story.line).filter(l=>l&&!(own&&l.who==='narrator'));
        return rich(own||'')+lines.map((l,k)=>l.who==='narrator'?(k?`<span class="cg-reply">${rich(l.text)}</span>`:rich(l.text))
          :`<span class="cg-reply"><b>${H(who(l.who))}:</b> <span lang="de">${rich(l.text)}</span></span>`).join('');
      };
      exercise({...r,label:practice(),check:v=>window.C1Rounds.grade(r,v),why:explain,
        note:r.spare?T('You don’t need every part.','Du brauchst nicht alle Teile.'):'',
        react:(ok,value,order,at)=>player?.answer(ok,value,order,at),
        secret:r.kind==='choice'&&/___/.test(r.task)?window.LivGuard.secretOf(r.task.replace(/___+/g,'___'),r.answers):{answers:r.answers,sentences:r.answers}});
    },
    task(step){
      const ex=exs.find(x=>x.id===step.id);
      secret=o.secret(ex);
      body.innerHTML=`${kicker(practice())}<section id="grs-u" lang="de"></section>${how(ex.type,secret)}`;
      renderExercise(ex,$('#grs-u'));
      open={kind:ex.type,task:plain(ex.title),choices:[],solved:false};
    },
    end(){
      const open=exs.filter(x=>!passed(x.id));
      body.innerHTML=`<div class="cg-end"><img src="assets/journey/liv.webp" alt=""><h2>${T('You’ve reached the end of this chapter.','Du bist am Ende dieses Kapitels.')}</h2>
        <p>${exs.length-open.length} ${T('of','von')} ${exs.length} ${T('graded exercises passed.','benoteten Übungen bestanden.')}</p>
        ${open.length?`<div class="cg-list">${open.slice(0,6).map(x=>`<a class="cg-task-link" href="${task(x.id)}">${icon('pencil')} <span lang="de">${H(x.title)}</span></a>`).join('')}</div>`:''}
        ${onward?`<p class="cg-note">${T('Next:','Als Nächstes:')} <span lang="de">${H(onward.title)}</span></p>`:''}</div>`;
    }
  };

  function nextText(){
    const step=steps[i][j], last=j===steps[i].length-1, list=step.kind==='watch'?ideas():[];
    const skip=(step.kind==='ask'||step.kind==='round')&&open&&!open.solved, start=list.length>0&&idea<0, more=list.length>0?idea<list.length-1:step.kind==='how'&&told<scenes[i].built.length-2;
    nextBtn.classList.toggle('primary',!skip&&step.kind!=='intro'&&!(list.length&&idea>=0&&!heard&&player));
    nextBtn.classList.remove('cg-call');
    nextBtn.innerHTML=(start?T('Start','Start'):step.kind==='end'?(onward?T('Next chapter','Nächstes Kapitel'):T('Back to Today','Zur Startseite'))
      :step.kind==='intro'?T('Skip to animation','Direkt zur Animation'):skip?T('Skip for now','Erst einmal weiter'):step.kind==='say'?T('I said it','Ich habe es gesagt'):last&&!more&&scenes[i+1]?T('Next section','Nächster Abschnitt'):T('Next','Weiter'))+' '+icon(start?'play':'arrow-right');
    paint();
  }
  // where the learner is: the section above the title, its parts below it
  function rail(){
    $('.cg-jump span').textContent=`${T('Chapter','Kapitel')} ${chapter} · ${T('Section','Abschnitt')} ${i+1} ${T('of','von')} ${scenes.length}`;
    $('[data-clip]').value=i+'.'+(steps[i][j].kind==='intro'?0:steps[i].findIndex(x=>x.kind==='watch'));
    const now=phaseOf(steps[i][j].kind), parts=PHASES.map(([name],k)=>({name,k,at:steps[i].findIndex(x=>phaseOf(x.kind)===k)})).filter(x=>x.at>=0);
    $('.cg-way').innerHTML=parts.length<2?'':parts.map((x,n)=>`<button type="button" data-go="${x.at}" class="${x.k<now?'past':''}" ${x.k===now?'aria-current="step"':''}><b>${x.k<now?icon('check'):n+1}</b><span>${NAMES[x.name]}</span></button>`).join('');
  }
  // A section, a practice round and a graded exercise can each be resumed from their own address.
  async function show(a,b,quiet){
    const moved=a!==i||atHome, back=a===i&&b<j; i=a; j=b; atHome=false; const step=steps[i][j], me=++turn;
    $('.cg-home').innerHTML='';
    offOpening?.(); offOpening=null; nextBtn.hidden=false; idea=-1; heard=false; told=step.kind==='how'&&back?scenes[i].built.length-2:1;
    player?.pause(); open=null; secret=null; model=null; notice(''); nextBtn.classList.remove('cg-call'); main.classList.remove('heard');
    main.dataset.kind=step.kind; root.dataset.kind=step.kind;
    const h=$('h1');
    h.textContent=step.kind==='intro'?o.opening.title:scenes[i].title;
    h.lang=scenes[i].question||!en?'de':'en';
    rail(); nextText(); way.save({at:[i,j,step.kind]});
    if(!story&&['keep','say','round'].includes(step.kind)){body.innerHTML='<div class="spin"></div>';await loaded;if(me!==turn||!ready())return;}
    draw[step.kind](step); nextText();
    if(!film&&hasPicture(step))startFilm(i);
    picture(); tutor?.moved(); o.enter?.(anchorOf(i,j));
    if(!quiet){ if(root.getBoundingClientRect().top<0||moved)scrollTo(0,0); h.focus({preventScroll:true}); }
  }

  // ---------- the overview: what the chapter holds, where the learner is, and one button to go on
  function overview(quiet){
    atHome=true; turn++; if(i<0)i=0; idea=-1;
    offOpening?.(); offOpening=null; player?.pause(); open=null; secret=null; notice(''); root.dataset.kind=main.dataset.kind='home'; body.innerHTML='';
    const own=way.own(), stop=own.at&&steps[own.at[0]]?.[own.at[1]]?.kind===own.at[2]?own.at:null, begun=!!stop||own.done.length>0;
    const first=scenes.findIndex((s,k)=>!complete(s,k)), to=stop&&!complete(scenes[stop[0]],stop[0])?stop:[Math.max(0,first),0], all=first<0;
    const n=s=>s.tasks.length, row=(s,k)=>{const name=story?.names[k], done=complete(s,k), got=s.tasks.filter(passed).length;
      return `<a class="cg-row${k===to[0]&&!all?' next':''}" href="${clip(k)}"><b>${done?icon('check'):k+1}</b><span><strong lang="${s.question||!en?'de':'en'}">${H(s.title)}</strong>${en&&name&&(s.question||!k)?`<small>${H(name)}</small>`:''}</span>
        ${n(s)?`<em>${got?got+'/':''}${n(s)} ${n(s)===1?T('exercise','Übung'):T('exercises','Übungen')}</em>`:''}${done?`<span class="cg-sr">${T('Done','Geschafft')}</span>`:''}</a>`;};
    const points=scenes.map((s,k)=>k).filter(k=>!k||scenes[k].question), rest=scenes.map((s,k)=>k).filter(k=>k&&!scenes[k].question);
    const about={watch:T('The film, one idea at a time','Der Film, ein Gedanke nach dem anderen'),how:T('How it works, line by line','Wie es geht, Zeile für Zeile'),keep:T('The rule in one sentence','Die Regel in einem Satz'),say:T('One sentence out loud','Ein Satz zum Nachsprechen'),round:T('From easy to exam style','Von leicht bis prüfungsnah')};
    $('.cg-home').innerHTML=`<div class="cg-hello"><p class="cg-kicker">C1 · ${T('Chapter','Kapitel')} ${chapter}</p><h1 lang="de" tabindex="-1">${H(c.title)}</h1>
        ${c.intro?`<p lang="de">${H(plain(c.intro))}</p>`:''}
        <div class="cg-begin"><a class="btn primary" href="${base}/${all?'learn-clip-'+(scenes.length-1):anchorOf(to[0],to[1])}" data-begin>${all?T('Practise again','Noch einmal üben'):begun?T('Continue','Weiterlernen'):T('Start','Starten')} ${icon('arrow-right')}</a>
          ${all&&onward?button('#/g/'+onward.n+'/learn',T('Next chapter','Nächstes Kapitel')+' '+icon('arrow-right')):begun&&!all?`<span>${to[0]+1} · <span lang="${scenes[to[0]].question||!en?'de':'en'}">${H(scenes[to[0]].title)}</span></span>`:''}</div></div>
      <ol class="cg-steps" aria-label="${T('Every point in five steps','Jeder Punkt in fünf Schritten')}">${PHASES.map(([x],k)=>`<li><b>${k+1}</b><strong>${NAMES[x]}</strong><small>${about[x]}</small></li>`).join('')}</ol>
      <h2>${T('One point at a time','Ein Punkt nach dem anderen')}</h2><div class="cg-rows">${points.map(k=>row(scenes[k],k)).join('')}</div>
      <h2>${T('Look back and practise','Rückblick und Üben')}</h2><div class="cg-rows">${rest.map(k=>row(scenes[k],k)).join('')}</div>
      <details class="cg-all"><summary>${icon('pencil')} ${T('All graded exercises','Alle benoteten Übungen')} <span>${exs.filter(x=>passed(x.id)).length}/${exs.length}</span></summary>
        <div>${exs.map(x=>`<a href="${task(x.id)}">${icon(passed(x.id)?'circle-check':'pencil')} <span lang="de">${H(x.title)}</span></a>`).join('')}</div></details>
      <h2>${T('If you want more','Wenn du mehr möchtest')}</h2>
      <div class="cg-more">${button(base+'/lesen',icon('book-open')+' '+T('Read','Lesen'))}${button(base+'/hoeren',icon('headphones')+' '+T('Listen','Hören'))}${button(base,icon('film')+' '+T('The whole film and chapter','Ganzer Film und Kapitel'))}</div>
      <label class="cg-chapter">${T('Another chapter','Ein anderes Kapitel')}<select class="input" data-chapter>
        ${o.chapters.map(x=>`<option value="${x.n}" ${x.n===c.n?'selected':''}>${x.no} · ${H(x.title)}</option>`).join('')}
      </select></label>`;
    $('[data-chapter]').onchange=e=>{const n=Number(e.target.value);if(o.chapters.some(x=>x.n===n))location.hash='#/g/'+n+'/learn';};
    // the step where the learner stopped may have no address of its own
    $('[data-begin]').onclick=e=>{ if(all)return; e.preventDefault(); move(to[0],to[1]); };
    if(!story)loaded.then(()=>{ if(ready()&&atHome&&story)overview(true); });
    paint(); tutor?.moved(); o.enter?.(null);
    if(!quiet){ scrollTo(0,0); $('.cg-hello h1').focus({preventScroll:true}); }
  }
  function anchorOf(a,b){
    const step=steps[a][b];
    if(step.kind==='task')return 'learn-try-'+step.id;
    if(step.kind==='round')return 'learn-clip-'+a+'-round-'+(step.k+1);
    return 'learn-clip-'+a+(step.kind==='watch'&&b?'-watch':'');
  }
  // changes the address when the step has its own, and shows the step either way
  function move(a,b){
    const to=base+'/'+anchorOf(a,b);
    if(location.hash!==to)history.pushState(history.state,'',to);
    show(a,b);
  }
  nextBtn.onclick=()=>{
    const kind=steps[i][j].kind;
    if(kind==='watch'&&idea<ideas().length-1){play(idea+1);return;}
    if(kind==='how'&&told<scenes[i].built.length-2){told++; draw.how(); nextText(); return;}
    if(!steps[i][j+1]){const {done}=way.own(); if(!done.includes(i))way.save({done:[...done,i]});}
    if(kind==='end'){location.hash=onward?'#/g/'+onward.n+'/learn':home;return;}
    if(steps[i][j+1])move(i,j+1); else if(steps[i+1])move(i+1,0);
  };
  backBtn.onclick=()=>{
    if(steps[i][j].kind==='watch'&&idea>0)play(idea-1);
    else if(j)move(i,j-1); else if(i)move(i-1,steps[i-1].length-1); else location.hash=base+'/learn';
  };
  $('.cg-way').onclick=e=>{const b=e.target.closest('[data-go]'); if(b)move(i,Number(b.dataset.go));};
  body.addEventListener('click',e=>{
    const b=e.target.closest('[data-dot]'); if(!b)return; const k=Number(b.dataset.dot), kind=steps[i][j].kind;
    if(kind==='watch')play(k); else if(kind==='how'){told=k+1; draw.how(); nextText();} else move(i,tasks()[k]);
  });
  function place(anchor){
    const id=/^learn(?:-try)?-(?!clip-)(.+)$/.exec(anchor||'')?.[1];
    if(id)for(const [a,list] of steps.entries()){const b=list.findIndex(s=>s.id===id);if(b>=0)return [a,b];}
    const k=Number(/^learn-clip-(\d+)(?:-watch|-round-\d+)?$/.exec(anchor||'')?.[1]||0);
    if(!steps[k])return [0,0];
    return [k,Math.max(0,steps[k].findIndex((_,b)=>anchorOf(k,b)===anchor))];
  }
  // the address changed (rail, list, back button): the same lesson goes there without loading anything again
  function go(anchor){
    if(!/^learn(?:-[\w-]{1,40})?$/.test(anchor||''))return false;
    if(anchor==='learn'){ if(!atHome)overview(); return true; }
    const [a,b]=place(anchor);
    if(atHome||i!==a||j!==b)show(a,b);
    return true;
  }
  $('[data-clip]').onchange=e=>{ const [a,b]=e.target.value.split('.').map(Number); move(a,b); };
  // a scene lays its boards out once: when its width changes (Liv's window opens, the phone is turned) the picture is made again
  let wide=0, redo=0;
  const fit=new ResizeObserver(()=>{
    if(filmBox.clientWidth===wide)return; wide=filmBox.clientWidth; stage(); clearTimeout(redo);
    redo=setTimeout(()=>{if(ready()&&player&&wide&&Math.abs(film.frame.clientWidth-drawn)>2&&/^(how|keep|say|ask|round)$/.test(main.dataset.kind))picture();},200);
  }); fit.observe(filmBox);
  signal.addEventListener('abort',()=>{offOpening?.();fit.disconnect();clearTimeout(redo);},{once:true});

  tutor=attachTutor({root,signal,config:o.voice,notice,pause,secret:()=>open&&!open.solved?secret:null,
    failText:T('Liv can’t connect right now. Try again in a moment, or go on with the lesson.','Liv ist gerade nicht erreichbar. Versuch es gleich noch einmal oder lerne weiter.'),
    context(){const step=atHome?{kind:'home'}:steps[i][j];return {n:c.n,...lessonContext(c,scenes,i,{kind:step.kind,solved:!!open?.solved,title:step.kind==='task'?exs.find(x=>x.id===step.id).title:''},sentences)};},
    here(){
      if(atHome)return {level:'C1',chapter:c.n,scene:plain(c.title),step:'home',german:'',english:''};
      const step=steps[i][j], x=step.kind==='say'?story?.sentence(step.span):null, line=step.kind==='how'?scenes[i].built[told+1]:null;
      const example=open&&model&&{german:[model.before,model.german].filter(Boolean).join(' '),english:model.lang==='en'?model.note:HOW[open.kind][0]};
      return {level:'C1',chapter:c.n,scene:scenes[i].title,step:step.kind,german:x?.de||line?.[0].replace(/\*/g,'')||'',english:x?.en||line?.[1]||'',
        ...(open&&{exercise:{kind:open.kind,task:open.task,choices:open.choices,solved:open.solved,example:example||undefined,how:HOW[open.kind]?.[1]}})};
    }});
  if(o.anchor==='learn')overview(true); else show(...place(o.anchor),true);
  return {dispose:()=>controller.abort(), go, get at(){return [i,j];}};
}
window.C1Guide={sequence,plan,script,mount,lessonContext,clipSource,exampleFor};
})();
