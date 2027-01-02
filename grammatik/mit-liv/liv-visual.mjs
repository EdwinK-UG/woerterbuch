// All authored data comes from the same bundled, versioned catalog as Swift and Kotlin.
// Plans are built locally. No lesson text, model output, audio or URLs enter a drawing.
export const sides = [0,1,1,0,0,1,0,1];
const scenes = ['cups','apples','people','light','route','clock','order','join','ending','roles','contrast'];
const fields = 'examples,file,id,scene,skill,stems,tip,title,words';
const clean = s => typeof s === 'string' && s.trim() && s.length <= 240 && !/[<>\x00-\x1f]/.test(s);
export function catalog(doc) {
  const rows = doc?.topics;
  if (doc?.v !== 2 || !Array.isArray(rows) || !rows.length || rows.length > 100) throw Error('Unknown Liv catalog');
  for (const row of rows) {
    if (Object.keys(row).sort().join(',') !== fields || !scenes.includes(row.scene) ||
        !/^[a-z0-9.]+$/.test(row.skill) || ![row.file,row.id].every(n=>Number.isInteger(n) && n>0) ||
        !['words','title','tip','examples','stems'].every(k=>Array.isArray(row[k]) &&
          row[k].length === (k==='stems'?8:2) && row[k].every(clean)) ||
        new Set(row.words).size !== 2 || new Set(row.stems).size !== 8 ||
        ![...row.examples,...row.stems].every(s=>s.split('_').length===2)) throw Error('Invalid Liv topic');
  }
  for (const key of ['id','file','skill']) if (new Set(rows.map(t=>t[key])).size !== rows.length) throw Error('Duplicate Liv topic');
  return rows;
}
let pending;
export function loadTopics() {
  return pending ??= fetch(new URL('../liv-topics.json?v=2',import.meta.url))
    .then(r=>{if (!r.ok) throw Error('Catalog unavailable');return r.json()}).then(catalog)
    .catch(e=>{pending=null;throw e});
}
export const solution = (t,i)=>t.stems[i].replace('_',t.words[sides[i]]);
const norm = s=>s.trim().replace(/\s+/g,' ').toLowerCase();
const day = 86400000;

// Browser storage is opt-in. Only a due date is saved, with no answers or learner text.
export function reviewStore(storage, scope) {
  const prefix = 'liv-review:2:'+encodeURIComponent(scope)+':';
  function cancel(t) { try { storage?.removeItem(prefix+t.skill); } catch {} }
  function status(t,now=Date.now()) {
    let at;
    try { at=Number(storage?.getItem(prefix+t.skill)); } catch { return 'none'; }
    if (!at) return 'none';
    if (!Number.isSafeInteger(at) || now < at-2*day || now >= at+5*day) { cancel(t); return 'none'; }
    return now>=at ? 'due' : 'waiting';
  }
  return {status,cancel,schedule(t,now=Date.now()) {
    try { storage?.setItem(prefix+t.skill,String(now+2*day)); } catch {return false;}
    return status(t,now)==='waiting';
  },clear() {
    try {for(let i=storage.length-1;i>=0;i--) {const k=storage.key(i);if(k?.startsWith(prefix))storage.removeItem(k)}} catch {}
  }};
}
export function practice(topic, reverse=Math.random()<.5) {
  const first=new Map(), missed=[0,0];
  let phase='ready', round=[], focus=null, later=false;
  const current=()=>['probe','check'].includes(phase) ? round.find(i=>!first.has(i)) : undefined;
  function record(key,side,result) {
    if(first.has(key))return;
    first.set(key,result);
    if(result==='miss')missed[side]++;
  }
  function diagnose(){
    return missed[0]>=2 ? (missed[1]>=2?'both':0) : missed[1]>=2?1:null;
  }
  function observe(stem,right,given,assisted=false){
    if(phase!=='ready'||typeof stem!=='string'||!stem.trim()||typeof right!=='string')return;
    const pair=topic.words.map(norm), side=pair.indexOf(norm(right));
    if(side<0)return;
    const chosen=typeof given==='string'?pair.indexOf(norm(given)):-1;
    record(norm(stem.replace(/_+/g,'_')),side,assisted||chosen<0?'skip':chosen===side?'ok':'miss');
  }
  function begin(mode='probe'){
    if(phase!=='ready')return;
    if(mode==='later'){later=true;round=reverse?[7,6]:[6,7];phase='check';return;}
    focus=diagnose();
    if(mode==='example'||focus!==null){focus??='both';phase='compare';return;}
    phase='probe';round=[0,1,2,3];
  }
  function answer(i,choice){
    if(i===undefined || i!==current() || ![0,1].includes(choice))return;
    const correct=choice===sides[i];
    if(phase==='probe'){
      const key=norm(topic.stems[i]);
      // The same sentence in a chapter and in diagnostics is one observation.
      if(!first.has(key))record(key,sides[i],correct?'ok':'miss');
    }
    first.set(i,correct?'ok':'miss');
    if(current()!==undefined)return;
    if(phase==='probe')focus=diagnose();
    phase=phase==='probe' && focus!==null?'offer':'summary';
  }
  function advance(){
    if(phase==='offer')phase='compare';
    else if(phase==='compare'){phase='check';round=reverse?[5,4]:[4,5];}
  }
  return {
    topic,observe,begin,answer,advance,current,reverse,
    dismiss(){phase='dismissed';first.clear();missed.fill(0);focus=null},
    get phase(){return phase},get later(){return later},get focus(){return focus},
    get suggested(){return phase==='ready'&&diagnose()!==null},
    get order(){return focus===0?[1,0]:[0,1]},
    get progress(){return [round.indexOf(current())+1,round.length]},
    get results(){return phase==='summary'?round.map(i=>({i,correct:first.get(i)==='ok'})):[]}
  };
}
function cup(ctx, x, warm) {
  ctx.save();
  ctx.translate(x, 200);
  const ink = warm ? '#b0403d' : '#2957a6';
  ctx.fillStyle = ctx.strokeStyle = ink;
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.arc(83, -86, 41, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-95, -160, 190, 160, [6,6,42,42]);
  else ctx.rect(-95,-160,190,160);
  ctx.fill();
  function oval(a,b,w,h,color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(a,b,w,h,0,0,2*Math.PI);
    ctx.fill();
  }
  oval(0,-160,95,13,'white');
  oval(0,-160,85,8,'#774633');
  ctx.fillStyle = 'white';
  for (const y of [-108,-78,-48]) {
    if (warm) for (let a=-72; a<=72; a+=36) oval(a,y,8,8,'white');
    else ctx.fillRect(-95,y,190,8);
  }
  ctx.restore();
}

function draw(ctx,scene,side,alt,t) {
  const blue='#284ea5',red='#ad3936',teal='#047365',ink=side?teal:blue;
  const disk=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()};
  const box=(x,y,w,h,c,r=8)=>{ctx.fillStyle=c;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()};
  const line=(x,y,a,b,c,w=9)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.lineWidth=w;ctx.lineCap='round';ctx.strokeStyle=c;ctx.stroke()};
  const shift=300*(1-t)**3;
  box(0,0,600,240,'#ffedc7',0);
  if(['cups','apples','people'].includes(scene)){
    box(0,186,600,54,'#e3b582',0);
    for(let i=0;i<=side;i++){
      const x=side?155+i*(265+shift):292,warm=!!i!==alt;
      if(scene==='cups')cup(ctx,x,warm);
      if(scene==='people'){
        box(x-69,103,138,97,warm?red:blue,42);
        disk(x,63,40,warm?'#955239':'#6e432d');
      }
      if(scene==='apples'){
        const c=warm?red:teal;
        disk(x-25,132,64,c);disk(x+25,132,64,c);
        line(x,83,x+14,35,'#714028');
        ctx.beginPath();ctx.ellipse(x-20,49,30,13,.48,0,Math.PI*2);ctx.fillStyle='#437833';ctx.fill();
        disk(x-46,103,10,'#fff3cf');
      }
    }
  }else if(scene==='route'){
    // A point at rest versus a path to the destination.
    box(370,126,175,70,'#a66a3b');
    if(side){line(87,90,433,90,'#97663d',6);line(406,65,433,90,'#97663d',6);line(406,115,433,90,'#97663d',6)}
    disk(454-(side?1.2*shift:0),90,36,ink);
  }else if(scene==='clock'){
    if(!side){
      box(188,25,224,190,'white');box(188,25,224,45,blue);
      for(let y=0;y<3;y++)for(let x=0;x<5;x++)disk(224+x*38,95+y*43,12,!x?red:'#c6d8ef');
    }else{
      disk(300,120,104,teal);disk(300,120,91,'white');
      for(let k=0;k<12;k++)disk(300+77*Math.sin(k*Math.PI/6),120-77*Math.cos(k*Math.PI/6),5,teal);
      line(300,120,300,60,blue);line(300,120,300-40*t,120+23*t,red);
    }
  }else if(scene==='light'){
    if(!side)disk(300,104,101,'#ffdb6c');
    box(267,148,66,64,'#35466a');disk(300,100,68,side?'#8896b3':'#f39914');
    line(277,175,323,175,'white',6);line(277,195,323,195,'white',6);
  }
}

// All language is real, selectable text. The drawing is decorative.
function el(tag,text,css) {
  const e=document.createElement(tag);
  if(text)e.textContent=text;
  if(css)e.className=css;
  return e;
}
function animate(pair,session) {
  const {topic,reverse}=session;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  pair.replaceChildren();
  for(const side of session.order){
    const figure=el('figure'),caption=el('figcaption'),[a,b]=topic.examples[side].split('_');
    figure.lang='de';
    figure.className='lv-side-'+side;
    const key=el('strong',topic.words[side]);
    if(['order','join','ending','contrast','roles'].includes(topic.scene)){
      caption.className='lv-tiles';
      const before=a.trim(),after=b.trim();
      if(before)caption.append(el('span',before),' ');
      caption.append(key);
      if(after)caption.append(' ',el('span',after));
    }else{
      const canvas=el('canvas');
      canvas.width=600;canvas.height=240;canvas.setAttribute('aria-hidden','true');
      figure.append(canvas); caption.append(a,key,b);
      const ctx=canvas.getContext('2d'),start=performance.now();
      if(ctx){
        const frame=now=>{
          if(!canvas.isConnected)return;
          const t=still?1:Math.max(0,Math.min(1,(now-start)/750));
          draw(ctx,topic.scene,side,reverse,t);
          if(t<1)requestAnimationFrame(frame);
        };
        figure.append(caption);pair.append(figure);frame(start);continue;
      }
      canvas.hidden=true;
    }
    figure.append(caption);pair.append(figure);
  }
}

export function installPractice({topic,container,busy=()=>false,quiet=()=>{},notice=()=>{},reviews,lang=0,onExit=()=>{}}){
  const s=practice(topic),tr=(en,de)=>lang?de:en;
  let dialog,launch,holder,closed=false;
  const button=(label,action,css='st-pill')=>{
    const b=el('button',label,css);b.type='button';
    b.onclick=()=>{if(b.isConnected&&!closed)action()};return b;
  };
  function dispose(restore=false){
    if(closed)return;
    closed=true;s.dismiss();
    if(dialog?.open)dialog.close();
    dialog?.remove();
    const next=holder?.closest('.st-home,.st-play')?.querySelector('.st-forward button,.st-begin button:not(.lv-launch)');
    holder?.remove();
    if(restore)next?.focus({preventScroll:true});
    window.removeEventListener('pagehide',leave);
    window.removeEventListener('hashchange',leave);
    window.removeEventListener('acct:out',leave);
    window.removeEventListener('acct:in',leave);
    if(restore)onExit();
  }
  const leave=()=>dispose();
  function render() {
    const h=el('h2');h.id='lv-question';h.tabIndex=-1;
    const body=el('section');
    const done=button(tr('Back to lesson','Zurück zur Lektion'),()=>dispose(true));
    const next=label=>button(label,()=>{s.advance();render()},'primary');
    const i=s.current();
    const tag=el('p',s.later?tr('Liv · Review','Liv · Wiederholung'):tr('Liv · Extra practice · No grade','Liv · Zusatzübung · Ohne Note'),'st-tag');
    dialog.replaceChildren(tag,h,body,done);
    if(i!==undefined){
      h.textContent=s.progress.join(' / ')+'   '+topic.stems[i].replace('_','___');
      h.lang='de';
      const answers=el('div',null,'number-choices');answers.lang='de';
      for(const n of [0,1])answers.append(button(topic.words[n],()=>{s.answer(i,n);render()}));
      body.append(answers);
    }else if(s.phase==='offer'){
      h.textContent=tr('Would a visual example help?','Möchtest du ein Beispiel sehen?');
      body.append(next(tr('Show me','Zeig es mir')));
    }else if(s.phase==='compare'){
      h.textContent=topic.title[lang];
      const pair=el('div',null,'number-pair');
      body.append(pair);animate(pair,s);
      body.append(el('p',topic.tip[lang]));
      if(s.focus!=='both'){
        const hint=el('p',tr('Look closely at ','Achte besonders auf '),'lv-tip');
        hint.append(el('strong',topic.words[s.focus]),'.');body.append(hint);
      }
      body.append(next(tr('Try two new sentences','Zwei neue Sätze probieren')),
        button(tr('Replay','Noch einmal'),()=>animate(pair,s),'lv-text'));
    }else if(s.phase==='summary'){
      const rows=s.results;
      h.textContent=tr('First try','Erster Versuch')+' · '+rows.filter(r=>r.correct).length+' / '+rows.length;
      for(const {i,correct} of rows){
        const p=el('p',correct?tr('Correct · ','Richtig · '):tr('Review · ','Wiederholen · '));
        const german=el('strong',solution(topic,i));german.lang='de';p.append(german);body.append(p);
      }
      if(s.later)reviews?.cancel(topic);
      else if(reviews && reviews.status(topic)==='none'){
        const save=button(tr('Review in two days','In zwei Tagen wiederholen'),()=>{
          save.replaceWith(el('p',reviews.schedule(topic)?tr('Saved here. Return in two days.','Gespeichert. Komm in zwei Tagen wieder.'):tr('Storage unavailable.','Speichern nicht möglich.')));
        });
        body.append(save,el('p',tr('Optional. Save a review date on this device for up to 7 days.','Optional. Speichere den Termin bis zu 7 Tage auf diesem Gerät.'),'lv-note'));
      }
    }
    h.focus();dialog.scrollTop=0;
  }
  function open(mode){
    if(s.phase!=='ready'||closed)return;
    if(busy())return notice(tr('Finish your call with Liv first.','Beende zuerst dein Gespräch mit Liv.'));
    quiet();
    s.begin(mode);
    dialog=el('dialog',null,'number-practice');
    dialog.setAttribute('aria-labelledby','lv-question');
    dialog.oncancel=()=>dispose(true);
    document.body.append(dialog);dialog.showModal();render();
  }
  function update(){
    if(!launch)return;
    launch.textContent=s.suggested?tr('Show me a visual example','Zeig mir ein Beispiel'):
      topic.id===3?tr('Practise ist and sind · No grade','ist und sind üben · Ohne Note'):
      tr('Practise with Liv · ','Mit Liv üben · ')+topic.title[lang];
  }
  function offer(target){
    if(!target || closed || s.phase!=='ready' || !window.HTMLDialogElement?.prototype.showModal)return;
    holder?.remove();holder=el('div',null,'lv-entry');
    launch=button('',()=>open('probe'),'st-pill lv-launch');update();holder.append(launch);
    if(!s.suggested)holder.append(button(tr('Show an example','Beispiel zeigen'),()=>open('example'),'lv-text lv-example'));
    const status=reviews?.status(topic);
    if(status==='due')holder.prepend(button(tr('Review now','Jetzt wiederholen'),()=>open('later'),'primary'));
    if(status==='waiting'||status==='due')holder.append(button(tr('Cancel saved review','Termin löschen'),()=>{reviews.cancel(topic);offer(target)},'lv-text'));
    target.append(holder);
  }
  window.addEventListener('pagehide',leave);
  window.addEventListener('hashchange',leave);
  window.addEventListener('acct:out',leave);
  window.addEventListener('acct:in',leave);
  if(container)offer(container);
  return {offer,open,dispose:leave,observe(...args){
    s.observe(...args);update();
    if(s.suggested)holder?.querySelector('.lv-example')?.remove();
  },get suggested(){return s.suggested}};
}

export async function chapterPractice(file,options) {
  const topic=(await loadTopics()).find(t=>t.file===file);
  if(!topic)return null;
  if(!document.querySelector('link[data-liv-visual]')){
    const css=el('link');css.rel='stylesheet';css.dataset.livVisual='';
    css.href=new URL('./liv-visual.css?v=2',import.meta.url).href;
    document.head.append(css);
  }
  return ()=>installPractice({...options,topic});
}
