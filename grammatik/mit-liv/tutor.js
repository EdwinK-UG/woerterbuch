// The place where a tutor (a person or an AI) plugs into the step lessons.
//
// A tutor registers once:
//   const leave = LivTutor.attach({
//     name: 'Liv',
//     talk() {},                     // opens the conversation; "Talk to Liv" is on every page while a tutor with talk is there
//     async listen(at) {},           // the learner speaks now; return {ok, note}. note is shown under the sentence
//     onEvent(event) {},             // step · solved · mistake · spoken · scene · help
//   });
// Without a tutor nothing is missing: "How does this work?" (help.js) explains every exercise.
// LivTutor.voice(host, page) brings the live voice (live-call.mjs). The course page says who may use it.
//
// LivTutor.here says where the learner is: chapter, scene, step, the German sentence, its English, who speaks,
// what the picture shows and the rule of the scene. It never holds the learner's name or saved results.
// here.exercise is the open exercise: {kind, task, sentence with ___, choices, solved, example}. The example is made up
// and safe to use. The solution is not in it. If a tutor knows the solution anyway, LivTutor.leaks(text) tells
// whether a reply would give it away. LivTutor.secret is for the same check in a service. Never put it in a prompt.
//
// LivTutor.lesson() gives the whole chapter as {cards, rows}, the form live-scenes.mjs already hands to the voice call:
//   cards: key -> [scene, recording, picture, German, English, speaker]
//   rows:  [topic, title, [[key, German], …], rule, 'scene']
// Boards: board(['c2s1', {german, english, note, picture: 'cafe | …'}], title) shows slides with picture and sound over
// the page, without leaving the exercise. The other commands steer the lesson: show('c2s1'), play(), slowly(), next(),
// back(), scene(3), home(), hint('…'), help().
'use strict';
window.LivTutor=(()=>{
  let guest=null, page=null;
  const ears=new Set(), safe=(f,e)=>{try{f(e)}catch(x){console.warn('tutor',x)}};
  const does=name=>(...a)=>page?.[name](...a);
  return {
    connect(p){page=p},
    tell(type,detail){const e={type,...detail};if(guest?.onEvent)safe(x=>guest.onEvent(x),e);for(const f of ears)safe(f,e)},
    get guest(){return guest},
    get here(){const at=page?.context()??null;return at&&{...at,exercise:window.LivHelp?.exercise??null}},
    lesson:()=>page?.script()??window.LivStep?.script()??null,
    get secret(){return window.LivHelp?.secret??null},
    leaks:text=>window.LivGuard?.leaks(text,window.LivHelp?.secret)??false,
    board:(items,title)=>window.LivHelp?.board(items,title)??0,
    help:()=>window.LivHelp?.open(),
    on(f){ears.add(f);return ()=>ears.delete(f)},
    attach(t){
      const marks=()=>document.body?.classList.toggle('may-talk',!!guest?.talk);
      guest=t;marks();page?.refresh();return ()=>{if(guest===t){guest=null;marks();page?.refresh()}};
    },
    // host.voice() answers with the addresses of the voice service, and null where there is none.
    // page is what the call needs from the lesson page (live-call.mjs).
    async voice(host,desk){
      let panel=null;
      const start=async()=>{
        const config=panel?null:await host.voice?.().catch(()=>null);
        if(!config||panel)return;
        try{panel=(await import(new URL('live-call.mjs?v=19',document.baseURI))).install(config,desk)}
        catch(e){console.warn('voice',e);if(config.open)desk.notice('Voice chat could not load. Reload the chapter to try again.')}
      };
      // a code that was accepted while the lesson is open
      if(parent!==window){parent.addEventListener('speak:access',start);addEventListener('pagehide',()=>parent.removeEventListener('speak:access',start),{once:true})}
      await start();
      return {refresh:()=>panel?.refresh(),get running(){return !!panel?.running}};
    },
    show:does('show'),play:does('play'),slowly:does('slowly'),next:does('next'),back:does('back'),scene:does('scene'),home:does('home'),hint:does('hint'),
  };
})();
