// What Liv shows while she explains: the pictures, rule boards and film boards of the chapter (live-pack.mjs), one or two
// at a time. The row she is talking about lights up. German that stands on no board is written underneath.
// A board is never empty: a sentence without a picture stands there alone and large, and so does a sentence whose picture
// is still on its way. The picture joins it when everything on it has arrived.
const flat=s=>' '+(String(s).toLowerCase().match(/[\p{L}\p{N}]+/gu)||[]).join(' ')+' ';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
// *der* in a lesson and {e:der} in a film mark what matters on the board.
const ink=s=>esc(s).replace(/\*([^*]+)\*/g,'<mark>$1</mark>').replace(/\{e:([^}]+)\}/g,'<mark>$1</mark>').replace(/\{[a-z]+:([^}]+)\}/g,'$1').replace(/\s*(→|↕|↔)\s*/g,' <i>$1</i> ');
export function teachingBoard(shell,el,button,notify,pack,{onPage=()=>false,leaks=()=>false}={}){
  const box=el('section',null,'lessonBoard');
  box.setAttribute('aria-label','Liv’s board');box.setAttribute('aria-live','polite');box.hidden=true;
  const close=button('×',()=>{hide();notify([],true)},'boardBack');
  close.setAttribute('aria-label','Close the board');close.title='Close the board';
  const place=el('div',null,'slides'),strip=el('p',null,'strip');strip.lang='de';strip.hidden=true;
  box.append(place,strip,close);
  shell.querySelector('.stage').after(box);
  let shown=[],parts=[];                          // parts: what can light up, {words, node}
  const open=()=>{box.hidden=false;shell.classList.add('showing');fit()};
  function hide(){shown=[];parts=[];box.hidden=true;shell.classList.remove('showing');place.replaceChildren();strip.hidden=true;strip.textContent=''}
  const drawn=b=>b?.kind==='picture'&&!!b.shot&&!!window.LivStep?.picture;
  // null when a picture can be drawn at once, otherwise a promise that says whether its parts came.
  const coming=b=>{try{return typeof LivStage==='undefined'?null:LivStage.ready(b.shot)}catch{return Promise.resolve(false)}};
  function picture(b){
    const slide=el('figure',null,'slide drawn'),text=el('figcaption',null,'slideText'),de=el('strong',b.de);
    de.lang='de';text.append(de);if(b.en)text.append(el('span',b.en));slide.append(text);
    parts.push({words:flat(b.de),node:de});
    const wait=drawn(b)?coming(b):Promise.resolve(false);
    const paint=()=>{
      const frame=el('div',null,'framePicture'),canvas=el('canvas');
      canvas.setAttribute('role','img');canvas.setAttribute('aria-label',b.shows||b.de);
      frame.append(canvas);slide.prepend(frame);slide.classList.remove('said');LivStep.picture(canvas,b.shot,{hold:1.35});
    };
    if(!wait)return [slide,paint];
    slide.classList.add('said');
    return [slide,()=>wait.then(came=>{if(came&&slide.isConnected){paint();fit()}})];
  }
  // A slide that Liv writes herself during the call: one to three sentences, with what they mean where that helps.
  const write=(key,rows)=>{
    const list=rows.slice(0,3).filter(r=>Array.isArray(r)&&typeof r[0]==='string').map(r=>[r[0].slice(0,200),String(r[1]??'').slice(0,120)]);
    if(/^w\d{1,3}$/.test(key)&&list.length)pack.boards.set(key,{k:key,kind:'pen',title:'',rows:list.map(r=>[r[0].replaceAll('*','')]),cells:list.map(([de,en])=>[de,'','',en])});
  };
  // The pictures of these boards are fetched before Liv comes to them.
  const prepare=keys=>{for(const k of keys){const b=pack.boards.get(k);if(drawn(b))coming(b)}};
  // During a call the files of the chapter's pictures come one after the other, so that none of them is waited for later.
  // They are only fetched, not opened: a phone has little memory for pictures. On a slow line every file is followed by a
  // pause as long as itself, because Liv's voice comes first. Somebody who saves data gets them only when they are shown.
  const fetched=new Set();let ahead=0;
  async function fetchAhead(on){
    const mine=++ahead;if(!on||navigator.connection?.saveData||typeof LivStage==='undefined')return;
    const rest=ms=>new Promise(r=>setTimeout(r,ms));await rest(2500);
    for(const b of pack.boards.values())if(drawn(b)){
      let files=[];try{files=LivStage.files(b.shot)}catch{}
      for(const f of files){
        if(mine!==ahead)return;if(fetched.has(f))continue;fetched.add(f);
        const start=Date.now();try{await (await fetch(f,{priority:'low'})).blob()}catch{fetched.delete(f)}
        const took=Date.now()-start;if(took>800)await rest(took);
      }}
  }
  function table(b){
    const slide=el('div',null,'slide ruled'+(b.title?'':' bare')),grid=el('div',null,'rows');grid.lang='de';
    if(b.title)slide.append(el('h3',b.title));
    const line=(html,words,cls)=>{const row=el('div',null,'row'+(cls?' '+cls:'')+(/^✗/.test(words)?' no':''));row.innerHTML=html;grid.append(row);parts.push({words:flat(words),node:row})};
    if(b.cells){
      for(const [a,key,c,en] of b.cells){const all=[a,key,c].join(' ').replaceAll('*','');
        line((a?'<span>'+ink(a)+'</span> ':'')+'<b>'+ink(key)+'</b>'+(c?' <span>'+ink(c)+'</span>':'')+(en?'<small lang="'+(b.tongue||'en')+'">'+esc(en)+'</small>':''),all)}
    }else{
      // "Nominativ · der Fahrer": the name in front stands in a column of its own when every row has one.
      const rows=b.film.map(r=>r.replace(/\s*\|\s*/g,' ')),named=rows.length>1&&rows.every(r=>/^[^·→\n]{2,24} · /.test(r)),bare=s=>s.replace(/\{[a-z]+:([^}]+)\}/g,'$1');
      for(const r of rows){
        const [top,...under]=r.split('\n'),i=named?top.indexOf(' · '):-1;
        line((i>0?'<em>'+ink(top.slice(0,i))+'</em><span>'+ink(top.slice(i+3))+'</span>':'<span>'+ink(top)+'</span>')+(under.length?'<small>'+ink(under.join(' '))+'</small>':''),bare(r),i>0?'named':'');
      }
    }
    slide.append(grid);return [slide];
  }
  // Letters as large as the board allows, never smaller than one can read on a phone.
  function fit(){
    for(const grid of place.querySelectorAll('.rows,.slideText strong')){
      const most=grid.matches('.rows')?(shown.length>1?27:34):(shown.length>1?26:38);let size=most;
      grid.style.fontSize=size+'px';
      const wide=()=>grid.scrollWidth>grid.clientWidth+1||grid.matches('.rows')&&[...grid.children].some(r=>r.scrollWidth>r.clientWidth+1),
        lines=()=>grid.matches('.rows')?[...grid.children].some(r=>r.offsetHeight>size*2.1+22):grid.offsetHeight>size*2.5;
      // One line per row if the letters stay large enough, otherwise two.
      const tall=()=>grid.matches('.rows')&&[...grid.children].some(r=>!r.querySelector('small')&&r.offsetHeight>size*2.3);
      while(size>20&&tall()){size-=1;grid.style.fontSize=size+'px'}
      if(tall()){size=Math.min(most,26);grid.style.fontSize=size+'px'}
      // A long sentence that Liv writes gets a third or fourth line before its letters get small.
      const least=grid.closest('.bare')?21:17;
      while(size>least&&(wide()||lines())){size-=1;grid.style.fontSize=size+'px'}
    }
    const room=Math.min(innerHeight*(innerWidth<1060?.5:.72),innerWidth<1060?430:640);
    for(const grid of place.querySelectorAll('.rows'))for(let size=parseFloat(grid.style.fontSize);size>16&&place.offsetHeight>room;){size-=1;grid.style.fontSize=size+'px'}
  }
  function show(keys){
    const list=keys.map(k=>pack.boards.get(k)).filter(b=>b&&!leaks(b.kind==='picture'?b.de:b.rows.map(r=>r.join(' ')).join('. '))).slice(0,2);
    const ids=list.map(b=>b.k);
    if(!list.length){if(shown.length||!box.hidden){hide();notify([],false)}return}
    if(ids.join()===shown.join()&&!box.hidden)return;
    // The lesson itself shows this very picture: a second one in front of it would only hide it.
    if(list.length===1&&list[0].kind==='picture'&&onPage(list[0].de)){hide();notify(ids,false);return}
    parts=[];strip.hidden=true;strip.textContent='';shown=ids;
    const slides=list.map(b=>b.kind==='picture'?picture(b):table(b));
    // A phone keeps the memory of old drawings for a while, and too much of it leaves new ones empty.
    for(const c of place.querySelectorAll('canvas'))c.width=c.height=0;
    place.replaceChildren(...slides.map(d=>d[0]));
    place.className='slides'+(list.length>1?' two':'')+(list.length>1&&list.some(b=>b.kind!=='picture')?' mixed':'');
    open();for(const d of slides)d[1]?.();
    notify(ids,false);
  }
  // The German Liv is saying right now. A word that fits half the board points at nothing.
  function say(text){
    for(const p of parts)p.node.classList.remove('now');
    const w=flat(text);if(!w.trim())return;
    let hits=box.hidden?[]:parts.filter(p=>p.words.includes(w)||w.includes(p.words)&&p.words.trim().includes(' '));
    const full=hits.filter(p=>p.words===w);if(full.length)hits=full;
    if(hits.length&&hits.length<=2&&hits.length<Math.max(2,parts.length)||hits.length===1)for(const p of hits)p.node.classList.add('now');
    if(!hits.length&&w.trim().includes(' ')&&!leaks(text)){strip.textContent=text;strip.hidden=false;box.classList.toggle('alone',!shown.length);if(box.hidden)open()}
    else if(hits.length){strip.hidden=true;box.classList.remove('alone')}
  }
  // A new answer begins: words that stood alone go away, boards stay until Liv decides.
  function turn(){if(!shown.length)hide();else{strip.hidden=true;for(const p of parts)p.node.classList.remove('now')}}
  addEventListener('resize',()=>{if(!box.hidden)fit()});
  return {show,say,turn,hide,write,prepare,fetchAhead,get keys(){return shown}};
}
