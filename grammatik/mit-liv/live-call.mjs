import {liveTransport} from './live-transport.mjs?v=2';
import {directTransport,redeemCode} from './live-direct.mjs?v=6';
import {conversation} from './live-speech.mjs?v=16';
import {teachingBoard} from './live-board.mjs?v=5';
import {screenOf,lessonIndex,describe,LONG} from './live-context.mjs?v=4';
// Liv as she teaches now. The voice service says in its answer whether a call gets her (teacher:'class').
import {conversation as classTalk} from './live-class.mjs?v=5';
import {teachingBoard as slides} from './live-slides.mjs?v=2';
import {lessonPack,packed} from './live-pack.mjs?v=3';

// Works on every A1 and C1 lesson page. page is what the call needs from it (app.js for Chapter 1, verbs.js for the others):
//   root, notice(text), pause()      its element, a short message, stop everything that sounds
//   garden()                         loads the picture of Liv (liv/garden.js)
//   title                            what to say when nothing on the page is open
//   boards()                         {chapter, level, steps, film, lines}: the step lesson and the film Liv may show boards
//                                    from. level says how Liv teaches: "A1" (also without it) or "C1"
//   optional: example() what the learner looks at when tutor.js does not know · film() the film's lines and pictures ·
//   rig() and mode() Liv when she already stands on the page herself
// Only authored lesson content goes to Liv. Personalised greetings, answer fields, grades and the profile never do.
function el(name,text,cls){
  const node=document.createElement(name);
  if(text)node.textContent=text;
  if(cls)node.className=cls;
  return node;
}
function makeButton(text,action,cls){
  const b=el('button',text,cls);b.type='button';b.onclick=action;return b;
}
export function install(config,page){
  const {root,notice,signal}=page;
  // A1 owns a document. A C1 concept lives on a route and releases its
  // microphone, call, keyboard shortcuts and layout when that route closes.
  const tutor=page.tutor??window.LivTutor;
  const listen=(target,name,fn,capture=false)=>target.addEventListener(name,fn,{capture,signal});
  const lessonExample=()=>page.example?.()||screenOf(tutor?.here)||page.title;
  const siteStyle=el('style',`
    @media(min-width:1060px){body.with-live-tutor{padding-right:376px}}
    @media(max-width:1059px){body.with-live-tutor{padding-bottom:calc(var(--live-tutor,90px) + 16px)}body.with-live-tutor .st-foot{bottom:var(--live-bar,80px)}}
    .modelLine .tutor-word{background:#ffe187;color:#57370d;border-radius:.25em}
  `);
  document.head.append(siteStyle);
  const host=el('aside');
  host.setAttribute('aria-label','Talk to Liv');
  const panel=host.attachShadow({mode:'open'});
  const style=el('link');style.rel='stylesheet';style.href=new URL('./live-call.css?v=12',import.meta.url).href;
  const launch=makeButton('Talk to Liv',show,'launch');
  const shell=el('section',null,'call');
  const picture=el('div',null,'stage');
  const canvas=el('canvas');
  const tag=el('strong',null,'tag');tag.hidden=true;
  picture.append(canvas,tag);
  const body=el('div',null,'content');
  shell.append(picture,body);panel.append(style,launch,shell);
  // On a small screen Liv is a bar at the bottom. The page keeps room for it, so everything can still be reached.
  const room=new ResizeObserver(()=>{
    const all=shell.offsetHeight,slide=shell.querySelector('.lessonBoard')?.offsetHeight||0;
    document.body.style.setProperty('--live-tutor',all+'px');document.body.style.setProperty('--live-bar',all-slide+'px');
  });room.observe(shell);
  document.body.append(host);
  // Online the learner's own account opens the call. On the owner's Mac it is still the private test code.
  const online=!!config.livUrl,account=config.account;
  let channel,chat,actor,drawing,loading,connected=false,waiting=false,young='',code='',attempt=0,example='';
  const current=()=>page.rig?.()??actor;
  const mark=(word='')=>{
    root.querySelectorAll('.modelLine .syllable').forEach(n=>{
      const k=n.textContent.toLowerCase().replace(/[^a-zäöüß]/g,'');
      n.classList.toggle('tutor-word',!!k&&word.toLowerCase().split(' ').includes(k));
    });
    tag.hidden=!word;tag.textContent=word;
  };
  function restore(){
    mark();
    const own=page.rig?.();
    if(own)own.act(page.gesture(),null,page.mode?.()||'');else actor?.act('nod',null,'');
  }
  function pause(){
    page.pause();window.LivStep?.quiet();
    root.querySelectorAll('.syllable.lit').forEach(n=>n.classList.remove('lit'));
  }
  const shows=shot=>typeof shot==='string'&&shot?describe(LivStage.words(shot)):'';
  // An answer that would solve the open exercise is stopped before it is heard. The example takes its place.
  const leaks=text=>tutor?.leaks(text)??false;
  const onPage=line=>{const here=tutor?.here;return !!here?.picture&&!here.exercise&&here.german===line};
  const explain=(keys,stop)=>chat?.explainView(keys,stop);
  let touched=0;for(const t of ['pointerdown','keydown','wheel','touchmove'])root.addEventListener(t,()=>{touched=Date.now()},{passive:true});
  // Two Livs, each with her own way of talking and her own boards. kit is the one of the open call.
  const kits={
    class(){
      const {chapter,level,steps,film,lines}=page.boards?.()??{},topic=film?.start?.text?.replace(/^.*?Chapter \d+ · /,'');
      const pack=lessonPack({chapter,level,title:steps?.title?steps.title+(topic?' ('+topic+')':''):page.title,steps,film,lines,shows});
      const board=slides(shell,el,makeButton,explain,pack,{leaks,onPage});
      return {talk:classTalk,choice:{'class/1':'Liv'},hide:board.hide,
        example(x){if(x?.picture)pack.boards.set('example',{k:'example',kind:'picture',shot:x.picture,de:x.german,en:x.english});else pack.boards.delete('example')},
        api:{lesson:packed(pack),...(level==='C1'&&{room:LONG,held:'Die Lösung verrate ich nicht. Aber ich helfe dir gern mit der Regel.'}),show:board.show,say:board.say,turn:board.turn,write:board.write,prepare:board.prepare,ahead:board.fetchAhead,visible:()=>board.keys,rescue(){if(pack.boards.has('example'))board.show(['example'])},
          // Somebody who is busy with the page is not waiting for a hint.
          calm:()=>Date.now()-touched>8000&&!document.hidden}};
    },
    earlier(){
      const guide=lessonIndex(tutor?.lesson()??window.LivStep?.script(),page.film?.()??{cards:[],rows:[]},page.title,shows);
      const board=teachingBoard(shell,el,makeButton,explain,guide.cards,onPage);
      return {talk:conversation,hide:board.hide,
        example(x){if(x?.picture)guide.cards.set('example',['',null,x.picture,x.german,x.english,'An example like it']);else guide.cards.delete('example')},
        api:{lesson:guide.rows,cards:guide.cards,present:board.present,rescue(reply){if(guide.cards.has('example'))board.present('example',reply)},
          presentWords(text,reply){if(!page.rig?.())board.words(text,reply)}}};
    }
  };
  let kit=null;const made={};
  function use(name){const next=made[name]??=kits[name]();if(kit&&kit!==next)kit.hide();kit=next;kit.example(tutor?.here?.exercise?.example);return kit}
  const hideBoard=()=>kit?.hide();
  const api={
    leaks,
    lessonSounding:()=>!!(window.LivStep?.sounding||window.LivHelp?.sounding),
    inCall:on=>shell.classList.toggle('live',on),
    el,makeButton,mouthAt:(...a)=>drawing?.mouthAt(...a),restore,title:page.title,
    silence:()=>current()?.stop(),wake:ms=>current()?.wake(ms),
    beforeCall(){
      pause();connected=true;chat.focusOn(lessonExample());
    },
    afterCall(){connected=false;hideBoard();kit?.api.ahead?.(false)},
    speaking:draw=>current()?.act('explain',draw,page.rig?.()?page.mode?.()||'':''),
    demonstrate(mode,word,draw,changed){
      mark(word);
      if(!changed)return;
      const gesture=mode==='self'?'self':mode==='team'||mode==='solo'?'kick':'present';
      const rig=current();
      rig?.act(gesture,draw,mode==='self'?'':mode);
      if(mode==='cat'||mode==='ball')rig?.touch(mode);
    }
  };
  function collapse(){
    hideBoard();++attempt;
    chat?.dispose();chat=null;connected=false;
    channel?.close();channel=null;
    body.replaceChildren();shell.hidden=true;corner();
    document.body.classList.remove('with-live-tutor');
  }
  function show(){
    if(!shell.hidden)return;
    launch.hidden=true;shell.hidden=false;document.body.classList.add('with-live-tutor');
    if(!loading){
      loading=page.garden().then(g=>{
        drawing=g;const land=el('div');land.innerHTML=g.hills;picture.prepend(...land.childNodes);
        return g.init(canvas,()=>picture.hidden=true);
      }).then(rig=>{
        if(signal?.aborted){rig.dispose?.();return}
        actor=rig;actor.act('wave',null,'');refresh();
      }).catch(()=>{picture.hidden=true});
    }
    if(online||code)activate(code);
    else unlock();
    refresh();
  }
  function heading(...rest){
    const top=el('div',null,'meter');
    const close=makeButton('×',collapse,'closeChat');close.setAttribute('aria-label','Close');
    top.append(el('strong','Liv · AI tutor'),close);
    body.replaceChildren(top,el('h2','Talk to Liv'),...rest);
  }
  // After signing in, or after a code was accepted elsewhere on the site, the panel goes on by itself.
  function signIn(message='Sign in to talk to Liv. Your lessons stay free without it.'){
    waiting=true;
    heading(el('p',message,'status'),makeButton('Sign in',()=>account.open()));
  }
  // The first time: what happens with the voice, and how old the person is. The voice service remembers the answer.
  // Somebody under 18 needs a parent, and the service says from which age on that is possible (18: not at all).
  // The service says which company gives her the voice.
  let speaks='Microsoft or Google';
  const goes=()=>'Liv is an AI. What you say goes to OpenAI, and her answers go to '+speaks+', which gives her a voice. OpenAI may keep the conversation for up to 30 days to prevent misuse. We don’t record it.';
  function more(){
    const link=el('a','Privacy');link.href=new URL('../../#/privacy',document.baseURI);link.target='_blank';link.rel='noopener';
    const row=el('p',null,'links');row.append(link,makeButton('I have a code',()=>needsCode(),'plain'));return row;
  }
  function askAge(from){
    if(young==='ask')return askParent();
    if(young==='no')return tooYoung(from);
    const choice=(text,next,how)=>makeButton(text,()=>{young=how;next(from)},'soft');
    heading(el('p',goes(),'notice'),el('p','Please don’t tell her private things, like your address.','notice'),
      makeButton('I am 18 or older',()=>activate('','adult')),
      ...(from<18?[choice(from>16?'I am 17':from===16?'I am 16 or 17':from?`I am ${from} to 17`:'I am under 18',askParent,'ask')]:[]),
      ...(from?[choice('I am under '+from,tooYoung,'no')]:[]),more());
  }
  function tooYoung(from){
    heading(el('p',(from<18?`For now, you need to be ${from} or older to talk to Liv.`:'For now, Liv only talks with adults.')+' All lessons and exercises are still here for you, and “How does this work?” helps you in every exercise.','notice'),makeButton('Back to the lesson',collapse));
  }
  function askParent(){
    heading(el('p','Please show this to your mother, father or guardian.','notice strong'),
      el('p',goes().replace('What you say','What your child says'),'notice'),
      el('p','Liv only teaches German, but she can make mistakes. Your child should not tell her private things, like an address.','notice'),
      makeButton('I am the parent or guardian, and I agree',()=>activate('','parent')),makeButton('Not now',collapse,'soft'),more());
  }
  // A parent can take the agreement back in the same window where it was given.
  function takeBack(){
    chat?.dispose();chat=null;channel?.close();channel=null;young='ask';
    heading(el('p','A parent agreed that this account may talk to Liv. If you take that back, Liv stays closed until a parent agrees again.','notice'),
      makeButton('Take it back',()=>activate('','none')),makeButton('Keep it',()=>activate(''),'soft'));
  }
  function needsCode(message=''){
    waiting=true;
    const form=el('form',null,'unlock');
    const label=el('label','Your code');label.htmlFor='livcode';
    const input=el('input');input.id='livcode';input.required=true;input.maxLength=20;input.placeholder='LIV-XXXX-XXXX';
    input.autocomplete='off';input.spellcheck=false;input.autocapitalize='characters';
    const button=el('button','Continue');button.type='submit';
    const status=el('p',message,'status');status.setAttribute('role','status');
    form.append(label,input,button,status);
    form.onsubmit=async e=>{
      e.preventDefault();button.disabled=true;status.textContent='Checking…';
      try{await redeemCode(account,config.workerUrl,input.value.trim());if(form.isConnected)activate('')}
      catch(e){status.textContent=e.message;button.disabled=false}
    };
    heading(el('p','With a code from Deutschklinik, you can talk to Liv longer each day, and she has a different voice.','status'),form,makeButton('Back',()=>activate(''),'plain'));
  }
  function unlock(message=''){
    body.replaceChildren();
    const top=el('div',null,'meter');
    const close=makeButton('×',collapse,'closeChat');close.setAttribute('aria-label','Close');
    top.append(el('strong','Voice test on this Mac'),close);
    const form=el('form',null,'unlock');
    const label=el('label','Your private test code');label.htmlFor='invite';
    const input=el('input');input.id='invite';input.type='password';input.required=true;
    input.autocomplete='off';input.placeholder='Paste the code from your file';
    input.maxLength=70;input.spellcheck=false;input.autocapitalize='off';
    const button=el('button','Connect to Liv');button.type='submit';
    const status=el('p',message,'status');status.setAttribute('role','status');
    form.append(label,input,button,status);
    form.onsubmit=e=>{e.preventDefault();const value=input.value.trim();input.value='';activate(value)};
    body.append(top,el('h2','Talk to Liv'),form,el('p','For the invited adult tester only. Your microphone stays off until you choose to speak.','privacy'));
  }
  async function activate(value,confirm){
    const id=++attempt;waiting=false;
    if(online&&!account?.user())return signIn();
    body.replaceChildren(el('p','Connecting to Liv…','status'),makeButton('Cancel',collapse,'soft'));
    let pending;
    try{
      pending=await (online?directTransport(account,config.livUrl):liveTransport(value,config));
      const state=await pending.access(false,undefined,confirm);
      if(attempt!==id){pending.close();return}
      code=value;channel=pending;body.replaceChildren();
      pending.onDisconnect=()=>{
        if(channel!==pending)return;
        collapse();notice('Voice disconnected. Tap Talk to Liv to reconnect.');
      };
      example=lessonExample();
      const liv=use(state.teacher==='class'?'class':'earlier');
      chat=liv.talk(body,{...api,...liv.api,live:{...channel,...(liv.choice&&{comparison:liv.choice}),access:(start,signal)=>start?channel.access(true,signal):Promise.resolve(state)},example},5,collapse);
      if(state.parent){const row=el('p',null,'links agreed');row.append(makeButton('Parent’s agreement',takeBack,'plain'));body.append(row)}
    }catch(e){
      pending?.close();
      if(attempt!==id)return;
      code='';
      if(online){
        if(e.message==='signin')return signIn('Please sign in again.');
        if(e.message==='consent'||e.message==='restricted'){if(e.company)speaks=e.company;return askAge(e.from??18)}
        return heading(el('p',e.message==='confirm'?'Confirm your account first. The link is in your e-mail.':'Liv could not connect. Your lesson works without her.','status'),makeButton('Try again',()=>activate('')));
      }
      unlock(e.message==='code'||e.message==='restricted'?'Check the test code. Never enter an API key.':'Liv could not connect. Check the invitation or try again in a moment.');
    }
  }
  function refresh(){
    kit?.example(tutor?.here?.exercise?.example);
    if(shell.hidden){corner();return}
    picture.hidden=!!page.rig?.();
    if(!chat)return;
    if(connected)pause();
    const next=lessonExample();
    if(example!==next)hideBoard();
    example=next;chat.focusOn(example);
  }
  root.addEventListener('input',e=>{
    if(e.target.id==='timeline'&&chat){
      if(connected)pause();
      hideBoard();example=lessonExample();chat.focusOn(example);
    }
  });
  // An explicit request to play a clip or record a practice answer takes
  // priority over the live microphone. No recording goes to both features.
  root.addEventListener('click',e=>{
    if(connected&&e.target.closest('[data-act="toggle"],[data-act="hear"],[data-act="introAgain"],[data-act="watch"],[data-act="full"],[data-act^="phrase"],[data-act^="listen"],[data-act="record"],[data-read="record"],[data-read="play"],[data-read="replay"],[data-read="mine"]'))chat?.end();
  },true);
  root.addEventListener('click',e=>{
    if(!chat)return;
    const line=e.target.closest('.lr-line,.modelLine,#roleWords,.sentence');
    if(line && page.example?.()){
      if(connected)pause();
      const text=page.rig?.()?lessonExample():line.querySelector('span')?.textContent||line.textContent;
      if(text)chat.focusOn(text);
    }
  });
  listen(document,'visibilitychange',()=>{if(document.hidden)chat?.hide()});
  listen(window,'pagehide',collapse);
  if(online){
    const again=()=>{if(waiting&&!shell.hidden)activate('')};
    const out=()=>{if(!shell.hidden)collapse()};
    const site=window.parent;
    for(const [name,act] of [['acct:in',again],['speak:access',again],['acct:out',out]]){
      listen(site,name,act);window.addEventListener('pagehide',()=>site.removeEventListener(name,act),{once:true,signal});
    }
  }
  listen(document,'keydown',e=>{
    if(e.composedPath().includes(host)&&e.key!=='Escape')e.stopPropagation();
  },true);
  listen(document,'keydown',e=>{if(e.key==='Escape'&&!shell.hidden&&!document.querySelector('dialog[open]'))collapse()});
  // Pages without a button of their own get one in the corner.
  function corner(){launch.hidden=!!root.querySelector('.lh-talk')}
  // Every new step or answer is news for Liv.
  tutor?.attach?.({name:'Liv',talk:show});
  tutor?.on?.(e=>{if(e.type!=='help')queueMicrotask(refresh)});
  // An invitation opens her at once. Everybody else taps the button.
  shell.hidden=true;if(config.open)show();refresh();
  signal?.addEventListener('abort',()=>{
    collapse();room.disconnect();actor?.dispose?.();siteStyle.remove();host.remove();
    for(const key of ['--live-tutor','--live-bar'])document.body.style.removeProperty(key);
  },{once:true});
  return {refresh,show,stop:()=>chat?.end(),get running(){return connected}};
}
