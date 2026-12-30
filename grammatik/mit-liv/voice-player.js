// Use a recorded Chirp performance when available. Otherwise prefer the matching
// Google browser voice. Keep demo audio for offline use and unsupported engines.
const voiceKey=new Map(Object.entries(PATH.bank).map(([k,t])=>[t,k]));
const synth=window.speechSynthesis;
function availableVoice(lang,local=false) {
 const voices=synth?.getVoices?.()||[];
 return voices.find(v=>v.lang.toLowerCase().replace('_','-').startsWith(lang)&&(local?v.localService:/\bGoogle\b/i.test(v.name)))
}
const tone=id=>TIMES[id]?.cloud?'Google Chirp 3 HD':availableVoice('de')?'Google Deutsch':'Offline preview';
let talk=null,runNum=0;
function silence(){
 runNum++;if(talk?.web)synth?.cancel();talk=null;audio.onended=null;audio.pause();
 document.querySelectorAll('.speaking').forEach(b=>b.classList.remove('speaking'))
}
function stopVoice(){silence();if($('welcomeCC'))$('welcomeCC').hidden=true}
function speak(id,start=0,explicit=false,custom=''){
 stopVoice();if(explicit){s.mute=false;save()}
 const seq=runNum,meta=TIMES[id];if(!meta)return;
 const data=custom?[[0,'de',custom]]:meta.spans;
 const person=custom&&!!availableVoice('de',true);
 const useBrowser=!s.mute&&(custom?person:!meta.cloud&&data.every(([,k])=>availableVoice(k==='en'?'en-us':'de')));
 let origin=performance.now()-1000*start;
 const perf=talk={id,seq,meta,offset:start,web:false,elapsed:()=>Math.max(0,(performance.now()-origin)/1000)};
 const done=()=>{if(seq!==runNum)return;if(talk?.web&&video?.line===id&&video.run){const cue=lineById.get(id);if(cue)video.t=Math.min(video.limit,cue.start+cue.dur)}talk=null;document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));if($('welcomeCC'))$('welcomeCC').hidden=true};
 const file=(from=start)=>{
  if(seq!==runNum)return;
  perf.web=false;perf.elapsed=()=>audio.currentTime;
  if(!SOUND[id]||s.mute){perf.elapsed=()=>Math.max(0,(performance.now()-origin)/1000);return}
  audio.src=SOUND[id];audio.currentTime=from;audio.muted=false;audio.playbackRate=1;
  audio.onended=done;
  audio.play().catch(e=>{if(seq===runNum&&e.name==='NotAllowedError'){done();toast('Tap the speaker to listen.')}})
 };
 if(!useBrowser){file();return}
 const speakPart=(n,skip=0)=>{
  if(seq!==runNum)return;
  if(n>=data.length){done();return}
  const [t,k,content]=data[n],u=new SpeechSynthesisUtterance(content);
  const spanEnd=data[n+1]?.[0]??meta.dur,len=spanEnd-t;
  let paused=true,prv=Math.max(t,skip),mark=performance.now();
  if(skip-t>.13){
   let words=content.split(/\s+/);u.text=words.slice(Math.min(words.length-1,Math.floor((skip-t)/len*words.length))).join(' ')
  }
  u.voice=custom?availableVoice('de',true):availableVoice(k==='en'?'en-us':'de');
  u.lang=u.voice.lang;u.rate=k==='en'?.95:.86;
  perf.web=true;perf.elapsed=()=>paused?prv:Math.min(spanEnd-.006,prv+(performance.now()-mark)/1000);
  let failed=false;
  const revert=()=>{if(failed||seq!==runNum)return;failed=true;clearTimeout(timeout);u.onend=u.onerror=null;synth.cancel();file(perf.elapsed())};
  const timeout=setTimeout(revert,2700);
  u.onstart=()=>{clearTimeout(timeout);mark=performance.now();paused=false};
  u.onboundary=e=>{if(e.name==='word'&&seq===runNum){
   const i=content.slice(0,content.length-u.text.length+e.charIndex).trim().split(/\s+/).filter(Boolean).length;
   const wt=meta.words.filter(z=>z>=t-.01&&z<spanEnd);
   prv=wt[i]??(t+len*i/content.split(/\s+/).length);mark=performance.now()
  }};
  u.onerror=revert;u.onend=()=>{clearTimeout(timeout);if(!failed)speakPart(n+1)};
  try{synth.speak(u)}catch{revert()}
 };
 speakPart(Math.max(0,data.findLastIndex(x=>x[0]<=start)),start)
}
function sayGerman(text,explicit=false){
 const id=voiceKey.get(text);
 if(id){speak(id,0,explicit);return}
 // A learner's name is never sent out. Use the device voice or a neutral recorded greeting.
 const safe=text.startsWith('Hallo')?'Hallo!':text.startsWith('Ich bin')?'Ich bin da!':'Du bist da!';
 speak(voiceKey.get(safe),0,explicit,text)
}
