// The site loads the lesson and recordings after checking the current learner.
// This frame has its own player and dialogs. It never receives a login token.
const LIVENGINE='./liv/renderer.mjs', LIVMODEL='../liv/liv.vrm';
let MOVIE, CLIPS, COURSE, PATH, TIMES, SOUND, stops, tiny, moments, gameScenes, gameKeys,
    gameAudio, gameTips, exampleEN, speakCue, askCue, journey;
window.startLiv = async function(opts) {
  if (window === parent || journey) throw Error('Open the lesson from the course');
  journey = opts;
  const data = JSON.parse(opts.cues['a1-liv|data|-'].say);
  if(data.version!==1 || data.layout.length!==opts.lesson.exercises.length ||
    data.layout.some(([id,n],i)=>opts.lesson.exercises[i].id!==id || opts.lesson.exercises[i].items.length!==n))
      throw Error('Chapter version changed');
  MOVIE=data.movie; CLIPS=data.clips; PATH=data.path; TIMES=data.times;
  ({stops,tiny,moments,gameScenes,gameKeys,gameAudio,gameTips,exampleEN,speakCue,askCue}=data.tasks);
  COURSE={lesson:opts.lesson,trans:data.trans,audios:data.audios};
  SOUND=Object.fromEntries([...Object.keys(TIMES),'intro'].map(id=>{
    const url=opts.cues[id]?.url;
    if (!url) throw Error('Missing recording');
    return [id,url]
  }));
  CLIPS[0].src='./short/meet-liv.mp4';
  CLIPS.forEach((clip,i)=>clip.poster='./short/card'+i+'.webp');
  const art=fetch('textbook.svg').then(r=>{if(!r.ok)throw Error('Missing picture');return r.text()});
  const scripts=['stage','movie','liv/garden','voice-player','first-words','shorts','app'];
  const ready=new Promise((resolve,reject)=>{
    window.addEventListener('error',()=>reject(Error('Player error')),{once:true});
    window.livReady=resolve;
  });
  document.getElementById('original').innerHTML=await art;
  await Promise.all([ready,...scripts.map(name=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=false;script.onload=resolve;script.onerror=reject;
    script.src='./'+name+'.js'+location.search;
    document.body.append(script)
  }))]);
};
