// Shared by Liv’s guided A1 chapters and the A2–C1 textbooks. This practice is separate from
// course credit. Only the small progress record goes through the chapter host.
window.LivReader = (() => {
  const catalog=window.LivStories;
  const time=t=>{
    const seconds=Number.isFinite(t)?Math.max(0,Math.floor(t)):0;
    return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
  };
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

  function mount(n,root,state,save,returnToClip,artwork,course) {
    const t=(english,german)=>course?.lang==='de'?german:english;
    const src=key=>'../../assets/'+(course?'lesen-kurs':'lesen-a1')+'/'+key+'.mp3'+(course?.audioVersion?'?v='+course.audioVersion:'');
    const back=course?t('Back to chapter','Zum Kapitel'):'Back to clips';
    const level=course?.level || 'A1', chapterNumber=course?.number || n;
    const partLabel=course?t('Reading','Lesetext'):'Clip';
    function picture(i,mini=false) {
      if (artwork) return artwork.still(i,mini);
      const name=n===1?'card'+i:n===2?'kitchen'+i:'journey'+n;
      return '<img alt="" src="short/'+name+'.webp?v=2">';
    }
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
    let question=record.second?1:0, recordingSession=0, micError='', sounding;
    const canRecord=window.isSecureContext && window.MediaRecorder && navigator.mediaDevices?.getUserMedia;
    const readLabel=t('Read & listen','Lesen & hören'), listenLabel=t('Listen & speak','Hören & sprechen');
    const title=listening?listenLabel:readLabel;
    const chapterLabel=t('Chapter','Kapitel')+' '+chapterNumber;
    const index=order.indexOf(id);
    const last=index===order.length-1;
    const correctIndex=()=>listening?(number+question+n)%3:item.right;
    const count=()=>order.filter(k=>progress[k]?.done).length;
    const progressLabel=()=>count()+t(' of ',' von ')+order.length+t(' complete',' erledigt');
    const on=(el,ev,fn)=>el.addEventListener(ev,fn,opt);
    function saveTime() {
      if (track.readyState && !track.ended) record.at=Math.floor(track.currentTime*10)/10;
      save();
    }
    function stopCapture(drop) {
      if(drop){recordingSession++;micError=''}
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
      mount(n,root,state,save,returnToClip,artwork,course);
      root.focus({preventScroll:true});scrollTo(0,0);
    }
    function notice(message) {q('.lr-notice').textContent=message}
    function list() {
      // Only the current activity changes on an answer. Keep the painted scenes.
      const currentRow=q('.lr-row[aria-current]');
      if (currentRow) {
        q('.lr-count small').textContent=progressLabel();
        q('.lr-rail progress').value=count();
        currentRow.classList.toggle('lr-done',!!record.done);
        currentRow.querySelector('.lr-state').innerHTML=indicator(listening,record.done);
        return;
      }
      function indicator(listen,done) {
        return symbol(done?'CircleCheck':listen?'Headphones':'BookOpen')+
          (done?'<span class="lr-sr">Completed</span>':'');
      }
      function row(key,i) {
        const listen=key[0]==='l';
        const part=(listen?data.listening:data.readings)[i];
        const art=part.art || i+1;
        const done=progress[key]?.done;
        return action('open:'+key,`${picture(art,true)}
          <span><strong lang="de">${part.title}</strong><small>${listen?'Audio '+(i+1):partLabel+' '+(i+1)+' · <span lang="de">'+part.focus+'</span>'}</small></span>
          <span class="lr-state">${indicator(listen,done)}</span>`,
          'lr-row'+(done?' lr-done':''),id===key?'aria-current="step"':'');
      }
      q('.lr-rail').innerHTML=`<div class="lr-count"><strong>${chapterLabel}</strong><small>${progressLabel()}</small></div>
        <progress value="${count()}" max="${order.length}" aria-label="${t('Reading and listening progress','Fortschritt beim Lesen und Hören')}"></progress>
        <h2>${readLabel}</h2>${data.readings.map((_,i)=>row('r'+(i+1),i)).join('')}
        <h2>${listenLabel}</h2>${data.listening.map((_,i)=>row('l'+(i+1),i)).join('')}`;
    }
    function passage() {
      return `<div class="lr-passage" lang="de">${item.lines.map((line,i)=>
        action('line:'+i,symbol('Volume2')+'<span>'+line+'</span>','lr-line')).join('')}</div>`;
    }
    function updateTrack() {
      const playing=!track.paused && !track.ended;
      const label=playing?'Pause':track.ended?t('Play again','Nochmal'):track.currentTime>.1?t('Continue','Weiter'):t('Listen','Hören');
      const toggle=q('[data-read="play"]');
      if(toggle.textContent!==label) toggle.innerHTML=symbol(playing?'Pause':'Play')+label;
      q('.lr-time').textContent=time(track.currentTime)+' / '+time(isFinite(track.duration)?track.duration:0);
      q('.lr-bar').value=track.duration?track.currentTime/track.duration:0;
      const active=times.findLastIndex(t=>t<=track.currentTime+.04);
      root.querySelectorAll('.lr-line').forEach((line,i)=>line.classList.toggle('lr-active',i===active && !track.ended && (playing||track.currentTime>0)));
    }
    function showTranscript() {
      if(!listening || !record.heard || q('.lr-copy details'))return;
      q('.lr-copy').innerHTML=`<details><summary>${symbol('BookText')}${t('Show transcript','Hörtext anzeigen')}</summary>${passage()}</details>`;
    }
    function render() {
      root.innerHTML=`<div class="lr-page">
        <div class="lr-lead">${action('exit',symbol('ChevronLeft')+back,'lr-exit')}
          <span>${level} · ${chapterLabel}</span>${action('menu',symbol('ListChecks')+t('Activities','Aufgaben'),'lr-menu')}</div>
        <div class="lr-columns"><section class="lr-main" aria-label="${title}">
          <div class="lr-book">
            <div class="lr-cover ${listening?'lr-aqua':''}"><div>
              <div class="lr-eyebrow">${symbol(listening?'Headphones':'BookOpen')}${title} · ${listening?'Audio':partLabel} ${number}</div>
              <h1 lang="de">${item.title}</h1>
              <div class="lr-focus"${!listening&&course?' lang="de"':''}>${listening?t('Listen first. Then answer aloud.','Hör zuerst zu. Antworte dann laut.'):item.focus}</div></div>
              <div class="lr-photo">${picture(item.art || number)}</div>
            </div>
            <div class="lr-body">
              <p class="lr-tip">${symbol('Lightbulb')}${item.tip}</p>
              <div class="lr-controls">
                ${action('play',symbol('Play')+t('Listen','Hören'),'lr-primary')}
                ${control('replay','RotateCcw',t('Replay from the beginning','Von vorn abspielen'))}
                <div class="lr-clock"><progress class="lr-bar" max="1" value="0" aria-label="${t('Playback','Wiedergabe')}"></progress><span class="lr-time"></span></div>
                ${action('speed',progress.slow?'0.8×':'1×','lr-speed','aria-label="'+t('Toggle slower playback','Langsamer abspielen')+'" aria-pressed="'+!!progress.slow+'"')}
              </div>
              <div role="status" class="lr-notice"></div>
              <div class="lr-copy">${listening?'':passage()}</div>
            </div>
          </div>
          <section class="lr-check" aria-label="${t('Practice','Übung')}"></section>
        </section><aside class="lr-rail" tabindex="-1" aria-label="${t('Activities','Aufgaben')}"></aside></div></div>`;
      showTranscript();list();drawCheck();updateTrack();
      artwork?.paintStills?.(root);
    }
    function speakTools() {
      if (!canRecord) return `<p>${t('Say your answer aloud, then check it below.','Antworte laut und überprüfe dann deine Antwort.')}</p>`;
      return `<div class="lr-recorder">
        ${action('record',symbol('Mic')+(requesting?t('Starting…','Startet …'):recorder?t('Stop recording','Aufnahme stoppen'):recordingURL?t('Try again','Noch einmal'):t('Record my answer','Antwort aufnehmen')),'lr-mic',requesting?'disabled':'')}
        ${recordingURL && !recorder?action('mine',symbol('CirclePlay')+t('Hear myself','Mich anhören'),'lr-exit')+control('discard','X',t('Delete my recording','Aufnahme löschen')):''}
        <small>${t('Optional · Stays on this device until you leave this question.','Freiwillig · Die Aufnahme bleibt auf diesem Gerät, bis du die Frage verlässt.')}</small></div>`;
    }
    function refreshVoice() {
      const area=q('.lr-voice');
      if(!area)return;
      area.querySelector('.lr-tools').innerHTML=speakTools();
      area.querySelector('.lr-mic-error').textContent=micError;
    }
    function drawCheck() {
      const box=q('.lr-check');
      if (listening&&!record.heard) {
        box.innerHTML=`<div class="lr-wait">${symbol('Ear')}<div><h2>${t('Listen to the whole story','Hör dir die ganze Geschichte an')}</h2><p>${t('Two spoken questions and an optional transcript will appear here.','Danach kannst du zwei Fragen beantworten und den Hörtext einblenden.')}</p></div></div>`;
        return;
      }
      const [prompt,...answers]=listening?item.questions[question]:item.check;
      const right=correctIndex();
      if(listening) answers.splice(right,0,answers.shift());
      const solved=record.done || (listening && !question && record.first);
      const heading=listening?t('Say your answer · ','Antworte laut · ')+(question+1)+t(' of 2',' von 2'):t('Quick check','Textverständnis');
      const offered=!listening||reveal||solved;
      box.innerHTML=`<div class="lr-eyebrow">${symbol(listening?'Mic':'PencilLine')}${heading}</div>
        <div class="lr-question"><h2${listening||course?' lang="de"':''}>${prompt}</h2>
        ${listening?control('question','Volume2',t('Hear the question','Frage anhören')):''}</div>
        ${listening?`<div class="lr-voice"><div class="lr-tools">${speakTools()}</div><div class="lr-mic-error" role="status">${micError}</div></div>`:''}
        ${solved?`<div class="lr-correct" role="status">${symbol('CircleCheck')}<span><b>${course?t('Correct!','Richtig!'):'Richtig!'}</b> <span lang="${listening||course?'de':'en'}">${answers[right]}</span></span>
          ${listening?control('answer','Volume2',t('Hear the model answer','Beispielantwort anhören')):''}</div>`:
          offered?`${listening?`<p>${t('Which answer matches what you heard?','Welche Antwort passt zum Hörtext?')}</p>`:''}<div class="lr-options">
            ${answers.map((answer,i)=>action('pick:'+i,answer,'lr-choice'+(wrong===i?' lr-miss':''),listening||course?'lang="de"':'')).join('')}</div>
            <div class="lr-feedback" role="status">${wrong<0?'':listening?t('Try again. Listen for the clue in the story.','Hör noch einmal genau hin.'):t('Try again. Look for the clue in the text.','Lies die passende Stelle im Text noch einmal.')}</div>`:
          action('reveal',t('Check my answer','Antwort prüfen')+symbol('ArrowRight'),'lr-primary')}
        ${solved?`<div class="lr-next">${action('retry',symbol('RotateCcw')+t('Practise again','Noch einmal üben'),'lr-exit')}
          ${action('next',(listening&&!question?t('Next question','Nächste Frage'):last?back:index+1===data.readings.length?t('Start listening','Weiter zum Hören'):listening?t('Next audio','Nächster Hörtext'):t('Next reading','Nächster Lesetext'))+symbol('ArrowRight'),'lr-primary')}</div>`:''}`;
    }
    async function recordVoice() {
      if (requesting) return;
      if (recorder) {stopCapture(false);return}
      pause();stopCapture(true);
      const session=recordingSession;
      requesting=true;
      const area=q('.lr-voice');
      area.querySelector('.lr-mic-error').textContent='';
      area.querySelector('.lr-tools').innerHTML=speakTools();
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
          else micError=t('No sound recorded. Try again or answer aloud.','Kein Ton aufgenommen. Versuch es erneut oder antworte laut.');
          refreshVoice();
        };
        rec.start();
        stopTimer=setTimeout(()=>stopCapture(false),20000);
      } catch {
        stream?.getTracks().forEach(t=>t.stop());recorder=null;
        if(!disposed && recordingSession===session)micError=t('Microphone unavailable. Say your answer aloud, then check it.','Mikrofon nicht verfügbar. Antworte laut und überprüfe dann deine Antwort.');
      } finally {
        requesting=false;
        if(!disposed)refreshVoice();
      }
    }
    function play(player) {
      notice('');
      player.play().catch(e=>{
        if(!disposed && e.name!=='AbortError') notice(t('Audio unavailable. Check your connection and try again.','Ton nicht verfügbar. Prüfe deine Verbindung und versuche es erneut.'));
      });
    }
    function dispatch(e) {
      const button=e.target.closest('[data-read]');
      if(!button || button.disabled)return;
      const [cmd,arg]=button.dataset.read.split(':');
      if(cmd==='exit') {saveTime();return returnToClip(course?(listening?0:number):state.part)}
      if(cmd==='menu') {q('.lr-rail').focus();q('.lr-rail').scrollIntoView({block:'start'});return}
      if(cmd==='open') {if(arg!==id)move(arg);return}
      if(cmd==='record') return recordVoice();
      if(cmd==='speed') {
        progress.slow=!progress.slow;save();
        track.playbackRate=progress.slow ? .8 : 1;
        if(sounding!=='mine')example.playbackRate=track.playbackRate;
        button.textContent=track.playbackRate+'×';
        button.setAttribute('aria-pressed',String(progress.slow));return;
      }
      const running=!track.paused;
      pause();
      if(cmd==='discard') {stopCapture(true);refreshVoice();return}
      if(['mine','question','answer'].includes(cmd)) {
        example.src=cmd==='mine'?recordingURL:src(file+(cmd==='answer'?'a':'q')+question);
        sounding=cmd;
        example.playbackRate=cmd!=='mine' && progress.slow ? .8 : 1;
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
          if(last)return returnToClip(course?0:clip);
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
      q('[data-read="'+sounding+'"]')?.classList.add('lr-sounding');
    });
    on(track,'pause',()=>{updateTrack();saveTime()});
    on(track,'ended',()=>{
      const first=!record.heard;
      record.heard=true;record.at=0;save();updateTrack();showTranscript();
      if(listening&&first)drawCheck();
    });
    on(track,'error',()=>notice(t('Audio unavailable. Tap Listen to retry.','Ton nicht verfügbar. Tippe erneut auf Hören.')));
    on(document,'visibilitychange',()=>{if(document.hidden)pause()});
    on(window,'pagehide',()=>{pause();stopCapture(true);saveTime()});
    // Static preview hosts can return whole files even for range requests.
    // Buffer only the active short passage there to make line seeking reliable.
    if (course?.buffer) {
      const controls = root.querySelectorAll('[data-read="play"],[data-read="replay"],.lr-line');
      const lock = busy => controls.forEach(el=>{el.disabled=busy});
      lock(true);
      track.preload='auto';
      fetch(src(file),opt).then(res=>{
        if(!res.ok)throw Error('Audio unavailable');
        return res.blob();
      }).then(blob=>{
        if(disposed)return;
        const url=URL.createObjectURL(blob);
        events.signal.addEventListener('abort',()=>URL.revokeObjectURL(url),{once:true});
        track.src=url;
      }).catch(()=>{if(!disposed)track.src=src(file)}).finally(()=>{
        if(disposed)return;
        track.playbackRate=progress.slow ? .8 : 1;
        lock(false);
      });
    } else {
      track.preload='metadata';track.src=src(file);track.playbackRate=progress.slow ? .8 : 1;
    }
  }
  return {mount,select,links,leave,pause:()=>current?.pause()};
})();
