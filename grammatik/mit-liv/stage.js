// Village fair. All character frames are renders of Deutschklinik's original VRM skeletons.
const Stage=(()=>{
const pi=Math.PI,sin=Math.sin,cos=Math.cos,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(x,b)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mix=(a,b,t)=>a+(b-a)*t;
let c,cv,time=0,scene,stamp=0,last=0,active=true,reply=null;
const W=1040,H=585,navy='#172453',blue='#335ce8',cream='#fffaf0',red='#ef483e',yellow='#ffbf32';
const castNames={mia:'Mia',lena:'Lena',opa:'Opa',berger:'Herr Berger',berg:'Frau Berg',c02:'ihr Bruder',c04:'Ben'};
const images=new Map();
function image(key){
 if(!SPRITES[key])return null;
 let a=images.get(key);if(!a){a=new Image();a.src=SPRITES[key];images.set(key,a)}
 if(images.size>9)images.delete(images.keys().next().value);
 return a.complete&&a.naturalWidth?a:null
}
function at(x,y,s=1,r=0){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s)}
function back(){c.restore()}
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function box(x,y,w,h,f,r=0,stroke=null,d=2){
 c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=d;c.stroke()}
}
function oval(x,y,a,b,f,stroke,d=2){c.beginPath();c.ellipse(x,y,a,b,0,0,pi*2);if(f){c.fillStyle=f;c.fill()}if(stroke){c.lineWidth=d;c.strokeStyle=stroke;c.stroke()}}
function path(f,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=f;c.fill()}
function line(x,y,u,v,f,d=3){c.beginPath();c.lineCap='round';c.moveTo(x,y);c.lineTo(u,v);c.strokeStyle=f;c.lineWidth=d;c.stroke()}
function text(s,x,y,size=32,f=navy,weight=800,max=900,font='inter'){
 c.textAlign='center';c.textBaseline='middle';c.fillStyle=f;c.font=weight+' '+size+'px '+font;c.fillText(s,x,y,max)
}
function star(x,y,r,color=yellow){
 at(x,y,r,.15);c.fillStyle=color;c.beginPath();c.moveTo(0,-1.35);for(let i=0;i<4;i++){c.quadraticCurveTo(0,0,1.09,0);c.rotate(pi/2)}c.fill();back()
}
function label(s,x,y,fill='#fff',fg=navy,size=30,max=650,tail=false){
 c.font='780 '+size+'px inter';let w=Math.min(max,c.measureText(s).width+size*1.15),h=size*1.65;
 box(x-w/2,y-h/2+5,w,h,'#32233a25',h/2);box(x-w/2,y-h/2,w,h,fill,h/2);
 if(tail)path(fill,x-13,y+h*.46,x+13,y+h*.46,x,y+h*.46+17);
 text(s,x,y+1,size,fg,780,w-size*.73);return w
}
function shadow(x,y,w,h=14){let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#4b21305e');g.addColorStop(.63,'#5b293340');g.addColorStop(1,'#4b343000');at(x,y);c.scale(w,h);c.fillStyle=g;c.fillRect(-1,-1,2,2);back()}
function cloud(x,y,s){at(x,y,s);for(let [a,b,r] of [[-39,0,20],[16,-10,30],[42,1,18],[-10,-9,28]])oval(a,b,r,r*.8,'#fffdf4');box(-65,-2,130,14,'#fffdf4',9);back()}
function sky(t){
 box(0,0,W,H,grad(0,0,0,460,'#80d2fa','#beecff','#fff5cf'));
 for(let i=0;i<4;i++)cloud((45+i*313+6*t)%1300-80,60+(i%3)*32,.86+i*.16);
 for(let [x,y,r] of [[130,166,250],[360,202,273],[713,130,311],[954,174,197]]){path('#89bec7',x-r,380,x,y,x+r,380);path('#eefaff',x-63,y+55,x,y,x+69,y+52,x+25,y+41,x+8,y+59,x-18,y+37)}
 for(let x=15;x<1200;x+=215)oval(x,384,230,113+19*sin(x),'#73be96');
 // Ferris wheel with pivoting gondolas
 at(887,207,1.05);for(let s of [-1,1])line(0,0,71*s,179,'#547a9c',11);
 for(let r of [80,134])oval(0,0,r,r,null,'#fff6e1',7);
 for(let i=0;i<12;i++){let a=pi*i/6+t*.083,x=134*cos(a),y=134*sin(a);line(0,0,x,y,'#f7faff',3);line(x,y,x,y+21,'#447997',3);box(x-17,y+5,34,28,['#ee645b','#437ce1','#ffba35'][i%3],9);box(x-12,y+7,24,12,'#fff7d5',3)}
 oval(0,0,21,21,'#ffc036','#fff9eb',7);back();
 for(let i=0;i<18;i++){
  at(i*67-20,405,.84+sin(i)*.24);box(-5,-80,10,90,'#81604c',4);oval(0,-78,34,72,i%2?'#369a78':'#56af67');oval(-9,-97,19,44,i%2?'#64bc74':'#8cc955');back()
 }
 for(let x=0;x<1100;x+=185) {
  at(x-15,404,.76);box(-83,-75,166,75,'#f0c077');for(let j=0;j<8;j++){let a=-100+j*25;path(j%2?'#fff3d5':'#e57761',0,-174,a,-70,a+26,-70);box(a,-75,26,20,j%2?'#fff6ca':'#d46551',8)}back()
 }
 box(0,369,W,60,'#8fc260');
 for(let i=0;i<86;i++){let x=i*13,y=394+sin(i*11)*15;oval(x,y,4,4,i%2?'#ffdc62':'#fffcdd')}
 box(0,405,W,180,grad(0,400,0,H,'#f8c78f','#eeb075','#f9c88a'));
 for(let x=0;x<=1040;x+=92){line(x,406,520+(x-520)*1.65,590,'#c9815460',2)}
 for(let y of [410,445,501,581]){line(0,y,W,y,'#c38957',2);line(0,y+2,W,y+2,'#ffe4b1',2)}
 for(let i=0;i<23;i++){let x=(i*199)%1080;line(x,415+(i*27)%160,x+18,415+(i*27)%160,'#d887595e',2)}
}
function bunting(t){
 for(let j=0;j<2;j++){let w=610,x0=j*580-55;
 for(let i=0;i<14;i++){
  const x=x0+w*i/14,y=-28+101*sin(pi*i/14),x2=x+w/14,y2=-28+101*sin(pi*(i+1)/14);
  line(x,y,x2,y2,'#916336',2.7);
  at((x+x2)/2,(y+y2)/2,1,Math.atan2(y2-y,x2-x)+.074*sin(i+t*1.8));
  path(['#fa5955','#ffe29c','#327ed3','#fffdf5','#fda838','#1db699'][i%6],-18,1,18,1,5*sin(i+t*2),32+3*sin(i*2+t));back();
 }}
}
function booth(x,y,s,cool=false,t=0){
 at(x,y,s);
 let hi=cool?'#5aa7fa':'#ff7561',mid=cool?'#347cd5':'#ed483b',low=cool?'#1c498f':'#ac252b',deep=cool?'#103567':'#761127';
 shadow(0,0,273,30);
 box(-204,-375,425,383,low,24);
 box(-213,-381,416,378,grad(-213,0,211,0,hi,mid,hi),18);
 box(-192,-321,340,319,'#532844',9);box(-180,-313,318,303,grad(0,-313,0,0,'#693353','#b88281','#6c3335'),3);
 for(let j=0;j<2;j++){
  at(j?148:-192,-328);if(j)c.scale(-1,1);
  for(let i=3;i>=0;i--){
   let w=95-i*19+sin(t+i)*2;
   c.beginPath();c.moveTo(0,10);c.lineTo(w,10);c.bezierCurveTo(w*.95,99,39,130,31-i*4,155);
   c.bezierCurveTo(w*.52,207,w*.8,287,w*.87,304);c.quadraticCurveTo(w*.75,317,0,318);
   c.fillStyle=grad(0,0,w,0,low,hi,mid,deep);c.fill()
  }
  box(-3,153,48,18,'#fbc246',7);box(1,155,44,4,'#ffe481',2);back()
 }
 box(-216,-17,430,19,deep,7);box(-215,-19,430,9,'#ffdda1',5);
 box(154,-235,42,87,'#fff0cf',8);box(166,-224,18,34,'#573f52',5);
 oval(175,-167,12,12,'#fe9934',deep,2);box(-223,-410,448,92,low,23);
 box(-227,-417,444,89,grad(0,-425,0,-325,hi,mid,low),20);
 box(-213,-404,416,62,cream,14);box(-195,-397,382,48,'#fff4cd',10);
 for(let i=0;i<6;i++){let x=(i>2?105:-194)+(i%3)*43;oval(x,-373,13,13,((Math.floor(t*2)+i)%3)?'#ffba30':'#ff8841');oval(x-2,-376,6,6,'#fffce1')}
 text('F O T O',-3,-372,45,mid,900,178);
 back()
}
function chair(x,y,s,t=0,wobble=true){
 let wob=wobble?sin(t*6)*.095:0;
 shadow(x,y,107*s,16*s);at(x,y-Math.abs(wob)*66*s,s,wob);
 for(let [u,v] of [[-46,-18],[70,-18],[-67,0],[52,0]]){if(wobble===2)v-=Math.max(0,sin(t*13+u))*34;line(u*.92,-107,u,v,'#763816',17);line(u*.92-3,-108,u-3,v-3,'#cf7337',9)}
 for(let a of [-55,66]){box(a-8,-231,17,137,'#934222',6);box(a-6,-231,6,107,'#ffb45b',3)}
 for(let i of [-222,-185]){box(-68,i+4,148,31,'#7a3518',7);box(-70,i,145,28,grad(0,i,0,i+28,'#ffce77','#de7033'),7)}
 path('#ffad59',-64,-121,74,-121,68,-89,-80,-89);box(-81,-94,152,20,grad(0,-94,0,-74,'#f19042','#b54c23'),6);back()
}
function camera(x,y,s,t,flash=true){
 shadow(x,y,167*s,18*s);let q=(t+2.9)%3.35;
 at(x,y,s);box(-126,-142,252,143,'#653827',25);box(-125,-148,250,142,grad(0,-147,0,-6,'#ffc858','#ff9225'),21);
 box(-87,-165,54,20,'#ae352f',8);box(-86,-172+6*Math.exp(-q*8),52,18,'#fc5545',7);
 box(-127,-104,254,80,'#20546d',5);box(55,-138,47,25,cream,7);oval(-94,-122,8,8,'#ff4b34');
 for(let [i,col] of [[83,'#ea8a21'],[76,'#ffe6ac'],[67,'#294d67'],[55,'#14355b'],[46,'#4c96b1'],[34,'#182851']])oval(0,-75,i,i,col);
 oval(-14,-93,13,11,'#d7f6ff');oval(9,-72,6,6,'#88c5db');
 if(flash&&q<.45)star(83,-129,sin(q/.45*pi)*72,'#fffdf5');back()
}
function shoes(x,y,s,t){
 for(let j of [-1,1]){
  shadow(x+j*84*s,y,85*s,12*s);
  const a=(t*1.35+(j+1)*.25)%1,b=Math.max(0,sin(a*2*pi));
  at(x+85*s*j,y-55*s*b,s,.17*b*j);c.scale(j,1);
  box(-62,-86,77,79,'#d83936',18);
  path('#f34b42',-51,-63,6,-75,80,-33,80,-8,-56,-9);
  box(-63,-37,153,35,'#f45345',16);box(-66,-15,160,20,'#fff6e4',10,'#cd8339',2);
  box(-63,-88,82,16,'#ffe4ac',6);oval(-30,-51,13,13,'#f9d356');
  for(let i=0;i<3;i++)line(13+i*12,-64+i*7,3+i*12,-51+i*7,cream,6);back()
 }
}
function print(x,y,s,t,empty=false){
 shadow(x,y,136*s);at(x,y,s,-.11);box(-107,-232,220,234,'#b1947e',6);
 box(-111,-237,220,234,'#fffbed',6);box(-94,-221,186,176,'#99dafa',3);
 c.save();c.beginPath();c.rect(-94,-221,186,176);c.clip();
 if(empty)chair(0,-54,.63,t);else{person('opa',-38,-13,212,'wave',t,false,false);person('mia',38,-24,174,'laugh',t,false,false)}
 back();star(69,-24,11,'#eb544c');back()
}
function person(k,x,y,h,act='idle',t=0,flip=false,shade=true,once=false){
 const phase={mia:0,lena:.85,opa:.46,berger:.33,berg:.7,c02:.36,c04:.27}[k];
 if(once&&t>1.68)act='idle';
 if(t<0)t=0;
 let sheet=image(k+'-'+act);
 if(!sheet){sheet=image(k.replace('Button','')+'-idle');act='idle'}
 if(shade)shadow(x,y,h*.286,h*.037);
 if(!sheet)return;
 let fr=Math.floor((t+(act==='idle'?phase||0:0))*14)%24;
 if(act==='idle')fr=23-Math.abs(23-(Math.floor((t+(phase||0))*13)%46));
 at(x,y);if(flip)c.scale(-1,1);
 c.drawImage(sheet,fr%6*344,Math.floor(fr/6)*432,344,432,-h*344/864,-h*.973,h*344/432,h);
 back()
}
function lens(x,y,s,t){
 at(x,y,s);let z=sin(t*3)*.5+.5;for(let a of [-1,0,1])line(0,-15,a*84,139+(a===0?10:0),'#683d35',13);
 camera(0,0,.87,t);back();
}
function fame(x,y,w,h,t,tone='#fff8e8'){
 let a=sin(t*4)*3;
 for(let i of [1,-1])for(let j of [1,-1]){
  let xx=x+i*(w/2+a),yy=y+j*(h/2+a);
  line(xx,yy,xx-42*i,yy,tone,8);line(xx,yy,xx,yy-37*j,tone,8)
 }
}
function ping(x,y,t){
 for(let k=0;k<3;k++){let a=-1.21+.59*k,l=19+sin(6*t)*3;line(x+14*cos(a),y+14*sin(a),x+(14+l)*cos(a),y+(14+l)*sin(a),'#f78b18',7)}
}
function spotlight(x,y,w,h,t,fill='#fff7ca'){
 box(x-w/2,y-h/2,w,h,'#fff1a431',30);fame(x,y,w,h,t,fill);
}
function tile(k,x,y,h,t,act='',flip=false){
 person(k,x,y,h,act||'idle',t,flip);
 label(castNames[k],x,y+21,'#fffdf2',navy,25,256);
}
function capture(t,team){
 const q=smooth(t/1.25);
 bunting(t);booth(509,424,.99,false,t);
 if(team==='empty'){chair(523,413,1.03,t);lens(170,395,.88,t)}
 else{
  person('lena',685,468,417,(t+1.2)%6<1.62?'clap':'idle',(t+1.2)%6,true);
  person('opa',391,465,411,t%7<1.7?'wave':'idle',t%7);
  person('mia',519,536,342,(t+.23)%5.2<1.68?(team==='done'?'cheer':'wave'):'idle',(t+.23)%5.2,true);
  lens(182,394,1.17,t);
  if(team==='done')chair(855,516,.72,t);
  for(let [x,y,s] of [[295,182,21],[831,274,23],[579,133,13],[763,408,15],[337,383,14]])star(x,y,s*(1+.19*sin(t*3+x)),x>600?'#fffde8':'#ffe94d');
  fame(537,296,600,515,t,'#fffbed');
  if(team==='done'&&t<.37)box(0,0,W,H,'rgba(255,255,240,'+(.7*(1-t/.37))+')')
 }
}
const groupNames={siblings:['lena','c02'],children:['c02','c04'],heBook:['berger'],sheBook:['berg'],theyBook:['mia','c04'],toOpa:['opa'],du:['lena'],ihr:['lena','opa'],formal:['berger'],formal2:['berger','berg'],he:['opa'],she:['lena'],they:['lena','opa'],pair:['lena','mia'],you:['lena','mia'],us:['lena','mia'],our:['mia','opa'],alone:['mia'],girl:['mia'],hername:['mia']};
function portraitLine(t,second){
 bunting(t);
 const cards=second?[['opa'],['lena','opa'],['lena']]:[['lena'],['opa'],['lena','opa']];
 for(let i=0;i<3;i++){
  let x=198+322*i,list=cards[i],u=(t+5-i*.24)%5;
  shadow(x,524,148,22);line(x,467,x,524,'#984f39',25);line(x-74,520,x+74,520,'#97442d',17);
  at(x,310-38*(1-smooth((t-i*.095)/.36)),1,.018*sin(t*1.6+i));
  box(-150,-201,300,376,'#c8824e',15);box(-150,-208,300,376,cream,15);
  c.save();c.beginPath();c.rect(-136,-193,272,298);c.clip();
  box(-136,-193,272,298,['#ffcd91','#9ce2f9','#b7e6cb'][i]);
  for(let j=0;j<list.length;j++){
   let key=list[j];person(key,list.length===1?0:(j?60:-60),list.length===1?269:190,list.length===1?449:356,u<1.67?'wave':'idle',u,j===1,false)
  }
  back();text(list.length===1?castNames[list[0]]:'Lena + Opa',0,135,32);back()
 }
}
function actors(id,t,response){
 if(id==='bookWe'){
  bunting(t);booth(527,437,1,false,t);
  let q=smooth(t/1.1);person('lena',644,477,375,t<1.6?'wave':'idle',t);
  person('mia',193+234*q,487,322,t<1.1?'walk':t<2.76?'me':'idle',Math.max(0,t<1.1?t:t-1.1));
  fame(635-108*q,299,220+314*q,418,t);label('Lena + ich   →   wir',521,520,cream,navy,28);return
 }
 if(id==='portraits'||id==='portraits2'){portraitLine(t,id==='portraits2');return}
 const hold=!!response,rt=response?.t||0,op=t%4.7;
 if(['mia','opa','lena','join','invite','hello','handOpa','handLena'].includes(id)){
  bunting(t);booth(505,408,.89,false,t);
  const main=id==='handOpa'?'opa':id==='handLena'?'lena':id==='join'||id==='invite'?'mia':id;
  let j=-1;
  for(let k of ['opa','mia','lena']){
   j++;let x=232+288*j;const rel=k===main||id==='join'&&k==='opa';
   if(id==='join'&&k==='opa')x+=143*smooth(t/.82);
   let wave=hold&&rel&&(rt<1.67),walk=id==='join'&&k==='opa'&&t<.82;
   let act=walk?'walk':wave?(k==='mia'?'cheer':'wave'):rel&&op<1.74?(id==='invite'?'beckon':'me'):'idle';
   if(rel)oval(x,462,(k==='mia'?85:104)+4*sin(t*4),22,'#fff399','#fffbd4',6);
   if(rel&&id.startsWith('hand')){
    wired(k,x,464,371,Math.min(1.64,t),k==='lena',k==='lena'?165:906);
    label(castNames[k],x,485,cream,navy,25)
   }else tile(k,x,464,k==='mia'?321:371,wave?rt:op,act,k==='lena');
   if(rel&&!walk)ping(x+(k==='mia'?70:54),k==='mia'?232:161,t);

  }
  if(id==='invite')fame(520,298,240,425,t);
  if(id==='join')fame(520-95*smooth(t/.82),298,240+142*smooth(t/.82),425,t);
  return
 }
 if(['girl','hername','alone'].includes(id)){
  bunting(t);booth(516,426,1,false,t);
  person('mia',521,490,400,id==='alone'?'me':op<1.7?'laugh':op>2.9?'wave':'idle',op>2.9?op-2.9:op);
  label(id==='girl'?'das Mädchen':'Mia',522,508,cream,navy,32);
  if(id!=='alone'){let phase=t*1.8%1;star(343,194-54*phase,19,'#ffdd63');star(693,154-22*sin(t*3),23,cream)}
  return
 }
 const looked=['he','she','they','pair','heBook','sheBook','theyBook'].includes(id),enter=id==='us'||id==='our',double=groupNames[id]?.length===2;
 const list=groupNames[id]||['opa'];let who=['pair','you','us'].includes(id)?'opa':id==='our'||id==='toOpa'?'lena':'mia';
 if(id==='children')who='lena';
 let x0=(id==='pair'?295:204)+ (enter?163*smooth(t/1.25):0);
 bunting(t);if(!looked)booth(719,414,.918,['formal','formal2'].includes(id),t);

 if(id==='pair'){
  person('berger',104,442,352,t<1.66?'bow':'idle',t,true);
  label('Herr Berger',100,469,cream,navy,24,190)
 }
 let fx=711,fy=284;
 if(looked){
  for(let i of [-1,1])line(fx+i*100,246,fx+i*183,500,'#995832',19);
  shadow(fx,503,263);
  box(fx-249,78,495,384,'#b96c39',19);box(fx-257,66,495,384,'#fffdf2',15);
  box(fx-237,86,455,306,grad(0,60,0,400,'#a3d5ff','#d5fcf5'),5);
  c.save();c.beginPath();c.rect(fx-237,86,455,306);c.clip();oval(fx,420,331,134,'#79c6a0');
 }else if(!enter){oval(fx,458,double?214:107,21,'#ffe79c','#fff7cb',5)}
 const gap=double?102:0;
 const bookNames={sheBook:'sie',heBook:'er',theyBook:'sie',children:'ihr',siblings:'Lena + ihr Bruder'};
 if(id==='our')ping(x0+102,430,t);
 for(let i=0;i<list.length;i++){
  let k=list[i],x=fx+(i===0?-gap:gap)-9;
  const wave=hold&&rt>.25*i&&rt<1.67+.25*i,stageT=(t+4.35-.27*i)%5;
  let animated=wave?(k==='berger'?'bow':'wave'):stageT<1.72?(k==='mia'?'laugh':k==='lena'?'wave':k==='opa'?'explain':'wave'):'idle';
  person(k,x,looked?469:460,(k==='mia'||k.startsWith('c0')?285:369)*(looked?1.09:1),animated,wave?rt-.25*i:stageT,i===1);
 }
 if(looked)back();
 const step=enter&&t<1.25;
 if(id==='our')oval(x0,487,103,20,'#ffdf81','#fffbcd',5);
 if(enter)fame(635-89*smooth(t/1.25),283,437+213*smooth(t/1.25),415,t);
 if(!looked&&!enter)fame(fx,277,double?447:292,385,t);
 let walking=step?'walk':hold&&rt<1.6?'wave':enter&&op<3?'me':op<1.73?(looked||who==='opa'?'point':'beckon'):'idle';
 person(who,x0,485,who==='mia'?346:398,walking,step?t:hold&&rt<1.6?rt:enter?Math.max(0,op-1.25):op);
 label(castNames[who],x0,500,cream,navy,26);
 if(!scene?.id.startsWith('example-')||bookNames[id])label(bookNames[id]||list.map(n=>castNames[n]).join(' + '),fx-10,looked?421:491,cream,navy,27,445);
 if(!enter&&id!=='pair') {
  let v=(t*.82)%1;for(let j=0;j<3;j++){const x=310+v*100+j*23,y=236-18*sin(pi*v);line(x-10,y-10,x,y,'#fffaf4',6);line(x,y,x-10,y+10,'#fffaf4',6)}
 }
}
// Translate the textbook props into moving evidence for the article and number.
function propDemo(id,t){
 const v=t%5;
 if(id==='taxi'){
  box(0,0,W,415,'#19255cbb');oval(130,80,37,37,'#fff4ac');oval(150,68,32,30,'#344076');
  for(let i=0;i<12;i++)star(215+68*i,76+28*sin(i*13),6+2*sin(3*t+i),cream)
 }
 if(id==='taxi'||id==='phone'){
  box(0,420,W,164,'#566483');for(let i=0;i<12;i++)box(114*i-(id==='taxi'?t*296:0)%114,533,62,9,'#fff2d7',4);
  let x=id==='taxi'?461+62*sin(t):525-104*(1-smooth(v/.97));at(x,441,1);
  shadow(0,34,405,32);box(-234,-262,401,192,'#f8aa15',68);box(-209,-244,352,134,'#adf0ff',56);
  if(id==='taxi'){c.save();c.beginPath();c.rect(-8,-242,146,129);c.clip();person('berger',60,57,322,'wave',t%5,false,false,true);back()}
  else{
   at(67,-182,.95,.08*sin(t*11));box(-39,-62,78,128,navy,13);box(-30,-51,60,95,'#699cff',8);oval(0,53,6,6,cream);
   for(let i of [-1,1])for(let j of [0,1]){c.beginPath();c.arc(0,0,55+j*16,i>0?-.55:pi-.55,i>0?.55:pi+.55);c.strokeStyle='#3f64ec';c.lineWidth=4+3*sin(t*13);c.stroke()}back()
  }
  box(-68,-243,18,137,'#ffbc24');box(-347,-135,692,146,'#fbbc25',49);box(-350,-61,700,41,'#da7120',18);box(285,-117,54,40,cream,15);
  if(id==='taxi'){path('#fff6c749',325,-121,672,-201,672,-10,325,-71);box(-96,-316,133,61,cream,13);text('TAXI',-29,-286,35)}
  for(let i of [-1,1]){at(i*213,2,1,id==='taxi'?6*t:0);oval(0,0,70,70,'#262e48');oval(0,0,40,40,'#d7e6f1');for(let j=0;j<5;j++){c.rotate(2*pi/5);oval(0,26,7,7,'#677595')}back()}
  back();label(id==='taxi'?'der Taxifahrer   →   er':'das Handy   →   es',520,58,cream,navy,36);return
 }
 bunting(t);person('mia',215,479,334,v<1.68?'point':'idle',v);
 at(662,475,1);shadow(0,5,245,24);
 let title;
 if(id==='bag'){
  title='die Tasche   →   sie';
  box(-155,-187,310,163,'#89382d',20);
  for(let j=-1;j<2;j++){
   let a=smooth((v-.55*(j+1))/.76);at(j*63,-378+233*a,1,j*.15+.32*(1-a));
   box(-41,-122,87,153,['#ffcc42','#56c8a2','#65aaf8'][j+1],9);box(-29,-119,20,145,'#fff9d285',8);box(-22,-104,46,33,cream,4);back()
  }
  box(-161,-211,324,215,'#ee554b',27);box(-160,-211,322,32,'#ff9072',10);c.beginPath();c.arc(0,-173,78,0,pi);c.lineWidth=17;c.strokeStyle='#863734';c.stroke();
  for(let j of [-1,1])oval(j*78,-173,13,13,'#ffd172');
 }else if(id==='window'){
  title='das Fenster   →   es';box(-185,-326,370,330,'#bb7147',13);box(-162,-305,324,282,'#9be5ff',6);cloud(58,-203,.86);cloud(-75,-103,.68);
  box(-9,-310,18,295,cream);box(-163,-173,326,18,cream);box(-204,-12,408,19,'#fff2d2',6);
  for(let j=0;j<5;j++)star(j*63-134,-240+86*sin(j*11),10+sin(3*t-j)*9,'#fff')
 }else if(id==='bananas'){
  title='die Bananen   →   sie';
  for(let j=-1;j<=1;j++){
   let a=Math.max(0,sin((v*3-j)*2))*24;
   at(j*127,-120-a+17*Math.abs(j),.95,.59+j*.15);
   c.beginPath();c.moveTo(-72,-156);c.bezierCurveTo(-46,-33,42,-12,108,-23);c.bezierCurveTo(51,76,-109,19,-90,-146);c.closePath();c.fillStyle='#ffdc32';c.fill();c.lineWidth=6;c.strokeStyle='#cd840f';c.stroke();line(-81,-144,-93,-167,'#785437',16);oval(106,-21,8,7,'#785437');back()
  }
  box(-261,-66,522,76,'#ac5b26',9);box(-266,-74,532,25,'#ffb45c',5)
 }else if(id==='lamp'){
  title='die Lampe   →   sie';box(-15,-179,30,180,'#8c5c47',8);oval(0,-5,95,20,'#ab5649');oval(0,-187,43,48,'#fffcd8');
  path('#fff79d88',-130,-162,132,-162,245,-19,-245,-19);path('#f15655',-83,-322,83,-322,139,-161,-139,-161);box(-143,-178,286,22,'#a13d48',9);
  for(let j=0;j<5;j++)star(-152+73*j,-62+31*sin(t+j),7+6*sin(t*4-j),cream)
 }else{
  title='das Baby   →   es';at(0,-128,1,.09*sin(2*t));oval(0,17,183,111,'#f5ab6e');oval(0,0,171,99,'#fff6d8');oval(-76,-37,66,60,'#f4b585');
  for(let i of [-1,1]){c.beginPath();c.arc(-79+i*21,-41,10,.12,pi-.12);c.lineWidth=5;c.strokeStyle=navy;c.stroke()}
  oval(-73,-15,8,4+1.7*sin(t*3),'#ab4a47');oval(68,8,113,74+4*sin(3*t),'#78bcfb');star(66,8,26,cream);back();
  let z=(t*.48)%1;text('Z',-91+z*100,-232-z*97,34+25*z,cream)
 }
 back();label(title,658,95,cream,navy,34)
}

function objectScene(id,t,response){
 bunting(t);booth(685,434,.94,false,t);
 let x=679,y=476;let u=t%4.2;person('mia',207,488,341,response&&response.t<1.7?'cheer':u<1.8?'point':'idle',response?response.t:u);
 let z=smooth(t/.98);
 if(id==='chair'){x+=217*(1-z);chair(x,y-12*(1-z)*Math.abs(sin(t*10)),1.19,t,t<1.06?2:1)}
 if(id==='camera'){lens(x,y-155,1.15,t);if(t%3.35<.3)star(x+112,185,26,'#fff')}
 if(id==='photo'){
  box(x-105,203,211,49,'#2a2252',19,'#fbeacb',6);
  let d=(t%5);print(x,y-151*(1-smooth(d/1.22)),.31+.68*smooth(d/1.16),t)
 }
 if(id==='shoes')shoes(x,y-9,1.19,t);
 const thing={chair:'der Stuhl',camera:'die Kamera',photo:'das Foto',shoes:'die Schuhe'}[id];
 label(thing,x,131,cream,navy,34,410,true);fame(x,338,451,331,t);
}
// The lead and the actor share the position of the bottom of the remote each frame.
function wired(k,x,y,h,t,flip=false,boothX=914,boothY=431){
 const frame=Math.max(0,Math.min(23,Math.floor(14*t)));
 const [dx,dy]=TRACK[k+'Buttonshutter'][frame],sx=x+dx*h*(flip?-1:1),sy=y+dy*h;
 c.beginPath();c.moveTo(boothX,boothY);c.bezierCurveTo(boothX-84,565,sx-120,557,sx,sy);
 c.strokeStyle='#142f69';c.lineWidth=10;c.stroke();c.strokeStyle='#4e83e6';c.lineWidth=4;c.stroke();
 person(k+'Button',x,y,h,'shutter',frame/14+.01,flip)
}
function story(t,act){
 bunting(t);booth(300,407,.783,false,t);booth(769,407,.783,true,t);
 let end=act==='snap'||act==='result',a=t%5;
 if(!end){
  person('lena',385,461,343,act==='lena'?'me':a<1.6?'wave':'idle',a,true);
  person('mia',568,485,285,act==='mia'?'point':a<1.6?'wave':'idle',a);
  wired('opa',160,486,365,act==='opa'?t:0,true,754,405);
  chair(763,405,.69,t);
  if(act==='lena'){
   let u=smooth((t-.17)/.69);
   if(t<1.07){let x=471-34*u,y=171+77*u;oval(x,y,18*Math.abs(cos(u*pi*3.5))+2,21,'#ffce47','#c17e0f',4);star(x,y,9,cream)}
   else star(436,245,17*clamp(1-(t-1.07)/.4),yellow)
  }
 }else{
  if(act==='result')t+=2.5;
  person('lena',391,427,315,'idle',t);
  person('mia',285,445,252,'idle',t);
  wired('opa',176,439,300,t,false,754,405);
  chair(762,407,.7,t);
  if(t>.5&&t<1.4)star(745,229,Math.max(0,122*(1-Math.abs(t-.95)/.45)),cream);
  if(t>1.06)print(557,485-173*(1-smooth((t-1.06)/.82)),1.35,t,true);
  if(t>2.3)person('berger',1022-99*smooth((t-2.3)/.94),487,325,t<3.24?'walk':'wave',t<3.24?t-2.3:t-3.24,true)
 }
}

function draw(id,t,reaction,caption=null,film=false){
 c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.imageSmoothingQuality='high';
 sky(t);
 if(id==='edwin'||id==='meetEdwin'){
  bunting(t);booth(514,439,.94,false,t);
  let x=id==='edwin'?520:651;person('c02',x,490,436,t%5<1.63?'wave':'idle',t%5);label('Edwin',x,508,cream,navy,32);
  if(id==='edwin')ping(x+90,146,t);else{
    label('du',424,241,navy,cream,47);
    const q=450+45*((t*.7)%1);line(q,241,q+89,241,cream,8);line(q+89,241,q+65,220,cream,8);line(q+89,241,q+66,262,cream,8)
  }
  return
 }
 if(id.startsWith('example-')){
  let which=id.split('-')[1];actors(which,t,reaction);
  if(which==='formal'||which==='formal2')label(which==='formal'?'Herr Okoro':'Herr und Frau Ito',701,491,cream,navy,27,420);
  return
 }
 if(id==='home'||id==='done'||id==='empty')capture(t,id);
 else if(['bag','window','baby','taxi','phone','bananas','lamp'].includes(id))propDemo(id,t);
 else if(['chair','camera','photo','shoes'].includes(id))objectScene(id,t,reaction);
 else if(id.startsWith('story')||id==='snap'||id==='result')story(t,id.replace('story',''));
 else actors(id,t,reaction);
 if(caption)label(caption,520,53,navy,'#fffef1',33,924);
 if(reaction&&reaction.t<.96&&reaction.good){
   const v=reaction.t/.96;for(let i=0;i<34;i++){let x=520+sin(i*4)*(120+v*509),y=415-670*v+454*v*v+i*7-119;at(x,y,1,v*i);box(-5,-9,10,18,[red,blue,'#ffce32','#20ad8a'][i%4],3);back()}
 }
}
function tick(now){
 if(!cv?.isConnected||!scene||!active||document.hidden||scene.external)return;
 if(now-last<38)return;
 last=now;time=(now-stamp)/1000;
 draw(scene.id,scene.reduced?Math.min(1.28,time):time,reply?{...reply,t:(now-reply.at)/1000}:null,scene.caption)
}
function loop(now){requestAnimationFrame(loop);tick(now)}
requestAnimationFrame(loop);
return {
 // Share the fair and its drawing style with the Chapter 2 cooking stand.
 fairground(ctx,t,paint){
  const previous=c;c=ctx;
  try {
   sky(t);bunting(t);
   paint({at,back,grad,box,oval,path,line,text,star,shoes,label,person});
  } finally { c=previous }
 },
 mount(canvas,id,opts={}){
  cv=canvas;c=cv.getContext('2d');active=true;scene={id,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,...opts};reply=null;stamp=performance.now()-(opts.offset||0)*1000;last=0;
  draw(id,0,null,opts.caption)
 },
 pause(){if(active){time=(performance.now()-stamp)/1e3;active=false}},
 resume(){if(!active){active=true;stamp=performance.now()-time*1e3}},
 react(ok,id){if(id){scene.id=id;stamp=performance.now()}reply={good:ok,at:performance.now()}},
 movie(id,t,words){draw(id,t,null,words,true)},
 get clock(){return time}
}
})();
