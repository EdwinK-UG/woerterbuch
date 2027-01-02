// Step-by-step A1 lessons: see it, hear it, say it, use it.
// The learner sets the pace. Nothing moves on by itself.
'use strict';
window.LivStep=(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const audio=new Audio();
  let env, S, live=[], number=0, raf=0, playing=null, token=0;
  const rich=s=>env.esc(s).replace(/\*([^*]+)\*/g,'<b lang="de">$1</b>');
  const german=s=>env.esc(s).replace(/\*([^*]+)\*/g,'<mark>$1</mark>');
  const btn=(id,label,css='',attrs='')=>`<button type="button" class="${css}" data-go="${id}" ${attrs}>${label}</button>`;
  // S.from: a scene of an earlier chapter that waited until this one. It is played here, with its own pictures and recordings.
  const own=()=>window.LivSteps[number], here=()=>S?.from||number, lesson=()=>window.LivSteps[here()];
  const others={}, lines=()=>S?.from?others[S.from]:env.lines;
  const store=()=>{const p=env.state.steps??={at:{},done:{}};p.at??={};p.done??={};return p};
  const icon=n=>env.icon(n);
  const pic=(x,L=lesson())=>typeof x==='string'&&!x.includes('|')?L.shots[x]:x;
  const bare=s=>s.replace(/\*/g,'').replace(/ \/ /g,' ');

  // ---- moving pictures
  function paint(now){
    raf=0;
    live=live.filter(v=>v.canvas.isConnected);
    if(!live.length)return;
    for(const v of live){
      if(v.still&&v.drawn)continue;
      if(now-(v.last||0)<30)continue;
      v.last=now;
      const t=reduced.matches||v.still?(reduced.matches?1.35:v.pose):(now-v.start)/1000, act=v.act==null?v.hold??null:(now-v.act)/1000;
      LivStage.draw(v.canvas.getContext('2d'),v.shot,t,reduced.matches?1.35:v.still?v.pose:act,()=>{v.drawn=false;wake()},{quiet:v.quiet,loop:reduced.matches||v.still||v.act==null&&v.hold!=null});
      v.drawn=true;
    }
    if(live.some(v=>!v.still&&!reduced.matches))wake();
  }
  const wake=()=>{if(!raf)raf=requestAnimationFrame(paint)};
  function show(canvas,shot,o={}){
    const width=Math.min(1040,Math.round((canvas.clientWidth||520)*Math.min(devicePixelRatio||1,2)));
    canvas.width=width;canvas.height=Math.round(width*585/1040);
    const v={canvas,shot:pic(shot),quiet:o.quiet,start:performance.now(),act:null,hold:o.hold,pose:o.pose??1.2,still:o.still};
    live.push(v);wake();return v;
  }

  const shotOf=k=>lesson().shots?.[k]??window.LivShots[k];

  // ---- short pieces of the existing recordings
  function stop(){token++;audio.pause();playing=null;env?.root.querySelectorAll('.st-on').forEach(e=>e.classList.remove('st-on'))}
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  async function piece([id,from,to],mine,slow){
    const url=lines()[id].url;
    if(audio.dataset.id!==id){audio.src=url;audio.dataset.id=id}
    audio.preservesPitch=true;
    if(audio.readyState<1)await new Promise((ok,no)=>{audio.addEventListener('loadedmetadata',ok,{once:true});audio.addEventListener('error',no,{once:true});audio.load()});
    if(mine!==token)return;
    audio.currentTime=from;audio.playbackRate=slow?.72:1;
    await audio.play();
    while(mine===token&&!audio.paused&&!audio.ended&&audio.currentTime<to)await wait(12);
    if(mine===token)audio.pause();
  }
  async function speak(parts,{slow,start,done,el}={}){
    stop();const mine=token;playing=true;el?.classList.add('st-on');
    try{
      for(const [i,p] of parts.entries()){
        if(i)await wait(420);
        if(mine!==token)return;
        if(i===parts.length-1)start?.();
        await piece(p,mine,slow);
        if(mine!==token)return;
      }
      el?.classList.remove('st-on');playing=null;done?.();
    }catch(e){
      if(mine!==token||e?.name==='AbortError')return;
      el?.classList.remove('st-on');playing=null;
      if(e?.name!=='NotAllowedError')env.notice('No sound right now. You can still read and go on.');
      done?.();
    }
  }

  // ---- the chapter: seven different places
  // The way through it: its own scenes without those that need later grammar, then the scenes that come back here.
  function way(){
    const p=store();
    return [...own().clips.map((_,i)=>({clip:i,done:!!p.done[i]})).filter(x=>!env.later?.[x.clip+1]),
      ...(env.back||[]).filter(b=>window.LivSteps[b.number]).map(b=>({from:b.number,clip:b.scene-1,place:b.place,done:!!(b.done||p.back?.[b.number+'.'+b.scene])}))];
  }
  // the next scene after the open one
  function onwards(){const w=way(),k=w.findIndex(x=>x.clip===S.clip&&x.from===S.from);return k<0?null:w.slice(k+1).find(x=>!x.from||!x.done)||null}
  const enter=x=>x.from?visit(x.from,x.clip):open(x.clip);
  async function visit(from,clip){
    try{others[from]??=await env.recordings(from)}catch{}
    if(!others[from])return env.notice('This scene couldn’t load. Please try again.');
    open(clip,undefined,from);
  }
  function overview(){
    const L=own(), p=store(), list=way(), at=list.find(x=>!x.done);
    const all=!at, practised=Object.keys(env.state.practice||{}).length>0, next=env.following;
    const onward=next?`<button type="button" class="${practised?'primary':'st-pill'}" data-act="following">Chapter ${next.place??next.number}: ${env.esc(next.title)}${icon('ArrowRight')}</button>`:'';
    const begun=Object.keys(p.done).length||Object.values(p.at).some(Boolean);
    const id=x=>x.from?`back:${x.from}.${x.clip}`:'clip:'+x.clip;
    const card=x=>{const C=window.LivSteps[x.from||number], c=C.clips[x.clip];
      return btn(id(x),`<canvas data-art="${env.esc(C.shots?.[c.art]??c.art)}" aria-hidden="true"></canvas>
        <span><strong lang="de">${env.esc(c.de)}</strong><small>${x.place?`<em>${x.from?'From':'Later, in'} Chapter ${x.place}</em> `:''}${env.esc(c.en)}</small></span>${x.done?`<i class="st-check">${icon('Check')}<span class="st-sr">Done</span></i>`:''}`,'st-card'+(x===at?' st-next':'')+(x.place&&!x.from?' st-later':''))};
    const later=Object.entries(env.later||{}).map(([n,x])=>({clip:n-1,place:x.place,done:!!(x.done||p.done[n-1])}));
    env.root.innerHTML=`<div class="st-home">
      <div class="st-hello"><p class="st-tag">A1 · Chapter ${env.place??env.chapter}</p><h1 lang="de">${env.esc(L.title)}</h1><p>${all?(practised?'You know every scene and you have practised.':'You know every scene. Now use them yourself.'):env.esc(L.lead)}</p>
      <div class="st-begin">${all?(practised?onward:`<button type="button" class="primary" data-act="packs">Practise${icon('ArrowRight')}</button>`+onward)
        :btn(id(at),(begun?'Continue':'Start')+icon('ArrowRight'),'primary')}${LivHelp.button('st-pill')}</div></div>
      <div class="st-cards">${[...list,...later].map(card).join('')}</div>
      <div class="st-also"><h2>After the scenes</h2><div class="st-links">
        <button type="button" data-act="study:read">${icon('BookOpen')}Read</button><button type="button" data-act="study:listen">${icon('Headphones')}Listen</button>
        <button type="button" data-act="packs">${icon('PencilLine')}Practise</button></div>
        <h2>If you want more</h2><div class="st-links"><button type="button" data-act="film">${icon(env.more?'Clapperboard':'Film')}The whole film</button>${(env.more||[]).map(([a,n,t])=>`<button type="button" data-act="${a}">${icon(n)}${t}</button>`).join('')}<button type="button" data-act="contents">${icon('BookOpen')}Grammar page</button></div></div></div>`;
    env.visuals?.offer(env.root.querySelector('.st-begin'));
    env.root.querySelectorAll('[data-art]').forEach(cv=>show(cv,cv.dataset.art.includes('|')?cv.dataset.art:shotOf(cv.dataset.art),{still:true,pose:1.35,quiet:true}));
  }

  // ---- one step
  function step(){
    const {clip}=S, C=lesson().clips[clip], total=C.steps.length, i=S.i, s=C.steps[i];
    const kind={say:'Listen',ear:'Listen and choose',gap:'Fill the gap',you:'Your turn',build:'Build a sentence',keep:'Review'};
    const wide=s.shot&&s.kind!=='ear';
    env.root.innerHTML=`<div class="st-play">
      <div class="st-top">${btn('home',icon('ChevronLeft')+'All scenes','st-scenes')}
        <div class="st-jump"><select aria-label="Jump to a step">${C.steps.map((x,k)=>`<option value="${k}" ${k===i?'selected':''}>${k+1} · ${kind[x.kind]}</option>`).join('')}</select>
        <div class="st-dots" role="progressbar" aria-label="Step ${i+1} of ${total}" aria-valuemin="1" aria-valuemax="${total}" aria-valuenow="${i+1}">${C.steps.map((_,k)=>`<i class="${k<i?'st-past':k===i?'st-now':''}"></i>`).join('')}</div></div>${LivHelp.button()}</div>
      ${wide?`<button type="button" class="st-picture" data-go="again" aria-label="Hear the sentence again"><canvas></canvas></button>`:''}
      <div class="st-body">${({say,gap,ear,you,keep,build})[s.kind](s)}</div>
      <div class="st-foot">${i?btn('prev','Back','link'):'<span></span>'}<div class="st-forward"></div></div></div>`;
    env.root.querySelector('.st-jump select').onchange=e=>open(clip,Number(e.target.value),S.from);
    S.view=wide?show(env.root.querySelector('.st-picture canvas'),s.shot,{hold:s.kind==='gap'||s.kind==='build'?1.35:undefined}):null;
    S.solved=false;S.missed=false;S.shown=false;S.built=0;
    if (env.visuals && !S.from) {
      if (s.kind==='keep') env.visuals.offer(env.root.querySelector('.st-body'));
      if (s.kind==='gap') {
        const practice=env.visuals;
        const mark = S.mark = (outcome,key) => practice.observe(s.de,s.right,key,outcome!=='answer');
        if (env.callActive?.()) mark('assisted');
        env.root.querySelector('.st-play').addEventListener('click', e => {
          if (e.target.closest('[data-ask-liv]')) mark('assisted');
        }, true);
      }
    }
    tutor?.tell('step',{at:context()});
    if(s.kind==='ear'&&s.opts)env.root.querySelectorAll('.st-pick canvas').forEach((cv,k)=>show(cv,s.opts[k],{hold:1.35,quiet:true}));
    if(['say','keep','you'].includes(s.kind))forward();
    else{
      env.root.querySelector('.st-forward').innerHTML=LivHelp.how('st-pill','<span class="st-wide">How does this work?</span><span class="st-slim">Help</span>')+btn('wait','Next'+icon('ArrowRight'),'primary st-wait');
      const mine=S.idle={};setTimeout(()=>{if(S?.idle===mine&&!S.solved&&!S.missed&&!S.built)nudge()},9000);
    }
    const following=C.steps[i+1];
    if(following?.shot)LivStage.preload(LivStage.sheetsOf(pic(following.shot)));
    if(s.kind==='say')hear(false,true);
    if(s.kind==='ear')hear(false);
  }
  const again=()=>`<div class="st-hear">${btn('again',icon('Volume2')+'Again','st-pill')}${btn('slow','Slowly','st-pill')}</div>`;
  // A sentence with grammar that comes later: useful now, explained then.
  const one=`<p class="st-one">Learn this as one piece.</p>`;
  function say(s){return `<p class="st-who">${s.who}</p><p class="st-de" lang="de">${german(s.de)}</p><p class="st-en">${env.esc(s.en)}</p>${s.one?one:''}${again()}<p class="st-you">${icon('Mic')}<span>${rich(s.with)}</span></p>`}
  // An exercise always says what to tap. "Next" is there from the start: too early, it points at what is missing.
  const DO={pictures:'Tap the picture that fits.',words:'Tap the answer that fits.',gap:'Tap the word that fits.',build:'Tap the words in the right order.'};
  const doing=s=>DO[s.kind==='ear'?(s.opts?'pictures':'words'):s.kind];
  const todo=s=>`<p class="st-do">${icon('MousePointerClick')}${doing(s)}</p>`;
  function nudge(){env.root.querySelectorAll('.st-picks,.st-words').forEach(b=>{b.classList.remove('st-nudge');void b.offsetWidth;b.classList.add('st-nudge')})}
  function early(s){
    nudge();const note=env.root.querySelector('.st-say');
    note.className='st-say st-hint';note.innerHTML=doing(s)+' '+btn('answer','Show me the answer','st-show');inView(note);
  }
  function reveal(s){
    S.missed=S.shown=true;
    if(s.kind==='build'){
      const list=pieces(s);list.forEach((p,k)=>{const slot=env.root.querySelector(`[data-slot="${k}"]`);slot.textContent=p;slot.classList.add('st-full')});
      env.root.querySelectorAll('.st-word').forEach(b=>{b.disabled=true;b.classList.add('st-used')});S.built=list.length;
      return answer(true,env.root.querySelector(`[data-slot="${list.length-1}"]`),s,0);
    }
    const n=s.kind==='gap'?s.opts.indexOf(s.right):s.right;
    answer(true,env.root.querySelector(`[data-go="${s.kind==='gap'?'word':'pick'}:${n}"]`),s,s.kind==='gap'?s.right:n);
  }
  function gap(s){return `${s.ask?`<p class="st-who">${env.esc(s.ask)}</p>`:''}<p class="st-de" lang="de">${env.esc(s.de).replace('___','<span class="st-gap">&nbsp;</span>')}</p><p class="st-en">${env.esc(s.en)}</p>${todo(s)}
    <div class="st-words" lang="de">${s.opts.map((o,k)=>btn('word:'+k,o,'st-word')).join('')}</div><p class="st-say" role="status"></p>`}
  // Word order: put the pieces where they belong, one after the other.
  const pieces=s=>s.de.replace(/\*/g,'').split(' / ');
  function build(s){return `<p class="st-de st-line" lang="de">${pieces(s).map((_,k)=>`<span class="st-slot" data-slot="${k}">&nbsp;</span>`).join(' ')}</p><p class="st-en">${env.esc(s.en)}</p>${todo(s)}
    <div class="st-words" lang="de">${s.order.map(k=>btn('piece:'+k,env.esc(pieces(s)[k]),'st-word')).join('')}</div><p class="st-say" role="status"></p>`}
  function ear(s){return `<h2 class="st-q">${env.esc(s.q)}</h2>${again()}${todo(s)}
    ${s.opts?`<div class="st-picks st-n${s.opts.length}">${s.opts.map((_,k)=>btn('pick:'+k,'<canvas></canvas>','st-pick',`aria-label="Picture ${k+1}"`)).join('')}</div>`:
      `<div class="st-words" lang="de">${s.text.map((o,k)=>btn('pick:'+k,o,'st-word')).join('')}</div>`}<p class="st-say" role="status"></p>`}
  function you(s){return `<h2 class="st-q">${env.esc(s.ask)}</h2><p class="st-de st-own" lang="de"><label for="ownName">${german(s.de)}</label> <input id="ownName" maxlength="18" autocomplete="given-name" autocapitalize="words" spellcheck="false" placeholder="…" value="${env.esc(env.state.name||'')}">.</p><p class="st-en">${env.esc(s.en)}</p>`}
  const table=(rows,key)=>`<div class="st-table" lang="de">${rows.map((r,k)=>{const inner=`<span>${r[0]}</span><b>${r[1]}</b><span>${env.esc(r[2])}${r[4]?`<small lang="en">${env.esc(r[4])}</small>`:''}</span>`,css='st-row'+(r[0]?'':' st-lead');return r[3]?btn(key+':'+k,inner+icon('Volume2'),css):`<div class="${css}">${inner}</div>`}).join('')}</div>`;
  function keep(s){return `<h2 class="st-q">You can say this now</h2>${table(s.rows,'row')}<p class="st-rule">${rich(s.rule)}</p>
    ${s.more?`<details class="st-more"><summary>${env.esc(s.more.t)}</summary><p>${rich(s.more.p)}</p>${table(s.more.rows,'extra')}</details>`:''}`}

  function forward(){
    const C=lesson().clips[S.clip], s=C.steps[S.i], last=S.i===C.steps.length-1;
    const more=!!onwards();
    const label=s.kind==='say'||s.kind==='you'?'I said it':last?(more?'Next scene':'Finish'):'Next';
    const mic=s.kind==='say'&&tutor?.guest?.listen?btn('listen',icon('Mic')+'Say it','st-pill'):'';
    env.root.querySelector('.st-forward').innerHTML=mic+btn('next',label+icon('ArrowRight'),'primary');
  }
  function hear(slow,intro){
    const s=lesson().clips[S.clip].steps[S.i];if(!s.au)return;
    // A replay of a gap contains the missing word. After an answer the first result is locked.
    S.mark?.('assisted');
    const parts=intro&&s.intro?[s.intro,s.au]:[s.au], el=env.root.querySelector(slow?'[data-go="slow"]':'[data-go="again"].st-pill');
    speak(parts,{slow,el,start:()=>{
      if(S?.view)S.view.act=performance.now();
      env.root.querySelector('.st-de')?.classList.add('st-now');
    },done:()=>{env.root.querySelector('.st-de')?.classList.remove('st-now');env.root.querySelector('.st-you')?.classList.add('st-turn')}});
  }
  // On a phone the buttons stay at the bottom edge. A hint must never sit behind them.
  const inView=e=>e.scrollIntoView?.({block:'nearest'});
  function answer(ok,el,s,key){
    const note=env.root.querySelector('.st-say');
    if(S.solved)return hear(false);
    S.mark?.(S.shown || env.callActive?.() ? 'assisted' : 'answer',key);
    if(!ok){
      const twice=S.missed;S.missed=true;el.classList.add('st-no');tutor?.tell('mistake',{at:context(),chose:s.kind==='gap'?String(key):s.kind==='build'?el.textContent:s.text?s.text[key]:'picture '+(key+1)});
      note.innerHTML=rich(s.fb[key]||'Listen once more.')+' '+'Try again.'+(twice?' '+btn('answer','Show me the answer','st-show'):'');note.className='st-say st-hint';inView(note);
      if(s.kind==='ear')hear(false);
      return;
    }
    S.solved=true;el.classList.add('st-yes');
    env.root.querySelectorAll('.st-word,.st-pick').forEach(b=>{if(b!==el)b.disabled=true});
    if(s.kind==='gap'){const g=env.root.querySelector('.st-gap');g.textContent=s.right;g.classList.add('st-full')}
    note.className='st-say st-good';
    note.innerHTML=icon('CircleCheck')+(s.kind==='gap'||s.kind==='build'?(S.shown?'<b>Here it is.</b>':'<b>Richtig!</b>')+' Now say the whole sentence.':`<b lang="de">${env.esc(s.say)}</b>`);
    hear(false);forward();
    tutor?.tell('solved',{at:context(),first:!S.missed});
    env.root.querySelector('.st-forward button').focus({preventScroll:true});
  }
  function piece1(n,el,s){
    if(S.solved)return hear(false);
    const list=pieces(s);
    if(list[n]!==list[S.built]){
      const twice=S.missed;S.missed=true;el.classList.add('st-no');setTimeout(()=>el.classList.remove('st-no'),900);
      tutor?.tell('mistake',{at:context(),chose:list[n]});
      const note=env.root.querySelector('.st-say');note.innerHTML=rich(s.fb)+' Try again.'+(twice?' '+btn('answer','Show me the answer','st-show'):'');note.className='st-say st-hint';inView(note);return;
    }
    const slot=env.root.querySelector(`[data-slot="${S.built}"]`);slot.textContent=list[n];slot.classList.add('st-full');
    el.disabled=true;el.classList.add('st-used');S.built++;
    if(S.built===list.length)answer(true,slot,s,n);
  }
  function open(clip,i,from){
    S?.mark?.('skipped');
    const p=store();S={clip,from,i:0};
    const last=lesson().clips[clip].steps.length-1;S.i=i??(from||p.done[clip]?0:Math.min(p.at[clip]||0,last));
    if(from)p.open=null;else{
      // Older saves advanced in order. Remember the first unfinished step
      // separately from the step currently being viewed.
      p.through??={};
      p.through[clip]??=p.at[clip]||0;
      p.at[clip]=S.i;p.open=clip;
    }
    LivHelp.setup({chapter:here(),lines:lines()});
    env.save();stop();step();env.root.focus({preventScroll:true});scrollTo(0,0);
  }
  function home(){S?.mark?.('skipped');stop();S=null;store().open=null;LivHelp.setup({chapter:number,lines:env.lines});env.save();overview();scrollTo(0,0)}
  function click(e){
    const el=e.target.closest('[data-go]');if(!el||el.disabled||!env)return;
    const [act,arg]=el.dataset.go.split(':'), n=+arg, p=store();
    if(act==='clip')return open(n);
    if(act==='back'){const [from,clip]=arg.split('.');return visit(+from,+clip)}
    if(act==='home')return home();
    const C=lesson().clips[S.clip], s=C.steps[S.i];
    if(act==='again')return hear(false);
    if(act==='slow')return hear(true);
    if(act==='prev')return open(S.clip,S.i-1,S.from);
    if(act==='row'||act==='extra')return speak([(act==='row'?s.rows:s.more.rows)[n][3]],{el});
    if(act==='word')return answer(s.opts[n]===s.right,el,s,s.opts[n]);
    if(act==='piece')return piece1(n,el,s);
    if(act==='listen')return listen(el,s);
    if(act==='wait')return early(s);
    if(act==='answer')return S.solved?undefined:reveal(s);
    if(act==='pick')return answer(n===s.right,el,s,n);
    if(act==='next'){
      if(s.kind==='you')env.state.name=env.root.querySelector('#ownName').value.trim().split(/\s+/)[0]||env.state.name;
      if(!S.from && S.i===p.through[S.clip])p.through[S.clip]++;
      if(S.i+1<C.steps.length)return open(S.clip,S.i+1,S.from);
      const then=onwards();
      if(S.from)(p.back??={})[S.from+'.'+(S.clip+1)]=true;
      else if(p.through[S.clip]<C.steps.length){p.at[S.clip]=p.through[S.clip]}
      else{p.done[S.clip]=true;p.at[S.clip]=0;env.scene?env.scene(S.clip+1):env.state.watched[S.clip+1]=true}
      if(S.from||p.done[S.clip])tutor?.tell('scene',{chapter:here(),scene:S.clip+1});
      if(then)return enter(then);
      home();
    }
  }
  // ---- for a tutor (tutor.js explains it)
  const tutor=window.LivTutor;
  function context(){
    if(!env)return null;const L=lesson(), base={chapter:here(),number:S?.from?env.back.find(b=>b.number===S.from)?.place:env.place??number,title:L.title};
    if(!S)return {...base,scene:null,step:null};
    const C=L.clips[S.clip], s=C.steps[S.i], rule=C.steps.find(x=>x.kind==='keep')?.rule;
    return {...base,scene:{n:S.clip+1,german:C.de,english:C.en},step:{n:S.i+1,of:C.steps.length,kind:s.kind},who:s.who||null,
      german:s.kind==='ear'?null:s.kind==='build'?null:s.de?bare(s.de):null,english:s.en||s.q||null,
      choices:s.kind==='gap'?s.opts:s.text||(s.kind==='build'?s.order.map(k=>pieces(s)[k]):null),
      picture:s.shot?LivStage.words(pic(s.shot)):null,rule:rule?bare(rule):null,asOnePiece:!!s.one,solved:!!S.solved};
  }
  // the same place for help.js: with the solution, which stays on this page
  function task(){
    if(!env)return null;
    if(!S)return {chapter:number,kind:'home'};
    const from=here();
    const s=lesson().clips[S.clip].steps[S.i], at={chapter:from,scene:S.clip+1,step:S.i,solved:!!S.solved,shots:s.shot?[s.shot]:s.kind==='ear'&&s.opts?s.opts:[]};
    if(s.kind==='gap')return {...at,kind:'gap',sort:LivHelp.sortOf(from,s.de,s.right),answers:[s.right],line:s.de.replace('___',s.right),sentence:s.de,choices:s.opts};
    if(s.kind==='build')return {...at,kind:'build',answers:[bare(s.de)],line:bare(s.de),sentence:null,choices:s.order.map(k=>pieces(s)[k])};
    if(s.kind==='ear')return {...at,kind:s.opts?'ear':'earText',answers:[s.say,...(s.text?[s.text[s.right]]:[])],line:s.say,question:s.q,choices:s.text||null};
    if(s.kind==='you')return {...at,kind:'you',line:bare(s.de)};
    return {...at,kind:'look',said:s};
  }
  // where the learner is, for feedback (../feedback.mjs): the open scene and step, never what was typed
  function where(){
    if(!env)return null;
    if(!S)return {section:'Lesson overview',spot:'step',label:own().title};
    const C=lesson().clips[S.clip], s=C.steps[S.i];
    const kinds={say:'Listen',ear:'Listen and choose',gap:'Fill the gap',you:'Your turn',build:'Build a sentence',keep:'Review'};
    return {section:'Step lesson',item:`Scene ${S.clip+1} · step ${S.i+1} (${kinds[s.kind]})`,label:C.de,
      text:bare(s.de||s.say||s.ask||s.q||s.rule||''),spot:`step.${S.clip+1}.${S.i+1}`,from:S.from||0};
  }
  async function listen(el,s){
    stop();el.classList.add('st-on');const mine=token, at=context();
    let r=null;try{r=await tutor.guest.listen(at)}catch{}
    if(mine!==token||!el.isConnected)return;el.classList.remove('st-on');
    const you=env.root.querySelector('.st-you span');if(you&&r?.note){you.textContent=r.note;inView(you)}
    tutor.tell('spoken',{at,ok:!!r?.ok});
  }
  // the whole chapter in the form the voice call already uses: pictures with a key and one row per scene
  function script(){
    const said=t=>String(t??'').replace(/\*([^*]+)\*/g,'[$1]');   // German stays marked for the voice
    const L=own(), cards=new Map(), rows=[];
    L.clips.forEach((C,c)=>{const pairs=[];
      C.steps.forEach((s,i)=>{if(s.kind!=='say')return;const key=`c${c+1}s${i+1}`;cards.set(key,[c+1,s.au?.[0]??'',pic(s.shot,L),bare(s.de),s.en,s.who,said(s.with)]);pairs.push([key,bare(s.de)])});
      const k=C.steps.find(x=>x.kind==='keep');rows.push([C.en,C.de,pairs,k?bare(k.rule):'','scene',k?said(k.rule):''])});
    return {cards,rows};
  }
  const desk={context,script,
    show:key=>{const m=/^c(\d+)s(\d+)$/.exec(key);if(m&&own().clips[m[1]-1]?.steps[m[2]-1])open(m[1]-1,m[2]-1)},
    play:()=>S&&hear(false),slowly:()=>S&&hear(true),
    next:()=>env?.root.querySelector('[data-go="next"]')?.click(),back:()=>env?.root.querySelector('[data-go="prev"]')?.click(),
    scene:n=>{if(env&&own().clips[n-1])open(n-1,0)},home:()=>env?.root.querySelector('[data-go="home"]')?.click(),
    hint:text=>{const at=env?.root.querySelector('.st-say,.st-you span');if(at){S?.mark?.('assisted');at.textContent=text;inView(at)}},
    refresh:()=>{if(env&&S&&env.root.querySelector('.st-forward [data-go="next"]'))forward()}};
  tutor?.connect(desk);

  document.addEventListener('click',click);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  return {
    // Every chapter is its own small file and is only fetched when it is opened.
    load:chapter=>window.LivSteps?.[chapter]?Promise.resolve(true):new Promise(done=>{const s=document.createElement('script');s.src='schritte/'+chapter+'.js?v=2';s.onload=()=>done(!!window.LivSteps?.[chapter]);s.onerror=()=>done(false);document.head.append(s)}),
    has:chapter=>{number=chapter;return !!window.LivSteps?.[chapter]},
    task,where,script:()=>env&&own()?script():null,
    // a moving picture on any page
    picture:show,quiet:()=>{stop()},get sounding(){return !audio.paused},
    // a scene from another chapter that arrived late: show its card, but never interrupt an open scene
    joined(){if(env&&!S&&env.root.querySelector('.st-home'))overview()},
    mount(e){env=e;LivHelp.from(task);tutor?.connect(desk);const p=store();if(p.open!=null&&own().clips[p.open])open(p.open);else overview()},
    leave(){S?.mark?.('skipped');stop();live=[];S=null},
    // Readings and listening stories show the scene that fits their text.
    artwork:{
      still:(i,mini,own)=>`<canvas data-art="${env?.esc?env.esc(own||lesson().reading[i-1]):(own||lesson().reading[i-1]).replace(/"/g,'&quot;')}" aria-hidden="true"></canvas>`,
      paintStills:root=>root.querySelectorAll('[data-art]').forEach(cv=>show(cv,cv.dataset.art.includes('|')?cv.dataset.art:shotOf(cv.dataset.art),{still:true,pose:1.35,quiet:true})),
    },
  };
})();
