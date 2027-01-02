// The site loads the lesson and recordings after checking the current learner.
// This frame has its own player and dialogs. It never receives a login token.
const LIVMODEL=new URL('../liv/liv.vrm',document.baseURI).href;
let MOVIE, CLIPS, COURSE, PATH, TIMES, SOUND, stops, tiny, moments, gameScenes, gameKeys,
    gameAudio, gameTips, exampleEN, speakCue, askCue, journey;
// The page's head lists the player's scripts, so the browser fetches them all at once. They run here, in that order.
const PARTS=[...document.querySelectorAll('link[data-part]')].map(link=>link.href);
const ART_FILE=fetch('textbook.svg').then(r=>{if(!r.ok)throw Error('Missing picture');return r.text()});
ART_FILE.catch(()=>{});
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
  const ready=new Promise((resolve,reject)=>{
    window.addEventListener('error',()=>reject(Error('Player error')),{once:true});
    window.livReady=resolve;
  });
  if(opts.visualPractice){
    try{
      const {chapterPractice}=await import('./liv-visual.mjs?v=2');
      journey.createVisuals=await chapterPractice(1,{busy:()=>!!callPanel?.running,quiet:()=>LivStep.quiet(),notice:text=>toast(text),reviews:opts.visualPractice.reviews});
    }catch{console.warn('Extra practice unavailable')}
  }
  document.getElementById('original').innerHTML=await ART_FILE;
  await Promise.all([ready,...PARTS.map(file=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.async=false;script.onload=resolve;script.onerror=reject;
    script.src=file;
    document.body.append(script)
  }))]);
};
