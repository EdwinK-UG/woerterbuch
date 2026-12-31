import {parseChapter} from './parse.mjs?v=2';
const root=document.getElementById('app');
const controls=document.querySelectorAll('[data-mode]');
const standalone=window===parent;
const chapters=window.GRAM_PRACTICE;
const picker=document.getElementById('picker');
const level=document.getElementById('level');
const chapter=document.getElementById('chapter');
const topic=document.getElementById('topic');

const languageSuffix=()=>document.documentElement.lang==='de'?'&lang=de':'';
function configurePicker(id,currentMode) {
  topic.hidden=true;
  picker.hidden=false;
  const list=Object.entries(chapters);
  for(const name of ['A2','B1','B2','C1'])level.add(new Option(name,name));
  level.value=chapters[id].level;
  function populate(){
    chapter.replaceChildren();
    for(const [key,item] of list.filter(([,item])=>item.level===level.value).sort((a,b)=>a[1].number-b[1].number)){
      chapter.add(new Option(item.number+' · '+item.title,key));
    }
  }
  populate();
  chapter.value=id;
  chapter.onchange=()=>{location.search='?lesson='+chapter.value+'&practice='+currentMode()+languageSuffix()};
  level.onchange=()=>{populate();chapter.onchange()};
}

async function start({id,mode,state,save,exit,lang='en'}) {
  document.documentElement.lang=lang;
  if(lang==='de'){
    level.setAttribute('aria-label','Sprachniveau');
    chapter.setAttribute('aria-label','Grammatikkapitel');
    document.querySelector('nav').setAttribute('aria-label','Übung');
    for(const btn of controls)btn.textContent=btn.dataset.mode==='read'?'Lesen & hören':'Hören & sprechen';
    root.querySelector('.load').textContent='Übung wird geladen …';
  }
  const course=chapters[id];
  const currentMode=()=>state.reader?.active?.startsWith('l')?'listen':'read';
  if(standalone)configurePicker(id,currentMode);
  else {
    document.getElementById('brand').hidden=true;
    topic.textContent=course.title;
  }
  document.title=course.level+' · '+course.title+' · Deutschklinik';
  const response=await fetch('texts/'+id+'.txt?v=2',{signal:AbortSignal.timeout(18000)});
  if(!response.ok)throw Error('Passage unavailable');
  const data=parseChapter(id,await response.text(),course.art,lang);
  window.LivStories[id]=data;
  const art={still:name=>'<img alt="" src="../../assets/grammar/'+name+'.webp">'};
  function show(kind){
    LivReader.select(id,state,kind);
    LivReader.mount(id,root,state,()=>save(state),exit,art,{...course,lang,buffer:standalone,audioVersion:2});
    scrollTo(0,0);
  }
  for(const btn of controls)btn.onclick=()=>{
    if(btn.dataset.mode!==currentMode())show(btn.dataset.mode);
  };
  function update(){
    const mode=currentMode();
    for(const btn of controls)btn.setAttribute('aria-pressed',btn.dataset.mode===mode);
    if(standalone)history.replaceState(null,'',location.pathname+'?lesson='+id+'&practice='+mode+languageSuffix());
  }
  new MutationObserver(update).observe(root,{childList:true});
  show(mode);
}

window.startPractice=options=>{
  options.state??={};
  return start(options).catch(()=>{
    root.innerHTML=options.lang==='de'
      ? '<div class="load" role="alert">Übung nicht verfügbar. <button>Noch einmal</button><button>Zum Kapitel</button></div>'
      : '<div class="load" role="alert">Practice couldn’t load. <button>Try again</button><button>Back to chapter</button></div>';
    const [retry,back]=root.querySelectorAll('button');
    retry.onclick=()=>{chapter.replaceChildren();level.replaceChildren();window.startPractice(options)};
    back.onclick=()=>options.exit(0);
  });
};
if(standalone){
  const params=new URLSearchParams(location.search);
  const id=Number(params.get('lesson'))||13;
  const selected=Object.hasOwn(chapters,id)?id:13;
  const key='dk_practice_preview_'+selected;
  let state;
  try {state=JSON.parse(localStorage.getItem(key))}catch{}
  window.startPractice({
    id:selected,state,lang:params.get('lang')==='de'?'de':'en',mode:params.get('practice')==='listen'?'listen':'read',
    save(value){try{localStorage.setItem(key,JSON.stringify(value))}catch{}},
    exit:()=>{location.href='https://deutschklinik.com/#/g/'+selected}
  });
}
