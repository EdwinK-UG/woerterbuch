// The places and performances for the step-by-step lessons.
// Every performance is a render of Deutschklinik's own 3D cast: [frame width, frames, loops].
'use strict';
const LivStage=(()=>{
const pi=Math.PI,{sin,cos,min,max,floor,abs}=Math,W=1040,H=585;
const SHEETS={"opa-yawn":[520,54,0,12,460],"opa-tired":[400,36,1,12,460],"opa-belly":[400,36,1,12,460],"opa-hungry":[400,36,1,12,460],"opa-me":[400,36,0,12,460],"opa-there":[560,36,0,12,460],"opa-knead":[400,36,1,12,460],"opa-sip":[400,36,0,12,460],"opa-order":[520,36,0,12,460],"opa-proud":[520,36,0,12,460],"opa-look":[520,36,1,12,460],"opa-wow":[520,42,0,12,460],"liv-you":[400,36,0,12,460],"liv-there":[560,36,0,12,460],"liv-aside":[400,36,0,12,460],"liv-hold":[360,24,1,10,440],"liv-wave":[520,36,0,12,460],"huber-ask":[360,24,0,10,440],"huber-hide":[400,36,1,12,460],"huber-there":[560,36,0,12,460],"huber-cake":[400,36,1,12,460],"mia-psst":[400,36,0,12,460],"mia-cheer":[400,36,1,12,460],"lena-clap":[400,36,1,12,460],"lena-hide":[400,36,1,12,460],"anton-wave":[520,36,0,12,460],"ben-wave":[520,36,0,12,460],"berger-hat":[400,36,0,12,460],"opa-idle":[400,36,1,12,460],"liv-idle":[400,36,1,12,460],"huber-idle":[400,36,1,12,460],"anton-talk":[360,24,0,10,440],"anton-ask":[360,24,0,10,440],"anton-no":[360,24,0,10,440],"anton-hold":[360,24,1,10,440],"anton-me":[360,24,0,10,440],"anton-idle":[360,24,1,10,440],"anton-there":[480,24,0,10,440],"anton-joy":[360,24,0,10,440],"lena-talk":[360,24,0,10,440],"lena-ask":[360,24,0,10,440],"lena-no":[360,24,0,10,440],"lena-hold":[360,24,1,10,440],"lena-me":[360,24,0,10,440],"lena-idle":[360,24,1,10,440],"lena-there":[480,24,0,10,440],"lena-joy":[360,24,0,10,440],"huber-talk":[360,24,0,10,440],"huber-no":[360,24,0,10,440],"huber-hold":[360,24,1,10,440],"huber-me":[360,24,0,10,440],"huber-joy":[360,24,0,10,440],"berger-talk":[360,24,0,10,440],"berger-ask":[360,24,0,10,440],"berger-no":[360,24,0,10,440],"berger-hold":[360,24,1,10,440],"berger-me":[360,24,0,10,440],"berger-idle":[360,24,1,10,440],"berger-there":[480,24,0,10,440],"berger-joy":[360,24,0,10,440],"adler-talk":[360,24,0,10,440],"adler-ask":[360,24,0,10,440],"adler-no":[360,24,0,10,440],"adler-hold":[360,24,1,10,440],"adler-me":[360,24,0,10,440],"adler-idle":[360,24,1,10,440],"adler-there":[480,24,0,10,440],"mia-talk":[360,24,0,10,440],"mia-ask":[360,24,0,10,440],"mia-no":[360,24,0,10,440],"mia-hold":[360,24,1,10,440],"mia-me":[360,24,0,10,440],"mia-idle":[360,24,1,10,440],"mia-there":[480,24,0,10,440],"mia-joy":[360,24,0,10,440],"max-talk":[360,24,0,10,440],"max-ask":[360,24,0,10,440],"max-no":[360,24,0,10,440],"max-hold":[360,24,1,10,440],"max-me":[360,24,0,10,440],"max-idle":[360,24,1,10,440],"max-there":[480,24,0,10,440],"max-joy":[360,24,0,10,440],"opa-talk":[360,24,0,10,440],"opa-ask":[360,24,0,10,440],"opa-no":[360,24,0,10,440],"opa-hold":[360,24,1,10,440],"opa-joy":[360,24,0,10,440],"liv-talk":[360,24,0,10,440],"liv-ask":[360,24,0,10,440],"liv-no":[360,24,0,10,440],"liv-me":[360,24,0,10,440],"liv-joy":[360,24,0,10,440],"opa-walk":[360,12,2,13.585,440],"lena-walk":[360,12,2,12.414,440],"anton-walk":[360,12,2,11.803,440],"mia-walk":[360,12,2,17.561,440],"max-walk":[360,12,2,16.364,440],"huber-walk":[360,12,2,13.333,440],"berger-walk":[360,12,2,11.613,440],"anton-run":[360,12,2,14.694,440],"max-run":[360,12,2,20.571,440],"mia-run":[360,12,2,21.818,440],"lena-run":[360,12,2,15.319,440],"opa-stand":[360,24,1,10,440],"lena-stand":[360,24,1,10,440],"anton-stand":[360,24,1,10,440],"mia-stand":[360,24,1,10,440],"max-stand":[360,24,1,10,440],"huber-stand":[360,24,1,10,440],"berger-stand":[360,24,1,10,440],"anton-stir":[360,24,1,10,440],"huber-stir":[360,24,1,10,440],"huber-knead":[360,24,1,10,440],"anton-dance":[360,24,1,10,440],"opa-dance":[360,24,1,10,440],"lena-ride":[360,24,1,10,440],"anton-phone":[360,24,1,10,440],"opa-phone":[360,24,1,10,440],"lena-phone":[360,24,1,10,440],"anton-read":[360,24,1,10,440],"lena-read":[360,24,1,10,440],"opa-read":[360,24,1,10,440],"adler-read":[360,24,1,10,440],"max-read":[360,24,1,10,440],"mia-read":[360,24,1,10,440],"liv-read":[360,24,1,10,440],"anton-search":[360,24,1,10,440],"lena-search":[360,24,1,10,440],"opa-search":[360,24,1,10,440],"anton-push":[480,24,0,10,440],"opa-press":[360,24,1,10,440],"lena-piano":[360,24,1,10,440],"max-piano":[360,24,1,10,440],"anton-draw":[360,24,1,10,440],"berger-draw":[360,24,1,10,440],"anton-sing":[480,24,1,10,440],"huber-sing":[480,24,1,10,440],"opa-roar":[480,24,0,10,440],"adler-photo":[360,24,1,10,440],"opa-photo":[360,24,1,10,440],"max-torch":[480,24,1,10,440],"max-eat":[360,24,1,10,440],"mia-royal":[360,24,0,10,440],"mia-scared":[360,24,1,10,440],"max-scared":[360,24,1,10,440],"opa-scared":[360,24,1,10,440],"mia-laugh":[360,24,1,10,440],"huber-laugh":[360,24,1,10,440],"mia-tug":[360,24,1,10,440],"max-tug":[360,24,1,10,440],"opa-shrug":[480,24,0,10,440],"lena-shrug":[480,24,0,10,440],"anton-shrug":[480,24,0,10,440],"anton-tired":[360,24,1,10,440],"max-cry":[360,24,1,10,440],"lena-clapping":[360,24,1,10,440],"max-clap":[360,24,1,10,440],"lena-wave":[480,24,0,10,440],"opa-chef":[360,24,0,10,440],"opa-chefdraw":[360,24,1,10,440],"anton-paint":[360,24,1,10,440],"anton-beret":[360,24,0,10,440],"mia-wave":[480,24,0,10,440],"huber-wave":[480,24,0,10,440],"berger-think":[360,24,1,10,440],"lena-think":[360,24,1,10,440],"max-think":[360,24,1,10,440],"mia-think":[360,24,1,10,440]};
// how far a step really carries each person: body heights per second [walking, running]
const SPEED={"opa":[0.78,2.166],"lena":[0.776,2.155],"anton":[0.74,2.055],"mia":[0.831,2.309],"max":[0.786,2.184],"huber":[0.809,2.246],"berger":[0.722,2.005]};
const ANIMALS={"katze:idle":["cat-idle",32,332,302,8.6,187,296],"katze:run":["cat-run",16,332,302,17.8,187,296],"hund:idle":["dog-idle",32,411,358,11.9,203,355],"hund:happy":["dog-happy",32,411,358,11.6,203,355],"hund:run":["dog-run",24,411,358,16.5,203,355]};
const cl=(x,a=0,b=1)=>max(a,min(b,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),seg=(t,a,b)=>sm((t-a)/(b-a));
const navy='#172453',ink='#5b3a24',cream='#fffaf0',yellow='#ffbf32',red='#e5533d';
const images=new Map(),small=new Map();let asked=null,listed=null;
function image(name,ready,from='spiel/'){
  if(listed){listed.add(from+name+'.webp');return null}
  const kept=from==='spiel/'?images:small, limit=from==='spiel/'?14:60;
  let a=kept.get(name);
  if(!a){a=new Image();a.src=from+name+'.webp';kept.set(name,a);if(kept.size>limit)kept.delete(kept.keys().next().value);}
  if(!a.naturalWidth&&ready)a.addEventListener('load',ready,{once:true});
  if(!a.naturalWidth)asked?.push(a);
  return a.naturalWidth?a:null;
}
const PAINTED=new Set('aktentasche amtsbrief anleitung banner blumen dach faehre fahrrad fussball geigenkoffer geschenk handschuh kaffeemaschine kiste kisteauf klappstuhl klapptisch koffer kompass kuchen kuchenkarton laptop lupe papierflieger pappbecher pflanze pult radio regal ruderboot schere schirm schlafsack schuhe sofa taschenlampe wolke zeitung zelt'.split(' '));
const PLACED=new Set('haus bank bruecke wiese laden steg see bootshaus fest stube flur zimmer werkstatt atelier amt buero archiv halle wartesaal automat diele'.split(' '));
let c;
const at=(x,y,s=1,r=0)=>{c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)},back=()=>c.restore();
const grad=(x,y,u,v,...k)=>{const g=c.createLinearGradient(x,y,u,v);k.forEach((q,i)=>g.addColorStop(i/(k.length-1),q));return g};
const box=(x,y,w,h,f,r=0,s,d=3)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=d;c.stroke()}};
const oval=(x,y,a,b,f,s,d=3)=>{c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2);if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=d;c.stroke()}};
const shape=(f,p,s,d=3)=>{const q=new Path2D(p);if(f){c.fillStyle=f;c.fill(q)}if(s){c.strokeStyle=s;c.lineWidth=d;c.lineJoin='round';c.lineCap='round';c.stroke(q)}};
const line=(x,y,u,v,f,d=3)=>{c.beginPath();c.lineCap='round';c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=d;c.stroke()};
const text=(s,x,y,z=32,f=navy,w=800,font='inter, system-ui, sans-serif')=>{c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.font=w+' '+z+'px '+font;c.fillText(s,x,y)};
const glow=(x,y,r,k)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
const steam=(x,y,t,s=1)=>{for(let i=0;i<3;i++){const u=(t*.42+i/3)%1;c.globalAlpha=.55*sin(u*pi);shape(null,`M${x+(i-1)*13*s},${y-u*58*s} q${9*s*sin(t*2+i)},${-11*s} 0,${-22*s} t0,${-20*s}`,'#ffffff',5*s);c.globalAlpha=1}};

// ---- things
function cup(x,y,s=1,t=0,hot=true){at(x,y,s);oval(0,3,58,10,'#00000018');oval(0,0,54,10,'#fff','#c9b8a2',2);shape(null,'M32,-42 q30,0 26,20 q-4,16 -30,12','#fffaf0',9);shape(grad(-36,0,36,0,'#fffdf7','#f3e6d0'),'M-37,-52 L37,-52 Q35,-8 20,-3 L-20,-3 Q-35,-8 -37,-52Z');box(-36,-36,71,9,red);oval(0,-52,37,8,'#fff');oval(0,-51,31,6,'#5b3218');back();if(hot)steam(x,y-62*s,t,s)}
function roll(x,y,s=1){at(x,y,s);oval(0,2,45,24,'#d98a3d');oval(0,-4,42,21,'#f0b060');oval(-8,-11,22,8,'#f9cf8d');shape(null,'M-20,-14 q18,9 40,2','#c9762b',4);back()}
function plate(x,y,s=1){at(x,y,s);oval(0,7,112,23,'#00000014');oval(0,0,108,25,'#fffdf8','#d8cdbf',3);oval(0,-2,70,14,'#f3ebdf');back()}
function cake(x,y,s=1,t=0){at(x,y,s);oval(0,4,122,19,'#fff','#cbbba7',2);box(-94,-70,188,72,'#f7c9b7',16);box(-94,-40,188,13,'#fff3dc');shape('#fff6e6','M-94,-58 Q-94,-84 -70,-84 L70,-84 Q94,-84 94,-58 q-12,18 -24,0 q-12,24 -24,0 q-12,16 -23,0 q-12,24 -23,0 q-12,16 -24,0 q-12,24 -23,0 q-14,16 -27,0Z');for(let i=-2;i<3;i++){box(i*33-5,-122,10,40,['#5b9be8',yellow,red,'#5cb98a','#5b9be8'][i+2],4);const f=1+.13*sin(t*11+i*2);glow(i*33,-133,38,'#ffd97099');at(i*33,-124,1,.07*sin(t*7+i));shape('#ffb52e',`M0,${-24*f} q12,14 0,23 q-12,-9 0,-23`);shape('#fff3b8',`M0,${-13*f} q6,8 0,12 q-6,-4 0,-12`);back()}back()}
function bubble(x,y,r,t,draw,dir=1){at(x,y+4*sin(t*1.7));oval(dir*-r*.95,r*.98,12,12,'#fff');oval(dir*-r*.72,r*.74,19,18,'#fff');for(const [a,b,q] of [[-.55,.1,.6],[.5,.16,.62],[0,-.32,.72],[0,.3,.66],[-.3,-.2,.6],[.36,-.22,.58]])oval(a*r,b*r,q*r,q*r*.86,'#fff');draw(r);back()}
function tag(s,x,y,hot){c.font='800 40px inter, system-ui, sans-serif';const w=c.measureText(s).width+52;at(x,y);box(-w/2,-34,w,72,'#17245326',36);shape(hot?'#335ce8':'#fff',`M-14,28 L14,28 L0,52Z`);box(-w/2,-38,w,70,hot?'#335ce8':'#fff',35);text(s,0,-3,40,hot?'#fff':navy);back()}
function plaque(s,x,y,t){at(x,y,1,.012*sin(t*1.1));line(0,-92,-70,-38,'#8a6a52',3);line(0,-92,70,-38,'#8a6a52',3);oval(0,-93,6,6,'#6d5140');box(-104,-40,208,86,'#a56b44',14);box(-95,-31,190,68,'#fff6e2',9);text(s,0,5,48,navy,800,'Georgia, serif');back()}
function heart(x,y,s,f='#ee5a5f'){at(x,y,s);shape(f,'M0,34 C-60,-6 -34,-46 0,-20 C34,-46 60,-6 0,34Z');back()}
function clock(x,y,s,h,m,t){at(x,y,s);oval(0,0,54,54,'#fff','#7d5a48',9);for(let i=0;i<12;i++)line(43*sin(i*pi/6),-43*cos(i*pi/6),38*sin(i*pi/6),-38*cos(i*pi/6),'#b9a48f',4);const a=(h+m/60)*pi/6,b=m*pi/30;line(0,0,23*sin(a),-23*cos(a),navy,7);line(0,0,35*sin(b),-35*cos(b),navy,5);const k=floor(t)*pi/30+pi/30*seg(t%1,0,.12);line(0,0,37*sin(k),-37*cos(k),red,2);oval(0,0,5,5,red);back()}
function bird(x,y,s,t){at(x,y,s);const f=sin(t*7)*8;shape(null,`M-15,${-f} Q-7,-7 0,0 Q7,-7 15,${-f}`,'#5b6f94',4);back()}
function windowView(x,y,w,h,t,sky,sun){c.save();c.beginPath();c.roundRect(x,y,w,h,14);c.clip();c.fillStyle=grad(0,y,0,y+h,...sky);c.fillRect(x,y,w,h);if(sun){glow(x+w*.62,y+h*.72-6*sin(t*.12),130,'#fff0b4dd');oval(x+w*.62,y+h*.72,27,27,'#ffd876')}for(let i=0;i<2;i++){const u=x-60+((i*170+t*5)%(w+120));for(const [a,b,r] of [[-20,0,14],[2,-7,20],[22,0,13]])oval(u+a,y+36+i*30+b,r,r*.7,'#ffffffb5')}oval(x+w*.2,y+h+8,w*.55,56,'#8cc28e');oval(x+w*.85,y+h+16,w*.5,62,'#74b184');bird(x+((t*19)%(w+80))-40,y+44+8*sin(t),.6,t);c.restore();box(x,y,w,h,null,14,'#fffaf0',13);line(x+w/2,y+5,x+w/2,y+h-5,'#fffaf0',9);line(x+5,y+h*.5,x+w-5,y+h*.5,'#fffaf0',9);box(x-17,y+h+3,w+34,17,'#fffaf0',6)}
const curtain=(x,y,w,h,t,f,side)=>{const s=3*sin(t*.8+x);shape(f,`M${x},${y} L${x+w},${y} Q${x+w*(side>0?.95:.55)+s},${y+h*.5} ${x+w*(side>0?1:.62)+s},${y+h} L${x+(side>0?w*.38:0)+s},${y+h} Q${x+(side>0?w*.45:w*.05)},${y+h*.5} ${x},${y}Z`)};
const floorAt=(y,a,b)=>{c.fillStyle=grad(0,y,0,H,a,b);c.fillRect(0,y,W,H-y);box(0,y-13,W,14,'#fffaf0cc')};
const wall=(a,b)=>{c.fillStyle=grad(0,0,0,H,a,b);c.fillRect(0,0,W,H)};
const table=(y,cloth)=>{box(-20,y,W+40,H-y+20,grad(0,y,0,H,'#c98a54','#a5673a'));box(-20,y,W+40,13,'#e0a76f');if(cloth){for(let i=0;i<14;i++)box(150+i*53,y,53,H-y,i%2?'#fffaf0':'#e9736a');for(let j=0;j<3;j++)box(150,y+18+j*40,742,20,'#ffffff55')}};

// ---- places: [behind the people, in front of them]
const places={
  bedroom:[t=>{wall('#f3d9cf','#f8e8d8');for(let i=0;i<9;i++)for(let j=0;j<5;j++)oval(60+i*118+(j%2)*59,50+j*82,5,5,'#e9bfae');floorAt(468,'#d8a877','#b98558');windowView(82,62,226,232,t,['#8fa9e0','#f5c1ae','#ffe2ab'],true);curtain(52,42,84,284,t,'#7f9fd6',-1);curtain(256,42,84,284,t,'#7f9fd6',1);box(38,34,316,15,'#a56b44',7);clock(502,122,1.05,5,58,t);
      box(392,262,30,240,'#a5673a',9);box(392,292,268,190,'#c07f4e',20);box(414,330,260,130,'#fffdf7',26);box(428,322,130,66,'#ffffff',26,'#e7ddcf',3)},
    t=>{shape('#6f94d2',`M392,${520} Q420,400 560,410 Q820,392 1060,452 L1060,600 L392,600Z`);shape(null,'M404,492 Q440,430 566,436 Q820,420 1050,480','#a8c1ea',10)}],
  graz:[t=>{wall('#8fd0f5','#eaf7ff');glow(850,86,150,'#fff6c9ee');oval(850,86,34,34,'#ffe48c');for(let i=0;i<3;i++){const u=(i*380+t*9)%1240-100;for(const [a,b,r] of [[-38,0,22],[0,-12,33],[36,0,21]])oval(u+a,88+i*34+b,r,r*.72,'#ffffffdd')}
      oval(180,470,360,150,'#9bcf9d');oval(330,400,250,180,'#6fae78');for(let i=0;i<14;i++)oval(130+i*31,318+34*abs(sin(i*2.1))+abs(i-6)*7,25,27,i%2?'#5a9c6b':'#7cba7d');
      at(332,240);box(-44,-108,88,112,'#fff4dc',3,'#c9ab86',3);box(-60,-128,120,28,'#9a5a3c',4);shape('#8a4b34','M-58,-128 L58,-128 L22,-190 L-22,-190Z');box(-13,-222,26,34,'#fff4dc',3);shape('#8a4b34','M-20,-222 L20,-222 L0,-254Z');oval(0,-62,36,36,'#fffdf5','#7a4a35',5);const a=t*.05+2;line(0,-62,27*sin(a),-62-27*cos(a),navy,5);line(0,-62,15*sin(2.2),-62-15*cos(2.2),'#c99a2e',6);back();
      for(let i=0;i<9;i++){at(-10+i*70,452);box(-33,-66-(i%3)*15,66,120,['#f7d9a8','#f3b79b','#fdeec9','#c9dcb7'][i%4],2);shape('#c4623f',`M-40,${-66-(i%3)*15} L40,${-66-(i%3)*15} L0,${-104-(i%3)*15}Z`);for(const u of [-15,7])box(u,-46-(i%3)*15,11,17,'#7b93b8',2);back()}
      c.fillStyle=grad(0,468,0,H,'#86bf78','#5e9f5f');c.fillRect(0,468,W,120);bird((t*34)%1200-60,150+12*sin(t),1,t);bird((t*34)%1200-116,176+10*sin(t+1),.8,t+.4)},
    t=>{at(196,492);box(-9,-8,18,120,'#94623e');box(-122,-74,244,82,'#fffdf5',12,'#3f7f58',8);text('GRAZ',0,-32,48,'#2f6b48',850);back()}],
  bakery:[t=>{wall('#f6dcb4','#fbeccf');box(0,0,W,40,'#a75f39');for(let i=0;i<14;i++)shape(i%2?'#fff5df':'#de6b52',`M${i*80-20},36 h80 v34 q-40,38 -80,0Z`);
      for(let j=0;j<2;j++){const y=214+j*108;for(let i=0;i<6;i++){if(j)roll(92+i*66,y-16,.7);else{at(98+i*66,y-24);box(-27,-13,54,34,'#cf8440',15);box(-24,-14,48,25,'#e7a65c',13);for(const u of [-11,2,15])line(u,-9,u-7,5,'#b56d2e',3);back()}}box(48,y,416,13,'#9a5d37',4)}
      box(700,150,310,330,'#a9583e',22);box(722,172,266,308,'#bf6d4f',14);for(let i=0;i<12;i++)box(726+(i%4)*66,176+floor(i/4)*36,58,29,'#c97c5c',4);const f=.75+.25*sin(t*5.3)*sin(t*3.1);shape('#381d16','M762,420 L762,352 Q855,262 948,352 L948,420Z');glow(855,398,150,'#ff9d3cb0');for(let i=0;i<5;i++){const h=(38+18*sin(t*6+i*2))*(.8+.3*f);shape(i%2?'#ffcf4d':'#ff8a35',`M${792+i*28},418 q${-6+5*sin(t*4+i)},${-h*.6} 14,${-h} q22,${h*.5} 14,${h}Z`)}},
    t=>{box(-20,462,W+40,150,grad(0,462,0,H,'#f1d5ad','#d5a771'));box(-20,462,W+40,14,'#fff1d6');const p=max(0,sin(t*5.6));at(516,474);oval(0,8,190,17,'#ffffff90');shape('#fbe6c0',`M${-104-13*p},8 Q${-94-9*p},${-54+21*p} 0,${-58+21*p} Q${94+9*p},${-54+21*p} ${104+13*p},8Z`,'#dfb981',3);back();for(let i=0;i<5;i++)oval(150+i*37,488+(i%2)*13,3,2,'#fff');box(846,418,86,60,'#e2c092',12);box(858,398,62,28,'#fffaf0',9);text('Mehl',889,450,23,ink,800)}],
  kitchen:[t=>{wall('#dcebd9','#f4f5e4');for(let j=0;j<4;j++)for(let i=0;i<9;i++)box(i*118+4,300+j*46,111,40,'#ffffff66',6);windowView(66,58,232,206,t,['#9fd4f7','#e2f3ff'],false);box(430,78,532,16,'#a56b44',5);const mugs=[red,'#5b9be8',yellow,'#5cb98a'];for(let i=0;i<4;i++){at(480+i*66,78);box(-21,-42,42,40,mugs[i],8);shape(null,'M21,-33 q17,0 14,15 q-2,10 -15,8',mugs[i],6);back()}at(808,78);box(-34,-60,68,58,'#c9e3ee',9);box(-37,-72,74,15,'#8b5a3c',5);back();at(904,78);shape('#7bb87a','M-6,-28 q-44,-26 -28,-60 q28,12 30,48 q-4,-50 26,-60 q14,34 -16,72Z');box(-24,-32,48,31,'#d9774f',5);back()},null],
  door:[(t,shot)=>{wall('#f7e3b5','#fdf2d4');floorAt(478,'#c98f63','#a86f49');if(!shot.plain){box(82,96,132,166,'#fffdf5',8,'#a56b44',10);at(148,184);oval(0,20,40,30,'#8fc18c');oval(-13,-9,16,18,'#f2c39c');oval(17,-3,13,15,'#e9b088');back()}box(556,40,448,470,'#fffaf0',10);c.save();c.beginPath();c.rect(580,62,400,430);c.clip();box(580,62,400,430,grad(0,60,0,480,'#9fdcfb','#eaf8ff'));oval(700,480,190,84,'#8ecb8a');oval(930,486,170,96,'#74b97b');shape('#e3cba0','M700,500 L850,500 L806,414 L768,414Z');for(let i=0;i<7;i++){at(596+i*62,470,1,.05*sin(t*1.5+i));line(0,0,0,-28,'#5e9b5d',4);oval(0,-34,10,10,['#f06b6b','#ffd04f','#fff'][i%3]);oval(0,-34,4,4,'#e8932f');back()}bird(600+(t*24)%360,130+9*sin(t*1.2),.9,t);c.restore();shape('#b8644a','M556,58 L494,30 L494,540 L556,510Z');oval(508,296,8,10,yellow)},null],
  cafe:[t=>{wall('#5b8a8a','#87b3a7');box(0,310,W,200,'#4b7676');for(let i=0;i<12;i++)line(i*92,310,i*92,500,'#416a6a',4);at(520,128);box(-176,-94,352,190,'#33443f',12,'#a56b44',11);text('Café',0,-52,44,'#fff6de',700,'Georgia, serif');text('Kaffee',-42,6,30,'#fff6de',650);text('Tee',-66,50,30,'#fff6de',650);cup(108,42,.55,t);back();for(const x of [120,920]){line(x,0,x,78+3*sin(t),'#33443f',4);shape('#ffd98a',`M${x-46},122 Q${x-40},76 ${x},76 Q${x+40},76 ${x+46},122Z`);glow(x,146,130,'#ffe9a880')}},null],
  counter:[null,null],
  calendar:[t=>{wall('#d6e4f7','#f0f5fd');floorAt(490,'#cda07a','#ab7850');box(306,48,420,318,'#17245314',16);box(298,40,420,318,'#fff',16);box(298,40,420,74,red,16);box(298,90,420,24,red);text('Mai',508,78,40,'#fff')},null],
  party:[t=>{wall('#fbdcae','#fff1d2');floorAt(486,'#c98f63','#a86f49');windowView(66,92,206,196,t,['#9fd4f7','#e2f3ff'],false);for(let j=0;j<2;j++)for(let i=0;i<12;i++){const a=i/12,x=j*540-30+a*560,y=18+74*sin(pi*a),b=(i+1)/12,x2=j*540-30+b*560,y2=18+74*sin(pi*b);line(x,y,x2,y2,'#a56b44',3);at((x+x2)/2,(y+y2)/2,1,Math.atan2(y2-y,x2-x)+.07*sin(t*1.8+i));shape(['#e5533d','#ffbf32','#5b9be8','#5cb98a'][i%4],'M-17,0 L17,0 L0,34Z');back()}for(const [x,y,f,q] of [[404,176,'#5b9be8',0],[470,142,'#e5533d',1],[964,170,'#5cb98a',2]]){const u=7*sin(t*1.3+q);line(x+u,y+46,x,y+150,'#94735b',2);oval(x+u,y,36,44,f);oval(x+u-12,y-15,8,12,'#ffffff80')}},null],
};
const confetti=t=>{for(let i=0;i<70;i++){const u=(i*.137+t*.16)%1,x=(i*173)%W+26*sin(t*2+i);at(x,u*(H+50)-30,1,t*3+i);box(-7,-4,14,8,['#e5533d','#ffbf32','#5b9be8','#5cb98a','#fff'][i%5],2);back()}};

// A performance runs once with its sentence, then the person keeps breathing and blinking.
function frameOf(name,t,playing){
  const [,n,loop,FPS]=SHEETS[name];
  if(loop===2)return floor(t*FPS)%n;
  if(loop){const p=2*(n-1),k=floor(t*FPS)%p;return k<n?k:p-k}
  const rest=n-4;
  if(playing!=null&&playing*FPS<rest)return floor(playing*FPS);
  const b=(t%3.4)*FPS;return b<3?rest+1+floor(b):rest;
}
function person(p,t,playing,ready){
  const [name,x,h,opt={}]=p,im=image(name,ready),[w,,,,FH]=SHEETS[name];if(!im)return;
  const k=frameOf(name,t+(opt.off||0),playing==null?null:playing-(opt.wait||0)<0?null:playing-(opt.wait||0)),s=h/FH,breath=1+.0055*sin(t*1.9+x);
  c.save();c.translate(x,(opt.y||H)+4);c.scale((opt.flip?-1:1)*s,s*breath);c.drawImage(im,(k%6)*w+2,floor(k/6)*FH+3,w-4,FH-4,-w/2+2,-FH+3,w-4,FH-4);c.restore();
}
function draw(ctx,shot,t,playing,ready,{quiet=false,loop=false}={}){
  c=ctx;c.save();c.setTransform(ctx.canvas.width/W,0,0,ctx.canvas.height/H,0,0);c.clearRect(0,0,W,H);
  if(typeof shot==='string'){scene(compile(shot),t,playing,ready,quiet,loop);c.restore();return}
  const [behind,front]=places[shot.place];behind&&behind(t,shot);
  shot.back?.(kit,t,playing);
  for(const p of shot.cast)person(p,t,playing,ready);
  front&&front(t);shot.front?.(kit,t,playing);
  if(shot.tag&&!shot.quiet&&!quiet)tag(shot.tag[0],shot.tag[1],shot.tag[2]+3*sin(t*2),true);
  c.restore();
}
const kit={grad:(...a)=>grad(...a),c:()=>c,plaque,cup,roll,plate,cake,bubble,tag,heart,clock,steam,confetti,table,seg,sm,cl,box:(...a)=>box(...a),oval:(...a)=>oval(...a),line:(...a)=>line(...a),text:(...a)=>text(...a),shape:(...a)=>shape(...a),glow:(...a)=>glow(...a),at,back,sin,cos,pi,floor};
const PROPS=LivProps(kit);

// ---- more places, drawn here
const lamps=(t,y,xs)=>{for(const x of xs){line(x,0,x,y,'#39435c',4);shape('#39435c',`M${x-34},${y+24} L${x+34},${y+24} L${x+14},${y} L${x-14},${y}Z`);glow(x,y+40,110,'#ffe9a866');oval(x,y+25,16,7,'#fff3c4')}};
const sky=(a='#8fd0f5',b='#eaf7ff',t=0)=>{wall(a,b);for(let i=0;i<3;i++){const u=(i*380+t*9)%1240-100;for(const [p,q,r] of [[-38,0,22],[0,-12,33],[36,0,21]])oval(u+p,80+i*34+q,r,r*.72,'#ffffffdd')}};
const hills=(y=470,f='#86bf78')=>{oval(200,y,380,130,'#a6d3a0');oval(820,y,430,150,'#93c78f');c.fillStyle=grad(0,y,0,H,f,'#5e9f5f');c.fillRect(0,y,W,H-y)};
const shelf=(x,y,w,n,draw)=>{box(x,y,w,13,'#a0673f',4);for(let i=0;i<n;i++){at(x+w*(i+.5)/n,y);draw(i);back()}};
Object.assign(places,{
  tisch:[t=>{wall('#dbe8f6','#f3f7fc');for(let i=0;i<7;i++)oval(80+i*150,120+(i%2)*110,46,46,'#ffffff66');box(-20,430,W+40,175,grad(0,430,0,H,'#d29a63','#b07543'));box(-20,430,W+40,12,'#e6b480')}],
  tischgelb:[t=>{wall('#ffe9b8','#fff6df');for(let i=0;i<9;i++)box(i*124,0,62,430,'#ffffff44');box(-20,430,W+40,175,grad(0,430,0,H,'#c98a54','#a5673a'));box(-20,430,W+40,12,'#e0a76f')}],
  tischrosa:[t=>{wall('#fbdcd6','#fff0ec');for(let i=0;i<8;i++)for(let j=0;j<3;j++)oval(70+i*130+(j%2)*65,70+j*120,7,7,'#f2b9ae');box(-20,430,W+40,175,grad(0,430,0,H,'#fffaf3','#ecdccb'));box(-20,430,W+40,12,'#fff')}],
  tischgruen:[t=>{wall('#cfe8d6','#eef7ee');for(let j=0;j<4;j++)for(let i=0;i<9;i++)box(i*118+4,230+j*46,111,40,'#ffffff55',6);box(-20,430,W+40,175,grad(0,430,0,H,'#d9b184','#b98a58'));box(-20,430,W+40,12,'#ecca9f')}],
  gleis:[t=>{sky('#9bd3f3','#eef8ff',t);oval(200,360,400,110,'#a6d3a0');oval(860,360,420,130,'#93c78f');box(0,352,W,96,'#b9ad9b');for(let i=0;i<22;i++)box(i*50-6,372,26,56,'#8d7a66',3);line(0,382,W,382,'#7a8799',7);line(0,416,W,416,'#7a8799',7);box(0,440,W,160,grad(0,440,0,H,'#e5e0d6','#c9c2b4'));box(0,440,W,10,'#fff');for(let i=0;i<14;i++)box(i*80+8,462,58,9,'#ffd23e',2);for(const x of [90,950]){box(x-9,120,18,340,'#5d6f8c');box(x-15,440,30,22,'#5d6f8c',4)}shape('#3f7f8f','M-10,96 L1050,96 L1050,132 L-10,132Z');shape('#57a0ae','M-10,96 L520,42 L1050,96Z')}],
  brotladen:[t=>{places.bakery[0](t);box(-20,452,W+40,160,grad(0,452,0,H,'#f1d5ad','#d5a771'));box(-20,452,W+40,14,'#fff1d6')}],
  stop:[t=>{sky('#a9d8f2','#eff8fe',t);for(let i=0;i<7;i++){const h=[190,240,170,260,200,230,180][i];box(i*156-20,420-h,150,h,['#f7d9a8','#e9b9a4','#fdeec9','#c9dcb7','#f3c98f','#d6e0f0','#f3b79b'][i],3);for(let a=0;a<3;a++)for(let b=0;b<floor(h/70);b++)box(i*156+a*44,438-h+b*62,24,32,'#8fb0cf',3)}box(0,418,W,62,'#dcd6cb');box(0,476,W,130,grad(0,476,0,H,'#76839b','#5a6780'));for(let i=0;i<7;i++)box(i*170+20,530,90,9,'#ffffffb0',3)}],
  buehne:[t=>{wall('#4b2a4f','#7b3b5e');shape('#8d4470','M140,60 L900,60 L900,440 L140,440Z');for(let i=0;i<9;i++)box(150+i*84,60,42,380,'#0000000f');glow(520,240,330,'#ffe9a84a');box(0,440,W,150,grad(0,440,0,H,'#c98f58','#8f5c36'));for(let i=0;i<13;i++)line(520+(i-6)*84,440,520+(i-6)*150,H,'#7a4c2c55',3);for(const d of [0,1]){for(let i=0;i<4;i++){const x=d?W-i*44:i*44;shape(i%2?'#c93b3b':'#a92e35',`M${d?x+2:x-2},0 L${d?x-46:x+46},0 Q${(d?x-34:x+34)+3*sin(t+i)},250 ${d?x-44:x+44},470 L${d?x+2:x-2},470Z`)}}for(let i=0;i<8;i++)shape(i%2?'#c93b3b':'#a92e35',`M${i*130},0 L${i*130+130},0 Q${i*130+65},112 ${i*130},56Z`);box(0,0,W,20,'#ffbf32')}],
  chor:[t=>{wall('#dfe3f6','#f4f5fd');floorAt(462,'#cfa57e','#b0835a');box(60,60,250,150,'#2f4a45',10,'#a56b44',9);for(let i=0;i<5;i++)line(84,104+i*16,286,104+i*16,'#ffffff88',2);for(const [x,y] of [[120,144],[166,128],[214,136],[256,112]]){oval(x,y,8,6,'#fff');line(x+7,y,x+7,y-28,'#fff',3)}windowView(740,56,220,190,t,['#9fd4f7','#e2f3ff'],false);for(let i=0;i<3;i++)box(330-i*36,420+i*28,380+i*72,30,['#b98558','#a87449','#96653d'][i],3)}],
  kino:[t=>{wall('#3a2b52','#5a3f74');box(0,452,W,150,grad(0,452,0,H,'#a93a46','#7b2733'));for(let i=0;i<9;i++)shape('#ffffff12',`M${i*130},452 l65,0 l-40,140 l-65,0Z`);box(250,34,540,96,'#241a38',12,'#ffbf32',6);text('KINO',520,84,62,'#ffd66b',850,'Georgia, serif');for(let i=0;i<22;i++){oval(268+i*24,44,5,5,floor(t*3+i)%3?'#ffd66b':'#fff');oval(268+i*24,121,5,5,floor(t*3+i+1)%3?'#ffd66b':'#fff')}for(const [x,f] of [[90,'#4f86e0'],[860,'#57ad7f']]){box(x-56,176,112,160,'#ffd66b',5);box(x-48,184,96,144,f,3);oval(x,240,28,28,'#ffffffcc');box(x-30,284,60,10,'#fff')}}],
  kinozu:[t=>{places.kino[0](t);c.fillStyle='#120d2099';c.fillRect(0,0,W,H)}],
  museum:[t=>{wall('#27335c','#4a5a8c');box(0,452,W,150,grad(0,452,0,H,'#7f86a8','#5b6286'));for(let i=0;i<8;i++)shape('#ffffff0e',`M${i*150},452 l75,0 l-50,140 l-75,0Z`);for(const x of [60,980]){box(x-34,40,68,414,'#8c96bd');box(x-46,30,92,24,'#a4aed2',4);box(x-46,440,92,20,'#a4aed2',4);for(const u of [-18,0,18])line(x+u,60,x+u,436,'#737da6',4)}c.save();c.beginPath();c.roundRect(436,40,168,180,84);c.clip();wall('#16204a','#33457c');for(let i=0;i<16;i++)oval(446+(i*37)%150,52+(i*53)%150,2,2,'#fff');back();at(560,140,.6);PROPS.mond(t);back();box(180,430,680,26,'#a4aed2',5);at(500,432,2.5);PROPS.skelett(t);back()}],
  camp:[t=>{sky('#94d0ee','#f2f9ea',t);for(let i=0;i<12;i++){const x=i*96-10,h=130+(i%3)*34;shape(i%2?'#5b9a72':'#6faa80',`M${x-60},400 L${x},${400-h} L${x+60},400Z`)}c.fillStyle=grad(0,392,0,H,'#9ccf86','#6fae68');c.fillRect(0,392,W,H);at(170,452,1.7);shape('#4f86e0','M-80,0 L0,-92 L80,0Z');shape('#3a68b8','M0,-92 L80,0 L30,0Z');shape('#25406f','M-24,0 L0,-50 L24,0Z');back();line(440,190,1000,176,'#8a6a52',4);for(const x of [440,1000]){box(x-6,176,12,270,'#8a5a3c',3)}}],
  attic:[t=>{wall('#a87a55','#c79a6f');for(let i=0;i<12;i++)line(0,i*42,W,i*42,'#8f6442',3);shape('#7d5538','M0,0 L520,-60 L1040,0 L1040,60 L520,-6 L0,66Z');shape('#8f6442','M0,0 L150,0 L0,330Z M1040,0 L890,0 L1040,330Z');box(440,60,160,140,'#fff3cf',8,'#7d5538',12);line(520,64,520,196,'#7d5538',8);line(444,130,596,130,'#7d5538',8);shape('#fff3cf33','M440,200 L600,200 L800,585 L320,585Z');box(0,456,W,140,grad(0,456,0,H,'#a06d44','#7e5232'));for(let i=0;i<8;i++)line(i*150,456,i*150-50,H,'#6d472b',3);for(let i=0;i<9;i++)oval(400+((i*47+t*8)%260),250+((i*71+t*5)%230),2.4,2.4,'#ffffffaa')}],
  pool:[t=>{sky('#8fd6f6','#eefaff',t);box(0,300,W,60,'#cfe7c4');for(let i=0;i<9;i++)oval(i*130+20,300,70,40,i%2?'#7cba7d':'#6fae78');box(0,346,W,30,'#fffaf0');box(0,372,W,150,grad(0,372,0,522,'#4fc0e6','#2f9fd0'));for(let i=0;i<20;i++){const x=(i*97+t*14)%1120-40;shape(null,`M${x},${392+(i*31)%116} q14,-7 28,0 t28,0`,'#ffffff80',4)}for(let j=0;j<2;j++)for(let i=0;i<27;i++)oval(i*40,420+j*50+2*sin(t*2+i),6,5,i%2?'#e5533d':'#fff');box(0,518,W,80,'#f1e4cf');for(let i=0;i<14;i++)line(i*80,518,i*80-16,H,'#d9c6a6',3)}],
  spinde:[t=>{wall('#cfe6ee','#eef7fa');floorAt(470,'#b9cfd8','#93aebb');for(let i=0;i<9;i++){const x=i*118+48;box(x-54,110,108,362,'#5f97b8',4);box(x-49,116,98,350,'#76afd0',4);for(let j=0;j<4;j++)line(x-24,146+j*12,x+24,146+j*12,'#5f97b8',5);text(String(i+1),x,226,30,'#fff',800);oval(x+30,300,7,7,'#ffd66b')}}],
  buecherei:[t=>{wall('#ead7ba','#f7ead3');floorAt(478,'#b98558','#986740');for(let b=0;b<3;b++){const x=b*352+4;box(x,40,336,440,'#8f5c36',6);for(let j=0;j<4;j++){box(x+12,52+j*106,312,92,'#6d4427');let u=x+16,i=b*7+j*5;while(u<x+306){const w=14+(i*7)%13,h=58+(i*11)%28;box(u,144+j*106-h,w,h,['#e5533d','#4f86e0','#ffbf32','#57ad7f','#9b6fd0','#f3c98f','#3fa7a5'][i%7],2);u+=w+2;i++}}}}],
  markt:[t=>{sky('#8fc8f0','#fff1dc',t);hills(452,'#a8cf8f');at(800,440,2.6);for(let i=0;i<8;i++){const a=t*.12+i*pi/4;line(0,-86,64*sin(a),-86-64*cos(a),'#7a8799',2);box(64*sin(a)-7,-86-64*cos(a),14,11,['#e5533d','#ffbf32','#4f86e0','#57ad7f'][i%4],3)}oval(0,-86,64,64,null,'#5d6f8c',3);line(0,-86,-30,0,'#5d6f8c',4);line(0,-86,30,0,'#5d6f8c',4);back();for(let i=0;i<2;i++){const x=60+i*250;box(x,280,190,180,'#fff3dc',3);for(let j=0;j<6;j++)shape(j%2?'#fff':['#e5533d','#4f86e0'][i],`M${x-14+j*36},232 h36 v52 q-18,20 -36,0Z`);box(x,380,190,80,'#c98f58')}for(let i=0;i<24;i++){at(i*46,30+34*sin(pi*((i%8)/8)),1,.1*sin(t*2+i));shape(['#e5533d','#ffbf32','#4f86e0','#57ad7f'][i%4],'M-14,0 L14,0 L0,30Z');back()}}],
  garderobe:[t=>{wall('#f1dcc9','#fbf0e4');floorAt(480,'#a86f49','#8a5637');box(40,60,960,20,'#8a5535',6);for(let i=0;i<9;i++){at(96+i*106,84,1.7);line(0,0,0,12,'#8a97ad',4);back();at(96+i*106,236,1.3);PROPS[i%3===1?'jacke':'mantel'](t,['braun','blau','gruen','rot','grau','gelb','tuerkis','lila','orange'][i]);back()}},t=>{box(-20,470,W+40,140,grad(0,470,0,H,'#c98a54','#9a5d37'));box(-20,470,W+40,14,'#e6b480')}],
  fundbuero:[t=>{wall('#d3e2e6','#eef5f5');floorAt(486,'#b7a58e','#95836d');for(let j=0;j<3;j++){box(40,150+j*112,960,13,'#8a6a52',4)}for(const x of [40,350,680,990])box(x-7,60,14,420,'#8a6a52',3);box(330,18,380,62,'#335ce8',10);text('Fundbüro',520,50,38,'#fff',800);const it=['tasche','hut','buch','schuhe1','rucksack','muetze','ballon','buch','jacke','helm','tasche','buch'];for(let i=0;i<12;i++){const n=it[i];if(!PROPS[n])continue;at(118+(i%4)*240+(i%3)*18,150+floor(i/4)*112,.78);PROPS[n](t,['lila','braun','blau','rot','gruen','tuerkis','gelb','orange'][(i*3)%8]);back()}},t=>{box(-20,476,W+40,140,grad(0,476,0,H,'#6f8fb0','#4f6d8d'));box(-20,476,W+40,14,'#9cb7d2')}],
  post:[t=>{wall('#ffe08a','#fff1c4');floorAt(478,'#c9b28f','#a88f6c');box(60,60,330,250,'#fff7dc',8);for(let j=0;j<4;j++)for(let i=0;i<5;i++){box(70+i*64,70+j*60,56,52,'#e3c987',4);if((i+j)%2)box(78+i*64,100+j*60,38,20,'#fff',2)}box(600,60,330,84,'#e0a51c',12);text('Post',765,104,50,'#fff',800,'Georgia, serif')}],
  strasse:[t=>places.stop[0](t)],
  abend:[t=>{wall('#27335c','#f0a57c');glow(820,330,220,'#ffd8a066');for(let i=0;i<18;i++)oval((i*67)%W,20+(i*41)%150,2,2,'#fff');hills(452,'#5e8a72')}],
  zimmernacht:[t=>{places.bedroom[0](t);places.bedroom[1](t);c.fillStyle='#1b2756a8';c.fillRect(0,0,W,H);at(196,230,1.3);PROPS.mond(t);back()}],
});
const over={regen(t){c.fillStyle='#41557a33';c.fillRect(0,0,W,H);for(let i=0;i<70;i++){const x=(i*157+t*60)%1100-30,y=((i*83+t*620)%660)-40;line(x,y,x-6,y+24,'#ffffff9c',3)}},
nacht(){c.fillStyle='#1b275670';c.fillRect(0,0,W,H)},
schnee(t){for(let i=0;i<50;i++)oval((i*97+20*sin(t+i))%W,((i*61+t*46)%640)-20,4,4,'#fff')}};

// ---- a picture in one line: place+weather | who:what@x,height ; thing(text)@x,y,height | !tag@who
// ..x2 moves there while the sentence is spoken; ~name is a small motion; < and > say which way someone looks.
const compiled=new Map(), PEOPLE=new Set('anton lena huber berger adler mia max opa liv'.split(' '));
const RIGHTWARD=/-(there)$/;
function compile(str){
  if(compiled.has(str))return compiled.get(str);
  const [where,list='',extra='']=str.split('|').map(x=>x.trim()),[place,...weather]=where.split('+');
  if(!places[place]&&!PLACED.has(place))throw Error('place? '+place);
  const items=list.split(';').map(x=>x.trim()).filter(Boolean).map(raw=>{
    const m=/^([\wäöü]+)(?::(\w+))?(?:\(([^)]*)\))?@([a-z]*)([+-]?\d+)?(?:,(-?\d+))?(?:,(-?\d+))?(?:\.\.(-?\d+)(?:,(-?\d+))?)?((?:~[a-z]*[\d.]*)*)([<>])?$/.exec(raw);
    if(!m)throw Error('item? '+raw);
    const [,name,act,arg,near,x,a,b,x2,y2,motions,look]=m,o={name,act,arg:arg?.split(','),near,x:+x||0,x2:x2==null?null:+x2,look,raw};
    for(const q of motions.split('~').filter(Boolean)){const z=/^([a-z]*)([\d.]*)$/.exec(q);if(z[1]){o.motion=z[1];if(z[2])o.wait=+z[2]}else o.delay=+z[2]}
    if(PEOPLE.has(name)){o.kind='person';o.sheet=name+'-'+act;if(!SHEETS[o.sheet]){o.sheet={'max-wave':'ben-wave','lena-clap2':'lena-clap'}[o.sheet]}if(!SHEETS[o.sheet])throw Error('performance? '+raw);
      const full=/-(walk|run|stand|ride|dance|joy|push)$/.test(o.sheet)&&!/^(anton|lena|huber|berger|opa|liv)-joy$/.test(o.sheet),kid=/mia|max|liv/.test(name);
      o.full=full;o.h=+a||(full?kid?390:440:kid?430:500);o.y=b?+b:full?570:H}
    else if(ANIMALS[name+':'+act]){o.kind='animal';o.y=a?+a:560;o.h=b?+b:150;o.y2=y2==null?o.y:+y2}
    else{o.kind=PROPS[name]?'prop':PAINTED.has(name)?'paint':null;if(!o.kind)throw Error('thing? '+raw);o.y=a==null?560:+a;o.h=b?+b:130;o.y2=y2==null?o.y:+y2}
    return o;
  });
  const t=/^!([^@]+)(?:@(\w+)(?:,(-?\d+))?)?$/.exec(extra);if(extra&&!t)throw Error('tag? '+extra);
  const shot={place,weather,items,tag:t&&{text:t[1],who:t[2],y:t[3]&&+t[3]}};compiled.set(str,shot);return shot;
}
function route(o,playing){ // where someone who walks is right now
  if(o.x2==null)return {x:o.x,p:null};
  const go=/-(run|ride)$/.test(o.sheet||'')||o.act==='run',v=o.kind==='animal'?(o.h*2.6):(SPEED[o.name]||[.78,2.1])[go?1:0]*(o.act==='ride'?.5:1)*o.h*.93;
  const T=abs(o.x2-o.x)/v,p=playing==null?-1:playing-(o.delay||0);
  return {x:o.x+(o.x2-o.x)*cl(p/T),p:p<0?-1:p>T?1:0,T};
}
function scene(s,t,playing,ready,quiet,loop){
  // in a picture that waits for an answer, walkers walk in again and again and moved things have arrived
  const settled=loop?9:playing, on=o=>route(o,loop&&o.x2!=null&&t!==playing?t%(route(o,0).T+2.4):playing);
  if(PLACED.has(s.place)){const im=image(s.place,ready,'orte/');if(im)c.drawImage(im,0,0,W,H);else wall('#e9eef8','#e9eef8')}else places[s.place][0](t,s);
  const spots={};
  for(const o of s.items)if(o.kind==='person'||o.kind==='animal')spots[o.name]={o,...on(o)};
  for(const o of s.items){
    if(o.kind==='person'){
      const {x,p}=spots[o.name].o===o?spots[o.name]:on(o);let sheet=o.sheet;
      if(p!=null&&p!==0&&/-(walk|run)$/.test(sheet)&&SHEETS[o.name+'-stand'])sheet=o.name+'-stand';
      const right=o.look?o.look==='>':o.x2!=null&&p!==1?o.x2>o.x:x<W/2,flip=RIGHTWARD.test(sheet)?!right:right;
      person([sheet,x,o.h,{flip,y:o.y,wait:o.delay,off:o.x*.013}],t,playing,ready);
    }else if(o.kind==='animal'){
      const {x,p}=spots[o.name],key=o.name+':'+(p!=null&&p!==0&&o.act==='run'?'idle':o.act),[file,n,w,h,fps,fx,fy]=ANIMALS[key],im=image(file,ready,'../../assets/scene/tiere/');if(!im)continue;
      const right=o.look?o.look==='>':o.x2!=null?o.x2>o.x:x<W/2,s=o.h/h,u=o.y2!==o.y?cl((x-o.x)/(o.x2-o.x)):0,z=cl((u-.45)/.55),y=o.y+(o.y2-o.y)*z-(o.y2!==o.y?90*Math.sin(Math.PI*z):0);c.save();c.translate(x,y);if(z===0||z===1)oval(0,0,w*s*.32,7,'#17245322');c.scale(right?s:-s,s);c.drawImage(im,(floor(t*fps)%n)*w,0,w,h,-fx,-fy,w,h);c.restore();
    }else thing(o,spots,t,settled,ready);
  }
  if(!PLACED.has(s.place))places[s.place][1]?.(t,s);
  for(const w of s.weather)over[w]?.(t);
  if(s.tag&&!quiet){const o=spots[s.tag.who]||Object.values(spots)[0];if(o)tag(s.tag.text,o.x,max(44,s.tag.y||(o.o.y||H)-o.o.h-14)+3*sin(t*2),true)}
}
function thing(o,spots,t,playing,ready){
  const q=playing==null?-1:playing-(o.wait??.5),u=o.x2==null&&o.y2===o.y?0:seg(playing==null?-1:playing-(o.delay||0),.3,1.9);
  let x=o.x+(o.x2==null?0:(o.x2-o.x)*u),y=o.y+(o.y2-o.y)*u,r=0,k=1,alpha=1;const s=o.h/100;
  if(o.near&&spots[o.near]){const z=spots[o.near];x+=z.x}
  switch(o.motion){
    case 'sway':r=.05*sin(t*1.6+o.x);break;case 'hang':r=.07*sin(t*1.8+o.x);break;
    case 'bob':y+=5*sin(t*2+o.x);break;case 'hop':y-=22*abs(sin(t*4));break;
    case 'shake':r=.05*sin(t*32)*(sin(t*3)>0?1:0);break;case 'spin':r=t*3;break;
    case 'pulse':k=1+.05*sin(t*4);break;case 'fall':{const z=cl(q/.55);y-=(1-z*z)*(o.y+60);alpha=q<0?0:1;break}
    case 'gone':alpha=1-seg(q,.2,.9);break;case 'rise':y-=60*cl(q)*1.2;alpha=1-cl(q-1);break;case 'out':alpha=1-seg(q,.2,.9);break;
    case 'appear':alpha=seg(q,0,.45);k=.8+.2*seg(q,0,.45);break;case 'grow':k=.25+.75*seg(q,0,1.4);break;
    case 'tilt':r=-.18;break;case 'lean':r=.18;break;
  }
  if(alpha<=0)return;
  c.save();c.globalAlpha=alpha;c.translate(x,y);c.scale((o.look==='<'?-1:1)*k,k);
  if(o.motion==='hang'){c.translate(0,-o.h);c.rotate(r);c.translate(0,o.h)}else if(o.motion==='spin'){c.translate(0,-o.h/2);c.rotate(r);c.translate(0,o.h/2)}else c.rotate(r);
  if(o.kind==='paint'){const im=image('thing-'+o.name,ready,'../../assets/scene/tiere/');if(im){const w=o.h*im.naturalWidth/im.naturalHeight;c.drawImage(im,-w/2,-o.h,w,o.h)}}
  else{c.scale(s,s);PROPS[o.name](t+o.x*.01,...(o.arg||[]))}
  c.restore();
}
// a thought: a cloud with one or more things in it
const WIDE={zug:.34,bus:.5,taxi:.5,auto:.55,motorrad:.65,klavier:.55,bett:.5,tisch:.6,schule:.6,berg:.55,tunnel:.55,zaun:.5,skelett:.55,stadt:.7,flugzeug:.65,ziel:.55,start:.55,leute:.7,herd:.65,landkarte:.7,postkarte:.75,ticket:.75,pizza:.8,fenster:.8};
const small1=(n,t,ready,...a)=>{if(PROPS[n]){const z=WIDE[n]||1;c.save();c.translate(0,-(1-z)*40);c.scale(z,z);PROPS[n](t,...a);c.restore()}else if(PAINTED.has(n)){const im=image('thing-'+n,ready,'../../assets/scene/tiere/');if(im){const w=100*im.naturalWidth/im.naturalHeight,z=w>130?130/w:1;c.drawImage(im,-w*z/2,-100*z,w*z,100*z)}}};
PROPS.gemalt=n=>{if(PAINTED.has(n))small1(n,0,null)};
PROPS.denkt=(t,...names)=>{for(const [x,y,a,b] of [[-44,-52,40,32],[44,-56,40,32],[0,-76,48,34],[0,-36,50,32],[-26,-34,34,24],[30,-34,34,26]])oval(x,y,a,b,'#fff');oval(-6,2,9,8,'#fff');oval(-16,18,6,5,'#fff');const n=names.length;names.forEach((q,i)=>{const [m,...a]=q.split(' ');at((i-(n-1)/2)*56,-24,n>1?.5:.62);small1(m,t,null,...a);back()})};
PROPS.sagt=(t,s)=>{c.font='800 34px inter, system-ui, sans-serif';const w=max(90,c.measureText(s).width+44);box(-w/2,-92,w,66,'#fff',24);shape('#fff','M-14,-30 L14,-30 L-10,-4Z');text(s,0,-58,34,navy)};
PROPS.stapel=(t,n,m,...a)=>{for(let i=0;i<+n;i++){at((i-(n-1)/2)*96,0);small1(m,t,null,...a);back()}};
// what a picture shows, in plain words (for a tutor that cannot see it)
const words=shot=>typeof shot==='string'?(z=>[z.place,...z.weather,...z.items.map(o=>o.raw.replace(/@.*/,'').replace(':',' '))])(compile(shot)):[shot.place,...shot.cast.map(p=>p[0].replace('-',' '))];
// Everything a picture needs has arrived. It is drawn once where nobody sees it, which also fetches what is missing.
let scratch=null;
const unseen=shot=>draw((scratch??=Object.assign(document.createElement('canvas'),{width:26,height:15})).getContext('2d'),shot,1.35,1.35);
const ready=(shot,tries=3)=>{
  const mine=asked=[];
  try{unseen(shot)}finally{asked=null}
  // null: everything is here. Otherwise a promise that says whether it came.
  return mine.length?tries?Promise.all(mine.map(a=>a.decode().catch(()=>{}))).then(()=>ready(shot,tries-1)??true):Promise.resolve(false):null;
};
// The files of a picture, without opening any of them.
const files=shot=>{const mine=listed=new Set();try{unseen(shot)}finally{listed=null}return [...mine]};
return {draw,ready,files,compile,words,SHEETS,places:()=>[...Object.keys(places),...PLACED],props:()=>[...Object.keys(PROPS),...PAINTED],sheetsOf:shot=>typeof shot==='string'?compile(shot).items.filter(o=>o.kind==='person').map(o=>o.sheet):shot.cast.map(p=>p[0]),preload:names=>names.forEach(n=>image(n)),W,H};
})();
