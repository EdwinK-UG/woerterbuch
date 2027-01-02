// The call with Liv as she teaches now: the same panel as live-speech.mjs, with boards that Liv chooses word by word, and a
// prepared introduction that the learner can stop at any time. live-call.mjs decides which of the two a call gets.
import {collectPhrase,openingWait,schedule,micSource} from './live-audio.mjs?v=2';
export function timeLeft(ms){
  const n=Math.max(0,Math.ceil(ms/1000));
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
const reasons={
  ended:'The conversation has ended.',idle:'Liv paused after a quiet minute.',
  busy:'Liv is open on another device. Finish there first.',
  limit:'This session reached its time limit. The lesson is still free.',
  empty:'Your live minutes are used up for this month. The lesson is still free.',
  today:'That was your time with Liv for today. Come back tomorrow. The lesson is still free.',
  restricted:'Live chat isn’t enabled for this account.',
  provider:'Liv could not reach OpenAI. Check the project key, model access and billing.',
  offline:'Live chat is offline. You can keep playing for free.',
  full:'Many people are talking to Liv right now. Try again in a few minutes.',budget:'Liv has talked enough for today. Come back tomorrow. The lesson is still free.',month:'Liv has talked enough for this month. She is back on the 1st. The lesson is still free.',
  pace:'Let’s take a short break before trying again.',wait:'Please wait a moment and try again.',
  mic:'No microphone found. Check your audio input or type instead.',
  denied:'Allow microphone access for this site in your browser and in Mac System Settings → Privacy & Security → Microphone. Then try again.',
  hidden:'Liv stopped when you left the page.'
};
// Only these spoken phrases can select a pose. Prefer a complete phrase
// to a noun inside it so the ball pass can finish.
export function lessonCue(words,i,mode){
  const w=words[i],after=words[i+1],before=words[i-1];
  if(w==='ich')return [after==='spiele'?'solo':'self','ich'];
  if(w==='du')return [after==='spielst'?'your':'friend','du'];
  if(w==='wir')return ['team','wir'];
  if(w==='spiele'||w==='spielst'||w==='spielen')return [w==='spiele'?'solo':w==='spielst'?'your':'team',w];
  if(['schlafen','schläft','schlafe','schläfst'].includes(w))return ['sleep',w];
  if(w==='der'&&after==='ball')return ['ball','der Ball'];
  if(w==='die'&&after==='katze')return ['cat','die Katze'];
  if(w==='minka'||w==='katze')return ['cat',w];
  if(w==='mit'&&after==='minka')return ['friend','mit Minka'];
  if((w==='mit'&&after==='dem')||w==='dem'||w==='ball'){
    const keep=['solo','your','team'].includes(mode)&&words.slice(Math.max(0,i-4),i).some(x=>/^spiel(e|st|en)$/.test(x));
    return [keep?mode:(w==='ball'&&before!=='dem'?'ball':'with'),w==='mit'?'mit dem Ball':w];
  }
  return null;
}
// Finds the words of a spoken piece in the written reply, letter by letter: "der-word" is spoken as two words and written
// as one. place remembers how far the reply has been spoken. Every word comes with its own time in the recording.
export function follow(written,place,piece,start){
  const out=[];
  piece.text.split(/\s+/).forEach((part,k)=>{
    const w=part.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');if(!w)return;
    const skip=()=>{while(place.i<written.length&&place.at>=written[place.i].length){place.i++;place.at=0}};skip();
    if(!written[place.i]?.startsWith(w,place.at)){
      const near=written.slice(place.i,place.i+4).findIndex(x=>x.startsWith(w));if(near<0)return;
      place.i+=near;place.at=0;
    }
    const [ms,de]=piece.words?.[k]??[0,0];
    out.push({i:place.i,at:start+ms/1000,lang:de?'de':'en',group:de,text:part});place.at+=w.length;
  });
  return out;
}
export function conversation(host,api,cue,back){
  const {live,el,makeButton:button}=api;
  host.lang='en';
  // Round buttons with a picture everybody knows from phone calls. The words are there for screen readers and on a wide screen.
  const icons={mic:'M12 15a3.2 3.2 0 0 0 3.2-3.2V6.2a3.2 3.2 0 0 0-6.4 0v5.6A3.2 3.2 0 0 0 12 15Zm6-3.4a6 6 0 0 1-12 0M12 17.8V21',off:'M8.8 8.8v3a3.2 3.2 0 0 0 5 2.6M15.2 11V6.2a3.2 3.2 0 0 0-6.1-1.3M6 11.6a6 6 0 0 0 9.6 4.8M18 11.6a6 6 0 0 1-.4 2.1M12 17.8V21M4 4l16 16',
    stop:'M7.5 7.5h9v9h-9Z',more:'M6 12h.01M12 12h.01M18 12h.01',end:'M4.2 14.6c4.4-4.3 11.2-4.3 15.6 0l-2.2 2.5-3-1.6v-2.3a9.6 9.6 0 0 0-5.2 0v2.3l-3 1.6Z'};
  const iconButton=(icon,text,action,cls)=>{
    const b=button('',action,'round '+cls);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg><span></span>';
    b.set=(name,label,title=label)=>{b.firstChild.firstChild.setAttribute('d',icons[name]);b.lastChild.textContent=label;b.setAttribute('aria-label',title);b.title=title};
    b.set(icon,text);return b;
  };
  const meter=el('div','');meter.className='meter';
  const badge=el('strong','Liv · AI tutor'),balance=el('span','');
  meter.append(badge);
  const choice=el('select','');choice.className='voiceChoice';choice.setAttribute('aria-label','Compare tutors');
  if(live?.comparison)for(const [value,name] of Object.entries(live.comparison))choice.add(new Option(name,value));
  const providerRow=el('label','Voice','speedRow');
  const provider=el('select');provider.setAttribute('aria-label','Liv’s voice');
  provider.add(new Option('Liv · Hybrid',''));providerRow.append(provider);
  let company='ElevenLabs, Microsoft or Google';
  const voiceUsage=el('small','','apiUsage');voiceUsage.hidden=true;
  let characters=0;
  const sub=el('div','');sub.className='speech';sub.setAttribute('aria-live','polite');
  const note=el('p','');note.className='status';note.setAttribute('role','status');
  const form=el('form','');form.className='askForm';
  const input=el('input','');input.type='text';input.autocomplete='off';input.maxLength=240;
  input.placeholder='Ask a German question…';input.setAttribute('aria-label','Your question');
  const ask=button('Ask',()=>{});ask.type='submit';form.append(input,ask);
  const controls=el('div','');controls.className='actions talk';
  const bar=el('div','');bar.className='bar';const more=el('div','');more.className='more';let wide=false;
  const beginMic=button('Talk to Liv',()=>start(true));
  const beginText=button('Type instead',()=>start(false),'soft');
  const mic=iconButton('off','Mic off',()=>stream?disableMic():startMic(),'microphone');
  const mute=button('Mute Liv',()=>{muted=!muted;if(volume)volume.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.004);mute.textContent=muted?'Unmute Liv':'Mute Liv';mute.setAttribute('aria-pressed',String(muted));layout();},'soft');
  // The slides come first. What Liv says is written along only for those who want it, or who cannot hear her.
  let subs=false,spoken=false,unheard=false;
  try{subs=localStorage.getItem('liv-subtitles')==='on'}catch{}
  const subtitles=button('',()=>{subs=!subs;try{localStorage.setItem('liv-subtitles',subs?'on':'off')}catch{}layout();},'soft');
  const interrupt=iconButton('stop','Stop reply',()=>cut(true),'soft');
  const extra=iconButton('more','More',()=>{wide=!wide;layout()},'soft');
  const end=iconButton('end','End chat',()=>stop(),'hangup');
  const leave=button('×',back,'closeChat');
  leave.setAttribute('aria-label','Back to lesson');leave.title='Back to lesson';
  meter.append(leave);
  const disclaimer=el('p','','privacy');
  const tell=()=>{disclaimer.textContent='Liv is an AI and can make mistakes. Your words go to OpenAI, her answers to '+company+'. Please leave out private details.'};tell();
  controls.append(beginMic,beginText);
  const usage=el('small','');usage.className='apiUsage';usage.hidden=true;
  const speedRow=el('label','Liv’s pace','speedRow');
  const speed=el('select');speed.setAttribute('aria-label','Pace for Liv’s next reply');
  for(const [index,label] of ['Gentle','Slower','Extra slow'].entries())speed.add(new Option(label,String(index)));
  speedRow.append(speed);speedRow.hidden=true;
  speed.onchange=()=>{
    if(ready)send({type:'pace',level:Number(speed.value)});
    if(playing.size||response)note.textContent='New pace from my next reply';
  };
  // How much the service takes about the screen. A C1 exercise needs more room.
  const room=api.room||235;
  let example='';
  let reply=0,events=[],wanted=[],place={i:0,at:0},hush=0,nudged=false;
  function explainView(keys,stop){
    if(!ready)return;
    if(stop)cut(true);
    const board=keys.length?'Visible board, left to right: '+keys.join(' + ')+'. ':'';
    send({type:'focus',example:(board+example).slice(0,room)});
  }
  function focusOn(value){
    const next=(value||api.title||'A1').slice(0,room);
    if(next===example)return;
    example=next;
    // What Liv said before may hold the answer of an exercise that has just opened, so it leaves the screen.
    if(ready){cut(true);send({type:'focus',example});if(/^Exercise/.test(example)){write('');note.textContent='Ask me how this exercise works.';}}
  }
  // The prepared introduction of a chapter: where it is, back, pause, next. Whoever just speaks up stops it as well.
  const course=el('div','','course'),where=el('span','','where'),steer=(text,what,cls='soft')=>button(text,()=>{if(ready)send({type:'class',do:what})},cls);
  const begin=steer('Introduce this topic','start',''),chat=steer('Just talk','talk'),earlier=steer('Back','back'),pause=steer('Ask a question','ask',''),proceed=steer('Go on','go',''),later=steer('Next','next');
  course.append(where,begin,chat,earlier,pause,proceed,later);let klass=null;
  function showCourse(){
    const s=ready?klass?.state:'';course.hidden=!['offer','playing','waiting'].includes(s);
    begin.hidden=s!=='offer';chat.hidden=s!=='offer'||!reply;earlier.hidden=later.hidden=s==='offer';pause.hidden=s!=='playing';proceed.hidden=s!=='waiting';
    where.hidden=s==='offer';if(klass?.part)where.textContent=klass.part+' of '+klass.of+' · '+klass.name;later.disabled=klass?.part===klass?.of;
  }
  bar.append(note,mic,interrupt,extra,end);
  more.append(balance,speedRow,mute,subtitles);if(live?.comparison)more.append(usage,voiceUsage);
  host.append(meter,sub,course,bar,form,more,controls);
  if(live?.comparison)host.append(choice,providerRow);
  host.append(disclaimer);
  let alive=true,running=false,ready=false,muted=false,remaining=null,per='month',deadline=0,attempt=0;
  let conn,ctx,volume,stream,source,proc,worklet=false,micPending=false,timer,abort,early=[];
  let pendingText=null,lastQuestion=-Infinity,thinking=false,epoch=0;
  let next=0,first=null,response=false,talking=false,caption='',nodes=[],activeIndex=-1;
  const playing=new Map();
  let phrase=null,collect=null,opening=null,turnGain=null,words=[],cursor=-1;
  focusOn(api.example);
  function layout(){
    for(const b of [beginText,beginMic])b.hidden=running||!remaining;
    api.inCall?.(running);meter.hidden=running;more.hidden=running?!wide:false;
    for(const b of [mic,mute,subtitles,extra,interrupt])b.hidden=!ready;
    if(muted)subtitles.hidden=true;
    extra.setAttribute('aria-expanded',String(wide));
    subtitles.textContent=subs?'Hide subtitles':'Show subtitles';
    sub.hidden=quiet();
    const hybrid=/^class\//.test(choice.value);
    speedRow.hidden=!ready||!hybrid;
    providerRow.hidden=running||!hybrid||provider.length<2; // one voice: nothing to choose
    mic.disabled=micPending;if(!thinking&&!pendingText&&!response&&!playing.size)interrupt.hidden=true;
    end.hidden=!running;choice.hidden=running||choice.length<2;showCourse();
    // Who talks needs no keyboard. It is there as soon as the microphone is off, and under “More”.
    form.hidden=!ready||!!stream&&!wide;disclaimer.hidden=running||!live;
    mic.set(stream?'mic':'off',stream?'Mic on':'Mic off',stream?'Turn the microphone off':'Turn the microphone on');
    mic.setAttribute('aria-pressed',String(!!stream));
    balance.textContent=remaining==null?'Free lesson':timeLeft(remaining)+' left '+(per==='day'?'today':'this month');
  }
  choice.onchange=layout;
  provider.onchange=()=>{
    company=/^Azure /.test(provider.selectedOptions[0]?.text||'')?'Microsoft':'ElevenLabs or Microsoft';
    tell();layout();
  };
  const quiet=()=>!sub.textContent||spoken&&!subs&&!muted&&!unheard;
  function write(text,reply=false){
    spoken=reply;
    sub.replaceChildren();nodes=[];activeIndex=-1;
    for(const word of text.split(/(\s+)/)){
      if(!word)continue;
      if(!word.trim()){sub.append(word);continue;}
      const span=el('span',word);nodes.push(span);sub.append(span);
    }
    clean=nodes.map(n=>n.textContent.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''));
    for(let j=0;j<clean.length;j++){
      if(lessonCue(clean,j,''))nodes[j].className='german';
    }
    for(const w of words)if(w.lang==='de'&&nodes[w.i])nodes[w.i].classList.add('german');
    sub.hidden=quiet();
  }
  let frame=0,lastWord=-1,mode='',clean=[];
  function direct(){
    if(!ctx||!talking)return;
    const t=ctx.currentTime;
    while(events.length&&events[0].at<=t)events.shift().run();
    if(t>=first&&nodes.length){
      while(cursor+1<words.length&&words[cursor+1].at<=t)cursor++;
      const i=words.length?(words[cursor]?.i??0):
        Math.min(nodes.length-1,Math.floor((t-first)/Math.max(.3,next-first)*nodes.length));
      if(i!==activeIndex){
        nodes[activeIndex]?.classList.remove('lit');nodes[i].classList.add('lit');activeIndex=i;
        if(sub.scrollHeight>sub.clientHeight)sub.scrollTop=Math.max(0,nodes[i].offsetTop-sub.offsetTop-sub.clientHeight/2);
      }
      while(lastWord<i){
        const step=lessonCue(clean,++lastWord,mode);
        if(step){
          const [nextMode,phrase]=step;
          api.demonstrate(nextMode,phrase,draw,mode!==nextMode);
          mode=nextMode;
        }
      }
    }
    frame=requestAnimationFrame(direct);
  }
  function draw(){
    if(!ctx)return null;
    const t=ctx.currentTime;
    // Match jaw opening to the actual playing samples. Vowels guide the pose.
    for(const {start,pcm} of playing.values()){
      const a=Math.floor((t-start)*24000);
      if(a<0||a>=pcm.length)continue;
      let power=0;
      for(let i=a;i<Math.min(a+384,pcm.length);i++)power+=pcm[i]*pcm[i];
      const value=Math.min(1,Math.sqrt(power/384)*8);
      const shape=api.mouthAt(nodes[activeIndex]?.textContent||'a',(t*4)%1);
      return {key:shape?.key||'aa',value};
    }
    return null;
  }
  function send(obj){if(conn?.readyState===1)conn.send(JSON.stringify(obj));}
  // At a time in the sound: show a board, light up a row.
  function plan(at,run,board=false){events.push({at,run,board});events.sort((a,b)=>a.at-b.at)}
  // Liv names the word at which each of her boards comes. They wait until that word has a time.
  function settle(now){
    while(wanted.length&&ctx){
      const {keys,word:n}=wanted[0],word=words.find(w=>w.i>=n);if(!word&&!now)return;
      wanted.shift();
      if(word&&word.at>ctx.currentTime)plan(word.at-.12,()=>api.show?.(keys),true);else api.show?.(keys);
    }
  }
  // She asked something and nothing came: one small hint, once.
  function listenOn(){
    clearTimeout(hush);if(!stream||nudged||!/\?[\s”"’')]*$/.test(caption))return;
    hush=setTimeout(()=>{if(!ready||!stream||thinking||response||playing.size)return;if(!api.calm?.())return listenOn();nudged=true;send({type:'cue',cue:'quiet'})},/^Exercise/.test(example)?20000:10500);
  }
  function idle(){
    if(!thinking&&!pendingText&&!response&&!playing.size){
      const spoken=talking;
      for(const e of events.splice(0))e.run();settle(true);
      cancelAnimationFrame(frame);talking=false;api.silence();nodes[activeIndex]?.classList.remove('lit');layout();
      if(spoken){first=null;api.onReplyEnd?.();listenOn();}
      note.textContent=klass?.state==='waiting'?'Ask me. Then we go on.':stream?'I’m listening':'Your turn';
    }
  }
  function cancelPending(){
    if(pendingText)clearTimeout(pendingText.timer);
    pendingText=null;thinking=false;
  }
  function cut(tell){
    if(tell&&ready&&(thinking||response||playing.size||first!==null))send({type:'interrupt',epoch:++epoch,ms:first===null?0:Math.max(0,Math.floor((ctx.currentTime-first)*1000))});
    cancelPending();
    const now=ctx?.currentTime||0;
    if(turnGain){
      turnGain.gain.cancelScheduledValues(now);
      turnGain.gain.setValueAtTime(turnGain.gain.value,now);
      turnGain.gain.linearRampToValueAtTime(0,now+.008);
      turnGain=null;
    }
    for(const x of playing.keys()){x.onended=null;try{x.stop(now+.009);}catch{}}
    // A board that was planned and now never comes: the service has to know what really is on the screen.
    const lost=wanted.length>0||events.some(e=>e.board);
    clearTimeout(opening?.timer);opening=null;collect=null;events=[];wanted=[];place={i:0,at:0};clearTimeout(hush);
    cancelAnimationFrame(frame);mode='';lastWord=-1;api.restore();
    playing.clear();phrase=null;words=[];cursor=-1;first=null;next=0;response=false;talking=false;api.silence();
    if(lost)explainView(api.visible?.()||[]);
    if(ready)idle();
  }
  function playOpening(){
    if(!opening)return;
    const {samples,timer}=opening;
    clearTimeout(timer);opening=null;
    play(samples);
  }
  function audio(data){
    const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
    const packet=new Int16Array(bytes.buffer);
    const samples=collect?collect(packet):packet;
    if(!samples)return;
    collect=null;
    // The rest of this sentence is already on its way: no need to wait for it.
    const hold=phrase&&first===null&&!phrase.flow&&!phrase.words ? openingWait(samples.length/24000,Number.isInteger(phrase.pace)) : 0;
    if(hold){
      opening={samples,timer:setTimeout(playOpening,hold)};
      return;
    }
    play(samples);
  }
  function play(samples){
    // Native realtime comparisons have no phrase headers. Their audio stays
    // on its continuous 24 kHz clock, with a small initial jitter buffer.
    const {at,skip}=phrase?
      schedule(ctx.currentTime,next,first===null,phrase.gap||0):
      {at:Math.max(next,ctx.currentTime+(first===null ? .085 : .012)),skip:0};
    const buf=ctx.createBuffer(1,samples.length-skip,24000),pcm=buf.getChannelData(0);
    for(let i=0;i<pcm.length;i++)pcm[i]=samples[i+skip]/32768;
    if(!turnGain){turnGain=ctx.createGain();turnGain.connect(volume);}
    const src=ctx.createBufferSource();src.buffer=buf;src.connect(turnGain);
    if(first===null)first=at;
    if(phrase){
      const aligned=follow(clean,place,phrase,at-skip/24000);
      for(const w of aligned)if(w.lang==='de')nodes[w.i].classList.add('german');
      // German words that follow each other are one thing she points at.
      for(let a=0;a<aligned.length;a++){
        if(aligned[a].lang!=='de')continue;
        let b=a;while(aligned[b+1]?.group===aligned[a].group)b++;
        const said=aligned.slice(a,b+1).map(w=>w.text).join(' ').replace(/[“”,;:]/g,'');
        plan(aligned[a].at,()=>api.say?.(said));a=b;
      }
      words.push(...aligned);settle();phrase=null;
    }
    playing.set(src,{start:at,pcm});next=at+buf.duration;
    src.onended=()=>{playing.delete(src);idle();};
    src.start(at);
    if(!talking){talking=true;api.speaking(draw);direct();}
    api.wake(1000*(next-ctx.currentTime)+500);layout();
  }
  function disableMic(){
    if(proc)proc.port.onmessage=null;
    proc?.disconnect();source?.disconnect();proc=null;source=null;
    stream?.getTracks().forEach(track=>track.stop());stream=null;
    if(ready)send({type:'clear'});
    layout();if(ready)idle();
  }
  const speak=data=>send({type:'pcm',data:btoa(String.fromCharCode(...new Uint8Array(data)))});
  async function startMic(first=false){
    if(micPending||stream)return;
    const id=attempt;
    micPending=true;layout();
    try{
      if(!worklet){
        const url=URL.createObjectURL(new Blob([micSource],{type:'text/javascript'}));
        try{await ctx.audioWorklet.addModule(url);}finally{URL.revokeObjectURL(url);}
        if(id!==attempt)return;
        worklet=true;
      }
      const s=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
      if(id!==attempt){s.getTracks().forEach(t=>t.stop());return;}
      stream=s;source=ctx.createMediaStreamSource(s);proc=new AudioWorkletNode(ctx,'liv-mic');
      proc.port.onmessage=e=>{
        if(id!==attempt||!stream)return;
        // Whoever speaks at once is heard: the first seconds wait here until the line is open.
        if(!ready){early.push(e.data);if(early.length>90)early.shift();return;}
        if(conn.bufferedAmount>100000)return;
        // Liv keeps her volume: the microphone also hears her own voice from the speakers.
        if(!api.lessonSounding?.())speak(e.data);
      };
      source.connect(proc);proc.connect(ctx.destination);
      s.getAudioTracks()[0].onended=()=>{if(stream===s)disableMic();};
      if(ready)idle();
    }catch(e){
      if(id!==attempt)return;
      const reason=e.name==='NotAllowedError'?'denied':'mic';
      disableMic();if(first)throw Error(reason);note.textContent=reasons[reason];
    }finally{if(id===attempt){micPending=false;layout();}}
  }
  // Some minutes a day, and an hour a month. The service says which of the two runs out first.
  const usedUp=()=>per==='day'?reasons.today:reasons.empty;
  function stop(reason='ended',left){
    if(!running)return;
    ++attempt;abort?.abort();clearInterval(timer);
    if(ready)remaining=left??Math.max(0,deadline-performance.now());
    ready=running=wide=false;api.afterCall?.();try{if(navigator.audioSession)navigator.audioSession.type='auto'}catch{}
    send({type:'end'});conn?.close();conn=null;
    const previous=ctx;
    cut(false);disableMic();ctx=null;volume=null;worklet=micPending=false;
    if(previous)setTimeout(()=>previous.close().catch(()=>{}),30);
    input.value='';caption='';write(reason==='limit'&&!remaining?usedUp():reasons[reason]||reasons.offline);note.textContent='Mic off';layout();
  }
  // What is left, as the service counts it. An introduction that plays from its recordings costs no minutes.
  const stay=d=>{if(Number.isFinite(d.remaining)){remaining=d.remaining;deadline=performance.now()+remaining}};
  function receive(d){
    // A manual stop wins even if the old reply is still crossing the network.
    if(d.type!=='end'&&Number.isInteger(d.epoch)&&d.epoch<epoch)return;
    switch(d.type){
      case 'ready':
        epoch=0;klass=null;lastQuestion=-Infinity;speed.value='0';remaining=d.remaining;ready=true;deadline=performance.now()+remaining;
        write('');idle();note.textContent=stream?'I’m listening. Go ahead.':'Type a question';layout();if(!stream)input.focus();api.ahead?.(true);
        // Liv listens first. Only if nothing comes for a while, she says hello.
        send({type:'cue',cue:'open'});for(const data of early.splice(0))speak(data);
        timer=setInterval(()=>{if(klass?.state==='playing')deadline=performance.now()+remaining;remaining=Math.max(0,deadline-performance.now());layout();if(!remaining)stop('limit');},500);
        break;
      case 'end':stop(d.reason,d.remaining);break;
      case 'board':if(response||playing.size){if(Array.isArray(d.rows))api.write?.(d.keys[0],d.rows);api.prepare?.(d.keys);wanted.push({keys:d.keys,word:d.word||0});settle(!response&&!playing.size)}break;
      case 'interrupt':nudged=false;cut(!/^class\//.test(choice.value));note.textContent='I’m listening…';break;
      case 'pace':
        if([0,1,2].includes(d.level))speed.value=String(d.level);
        break;
      case 'voiceUsage':
        if(Number.isSafeInteger(d.characters))characters+=d.characters;
        if(d.fallback){unheard=true;layout();}
        voiceUsage.textContent=[characters?company+' · '+characters+' characters returned':'',d.fallback?'One sentence had no sound':''].filter(Boolean).join(' · ');
        voiceUsage.hidden=!voiceUsage.textContent;
        break;
      case 'testUsage':
        if(live?.comparison && Number.isFinite(d.usd)){
          usage.textContent='Estimated API cost $'+d.usd.toFixed(4)+' · excludes hosting'+(provider.value!==''&&!speedRow.hidden?' and '+company:'');usage.hidden=false;
        }
        break;
      case 'thinking':thinking=true;layout();note.textContent='Thinking…';break;
      case 'reply':cut(false);reply++;api.turn?.();response=true;caption='';unheard=false;write('…',true);note.textContent='Liv is talking';layout();break;
      case 'caption':if(response){
        caption+=d.text;
        // Liv may explain an open exercise, never solve it. The text arrives before its sound.
        if(api.leaks?.(caption)){cut(true);write(api.held||'I won’t give that one away. Let’s look at one like it.');api.rescue?.(reply);idle();break;}
        write(caption,true);
      }break;
      case 'phrase':if(response){playOpening();phrase=d;collect=collectPhrase(d.ms);}break;
      case 'audio':if(response)audio(d.data);break;
      case 'class':klass=d;stay(d);layout();break;
      case 'done':stay(d);
        playOpening();response=false;collect=null;phrase=null;idle();break;
      case 'wait':{
        // A second submission can reach the relay inside its one-second
        // interval. Queue only the newest unsent question. A new interruption
        // or a hang-up cancels it, and an accepted question is never retried.
        if(pendingText&&!pendingText.retried){
          pendingText.retried=true;
          pendingText.timer=setTimeout(submitPending,1100);
        }else{
          if(pendingText&&!input.value)input.value=pendingText.text;
          cancelPending();layout();note.textContent=reasons.wait;
        }
        break;
      }
      case 'private':cancelPending();layout();note.textContent='Please leave out private details.';break;
    }
  }
  async function start(withMic){
    if(running||!alive)return;
    running=true;epoch=0;const id=++attempt;
    abort=new AbortController();layout();note.textContent=withMic?'Allow the microphone to speak.':'Connecting…';
    try{
      api.beforeCall?.();
      usage.hidden=voiceUsage.hidden=true;characters=0;
      const hybrid=/^class\//.test(choice.value);
      const voice=hybrid&&provider.value!==''?Number(provider.value):undefined;
      // An iPhone changes the loudness when the microphone opens in the middle. Say at once what this will be.
      try{if(navigator.audioSession)navigator.audioSession.type=withMic?'play-and-record':'playback'}catch{}
      ctx=new AudioContext(hybrid?{latencyHint:'balanced'}:{sampleRate:24000});
      volume=ctx.createGain();volume.gain.value=muted?0:1;
      // Quiet and loud words come closer together, which small speakers need most.
      const even=ctx.createDynamicsCompressor();even.threshold.value=-26;even.knee.value=20;even.ratio.value=3.5;even.attack.value=.005;even.release.value=.25;
      volume.connect(even);even.connect(ctx.destination);
      await ctx.resume();if(id!==attempt)return;
      early=[];if(withMic)await startMic(true);
      if(id!==attempt)return;
      note.textContent=withMic?'Go ahead, I’m listening.':'Connecting…';
      const state=await live.access(true,AbortSignal.any([abort.signal,AbortSignal.timeout(12000)]));
      if(id!==attempt)return;
      conn=live.connect(choice.value);
      const timeout=setTimeout(()=>{if(id===attempt&&!ready)stop('offline');},18000);
      conn.onopen=()=>{if(id===attempt)send({type:'join',token:state.token,cue,example,voice,lesson:hybrid?api.lesson:undefined});};
      conn.onmessage=e=>{if(id===attempt)try{receive(JSON.parse(e.data));}catch{stop('offline');}};
      conn.onclose=()=>{clearTimeout(timeout);if(id===attempt)stop('offline');};
      conn.onerror=()=>{if(id===attempt)stop('offline');};
    }catch(e){if(id===attempt)stop(e.message);}
  }
  function submitPending(){
    if(!ready||!pendingText)return;
    thinking=true;lastQuestion=performance.now();
    send({type:'question',text:pendingText.text});
  }
  form.onsubmit=e=>{
    e.preventDefault();const text=input.value.trim();
    if(!text||!ready)return;
    cut(true);
    pendingText={text,retried:false};
    const delay=lastQuestion+1100-performance.now();
    if(delay>0)pendingText.timer=setTimeout(submitPending,delay);
    else submitPending();
    note.textContent='Thinking…';input.value='';layout();
  };
  input.oninput=()=>{if(pendingText||thinking||response||playing.size)cut(true);};
  function hide(){stop('hidden');}
  window.addEventListener('pagehide',hide);
  layout();
  if(live){
    write('Ask me about the words on your screen.');note.textContent='Checking your minutes…';
    abort=new AbortController();
    live.access(false,AbortSignal.any([abort.signal,AbortSignal.timeout(10000)])).then(state=>{
      if(!alive)return;
      if(Array.isArray(state.voices))state.voices.forEach((label,i)=>provider.add(new Option(label,String(i))));
      if(state.voices?.length)provider.remove(0);
      if(state.company){company=state.company;tell();}
      else if(state.voice==='azure'){company='Microsoft or Google';tell();}
      if(!state.voices?.length){
        const off=new Option('ElevenLabs · setup needed','');off.disabled=true;provider.add(off);
      }
      remaining=state.remaining;per=state.per||per;note.textContent=state.busy?reasons.busy:remaining?'':usedUp();layout();
    }).catch(e=>{if(alive){write(reasons[e.message]||reasons.offline);note.textContent='No minutes used.';}});
  }else{
    write('Live chat is offline.');note.textContent='You can keep learning for free.';disclaimer.hidden=true;
  }
  return {hide,focusOn,explainView,end:()=>stop(),dispose(){alive=false;stop();api.restore();abort?.abort();window.removeEventListener('pagehide',hide);}};
}
