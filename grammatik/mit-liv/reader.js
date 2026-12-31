// Shared by Liv’s first two guided chapters. This practice is separate from
// course credit. Only the small progress record goes through the chapter host.
window.LivReader = (() => {
  const catalog=window.LivStories;
  const artwork=(n,i)=>'short/'+(n===1?'card':'kitchen')+i+'.webp?v=2';
  const src=key=>'../../assets/lesen-a1/'+key+'.mp3';
  const time=t=>'0:'+String(Math.floor(t||0)).padStart(2,'0');
  const symbol=name=>`<svg aria-hidden="true" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`;
  const action=(id,label,css='',attrs='')=>`<button type="button" class="${css}" data-read="${id}" ${attrs}>${label}</button>`;
  const control=(id,image,label)=>action(id,symbol(image),'lr-icon',`title="${label}" aria-label="${label}"`);
  let current;

  function links(n,part) {
    const chapter=catalog[n];
    if (!chapter) return '';
    const text=chapter.readings[part-1];
    const link=(id,image,label,sub)=>`<button type="button" data-act="study:${id}">
      ${symbol(image)}<span><strong>${label}</strong><small>${sub}</small></span>${symbol('ChevronRight')}</button>`;
    return `<div class="lr-links">${link(text?'r'+part:'read','BookOpen','Read & listen',text?text.title:chapter.readings.length+' short readings')}
      ${link('listen','Headphones','Listen & speak','3 listening challenges')}</div>`;
  }

  function select(n,state,target) {
    const progress=state.reader??={};
    const data=catalog[n];
    const first=kind=>{
      const all=kind==='l'?data.listening:data.readings;
      const i=all.findIndex((_,i)=>!progress[kind+(i+1)]?.done);
      return kind+(i<0?1:i+1);
    };
    progress.active=target==='read'?first('r'):target==='listen'?first('l'):target;
  }

  function leave() {
    current?.dispose();
    current=null;
  }

  function mount(n,root,state,save,returnToClip) {
    leave();
    const data=catalog[n], progress=state.reader??={};
    const order=[...data.readings.map((_,i)=>'r'+(i+1)),...data.listening.map((_,i)=>'l'+(i+1))];
    const id=order.includes(progress.active)?progress.active:'r1';
    const listening=id[0]==='l', number=Number(id.slice(1));
    const item=(listening?data.listening:data.readings)[number-1];
    const file=n+'-'+id, times=window.LivLineTimes[file], clip=listening?data.readings.length+1:number;
    const record=progress[id]??={};
    const q=sel=>root.querySelector(sel);
    const events=new AbortController(), opt={signal:events.signal};
    const track=new Audio(), example=new Audio();
    let reveal=false, wrong=-1, disposed=false, requesting=false, recorder, stopTimer, recordingURL;
    let question=record.second?1:0, recordingSession=0;
    const canRecord=window.isSecureContext && window.MediaRecorder && navigator.mediaDevices?.getUserMedia;
    const title=listening?'Listen & speak':'Read & listen';
    const index=order.indexOf(id);
    const last=index===order.length-1;
    const correctIndex=()=>listening?(number+question+n)%3:item.right;
    const count=()=>order.filter(k=>progress[k]?.done).length;
    const progressLabel=()=>count()+' of '+order.length+' complete';
    const on=(el,ev,fn)=>el.addEventListener(ev,fn,opt);
    function saveTime() {
      if (track.readyState && !track.ended) record.at=Math.floor(track.currentTime*10)/10;
      save();
    }
    function stopCapture(drop) {
      if(drop)recordingSession++;
      clearTimeout(stopTimer);
      if (recorder) {
        if (drop) recorder.onstop=null;
        if (recorder.state!=='inactive') recorder.stop();
        recorder.stream.getTracks().forEach(t=>t.stop());
        recorder=null;
      }
      if (drop && recordingURL) {URL.revokeObjectURL(recordingURL);recordingURL=null}
    }
    function pause() {
      if(requesting)recordingSession++;
      track.pause();
      example.pause();
      stopCapture(false);
    }
    function dispose() {
      disposed=true;
      events.abort();
      stopCapture(true);
      track.pause();
      example.pause();
      track.removeAttribute('src'); example.removeAttribute('src');
      track.load(); example.load();
    }
    current={dispose,pause};
    function move(target) {
      saveTime();
      select(n,state,target);
      save();
      mount(n,root,state,save,returnToClip);
      root.focus({preventScroll:true});scrollTo(0,0);
    }
    function notice(message) {q('.lr-notice').textContent=message}
    function list() {
      function row(key,i) {
        const listen=key[0]==='l';
        const part=(listen?data.listening:data.readings)[i];
        const art=listen?part.art:i+1;
        const done=progress[key]?.done;
        return action('open:'+key,`<img src="${artwork(n,art)}" width="68" height="44" alt="">
          <span><strong lang="de">${part.title}</strong><small>${listen?'Audio '+(i+1):'Clip '+(i+1)+' · '+part.focus}</small></span>
          ${symbol(done?'CircleCheck':listen?'Headphones':'BookOpen')}${done?'<span class="lr-sr">Completed</span>':''}`,
          'lr-row'+(done?' lr-done':''),id===key?'aria-current="step"':'');
      }
      q('.lr-rail').innerHTML=`<div class="lr-count"><strong>Chapter ${n}</strong><small>${progressLabel()}</small></div>
        <progress value="${count()}" max="${order.length}" aria-label="Reading and listening progress"></progress>
        <h2>Read & listen</h2>${data.readings.map((_,i)=>row('r'+(i+1),i)).join('')}
        <h2>Listen & speak</h2>${data.listening.map((_,i)=>row('l'+(i+1),i)).join('')}`;
    }
    function passage() {
      return `<div class="lr-passage" lang="de">${item.lines.map((line,i)=>
        action('line:'+i,symbol('Volume2')+'<span>'+line+'</span>','lr-line')).join('')}</div>`;
    }
    function updateTrack() {
      const playing=!track.paused && !track.ended;
      const label=playing?'Pause':track.ended?'Play again':track.currentTime>.1?'Continue':'Listen';
      const toggle=q('[data-read="play"]');
      if(toggle.textContent!==label) toggle.innerHTML=symbol(playing?'Pause':'Play')+label;
      q('.lr-time').textContent=time(track.currentTime)+' / '+time(isFinite(track.duration)?track.duration:0);
      q('.lr-bar').value=track.duration?track.currentTime/track.duration:0;
      const active=times.findLastIndex(t=>t<=track.currentTime+.04);
      root.querySelectorAll('.lr-line').forEach((line,i)=>line.classList.toggle('lr-active',i===active && !track.ended && (playing||track.currentTime>0)));
    }
    function showTranscript() {
      if(!listening || !record.heard || q('.lr-copy details'))return;
      q('.lr-copy').innerHTML=`<details><summary>${symbol('BookText')}Show transcript</summary>${passage()}</details>`;
    }
    function render() {
      root.innerHTML=`<div class="lr-page">
        <div class="lr-lead">${action('exit',symbol('ChevronLeft')+'Back to clips','lr-exit')}
          <span>A1 · Chapter ${n}</span>${action('menu',symbol('ListChecks')+'Activities','lr-menu')}</div>
        <div class="lr-columns"><section class="lr-main" aria-label="${title}">
          <div class="lr-book">
            <div class="lr-cover ${listening?'lr-aqua':''}"><div>
              <div class="lr-eyebrow">${symbol(listening?'Headphones':'BookOpen')}${title} · ${listening?'Audio':'Clip'} ${number}</div>
              <h1 lang="de">${item.title}</h1>
              <div class="lr-focus">${listening?'Listen first. Then answer aloud.':item.focus}</div></div>
              <div class="lr-photo"><img alt="" src="${artwork(n,listening?item.art:number)}"></div>
            </div>
            <div class="lr-body">
              <p class="lr-tip">${symbol('Lightbulb')}${item.tip}</p>
              <div class="lr-controls">
                ${action('play',symbol('Play')+'Listen','lr-primary')}
                ${control('replay','RotateCcw','Replay from the beginning')}
                <div class="lr-clock"><progress class="lr-bar" max="1" value="0" aria-label="Playback"></progress><span class="lr-time"></span></div>
                ${action('speed',progress.slow?'0.8×':'1×','lr-speed','aria-label="Toggle slower playback" aria-pressed="'+!!progress.slow+'"')}
              </div>
              <div role="status" class="lr-notice"></div>
              <div class="lr-copy">${listening?'':passage()}</div>
            </div>
          </div>
          <section class="lr-check" aria-label="Practice"></section>
        </section><aside class="lr-rail" tabindex="-1" aria-label="Activities"></aside></div></div>`;
      showTranscript();list();drawCheck();updateTrack();
    }
    function speakTools() {
      if (!canRecord) return '<p>Say your answer aloud, then check it below.</p>';
      return `<div class="lr-recorder">
        ${action('record',symbol('Mic')+(requesting?'Starting…':recorder?'Stop recording':recordingURL?'Try again':'Record my answer'),'lr-mic',requesting?'disabled':'')}
        ${recordingURL && !recorder?action('mine',symbol('CirclePlay')+'Hear myself','lr-exit')+control('discard','X','Delete my recording'):''}
        <small>Optional · Stays on this device until you leave this question.</small></div>`;
    }
    function drawCheck() {
      const box=q('.lr-check');
      if (listening&&!record.heard) {
        box.innerHTML=`<div class="lr-wait">${symbol('Ear')}<div><h2>Listen to the whole story</h2><p>Two spoken questions and an optional transcript will appear here.</p></div></div>`;
        return;
      }
      const [prompt,...answers]=listening?item.questions[question]:item.check;
      const right=correctIndex();
      if(listening) answers.splice(right,0,answers.shift());
      const solved=record.done || (listening && !question && record.first);
      const heading=listening?'Say your answer · '+(question+1)+' of 2':'Quick check';
      const offered=!listening||reveal||solved;
      box.innerHTML=`<div class="lr-eyebrow">${symbol(listening?'Mic':'PencilLine')}${heading}</div>
        <div class="lr-question"><h2${listening?' lang="de"':''}>${prompt}</h2>
        ${listening?control('question','Volume2','Hear the question'):''}</div>
        ${listening?'<div class="lr-voice">'+speakTools()+'</div>':''}
        ${solved?`<div class="lr-correct" role="status">${symbol('CircleCheck')}<span><b>Richtig!</b> <span lang="de">${answers[right]}</span></span>
          ${listening?control('answer','Volume2','Hear the model answer'):''}</div>`:
          offered?`${listening?'<p>Which answer matches what you heard?</p>':''}<div class="lr-options">
            ${answers.map((answer,i)=>action('pick:'+i,answer,'lr-choice'+(wrong===i?' lr-miss':''),listening?'lang="de"':'')).join('')}</div>
            <div class="lr-feedback" role="status">${wrong<0?'':'Try again. Listen for the clue in the story.'}</div>`:
          action('reveal','Check my answer'+symbol('ArrowRight'),'lr-primary')}
        ${solved?`<div class="lr-next">${action('retry',symbol('RotateCcw')+'Practise again','lr-exit')}
          ${action('next',(listening&&!question?'Next question':last?'Back to clips':index+1===data.readings.length?'Start listening':listening?'Next audio':'Next reading')+symbol('ArrowRight'),'lr-primary')}</div>`:''}`;
    }
    async function recordVoice() {
      if (requesting) return;
      if (recorder) {stopCapture(false);return}
      pause();stopCapture(true);
      const session=recordingSession;
      requesting=true;
      const area=q('.lr-voice');
      area.innerHTML=speakTools();
      let stream;
      try {
        stream=await navigator.mediaDevices.getUserMedia({audio:true});
        if (disposed || session!==recordingSession || !area.isConnected || document.hidden) {stream.getTracks().forEach(t=>t.stop());return}
        const chunks=[];
        const rec=recorder=new MediaRecorder(stream);
        rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
        rec.onstop=()=>{
          if(disposed || session!==recordingSession)return;
          if(chunks.length) recordingURL=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));
          else notice('No sound recorded. Try again or answer aloud.');
          q('.lr-voice').innerHTML=speakTools();
        };
        rec.start();
        stopTimer=setTimeout(()=>stopCapture(false),20000);
      } catch {
        stream?.getTracks().forEach(t=>t.stop());recorder=null;
        notice('Microphone unavailable. Say your answer aloud, then check it.');
      } finally {
        requesting=false;
        if(!disposed && q('.lr-voice')) q('.lr-voice').innerHTML=speakTools();
      }
    }
    function play(player) {
      notice('');
      player.play().catch(e=>{
        if(!disposed && e.name!=='AbortError') notice('Audio unavailable. Check your connection and try again.');
      });
    }
    function dispatch(e) {
      const button=e.target.closest('[data-read]');
      if(!button || button.disabled)return;
      const [cmd,arg]=button.dataset.read.split(':');
      if(cmd==='exit') {saveTime();return returnToClip(state.part)}
      if(cmd==='menu') {q('.lr-rail').focus();q('.lr-rail').scrollIntoView({block:'start'});return}
      if(cmd==='open') return move(arg);
      if(cmd==='record') return recordVoice();
      if(cmd==='speed') {
        progress.slow=!progress.slow;save();
        track.playbackRate=progress.slow ? .8 : 1;
        button.textContent=track.playbackRate+'×';
        button.setAttribute('aria-pressed',String(progress.slow));return;
      }
      const running=!track.paused;
      pause();
      if(cmd==='discard') {stopCapture(true);q('.lr-voice').innerHTML=speakTools();return}
      if(['mine','question','answer'].includes(cmd)) {
        example.src=cmd==='mine'?recordingURL:src(file+(cmd==='answer'?'a':'q')+question);
        example.playbackRate=progress.slow ? .8 : 1;
        return play(example);
      }
      if(['play','replay','line'].includes(cmd)) {
        if(cmd==='play' && running) {updateTrack();return}
        if(track.error)track.load();
        if(cmd!=='play'||track.ended)track.currentTime=cmd==='line'?times[+arg]:0;
        return play(track);
      }
      if(cmd==='next') {
        if(!listening || question) {
          if(last)return returnToClip(clip);
          return move(order[index+1]);
        }
        stopCapture(true);question=1;record.second=true;reveal=false;wrong=-1;
      }
      if(cmd==='reveal') reveal=true;
      if(cmd==='retry') {
        stopCapture(true);question=0;reveal=false;wrong=-1;
        record.second=false;record.first=false;record.done=false;
      }
      if(cmd==='pick') {
        const right=correctIndex();
        if(+arg!==right) wrong=+arg;
        else if(listening&&!question)record.first=true;
        else record.done=true;
      }
      save();list();drawCheck();
      const focus=q('.lr-miss, .lr-correct button, .lr-next .lr-primary, .lr-choice, .lr-question button');
      focus?.focus({preventScroll:true});
      q('.lr-check').scrollIntoView({block:'nearest'});
    }
    render();
    on(root,'click',dispatch);
    on(track,'loadedmetadata',()=>{
      if(record.at>0 && record.at<track.duration-.15 && !track.currentTime) track.currentTime=record.at;
      updateTrack();
    });
    on(track,'timeupdate',()=>{
      updateTrack();
      if(!track.paused && Math.floor(track.currentTime)!==Math.floor(record.at||0))saveTime();
    });
    on(track,'play',updateTrack);
    on(example,'pause',()=>q('.lr-sounding')?.classList.remove('lr-sounding'));
    on(example,'play',()=>{
      const cmd=example.src===recordingURL?'mine':example.src.endsWith('q'+question+'.mp3')?'question':'answer';
      q('[data-read="'+cmd+'"]')?.classList.add('lr-sounding');
    });
    on(track,'pause',()=>{updateTrack();saveTime()});
    on(track,'ended',()=>{
      const first=!record.heard;
      record.heard=true;record.at=0;save();updateTrack();showTranscript();
      if(listening&&first)drawCheck();
    });
    on(track,'error',()=>notice('Audio unavailable. Tap Listen to retry.'));
    on(document,'visibilitychange',()=>{if(document.hidden)pause()});
    on(window,'pagehide',()=>{pause();stopCapture(true);saveTime()});
    track.preload='metadata';track.src=src(file);track.playbackRate=progress.slow ? .8 : 1;
  }
  return {mount,select,links,leave,pause:()=>current?.pause()};
})();
