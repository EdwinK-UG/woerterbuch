// Everything of an open chapter that Liv may talk about and show: the pictures of the step lessons, the rule at the end of
// every scene and the boards of the film. The page builds it from the lesson that is open, so a new chapter, scene or film
// needs no change here. Nothing about the learner and no solution of an exercise is in it.
const tidy=s=>String(s??'').replace(/\s+/g,' ').trim();
const bare=s=>tidy(String(s??'').replace(/[*]/g,'').replace(/ \/ /g,' '));
const german=s=>tidy(String(s??'').replace(/\*([^*]+)\*/g,'[$1]'));
const cut=(s,n)=>{s=tidy(s);return s.length>n?s.slice(0,n-1)+'…':s};
// {e:st} marks an ending, {de:ich} marks German in the narration of a film.
const script=s=>tidy(String(s??'').replace(/^\w+:\s/,'').replace(/\{e:([^}]+)\}/g,'$1').replace(/\{de:([^}]+)\}/g,'[$1]').replace(/\{[a-z]+:([^}]+)\}/g,'$1'));
// The last boards of a film say where to practise. They teach nothing.
const notice=/▶|\bPractise\b|\bPlay along\b|\bCheck\b/;
const text=row=>(row.c||[]).map(c=>tidy(typeof c==='string'?c.replace(/\{[a-z]+:([^}]+)\}/g,'$1'):c?.t??'')).filter(Boolean);
export function lessonPack({chapter,level='A1',title,steps,film,lines={},shows=()=>''}){
 const scenes=[],boards=new Map();
 steps?.clips?.forEach((C,c)=>{
  const n=c+1,cards=[],seen=new Map();let rule=null;
  C.steps.forEach((s,i)=>{
   if(s.kind==='say'){const k='c'+n+'s'+(i+1),shot=typeof s.shot==='string'&&!s.shot.includes('|')?steps.shots?.[s.shot]??'':s.shot,card={k,kind:'picture',de:bare(s.de),en:tidy(s.en),shot,shows:cut(shows(shot),110),why:german(s.with),who:s.who||''};
    // The same sentence twice is one board.
    if(!seen.has(card.de)){seen.set(card.de,k);cards.push(card);boards.set(k,card)}}
   if(s.kind==='keep'){
    const rows=s.rows.map(r=>[bare(r[0]),bare(r[1]),bare(r[2])].filter(Boolean)).filter(r=>r.length);
    const cells=list=>(list||[]).map(r=>[r[0],r[1],r[2],typeof r[4]==='string'?r[4]:''].map(x=>tidy(x)));
    rule={k:'c'+n+'r',kind:'rule',title:tidy(C.en),rows,rule:german(s.rule),cells:cells(s.rows)};boards.set(rule.k,rule);
    const extra=(s.more?.rows||[]).map(r=>[bare(r[0]),bare(r[1]),bare(r[2])].filter(Boolean)).filter(r=>r.length);
    if(s.more)rule.more=german(s.more.t+' '+s.more.p);
    if(extra.length){const m={k:'c'+n+'m',kind:'rule',title:tidy(s.more.t),rows:extra,rule:german(s.more.p),cells:cells(s.more.rows),...(level==='C1'&&{tongue:'de'})};boards.set(m.k,m);rule.extra=m}
   }});
  scenes.push({n,en:tidy(C.en),de:bare(C.de),cards,rule});
 });
 const moments=[];
 for(const [id,b] of Object.entries(film?.boards||{})){
  const rows=(b.items||[]).flatMap(x=>x.rows||[]).map(text).filter(r=>r.length);
  if(!rows.length||rows.some(r=>notice.test(r.join(' '))))continue;
  const k='f'+id.replace(/\W/g,''),m={k,kind:'film',title:'From the film',rows,says:cut(script(lines[id]?.say),330),film:(b.items||[]).flatMap(x=>x.rows||[]).flatMap(r=>r.c||[]).map(c=>String(typeof c==='string'?c:c?.t??'')).filter(Boolean)};
  moments.push(m);boards.set(k,m);
 }
 return {chapter,level,title:tidy(title??steps?.title),scenes,film:moments,boards};
}
// The words on a board, for everything that has to compare text with it.
export const wordsOf=b=>b.kind==='picture'?b.de:b.rows.map(r=>r.join(' ')).join(' · ');
// What goes over the line to the voice service: plain data, no drawings. The level decides how Liv teaches.
export function packed(pack){
 return {chapter:pack.chapter,level:pack.level,title:pack.title,
  scenes:pack.scenes.map(s=>({n:s.n,en:s.en,de:s.de,cards:s.cards.map(({k,de,en,shows,why})=>[k,de,en,shows,why]),...(s.rule?{rule:[s.rule.k,s.rule.rows.map(r=>r.join(' ')).join(' · '),s.rule.rule,s.rule.more||'',s.rule.extra?[s.rule.extra.k,s.rule.extra.rows.map(r=>r.join(' ')).join(' · ')]:0]}:{})})),
  film:pack.film.map(m=>[m.k,wordsOf(m),m.says])};
}
