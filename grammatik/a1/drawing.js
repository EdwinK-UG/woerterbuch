import { createVillage } from '../dorf/village.js?v=2479475698';
let currentScene;
const artWord = (id) => currentScene?.artText?.[id] || '';
export function prepareArt(scene) { currentScene = scene; }
export function a1Stage(film, background, foreground) {
  prepareArt({world:film.world, practice:Array(film.rounds), setStart:{focus:'',mode:'film'}});
  const build = film.chapter === 1 ? createPhotobooths : film.chapter <= 10 ? createA1Studio
    : film.chapter <= 20 ? createA1Studio20 : createA1Studio30;
  const stage = build(background, foreground);
  // Village's foot() includes an arched bridge at x=1.55. All A1 sets have level floors.
  stage.foot = (x, depth = 0) => {
    const { W, gy, hz, cam } = stage.V;
    return {
      x: W / 2 + (x - cam.x) * cam.z,
      y: gy + (depth < 0 ? (gy - hz) * Math.max(-1, depth / 2.6) : depth * cam.z * .55),
      k: 1 + Math.min(0, depth) * .06,
    };
  };
  return stage;
}
// Drawing primitives use stage metres. The foot of each prop sits at its local origin.
export function a1Art(c) {
  const cream='#fff3d4', ink='#394451', brass='#d1a35b', chalk='#365345';
  const {sin,cos,PI}=Math;
  function box(x,y,w,h,color,rad=0) {
    if(w<=0||h<=0)return;
    c.fillStyle=color; c.beginPath(); c.roundRect(x,y,w,h,Math.min(rad,w/2,h/2)); c.fill();
  }
  function dot(x,y,rx,ry,color,rotation=0) {
    c.fillStyle=color; c.beginPath(); c.ellipse(x,y,rx,ry,rotation,0,PI*2); c.fill();
  }
  function line(color,width,...points) {
    c.strokeStyle=color; c.lineWidth=width; c.lineCap='round'; c.lineJoin='round'; c.beginPath();
    points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.stroke();
  }
  function shape(color,...points) {
    c.fillStyle=color; c.beginPath(); points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y)); c.closePath(); c.fill();
  }
  function curve(color,width,from,control1,control2,to) {
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...from);c.bezierCurveTo(...control1,...control2,...to);c.stroke();
  }
  function label(value,x,y,size=.12,color=ink,style='700',family='Inter, system-ui') {
    c.fillStyle=color;c.font=`${style} ${size}px ${family}`;c.textAlign='center';c.textBaseline='middle';c.fillText(value,x,y);
  }
  function at(x,y,scale,fn,angle=0){c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();}
  const shadow=(width=.5)=>dot(0,.015,width,.045,'#453c3d35');
  function tag(value,x=0,y=0,w=.55,paint=cream) {
    box(x-w/2+.015,y-.106,w,.219,'#39333b45',.034); box(x-w/2,y-.122,w,.22,paint,.034);
    label(value,x,y-.012,Math.min(.135, (w-.12)/Math.max(1, value.length*.58)),ink);
  }
  function card(x,y,w,h,paint,fn) {
    box(x+.018,y+.027,w,h,'#4a354244',.035);box(x,y,w,h,paint,.035);box(x+.047,y+.047,w-.094,h-.094,'#fff1ce88',.02);
    if(fn) fn(x+w/2,y+h/2,w,h);
  }
  function clock(hour,minute,face=cream){
    dot(0,-.27,.292,.292,'#5b4740');dot(0,-.28,.25,.25,face); dot(0,-.28,.22,.22,'#fff8e6');
    for(let n=0;n<12;n++){const a=n*PI/6;line('#59717a',.014,[sin(a)*.185,-.28-cos(a)*.185],[sin(a)*.215,-.28-cos(a)*.215]);}
    const h=(hour+minute/60)*PI/6,m=minute*PI/30;
    line(ink,.028,[0,-.28],[sin(h)*.104,-.28-cos(h)*.104]);line('#a64d44',.017,[0,-.28],[sin(m)*.178,-.28-cos(m)*.178]);dot(0,-.28,.025,.025,brass);
  }
  function table(w=1.38,h=.78,cover=false){
    shadow(w*.49); box(-w*.39,-h+.06,.075,h-.06,'#82563f',.017);box(w*.32,-h+.06,.075,h-.06,'#6a4637',.017);
    box(-w/2,-h,w,.13,'#ad7750',.028);box(-w/2,-h,w,.032,'#d29c68',.012);
    if(cover){shape('#e3b989',[-w*.51,-h], [w*.51,-h],[w*.5,-h+.12],[w*.43,-h+.11],[w*.38,-h+.29],[-w*.38,-h+.26],[-w*.43,-h+.11],[-w*.5,-h+.14]);for(let n=-3;n<4;n++)line('#b8786666',.012,[n*w/10,-h+.018],[n*w*.103,-h+.20]);}
  }
  function chair(color='#9b6847'){
    shadow(.24);line(color,.06,[-.19,0],[-.15,-.34],[-.145,-.64]);line(color,.06,[.18,0],[.17,-.37],[.21,-.6]);
    box(-.21,-.61,.46,.12,color,.026);box(-.22,-.35,.48,.09,'#bb8558',.026);
  }
  function cup(color='#669aa1',filled=false){
    dot(.14,-.13,.084,.073,'#587984');dot(.15,-.13,.053,.042,cream);
    shape(color,[-.145,-.22],[.145,-.22],[.111,-.04],[.059,0],[-.082,0],[-.122,-.058]);
    dot(0,-.218,.145,.035,'#e7dfcf');dot(0,-.22,.118,.023,filled?'#6d443d':'#bdd2cf');
  }
  function glass(filled=true){
    shape('#b4d3d2',[-.15,-.34],[.15,-.34],[.105,-.011],[-.105,-.011]);
    if(filled)shape('#6ca9bf',[-.13,-.207],[.13,-.207],[.09,-.027],[-.09,-.027]);
    dot(0,-.34,.15,.024,'#edfaff');dot(0,-.34,.118,.013,'#98c1ca');line('#e8faf0',.024,[-.087,-.305],[-.065,-.10]);
  }
  function plate(){dot(0,-.02,.23,.07,'#708a90');dot(0,-.032,.205,.052,'#fff1ce');dot(0,-.035,.139,.035,'#cbcaba');dot(0,-.033,.113,.025,'#fff8e6');}
  function roll(){dot(0,-.072,.17,.073,'#d99646',-.11);dot(-.025,-.09,.127,.052,'#ecbb67',-.12);[-.055,0,.054].forEach(x=>line('#9e5e34',.012,[x-.007,-.126],[x+.023,-.079]));}
  function apple(color='#c35452'){dot(-.05,-.11,.108,.105,color,.2);dot(.06,-.11,.105,.113,color,-.1);dot(0,-.095,.119,.104,color);dot(-.073,-.148,.039,.038,'#ffb28e65');line('#65513a',.025,[.005,-.173],[.007,-.251]);dot(.061,-.224,.07,.029,'#738e58',-.31);}
  function cherry(){line('#587243',.023,[.015,-.095],[.041,-.298],[.17,-.119]);dot(.211,-.081,.082,.087,'#a63247');dot(-.019,-.066,.082,.089,'#c75160');dot(-.045,-.105,.026,.018,'#ffb7a1');}
  function pot(time,steam){shadow(.63);box(-.415,-.51,.83,.49,'#55767b',.075);box(-.44,-.55,.88,.09,'#a4bab0',.038);dot(0,-.55,.43,.07,'#7a9e9f');dot(0,-.55,.36,.037,'#b7d1bb');box(-.55,-.42,.16,.08,'#3c575e',.03);box(.39,-.42,.16,.08,'#3c575e',.03);box(-.365,-.43,.13,.34,'#b8b99a57',.035);
    if(steam)for(let i=0;i<4;i++){const move=sin(time*3+i*1.5)*.08;curve(i%2?'#ffe7b7a9':'#fff5d3c2',.034,[-.22+i*.15,-.64],[-.31+i*.15+move,-.79],[-.13+i*.15-move,-.87],[-.22+i*.15+move,-1.05]);}
  }
  function carrot(){shape('#d7854a',[-.18,-.20],[.19,-.148],[-.135,-.02],[-.206,-.102]);line('#a7603b',.013,[-.126,-.14],[-.092,-.10]);line('#83975c',.027,[.155,-.149],[.239,-.22]);line('#6b874b',.026,[.167,-.154],[.267,-.145]);}
  function apron(color='#a4656c',mark=''){
    shape('#55424b',[-.35,.003],[.35,.003],[.30,-.36],[.16,-.53],[.16,-.72],[-.16,-.72],[-.16,-.53],[-.30,-.36]);
    shape(color,[-.331,-.016],[.331,-.016],[.28,-.35],[.145,-.52],[.145,-.707],[-.145,-.707],[-.145,-.52],[-.28,-.35]);
    curve('#ccae8b',.04,[-.115,-.72],[-.13,-.96],[.13,-.96],[.115,-.72]);
    box(-.14,-.36,.28,.13,'#fff2d755',.025);if(mark)tag(mark,0,-.285,.57);
  }
  function drum(time){
    dot(0,0,.39,.072,'#5a433e40');box(-.4,-.37,.8,.32,'#a45445',.03);dot(0,-.369,.4,.116,'#deb989');dot(0,-.38,.34,.08,cream);
    [-.3,-.15,0,.15,.3].forEach(x=>line('#eac08e',.019,[x,-.338],[x+.07,-.074]));
    const s=sin(time*13)*.13;line('#a36c45',.04,[-.48,-.54+s],[-.055,-.49-s]);line('#a36c45',.04,[.39,-.63-s],[.075,-.47+s]);
  }
  function shoe(){shape('#6d4750',[-.36,-.034],[.38,-.035],[.36,-.108],[.26,-.177],[.01,-.226],[-.13,-.368],[-.28,-.336],[-.31,-.21],[-.36,-.13]);line('#d8a371',.03,[-.33,-.04],[.35,-.04]);[-.12,-.05,.02].forEach(x=>line('#f1c399',.016,[x,-.22],[x+.045,-.187]));}
  function book(color='#66867e',open=false){
    if(open){shape('#805847',[-.47,-.047],[-.49,-.35],[0,-.29],[.48,-.35],[.49,-.051],[0,-.012]);shape(cream,[-.44,-.081],[-.45,-.36],[0,-.29],[.44,-.36],[.46,-.084],[0,-.038]);line('#ca9d71',.019,[0,-.29],[0,-.042]);[.1,.16,.22].forEach(y=>{line('#b98a70',.013,[-.38,-y-.04],[-.087,-y]);line('#b98a70',.013,[.082,-y],[.36,-y-.04]);});}
    else {box(-.36,-.42,.72,.42,'#533d3a',.035);box(-.35,-.4,.701,.358,color,.025);box(-.31,-.083,.61,.051,cream,.012);line('#d7ae75',.023,[-.27,-.34],[-.27,-.105]);}
  }
  function heart(){shape('#b85f64',[-.37,-.28],[-.31,-.409],[-.184,-.448],[0,-.339],[.178,-.449],[.317,-.41],[.374,-.281],[.307,-.186],[0,-.002],[-.255,-.143]);}
  function balloon(time,color='#c56569'){const dx=sin(time*2)*.088;curve('#755a55',.013,[0,.013],[-.19,-.22],[.115,-.35],[dx,-.45]);dot(dx,-.69,.186,.248,color,-.12);shape(color,[dx-.05,-.46],[dx+.06,-.46],[dx,-.405]);dot(dx-.068,-.765,.034,.059,'#ffeada77',.3);}
  function candle(time){box(-.041,-.32,.079,.317,'#af6164',.016);line('#f8bc82',.01,[-.025,-.24],[.027,-.155]);dot(sin(time*11)*.013,-.383,.047,.074,'#edaa4e',-.11);dot(0,-.367,.02,.034,'#fff5a7');}
  function cake(time,flowers=0,wedding=false){plate();box(-.57,-.34,1.14,.309,'#c38963',.076);box(-.57,-.39,1.14,.141,'#f0d9aa',.074);dot(0,-.361,.564,.091,'#ffecce');
    if(wedding){box(-.375,-.64,.75,.255,'#d2a47d',.055);box(-.375,-.673,.75,.105,'#f0d9aa',.055);dot(0,-.631,.376,.071,'#fff1d7');}
    for(let i=0;i<flowers;i++)flower(-.43+(i%5)*.21,-.33-Math.floor(i/5)*.19,.049,i%2?'#c96b6d':'#869b69');
    if(!wedding)candle(time);else at(0,-.68,.46,cherry);
  }
  function flower(x,y,r=.06,color='#c7686a') {for(let i=0;i<5;i++){const a=i*2*PI/5;dot(x+sin(a)*r,y+cos(a)*r,r*.68,r*.68,color);}dot(x,y,r*.57,r*.57,'#fcda80');}
  function wheel(x,y,r,time,color='#585059'){
    dot(x,y,r,r,color);dot(x,y,r*.845,r*.845,'#e6d6b2');
    for(let i=0;i<8;i++){const a=i*PI/4+time;line('#776d70',.013,[x,y],[x+cos(a)*r*.79,y+sin(a)*r*.79]);}
    dot(x,y,.046,.046,brass);
  }
  function bike(time,style='cargo',frameColor){
    shadow(.82);const tandem=style==='tandem', cargo=style==='cargo', motor=style==='motor';
    wheel(-.65,-.25,.255,time,motor?'#463d42':'#585059');wheel(.67,-.25,.255,time,motor?'#463d42':'#585059');
    const frame=frameColor??(motor?'#3b536b':'#af5a52');
    line(frame,.068,[-.65,-.24],[-.32,-.64],[.12,-.38],[-.65,-.24]);line(frame,.068,[.12,-.38],[.47,-.69],[.67,-.24]);
    line(frame,.059,[-.32,-.64],[.46,-.69]);line('#5d505e',.048,[.45,-.67],[.4,-.87],[.54,-.88]);
    if(tandem){line('#9e675c',.043,[-.04,-.36],[-.11,-.71]);box(-.22,-.735,.24,.06,'#58454a',.026);}
    box(-.45,-.682,.255,.06,'#58454a',.026);
    if(cargo){box(.34,-.63,.58,.32,'#9d7550',.035);box(.371,-.583,.52,.05,'#d4a36e',.015);box(.36,-.65,.548,.07,'#dfad72',.012);}
    if(motor){box(-.36,-.57,.58,.265,'#587384',.067);box(-.10,-.50,.28,.18,'#7e8c83',.028);box(-.56,-.63,.27,.25,'#9a704e',.035);ovalHeadlight();}
    function ovalHeadlight(){dot(.51,-.695,.091,.066,'#e5c586');}
  }
  function suitcase(color='#9d6b57'){shadow(.29);box(-.31,-.43,.62,.41,color,.066);box(-.28,-.39,.56,.31,'#d3997149',.053);box(-.089,-.49,.178,.077,'#625266',.028);box(-.058,-.472,.116,.037,cream,.012);[-.205,.18].forEach(x=>box(x,-.415,.037,.36,'#d2ac7d',.013));}
  function train(color='#577f86',time=0){
    line('#746a61',.034,[-1.4,0],[1.4,0]);[-1.24,-.99,-.72,-.43,-.15,.14,.43,.72,.99,1.25].forEach(x=>line('#a38976',.027,[x,-.002],[x+.08,.076]));
    box(-1.30,-.61,2.55,.49,color,.07);box(-1.24,-.64,2.29,.1,'#c3a381',.04);box(1.00,-.53,.34,.41,color,.105);
    [-1.07,-.68,-.29,.10,.49,.87].forEach(x=>box(x,-.502,.25,.186,'#b5d2cd',.025));
    line('#e6bf87',.036,[-1.24,-.235],[1.20,-.235]);[-.92,-.51,.42,.88].forEach(x=>wheel(x,-.111,.099,time));
    dot(1.27,-.28,.052,.049,'#ffe1a1');
  }
  function ferry(time,scale=1){
    shadow(.98);shape('#427281',[-1.09,-.305],[1.08,-.294],[.78,-.047],[-.758,-.037]);
    line('#c48b57',.05,[-.96,-.302],[.95,-.296]);box(-.67,-.63,1.16,.33,'#f4d69e',.045);box(-.74,-.658,1.31,.056,'#9e6552',.02);
    for(let i=0;i<4;i++)box(-.56+i*.267,-.548,.19,.142,'#7ca8ad',.025);box(.22,-.82,.12,.166,'#a46b54',.015);
    for(let i=0;i<3;i++)curve('#d1e6e0b8',.013,[-1.15+.56*i,-.013],[-.96+.56*i,sin(time+i)*.047],[-.73+.56*i,-.02],[-.52+.56*i,.04]);
  }
  function hat(){dot(0,-.035,.4,.073,'#b68b5c',-.075);dot(0,-.05,.345,.061,'#e1b878',-.05);box(-.22,-.31,.44,.258,'#e5bb76',.10);box(-.222,-.117,.444,.057,'#92685a',.015);line('#f7dba1',.02,[-.15,-.258],[.095,-.269]);}
  function dog(time,color='#c18453'){
    const ear=sin(time*6)*.11;shadow(.42);
    line(color,.091,[-.35,-.31],[-.47,-.45+ear],[-.53,-.42+ear]);
    dot(-.17,-.24,.24,.163,color);box(-.32,-.19,.09,.181,'#9b633f',.033);box(.025,-.20,.085,.185,'#9b633f',.029);
    dot(.16,-.35,.172,.187,color);dot(.294,-.301,.126,.088,'#ead1a3');dot(.394,-.332,.05,.04,ink);
    dot(.23,-.401,.028,.031,ink);dot(.22,-.413,.009,.011,'#fff');dot(.058,-.41,.078,.137,'#78533c',-.22+ear);line('#567785',.038,[.036,-.262],[.205,-.257]);dot(.145,-.229,.034,.029,brass);
  }
  function house(color='#d5a77c',w=.64,h=.51){
    box(-w/2,-h,w,h,color,.02);shape('#915b50',[-w*.6,-h+.01],[0,-h-.23],[w*.60,-h+.01]);
    box(-w*.09,-h*.61,w*.18,h*.61,'#7a5847',.012);box(-w*.38,-h*.69,w*.19,h*.28,'#87a9ac',.012);box(w*.2,-h*.69,w*.19,h*.28,'#87a9ac',.012);
  }
  function car(color='#a96159'){
    shadow(.51);box(-.48,-.37,.99,.243,color,.09);shape(color,[-.27,-.32],[-.14,-.59],[.27,-.59],[.48,-.33]);
    shape('#add0ce',[-.17,-.37],[-.075,-.55],[.23,-.55],[.367,-.36]);line(color,.034,[.114,-.56],[.14,-.36]);
    wheel(-.286,-.128,.113,0);wheel(.308,-.128,.113,0);box(.411,-.239,.088,.054,'#f7d889',.02);
  }
  function piano(closed=false){
    shadow(.89);box(-.83,-1,1.66,.325,'#4f4950',.04);box(-.76,-.98,1.52,.25,'#756053',.027);box(-.85,-.733,1.7,.146,'#8f7059',.03);
    box(-.8,-.597,.11,.575,'#57454a',.023);box(.686,-.597,.11,.575,'#57454a',.023);
    box(-.7,-.707,1.4,.13,closed?'#5c4850':cream,.017);
    if(!closed)for(let i=0;i<17;i++){line('#665a5b',.008,[-.69+i*.083,-.697],[-.69+i*.083,-.584]);if(i%7!==2&&i%7!==6)box(-.64+i*.083,-.697,.039,.066,ink,.004);}
    for(const x of [-.74,.74])dot(x,-.023,.068,.069,'#352d35');
  }
  function keys(groups,proportion=1,fixed=1,lit=-1){
    const count=groups.length, width=2.31 / count;
    groups.forEach((name,i)=>{const x=(i-(count-1)/2)*width;
      box(x-width*.47,-.41,width*.943,.411,'#754f52',.039);box(x-width*.47,-.45,width*.943,.39,i==lit?'#f5d581':cream,.038);
      if(i===fixed){dot(x,-.43,.034,.035,brass);dot(x,-.439,.017,.016,'#fff3bf');}
      label(name,x,-.239,Math.min(.14,(width-.14)/Math.max(1,name.length*.56)));
    });
  }
  function basket(open=false,pockets=0){
    shadow(.79);if(!open)curve('#9b714e',.064,[-.58,-.35],[-.56,-.91],[.56,-.91],[.58,-.35]);
    shape('#b58658',[-.72,-.41],[.72,-.41],[.535,-.02],[-.54,-.02]);box(-.74,-.457,1.48,.107,'#d1a066',.033);
    for(let i=0;i<4;i++)line('#e3b881',.026,[-.66+i*.04,-.35+i*.087],[.66-i*.044,-.35+i*.087]);
    for(let i=0;i<9;i++)line('#9c714f',.015,[-.61+i*.151,-.352],[-.48+i*.119,-.047]);
    if(open && pockets){for(let i=0;i<pockets;i++){const x=(i-(pockets-1)/2)*.338;box(x-.155,-.45,.31,.32,['#8e8e73','#bb8275','#608b8b','#7f7894','#b89865'][i],.057);line('#f3cf9d',.015,[x-.135,-.425],[x+.137,-.425]);}}
  }
  function cabinet(open=-1){
    shadow(.8);box(-.74,-.91,1.48,.86,'#80564b',.041);box(-.78,-.941,1.56,.10,'#be8765',.035);
    for(let i=0;i<3;i++){const x=(i-1)*.47;box(x-.215,-.771,.431,.628,open===i?'#b98e75':'#a87157',.032);
      if(i===0)dot(x,-.46,.066,.07,brass);
      if(i===1)shape(brass,[x-.074,-.42],[x+.075,-.42],[x,-.546]);
      if(i===2)box(x-.06,-.525,.12,.119,brass,.012);
    }
  }
  function key(color=brass){
    dot(-.228,-.185,.124,.116,color);dot(-.228,-.185,.056,.049,'#725546');box(-.134,-.213,.486,.056,color,.014);
    box(.158,-.182,.06,.094,color,.012);box(.292,-.182,.06,.101,color,.013);line('#ead29a',.019,[-.08,-.203],[.31,-.203]);
  }
  function newspaper(){card(-.35,-.48,.7,.45,'#f0e3c6',(x,y)=>{box(x-.26,y-.117,.15,.19,'#94aca0',.008);for(let i=0;i<5;i++)line('#8a8278',.014,[x-.073,y-.10+i*.04],[x+.26,y-.10+i*.04]);});}
  function photo(fn,rotate=-.055){at(0,0,1,()=>{card(-.4,-.61,.8,.61,cream,(x,y)=>{box(x-.33,y-.237,.66,.354,'#a9c5b5',.017);at(x,y+.095,.57,fn);});},rotate);}
  function hatTop(){dot(0,-.035,.45,.074,'#493c55');box(-.25,-.38,.5,.356,'#55485f',.073);dot(0,-.355,.248,.059,'#6c5973');box(-.252,-.143,.504,.084,'#b26978',.02);}
  function coat(color='#79567c',tilt=0){at(0,0,1,()=>{
    curve('#d0a478',.028,[0,-.61],[-.10,-.85],[.13,-.89],[.016,-.97]);
    shape(color,[-.21,-.66],[.21,-.66],[.46,-.54],[.52,-.24],[.38,-.206],[.286,-.394],[.294,-.009],[.023,.018],[-.284,-.008],[-.282,-.384],[-.38,-.19],[-.50,-.22],[-.46,-.54]);
    shape('#a1779f',[-.21,-.66],[.003,-.53],[.211,-.659],[.09,-.337],[0,-.48],[-.083,-.343]);
    line('#503e61',.023,[0,-.51],[0,.015]);for(let i=0;i<3;i++)dot(.046,-.304+i*.092,.02,.02,brass);
  },tilt);}
  function ticket(number,w=.60,color=cream){
    box(-w/2,-.29,w,.27,color,.032);dot(-w/2,-.153,.039,.049,'#756472');dot(w/2,-.153,.039,.049,'#756472');
    line('#b19477',.013,[w*.24,-.261],[w*.24,-.044]);if(number!==null)label(String(number),-.055,-.158,.153);
  }
  function rabbit(time){
    const sway=sin(time*3)*.13;
    dot(-.095,-.49,.058,.19,'#e7dbcc',-.15+sway);dot(.081,-.47,.058,.184,'#e7dbcc',.16+sway);
    dot(-.075,-.505,.025,.117,'#cd8d91',-.15+sway);dot(.103,-.489,.025,.117,'#cd8d91',.16+sway);
    dot(0,-.303,.157,.139,'#ede0d2');dot(-.055,-.335,.016,.022,'#4e4961');dot(.063,-.335,.016,.022,'#4e4961');dot(.006,-.291,.026,.015,'#b77782');
  }
  function arrow(x1,y1,x2,y2,color='#e2b968'){
    const angle=Math.atan2(y2-y1,x2-x1);line(color,.041,[x1,y1],[x2,y2]);
    shape(color,[x2+cos(angle)*.025,y2+sin(angle)*.025],[x2-cos(angle-.49)*.17,y2-sin(angle-.49)*.17],[x2-cos(angle+.49)*.17,y2-sin(angle+.49)*.17]);
  }
  function bracket(from,to,y,color=brass){line(color,.023,[from,y-.06],[from,y],[to,y],[to,y-.06]);}
  return {c,cream,ink,brass,chalk,box,dot,line,shape,curve,label,at,shadow,tag,card,clock,table,chair,cup,glass,plate,roll,apple,cherry,pot,carrot,apron,drum,shoe,book,heart,balloon,candle,cake,flower,wheel,bike,suitcase,train,ferry,hat,dog,house,car,piano,keys,basket,cabinet,key,newspaper,photo,hatTop,coat,ticket,rabbit,arrow,bracket};
}

// Set builders share the original stage's perspective and character foot positions.
function a1Chalet(d,x,y,w,h,color,door=true) {
  const {box,shape,line}=d;box(x-w/2,y-h,w,h,color,.018);
  shape('#95665a',[x-w*.58,y-h],[x,y-h-.31*w],[x+w*.58,y-h]);
  box(x-w*.38,y-h*.79,w*.235,h*.26,'#8eb4b6',.021);box(x+w*.15,y-h*.79,w*.244,h*.26,'#8eb4b6',.021);
  for(const X of [x-w*.26,x+w*.273])line('#f2d9ae',.022,[X,y-h*.775],[X,y-h*.528]);
  if(door)box(x-w*.12,y-h*.38,w*.23,h*.38,'#8b6659',.028);
}
export function a1Shop(d,x,y,w,h,color,name) {
  const {box,line,label}=d;box(x-w/2,y-h,w,h,color,.033);box(x-w*.53,y-h-.075,w*1.06,.17,'#8a6355',.02);
  box(x-w*.418,y-h*.78,w*.48,h*.54,'#a4bec0',.027);box(x-w*.39,y-h*.75,w*.427,h*.464,'#c0d4ce',.018);
  line('#f0d7b1',.038,[x-w*.19,y-h*.75],[x-w*.19,y-h*.28]);
  line('#f0d7b1',.038,[x-w*.39,y-h*.52],[x+w*.035,y-h*.52]);
  box(x+w*.146,y-h*.75,w*.228,h*.73,'#826252',.041);box(x+w*.18,y-h*.68,w*.164,h*.61,'#ad8270',.027);
  box(x-w*.38,y-h*.91,w*.70,.25,'#edd2a2',.025);label(name,x-w*.03,y-h*.91+.122,.138,'#68463e','800','Georgia');
}
export function a1Outdoor(d,V,time,world){
  const {c,box,shape,dot,line,curve}=d;
  const far=V.W/V.cam.z/2+3;
  const top=-V.gy/V.cam.z-.4,bottom=(V.H-V.gy)/V.cam.z+.4;
  const sky=c.createLinearGradient(0,top,0,-.9);
  sky.addColorStop(0,'#91bad0');sky.addColorStop(.58,'#b0d0d6');sky.addColorStop(1,'#e5dfc4');
  c.fillStyle=sky;c.fillRect(-far,top,2*far,bottom-top);
  for(let k=0;k<3;k++){
    const x=-4.2+k*3.72+Math.sin(time*.17+k)*.12,y=-2.91+k*.13;
    dot(x,y,.52,.127,'#fff2d9ad');dot(x-.14,y-.07,.30,.113,'#fff4d996');dot(x+.20,y-.057,.26,.14,'#fff4d996');
  }
  shape('#9faeac',[-far,-1.3],[-5.9,-1.8],[-4.33,-2.36],[-3.07,-1.9],[-1.51,-2.46],[.15,-1.82],[1.5,-2.53],[3.07,-1.9],[4.42,-2.33],[far,-1.54],[far,1],[-far,1]);
  shape('#7e9a82',[-far,-1.12],[-4.5,-1.44],[-2.56,-1.16],[-.92,-1.55],[1.01,-1.26],[2.48,-1.49],[far,-1.02],[far,2],[-far,2]);
  const lake=world==='ferry';
  if(lake){
    box(-far,-1.00,far*2,2.4,'#6f9fac');
    for(let i=0;i<16;i++){
      const x=-6+i*.79,y=-.81+Math.sin(i*2.4)*.2+.021*i;
      curve(i%3?'#d0e4d994':'#4f8b9a87',.012,[x,y],[x+.18,y+.012*Math.sin(time+i)],[x+.29,y-.012],[x+.51,y]);
    }
  }else{
    box(-far,-.83,far*2,2.1,'#a1b18a');
    a1Chalet(d,-3.47,-.91,.87,.55,'#bd9576');a1Chalet(d,3.73,-.93,.96,.6,'#cda879');a1Chalet(d,4.63,-.89,.68,.45,'#d1b38a');
    for(const [x,s] of [[-3.17,.78],[-4.7,1.01],[3.18,.54],[5.25,.82]]){
      box(x-.044,-1.4*s,.088,.63*s,'#7e6b59',.02);dot(x,-1.67*s,.40*s,.49*s,'#748e71');dot(x+.184*s,-1.56*s,.26*s,.33*s,'#7f9979');
    }
  }
  const floor=lake?'#aa8165':'#c4ad8b';
  shape(floor,[-far,.95],[-2.84,-.35],[2.67,-.31],[far,.91],[far,bottom],[-far,bottom]);
  if(lake){for(let y=-.23;y<1.3;y+=.195)line('#82645287',.019,[-far,y],[far,y]);}
  else {for(let i=-8;i<9;i++)line('#86796348',.012,[i*.34,-.31],[i*.92,.96]);for(let y=-.18;y<1.3;y+=.28)line('#8a76635b',.012,[-far,y],[far,y]);}
}
function a1Indoor(d,V,time,world){
  const {c,box,shape,dot,line}=d;
  const far=V.W/V.cam.z/2+3, top=-V.gy/V.cam.z-.4, bottom=(V.H-V.gy)/V.cam.z+.4;
  const palettes={kitchen:['#d6bd99','#b2ac94','#ae9475'],breakfast:['#dbc6a6','#9ca999','#b3927a'],cloakroom:['#bdada5','#a18a94','#9b7d70']};
  const [plaster,rail,ground]=palettes[world];
  const g=c.createLinearGradient(-2,top,1,.3);g.addColorStop(0,'#ece0be');g.addColorStop(.59,plaster);g.addColorStop(1,'#b19a92');
  c.fillStyle=g;c.fillRect(-far,top,2*far,bottom-top);
  box(-far,-1.25,2*far,.96,rail);box(-far,-1.278,2*far,.055,'#e5cca5');box(-far,-.39,2*far,.087,'#796455');
  for(let x=-far;x<far;x+=.34)line('#716c6250',.014,[x,-1.22],[x,-.40]);
  box(-far,-.31,2*far,bottom+.31,ground);
  for(let x=-far;x<far;x+=.51)line('#65493e42',.015,[x,-.3],[x*1.55,.95]);
  for(let y=-.24;y<1.0;y+=.26)line('#f0c7a331',.016,[-far,y],[far,y]);
  shape('#ffdcac27',[-2.73,-1.38],[-1.88,-1.45],[.42,-.29],[1.30,.86],[-1.02,.71]);
  if(world!=='cloakroom'){
    box(-2.57,-2.47,1.03,1.13,'#89695a',.042);box(-2.49,-2.38,.87,.94,'#a5c6c6',.019);
    shape('#8da98d',[-2.48,-1.65],[-2.17,-1.98],[-1.61,-1.70],[-1.61,-1.47],[-2.48,-1.47]);
    line('#ead0a6',.049,[-2.055,-2.38],[-2.055,-1.44]);line('#ead0a6',.047,[-2.48,-1.9],[-1.62,-1.9]);
  }
  for(const x of [-2.75,2.8]){line('#816450',.035,[x,top],[x,-2.47]);dot(x,-2.4,.12,.059,'#d49b68');dot(x,-2.355,.095,.038,'#ffe3a0');}
}
export function a1Garland(d,x1,x2,y,t){
  const {curve,shape}=d;curve('#8c7161',.015,[x1,y],[x1+1,y+.47],[x2-1,y+.47],[x2,y]);
  for(let i=1;i<14;i++){const f=i/14,x=x1+(x2-x1)*f, Y=y+1.41*f*(1-f);
    shape(['#bc786d','#dfb875','#8aa294','#6f859b','#b99398'][i%5],[x-.073,Y],[x+.091,Y],[x+Math.sin(t*1.7+i)*.04,Y+.19]);}
}
function a1Screen(d,x,y,scale,open,light){
  const {at,shape,box,line,dot}=d;at(x,y,scale,()=>{
    const width=1.85*(1-open*.67), h=1.26;
    for(let i=0;i<6;i++){const k=-width/2+i*width/6,w=width/6;
      shape(i%2?'#ab816c':'#c09579',[k,0],[k+w,0],[k+w,-h+.043],[k,-h]);
      line('#e1b594',.013,[k+.014,-h+.025],[k+.014,-.015]);dot(k+.026,0,.035,.023,'#64534e');
      if(light)line('#d2ab7c38',.015,[k+.065,-h+.062],[k+.065,-.142]);
    }
    box(-width/2-.045,-h-.033,width+.085,.052,'#896250',.014);
  });
}
function a1Rail(d,width=3.4){
  const {box,dot,line,brass}=d;line('#5e4c56',.062,[-width/2,-1.09],[-width/2,-.01]);line('#5e4c56',.062,[width/2,-1.09],[width/2,-.01]);
  box(-width/2-.151,-.032,.3,.062,'#795d5f',.015);box(width/2-.151,-.032,.3,.062,'#795d5f',.015);
  box(-width/2-.069,-1.133,width+.138,.061,brass,.029);dot(-width/2-.093,-1.10,.074,.049,'#c29862');dot(width/2+.093,-1.10,.074,.049,'#c29862');
}
function a1PhotoPeople(d,count,row=0){
  const {dot,box,line}=d;const hues=['#88826b','#8c646f','#715f78','#617f7b','#bd9472'];
  for(let i=0;i<count;i++){
    const x=(i-(count-1)/2)*Math.min(.24,1.36/Math.max(1,count-1));
    dot(x,-.30+row*.17,.062,.073,'#dba983');dot(x-.008,-.34+row*.17,.064,.038,'#635050');
    box(x-.073,-.234+row*.17,.15,.227,hues[(i+row)%hues.length],.035);
    line('#dbac88',.025,[x-.07,-.18+row*.17],[x-.113,-.25+row*.17]);
  }
}
function a1CaseMirror(d,x,y,w,h,mist,time,fn){
  const {c,box,curve}=d;
  box(x-.072,y-.074,w+.144,h+.142,'#826162',.175);box(x-.026,y-.031,w+.052,h+.048,'#c79e6b',.143);
  box(x,y,w,h,'#a4bec2',.113);box(x+.036,y+.041,w-.072,h-.076,'#c4d7d2',.087);
  c.save();c.beginPath();c.roundRect(x+.03,y+.04,w-.06,h-.08,.093);c.clip();
  if(fn)fn(x+w/2,y+h-.09,w,h);
  curve('#fff6df5e',.023,[x+.143,y+.315],[x+.32,y+.21],[x+.37,y+.17],[x+w-.12,y+.09]);
  if(mist>.01){c.globalAlpha=Math.min(.88,mist);box(x+.027,y+.035,w-.054,h-.07,'#e3e5dd',.10);
    for(let i=0;i<8;i++)curve('#fbebd49b',.03,[x-.04,y+h*(.04+i*.14)],[x+w*.2,y+h*(.15+i*.14)+Math.sin(time+i)*.031],[x+w*.6,y+h*(i*.14-.03)],[x+w+.03,y+h*(i*.14+.06)]);}
  c.restore();
}
function a1Notice(d,x,y,heading,second){
 const {card,label}=d;card(x-.49,y-.4,.98,.42,'#e4bf95',(X,Y)=>{label(heading,X,Y-.065,.125);if(second)label(second,X,Y+.07,.087,'#876a60');});
}

function createPhotobooths(background, foreground, sceneryOnly=false) {
  const village = createVillage(background, foreground);
  const villageDraw = village.draw;
  const state = village.V;
  const paper = '#fff8e5';
  const ink = '#314553';
  const warm = '#e5b95b';
  const blue = '#415e82';
  const red = '#a84440';
  let lastStageTime = 0;

  function rounded(context, x, y, width, height, radius, color) {
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
    context.fill();
  }

  function oval(context, x, y, rx, ry, color, rotation = 0) {
    context.fillStyle = color;
    context.beginPath();
    context.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    context.fill();
  }

  function text(context, value, x, y, size, color = ink, font = 'Inter, system-ui', weight = 650) {
    context.font = `${weight} ${size}px ${font}`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = color;
    context.fillText(value, x, y);
  }

  function path(context, color, width, points) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.lineJoin = 'round';
    context.lineCap = 'round';
    context.beginPath();
    for (let index = 0; index < points.length; index++) {
      const [x, y] = points[index];
      if (!index) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }

  function ground(context, x, y, width, height, z) {
    oval(context, x + width * .55, y + height + z * .04, width * .58, z * .095, '#343c3336');
    rounded(context, x, y + height - .06*z, width, .12*z, .025*z, '#6a493b');
    rounded(context, x + .04*z, y + height, width - .08*z, .04*z, .02*z, '#d3ab77');
  }

  function booth(context, center, floor, z, theme, opening, bright) {
    const w = 1.50 * z;
    const h = 2.13 * z;
    const x = center - w / 2;
    const top = floor - h;
    const edges = theme === red ? ['#793333', '#bd5b4c', '#db8671', '#7b2e37'] : ['#344863', '#5e7e9d', '#82a0ae', '#354b74'];
    ground(context, x, top, w, h, z);
    rounded(context, x + .045*z, top + .09*z, w, h - .1*z, .05*z, edges[0]);
    rounded(context, x, top, w, h, .045*z, edges[1]);
    rounded(context, x + .10*z, top + .52*z, w - .28*z, h - .60*z, .045*z, '#332c43');
    rounded(context, x + .20*z, top + 1.78*z, w - .50*z, .12*z, .035*z, '#a18670');
    rounded(context, x + .15*z, top + 1.90*z, w - .36*z, .06*z, .025*z, '#554056');
    context.save();
    const curtainW = (w - .28*z) * Math.max(.19, 1 - opening * .73);
    context.beginPath();
    context.roundRect(x + .1*z, top + .49*z, w - .28*z, h - .55*z, .04*z);
    context.clip();
    const silk = context.createLinearGradient(x + .1*z, 0, x + .1*z + curtainW, 0);
    for (const [stop, color] of [[0, edges[3]], [.17, edges[2]], [.30, theme], [.48, edges[2]], [.59, theme], [.77, edges[2]], [1, edges[3]]]) silk.addColorStop(stop, color);
    context.fillStyle = silk;
    const swing = Math.sin(lastStageTime * 2.3) * z * .006;
    context.beginPath();
    context.moveTo(x + .09*z, top + .49*z);
    context.lineTo(x + .10*z + curtainW, top + .49*z);
    context.quadraticCurveTo(x + .09*z + curtainW + swing, floor - .54*z, x + .13*z + curtainW + swing, floor - .12*z);
    context.quadraticCurveTo(x + curtainW*.5, floor - .05*z, x + .07*z, floor - .13*z);
    context.closePath();
    context.fill();
    context.restore();
    rounded(context, x - .085*z, top - .055*z, w + .17*z, .18*z, .04*z, edges[0]);
    rounded(context, x - .065*z, top - .062*z, w + .13*z, .07*z, .025*z, edges[2]);
    rounded(context, x + .23*z, top + .18*z, w - .47*z, .24*z, .035*z, '#f2dcb1');
    text(context, 'FOTO', center, top + .305*z, .125*z, edges[0], 'Georgia', 800);
    for (let n = 0; n < 7; n++) {
      rounded(context, x + (.13 + .19*n)*z, top + .452*z, .135*z, .061*z, .02*z, n % 2 ? edges[2] : '#ffdb87');
    }
    rounded(context, x + w - .145*z, top + .91*z, .095*z, .24*z, .026*z, '#d7b37e');
    rounded(context, x + w - .114*z, top + .968*z, .031*z, .085*z, .008*z, '#3e3435');
    rounded(context, x + w - .16*z, top + 1.43*z, .12*z, .06*z, .015*z, '#4e3539');
    if (bright) {
      const glow = context.createRadialGradient(center, top + .74*z, 0, center, top + .74*z, .95*z);
      glow.addColorStop(0, `rgba(255,252,221,${Math.min(.9, bright)})`);
      glow.addColorStop(1, 'rgba(255,252,221,0)');
      context.fillStyle = glow;
      context.fillRect(center - z, top + .1*z, 2*z, 1.6*z);
    }
  }

  function chair(context, x, y, size, tilt = 0) {
    context.save();
    context.translate(x, y);
    context.rotate(tilt);
    path(context, '#6d4931', .085*size, [[-.28*size,.05*size],[-.25*size,-.67*size],[-.23*size,-1.05*size]]);
    path(context, '#6d4931', .085*size, [[.26*size,.04*size],[.24*size,-.51*size],[.27*size,-1.03*size]]);
    rounded(context, -.32*size, -.96*size, .64*size, .25*size, .055*size, '#ae7c50');
    rounded(context, -.36*size, -.55*size, .72*size, .145*size, .03*size, '#c09058');
    path(context, '#c9985d', .031*size, [[-.26*size,-.89*size],[.24*size,-.88*size]]);
    context.restore();
  }

  function shoePair(context, x, y, size) {
    for (const delta of [-.11, .16]) {
      oval(context, x + delta*size, y, .185*size, .078*size, '#d18e47', .12);
      rounded(context, x + (delta-.1)*size, y + .033*size, .26*size, .042*size, .018*size, paper);
      path(context, paper, .017*size, [[x+(delta-.03)*size,y-.03*size],[x+(delta+.05)*size,y-.02*size]]);
    }
  }

  function camera(context, x, y, size) {
    rounded(context, x-.36*size, y-.23*size, .72*size, .46*size, .058*size, '#484858');
    rounded(context, x-.26*size, y-.31*size, .19*size, .10*size, .02*size, '#555364');
    rounded(context, x-.34*size, y-.17*size, .68*size, .16*size, .025*size, '#a49a83');
    oval(context, x+.06*size, y+.025*size, .17*size, .17*size, '#292f43');
    oval(context, x+.06*size, y+.025*size, .116*size, .116*size, '#63878f');
    oval(context, x+.03*size, y-.01*size, .041*size, .033*size, '#bbd5d8');
  }

  function peopleInPhoto(context, x, y, w, h, names) {
    const host = window.__film;
    for (const [i, name] of names.entries()) {
      const actor = host?.A?.[name];
      const cx = x + w * (i + .5) / names.length;
      const slot = Math.min(w * .74, w / names.length * 1.36);
      if (actor?.clean) {
        const characterH = h * (name === 'mia' ? .74 : .91);
        context.drawImage(actor.cv, cx - slot/2, y + h - characterH, slot, characterH);
      } else {
        oval(context, cx, y + .4*h, slot*.16, h*.13, '#e1aa82');
        rounded(context, cx-slot*.22, y+.54*h, slot*.44, h*.45, slot*.08,
                {lena:'#506087', mia:'#b6748e', opa:'#797966', berger:'#535260'}[name]);
      }
    }
  }

  function photo(context, x, y, w, h, subject, angle = 0, lit = false) {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    rounded(context, -w/2 + 2, -h/2 + 4, w, h, .025*w, '#27343a51');
    rounded(context, -w/2, -h/2, w, h, .025*w, lit ? '#ffe395' : paper);
    const inset = .075*w;
    const px = -w/2 + inset, py = -h/2 + inset, pw = w - 2*inset, ph = h - .30*w;
    rounded(context, px, py, pw, ph, .02*w, '#b9c5be');
    context.save();
    context.beginPath(); context.rect(px, py, pw, ph); context.clip();
    rounded(context, px, py + ph*.67, pw, ph*.34, 0, '#b49478');
    if (subject === 'chair') chair(context, 0, py+ph*.88, w*.46);
    if (subject === 'camera') camera(context, 0, py+ph*.47, w*.7);
    if (subject === 'shoes') shoePair(context, 0, py+ph*.67, w*.8);
    if (subject === 'mia') peopleInPhoto(context, px, py, pw, ph, ['mia']);
    if (subject === 'pair') peopleInPhoto(context, px, py, pw, ph, ['lena','mia']);
    if (subject === 'opa') peopleInPhoto(context, px, py, pw, ph, ['opa']);
    if (subject === 'lena') peopleInPhoto(context, px, py, pw, ph, ['lena']);
    if (subject === 'attendants') peopleInPhoto(context, px, py, pw, ph, ['berger','lena']);
    if (subject === 'group') {
      peopleInPhoto(context, px, py, pw, ph, ['lena','mia','opa']);
      chair(context, px + pw*.64, py + ph*.94, .18*ph);
    }
    context.restore();
    context.restore();
  }

  function label(context, value, x, y, z, gold = false) {
    context.font = `700 ${.13*z}px Inter, system-ui`;
    const w = Math.max(.34*z, context.measureText(value).width + .20*z);
    rounded(context, x - w/2 + 1, y - .115*z + 3, w, .23*z, .045*z, '#35312844');
    rounded(context, x - w/2, y - .115*z, w, .23*z, .045*z, gold ? '#ffdf84' : paper);
    text(context, value, x, y, .13*z);
  }

  function outline(context, x, y, rx, ry, color) {
    context.strokeStyle = color;
    context.lineWidth = Math.max(2, state.cam.z*.024);
    context.beginPath();
    context.ellipse(x, y, rx, ry, 0, 0, Math.PI*2);
    context.stroke();
  }

  function strip(context, x, y, z) {
    const total = 10, w = .315*z, gap = .038*z;
    const left = x - (w + gap) * (total - 1) / 2;
    rounded(context, left - .20*z, y - .27*z, .40*z + (total-1)*(w+gap), .53*z, .065*z, '#925f4a');
    rounded(context, left - .185*z, y - .244*z, .37*z + (total-1)*(w+gap), .48*z, .05*z, '#e4baa2');
    const subjects = ['opa','lena','attendants','lena','chair','shoes','camera','pair','pair','group'];
    for (let i = 0; i < total; i++) {
      const at = left + i*(w+gap);
      if (state.printMask & (1 << i)) photo(context, at, y, w, .41*z, subjects[i], 0, i === state.developPrint-1);
      else rounded(context, at - w/2, y - .204*z, w, .405*z, .025*z, '#875c5370');
    }
  }

  function foregroundDetail(context, X, floor, z) {
    const mid = X(0);
    const role = state.role;
    const detail = state.detail;
    const showForms = state.mode !== 'practice' || state.reveal;
    const left = X(-1.40), right = X(1.1);
    const stageMid = floor - .76*z;
    if (state.mode === 'practice' && !state.finale) strip(context, mid, floor + .22*z, z);
    if (detail === 'speaker' || detail === 'tag' || detail === 'listen' || detail === 'badge' || detail === 'absent' || detail === 'third') {
      const roles = {1:['ich',.77],2:['du',.78],3:['ich',-1.61],4:['wir',.12],5:['du',-1.60],6:['ihr',-.98],7:['Sie',1.78],8:['er',1.78],9:['sie',-1.61],10:['sie',-.72]};
      const value = roles[role];
      if (value && showForms) label(context, value[0], X(value[1]), floor - .23*z, z, Boolean(state.retry));
      if (value && !showForms && state.retry) outline(context, X(value[1]), floor - .55*z, .32*z,.58*z,'#f9d378');
      if (detail === 'badge') {
        label(context, artWord("ad10e65eacb"), X(1.73), floor - 1.03*z, z);
        oval(context, X(1.73)-.085*z, floor-.88*z, .039*z,.058*z, red);
        oval(context, X(1.73)+.085*z, floor-.88*z, .039*z,.058*z, blue);
        if (state.pretend) label(context, artWord("a1376811f54"), X(1.88), floor - .52*z, z);
      }
      if (detail === 'listen') path(context, '#f8d676', .025*z,
        [[X(-.47),floor-.57*z],[X(-.73),floor-.54*z],[X(role===6?-.82:-1.4),floor-.48*z]]);
    }
    if (detail === 'chair' && state.chair) {
      const progress = Math.max(0, state.chair - 1);
      const bounce = Math.abs(Math.sin(progress * Math.PI * 4));
      chair(context, X(.82 + .52*progress), floor - .02*z - Math.sin(progress*Math.PI)*bounce*.09*z, .56*z,
            Math.sin(progress*Math.PI*4)*.14);
      if (state.retry) outline(context, X(1.35), floor - .25*z, .31*z,.34*z,'#f9d378');
    }
    if (detail === 'camera') {
      camera(context, right, stageMid, .68*z);
      photo(context, right + .28*z, stageMid + .32*z, .36*z, .45*z, 'camera', .12);
    }
    if (detail === 'photo' || detail === 'empty') {
      const stretch = .88 + .21 * Math.max(0, state.photo - 1);
      photo(context, right + .16*z, stageMid + .05*z, .61*z*stretch, .72*z*stretch,
            detail === 'empty' ? 'chair' : 'camera', state.photo > 1 ? -.085 : .05, Boolean(state.retry));
    }
    if (detail === 'shoes') {
      shoePair(context, right - .17*z, floor - .04*z, .74*z);
      if (state.retry) outline(context, right - .17*z, floor - .06*z, .42*z,.17*z,'#f9d378');
    }
    if (detail === 'contact') {
      const subjects = ['lena','pair','attendants','attendants'];
      for (let n = 0; n < 4; n++) {
        photo(context, mid + (n-1.5)*.76*z, floor - .22*z, .66*z, .70*z, subjects[n], (n-1.5)*.035, role === n+1);
      }
    }
    if (detail === 'group') {
      const full = role===10;
      outline(context, X(full?-.55:-1.04), floor - .59*z, (full?1.13:.69)*z,.64*z, '#f9d378');
      if (showForms) label(context, full ? 'wir' : 'ihr', X(-.72), floor-.11*z, z, true);
    }
    if (detail === 'testprint') {
      photo(context, X(.92), floor-.65*z, .71*z,.79*z,'pair',.08);
      label(context, ['','sie','ihr','wir'][role] || 'sie', X(.90), floor-.20*z, z, true);
    }
    if (detail === 'memory') {
      const labels = ['ich','du','er'];
      const positions = [.61,-.66,-1.65];
      for (let n = 0; n < Math.min(role, 3); n++) {
        label(context, labels[n], X(positions[n]), floor-.24*z, z, n === role-1);
      }
      const route = role===1 ? [[X(.62),floor-.47*z],[X(.70),floor-.68*z],[X(.5),floor-.73*z],[X(.40),floor-.58*z],[X(.62),floor-.47*z]] :
        role===2 ? [[X(.61),floor-.66*z],[X(-.63),floor-.61*z],[X(-.51),floor-.56*z]] :
        [[X(.62),floor-.65*z],[X(.28),floor-.61*z],[X(.04),floor-.47*z],[X(-.28),floor-.47*z]];
      path(context, '#eac364', .036*z, route);
      if (role===3) photo(context, X(-.21), floor-.57*z, .46*z,.53*z,'opa',.08);
    }
    if (detail === 'girl') {
      photo(context, X(.99), stageMid + .11*z, .80*z,.91*z,'mia',.045,true);
      label(context, role===1?artWord("a2b62d927a6"):artWord("ac0ba7d66af"), X(.99), floor-.13*z, z, true);
    }
    if (state.question && !state.finale) label(context, '?', X(.20), floor - .36*z, z, true);
    if (state.token) {
      oval(context, X(1.56), floor-.83*z, .092*z,.092*z, '#8e6636');
      oval(context, X(1.56), floor-.852*z, .078*z,.078*z, warm);
      text(context, '1', X(1.56), floor-.850*z, .085*z, '#886439');
    }
    if (state.finale) photo(context, mid, floor-.89*z, 2.28*z, 1.80*z, 'group', -.035, true);
  }

  village.draw = (time, dt) => {
    lastStageTime = time;
    villageDraw(time, dt);
    const z = state.cam.z;
    const X = x => state.W/2 + (x - state.cam.x)*z;
    const floor = state.gy + .035*z;
    const c = background.getContext('2d');
    c.save();
    c.setTransform(state.dpr,0,0,state.dpr,0,0);
    const y = floor + .47*z;
    c.fillStyle = '#a1886e';
    c.beginPath(); c.moveTo(X(-3.2),y); c.lineTo(X(-2.5),floor-.19*z);
    c.lineTo(X(2.7),floor-.22*z); c.lineTo(X(3.4),y); c.closePath(); c.fill();
    path(c,'#d1b58b',.018*z,[[X(-3.2),y],[X(-2.5),floor-.19*z],[X(2.7),floor-.22*z],[X(3.4),y]]);
    for (let n = -3; n < 4; n++) {
      path(c, '#795f4d5c', .012*z, [[X(n*.70),floor-.16*z],[X(n*.88),y]]);
    }
    booth(c, X(-1.10), floor - .10*z, z, red, Number(state.curtain)||0, 0);
    booth(c, X(.93), floor - .10*z, z, blue, .12, Number(state.flash)||0);
    if (state.coin > 0) {
      oval(c,X(-.49)-state.coin*.09*z,floor-1.22*z-state.coin*.18*z,.064*z,.064*z,warm);
    }
    const buttonX = Number.isFinite(state.button) ? state.button : .75;
    const cable = Number(state.cable) || 0;
    c.strokeStyle = '#466ea0'; c.lineWidth = .038*z; c.lineCap='round';
    c.beginPath(); c.moveTo(X(.35),floor-.12*z);
    c.bezierCurveTo(X(-.24-cable),floor+.25*z,X(-.38-cable*.4),floor-.25*z,X(buttonX),floor-.57*z);
    c.stroke();
    if (cable < .4) {
      outline(c,X(-.40),floor+.035*z,.21*z,.068*z,'#537faf');
      outline(c,X(-.44),floor+.047*z,.16*z,.052*z,'#537faf');
    }
    c.restore();
    const f = foreground.getContext('2d');
    f.save();
    f.setTransform(state.dpr,0,0,state.dpr,0,0);
    f.clearRect(0, 0, state.W, state.H);
    if (!state.finale) {
      if (sceneryOnly) {
        // The closing scene has no operator holding the shutter release.
        rounded(f,X(buttonX)-.021*z,floor-.54*z,.042*z,.56*z,.01*z,'#46516b');
        oval(f,X(buttonX),floor+.018*z,.15*z,.032*z,'#3d475d');
      }
      rounded(f,X(buttonX)-.064*z,floor-.64*z,.13*z,.15*z,.025*z,'#2d456f');
      oval(f,X(buttonX),floor-.593*z,.038*z,.038*z,'#b0caed');
    }
    if(!sceneryOnly)foregroundDetail(f,X,floor,z);
    if (state.flash > 0) {
      f.fillStyle=`rgba(255,251,226,${Math.min(.41,state.flash*.41)})`;
      f.fillRect(0,0,state.W,state.H);
    }
    f.restore();
  };
  return village;
}

function a1Kitchen(d,s,t){
  const {box,dot,line,shape,label,at,table,clock,apron,drum,pot,carrot,tag,card,photo,shoe,book}=d;
  const f=s.focus, practice=s.mode==='practice', finish=s.finale;
  // Wool aprons on brass pegs, a working kitchen and the neighbouring dance room.
  box(1.58,-2.20,1.22,1.92,'#8d6759',.07);box(1.70,-2.08,.98,1.67,'#594b59',.045);
  const doorOpen=f==='dance'||finish;
  box(1.75,-2.03,.88,1.60,doorOpen?'#b68b72':'#a07b6a',.05);
  if(doorOpen){a1Garland(d,1.74,2.62,-1.94,t);at(2.18,-.49,.69,()=>drum(t));}
  else{box(1.94,-1.84,.5,.41,'#b6c3ae',.04);line('#e2ca9c',.037,[2.19,-1.82],[2.19,-1.43]);dot(2.48,-1.13,.063,.064,'#d7b47c');}
  at(2.22,-2.29,.76,()=>clock(7,finish?60:50));
  box(-1.25,-1.94,2.5,.105,'#996c52',.034);
  for(let i=0;i<6;i++){
    const col=i%3, row=i>2?1:0, x=-.8+.8*col, y=-1.24+row*.68;

    const isSolved=Boolean(s.printMask & (1<<i)), lift=(isSolved&&practice?Math.min(.12,s.motion*.11):0);
    const frm=practice?(isSolved?['ich','du','er/sie/es','wir','ihr','sie/Sie'][i]:''): f==='apron'||f==='guest'?['ich','du','er/sie/es','wir','ihr','sie/Sie'][i]:'';
    line('#956742',.024,[x,-1.85+row*.67],[x,y-lift-.51]);
    dot(x,y-lift-.51,.035,.036,'#d8bd7d');
    at(x,y-lift,.57,()=>apron(['#a56d72','#7e9c8e','#7393a1','#b48a64','#8d7390','#b1847b'][i],frm),Math.sin(t*2+i)*.036+(lift?-Math.sin(t*9)*.12:0));
  }
  at(-.42,.075,1,()=>table(1.78,.69));
  at(-.43,-.611,.94,()=>pot(t,!['recipe','clock','order-slip'].includes(f)));
  if(f==='carrot'){
    const bounce=Math.abs(Math.sin(s.motion*3*Math.PI))*(1-s.motion);
    at(-.43+.10*bounce,-1.10-.16*bounce,.71,carrot,.22*bounce);
  }
  if(['recipe','nametags','order-slip','guest','clock','window','question','door','hike','shoe','drum','dance','spoons','ticket'].includes(f)){
    at(.93,-.015,.83,()=>table(.78,.81));
    const y=-.70;
    if(f==='recipe'){at(.93,y,.82,()=>book('#728c70',true));tag('koch',.94,y-.38,.52);}
    if(f==='clock')at(.93,y,.68,()=>clock(7,50+Math.floor(9*s.motion)));
    if(f==='order-slip'){for(let i=0;i<3;i++)card(.53+.271*i,y-.31+.021*sinPhase(t+i),.239,.30,'#fae3b4');}
    if(f==='ticket')at(.99,y,.85,()=>d.ticket('1',.61));
    if(f==='shoe'||f==='dance')at(.93,y,.71,shoe,Math.sin(t*8)*.13);
    if(f==='drum')at(.96,y,.8,()=>drum(t));
    if(f==='hike')at(.96,y,.86,()=>photo(()=>a1PhotoPeople(d,2)));
    if(f==='nametags'||f==='guest')for(let i=0;i<3;i++)at(.68+i*.23,y,.55,()=>d.ticket(null,.32));
    if(f==='window'){line('#d9ba92',.04,[-2.5,-2.38],[-2.81,-2.19],[-2.81,-1.21],[-2.5,-1.44]);}
    if(f==='question'||f==='door')tag('?',2.17,-1.37,.37,'#e5c07b');
    if(f==='spoons'||f==='dance')for(let i=0;i<(finish?3:2);i++){const X=.7+.21*i, a=Math.sin(t*7+i)*.13;line('#b88b5e',.04,[X,y],[X+a,y-.295]);dot(X+a,y-.34,.067,.093,'#cd9e6a',a);}
  }
  if(finish||f==='dance')for(let i=0;i<3;i++){const x=-.97+i*.94;at(x,-.72,.75,d.plate);at(x,-.76,.64,()=>d.cup('#a9afa0',true));}
}
function sinPhase(t){return Math.sin(t*2.3);}

function a1Breakfast(d,s,t){
  const {box,dot,line,shape,label,at,table,chair,cup,glass,plate,roll,clock,tag,card,photo,balloon,cake,heart,book}=d;
  const f=s.focus, open=s.mode==='practice'?Boolean(s.finale):Boolean(s.partyOpen)||['birthday','balloon','reserve-full','roll-finale'].includes(f), finish=s.finale;
  at(.22,-.17,1.02,()=>table(2.10,.72,true));
  if(open){a1Garland(d,-1.67,1.64,-2.24,t);for(let i=0;i<3;i++)at(-.98+i*.93,-.33,.74,()=>a1PhotoPeople(d,5));}
  a1Screen(d,.18,-.11,1.11,open?.91*s.motion:0,true);
  if(!open&&['screen','guests','jug','candle'].includes(f))for(let i=0;i<8;i++){const x=-.67+i*.239;at(x,-.08,.15,d.shoe);}
  at(2.20,-1.81,.77,()=>clock(open?8:7,open?0:45));
  at(-1.34,-.004,.81,chair);at(1.32,-.02,.8,chair);
  at(.04,.105,.89,()=>table(1.65,.59,true));
  const setting=['reservation','reserve-full','screen','guests','napkin'].includes(f);
  if(setting){
    at(-.4,-.42,.84,plate);
    at(.42,-.42,.76,()=>cup('#7c9e99'));
  }
  if(['reservation','reserve-full'].includes(f)){
    // The tent card sits in a brass holder. Keep the covered digits separate from the label.
    dot(0,-.427,.131,.027,'#876240');
    box(-.018,-.782,.036,.355,'#c59a56');
    card(-.43,-1.10,.86,.38,'#efdaad',(X,Y)=>{
      label(artWord("a6d84e52ac7"),X,Y-.068,.107);
      label(open?artWord("a45c3d7acfc"):'Personen',X+(open?0:.071),Y+.07,.101);
      if(!open)box(X-.344,Y+.013,.124,.113,'#d9ab85',.018);
    });
    at(-.4,-.446,.76,roll);
  } else if(['cup','emptycup','heart','order-slip','party-photo','wallet','jug','hands','jumper','calendar','napkin','candle','balloon','birthday','rolls','roll-finale'].includes(f)){
    const x=0,y=-.425;
    if(f==='heart')at(x,y,.82,heart);
    if(f==='cup')at(x,y,.94,()=>cup('#9ca89a',true));
    if(f==='emptycup'){
      // Pivot about the rim so the inverted cup rests on the cloth.
      at(x,y-.235,.94,()=>cup('#9ca89a',false),Math.PI);
    }
    if(f==='jumper'){shape('#9ab09b',[-.27,y], [.26,y],[.24,y-.47],[.09,y-.59],[-.084,y-.59],[-.24,y-.46]);tag('müde',0,y-.33,.41);}
    if(f==='hands'){dot(-.194,y-.13,.15,.075,'#d8a682',-.27);dot(.192,y-.13,.15,.075,'#d8a682',.27);at(0,y-.10,.60,()=>glass(false));}
    if(f==='jug'){at(0,y,1,glass);at(-.31,y,.65,glass);at(.31,y,.65,glass);}
    if(f==='order-slip')card(-.34,y-.395,.68,.40,'#efdaad',()=>at(.0,y-.04,.74,()=>cup('#6d8b8b',false)));
    if(f==='party-photo'||f==='wallet')for(let i=0;i<(f==='wallet'?3:1);i++)at((i-1)*.40,y,.69,()=>photo(()=>a1PhotoPeople(d,f==='party-photo'?3:1)),.085*i);
    if(f==='calendar')a1Notice(d,0,y,artWord("aee17b16574"),'');
    if(f==='napkin')shape('#fff6df',[-.27,y+.019],[.24,y],[.13,y-.29+sinPhase(t*5)*.07],[-.23,y-.23]);
    if(f==='candle'||f==='birthday'||f==='balloon')at(0,y,1.04,()=>cake(t,0,false));
    if(f==='birthday'||f==='balloon')at(1.04,-.61,.85,()=>balloon(t));
    if(f==='rolls'||finish)for(let i=0;i<9;i++)at((i%5-2)*.233,y-Math.floor(i/5)*.076,.61,roll);
    if(finish){at(0,y-.16,1.39,roll);at(-.88,-.25,.83,()=>balloon(t,'#77989b'));at(1.08,-.25,.75,()=>balloon(t,'#b96875'));}
  }
}

function a1Bicycle(d,s,t){
  const {box,dot,line,shape,label,at,tag,card,book,bike,cake,wheel,cherry,flower,clock}=d;
  const f=s.focus, practice=s.mode==='practice', finish=s.finale;
  const party=['gate','pram','cake-table','biscuits','tandem','cherry','cherry-finale'].includes(f);
  a1Shop(d,-2.20,-.22,1.29,1.89,'#dcba92',artWord("a44ad852dfb"));at(-2.20,-2.21,.64,()=>clock(11,0));
  if(party){a1Garland(d,-1.49,2.86,-2.08,t);line('#929373',.047,[2.11,-1.62],[2.11,-.18]);line('#929373',.047,[2.67,-1.62],[2.67,-.18]);
    for(let i=0;i<8;i++)flower(2.07+i*.088,-1.65-.09*Math.sin(i*.7),.045,i%2?'#baa1a1':'#e0b67b');}
  else {line('#ad8f70',.035,[1.25,-.25],[2.30,-.72],[3.08,-1.33]);for(let i=0;i<6;i++)line('#bca488',.055,[1.75+i*.15,-.39-i*.11],[1.98+i*.15,-.39-i*.11]);}
  if(f==='rail'){
    at(.89+.28*s.motion,-.50,.83,()=>d.train('#7e9b9c',.28*s.motion/(.83*.099)));
    line('#9c6857',.073,[1.52,-1.02],[2.57,-.71]);box(1.47,-1.017,.105,.791,'#977659',.025);
  }
  const riding=f==='steps'||f==='bike', wheelTime=riding?.36*s.motion/(1.12*.255):0;
  const x=riding?-.27+.36*s.motion:-.18;
  at(x,-.015,1.12,()=>bike(wheelTime,'cargo'));
  if(!party||f==='cake')at(x+.69,-.72,.59,()=>cake(t,4,true));
  if(f==='helmet'){
    dot(.04,-1.14,.22,.17,'#8f6972');box(-.177,-1.19,.428,.098,'#b58389',.048);
    line('#6e5961',.026,[-.119,-1.09],[-.149,-.945],[.152,-.944],[.163,-1.089]);
    dot(.142,-.958,.04,.045,'#b89663');
  }
  if(f==='dots'||f==='vowels'){
    const rise=.16+.22*s.motion;
    for(const a of [-.074,.074])dot(x+.45+a,-1.30-rise+sinPhase(t*2)*.032,.041,.041,'#d27468');
    tag(f==='dots'?artWord("a5030ce61f2"):artWord("ace732322a8"),x+.45,-1.45-rise,.89);
  }
  if(f==='strap')line('#6b5661',.041,[.09,-.77],[.52,-1.15],[.77,-.78]);
  if(f==='label'||f==='dictionary'){
    if(f==='label')card(.0,-1.13,.84,.43,'#f2dca7',(X,Y)=>{label(artWord("a8abd9af48e"),X,Y-.052,.102);line('#9c7c69',.018,[X-.22,Y+.078],[X+.23,Y+.078]);});
    else at(.47,-.10,1.1,()=>book('#7b9287',true));
  }
  if(f==='steps')at(1.82,-.55,.72,()=>d.arrow(-.30,.10,.37,-.29));
  if(f==='redfaces'){dot(-.57,-1.26,.073,.052,'#d5796f8c');dot(.53,-1.31,.08,.055,'#d5796f8c');}
  if(party){
    at(.86,-.065,.95,()=>d.table(1.39,.72,true));
    at(.80,-.75,.9,()=>cake(t,practice?Math.min(10,s.prints):6,true));
    if(f==='pram'){
      at(1.82,0,.72,()=>{wheel(-.23,-.08,.09,0);wheel(.21,-.08,.09,0);box(-.36,-.46,.67,.28,'#8c899f',.09);dot(-.15,-.45,.204,.16,'#b2a3a4');});
    }
    if(f==='biscuits')for(let i=0;i<4;i++)at(.47+i*.21,-.70,.72,d.roll);
  }
  if(f==='tandem'||f==='cherry'||finish||practice){
    const progress=finish?1:practice?s.prints/10:s.motion*.25;
    at(-.63+progress*1.58,.13,.62,()=>{
      bike(progress*1.58/(.62*.255),'tandem');
      for(const x of [-.34,-.085]){
        dot(x,-.94,.075,.073,'#f0ca99');box(x-.072,-.896,.135,.219,x<-.2?'#668b8c':'#ae6c77',.041);
        if(!practice)tag(x<-.2?'du':'er/sie/es',x,-1.11,x<-.2?.34:.68);
      }
    });
    if(finish){at(1.54,.11,1.05,cherry);line('#f0d0a2',.029,[1.62,-.031],[1.67,-.205]);}
  }
}

function a1Station(d,s,t){
  const {box,dot,line,shape,label,at,tag,ticket,card,photo,clock,suitcase,train,car,dog,arrow}=d;
  const f=s.focus, finish=s.finale, practice=s.mode==='practice';
  a1Shop(d,1.54,-.30,2.47,1.67,'#c7b590',artWord("a675d74d435"));
  box(-2.02,-1.31,.37,.96,'#6b8e94',.045);box(-1.986,-1.22,.301,.28,'#c1d7ce',.026);box(-1.972,-.772,.254,.174,'#d2be97',.013);
  at(.89,-2.14,.76,()=>clock(f==='clock'||f==='arrive'||f==='watch'?3:2,f==='watch'?5:f==='arrive'?0:55));
  if(f==='announcement'||f==='visitors'){
    line('#6a6567',.052,[-1.06,-.15],[-1.06,-1.905]);shape('#485b67',[-1.075,-1.839],[-.782,-1.747],[-.782,-1.977],[-1.075,-1.905]);
    if(f==='announcement')for(let i=0;i<3;i++){const x=-.68+i*.13;d.curve('#f9e1ae9b',.021,[x,-2.01],[x+.12,-1.94],[x+.065,-1.80],[x,-1.73]);}
    if(f==='announcement'){shape('#d2ab69',[-2.89,-.105],[-2.71,-.53],[-2.52,-.105]);box(-2.83,-.29,.25,.052,creamOf(d),.008);}
  }
  if(['rail','arrive','map','route','carriages'].includes(f))at(-1.1+(f==='rail'?s.motion*.60:0),-.28,.78,()=>train('#6b8c88',f==='rail'?.60*s.motion/(.78*.099):0));
  if(['luggage','arrow','reverse-arrow','call','visitors','dog','collar','bello','dog-finale'].includes(f)){
    at(.31,-.014,1.08,()=>suitcase('#9b705b'));
    if(f==='arrow'||f==='reverse-arrow'||f==='call'){
      card(-1.12,-1.10,2.20,.59,'#efd6a7',(X,Y)=>{at(X-.63,Y+.18,.75,()=>a1PhotoPeople(d,1));at(X+.63,Y+.19,.56,suitcase);arrow(f==='reverse-arrow'?X+.29:X-.31,Y,f==='reverse-arrow'?X-.3:X+.30,Y);});
    }
    if(f==='visitors')at(-.22,-.13,.98,()=>photo(()=>a1PhotoPeople(d,3)));
    const dogX=.34+.61*s.motion+sinPhase(t)*.035;
    if(['dog','collar','bello','dog-finale'].includes(f))at(dogX,-.075,1.2,()=>dog(t));
    if(f==='collar'||f==='bello'||finish)tag(f==='collar'?'?':'Bello',dogX+.32,-.43,.54,'#d9bf8b');
  }
  if(['map','route','watch','clock','clock-face','today','rail','rolls','jug','price','ticket','punch','carriages'].includes(f)){
    at(0,.02,.79,()=>d.table(1.78,.63));
    const y=-.49;
    if(f==='map'||f==='route')card(-.69,y-.69,1.37,.68,'#f2d9ad',(X,Y)=>{
      line('#638b87',.026,[X-.53,Y+.14],[X-.05,Y-.05],[X+.52,Y-.13]);
      ['Salzburg','Linz','Wien'].forEach((name,i)=>{const px=X+(i-1)*.52,py=Y+.11-i*.12;dot(px,py,.061,.061,i===1?'#bd6d68':'#71948a');label(name,px,py+.113,.091);});
      dot(X-.52+s.motion*1.03,Y+.1-s.motion*.245,.037,.037,'#ffd788');
    });
    if(f==='carriages')at(0,y,.65,()=>d.keys([artWord("af61fcd5e9f"),'kommt','ihr?'],1,1,s.motion>.5?1:0));
    if(f==='clock'||f==='clock-face'||f==='watch'||f==='today')at(0,y,.82,()=>clock(3,f==='watch'?5:0));
    if(f==='rolls'||f==='jug'){
      for(let i=0;i<3;i++)at(-.44+i*.26,y,.76,d.roll);
      at(.43,y,.75,d.glass);
    }
    if(f==='price')at(0,y,.78,()=>ticket('5 €',.74));
    if(f==='ticket'||f==='punch'){
      at(0,y,1.07,()=>ticket(null,1.01));
      for(let i=0;i<3;i++)dot(-.27+i*.224,y-.165,.057,.053,s.motion>i*.31?'#7a9492':'#dac7a1');
    }
  }
  if(finish){at(-.56,-.21,1.05,()=>ticket(null,.88));for(let i=0;i<5;i++)dot(-.86+i*.12,-.353,.037,.032,'#91a292');}
}
function creamOf(d){return d.cream;}

function a1Ferry(d,s,t){
  const {box,dot,line,shape,label,tag,at,clock,chair,ferry,hat,ticket,bike,card,arrow}=d;
  const f=s.focus, finish=s.finale, practice=s.mode==='practice';
  box(1.20,-1.80,1.42,1.53,'#b58b70',.05);box(1.32,-1.57,1.17,.775,'#698b92',.043);box(1.41,-1.51,1.0,.60,'#a7c3be',.031);
  box(1.12,-1.85,1.57,.112,'#855f55',.032);box(1.17,-.85,1.55,.14,'#c7a17b',.033);
  at(1.88,-1.95,.68,()=>clock(4,finish?0:59));
  at(-1.40-(finish?1.14*s.motion:0),-.38,1.02,()=>ferry(t));
  const gate= ['gate','post','mooring','bell','request','bell-catch'].includes(f);
  for(const x of [-.85,.68]){box(x-.053,-.95,.107,.91,'#997454',.022);dot(x,-.94,.095,.040,'#d1a26c');}
  const rotate=gate?Math.cos(Math.PI*s.motion):1;
  const end=-.11+.78*rotate;
  if(gate||practice){line('#9c7655',.098,[-.83,-.66],[end,-.66]);line('#c49b6f',.027,[-.81,-.686],[end,-.686]);}
  if(f==='gate'||f==='mooring'||f==='post'){
    if(!practice){tag(rotate>0?'Du':'fährst',-.67,-.74,.44);tag(rotate>0?'fährst':'du',-.13,-.74,.48);tag(f==='post'?'zahlen':f==='mooring'?'ab':'mit',.68,-.96,.48);}
    if(f==='mooring')d.curve('#8b7154',.035,[.69,-.71],[.89,-.43],[.53,-.27],[.83,-.01]);
  }
  if(f==='boats'){
    at(-.66,-.36,.46,()=>ferry(t));at(.60,-.35,.45,()=>ferry(t));
    if(!practice){tag('JA',-.68,-.83,.35,'#d9dfae');tag('NEIN',.61,-.82,.44,'#e1b199');}
  }
  if(f==='seat')a1Notice(d,-.10,-.29,artWord("a04f3f4008a"),'');
  if(f==='window'||f==='bell-catch')box(1.40,-1.47,1.015,.195,'#dec4a0',.029);
  if(f==='timetable')a1Notice(d,.10,-.19,artWord("aa19a00788b"),'16:00');
  if(f==='card')at(.01,-.58,1.05,()=>ticket('€',.59,'#a4beb8'));
  if(['ticket','hat-ticket','doch','pocket'].includes(f)){
    at(.15,-.08,.92,hat,f==='hat-ticket'?-s.motion*.16:0);
    if(f!=='pocket')at(.36,-.19-.19*s.motion,.81,()=>ticket(f==='doch'&&!practice?'Doch':null,.60),-.19);
    else{shape('#8d7180',[-.18,-.08],[.23,-.10],[.2,-.46],[-.122,-.46]);line('#ba9ca1',.024,[-.12,-.44],[.18,-.44]);}
  }
  if(f==='sleep'){at(.12,-.25,1.39,()=>a1PhotoPeople(d,2));if(!practice)tag(artWord("ad059cef598"),.38,-.81,.46,'#d7c5a9');}
  if(f==='bell'||f==='bell-catch'||f==='request'){
    at(-.02,-.02,.86,()=>{dot(0,-.28,.135,.142,'#d3b172');box(-.143,-.252,.287,.051,'#c59b5d',.021);dot(0,-.165,.047,.041,'#ac8857');dot(0,-.435,.051,.044,'#d1a25f');});
  }
  if(f==='voice-map')card(-.65,-.80,1.3,.6,'#e7d0a5',(X,Y)=>{
    d.curve('#a17165',.03,[X-.48,Y+.1],[X-.12,Y+.13],[X+.16,Y-.08],[X+.51,Y-.16]);
    arrow(X+.13,Y+.1,X+.52,Y+.09,'#758c8d');
  });
  if(finish||f==='hat'||f==='hat-blow'||practice){
    const progress=finish?1:practice?Math.min(1,s.prints/10):s.motion*.69;
    const x=practice||finish?1.13-progress*1.88:-1.05+progress*1.87;
    at(x,-.02-Math.sin(progress*7)*.035,.73,hat,finish?-.06:progress*.42);
  }
  if(finish)at(1.4+s.motion*.54,.065,.71,()=>bike(.54*s.motion/(.71*.255),'tandem'));
  if(finish){const x=1.3-s.motion*1.10;line('#9b7954',.044,[x+.71,-.93],[x-.09,-.19]);d.curve('#69828a',.035,[x-.09,-.19],[x-.19,-.1],[x-.23,-.23],[x-.13,-.25]);}
}

function a1Piano(d,s,t){
  const {box,dot,line,shape,at,piano,keys,tag,card,book,clock,arrow}=d;
  const f=s.focus, finish=s.finale, practice=s.mode==='practice';
  a1Shop(d,-2.02,-.29,1.6,1.85,'#b7c3a7',artWord("ac35c72f12f"));a1Shop(d,2.07,-.29,1.58,1.86,'#ddba92',artWord("a44ad852dfb"));
  a1Notice(d,-1.73,-.51,artWord("a1fceb6625f"),'');at(2.12,-2.22,.59,()=>clock(f==='clock'?3:9,0));
  if(f==='school'||f==='gate'){box(-2.33,-.77,.366,.070,'#d9b789',.023);dot(-2.26,-.738,.034,.031,'#765849');}
  if(['ramp','wrong-arrow','booking-open','concert'].includes(f)){
    shape('#a58871',[.68,.029],[1.94,-.254],[2.30,-.252],[1.18,.051]);
    line('#dfbc87',.024,[.7,.026],[1.96,-.258]);
  }
  at(.32+(finish?s.motion*.53:0),.02,.83,()=>piano(false));
  if(['booking','booking-open','programme','music','concert','phone'].includes(f)){
    if(f==='phone'){box(.215,-1.03,.25,.16,'#526777',.028);box(.239,-1.016,.197,.121,'#b6d2d3',.012);}
    else if(f==='booking'||f==='booking-open'){
      card(-.14,-1.13,.82,.34,'#e9d6ac',(X,Y)=>{
        tag(f==='booking-open'?artWord("a99ba1c9622"):artWord("a4f81b2dd80"),X,Y,.71);
      });if(f==='booking')at(.60,-.824,.64,d.roll);
    }else at(.42,-.807,.80,()=>book('#a19484',true));
  }
  const phrase={keys:[artWord("a6341fe607f"),'kommt',artWord("a0be7f33989")],'key-blank':[artWord("ae787cd40d1"),'…',artWord("ae374ece1ec")],
    'key-swap':[artWord("a88fa333f1a"),'kommen','wir'],'key-place':[artWord("a274f259377"),'wartet','Mia'],
    'key-music':[artWord("a8151f65ce0"),'kenne','ich'],'key-question':['Wann','beginnt',artWord("a5afb4c02d7")],
    'hinge':['Aber','heute','ist',artWord("ac0886cab28")]};
  if(phrase[f]&&!practice){
    const trans=f==='key-swap'&&s.motion<.47?['Wir','kommen',artWord("ab5ea80660c")]:phrase[f];
    at(-.02,-.21,1.066,()=>keys(trans,1,f==='hinge'?2:1,Math.floor(s.motion*2.4)));
  }
  if(f==='wrong-arrow'){
    arrow(-.29,-.30,-1.41,-.36,'#b86968');arrow(.40,-.24,1.42,-.44,'#76917d');
  }
  if(f==='bus')at(-.54+s.motion*.33,-.177,.60,()=>{
    box(-.60,-.53,1.2,.46,'#739297',.08);box(-.50,-.44,1.01,.171,'#b9d9d5',.02);
    d.wheel(-.335,-.11,.111,t);d.wheel(.348,-.11,.111,t);
  });
  if(finish||f==='concert'){a1Garland(d,-1.34,2.65,-2.19,t);at(-.03,.042,.64,()=>d.table(.74,.48));for(let i=0;i<5;i++)dot(1.18+.23*i,-.22-Math.abs(sinPhase(t+i))*.30,.055,.047,'#faedd28b');}
}

function a1Picnic(d,s,t){
  const {box,dot,line,shape,at,chair,basket,apple,roll,cup,plate,car,house,book,card,tag,suitcase}=d;
  const f=s.focus, finish=s.finale;
  a1Shop(d,1.81,-.30,1.83,1.75,'#cab895',artWord("a9e275905db"));at(1.50,-.77,.70,()=>a1PhotoPeople(d,3));
  for(const x of [-2.48,-1.27])box(x,-1.54,.055,1.42,'#86614d',.02);
  box(-2.52,-1.62,1.31,.11,'#9f6d55',.021);
  for(let i=0;i<6;i++)shape(i%2?'#f3d7a5':'#af7470',[-2.55+.219*i,-1.57],[-2.33+.219*i,-1.57],[-2.35+.219*i,-1.32],[-2.57+.219*i,-1.32]);
  at(-.23,.073,1.13,()=>basket(f==='pockets'||f==='bags'||s.mode==='practice',5));
  at(.87,-.07,.84,()=>d.table(1.02,.63,true));
  const x=.88,y=-.585;
  if(f==='single'){at(x-.27,y,.58,cup);at(x,y,.78,roll);at(x+.265,y,.72,apple);}
  if(f==='apple'||f==='rolls'){
    for(let i=0;i<3;i++)at(x-.28+.29*i,y,.78,f==='apple'?apple:roll);
    if(f==='apple'&&s.mode!=='practice'){for(const a of [-.05,.06])dot(x+a,y-.30-s.motion*.14,.038,.038,'#8fa66e');}
  }
  if(f==='luggage')for(let i=0;i<2;i++)at(x-.2+i*.38,y,.55,suitcase);
  if(f==='bags')for(let i=0;i<2;i++)at(x-.2+i*.38,y,.55,()=>suitcase(i?'#9c7d98':'#748f8c'));
  if(['chairs','chair','picnic-table','choir-finale','singers'].includes(f)){
    for(let i=0;i<(f==='chair'?4:3);i++)at(.16+i*.43,.07,.70,chair);
    if(f==='singers'||finish)at(x,y,.94,()=>a1PhotoPeople(d,3));
    if(finish)for(let i=0;i<3;i++)at(x-.28+.25*i,y-.18,.64,roll,-.47+.2*i);
  }
  if(f==='houses'||f==='cars'){
    at(x,y,.72,()=>d.cake(t,2,false));
    for(let i=0;i<(f==='houses'?3:2);i++)at(x-.22+i*.23,y-.26,.31,f==='houses'?house:car);
  }
  if(f==='plates')for(let i=0;i<4;i++)at(x-.29+i*.19,y,.52,plate);
  if(f==='museum')for(let i=0;i<2;i++)at(x-.22+i*.44,y,.64,()=>{house('#d2bba7');for(const x of [-.2,0,.2])line('#f1dab0',.035,[x,-.49],[x,-.08]);});
  if(f==='flour')for(let i=0;i<2;i++){at(x-.22+i*.41,y,.66,()=>{d.dot(0,-.25,.24,.26,'#e1c08f');d.box(-.11,-.54,.22,.13,'#a68972',.027);});}
  if(f==='dictionary')at(x,y,.80,()=>book('#859883',true));
  if(f==='pockets'&&s.mode!=='practice')for(let i=0;i<5;i++){tag(['∅','-(e)n','-e','-er','-s'][i],-.99+i*.376,-.37,.341);}
}

function a1Lost(d,s,t){
  const {box,dot,line,shape,at,tag,card,clock,cabinet,key,car,bike,cup,table,book,photo,newspaper}=d;
  const f=s.focus, finish=s.finale, practice=s.mode==='practice';
  a1Shop(d,-2.06,-.25,1.52,1.93,'#c4b099',artWord("a362bfa5a1e"));
  const opened=finish?2:!practice&&['drawers','library-open'].includes(f)?Math.floor(t*.82)%3:-1;
  at(-.43,-.025,1.03,()=>cabinet(opened));
  if(!practice||s.reveal)for(let i=0;i<3;i++)tag(['der','die','das'][i],-.90+i*.479,-.76,.34,'#eed5a7');
  at(1.04,-.14,1.06,()=>bike(0,'motor'));
  if(['library-closed','library-open','book','books','motorbike'].includes(f)){
    at(1.67,.048,.78,()=>{box(-.39,-.45,.78,.42,'#855e58',.07);box(-.34,-.41,.68,.215,'#bd8e6d',.038);if(!finish){shape('#979b87',[-.45,-.25],[-.34,-.52],[.25,-.59],[.39,-.42],[.49,-.21]);line('#d9c6a3',.025,[-.32,-.515],[.26,-.576]);}});
    if(f==='books'||finish)for(let i=0;i<5;i++)at(.88+i*.225,-.50-s.motion*.27,.52,()=>book(['#839783','#a77971','#8796a4'][i%3]),(i-2)*.14);
    if(finish){line('#93785f',.04,[.91,-.34],[1.89,-.34]);a1Garland(d,.61,2.51,-1.98,t);}
  }
  const x=-.45,y=-.99;
  if(['key','pointer','ending','library-closed'].includes(f))at(x,y,.83,key,f==='pointer'?-.27+.54*Math.sin(t*1.8):0);
  if(f==='car')at(.30,-.96,.80,()=>photo(car));
  if(f==='motorbike')at(.33,-.95,.70,()=>photo(()=>bike(0,'motor')));
  if(f==='paper'||f==='ending')at(x,y,.89,newspaper,f==='ending'?-.075+s.motion*.13:0);
  if(f==='badge')at(x,y,.89,()=>d.ticket('Ärztin',.70,'#c5c7ac'));
  if(f==='cup'||f==='smallcup'){at(x,y,.88,()=>cup('#8fa7a0'));if(f==='smallcup')at(x+.35,y,.45,()=>cup('#8fa7a0'));}
  if(f==='smalltable'){at(x,y,.65,table);at(x+.36,y,.29,table);}
  if(f==='calendar')a1Notice(d,x,y,artWord("aee17b16574"),'MAI');
  if(f==='sun'||f==='storm'){
    dot(.13,-2.06,.198,.196,f==='sun'?'#f2d784':'#a7a0a0');
    if(f==='storm'){
      for(let i=0;i<4;i++)dot(.01+i*.16,-1.99,.194,.103,'#7d8b9a');
      shape('#f3d884',[.31,-1.95],[.20,-1.73],[.29,-1.75],[.15,-1.55],[.205,-1.82],[.132,-1.80]);
      for(let i=0;i<6;i++)line('#829ead91',.022,[-.34+i*.17,-1.67+sinPhase(t*5+i)*.08],[-.42+i*.17,-1.52+sinPhase(t*5+i)*.08]);
    }
  }
  if(f==='photo'||f==='develop')at(x,y,.91,()=>photo(f==='photo'?key:d.house));
  if(f==='mango')dot(x,y-.14,.214,.116,'#d7a563',-.32);
  if(f==='guide')at(x,y,.86,()=>book('#759390',true));
  if(f==='door'){at(x,y,.91,d.house);at(x+.32,y+.045,.54,key,-.30);}
  if(f==='rabbit')at(x,y,.83,()=>d.rabbit(t));
}

function a1Cloakroom(d,s,t){
  const {box,dot,line,shape,at,tag,card,coat,hatTop,ticket,glass,clock,table}=d;
  const f=s.focus, finish=s.finale, practice=s.mode==='practice';
  a1Rail(d,3.01);
  for(let i=0;i<5;i++){
    const x=-1.22+i*.59;
    if(i===2 && ['fog','empty-coat','mirror-hanger','mirror-bow'].includes(f))continue;
    at(x,-.015+(practice&&s.printMask&(1<<i)?-.035:0),.86,
       ()=>coat(['#9a746f','#7a9088','#79567c','#aea08a','#677b91'][i],Math.sin(t*2+i)*.023));
  }
  const mist=f==='fog'||s.retry&&!s.reveal?Math.min(.88,.68+.18*sinPhase(t)):f==='shared'?.30*(1-s.motion):0;
  a1CaseMirror(d,-.73,-2.24,1.45,1.26,mist,t,(X,Y,W,H)=>{
    if(f==='shared'){
      line('#e4e0c8',.029,[X,Y-H+.11],[X,Y]);at(X-.266,Y,.63,()=>coat('#a1a2a4'));
      at(X+.276,Y,.65,()=>coat('#79567c',.08*s.motion));
    }else if(f==='water'||f==='money'||f==='money-known'||f==='sand')at(X,Y-.09,.92,glass);
    else if(finish){
      const actor=window.__film?.A?.berger;
      if(actor?.clean)at(X,Y,.90,()=>d.c.drawImage(actor.cv,-.34,-1.04,.68,1.04),Math.sin(Math.PI*Math.min(1,s.motion))*.20);
      else at(X,Y-.093,1.02,hatTop);
    }else if(f==='magician'||f==='rabbit'){
      if(f==='rabbit')at(X,Y-.22,.72,()=>d.rabbit(t));
      at(X,Y-.093,1.02,hatTop);
    }else at(X,Y,.92,()=>coat('#79567c',f==='empty-coat'?Math.sin(t*2.5)*.12:0));
  });
  if(f==='coat'||f==='empty-coat'||f==='mirror-hanger')at(.06,-.065-(f==='empty-coat'?s.motion*.34:0),1.13,()=>coat('#79567c',sinPhase(t)*.055));
  if(f==='scarf'){d.curve('#8b5d8f',.097,[.12,-.511],[.44,-.64],[.44,-.191],[.83,-.106]);line('#b286aa',.024,[.75,-.15],[.83,-.105]);}
  if(['water','money','money-known','sand','bag','bag-known','number','ticket','windows','three-hats','hats','magician','rabbit','mit'].includes(f)){
    at(.74,-.032,.91,()=>table(1.20,.66));const x=.76,y=-.625;
    if(f==='water'||f==='money'||f==='money-known'||f==='sand'){
      if(f==='money'||f==='money-known')card(x-.25,y-.041,.50,.083,'#9daf8c');
      at(x+(f==='money-known'?.25*s.motion:0),y,.92,glass);
      if(f==='sand'){shape('#9aa4a1',[x-.4,y],[x-.29,y-.131],[x-.37,y-.31],[x-.1,y-.31],[x-.18,y-.135],[x-.12,y]);dot(x-.255,y-.095,.067,.031,'#e3bf88');}
    }
    if(f==='bag'||f==='bag-known')at(x,y,.84,()=>{d.suitcase('#8d6992');});
    if(f==='number'||f==='ticket'||f==='windows'){at(x,y,1,()=>ticket(f==='number'?'12':null,.78));if(f==='windows'){dot(x-.15,y-.176,.064,.060,'#61727d');dot(x+.14,y-.176,.064,.060,'#61727d');}}
    if(f==='hats'||f==='three-hats')for(let i=0;i<(f==='hats'?6:3);i++)at(x-.34+(i%3)*.32,y-Math.floor(i/3)*.15,.44,i%2?d.hat:hatTop,(i-1)*.12);
    if(f==='magician'||f==='rabbit'){if(f==='rabbit')at(x,y-.16,.78,()=>d.rabbit(t));at(x,y,.82,hatTop);}
    if(f==='mit'){tag('mit',x-.35,y-.177,.33);at(x+.2,y,.80,()=>ticket(null,.59));}
  }
  if(f==='door'){box(-2.56,-1.93,.67,1.52,'#816365',.055);box(-2.51,-1.85,.558,1.44,'#ad8b83',.035);dot(-2.09,-1.18,.056,.056,'#d2b477');}
  if(finish){at(-.03,-.205,1.08,()=>hatTop());for(let i=0;i<4;i++)d.flower(-.53+i*.38,-1.21-Math.abs(sinPhase(t+i))*.16,.045,'#d6a780');}
}

const A1_WORLDS = {
  kitchen:a1Kitchen, breakfast:a1Breakfast, bicycle:a1Bicycle, station:a1Station, ferry:a1Ferry,
  piano:a1Piano, picnic:a1Picnic, 'lost-property':a1Lost, cloakroom:a1Cloakroom,
};

function a1Movement(d,s,t,world){
  if(s.mode!=='practice')return;
  const {c,box,dot,line,shape,at,clock,tag,card,apron,ticket,flower,hat,plate,roll,key,cream,brass}=d;
  const total=currentScene.practice.length;
  const all=Array.from({length:total},(_,i)=>Boolean(s.printMask & (1<<i)));
  const color='#a76462';
  const y=.42;
  if(world==='kitchen'){
    box(-1.58,y-.115,3.16,.18,'#875f57',.045);box(-1.53,y-.105,3.06,.135,'#c09878',.029);
    all.forEach((done,i)=>{
      const x=(i-4.5)*.286;
      dot(x,y-.024,.072,.051,done?'#f0c98a':'#9d775f');
      if(done)shape(i<6?'#a67679':'#819a8b',[x-.046,y-.039],[x+.043,y-.039],[x+.061,y+.002],[x-.055,y+.002]);
    });
  }
  if(world==='breakfast'){
    box(-1.72,y-.16,3.44,.24,'#c2a182',.048);
    all.forEach((done,i)=>{const x=(i-4.5)*.315;for(const dy of [-.111,.006])at(x,y+dy,.36,()=>{plate();if(done)at(0,-.049,.66,roll);});});
  }
  if(world==='bicycle'){
    box(-1.58,y-.116,3.16,.208,'#d6a787',.052);box(-1.516,y-.092,3.03,.152,'#f3dab0',.045);
    all.forEach((done,i)=>{const x=(i-4.5)*.265;if(done)flower(x,y-.024,.049,i%2?'#b46d76':'#86a082');else dot(x,y-.024,.045,.041,'#d4b888');});
  }
  if(world==='station'){
    card(-1.62,y-.19,3.24,.298,'#dfbc88');
    all.forEach((done,i)=>{
      const x=(i-4.5)*.287;
      if(!done){dot(x,y-.047,.052,.053,'#d1aa7f');return;}
      if(i%3===0)dot(x,y-.047,.061,.059,'#5e8385');
      if(i%3===1)shape('#5e8385',[x-.06,y-.009],[x+.063,y-.009],[x,y-.11]);
      if(i%3===2)box(x-.055,y-.098,.107,.095,'#5e8385',.016);
    });
  }
  if(world==='ferry'){
    box(-1.70,y-.095,3.4,.136,'#997759',.032);
    all.forEach((done,i)=>{
      const x=(i-4.5)*.32;box(x-.127,y-.087,.257,.115,done?'#e3bf8b':'#b49678',.024);
      if(done)line('#7a675a',.015,[x-.057,y-.047],[x+.053,y-.047]);
    });
  }
  if(world==='piano'){
    box(-1.43,y-.16,2.86,.244,'#785b53',.05);
    all.forEach((done,i)=>{
      const x=(i-3.5)*.33;
      box(x-.142,y-(done?.142:.107),.285,done?.177:.149,done?'#fff0c0':'#d0bea3',.032);
      if(done)box(x-.014,y-.136,.027,.08,'#a07a68',.01);
    });
  }
  if(world==='picnic'){
    const colors=['#8c9380','#b78479','#78a19d','#9990a6','#c49c70'];
    for(let i=0;i<5;i++){
      const x=(i-2)*.522, filled=all[i]||all[i+5];
      box(x-.23,y-.184,.465,.250,colors[i],.058);line('#f9deb394',.016,[x-.2,y-.158],[x+.194,y-.158]);
      if(filled)at(x,y,.42,i%2?d.apple:roll);
    }
  }
  if(world==='lost-property'){
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.28;
      at(x,y+.066,.422,()=>all[i]?key():dot(0,-.19,.075,.066,'#a78b79'),i%2?-.11:.08);
    }
  }
  if(world==='cloakroom'){
    line('#906f65',.06,[-1.63,y-.10],[1.63,y-.10]);
    all.forEach((done,i)=>{
      const x=(i-4.5)*.30;
      line('#a48272',.018,[x,y-.10],[x,y-.042]);
      at(x,y+.099,.43,()=>ticket(done?i+1:null,.53,done?'#f1d39a':'#bd9a82'),done?-.075:0);
    });
  }
  if(s.retry && !s.reveal){
    const opacity=.38+Math.sin(t*5.3)*.17;
    c.save();c.globalAlpha=opacity;
    const anchor={kitchen:[-.48,-.85],breakfast:[0,-.54],bicycle:[.39,-.50],station:[0,-.64],ferry:[.12,-.34],piano:[.27,-.47],picnic:[.86,-.61],'lost-property':[-.45,-.88],cloakroom:[0,-1.49]}[world];
    c.strokeStyle='#f7ce7c';c.lineWidth=.05;c.beginPath();c.ellipse(anchor[0],anchor[1],.63,.38,0,0,Math.PI*2);c.stroke();
    c.restore();
  }
}

function createA1Studio(background,foreground) {
  const world=currentScene.world;
  const original=createVillage(background,foreground);
  const V=original.V;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const indoors=world==='kitchen'||world==='breakfast'||world==='cloakroom';
  let stageFrame=0;
  original.draw=(time,dt)=>{
    V.t=time;
    if(!reduced)stageFrame=time;
    const {dpr,W,H,cam,gy}=V;
    const x=(W/2-cam.x*cam.z)*dpr;
    const y=(gy+.02*cam.z)*dpr;
    const z=cam.z*dpr;
    if (!(z>0))return;
    const c=background.getContext('2d');
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,background.width,background.height);
    c.save();c.setTransform(z,0,0,z,x,y);
    const d=a1Art(c);
    // The guided player can supply its own scenery underneath the same
    // timed props, camera moves, characters and teaching boards.
    if (original.drawBackdrop) original.drawBackdrop(d,V,stageFrame,world);
    else if(indoors)a1Indoor(d,V,stageFrame,world);
    else a1Outdoor(d,V,stageFrame,world);
    A1_WORLDS[world](d,V,stageFrame);
    c.restore();
    const f=foreground.getContext('2d');
    f.setTransform(1,0,0,1,0,0);f.clearRect(0,0,foreground.width,foreground.height);
    f.save();f.setTransform(z,0,0,z,x,y);
    a1Movement(a1Art(f),V,stageFrame,world);
    f.restore();
  };
  return original;
}

// Additional paper, fabric and wooden teaching props for the A1 sets.

function a1Art20(c){
  const d=a1Art(c);
  const {box,dot,shape,line,curve,label,tag,card,at,wheel,arrow,cream,ink,brass}=d;
  const {PI,sin,cos}=Math;
  function pegs(x,y,color='#bf8860',rot=0){
    at(x,y,1,()=>{box(-.054,-.215,.103,.34,'#6d4b4e',.028);box(-.063,-.228,.105,.331,color,.022);
      line('#e7bb8d',.023,[-.038,-.192],[-.039,.059]);dot(-.015,-.057,.031,.031,'#795a59');},rot);
  }
  function portableSign(value,width=.61,color='#f0d5a8'){
    box(-width/2+.012,-.317,width,.28,'#5c485470',.035);box(-width/2,-.337,width,.277,color,.045);
    line('#91725d7f',.017,[-width*.39,-.102],[width*.38,-.102]);
    dot(-width*.39,-.237,.016,.018,'#997357');dot(width*.39,-.237,.016,.018,'#997357');
    if(value)label(value,0,-.22,Math.min(.124,(width-.09)/Math.max(1,value.length*.57)),ink,'780');
  }
  function stopSign(value='!',shapeKind='octagon'){
    line('#986e57',.042,[0,.0],[0,-.39]);
    const vertices=Array.from({length:8},(_,i)=>[sin((i+.5)*PI/4)*.185,-.42+cos((i+.5)*PI/4)*.185]);
    shape('#aa605c',...vertices);
    if(value)label(value,0,-.42,value.length>2?.086:.162,'#fff1ca','780');
  }
  function luggage20(open=false,rgb='#9f705d'){
    if(open){
      box(-.35,-.68,.70,.375,'#785852',.068);box(-.308,-.63,.614,.303,'#b88774',.045);
      line('#d1a88b',.02,[-.275,-.548],[.27,-.548]);
    }
    d.suitcase(rgb);
    if(open){shape('#d0a278',[-.31,-.425],[.31,-.425],[.23,-.30],[-.22,-.30]);line('#694b49',.02,[-.27,-.419],[.27,-.419]);}
  }
  function trolley(){
    line('#807177',.053,[-.77,-.11],[-.77,-.84],[-.62,-.99],[.69,-.99],[.79,-.84],[.79,-.11]);
    box(-.87,-.226,1.75,.085,'#aa8480',.022);box(-.84,-.224,1.68,.052,'#d2aa86',.022);
    for(const x of [-.69,.67])wheel(x,-.075,.076,0,'#584c54');
  }
  function ticket20(value,w=.64,color=cream){
    box(-w/2,-.267,w,.26,color,.038);dot(-w/2,-.138,.027,.047,'#967b70');dot(w/2,-.138,.027,.047,'#967b70');
    line('#b08e73',.012,[w*.248,-.242],[w*.248,-.037]);if(value)label(value,-w*.064,-.136,.105);
  }
  function cashPurse(open=false){
    box(-.294,-.331,.59,.32,'#895b75',.052);line('#b78288',.023,[-.254,-.27],[.252,-.27]);
    box(.11,-.247,.199,.117,'#b0838d',.020);dot(.221,-.191,.023,.024,brass);
    if(open){shape('#503f58',[-.28,-.324],[-.218,-.455],[.245,-.455],[.27,-.324]);line('#bc8998',.023,[-.228,-.452],[.247,-.452]);}
  }
  function timer(number, paper=false){
    box(-.26,-.28,.52,.262,paper?'#b98678':'#566c77',.035);
    box(-.218,-.24,.436,.182,paper?'#f0d5aa':'#d0d9b3',.025);label(number,0,-.149,.132,ink,'800','ui-monospace,monospace');
  }
  function pencil(color='#477993',angle=-.4){
    at(0,0,1,()=>{box(-.29,-.051,.56,.10,color,.015);shape('#cba47d',[.27,-.05],[.426,0],[.27,.05]);shape(color,[.368,-.018],[.426,0],[.367,.017]);box(-.32,-.054,.06,.105,'#c88a93',.02);},angle);
  }
  function portrait(face,color='#567e93',strokes=10){
    const painter=face==='Maler', baker=face==='Bäcker';
    const outline=color, paper='#f6e4b9';
    card(-.365,-.75,.73,.75,paper);
    const C=(fn,n)=>{if(strokes>=n)fn();};
    C(()=>dot(0,-.421,.17,.196,'#e9b991'),1);
    C(()=>shape(outline,[-.162,-.247],[-.224,-.141],[.230,-.141],[.164,-.247],[.062,-.279],[-.073,-.279]),2);
    C(()=>curve(outline,.023,[-.166,-.416],[-.21,-.589],[.19,-.661],[.173,-.423]),3);
    C(()=>{dot(-.062,-.445,.023,.028,outline);dot(.061,-.439,.022,.028,outline);},4);
    C(()=>line(outline,.017,[.005,-.418],[.026,-.37],[.006,-.365]),5);
    C(()=>curve(outline,.019,[-.063,-.328],[-.024,-.312],[.026,-.311],[.071,-.329]),6);
    C(()=>{if(baker){dot(-.098,-.56,.097,.066,cream);dot(.010,-.607,.111,.071,cream);dot(.111,-.564,.089,.069,cream);box(-.13,-.531,.266,.06,cream,.012);}
      if(painter){dot(.055,-.571,.155,.044,outline,-.09);dot(.143,-.539,.076,.026,outline,.05);}},7);
    C(()=>{curve(outline,.024,[-.094,-.362],[-.07,-.386],[-.038,-.384],[-.001,-.37]);curve(outline,.024,[.0,-.371],[.03,-.386],[.07,-.395],[.102,-.359]);},8);
    C(()=>{line(outline,.018,[-.173,-.343],[-.181,-.266],[-.218,-.246]);line(outline,.018,[.155,-.338],[.17,-.263],[.205,-.237]);},9);
    C(()=>{if(face)label(face,0,-.083,.105,ink,'700','Georgia');},10);
  }
  function easel(tilt=0){at(0,0,1,()=>{line('#96705c',.072,[-.36,.0],[0,-1.16],[.39,.0]);line('#b58a68',.056,[.15,-1.0],[.44,.0]);
    box(-.325,-.284,.663,.064,'#bb9470',.014);dot(0,-1.072,.037,.039,brass);},tilt);}
  function scarf(x1,y1,x2,y2,w=.11,color='#cc746b',wave=.06,t=0){
    const mid=(x1+x2)/2;
    const a=[x1,y1],b=[mid-.32,y1+wave*sin(t)],cc=[mid+.37,y2-wave*sin(t+.7)],z=[x2,y2];
    curve('#785b68',w+.036,a,b,cc,z);curve(color,w,a,b,cc,z);
    function interp(fr) {const v=1-fr;return [v*v*v*a[0]+3*v*v*fr*b[0]+3*v*fr*fr*cc[0]+fr**3*z[0],v*v*v*a[1]+3*v*v*fr*b[1]+3*v*fr*fr*cc[1]+fr**3*z[1]];}
    const count=Math.max(4,Math.floor(Math.abs(x2-x1)*5.8));
    for(let i=1;i<count;i++) {
      const k=i/count,p=interp(k),q=interp(Math.min(1,k+.008));const phi=Math.atan2(q[1]-p[1],q[0]-p[0])+PI/2;
      line(i%3?'#f5b58b':'#eadcb0',.035,[p[0]+cos(phi)*w*.44,p[1]+sin(phi)*w*.44],[p[0]-cos(phi)*w*.44,p[1]-sin(phi)*w*.44]);
    }
    for(const j of [-1,0,1])line(color,.022,[x2,y2+j*.025],[x2+.097,y2+j*.045]);
  }
  function routeMap(x,y,w=1.64,h=.73,progress=1,scarfLine=false){
    card(x-w/2,y-h,w,h,'#e7d1a4',(X,Y,W,H)=>{
      const ax=X-W*.38,bx=X+W*.38,py=Y+.074;
      curve('#789d9d',.065,[X+.03,Y-H*.41],[X-.4,Y-.17],[X+.23,Y+.13],[X-.095,Y+H*.42]);
      curve('#96a378',.031,[ax,py],[X-.3,Y-.22],[X+.27,Y-.23],[bx,py]);
      const end=ax+(bx-ax)*progress;
      if(scarfLine)scarf(ax,py,end,py,.037,'#bc7468',.15,2);
      else line('#ba7563',.037,[ax,py],[end,py]);
      [ax,bx].forEach((p,i)=>{dot(p,py,.052,.053,'#60888b');label(i?'B':'A',p,py+.126,.087);});
    });
  }
  function tent(color='#8fa287',flap=0){
    d.shadow(.65);shape('#868d71',[-.67,-.02],[.08,-1.02],[.74,-.02]);
    shape(color,[-.65,-.02],[.09,-.99],[.70,-.021],[-.21,-.021]);
    shape('#c8bd83',[.084,-.952],[.53,-.033],[-.225,-.027]);
    shape('#5f6861',[.094,-.755],[.285+flap*.13,-.035],[-.066,-.035]);
    shape('#a8ad87',[.087,-.81],[.329+flap*.12,-.028],[.095+flap*.07,-.086],[-.107,-.028]);
    line('#e2d29b',.024,[.09,-.98],[.72,-.02]);line('#e5d7aa',.027,[-.66,-.023],[.72,-.023]);
    line('#74665d',.015,[0,-.85],[-.75,.078]);
  }
  function sock(color='#7f9a77',angle=0){
    at(0,0,1,()=>{shape(color,[-.099,-.538],[.087,-.55],[.119,-.242],[.223,-.167],[.278,-.079],
        [.220,-.015],[.054,-.036],[-.105,-.094],[-.123,-.182]);box(-.102,-.539,.193,.113,'#dbbea1',.012);
        line('#f2d9b6',.016,[-.092,-.486],[.084,-.486]);dot(.109,-.125,.082,.057,'#ebc49673',-.15);},angle);
  }
  function jacket(color='#9d7484'){
    shape(color,[-.164,-.607],[.164,-.607],[.337,-.469],[.397,-.147],[.275,-.116],[.206,-.324],[.217,-.014],[-.204,-.019],[-.21,-.337],[-.287,-.111],[-.389,-.14],[-.336,-.476]);
    shape('#d8aa9d',[-.159,-.607],[0,-.463],[.162,-.608],[.105,-.365],[0,-.468],[-.116,-.37]);
    line('#655363',.02,[0,-.453],[0,-.036]);for(let i=0;i<3;i++)dot(.05,-.341+i*.091,.019,.018,brass);
  }
  function bag(color='#9f7889'){
    curve('#745e63',.049,[-.16,-.46],[-.13,-.68],[.135,-.68],[.177,-.45]);
    box(-.31,-.502,.62,.49,color,.08);box(-.266,-.472,.532,.204,'#8d657c',.046);dot(.012,-.296,.046,.041,'#d9b287');
  }
  function hammer(angle=0){
    at(0,0,1,()=>{box(-.038,-.445,.076,.43,'#b8875c',.022);box(-.220,-.51,.44,.145,'#66747a',.039);line('#a8b0a6',.026,[-.196,-.471],[.179,-.473]);},angle);
  }
  function umbrella(color='#7e8f9f', tilt=0){at(0,0,1,()=>{
    curve('#786578',.039,[0,-.607],[0,-.225],[.11,.145],[.208,-.060]);
    shape(color,[-.421,-.352],[-.317,-.535],[0,-.692],[.297,-.539],[.427,-.352],[.269,-.383],[.15,-.334],[.016,-.367],[-.124,-.334],[-.261,-.379]);
    for(const X of [-.342,-.15,.16,.35])curve('#c2b6b8',.014,[0,-.67],[X*.72,-.57],[X*.95,-.46],[X,-.361]);
  },tilt);}
  function bus(destination,time=0,tone='#d8ac58'){
    box(-.98,-.806,1.93,.643,tone,.123);box(-.885,-.726,1.422,.36,'#75939c',.048);
    for(let i=0;i<4;i++)box(-.84+i*.34,-.687,.276,.276,'#b4cac3',.031);
    box(.583,-.724,.305,.393,'#91aab0',.044);line('#a6895d',.024,[.733,-.704],[.734,-.346]);
    line('#e8c888',.034,[-.906,-.293],[.891,-.293]);wheel(-.63,-.151,.147,time);wheel(.598,-.154,.148,time);
    dot(.914,-.32,.072,.032,'#fff0b4');dot(-.941,-.334,.047,.031,'#bd7060');
    box(.08,-.783,.458,.112,'#f7dd9c',.03);label(destination,.311,-.726,.073,ink,'800','Georgia');
  }
  function plane(color='#668d9b'){
    shape(color,[-.40,-.112],[-.26,-.19],[-.05,-.196],[.069,-.464],[.142,-.452],[.087,-.197],[.34,-.158],[.41,-.119],[.338,-.081],[.10,-.086],[.14,.023],[.06,.032],[-.059,-.087],[-.272,-.076]);
  }
  function giraffe(time,blink=false){
    const head=Math.sin(time*1.6)*.053;
    line('#b38260',.177,[.095,-.033],[-.032,-.67],[head,-1.146]);
    line('#dcad74',.135,[.095,-.033],[-.032,-.65],[head,-1.145]);
    dot(head+.097,-1.172,.196,.115,'#dbad78',.19);dot(head+.202,-1.128,.115,.071,'#e4be8d');
    dot(head+.112,-1.201,.025,blink?.008:.028,ink);dot(head+.263,-1.127,.014,.020,'#80594a');
    line('#ae7c5e',.029,[head-.025,-1.243],[head-.056,-1.357]);line('#ae7c5e',.029,[head+.041,-1.256],[head+.045,-1.368]);
    dot(head-.059,-1.35,.038,.023,'#a6755c');dot(head+.048,-1.365,.035,.025,'#a6755c');
    for(let i=0;i<5;i++)dot((i%2?.065:-.025)+.021*sin(i),-.156-i*.17,.044,.054,'#a77661',i*.7);
  }
  function phone(symbol, glow=false){
    box(-.217,-.649,.435,.65,'#576673',.078);box(-.176,-.591,.353,.505,glow?'#c4ded0':'#9abbbd',.043);
    dot(0,-.047,.023,.024,'#bad0bd');if(symbol)at(0,-.164,.50,symbol);
  }
  function micStand(){
    line('#5b5968',.057,[0,-.04],[0,-.903]);line('#65596a',.047,[0,-.076],[-.225,.024]);line('#65596a',.047,[0,-.076],[.23,.024]);
    at(.028,-.921,1,()=>{box(-.071,-.12,.31,.138,'#536d74',.067);line('#abbbb2',.019,[.065,-.101],[.065,.008]);},-.20);
  }
  function speaker(){
    box(-.225,-.73,.45,.724,'#5b5665',.065);box(-.188,-.691,.375,.636,'#77677a',.043);
    dot(0,-.501,.097,.095,'#454656');dot(0,-.247,.143,.139,'#494858');dot(0,-.237,.067,.065,'#687a81');
  }
  function guitar(){
    dot(.03,-.181,.152,.193,'#c99164',-.23);dot(.11,-.302,.129,.148,'#d7a074',-.23);
    line('#bf906a',.088,[.097,-.261],[.288,-.705]);box(.246,-.748,.12,.101,'#9e7774',.029);dot(.115,-.289,.052,.057,'#614a56');
    line('#f3ddb2',.013,[.059,-.144],[.306,-.723]);
  }
  function crown(){shape('#dab36e',[-.286,-.073],[-.296,-.43],[-.137,-.252],[.006,-.497],[.154,-.259],[.299,-.423],[.272,-.069]);
    line('#f5d885',.045,[-.281,-.093],[.271,-.092]);for(const X of [-.17,0,.163])dot(X,-.151,.034,.032,'#ad717b');}
  function moon(time=0){at(0,0,1,()=>{dot(0,-.36,.326,.326,'#e9cc8e');dot(-.104,-.41,.065,.061,'#d3ad7e');dot(.083,-.282,.051,.050,'#d5b085');dot(.154,-.486,.040,.039,'#d8b485');},Math.sin(time*5)*.08);}
  function dragon(time,talk=false,long=false,slipper=false){
    const stretch=long?.66:0, wiggle=sin(time*4)*.049;
    curve('#68886d',.186,[-.39-stretch,-.22],[-.28-stretch,-.465],[.06,-.204],[.235,-.426+wiggle]);
    if(slipper)box(-.55,-.242,.93,.208,'#b68176',.081);
    for(let i=0;i<5;i++){const x=-.44+i*(.12+stretch*.16)-stretch;shape('#9ba874',[x,-.267],[x+.067,-.397],[x+.125,-.252]);}
    dot(.256,-.424+wiggle,.168,.155,'#88a178');dot(.39,-.391+wiggle,.123,.082,'#91a87a');
    const jaw=talk?(sin(time*18)+1)*.046:.019;
    dot(.359,-.357+wiggle+jaw,.129,.051,'#6f9274');line('#586b5e',.02,[.265,-.374+wiggle],[.486,-.372+wiggle+jaw]);
    dot(.285,-.466+wiggle,.038,.043,'#f0dba3');dot(.289,-.469+wiggle,.018,.019,ink);
    shape('#d3a884',[.158,-.496+wiggle],[.169,-.614+wiggle],[.24,-.516+wiggle]);
    if(!slipper)line('#9d775d',.042,[-.008,-.271],[.05,.046]);
  }
  function camera(color='#655f70'){
    box(-.268,-.355,.54,.35,color,.061);box(-.187,-.42,.19,.08,color,.028);
    dot(.037,-.177,.123,.125,'#394a59');dot(.037,-.177,.087,.089,'#7d9faa');dot(.008,-.213,.026,.021,'#bccfc1');
    box(.15,-.308,.064,.04,cream,.012);
  }
  function pillow(color='#c6b59d',rot=0){at(0,0,1,()=>{
    box(-.38,-.330,.76,.32,color,.078);box(-.349,-.307,.70,.272,'#f7e3bb93',.078);
    line('#baa187',.021,[-.336,-.094],[-.234,-.077]);line('#c7a78f',.014,[.31,-.092],[.33,-.161]);
  },rot);}
  function torch(time=0,on=false){
    at(0,-.05,1,()=>{if(on){shape('#f9d9825c',[.12,-.161],[.94,-.49],[.98,.199],[.11,.034]);}
      box(-.246,-.095,.376,.14,'#66878a',.052);box(.09,-.137,.161,.223,'#53747e',.045);box(.214,-.12,.042,.191,'#efe0b1',.013);
      dot(-.122,-.099,.055,.028,'#d4b183');},-.12+sin(time*3)*.10);
  }
  function pan(mirror=false){
    line('#585465',.071,[.126,-.234],[.465,-.422]);dot(-.017,-.155,.251,.156,'#675e6f',-.17);
    dot(-.02,-.168,.205,.125,mirror?'#aec7c9':'#8c8187',-.17);line('#d9c1ad',.014,[-.182,-.189],[-.097,-.231]);
  }
  return {...d,pegs,portableSign,stopSign,luggage20,trolley,ticket20,cashPurse,timer,pencil,portrait,easel,scarf,routeMap,
    tent,sock,jacket,bag,hammer,umbrella,bus,plane,giraffe,phone,micStand,speaker,guitar,crown,moon,dragon,camera,pillow,torch,pan};
}

function a1Lobby20(d,s,t){
  const {c,cream,box,dot,line,shape,label,at,tag,card,chair,carrot,shoe,rabbit,key,luggage20,trolley,cashPurse,ticket20,portableSign,stopSign}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  // Brass rails, reception, and the pair of matching cases stay in the same geography.
  box(-2.66,-2.04,1.06,1.70,'#976f65',.058);box(-2.59,-1.95,.91,1.59,'#af8d78',.042);
  box(-2.42,-1.75,.60,.91,'#8aa8a8',.031);line('#edd3a1',.029,[-2.42,-1.29],[-1.84,-1.29]);
  box(1.35,-.89,1.21,.675,'#a87b69',.053);box(1.27,-.914,1.37,.12,'#c79976',.035);
  a1Notice(d,1.94,-1.37,artWord("aab5470ec32"),artWord("a989b68b3c5"));
  box(1.47,-1.305,.98,.1,'#a48670',.027);for(let i=0;i<4;i++)dot(1.59+i*.213,-1.234,.029,.035,'#d4b579');
  at(1.92,-.82,.64,()=>{dot(0,-.075,.15,.084,'#c39962');dot(0,-.16,.042,.04,'#d7ad70');});
  at(.13, .04,1.10,trolley);
  const open=['luggage','basket','carrot','lid','rack','dative-rack','rabbit','opa-case','magician-case'].includes(f);
  const lid=f==='lid'&&s.motion>.85;
  at(-.28,-.209,.99,()=>luggage20(open&&!lid));at(.49,-.209,.99,()=>luggage20(f==='opa-case'));
  if(['luggage','carrot','rabbit','magician-case','opa-case'].includes(f)){
    const X=done?1.35:-.25+.02*sinPhase(t*2);
    at(X,done?-.13:-.52,.63,()=>rabbit(t));
    if(!done)at(-.22,-.37,.50,carrot,.31);
  }
  if(f==='basket')at(-.19,-.37,.58,()=>d.basket(false));
  if(f==='redshoes'||f==='luggage'||done){
    at(-.62,done?.033:-.39,.58,shoe,-.17);at(-.31,done?.065:-.40,.54,shoe,.13);
  }
  if(f==='under-chair'){at(.72,.02,.86,chair);at(.71,-.035,.50,()=>rabbit(t));}
  if(f==='wallet'||f==='empty-wallet')at(.10,-.59,.92,()=>cashPurse(true));
  if(f==='ticket')at(.30,-.48,.78,()=>ticket20(null,.61));
  if(f==='key')at(.15,-.53,.91,key,-.30);
  if(f==='towels'){
    box(.74,-1.03,.59,.092,'#8b7063',.029);box(.25,-.763,.60,.083,'#907568',.027);
    for(let i=0;i<3;i++)box(.78,-1.103-i*.075,.49,.066,['#ccc1a1','#a6b5a0','#e4cfad'][i],.025);
    at(.493,-.798-.104*s.motion,.65,carrot);
  }
  if(f==='tired'||f==='upright'){
    card(.18,-1.31,.79,.53,'#edd7b1',()=>{at(.54,-.865,.72,()=>a1PhotoPeople(d,1));if(!p)label(f==='tired'?'müde':artWord("a44084e48a8"),.576,-1.184,.088);});
  }
  if(['two-tags','baggage-tag','large-case','name-tag','rack','dative-rack'].includes(f)){
    const rack=f==='rack'||f==='dative-rack';const count=rack?4:2;
    line('#967262',.031,[-.83,-.95],[.95,-.958]);
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*(rack?.43:.65); d.pegs(x,-.92,'#c3a280');
      const options=f==='dative-rack'?['keinem','keiner','keinem','keinen']:f==='rack'?['kein','keine','kein','keine']:f==='name-tag'?['mein','kein']:['ein','kein'];
      const show=!p||s.reveal;
      const wobble=f==='name-tag'&&i===1?s.motion*.16:0;
      at(x,-.66+wobble,.72,()=>portableSign(show?options[i]:null,.59),wobble*1.9);
    }
  }
  if(f.startsWith('stop')){
    const shift=f==='stop-right'?.88*s.motion:0;
    at(-.35+shift,-.204,.82,()=>stopSign(!p?'nicht':'!'));
    if(f==='stop-lid')at(.29,-.44,.65,()=>portableSign(!p?'zu':null,.40));
    if(f==='stop-day')at(.45,-.40,.69,()=>portableSign(!p?'heute':null,.55));
  }
  if(f==='opa-case'||done)at(.58,-.584,.81,()=>portableSign(artWord("a0a0e372b00"),.79),-.066);
  if(done){at(1.30,-.18,.82,d.hatTop); at(1.33,.018,.49,shoe,-.031);at(1.57,.039,.48,shoe,.06);}
}

function a1SignShop20(d,s,t){
  const {box,dot,line,shape,label,tag,at,card,book,photo,shoe,portableSign,glass,cup,bus,cashPurse,dog,basket,pegs,wheel}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  a1Shop(d,-1.73,-.28,1.19,1.65,'#d4b18d',f==='wrong-sign'?artWord("a4b8d1a1ac0"):artWord("ac83c39c9c9"));
  a1Shop(d,1.78,-.28,1.26,1.65,'#c1be9a',f==='wrong-sign'?artWord("ac83c39c9c9"):artWord("a4b8d1a1ac0"));
  at(.0,.053,1.10,()=>d.table(1.84,.70));
  for(const x of [-.94,.94])box(x,-1.74,.055,1.74,'#805a45',.02);
  box(-.975,-1.73,1.95,.095,'#866459',.026);
  const letters='Hundefutter';
  for(let i=0;i<letters.length;i++){
    const x=(i-5)*.159;
    line('#866459',.014,[x,-1.66],[x,-1.51]);
    at(x,-1.31,.60,()=>portableSign(p?null:letters[i],.245),Math.sin(i+t)*.034);
  }
  const parts={
    'food':['Hunde','futter'],'shoes-shop':['Schuh','laden'],'letter-e':['Hund','Futter'],'evening':['Abend','essen'],
    'glass':['Wasser','glas'],'water':['Mineral','wasser'],'window':['Glas','fenster'],'window-swap':['Fenster','glas'],
    'coins':['Taschen','geld'],'purse':['Geld','tasche'],'purse-swap':['Geld','tasche'], 'sun-glasses':['Sonnen','brille'],
    'bridge-n':['Wohnungs','tür'],'bridge-four':['Wochen','ende'],'doorbell':['Haustür','klingel'],'helmet':['Fahrrad','helm'],
    'helmet-shop':['Fahrradhelm','laden'],'night-bus':['Nacht','bus'],'stress':['Nacht','bus'],'dog-basket':['Hunde','korb'],
    'brush':['Schuh','laden'],'two-shops':['Schuh','läden'],'join-word':['Hunde','futter'],'cover-left':['Hunde','korb'],
    'chain':['Haustür','schloss'],'correct-sign':['Hunde','futter'],'dog-home':['Hunde','futter'],
  };
  const two=parts[f];
  if(two&&!p){
    const squeeze=['join-word','correct-sign','purse-swap','window-swap'].includes(f)?.24*(1-s.motion):0;
    const x1=-.414-squeeze,x2=.417+squeeze;
    for(const x of [x1,x2])box(x-.027,-.91,.054,.20,'#865d43',.01);
    at(x1,-.801,1.0,()=>portableSign(two[0],.85,'#dfb68d'),f==='purse-swap'?-.08*(1-s.motion):0);
    at(x2,-.801,1.0,()=>portableSign(two[1],.85,'#ead8b0'),f==='window-swap'?.081*(1-s.motion):0);
    if(f==='letter-e'||f==='bridge-n'||f==='bridge-four'){
      at(0,-1.074-.13*s.motion,.82,()=>portableSign(f==='letter-e'?'e':f==='bridge-n'?'s':artWord("a35774a3aa9"),f==='bridge-four'?.86:.26,'#f5e0a8'));
      d.curve('#cbab79',.028,[-.25,-1.01],[-.13,-1.30],[.13,-1.30],[.25,-1.01]);
    }
    if(f==='cover-left'&&s.motion<.72)at(-.46,-.845,.88,()=>dog(t));
    if(f==='brush'||f==='stress'){line('#b28762',.038,[-.88,-1.023],[-.427,-1.18]);dot(-.342,-1.164,.112,.04,'#b96568',.14);}
  }
  const y=-.651, x=.14;
  if(f==='food'||f==='letter-e'||done){
    at(x,y,.92,()=>{box(-.23,-.355,.47,.36,'#80968d',.036);dot(.005,-.338,.231,.061,'#c2ccb0');box(-.204,-.273,.413,.177,'#e2bd83',.024);label(artWord("addcfc8b1bd"),0,-.194,.076);});
  }
  if(f==='evening'){at(x,y,.81,d.plate);dot(.46,y+.04,.077,.073,'#bd8752');at(-.915,-1.77,.58,()=>d.clock(7,0));}
  if(f==='glass'||f==='water')at(x,y,.91,glass);
  if(f==='window'||f==='window-swap'){
    box(-.405,y-.429,.814,.411,'#9c7c6c',.033);box(-.351,y-.39,.710,.334,'#b0c9c3',.02);
    line('#e9dbb4',.022,[0,y-.406],[0,y-.056]);line('#e8dcc1',.021,[-.35,y-.221],[.35,y-.221]);
    for(let i=0;i<4;i++)line('#7597a0',.009,[-.24+i*.16,y-.368],[-.29+i*.16,y-.261]);
  }
  if(f==='purse'||f==='coins'||f==='purse-swap'){at(-.23,y,.83,()=>cashPurse(true));for(let i=0;i<4;i++)dot(.02+i*.11+.10*s.motion,y-.06-Math.max(0,sinPhase(t*3+i))*.045,.045,.026,'#d2ac69');}
  if(f==='sun-glasses'){for(const xx of [-.12,.16])dot(xx,y-.133,.115,.088,'#665a73');line('#8a6a72',.033,[-.043,y-.156],[.09,y-.156]);}
  if(f==='helmet'||f==='helmet-shop'){at(-.36,y,.62,()=>d.bike(0,'tandem'));dot(.47,y-.151,.214,.157,'#ab716e');box(.42,y-.108,.234,.062,'#a46b68',.02);}
  if(f==='doorbell'||f==='chain'){at(-.12,y,.58,d.house);at(.29,y-.021,.63,d.key);dot(.24,y-.237,.050,.056,'#c29b67');}
  if(f==='night-bus')at(-.18+s.motion*.55,.028,.89,()=>bus(artWord("acc6f1972da"),.55*s.motion/(.89*.147),'#b87470'));
  if(f==='two-shops'){at(-.33,y,.49,()=>d.house('#d3ae86')); at(.31,y,.49,()=>d.house('#bead90'));}
  if(f==='dog-basket'||f==='dog-home'||done){at(-.72,.086,.63,()=>basket(true));at(-.58+(done?s.motion*.84:0),.071,.83,()=>dog(t));if(done)at(.10+s.motion*.38,-.224,.79,()=>portableSign('Hundefutter',.86),-.07);}
  else if(f==='wrong-sign'||f==='food'){at(.87,.072,.72,()=>dog(t));}
  if(p&&!done&&two){
    at(-.48,y,.92,()=>portableSign(null,.67));at(.48,y,.92,()=>portableSign(null,.67,'#ecdbb9'));
    line('#b89e81',.021,[-.227,y-.198],[.236,y-.198]);
  }
}

function a1Portraits20(d,s,t){
  const {c,box,dot,line,shape,label,at,tag,portrait,easel,card,pencil,portableSign,arrow,apple}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  a1Garland(d,-2.06,2.30,-2.05,t);
  at(-.83,-.016,1.16,()=>easel(-.07));at(.94,.012,1.14,()=>easel(.055));
  const saturated='#507a98',grey='#88908b';
  const swap=['baker','wrap-caption','swap-caption','pencil-question'].includes(f);
  const leftCount=p?Math.min(10,s.prints):f==='easels'?2:10;
  const showArt=f==='grey-pencil'&&!s.reveal?3:10;
  at(-.83,-.334,1.11,()=>portrait(!p?'Bäcker':'',swap?grey:saturated,done?10:p?leftCount:showArt),-.065);
  at(.94,-.327,1.11,()=>portrait(!p?'Maler':'',swap?saturated:grey,done?10:p?Math.max(2,leftCount):showArt),.055);
  if(['graphite','painter','baker','grey-pencil','pencil-question','swap-caption','help-arrow','give-picture','apple-sheet'].includes(f)){
    const left=swap?.92:-.86,right=-left;
    if(f==='graphite'||f==='give-picture'||f==='help-arrow'||f==='pencil-question'||f==='swap-caption'){
      arrow(left,-1.29,right,-1.24,'#618aa7');
      if(f==='give-picture')d.curve('#b17a72',.024,[.1,-.478],[.56,-.21],[1.25,-.22],[1.64,-.60]);
      at(left+(right-left)*s.motion,-1.28+.02*sinPhase(t),.69,()=>pencil(f==='grey-pencil'?grey:saturated,0));
    } else {
      at(left+.25*s.motion,-.825-.083*Math.sin(s.motion*Math.PI),.88,()=>pencil(f==='grey-pencil'?grey:saturated,-.36));
    }
  }
  if(['blank-frame','picture','red-frame','neutrals','world-shop','pencils','brother','give-picture','apple-sheet','print-machine'].includes(f)){
    at(.06,.054,.78,()=>d.table(1.25,.72));
    const y=-.52;
    if(f==='blank-frame'||f==='red-frame'||f==='neutrals'){
      for(let i=0;i<(f==='blank-frame'?1:2);i++){
        const x=-.18+i*.40;box(x-.21,y-.39,.42,.37,i===1?'#aa655e':'#5e585e',.027);box(x-.146,y-.33,.29,.249,'#d9b999',.022);
      }
    }
    if(f==='picture'||f==='give-picture'||f==='brother')at(.12,y,.78,()=>portrait('',saturated,8),-.07);
    if(f==='apple-sheet'){
      at(-.22,y,.72,apple);line('#ac9580',.052,[.29,y-.172],[.62,y-.041]);
      if(!p)at(.159,y+.096,.64,()=>portableSign('Was?',.42));
    }
    if(f==='pencils'||f==='world-shop')for(let i=0;i<3;i++)at(-.21+.23*i,y-.05,.55,()=>pencil(['#869c87','#b77c73','#5d8aa7'][i],-.46));
    if(f==='print-machine'){box(-.27,y-.315,.61,.275,'#717e87',.036);box(-.20,y-.19,.49,.043,'#4d5a64',.011);card(-.13,y-.174,.36,.155,'#e9e3cd');}
  }
  if(!p&&['wrap-caption','swap-caption','graphite'].includes(f)){
    const values=swap?[artWord("afe663e251f"),'zeichnet',artWord("a83680e7d8c")]:[artWord("a2460858f5e"),'zeichnet',artWord("a76eb43bade")];
    const offsets=f==='swap-caption'&&s.motion<.50?[.75,0,-.75]:[-.75,0,.75];
    values.forEach((v,i)=>at(offsets[i],-.017,.88,()=>portableSign(v,.81,i===1?'#b6c2af':'#f0d2ab')));
  }
  if(done)for(let i=0;i<2;i++)at(i===0?-.81:.90,-1.22,.61,()=>pencil(i?'#7c8e8d':'#497d9c',i?-.3:.3));
}

function a1ScarfStations20(d,s,t){
  const {box,dot,line,shape,at,tag,card,bus,routeMap,scarf,ticket20,car,train,pencil,arrow,glass}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  const second=s.phase>=5||['owner','hands-return','scarf-bench','route-map'].includes(f);
  a1Shop(d,1.77,-.31,1.80,1.77,'#c9b397',second?artWord("a3f80d7bd5a"):artWord("a03ddd34d99"));
  line('#7b7165',.045,[-2.58,-.415],[.99,-.415]);
  if(['platform','bahn','owner','bridge','route-map','bahn','ticket-print','station'].includes(f)||done){
    at(-1.28+(f==='owner'?.39*s.motion:0),-.395,.83,()=>train(second?'#728a81':'#779098',f==='owner'?.39*s.motion/(.83*.099):0));
  }
  if(['platform','handover','twins','station','driver'].includes(f))at(-.41,-.139,.78,()=>bus(artWord("a675d74d435"),0,'#b88766'));
  if(['twins','car','route-glass','bridge','taxis'].includes(f)){
    at(.27+s.motion*.56,-.038,.86,()=>car());
    if(f==='taxis')at(-.73,.045,.84,()=>car('#d6b46b'));
  }
  if(['bridge','route-glass','scarf-map','route-map'].includes(f)){
    for(const x of [-.80,.60])box(x,-1.22,.064,1.13,'#826957',.017);
    routeMap(-.10,-1.12,1.80,.71,s.motion,true);}
  if(['children','father','poster','bikes'].includes(f)){
    for(const x of [-.77,.13])box(x,-.64,.062,.55,'#826957',.014);
    card(-.92,-1.24,1.26,.67,'#edd4ab',(X,Y)=>{
      if(f==='children')at(X,Y+.19,.96,()=>a1PhotoPeople(d,2));
      if(f==='father')at(X,Y+.24,.76,()=>d.phone(()=>a1PhotoPeople(d,1),true));
      if(f==='poster')at(X,Y+.24,.71,()=>ticket20('Arzt',.65));
      if(f==='bikes')at(X-.22,Y+.19,.53,()=>d.bike(0,'tandem'));
    });
  }
  if(['handover','hands-return','hands-blank','owner','driver','taxis','scarf-map','bench','scarf-bench','role-tickets'].includes(f)){
    const end=f==='hands-blank'?.72:done?1.64:.93+.27*s.motion;
    const y=f==='taxis'?-.338:-.605;
    const start=done?-1.39:-.65, tip=y+(f==='taxis'?.14:-.03);
    for(const [x,top] of [[start,y],[end,tip]]){
      box(x-.026,top,.052,.04-top,'#856654',.018);
      dot(x,.04,.109,.027,'#654639');
      dot(x,top-.035,.046,.057,'#e4b361');
    }
    scarf(start,y,end,tip,.119,'#bf766b',.18,t);
  }
  if(['role-tickets','ticket-print','hands-blank','hands-return'].includes(f)){
    const labels=f==='ticket-print'?['dem','der','den']:['Wer?','Was?','Wem?'];
    for(let i=0;i<3;i++)at(-.79+i*.75,-.10,.83,()=>ticket20(p||f==='hands-blank'&&i===2?null:labels[i],.68),-.045+.03*i);
  }
  if(done||f==='bench')at(.06,.053,1.02,()=>d.table(1.78,.46));
  if(f==='owner')at(1.17,-.30,.76,()=>d.cup('#91a9a1',true));
}

function a1Camp20(d,s,t){
  const {c,box,dot,line,shape,curve,label,tag,card,at,pegs,tent,sock,jacket,bag,hammer,umbrella,portableSign}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  const wind=sinPhase(t*1.7);
  at(-1.34,-.266,1.06,()=>tent('#929f86',f==='tent'?.71*s.motion:.05));
  at(1.38,-.285,1.03,()=>tent('#b19c7f',.07));
  box(2.25,-1.82,.132,1.57,'#8e755e',.031);line('#8e755e',.054,[2.32,-1.15],[2.61,-1.55]);
  dot(2.32,-1.85,.33,.38,'#889b75');dot(2.64,-1.73,.23,.28,'#84966f');
  curve('#856d59',.019,[-1.65,-1.32],[-.62,-1.02],[1.04,-1.01],[2.33,-1.47]);
  const colors=['#7f9a77','#a17685','#9892ac','#c7a56e'];
  const props=[()=>sock(colors[0]),()=>jacket(colors[1]),()=>bag(colors[2]),()=>sock(colors[3])];
  for(let i=0;i<4;i++){
    const x=-1.31+.80*i,y=-.63+.12*Math.sin(i*1.3),wave=wind*.083;
    at(x+wave,y,.66,props[i],wave*(i%2?1:-1));pegs(x,y-.32,colors[i],wave);
  }
  if(['tree-laundry','big-sock','windsock'].includes(f))at(1.91,-.83+(done?-.17*s.motion:0),1.02,()=>sock('#c7ab87',-wind*(done?.7:.22)));
  if(f==='green-sock')at(.21,-.118,1.09,()=>sock('#7ca080',wind*.16));
  if(f==='boot'||f==='shoes'){at(-.16,.062,.8,d.shoe); if(f==='shoes')at(.31,.086,.69,d.shoe,-.12);}
  if(f==='jacket'||f==='name-jackets'){
    at(-.41,-.099,.91,()=>jacket('#9e788a'));if(f==='name-jackets')at(.37,-.13,.88,()=>jacket('#809f97'));
    if(!p&&f==='name-jackets'){tag('Max',-.406,-.53,.33);tag('Mia',.37,-.52,.33);}
  }
  if(f==='hat')at(.0,-.031,.87,d.hat);
  if(f==='hammer'||f==='stamp'||f==='map'){at(.10,.052,.90,()=>hammer(-.5+.56*s.motion));if(f==='map'){card(-.63,-.237,.69,.320,'#e3ca99',(X,Y)=>line('#809993',.024,[X-.231,Y+.10],[X-.10,Y-.06],[X+.18,Y+.01]));}}
  if(['bag','backpack','three-bags','business-card'].includes(f)){
    at(-.26,-.04,.99,()=>bag('#9b7e91'));if(f==='three-bags') {at(.31,-.04,.81,()=>bag('#7f9693'));at(.79,-.04,.72,()=>bag('#b28b73'));}
    if(f==='business-card')at(.36,-.26,.79,()=>portableSign(!p?artWord("ad10e65eacb"):null,.76));
  }
  if(f==='umbrella')at(.10,-.03,1.02,()=>umbrella('#8e8ea8',.33*wind));
  if(f==='two-pegs'||f==='stamp'){
    pegs(-.39+.14*s.motion,-.54,'#6f97a1',.11);pegs(.38-.14*s.motion,-.54,'#d0a578',-.12);
    if(!p){at(-.46,-.285,.84,()=>portableSign('Wessen?',.70));at(.46,-.285,.84,()=>portableSign('Endung',.70,'#eedcaa'));}
  }
  if(done){line('#9e8361',.043,[1.9,-.43],[1.9,-1.75]);dot(1.90,-1.73,.06,.045,'#c4a16d');}
}

function a1RainBuses20(d,s,t){
  const {box,dot,line,shape,curve,at,tag,card,bus,plane,giraffe,umbrella,ticket20,routeMap,portableSign,car,arrow}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  const wet=['fog-buses','umbrella-buses','airport-map','fog-wipe'].includes(f);
  const taxi=f==='taxi-teacher';
  // Both buses stay the same colour and shape, with a destination picture on each.
  const positions=[-1.22,1.19];
  at(positions[0]-(done?.18*s.motion:0),-.292,1.12,()=>bus('ZOO',done?-.18*s.motion/(1.12*.147):0,'#d7a951'));
  at(positions[1],-.30,1.12,()=>bus(artWord("ae7c191590b"),0,'#d7a951'));
  at(-.776-(done?.18*s.motion:0),-1.02,.48,()=>giraffe(t));at(1.58,-1.025,.43,plane);
  box(-2.60,-1.55,1.23,.15,'#6f8185',.046);box(-2.50,-1.40,.08,1.13,'#8fa2a3',.022);box(-1.48,-1.40,.08,1.13,'#8fa2a3',.022);
  box(-2.42,-1.377,.942,.615,'#b8d0cb57',.03);box(-2.44,-.694,.97,.102,'#a38b75',.026);
  if(wet||p&&!done){
    const fog=p?Math.max(.03,.64-s.prints*.080):f==='fog-wipe'?.24:.55;
    positions.forEach(X=>{
      d.c.save();d.c.globalAlpha=fog;
      box(X-.93,-1.02,1.59,.424,'#e3e7d6',.063);
      for(let i=0;i<4;i++)curve('#ffffff97',.019,[X-.90,-.95+i*.073],[X-.66,-.86+i*.071],[X+.34,-1.03+i*.063],[X+.64,-.91+i*.060]);
      d.c.restore();
    });
  }
  if(wet||p&&!done){for(let i=0;i<26;i++){
    const x=-3.52+(i*1.031)%7.04,y=-2.7+(i*.377+t*.90)%2.72;
    line('#c5ded981',.013,[x,y],[x-.08,y+.158]);
  }}
  if(f==='umbrella-buses'||f==='children'){at(-.13,-.073,.85,()=>a1PhotoPeople(d,4));at(.028,-.10,.91,()=>umbrella('#6f8997',sinPhase(t)*.17));}
  if(['airport-map','maps','fold-map','bus-photo'].includes(f)){
    at(.09,.087,.82,()=>d.table(1.52,.61));
    routeMap(-.12,-.446,1.0,.54,f==='fold-map'?.35+s.motion*.63:.90,false);
    if(f==='airport-map')at(.455,-.468,.44,plane);
    if(f==='bus-photo')at(.46,-.468,.49,()=>d.photo(()=>bus('ZOO',0,'#d7a951')));
  }
  if(['dated-ticket','letter-ticket','today-ticket','two-tickets','bus-seat','printer','echo','taxi-teacher','point-bus','chosen-bus'].includes(f)){
    const timeShift=f==='echo'?.14*sinPhase(t*2):0;
    at(-.59+timeShift,-.161,.98,()=>ticket20(f==='dated-ticket'||f==='today-ticket'?artWord("a788a66ff5d"):null,.82,'#f1d7a1'),-.12);
    at(.42-timeShift,-.163,.98,()=>ticket20(f==='dated-ticket'?artWord("a72a9e4d09f"):null,.82,'#d4d7b9'),.13);
    if(taxi){at(.67,.12,.72,()=>car('#cbad71'));at(-.32,-.17,.61,()=>d.photo(()=>a1PhotoPeople(d,2)));}
    if(f==='bus-seat')at(.37,-.457,.56,d.chair);
    if(f==='printer'){box(-.24,-.534,.53,.301,'#777084',.032);box(-.174,-.384,.395,.054,'#4e4e63',.014);}
  }
  if(f==='selection'||f==='two-tickets'||f==='chosen-bus'||f==='point-bus'||f==='zoo-gate'||done){
    arrow(.15,-.546,-.81,-.82,'#e8c17a');
    d.c.strokeStyle='#f8e399';d.c.lineWidth=.039;d.c.beginPath();d.c.ellipse(-1.18,-.72,.88,.48,.08,0,Math.PI*2);d.c.stroke();
  }
  if(done){at(-1.11+.09*sinPhase(t),-.491,1.72,()=>giraffe(t,s.motion>.5));curve('#f0b492',.070,[-.72,-2.351],[-.46,-2.36],[-.52,-2.52],[-.65,-2.51]);}
}

function a1Choir20(d,s,t){
  const {box,dot,line,shape,curve,label,at,tag,card,phone,micStand,speaker,guitar,portrait,photo,bus,dog,ticket20,arrow}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  box(-2.66,-2.22,.99,1.62,'#90716e',.066);box(-2.56,-2.11,.79,1.47,'#a88f86',.045);
  box(-2.47,-1.97,.62,.491,'#a6bcb8',.04);a1Notice(d,-2.15,-1.50,'CHOR','');
  a1Garland(d,-1.50,2.55,-2.12,t);
  box(-1.21,-.12,2.38,.163,'#a08470',.063);box(-1.26,-.155,2.44,.067,'#c29b79',.023);
  box(-.76,-.29,1.52,.166,'#a48472',.03);box(-.80,-.34,1.60,.065,'#ceaa86',.02);
  at(-1.48,.063,.92,speaker);at(1.39,.074,1.02,speaker);
  at(.28,.020,1.13,micStand);
  const approach=['choir-arrival','dog-lead','lead-circle','choir-group','dog-mic','choir-dog'].includes(f);
  if(approach||f==='station-bus'||done){const X=done?.16:1.36-.48*s.motion;at(X,.075,.68,()=>dog(t));}
  if(['dog-lead','lead-circle'].includes(f))d.scarf(-.4,-.38,1.09,-.084,.034,'#a57a78',.17,t);
  if(['message','call','help','two-phones','hear','shelter','station-bus','dog-away'].includes(f)){
    at(-.08,.032,.80,()=>d.table(1.39,.61));
    const X=f==='two-phones'?-0.426:-.064;
    at(X,-.445,.90,()=>phone(()=>a1PhotoPeople(d,1),true));
    if(['two-phones','help','shelter'].includes(f))at(.49,-.44,.89,()=>phone(()=>{d.routeMap(0,.18,.66,.45,.67,false);},false));
    if(f==='station-bus'||f==='shelter')at(.28,-.56,1,()=>bus(artWord("a675d74d435")));
    if(f==='hear'){curve('#d9b582',.028,[.29,-.936],[.38,-.874],[.36,-.765],[.31,-.73]);curve('#d9b582',.023,[.42,-.978],[.55,-.883],[.54,-.736],[.42,-.669]);}
  }
  if(['leads','lena-plugs','sockets','instrument-labels','help'].includes(f)){
    const group=f==='sockets'?3:2;
    const hues=['#aa7781','#678f9c','#bd9b6d'];
    for(let k=0;k<group;k++){
      const x=(k-(group-1)/2)*.65;
      curve(hues[k],.042,[x,-.775],[x-.46,-.45],[x+.24,-.245],[x,.08]);
      box(x-.096,-.828,.188,.134,'#625a6b',.04);dot(x,-.766,.052,.046,hues[k]);
      if(!p)tag(f==='sockets'?['der','den','dem'][k]:['sehen','helfen'][k],x,-.349,.56);
    }
    if(f==='lena-plugs')at(.058,-.865,.73,()=>photo(()=>a1PhotoPeople(d,1)));
  }
  if(f==='instrument-labels'){at(-.49,-.11,.86,guitar);at(.71,-.11,.62,speaker);}
  if(f==='polite-card'||f==='two-cards'){
    at(0,.024,.74,()=>d.table(1.49,.62));
    card(-.62,-.934,.57,.47,'#e8d7b1',()=>{});card(.050,-.934,.57,.47,'#e2d8bd',()=>{});
    if(!p){tag('Ihnen',-.34,-.690,.48);tag('ihnen',.335,-.681,.48);}
  }
  if(f==='choir-group'||done){at(.095,-.141,.78,()=>a1PhotoPeople(d,6));}
  if(done){for(let i=0;i<5;i++)dot(.38+i*.11,-.81-.096*i+sinPhase(t+i)*.056,.045,.045,i%2?'#ead08e':'#ae8ba0');}
}

function a1PuppetTheatre20(d,s,t){
  const {c,box,dot,line,shape,curve,label,at,tag,card,pegs,portableSign,dragon,moon,crown,shoe,timer,phone,stopSign,camera,cup,ticket20}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale,phase=s.phase||0;
  const open=done||['curtain-pegs','rejoin','long-dragon','roar-phone','roaring-slipper'].includes(f);
  const front=1.69;
  // A real sheet is held by the two grammar pegs, with cut-paper performers below it.
  box(-front,-1.92,front*2,1.65,'#86676a',.067);box(-front+.067,-1.844,front*2-.134,1.50,'#635268',.043);
  a1Garland(d,-1.60,1.59,-1.89,t);
  line('#ba9b71',.060,[-1.67,-1.64],[1.68,-1.64]);
  const curtainMotion=open?(0.72+0.25*s.motion):.085;
  for(const side of [-1,1]){
    const x=side>0?front-.087:-front+.087;
    const inner=side*(curtainMotion*.89+.095);
    shape(side>0?'#dcc3a1':'#e8d0aa',[x,-1.59],[inner,-1.59],[inner+side*.13,-.343],[x,-.345]);
    for(let i=0;i<4;i++)curve('#ab89a054',.018,[x+(inner-x)*i/5,-1.58],[x+(inner-x)*i/5+.036*side,-1.203],[x+(inner-x)*i/5-.025*side,-.735],[x+(inner-x)*i/5+.042*side,-.372]);
    pegs(x+(inner-x)*.27,-1.624,side>0?'#c6a87d':'#90a4a0',side*.078);
  }
  box(-front-.104,-.363,front*2+.208,.144,'#b08c74',.051);
  const speaker=window.__film?.S?.line?.who;
  const lastTime=done?0:phase===0?60:Math.max(1,60-phase*7);
  const remaining=speaker&&speaker!=='narrator'&&!done?Math.max(0,lastTime-Math.floor(s.t%3)):lastTime;
  at(1.64,-2.0,.9,()=>timer(remaining===60?'1:00':'0:'+String(remaining).padStart(2,'0'),true));
  if(['moon','closed-stage','long-pegs','clock-card','long-dragon','roar-phone','roaring-slipper'].includes(f)){
    line('#d7c9a2',.017,[.88,-1.68],[.88,-1.34]);
    at(.87,-.928+.033*sinPhase(t*3),.73,()=>moon(f==='roaring-slipper'?t:0),done?sinPhase(t*2)*.09:0);
  }
  if(f==='crown'||f==='opening-pegs')at(-.64,-.206,.81,crown,.08*sinPhase(t));
  if(['dragon-sticks','mask','slipper','long-dragon','roaring-slipper','roar-phone'].includes(f)){
    const isLong=f==='long-dragon',slip=['slipper','roaring-slipper','roar-phone'].includes(f);
    at(.15-.21*s.motion,-.214,1.10,()=>dragon(t,done||f==='dragon-sticks'||f==='roar-phone',isLong,slip),slip?sinPhase(t*4)*.11:0);
    if(f==='roar-phone')at(.56,-.244,.57,()=>phone(null,true));
  }
  if(f==='laugh-sign')at(0,-1.38,.86,()=>portableSign('☺',.53));
  if(f==='no-camera'){
    at(0,-1.219,.72,camera);line('#b67071',.050,[-.196,-1.494],[.203,-1.219]);
  }
  if(f==='wish-message'){
    card(-.49,-1.082,.98,.566,'#e3ccaa',(X,Y)=>{at(X-.257,Y+.18,.6,()=>ticket20(null,.55));at(X+.241,Y+.20,.6,shoe,-.10);});
  }
  if(f==='phone'||f==='phone-pegs')at(-.06,-.171,.79,()=>phone(()=>a1PhotoPeople(d,1),true));
  if(f==='tea')at(.17,-.192,.96,()=>cup('#9db3a8',true));
  if(f==='home-card')at(.15,-.178,.8,()=>d.house('#ceab8c'));
  if(['opening-pegs','long-pegs','clock-card','two-rows','phone-pegs','curtain-pegs','rejoin','long-dragon'].includes(f)){
    const spread=f==='long-dragon'?1.09*s.motion+.25:.84;
    line('#c6ab83',.036,[-1.49,-.766],[1.47,-.766]);
    pegs(-spread,-.737,'#8ca8a6',-.09);pegs(spread,-.737,'#d4ae80',.09);
    if(!p){
      const content={'opening-pegs':['kann','spielen'],'long-pegs':['muss','halten'],'clock-card':['muss','halten'],
        'two-rows':['wollen','tanzen'],'phone-pegs':['müssen','anrufen'],'curtain-pegs':['könnt','anfangen'],
        'rejoin':['könnt',s.motion<.55?artWord("ac5b2ef506a"):'anfangen'],'long-dragon':['kann','spielen']}[f];
      at(-spread,-.406,.84,()=>portableSign(content[0],.70,'#d4c3a5'));
      at(spread,-.406,.84,()=>portableSign(content[1],.78,'#e5cba0'));
      if(f==='clock-card')at(-1.36,-.451,.61,()=>d.clock(7,0));
    }
  }
  if(done)at(-1.03,-.053,.76,shoe,-.32* Math.sin(t*7));
}

function a1ConcertCafe20(d,s,t){
  const {box,dot,line,shape,curve,label,at,tag,card,table,chair,piano,camera,cup,phone,book,clock,ticket20,portableSign,arrow}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  const blinds=f==='open-blinds'||f==='balcony'||done, blocked=f==='pillar';
  // The lower bandstand is visible through one opening; the pillar and reservation control the sightline.
  box(-1.46,-2.22,2.92,1.55,'#8c756b',.115);box(-1.377,-2.133,2.755,1.393,'#829692',.084);
  box(-1.32,-2.080,2.64,1.28,blinds?'#80978d':'#b4c1ab',.054);
  d.shape('#6e797c',[-1.32,-.93],[1.32,-.96],[1.32,-.80],[-1.32,-.80]);
  if(!blocked)at(.08,-.80,.77,()=>piano(false));
  if(blinds||f==='audience')a1Garland(d,-1.24,1.24,-2.05,t);
  const curtain=blinds?.10+.22*(1-s.motion):.47;
  for(const side of [-1,1]){
    const x=side*1.32, inner=side*(1.30-curtain);
    shape('#aa797b',[x,-2.09],[inner,-2.09],[inner+side*.12,-.82],[x,-.82]);
    line('#c6948c',.027,[inner+side*.086,-2.05],[inner+side*.16,-.852]);
  }
  if(blocked)box(.13,-2.21,.317,1.49,'#b89f86',.043);
  box(-1.49,-.796,2.97,.133,'#b89c7e',.043);
  at(1.56,.045,.83,()=>table(1.18,.74,true));at(-1.27,.056,.75,()=>table(1.26,.66,true));
  at(.877,.024,.73,chair);at(1.87,.051,.78,chair);
  at(2.24,-1.62,.63,()=>clock(7,f==='reservation-time'?59:43));
  if(['reserved','pillar','reservation-time','empty-seat','window-seat','open-blinds'].includes(f)){
    const revealed=f==='reservation-time'||blinds;
    at(1.59,-.551,.94,()=>portableSign(p?null:revealed?artWord("a4b4f0938c7"):'Reserviert',.92));
    if(!revealed)at(1.74,-.633,.66,()=>cup('#a8aea1',false));
    if(f==='empty-seat')arrow(.30,-.55,.91,-.56,'#ebca83');
  }
  if(f==='calendar'||f==='yesterday'){
    at(-.22,-.784,.84,()=>portableSign(p?null:f==='calendar'?'20:00':'Gestern',.94));
    for(let i=0;i<7;i++)box(-.57+i*.105,-.753,.071,.114,i<5?'#b48586':'#bab493',.017);
  }
  if(f==='piano-photos')for(let i=0;i<3;i++){at(-.86+i*.70,-.199,.68,()=>d.photo(()=>a1PhotoPeople(d,1)),i*.072-.11);}
  if(f==='trumpet'){
    at(.101,-.41,.86,()=>{line('#d1a968',.043,[-.269,-.29],[.109,-.287],[.321,-.169]);line('#aa875b',.024,[-.103,-.235],[.113,-.246],[.241,-.278]);dot(.323,-.161,.059,.073,'#b08758');});
  }
  if(f==='banner'||f==='friend-folder'){
    box(-.81,-1.26,1.58,.36,'#e9cb9c',.035);
    if(!p)label(f==='banner'?artWord("a1994170920"):artWord("ab396e9e023"),-.014,-1.082,.139);
    if(f==='friend-folder')at(.84,-.405,.72,()=>book('#87979d',false));
  }
  if(['tea','bill','tray','menu','menu-pages','camera'].includes(f)){
    const x=1.49,y=-.547;
    if(f==='tea')at(x,y,.84,()=>cup('#86a09a',true));
    if(f==='bill')at(x,y,.87,()=>ticket20(!p?'Rechnung':null,.72));
    if(f==='tray'){dot(x,y-.043,.328,.075,'#8b777d');at(x-.11,y-.058,.73,()=>cup('#96b2a4',true));}
    if(f==='menu'||f==='menu-pages')at(x,y,.94,()=>book('#86a0a0',true),.043+.055*sinPhase(t));
    if(f==='camera')at(x,y,.9,camera);
  }
  if(f==='home-card')at(-.04,-.026,.67,()=>d.house('#c8a47f'));
  if(f==='pedals'||f==='audience'){
    for(let i=0;i<3;i++){
      const x=(i-1)*.52,y=-.132;
      at(x,y,.73,()=>{box(-.064,-.025,.129,.031,'#cfaa73',.018);line('#ad9e81',.024,[0,-.013],[0,-.194]);
        if(i===0)at(0,-.166,.46,()=>ticket20(null,.6));if(i===1)at(0,-.170,.43,()=>clock(8,0));if(i===2)at(0,-.16,.54,()=>portableSign('✓',.32));});
    }
  }
  if(done){line('#d3b280',.042,[-1.29,-.933],[1.28,-.933]);for(let i=0;i<6;i++)line('#be9c73',.025,[-1.25+i*.49,-.939],[-1.25+i*.49,-.793]);}
}

function a1Skeleton20(d,x,y,scale,tilt=0){
  const {box,dot,line,shape,curve,at}=d;
  at(x,y,scale,()=>{
    const bone='#e8d8b3',edge='#c6b095';
    line('#957b74',.061,[-1.04,-.458],[-1.04,.099]);line('#957b74',.058,[.710,-.541],[.710,.094]);
    curve(edge,.083,[-1.620,-.52],[-.81,-.22],[-.11,-.93],[.66,-.824]);
    curve(bone,.054,[-1.62,-.531],[-.81,-.24],[-.11,-.95],[.66,-.834]);
    curve(edge,.085,[.65,-.834],[.98,-.87],[.90,-1.229],[1.18,-1.288]);
    curve(bone,.052,[.65,-.839],[.98,-.88],[.89,-1.24],[1.18,-1.295]);
    for(let i=0;i<6;i++){
      const x=-.59+i*.177,y=-.60-i*.043;
      curve(edge,.052,[x,y],[x-.23,y+.095],[x-.09,y+.416],[x+.105,y+.377]);
      curve(bone,.028,[x,y],[x-.23,y+.095],[x-.09,y+.408],[x+.105,y+.367]);
    }
    for(const x of [-.45,.23]){line(edge,.075,[x,-.532],[x+.125,-.202],[x+.31,.080]);line(bone,.046,[x,-.537],[x+.125,-.207],[x+.31,.074]);}
    shape(edge,[.982,-1.285],[1.171,-1.399],[1.53,-1.356],[1.66,-1.204],[1.40,-1.135],[1.095,-1.132]);
    shape(bone,[.997,-1.284],[1.174,-1.383],[1.518,-1.346],[1.645,-1.218],[1.38,-1.152],[1.104,-1.146]);
    dot(1.367,-1.285,.071,.051,'#8f7b78');dot(1.525,-1.252,.037,.026,'#9c8583');
    line(edge,.026,[1.082,-1.108],[1.347,-1.054],[1.628,-1.162]);
    for(let i=0;i<4;i++)shape('#e6d6b4',[1.238+i*.096,-1.148],[1.290+i*.096,-1.172],[1.280+i*.096,-1.107]);
  },tilt);
}
function a1Museum20(d,s,t){
  const {c,box,dot,line,shape,curve,label,at,tag,card,clock,pillow,torch,pan,tent,luggage20,ticket20,stopSign,camera,phone,portableSign,timer}=d;
  const f=s.focus,p=s.mode==='practice',done=s.finale;
  box(-1.80,-.208,3.57,.205,'#8f7665',.037);
  a1Skeleton20(d,.08,-.210,1.19,.02);
  box(1.646,-.882,1.058,.635,'#957569',.045);box(1.572,-.91,1.198,.135,'#bd9a80',.04);a1Notice(d,2.19,-.943,artWord("ae59da5e0b8"),'');
  at(2.17,-1.529,.74,()=>clock(done?10:9,done?0:59));
  box(-2.57,-1.002,.69,.632,'#a0b1ae54',.055);box(-2.63,-.416,.79,.147,'#836f68',.024);
  for(let i=0;i<3;i++)dot(-2.48+i*.22,-.61,.079,.104,'#cdb995');
  const open=['packing','open-bag','empty-bag','close-bag'].includes(f);
  at(.08,.11,1.03,()=>luggage20(open&&!(f==='close-bag'&&s.motion>.9),'#8c7c95'));
  if(f==='packing'||f==='pillow'||f==='pillow-card'){at(-.54,.06,.94,()=>pillow('#b9b6a3',-.08));if(f==='packing')at(.49,.094,.59,pan);}
  if(f==='tent'||f==='tent-card')at(.245,.017,.75-.13*s.motion,()=>tent('#b7a58a',.27));
  if(['torch','torch-rows','screening'].includes(f))at(-.36,.095,.82,()=>torch(t,f!=='screening'));
  if(f==='mats'||f==='help-card')for(let i=0;i<2;i++){const x=-.92+i*.96;box(x,.030,.9,.195,i?'#a78590':'#8ba19c',.041);at(x+.113,.069,.53,pillow);}
  if(f==='books')at(-.31,.114,.86,()=>d.book('#879b91',true));
  if(f==='record'||f==='speaker-swap'){
    at(.63,.03,.99,()=>phone(()=>a1PhotoPeople(d,1),true));curve('#e0c396',.028,[1.9,-.981],[1.61,-1.04],[1.14,-.475],[.72,-.532]);
  }
  if(f==='camera-cards'||f==='three-signs'||f==='pillow-card'||f==='tent-card'||f==='moon-slips'){
    const cardY=-.602;
    for(let k=0;k<(f==='three-signs'?3:2);k++){
      const x=-.81+k*.843;
      card(x-.31,cardY-.49,.62,.551,k%2?'#e5c3a1':'#d8d3aa',(X,Y)=>{
        if(f==='camera-cards')at(X,Y+.15,.705,camera);
        else if(f==='tent-card'||f==='three-signs'&&k===1)at(X,Y+.215,.37,tent);
        else if(f==='moon-slips')at(X,Y+.185,.48,()=>d.moon(t));
        else if(f==='three-signs'&&k===2)at(X,Y+.20,.53,()=>phone(null,true));
        else at(X,Y+.14,.62,pillow);
        if(k===1&&!p&&s.motion>.45)line('#b57373',.031,[X-.136,Y+.073],[X+.135,Y-.102]);
      });
    }
  }
  if(f==='two-doors'||f==='home-door'||f==='home-map'){
    for(let i=0;i<2;i++){
      const x=-1.79+.57*i;
      box(x,-1.16,.50,1.050,'#8b7479',.046);box(x+.044,-1.10,.412,.946,i===1&&s.motion>.55?'#a4767f':'#b2ac93',.026);
      dot(x+.381,-.668,.029,.029,'#dbb47f');
    }
    if(f==='home-map')at(-1.57,-.08,.61,()=>d.house('#d2b094'));
  }
  if(f==='ten'||f==='pan'||done)at(-.88,-.03,1.02,()=>timer(done?'10:00':'9:59',true));
  if(f==='pan'||done){at(.43+(.13*s.motion),.048,1.11,()=>pan(done));if(done)line('#bdcfbf',.027,[.48,-.104],[.24,-.384]);}
}

const A1_WORLDS_20 = {
  lobby:a1Lobby20, 'sign-shop':a1SignShop20, portraits:a1Portraits20, 'scarf-stations':a1ScarfStations20,
  'camp-laundry':a1Camp20,'rain-buses':a1RainBuses20,choir:a1Choir20,puppets:a1PuppetTheatre20,
  'concert-cafe':a1ConcertCafe20,museum:a1Museum20,
};
const A1_INTERIORS_20={lobby:'cloakroom',choir:'breakfast',puppets:'breakfast','concert-cafe':'breakfast',museum:'cloakroom'};
const A1_RETRY_20={lobby:[.14,-.43],'sign-shop':[.22,-.66],portraits:[.90,-.59],'scarf-stations':[.17,-.61],
  'camp-laundry':[.12,-.58],'rain-buses':[.02,-.89],choir:[.22,-.64],puppets:[.12,-.66],'concert-cafe':[.86,-.67],museum:[.06,-.45]};
function a1PracticePaint20(d,s,t,world){
  if(s.mode!=='practice')return;
  const {c,box,dot,line,shape,curve,at,portableSign,ticket20,pegs,pencil,scarf,bus,sock,bag,umbrella,chair,torch,pillow,pan,micStand}=d;
  const total=currentScene.practice.length;
  const right=Array.from({length:total},(_,i)=>Boolean(s.printMask &(1<<i)));
  const y=.35;
  if(world==='lobby'||world==='sign-shop'){
    const bg=world==='lobby'?'#a88379':'#9f7d69';
    box(-1.62,y-.094,3.24,.191,bg,.047);box(-1.57,y-.063,3.14,.134,'#d1b48e',.040);
    right.forEach((ok,i)=>{
      const x=(i-(total-1)/2)*.281;
      if(!ok){box(x-.096,y-.032,.191,.073,'#b89e83',.025);return;}
      if(world==='lobby')at(x,y+.065,.42,()=>ticket20(null,.57,i%3===0?'#d69d83':'#eed1a0'),i%2?.12:-.1);
      else at(x,y+.077,.43,()=>portableSign(null,.55,i%2?'#e2c491':'#d0a47d'));
    });
  }
  if(world==='portraits'){
    box(-1.60,y-.106,3.20,.206,'#b99b80',.047);
    right.forEach((ok,i)=>{const x=(i-(total-1)/2)*.28;
      if(ok)at(x,y+.003,.389,()=>pencil(i%3===0?'#7295a4':'#a28484',-.42));
      else dot(x,y-.006,.040,.041,'#d6c1a5');});
  }
  if(world==='scarf-stations'){
    const route=.95* (s.prints / total)+.05;
    box(-1.68,y-.128,3.36,.267,'#d6ba90',.056);
    line('#ae9f86',.018,[-1.47,y],[1.48,y]);
    scarf(-1.48,y,-1.48+2.96*route,y,.085,'#bd7571',.02,t);
    right.forEach((ok,i)=>dot(-1.42+i*2.84/(total-1),y,.044,.044,ok?'#f7dead':'#b89e83'));
  }
  if(world==='camp-laundry'){
    curve('#b29a7e',.021,[-1.58,y-.106],[-.62,y-.184],[.44,y+.083],[1.57,y-.10]);
    right.forEach((ok,i)=>{const x=(i-(total-1)/2)*.31;
      pegs(x,y-.041,ok?['#77999c','#bd897f','#a3a383'][i%3]:'#a38875',i%2?.19:-.14);
      if(ok)at(x+.039,y+.107,.25,i%2===0?()=>sock('#c79382',.2):()=>bag('#849c93'));
    });
  }
  if(world==='rain-buses'){
    box(-1.43,y-.124,2.86,.244,'#a8b1a2',.048);
    for(let i=0;i<total;i++){
      const x=(i-(total-1)/2)*.321;
      box(x-.124,y-.078,.248,.150,right[i]?'#efd293':'#c7d2c6',.032);
      if(right[i])line('#7d9d9f',.017,[x-.033,y+.029],[x+.033,y-.042]);
    }
  }
  if(world==='choir'){
    box(-1.48,y-.125,2.96,.25,'#907e87',.044);
    right.forEach((ok,i)=>{
      const x=(i-(total-1)/2)*.339;
      dot(x,y,.067,.067,'#514d60');
      if(ok){const colors=['#7299a4','#c88d88','#d2ad77'];dot(x,y,.042,.042,colors[i%3]);
        curve(colors[i%3],.033,[x,y],[x+.075,y+.195],[x+.125,y+.223],[x+.16,y+.135]);}
    });
  }
  if(world==='puppets'){
    curve('#b0987e',.028,[-1.44,y-.107],[-.38,y+.028],[.45,y+.062],[1.44,y-.10]);
    right.forEach((ok,i)=>{const x=(i-(total-1)/2)*.306, y0=y+.004*Math.abs(i-4);
      pegs(x,y0-.008,ok?['#89a6a6','#d2aa7e','#ba888c'][i%3]:'#b6a18b',i%2?.14:-.17);
      if(ok)at(x+.018,y0+.116,.44,()=>portableSign(null,.49,'#edd5aa'));
    });
  }
  if(world==='concert-cafe'){
    box(-1.40,y-.090,2.80,.195,'#c0a694',.035);
    right.forEach((ok,i)=>{const x=(i-(total-1)/2)*.31;
      if(ok)at(x,y+.035,.33,chair,-.105);else dot(x,y,.041,.042,'#ab9588');
    });
  }
  if(world==='museum'){
    box(-1.46,y-.106,2.92,.235,'#ac908a',.048);
    const images=[pillow,()=>d.tent('#9ba18b'),()=>torch(0,false),()=>d.timer('10',true),()=>d.phone(null),pillow,pan,()=>d.luggage20()];
    right.forEach((ok,i)=>{const x=(i-(total-1)/2)*.32;
      if(ok)at(x,y+.076,.277,images[i]);else box(x-.084,y-.069,.166,.117,'#c3aa9b',.023);
    });
  }
  if(s.retry&&!s.reveal&&!s.finale){
    const [x,z]=A1_RETRY_20[world];
    c.save();c.globalAlpha=.40+.17*Math.sin(t*5.1);
    c.strokeStyle='#f5d58c';c.lineWidth=.049;c.beginPath();c.ellipse(x,z,.57,.33,0,0,Math.PI*2);c.stroke();c.restore();
  }
}
function createA1Studio20(background,foreground){
  const story=currentScene;
  const world=story.world;
  const stage=createVillage(background,foreground), V=stage.V;
  Object.assign(V, story.setStart);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const indoor=A1_INTERIORS_20[world];
  stage.draw=(time,dt)=>{
    V.t=time;
    const {dpr,W,cam,gy}=V, z=cam.z*dpr;
    if(!(z>0))return;
    const x=(W/2-cam.x*cam.z)*dpr,y=(gy+.02*cam.z)*dpr,now=reduced?0:time;
    const paint=background.getContext('2d');
    paint.setTransform(1,0,0,1,0,0);paint.clearRect(0,0,background.width,background.height);
    paint.save();paint.setTransform(z,0,0,z,x,y);
    const d=a1Art20(paint);
    if(indoor)a1Indoor(d,V,now,indoor);else a1Outdoor(d,V,now,world);
    if(world==='museum'){
      const far=V.W/V.cam.z/2+3,top=-V.gy/V.cam.z-.4;
      const dim=paint.createLinearGradient(0,top,0,.8);dim.addColorStop(0,'#56607860');dim.addColorStop(1,'#554b6c49');
      paint.fillStyle=dim;paint.fillRect(-far,top,2*far,V.H/V.cam.z+1);
    }
    A1_WORLDS_20[world](d,V,now);
    paint.restore();
    const front=foreground.getContext('2d');
    front.setTransform(1,0,0,1,0,0);front.clearRect(0,0,foreground.width,foreground.height);
    front.save();front.setTransform(z,0,0,z,x,y);
    a1PracticePaint20(a1Art20(front),V,now,world);
    front.restore();
  };
  return stage;
}

export function a1Art30(canvas) {
  const d = a1Art20(canvas);
  const { c, box, dot, line, shape, curve, at, tag, card, label, cream, ink, brass } = d;
  function reel(x, y, radius, t, color='#8b7374') {
    dot(x,y,radius,radius,'#5b5058');
    dot(x,y,radius*.9,radius*.9,color);
    for (let i=0;i<3;i++) {
      const angle=t+i*2*Math.PI/3, arm=radius*.50;
      dot(x+Math.cos(angle)*arm,y+Math.sin(angle)*arm,radius*.217,radius*.217,'#514959');
    }
    dot(x,y,radius*.213,radius*.213,'#e2be89');
    dot(x,y,radius*.081,radius*.081,'#796367');
  }
  function paperStrip(x,y,w,h,color=cream) {
    box(x+.035,y+.036,w,h,'#715d645f',.028);
    box(x,y,w,h,color,.026);
    for (let p=.096;p<w-.045;p+=.153) dot(x+p,y+h-.046,.018,.013,'#ab947e');
  }
  function frame(x,y,w,h,fn,paper='#f0ddae',tilt=0) {
    at(x,y,1,()=>{
      box(-w/2+.028,-h+.03,w,h,'#6d585879',.018);
      box(-w/2,-h,w,h,paper,.021);
      box(-w/2+.043,-h+.044,w-.086,h-.126,'#a3aaa0',.014);
      c.save();
      c.beginPath(); c.roundRect(-w/2+.042,-h+.042,w-.084,h-.125,.012); c.clip();
      if (fn) fn(0,-.113,w-.084,h-.125);
      c.restore();
      line('#fbecd38d',.01,[-w/2+.06,-.063],[w/2-.06,-.063]);
    },tilt);
  }
  function calendar(x,y,w,h,month,day,color='#ae7169',tick=0) {
    const x0=x-w/2,y0=y-h;
    box(x0+.038,y0+.044,w,h,'#6b535767',.03);
    box(x0,y0,w,h,'#f4dfb5',.039); box(x0,y0,w,h*.21,color,.035);
    for (const sign of [-1,1]) {
      box(x+sign*w*.315-.018,y0-.058,.035,.129,'#866b65',.014);
    }
    if (month) label(month,x,y0+h*.11,Math.min(.118,w/Math.max(4,month.length)*1.43),'#fff2d5','800');
    if (day) label(day,x,y0+h*.58,h*.36,ink,'790','Georgia');
    if (!day) {
      for (let i=0;i<21;i++) {
        const X=x0+w*(.125+.121*(i%7)),Y=y0+h*(.42+.166*Math.floor(i/7));
        dot(X,Y,.026,.029,i===tick?'#a85f62':'#b7a18b');
      }
    }
    line('#c1a68c',.013,[x0+.07,y0+h*.88],[x0+w-.07,y0+h*.88]);
  }
  function scissors(x,y,scale,opening=.27,rotation=.15) {
    at(x,y,scale,()=>{
      dot(-.12,.11,.092,.075,'#af6d63');dot(.12,.11,.092,.075,'#af6d63');
      dot(-.12,.11,.05,.041,'#e2c8a4');dot(.12,.11,.05,.041,'#e2c8a4');
      shape('#b1afa3',[-.11,.046],[.026,-.092],[.19+opening,-.37],[.10+opening,-.128],[.002,.023]);
      shape('#d1cbbb',[.12,.046],[-.023,-.092],[-.19-opening,-.37],[-.10-opening,-.128],[-.002,.023]);
      dot(0,-.015,.026,.027,'#7d7f74');
    },rotation);
  }
  function kite(x,y,scale,color='#be7468',angle=0) {
    at(x,y,scale,()=>{
      shape('#785461',[0,-.56],[.38,-.27],[0,.19],[-.37,-.27]);
      shape(color,[0,-.545],[.35,-.27],[0,.16],[-.35,-.27]);
      shape('#e5ba7a',[0,-.535],[.35,-.27],[0,-.26]);
      shape('#6e98a2',[0,-.26],[-.35,-.27],[0,.16]);
      line('#f4d9a1',.017,[0,-.54],[0,.155]);line('#f4d9a1',.015,[-.35,-.27],[.35,-.27]);
    },angle);
  }
  function bow(x,y,color='#c5796f',angle=0) {
    at(x,y,1,()=>{
      shape(color,[0,0],[-.16,-.085],[-.135,.080],[0,.014],[.138,.093],[.163,-.083]);
      box(-.037,-.038,.078,.075,'#d4aa83',.015);
    },angle);
  }
  function envelope(x,y,w,h,color='#ead6aa',open=false) {
    box(x-w/2+.027,y-h+.031,w,h,'#705a5e69',.035);
    box(x-w/2,y-h,w,h,color,.035);
    const peak=open?y-h*.15:y-h*.43;
    shape('#f6e5b9',[x-w*.49,y-h+.027],[x+w*.49,y-h+.027],[x,peak]);
    line('#b7a089',.012,[x-w*.48,y-h+.029],[x,peak],[x+w*.48,y-h+.028]);
    line('#c5ad92',.012,[x-w*.473,y-.034],[x-w*.16,y-h*.49]);
    line('#c5ad92',.012,[x+w*.473,y-.034],[x+w*.16,y-h*.49]);
  }
  function stamp(x,y,color='#8bada4',symbol='',angle=0) {
    at(x,y,1,()=>{
      box(-.147,-.183,.294,.366,'#f5dfa9',.017);
      box(-.111,-.145,.222,.288,color,.019);
      for (let i=0;i<6;i++) for (const k of [-1,1]) dot(-.12+i*.049,k*.175,.015,.013,'#c7a981');
      if (symbol) label(symbol,0,-.003,.123,'#fff0c8','800');
    },angle);
  }
  function paw(x,y,scale,color='#9a706c',angle=0) {
    at(x,y,scale,()=>{
      dot(0,.026,.084,.061,color);
      for (const [X,Y,i] of [[-.088,-.05,-.4],[-.035,-.09,-.15],[.036,-.088,.15],[.087,-.05,.4]]) {
        dot(X,Y,.028,.038,color,i);
      }
    },angle);
  }
  function glasses(x,y,scale,brown='#685966') {
    at(x,y,scale,()=>{
      dot(-.157,-.03,.13,.108,brown);dot(.157,-.03,.13,.108,brown);
      dot(-.157,-.028,.096,.077,'#c2d7cf');dot(.157,-.028,.096,.077,'#c2d7cf');
      curve(brown,.029,[-.057,-.067],[-.027,-.101],[.029,-.101],[.064,-.061]);
      line('#f0e4cb',.018,[-.203,-.005],[-.129,-.073]);line('#f0e4cb',.018,[.111,-.009],[.182,-.073]);
    });
  }
  function cat(x,y,scale,t,pose='sit',color='#9f7967') {
    at(x,y,scale,()=>{
      const curl=pose==='curl', jump=pose==='jump';
      c.save();
      if (jump) c.rotate(-.27);
      curve('#695663',.073,[.10,-.094],[.27,-.07],[.40,-.10-Math.sin(t*3)*.072],[.345,-.261-Math.sin(t*3)*.067]);
      curve('#fff0d5',.065,[.324,-.14],[.368,-.164],[.381,-.197-Math.sin(t*3)*.052],[.345,-.261-Math.sin(t*3)*.067]);
      dot(.029,-.104,curl?.171:.131,curl?.10:.17,color);
      dot(-.114,curl?-.114:-.24,.109,.094,color);
      shape(color,[-.206,curl?-.162:-.277],[-.214,curl?-.246:-.362],[-.13,curl?-.197:-.311]);
      shape(color,[-.099,curl?-.195:-.316],[-.050,curl?-.25:-.37],[-.029,curl?-.15:-.263]);
      for (const X of [-.157,-.083]) dot(X,curl?-.122:-.252,.013,.009,'#524856');
      dot(-.123,curl?-.102:-.23,.014,.009,'#e4b7aa');
      dot(-.117,-.027,.055,.023,'#f6dfbf');dot(-.032,-.027,.058,.022,color);
      line('#745a5e8c',.015,[.078,-.17],[.13,-.135]);line('#745a5e8c',.015,[.081,-.114],[.131,-.087]);
      c.restore();
    });
  }
  function medal(x,y,scale,bitten=false) {
    at(x,y,scale,()=>{
      line('#866573',.077,[-.17,-.48],[0,-.19],[.17,-.48]);
      line('#a58186',.04,[-.17,-.48],[0,-.19],[.17,-.48]);
      dot(0,-.027,.175,.174,'#8f684f');dot(0,-.046,.159,.158,'#dfb76d');
      dot(0,-.046,.119,.117,'#eac984'); label('1',0,-.04,.138,'#9b6e54','800');
      if (bitten) for (const [X,Y] of [[.141,-.151],[.179,-.098],[.19,-.043]]) dot(X,Y,.049,.048,'#cbd3c9');
    });
  }
  function pizza(x,y,scale,slice=false) {
    at(x,y,scale,()=>{
      if (slice) {
        shape('#a87854',[-.28,-.24],[.29,-.22],[.02,.132]);
        shape('#e4ab65',[-.246,-.198],[.233,-.18],[.017,.10]);
        for(const [X,Y] of [[-.14,-.158],[.075,-.139],[.015,-.041]])dot(X,Y,.039,.022,'#aa6959');
      } else {
        dot(0,-.053,.36,.172,'#9e7555');dot(0,-.068,.336,.155,'#ddaa66');
        dot(0,-.073,.299,.122,'#edc783');
        for(const [X,Y] of [[-.175,-.089],[.16,-.104],[-.018,-.119],[.026,-.023],[.192,-.040]]) dot(X,Y,.037,.025,'#aa6959');
      }
    });
  }
  return {...d,reel,paperStrip,frame,calendar,scissors,kite,bow,envelope,stamp,paw,glasses,cat,medal,pizza};
}

function a1Finn30(d,x,y,scale,rise,wave,time) {
  const {at,dot,box,line,shape,curve}=d;
  at(x,y,scale,()=>{
    const sway=Math.sin(time*2)*.016, h=.08*rise;
    dot(0,.014,.152,.031,'#504a4d4b');
    for (const side of [-1,1]) {
      const x=side*.074;
      line('#ab8566',.081,[x,-.353],[x+.022*side,-.143]);
      box(x-.041,-.192,.083,.089,'#dcc2a4',.023);
      box(x-.053,-.127,.115,.117,'#745a4a',.032);
      dot(x+.026,-.027,.075,.038,'#80604a');
      line('#b08561',.011,[x-.029,-.091],[x+.044,-.078]);
    }
    at(sway,-h,1,()=>{
      shape('#7f6250',[-.134,-.661],[.123,-.663],[.126,-.362],[.023,-.34],[-.019,-.477],[-.041,-.346],[-.153,-.356]);
      line('#ac8867',.012,[-.124,-.553],[-.071,-.517]);line('#5e514d',.012,[.028,-.546],[.092,-.574]);
      shape('#97a687',[-.154,-.900],[-.075,-1.04],[.07,-1.043],[.152,-.932],[.128,-.655],[-.146,-.656]);
      line('#675446',.026,[-.088,-1.021],[-.104,-.652]);line('#675446',.026,[.079,-1.029],[.097,-.653]);
      line('#967052',.027,[.086,-.998],[-.149,-.680]);box(-.180,-.708,.108,.148,'#9b7859',.027);
      const hand=wave?-.93-.20*rise-.04*Math.sin(time*5):-.688;
      line('#98a788',.086,[-.133,-.918],[-.194,-.825]);
      line('#d8af8a',.057,[-.194,-.825],[-.203,-.701]);
      line('#9daa89',.084,[.132,-.926],[.188,wave?-.958:-.824]);
      line('#d9ab86',.055,[.188,wave?-.958:-.824],[.217,hand]);
      dot(.219,hand,.034,.039,'#dfb895');dot(-.198,-.69,.031,.038,'#dfb895');
      dot(-.020,-1.123,.159,.178,'#945e3c');
      dot(-.020,-1.114,.127,.140,'#e4ba91');
      for (const [X,Y,R] of [[-.135,-1.202,-.61],[-.081,-1.26,-.51],[-.026,-1.269,.17],[.026,-1.255,.38],[.075,-1.225,.41],[.105,-1.182,.52]]) {
        dot(X,Y,.054,.082,'#ac713f',R);
      }
      dot(-.057,-1.119,.012,.016,'#564851');dot(.031,-1.114,.011,.015,'#564851');
      for(const X of [-.087,-.073,.041,.057])dot(X,-1.080,.008,.006,'#b78c76');
      curve('#935e54',.009,[-.063,-1.057],[-.046,-1.043],[-.025,-1.045],[-.007,-1.052]);
    });
  });
}

function a1Radio30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,reel,paperStrip,timer,table,phone,pillow,bus,book,trolley,scissors}=d;
  const f=s.focus, play=s.mode==='practice', m=s.motion;
  const outdoors=['stop','bus','boarding','long-bus','trolley','pickup'].includes(f);
  const rolling=!['jam','question','coin'].includes(f);
  if (outdoors) {
    a1Shop(d,1.49,-.29,1.24,.99,'#bea181',artWord("ae035cda600"));
    box(-2.13,-1.28,.053,1.24,'#7d7068',.019);
    dot(-2.105,-1.28,.19,.18,'#e5c67c'); label('H',-2.105,-1.279,.22,'#69816f','800');
    at(.52-.91*(1-m),-.167,.87,()=>bus(artWord("af79fb2b0e6"),.91*m/(.87*.147),'#b99065'));
    if(f==='trolley')at(.88,.01,.53,trolley);
  } else {
    box(-2.16,-1.56,2.05,1.22,'#775f69',.032);
    box(-2.086,-1.475,1.895,.941,'#a4b8b1',.032);
    shape('#768e88',[-2.07,-.801],[-1.59,-1.134],[-1.02,-.80],[-.78,-1.10],[-.21,-.757],[-.21,-.54],[-2.07,-.54]);
    line('#dfc4aa',.042,[-1.15,-1.47],[-1.15,-.537]);
    at(.19,.023,1.16,()=>table(2.08,.63,true));
    box(-1.04,-1.51,2.04,.82,'#605963',.08);
    box(-.99,-1.46,1.94,.72,'#847a77',.05);
    reel(-.61,-1.07,.39,rolling?t*1.72:1.5,'#b59078');
    reel(.55,-1.07,.39,rolling?t*1.72+.5:.47, f==='jam'?'#bf796c':'#a3a79b');
    curve('#826b69',.044,[-.56,-.86],[-.18,-.47],[.22,-.47],[.55,-.84]);
    at(.04,-1.45,.78,()=>timer(f==='radio'||f==='live'||f==='jam'?'06:58':f==='shop'?'07:01':'07:00'));
    dot(-.24,-1.55,.04,.04,rolling?'#bc605a':'#a69582');
    at(1.05,-.02,.83,d.micStand);
  }
  if (['live','jam','call-or-phone','prefix','clamp','time-first','question','shop','shopping-join','pickup','can','long-bus','stress','dictionary','bulletin'].includes(f)) {
    const long=f==='long-bus'||f==='bulletin';
    const spread=long?m:.66;
    const width=1.87+.84*spread, x=-width/2, y=outdoors?-.93:-.63;
    paperStrip(x,y,width,.23,f==='jam'?'#d8bb98':'#ead2a4');
    const text={live:artWord("afb8a839959"),jam:artWord("aad3076cf3a"),prefix:'rufen',clamp:artWord("a835ff16a95"), 'time-first':artWord("aa6b73087f3"),question:artWord("a8cda0a583d"),shop:artWord("a4719b55864"),'shopping-join':'einkaufen',pickup:artWord("a060cde51b9"),can:artWord("a5521d68e41"), 'long-bus':artWord("a2472617659"),stress:artWord("aab3c64112f"),dictionary:artWord("a7e34d355f0"),bulletin:artWord("adc8ef8dc19")}[f];
    if (text && !play) label(text,0,y+.105,.123,'#665362','750');
    if (f==='prefix') {
      const slide=s.reveal?1:.15+.26*m;
      tag(play?'': 'an',-.93+1.8*slide,y-.21,.34,'#c1877a');
    }
    if (f==='stress') {
      for (let i=0;i<9;i++) {
        const H=.035+Math.abs(Math.sin(t*6+i*.62))*.17*(i%3===0?1:.55);
        box(-.55+i*.124,y-.28-H,.071,H,i%3===0?'#b66d66':'#a5a98d',.013);
      }
    }
    if (f==='dictionary') at(.13,.07,.62,()=>book('#879c94',true));
  }
  if (['radio','phone','call-or-phone','prefix','question'].includes(f)){
    at(1.23,.045,.78,()=>pillow('#b4a596',-.12));
    if(f!=='radio')at(f==='phone'?1.22+.044*Math.sin(t*18):1.12,-.10,.66,()=>phone(null,false),.15);
    if (f==='call-or-phone') frame(-1.06,-.52,.57,.63,(X,Y)=>{line('#ede4be',.046,[X,Y-.49],[X,Y]);line('#ede4be',.042,[X-.25,Y-.24],[X+.25,Y-.24]);});
  }
  if (f==='coin') {
    dot(.12,-.71,.105,.107,'#d2a765');dot(.12,-.716,.074,.075,'#f0c783'); label('1',.12,-.716,.12);
    scissors(.41,-.28,.75,.26*(1-m),-.25);
  }
}
function a1Cinema30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,timer,card,camera,ticket20,cashPurse,bow}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  const screen=['audience','vote','switch','projector'].includes(f);
  const light=['controls','heater-on','projector'].includes(f);
  const open=['door','freeze-door','controls'].includes(f)||(f==='closing'&&m<.67);
  const dark=['facade','bulb','switch','lights-out'].includes(f);
  const warm=light||s.reveal;
  box(-2.68,-2.18,5.37,1.83,'#887482',.067);
  box(-2.54,-2.01,5.07,1.48,dark?'#8c7785':'#ad8990',.07);
  if(screen) {
    box(-1.53,-1.97,3.07,1.43,'#48374e',.085);
    box(-1.41,-1.85,2.82,1.18,f==='projector'?'#e8dcbf':'#647078',.041);
    if(f==='projector'){
      shape('#ffebbf7b',[2.54,-.96],[1.35,-1.84],[1.33,-.68]);
      label(artWord("a732c51bb22"),0,-1.47,.22,'#625253','800','Georgia');
      at(-.48+.15*m,-.90,.78,()=>ticket20('KINO',.65),-.22);
      at(.50-.1*m,-.87,.76,()=>ticket20('KINO',.65,'#d5b889'),.21);
    }
    for(let row=0;row<2;row++){
      for(let i=0;i<8;i++){
        const x=-1.55+i*.44+(row%2)*.078, y=-.46+row*.24;
        box(x-.16,y,.32,.31,row?'#865f71':'#9a7180',.08);
        if(f==='audience'||f==='vote')dot(x,y-.043,.072,.079,['#c39980','#b68372','#d5ac8e'][i%3]);
      }
    }
    if(f==='vote')tag(artWord("a70ac6f5b6f"),.0,-1.58,1.19,'#e4cfa9');
  } else {
    box(-.80,-1.66,1.60,1.42,'#574d63',.05);
    box(-.66,-1.54,1.32,1.28,open?'#d9b683':'#655b70',.04);
    const offset=open?.55*Math.max(.48,m):0;
    shape('#826877',[-.64+offset,-1.50],[.52+offset*.25,-1.44],[.52+offset*.25,-.32],[-.64+offset,-.275]);
    line('#ccb29a',.024,[-.60+offset,-.282],[.48+offset*.25,-.31]);
    dot(.34+offset*.24,-.91,.032,.035,'#d3ac76');
    if(!open)box(-.56,-.283,1.08,.038,'#edc389',.01);
    if(warm)shape('#f2cb8d49',[-.52,-.306],[.51,-.308],[.95,.51],[-.91,.49]);
    frame(-1.67,-.53,.78,1.06,(X,Y)=>{label(artWord("ab8ed32f4a3"),X,Y-.73,.08,'#efe2bd','800');
      at(X,Y-.156,.77,()=>a1PhotoPeople(d,2)); label(artWord("a5bc4685e23"),X,Y-.06,.091,'#efe2bd','800');},'#d3b693');
    box(1.28,-1.59,1.02,.55,'#d0ac95',.04);box(1.354,-1.52,.867,.408,'#625d72',.04);
    if(s.side||f==='closing')box(1.354,-1.52,.87*m,.404,'#ae8791',.022);
  }
  box(-.55,-2.06,1.10,.28,'#6b556a',.04);
  label('KINO',0,-1.918,.181,warm?'#ffe099':'#e1bfaa','820','Georgia');
  dot(.00,-1.683,.064,.065,warm?'#ffe09b':'#5b5368');
  at(1.83,-1.64,.63,()=>timer(f==='facade'?'19:59':'20:00',true));
  if(['controls','switch','bulb','lights-out'].includes(f)){
    box(.90,-.81,.28,.395,'#d6bda9',.036);
    box(.97,-.737,.141,.207,warm?'#e4bd76':'#918593',.019);
    line('#746776',.04,[1.041,-.676],[1.04,warm?-.707:-.575]);
  }
  if(['heater','heater-on','lights-out'].includes(f)){
    box(-.48,-.57,.89,.558,'#796c7d',.052);
    for(let i=0;i<7;i++)box(-.38+i*.106,-.51,.069,.37,warm?'#d5976a':'#aa969f',.022);
    dot(.25,-.104,.06,.061,'#c2ab90');
  }
  if(f==='wallet')at(.02,-.27,.95,()=>cashPurse(true));
  if(f==='tickets'){
    at(-.35,-.49,.96,()=>ticket20(null,.66),-.17);at(.35,-.48,.96,()=>ticket20(null,.65),.13);
    if(m>.56)d.stamp(.35,-.59,'#b78374','●',.14);
  }
  if(f==='camera-ban'||f==='chocolate') {
    at(.42,-.21,1.02,()=>camera(f==='chocolate'?'#8a5c50':'#685c70'));
    if(f==='camera-ban')line('#ad686a',.04,[.14,-.31],[.64,-.55]);
    else for(let i=0;i<3;i++) line('#c99672',.017,[.26+i*.105,-.548],[.26+i*.105,-.486]);
  }
  if(f==='tie'||f==='coat') {
    at(.0,.12,.75,()=>d.coat('#867686'));
    bow(.01,-.44,'#713f59',-.03); if(!p)bow(.51,-.53,'#976a70',.27);
  }
  if(f==='hours')a1Notice(d,.73,-.29,'20:00',artWord("a63fba14974"));
  if (f==='freeze-door')frame(.35,-.30,.76,.84,(X,Y)=>{box(X-.19,Y-.55,.38,.55,'#846a7c');dot(X+.10,Y-.24,.031,.034,'#d9ba84');});
}
function a1Kite30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,kite,bow,umbrella,hatTop,frame,phone,scissors,camera,paperStrip}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion,done=s.finale;
  const loose=done||['tree','drops','safe','watch','phone','adler','hat','three-bows','ribbon'].includes(f);
  const atX=loose?-.71+.44*m:.67+.065*Math.sin(2.2*t),atY=loose?-1.49-.48*m:-1.08+.047*Math.sin(2*t);
  shape('#aabe98',[-3,-.61],[-2,-.85],[-.48,-1.05],[1.31,-.67],[2.62,-.43],[3.3,.36],[-3,.28]);
  for(const [x,y,a] of [[-2.16,-.13,1.08],[2.53,-.23,.69]]) {
    box(x-.05,y-.86*a,.10,.89*a,'#836a56',.027);
    dot(x,y-1.09*a,.42*a,.44*a,'#7f9875');dot(x-.20*a,y-.93*a,.25*a,.3*a,'#8da17b');
  }
  a1Garland(d,-3.18,3.16,-2.03,t*.75);
  kite(atX,atY,1.03, '#be766d',loose?.16*Math.sin(t*2):-.19);
  curve('#756663',.018,[atX,atY+.12],[atX+.23,atY+.65],[.89,-.31],[1.57,-.42]);
  const bows=done?4:['three-bows','replay','two-bows'].includes(f)?3:2;
  for(let i=0;i<bows;i++){
    const r=(i+1)/(bows+1),x=atX+(1.56-atX)*r,y=atY+.15+(-.39-atY-.15)*r+.19*Math.sin(Math.PI*r);
    bow(x,y,['#b67b77','#d6af79','#779aa0','#a9aa86'][i],.22+Math.sin(t*2+i)*.15);
  }
  if (['snag','umbrella','judge','drops','safe','ribbon'].includes(f)){
    if(f==='safe') {
      line('#79616c',.069,[1.34,-.49],[1.37,-.10]);
      shape('#778a8d',[1.30,-.91],[1.48,-.62],[1.37,-.11],[1.19,-.54]);
    }else at(1.30,-.12,1.16,()=>umbrella('#8b9c9e',f==='umbrella'?m*.47-.25:.17));
  }
  if(['spool','knot','wait-one','wait-two','watch'].includes(f)){
    box(-.33,-.22,.55,.183,'#b08870',.07);dot(-.29,-.136,.084,.113,'#e2bc8b');
    dot(.24,-.136,.08,.111,'#9f7669');
    for(let i=0;i<6;i++)line('#e9cf9d',.018,[-.215+i*.071,-.212],[-.214+i*.071,-.053]);
    if(f==='knot')scissors(.31,-.13,.66,.14,.46);
  }
  if(['wait-one','wait-two','replay','loop','two-bows','three-bows'].includes(f)){
    const double = ['wait-two','two-bows','three-bows','replay'].includes(f);
    frame(-.33,-.29,.62,.75,(X,Y)=>at(X,Y+.02,1.0,()=>a1PhotoPeople(d,double?2:1)), '#efd4a7',-.056);
    if(f==='loop'||f==='two-bows'){
      paperStrip(-.36,-1.08,.84,.203);
      if(!p)label(f==='loop'?(s.reveal?'Komm!':artWord("add5276b875")):(s.reveal?'Kommt!':artWord("a65fdb7af19")),.062,-.973,.112);
    }
  }
  if(f==='drops') {
    for(let i=0;i<2;i++){
      const Y=-1.06+.65*m+.10*i;dot(.28+.23*i,Y,.037,.066,'#85abb0',-.12);
    }
    at(.52,.02,.77,()=>d.dog(0,'#aa8569'));
  }
  if(f==='phone'){
    at(-.28,-.17,.81,()=>phone(null,false),-.22);
    curve('#6e7889',.033,[-.32,-.33],[.03,.11],[.28,-.53],[.72,-.34]);
    at(.82,-.30,.68,()=>d.portableSign(p?null:'an',.40));
  }
  if(f==='adler')at(.84,-.09,.85,camera);
  if(f==='hat')at(1.13,-.81,.65,hatTop,-.18+.12*m);
  a1Finn30(d,-.71,.108,.86,['wait-two','two-bows','safe','ribbon'].includes(f)?m:0,done||f==='wait-two',t);
  if(f==='ribbon'){
    dot(.40,-.69,.224,.217,'#c49a63');dot(.40,-.71,.19,.183,'#f1d395');
    at(.404,-.62,.40,()=>umbrella('#c2897a',0));bow(.40,-.49,'#c28377');
  }
}
function a1Bakery30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,calendar,timer,basket,roll,clock,plate,scissors,bow,paperStrip,ticket20}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  box(-2.66,-1.88,1.30,1.61,'#807488',.079);
  box(-2.58,-1.79,1.12,1.42,'#65758b',.066);
  dot(-2.33,-1.53,.12,.119,'#d5bd8d');
  for(const [x,y] of [[-2.26,-1.15],[-2.13,-1.46],[-1.89,-1.38],[-1.6,-1.63]])dot(x,y,.024,.026,'#e2cfa6');
  box(1.00,-1.27,1.36,1.09,'#9c7166',.059);
  for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(1.07+i*.252,-1.19+j*.18,.218,.145,'#be8b76',.02);
  box(1.224,-.98,.903,.68,'#675d68',.20);
  box(1.31,-.90,.723,.547,['new-day','rolls'].includes(f)?'#d89c69':'#745f62',.16);
  if(['new-day','rolls'].includes(f)){
    shape('#f1bd805d',[1.36,-.57],[2.01,-.57],[2.54,.26],[.64,.26]);
    at(1.672,-.34,1.11,roll);
  }
  a1Notice(d,1.72,-1.45,artWord("a44ad852dfb"),'');
  at(-.28,.074,.90,()=>d.table(1.51,.56,false));
  const timeShape=['clock','clocks','interval','ribbon-days','fused','ticket','dot','night','midnight','since','new-day','queue','rolls'].includes(f);
  if(timeShape){
    const first=f==='clocks'?7:f==='interval'?10:f==='ticket'||f==='dot'||f==='since'?11:0;
    for(const x of [-.73,.32]){
      box(x-.035,-.85,.07,.44,'#885f49',.02);
      box(x-.15,-.47,.30,.05,'#a27857',.02);
    }
    at(-.73,-.86,.92,()=>clock(first,f==='clocks'?15:0,'#f0d9ae'));
    at(.32,-.93,.97,()=>clock(f==='clocks'?8:0,f==='clocks'&&s.side?30:0,'#eed3a7'));
  }
  if(['month','day','review-dates','year','fourth','tomorrow','fused','fold','new-day','queue','rolls'].includes(f)){
    const year=f==='year';
    calendar(-.28,-.44,(f==='fold'?1.64-.58*m:1.25),.85,year?artWord("a9efb7b269d"):f==='new-day'||f==='rolls'?artWord("abb21edb5b3"):
      f==='day'?artWord("ad10f82b5e9"):'JUNI',year?'2027':f==='month'?null:f==='new-day'||f==='rolls'?'05':'04','#a67873',5);
    if(f==='year'){at(.54,-.45,.46,roll,.2);scissors(.59,-1.04,.48,.23-.14*m);}
    if(f==='fourth')at(.35,-.14,.68,()=>basket(true));
    if(f==='new-day'||f==='queue')at(-.92,-.51,.66,()=>timer(f==='queue'||m>.52?'00:00':'23:59',true));
  }
  if(['interval','ribbon-days','ticket','dot','since','before','meals','fused'].includes(f)){
    const y=-.34, len=(f==='dot'?.35:m*.94+.19);
    paperStrip(-.89,y-.25,1.78,.263,'#e7c89e');
    line('#a89980',.018,[-.71,y-.12],[.71,y-.12]);
    line('#ba746c',.046,[-.66,y-.12],[-.66+Math.min(1.28,len),y-.12]);
    dot(-.66,y-.12,.06,.06,'#ac6b6c');
    if(f==='dot')dot(-.03,y-.122,.051,.052,'#8b9b8b');
    if(f==='ribbon-days')scissors(.66,y-.035,.48,.20,-.33);
    if(!p&&f==='fused'){label(s.reveal?'vom':artWord("a501c16e318"),-.49,y-.115,.11);label('zum',.49,y-.115,.11);}
  }
  if(['before','meals','rolls'].includes(f)){
    at(f==='rolls'?-.21:-.47,.006,.84,plate);
    for(let i=0;i<3;i++)at(-.57+i*.28,-.107,.70,roll,(i-1)*.13);
    if(f==='meals'){at(.69,.008,.73,plate);d.arrow(-.56,-.21,-.97,-.26);d.arrow(.52,-.21,.93,-.27);}
  }
  if(f==='night'||f==='clocks')at(.43,-1.39,.75,()=>d.moon(t));
  if(f==='ticket')at(.33,-.32,.83,()=>ticket20('23:00',.65),-.19);
}
function a1Post30(d,s,t) {
  const {box,dot,line,label,at,house,bike,paperStrip,envelope,stamp,train,bus,clock,ticket20}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  const blueBike=time=>bike(time,'basic','#658eaa');
  const atHome=['home','homecoming','birthday'].includes(f);
  if (atHome) {
    box(1.23,-1.93,1.24,1.68,'#8e746c',.07);
    box(1.345,-1.80,1.00,1.53,'#ac897a',.047);
    box(1.46,-1.64,.72,.61,'#b3bca6',.042);
    dot(2.08,-.79,.049,.044,'#e3bd75');
    at(1.82,.06,.68,()=>blueBike(0));
  } else {
    box(1.12,-1.01,1.45,.74,'#ad816e',.064);box(1.02,-1.05,1.64,.107,'#d3a587',.031);
    a1Notice(d,1.79,-1.49,'POST','');
    for(let i=0;i<4;i++)box(1.22+i*.32,-1.39,.225,.166,'#d7b191',.028);
    box(-2.41,-1.20,.70,.947,'#9f5f62',.12);
    box(-2.37,-1.12,.63,.65,'#b97673',.084);
    box(-2.30,-.96,.49,.080,'#614b59',.025);
    label('POST',-2.05,-.73,.146,'#ffe0a8','780','Georgia');
  }
  if(['returned','messages','sender','peel','train','origin','homecoming','birthday'].includes(f)){
    const w=1.5, x=-.70, y=-.87;
    paperStrip(x+.17*m,y,w,.61,'#e8d8b5');
    at(x+.63+.17*m,y+.49,.46,()=>blueBike(t*.58),-.04);
    stamp(x+1.23+.17*m,y+.154,f==='train'?'#8a9a92':'#b1837d','✦',.15);
    if(f==='sender'||f==='returned'){line('#ae766c',.031,[.39,-.50],[.67,-.51]);d.arrow(.61,-.49,.91,-.36,'#a87b67');}
    if(f==='train')at(.20,-.12,.65,()=>train('#74908c'));
  }
  if(['at-house','to-house','gate','messages','ordered-route','home','bus','since','post-office','homecoming','birthday'].includes(f)){
    const y=-.43, roadX=-.22+.55*m;
    d.routeMap(-.15,y,1.97,.64,Math.min(.95,m+.1));
    if(f==='bus')at(.04,-.33,.53,()=>bus('POST',t,'#c1a06e'));
    else if(f==='since'){
      line('#ac7e7e',.047,[-.85,-.57],[.74,-.57+Math.sin(t)*.04]);
      dot(-.85,-.57,.055,.056,'#a2716e');
      if(!p){label('Mo',-.66,-.48,.086);label('Fr',.58,-.48,.086);}
    }
    else {
      at(.33,-.699,.74,()=>house(f==='home'?'#a4a58b':'#c6a386'));
      at(f==='at-house'?.54:roadX-.38,-.42,.42,()=>blueBike(t*2));
      if(f==='to-house'||f==='gate'||f==='ordered-route')d.arrow(-.32,-.63,s.reveal?.28:.11,-.66,'#af7669');
      if(f==='at-house')dot(.33,-1.27,.058,.055,'#b8776d');
    }
    if(f==='post-office')at(.42,-.39,.72,()=>ticket20(p?null:'POST',.72));
  }
  if(['message-clock','after-class'].includes(f)){
    at(.23,-.48,1.08,()=>clock(4,10));
    if(s.reveal)stamp(.56,-.68,'#ae8b79','✦',-.23);
  }
  if(f==='group'){
    at(-.55,-.19,.63,()=>bike(0,'basic'));at(.51,-.17,.63,()=>bike(0,'basic'));
    paperStrip(-.59,-.465,1.18+(m*.40),.232);
    if(!p)label('Freunde' + (m>.58?'n':''),.01,-.36,.123);
  }
  if(f==='seven-stamps'){
    for(let i=0;i<7;i++) if(i<1+Math.floor(7*m)) stamp((i-3)*.254,-.42,['#9ca695','#aa837d','#839da0'][i%3],['M','N','A','Z','V','B','S'][i],(i-3)*.047);
  }
  if(f==='peel')stamp(-.35-.53*m,-.72-.12*m,'#8a9e94','W',-.25);
  if(f==='post-office')at(-.63,-.49,.82,()=>ticket20(null,.64));
  if(f==='homecoming'||f==='birthday') {
    d.frame(.68,-.68,.66,.62,(X,Y)=>at(X,Y,.43,()=>{
      d.cake(t);
      at(-.26,-.342,.66,()=>d.candle(t+.11));at(.26,-.342,.66,()=>d.candle(t+.18));
    }), '#e9d5ad',.067);
  }
  if(f==='birthday'){
    envelope(-.50,-.094,.57,.34,'#e9cfac',false);
    at(.66+.21*m,-.036,.47,()=>blueBike(t*1.95));
  }
}

function a1Race30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,bag,dog,glass,glasses,clock,paw,bow,table,timer,phone,paperStrip}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  const route=['ring','around','route','route-replay'].includes(f);
  const water=['ring','around','table','water','route','route-replay','race-gate'].includes(f);
  if(water){
    dot(.47,-.48,1.29,.47,'#7c9b91'); dot(.47,-.49,1.17,.392,'#8babac');
    for(let i=0;i<12;i++){
      const x=-.57+i*.18,y=-.47+.19*Math.sin(i*1.23);
      line('#d7d6b691',.012,[x,y],[x+.14+.035*Math.sin(t*1.8+i),y+.012]);
    }
  }
  if(route){
    for(let i=0;i<12;i++){
      const theta=i*Math.PI/6, x=.47+1.43*Math.cos(theta), y=-.49+.54*Math.sin(theta);
      if(i<=Math.floor(12*m)||p)paw(x,y,.35,'#bd9076',theta);
    }
    if(f==='around')at(.35,-.54,.73,()=>clock(8,0));
    if(f==='route'||f==='route-replay'){
      d.routeMap(-.28,-.48,2.06,.76,m);
      const stops=[-.89,-.23,.37];
      for(let i=0;i<stops.length;i++)paw(stops[i],-.70,.38,i<=Math.floor(3*m)?'#ac786f':'#b9ab92',i*.35);
    }
  }
  if(['race-gate','dog','fudog','premature','finish','race-number'].includes(f)){
    for(const side of [-1,1])box(side*1.15-.044,-1.52,.09,1.48,'#957c68',.024);
    curve('#aa6d67',.086,[-1.14,-1.47],[-.48,-1.68],[.59,-1.58],[1.18,-1.47]);
    if(!p||f==='finish')tag(artWord("a39f17ec6eb"),0,-1.46,.79,'#eed2a0');
    if(f==='finish')at(.42,-.10,.64,()=>d.ticket20('1',.49));
  }
  if(['tunnel','lead'].includes(f)){
    box(-.84,-.504,1.41,.504,'#7297a7',.133);
    dot(.59,-.249,.294,.255,'#527b90');dot(.616,-.252,.21,.185,'#50647a');
    for(let i=0;i<5;i++)line('#a8bdba',.023,[-.75+i*.24,-.473],[-.70+i*.24,-.059]);
    if(f==='lead')curve('#b4816c',.034,[.61,.024],[.94,.24],[1.06,-.59],[1.19,-.36]);
  }
  if(f==='fence'){
    for(let i=0;i<6;i++)box(.20+i*.18,-.51,.113,.50,'#a8896d',.027);
    line('#bca27f',.066,[.18,-.43],[1.20,-.43]);line('#987b6d',.057,[.18,-.17],[1.20,-.17]);
    const hit=.56-Math.abs(.57-m)*1.52;
    dot(hit,.059-.57*Math.sin(Math.PI*m),.10,.100,'#c98773');
    if(m>.56){dot(.90,-.557,.066,.079,'#a97856',.34);dot(1.05,-.565,.059,.082,'#a97856',-.36);}
  }
  if(['glasses','delivery','water','missing','hand','race-number','stickers','biscuits'].includes(f)){
    if(f!=='missing')at(-.22,-.18,.96,()=>bag('#819b98'),-.11);
    if(f==='glasses'||f==='delivery'||f==='hand')glasses(-.28+.16*m,-.36,.87);
    if(f==='water'||f==='stickers'||f==='finish'){
      box(.38,-.48,.155,.306,'#8eacaa',.048);box(.415,-.535,.081,.063,'#678790',.016);
    }
    if(f==='biscuits'){
      for(let i=0;i<3;i++)dot((i-1)*.152,-.43+i*.03,.073,.069,'#d4ad71',-.08*i);
    }
    if(f==='missing')glasses(.17,-.32,.94,'#a99b92');
    if(f==='race-number'||f==='stickers')at(.52,-.39,.66,()=>d.ticket20(f==='race-number'?'1':null,.49));
  }
  if(f==='table'){
    at(.13,.013,.75,()=>table(1.21,.69,true));
    frame(.12,-.48,1.05,.61,(X,Y)=>at(X,Y,.87,()=>a1PhotoPeople(d,3)));
  }
  if(f==='about')at(.01,-.23,1.11,()=>phone(()=>label(s.reveal||p?'08:00':'••:••',0,-.35,.163),false));
  if(f==='fudog'){
    at(0,.03,1,()=>table(1.75,.48));
    for(let i=0;i<5;i++){
      const x=(i-2)*.32;
      paw(x,-.49,.66,'#ad8072',i*.12-.21);
      if(s.reveal||m>(i+1)*.16)label(artWord("a29a36b56ce")[i],x,-.44,.117,'#f2d6a8','850');
    }
  }
  if(f==='pharmacy') {a1Notice(d,.43,-.26,artWord("a24018b1ab8"),''); box(-.54,-.45,.23,.24,'#9ea795',.047);label('+',-.43,-.326,.181,'#f6ddb0');}
  if(['race-gate','ring','around','tunnel','hand','premature','finish'].includes(f)){
    const runs=['ring','around','tunnel','premature'].includes(f),x=runs?-.67+1.57*m:.63;
    const y=runs?.033-.088*Math.abs(Math.sin(m*16)):.026;
    at(x,y,.93,()=>{dog(runs?t*2.25:t*.92);at(-.132,-.099,.29,()=>bag('#799897'));});
  }
}
function a1Attic30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,calendar,easel,chair,cat,table,book,camera,paw,paperStrip}=d;
  const f=s.focus,m=s.motion,p=s.mode==='practice';
  shape('#977b70',[-3.55,-1.66],[0,-3.30],[3.55,-1.68],[3.55,-1.89],[0,-3.43],[-3.55,-1.90]);
  line('#c5ab92',.061,[-3.45,-1.70],[0,-3.26],[3.45,-1.70]);
  box(1.42,-1.84,.80,1.40,'#ae8d7b',.031);box(1.5,-1.76,.62,1.23,'#907581',.03);
  dot(1.985,-.90,.052,.052,'#d6b68b');
  dot(-.06,.049,1.47,.349,'#728c9e');dot(-.06,.042,1.38,.304,'#88a3ae');
  for(let i=0;i<10;i++){const u=i*.30;dot(-.06+1.23*Math.cos(u),.043+.26*Math.sin(u),.028,.012,'#afbbb2');}
  at(-.65,.022,1.26,()=>chair('#a1666c'));
  at(1.03,-.03,.73,()=>easel(-.05));
  calendar(-1.92,-.66,.61,.65,artWord("a6f729edc68"),null,'#a38278',1);
  const catAt={calendar:[.47,.03],chair:[-.64,-.38],shelf:[-.61,-.97],easel:[.74,-.03],
    books:[.21,-.009],between:[-.10,-.083],front:[.20,.14],crate:[.63,-.09],window:[-2.05,-1.45],
    bed:[-.24,.043],sofa:[.10,-.28],rug:[-.70+1.41*m,.073],jump:[.24-.87*m,.04-.445*m-.57*Math.sin(m*Math.PI)]};
  if(f==='window'){
    box(-2.48,-2.18,.94,.74,'#976b53',.03);
    box(-2.42,-2.12,.82,.62,'#acd6df',.03);
    box(-2.52,-1.45,1.02,.06,'#bf956c',.016);
  }
  if(['shelf','touch-gap','drying','location-review'].includes(f)){
    box(-1.06,-.983,.86,.065,'#876e64',.029);
    line('#a0877a',.041,[-.99,-.889],[-.89,-.976]);line('#a0877a',.041,[-.31,-.889],[-.39,-.974]);
  }
  if(['bed','bed-table','sofa'].includes(f)){
    box(-.76,-.266,1.31,.213,f==='sofa'?'#a68491':'#ad8c7b',.079);
    box(-.72,-.34,1.25,.112,'#bcaa98',.054);
    box(-.79,-.25,.11,.31,'#a48778',.039);box(.47,-.22,.10,.275,'#a48778',.039);
    at(-.56,-.33,.8,()=>d.pillow('#d1bcab',0));
    if(f==='bed-table')at(.89,.039,.72,()=>table(.81,.52,false));
  }
  if(f==='crate') {
    box(.24,-.365,.78,.36,'#a0806b',.035);box(.28,-.39,.68,.12,'#684f5f',.023);
    for(let i=0;i<3;i++)line('#c2a082',.021,[.29,-.277+i*.073],[.97,-.277+i*.073]);
  }
  if(f==='books'||f==='between'){
    at(-.46,.042,.98,()=>book('#8b8f79'),-.36);
    at(.51,.032,1.05,()=>book('#b17c79'),.34);
  }
  if(f==='portrait'||f==='positions'||f==='bed-table'||f==='two-dem'||f==='door-table'||f==='touch-gap'||f==='location-review'||f==='everyday'){
    const pair=!['portrait','everyday'].includes(f);
    for(let i=0;i<(pair?2:1);i++){
      const x=(i-(pair?.5:0))*.89,y=f==='positions'?-.44-i*.30*(1-m):-.61;
      line('#92735d',.018,[x-.23,y-.66],[x,-1.71],[x+.23,y-.66]);
      dot(x,-1.71,.032,.032,'#665448');
      frame(x,y,.75,.69,(X,Y)=>{
        if(f==='door-table'){calendar(X,Y,.41,.48,'JAN',null,'#a5847c',i);return;}
        if(f==='bed-table'||f==='two-dem')at(X,Y+.02,.55,()=>table(.79,.42,false));
        else at(X,Y+.028,.57,()=>chair('#a57072'));
        cat(X,Y-(i===0?.25:.08),.80,t,i===1?'curl':'sit','#9a7b6e');
      },'#ebd6a8',(i?.07:-.07));
    }
    if(f==='two-dem'&&s.reveal)tag('dem',.11,-.91,.49);
  }
  if(f==='tail'){
    box(-.52,-1.17,1.03,.67,'#655961',.045);
    box(-.46,-1.10,.91,.53,'#81989f',.041);
    curve('#f9e5c7',.125,[-.42,-.676],[-.31,-.74],[.04,-.71],[.19,-1.02]);
    at(.55,-.28,.83,camera);
  }
  if(f==='rug')for(let i=0;i<7;i++)paw(-.93+i*.243,.13+Math.sin(i*.76)*.098,.30,'#e1c8a6',i*.15);
  if(f==='drying'||f==='twelve-prints'){
    const total=f==='drying'?2:12;
    for(let row=0;row<(total===2?1:2);row++){
      const y=-1.66+row*.45;
      for(const x of [-1.27,1.29])dot(x,y,.034,.034,'#725a51');
      curve('#b69c84',.019,[-1.27,y],[-.54,y+.14],[.47,y+.13],[1.29,y]);
      for(let i=0;i<total/(total===2?1:2);i++){
        const x=total===2?(i-.5)*.65:-1.02+i*.40;
        box(x-.014,y+.012,.03,.119,'#a17e5e',.012);
        frame(x,y+.42,.29,.38,(X,Y)=>cat(X,Y,.56,t+i,i%3===0?'curl':'sit'), '#eee0bd',i%2?-.07:.08);
      }
    }
  }
  if(f==='self-portrait'){
    frame(.12,-.24,1.68,1.13,(X,Y)=>{
      box(X-.620,Y-.82,1.24,.82,'#a9b9b2',.04);
      at(X-.43,Y,.84,()=>a1PhotoPeople(d,2));
      cat(X+.39,Y,.96,t);
      at(X+.30,Y-.129,.82,camera);
    },'#f1d8b2',.035);
  }
  if(catAt[f]){
    const [x,y]=catAt[f];cat(x,y,1.09,t,f==='jump'?'jump':f==='bed'?'curl':'sit');
  }
}
function a1Pool30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,key,medal,paw,paperStrip,ticket20,book,timer,roll}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  const mono=['old-print','flip','wide-photo','scoreboard','past-clock','cold'].includes(f);
  const poolColor=mono?'#a2aaa6':'#82aab2';
  shape('#8e9692',[-2.7,-.68],[2.7,-.68],[3.54,.39],[-3.46,.39]);
  shape(poolColor,[-2.53,-.55],[2.52,-.55],[3.23,.34],[-3.15,.34]);
  for(let i=0;i<18;i++){
    const x=-2.45+i*.29,y=-.48+.67*(.5+.5*Math.sin(i*2.2));
    curve('#e3e4ce80',.016,[x,y],[x+.07,y-.041*Math.sin(t+i)],[x+.27,y+.044*Math.sin(t+i)],[x+.38,y]);
  }
  // Keep the cast on the tiled deck, with a strip of water behind them.
  shape('#cfbda4',[-2.96,-.19],[2.96,-.19],[3.54,.39],[-3.46,.39]);
  for(let i=-5;i<=5;i++)line('#ae9f90',.012,[i*.53,-.19],[i*.61,.39]);
  line('#e4d8bc',.038,[-2.96,-.19],[2.96,-.19]);
  line('#b3aca0',.109,[-2.20,-.48],[-2.08,-1.14],[-1.71,-1.14]);
  line('#cbd1c3',.059,[-2.20,-.49],[-2.08,-1.15],[-1.66,-1.15]);
  const height= f==='flip'?.63-.34*m:.63;
  box(-.45,-.11-height,.98,.075,'#a8897c',.025);
  line('#826a72',.047,[-.41,-.11-height],[-.48,-.05]);
  for(let i=0;i<3;i++){
    const X=1.24+i*.37, open=f==='locker'&&i===1&&m>.36;
    box(X,-1.75,.32,1.14,'#927d80',.036);
    box(X+.041,-1.68,.25,1.0,open?'#63596b':'#a7aaa1',.032);
    if(open)shape('#b5b3a6',[X+.04,-1.69],[X-.22,-1.56],[X-.21,-.73],[X+.04,-.665]);
    label(String(i+6),X+.168,-1.489,.124,'#ede2c6','770');
    dot(X+.23,-1.06,.025,.022,'#cdac79');
  }
  a1Notice(d,1.61,-1.94,artWord("a85901a8e3d"),'');
  if(['old-print','flip','wide-photo','scoreboard','past-clock','guess','cold','bitten-medal'].includes(f)){
    const wide=f==='wide-photo'||f==='scoreboard';
    const width=wide?1.43:.97;
    frame(-.39,-.41,width,1.01,(X,Y)=>{
      box(X-width*.48,Y-.80,width*.96,.83,mono?'#aaaea5':'#8fa6a8',.022);
      line('#e0dfc6',.051,[X-.35,Y-.12],[X+.38,Y-.12]);
      at(X-.11,Y-.13,1.26,()=>a1PhotoPeople(d,wide?2:1));
      medal(X-.12,Y-.28,.45,f==='bitten-medal');
      if(f==='old-print'||f==='cold'){
        for(let i=0;i<7;i++)dot(X+.105*Math.sin(i*2.7),Y-.34-.32*(i%4)/4,.043,.038,'#e2e8db');
      }
    },'#deceb2',-.07+.09*m);
    if(f==='past-clock'||f==='guess')tag(f==='past-clock'?'1968':'?',.46,-.70,.56,'#ddc4a7');
  }
  if(f==='hooks'||f==='empty-hook'||f==='scoreboard'||f==='pair'){
    for(let i=0;i<3;i++){
      const X=-.71+i*.66, glow= Math.floor(m*3.8)%3===i;
      dot(X,-1.19,.063,.063,glow?'#ecca8b':'#a48574');
      curve('#c7b183',.038,[X,-1.18],[X-.13,-1.04],[X+.12,-1.01],[X+.059,-1.08]);
      if(f!=='empty-hook'||i<2)box(X-.108,-1.03,.222,.40,['#bd8a78','#a1aa9b','#8e9eaa'][i],.036);
    }
  }
  if(['key-seven','two-keys','locker','mirror'].includes(f)){
    at(-.25+.21*m,-.43,1.14,key,-.32+.44*m);
    if(f==='key-seven')at(.21,-.58,.76,()=>ticket20(p?null:'7',.40));
    if(f==='two-keys'||f==='mirror'){
      at(.58,-.43,1.06,key,.19);
      if(f==='mirror')medal(-.73,-.41,1.07);
    }
  }
  if(f==='fear'||f==='sandwich'){
    frame(.01,-.52,1.14,.78,(X,Y)=>{
      at(X-.27,Y,1.0,()=>a1PhotoPeople(d,1));
      if(f==='sandwich'&&m<.81)at(X+.31,Y-.19,.93,roll);
      else {dot(X+.23,Y-.25,.126,.084,'#b19a87');label('?',X+.23,Y-.25,.101,'#f3dfb2');}
    });
  }
  if(f==='medal'||f==='locker'||f==='bitten-medal') medal(.48,-.29,1.04,f==='bitten-medal');
  if(f==='locker'&&m>.36){at(1.07,-.61,.56,()=>book('#8e9a8e',true));tag('1968',1.04,-.83,.53);}
}
function a1Library30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,book,paperStrip,reel,paw,table,pizza,dog,card,plate,roll}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  for(const X of [-2.50,1.34]){
    box(X,-1.76,1.13,1.46,'#8a7166',.048);
    for(let r=0;r<3;r++){
      const Y=-1.33+r*.426;
      box(X+.066,Y,.988,.056,'#bd9b79',.023);
      for(let i=0;i<9;i++) {
        const height=.17+.057*Math.sin(i*1.8+r);
        box(X+.125+i*.103,Y-height,.073,height,['#879d94','#bf9981','#a18f9d','#d5b986'][i%4],.015);
      }
    }
  }
  a1Notice(d,1.93,-1.87,artWord("ae20259e288"),'');
  at(-.11,.11,1.07,()=>table(2.0,.60,true));
  box(-.65,-.94,1.27,.427,'#756879',.059);
  box(-.56,-.86,1.111,.155,'#97a19d',.043);
  box(-.35,-.766,.70,.058,'#514d63',.022);
  for(const x of [-.47,.47])reel(x,-.755,.194,f==='rewind'?-t*5:t*1.50,'#b19a7f');
  const slip=1.39+.83*m;
  paperStrip(-slip/2,-.54,slip,.28,'#eed9ae');
  if(f==='library')label(artWord("abb21edb5b3"),.01,-.41,.139,'#776869','800','ui-monospace,monospace');
  if(['rollers','long-strip','time-slot','rewind','questions','thumbs','work','tiles','recipe','receipt','final-slip'].includes(f)){
    const first = f==='time-slot'?'Gestern':f==='questions'?'Was':f==='rewind'&&!s.reveal?'gekauft':f==='long-strip'?'haben':'habe';
    const last = f==='questions'||f==='rewind'?'gekauft':f==='tiles'?'gespielt':f==='work'?'gearbeitet':'gemacht';
    if(!p){
      label(first,-slip*.32,-.409,.123,'#a26469','790');label(last,slip*.289,-.409,.123,'#678b8c','790');
    }
    if(f==='rollers'||f==='long-strip'||f==='thumbs')pizza(.06,-.385,.46+(s.reveal?.11:0));
    if(f==='recipe'||f==='questions')at(.15,-.24,.62,()=>book('#849b91',true),.03);
  }
  if(['library','recipe','receipt','flour','final-slip'].includes(f)){
    for(let i=0;i<3;i++)at(-.72+i*.13,-.20+i*.045,.70,()=>book(['#8e9895','#a87673','#cbab82'][i]),i*.16-.13);
    if(f==='flour'||f==='library'||f==='final-slip'){
      for(let i=0;i<9;i++)dot(-.61+.44*Math.sin(i*2.03),-.45+i*.027,.022,.012,'#f4e1bc',i*.33);
    }
  }
  if(['sandwich','yesterday'].includes(f)){
    frame(-.44,-.58,.71,.59,(X,Y)=>{at(X,Y-.13,.91,roll);});
    frame(.43,-.58,.71,.59,(X,Y)=>{if(f==='yesterday')at(X,Y-.13,.86,roll);else box(X-.31,Y-.49,.62,.47,'#c7aa88',.026);},'#e2c597',.074);
  }
  if(f==='tomato'||f==='rewind') {
    dot(-.55+1.06*m,-.433,.080,.066,'#af7171');
    line('#758d72',.023,[-.55+1.06*m,-.49],[-.49+1.06*m,-.534]);
    paw(.53,-.43,.49,'#b8756b');
  }
  if(['dog','dog-pizza','pizza','last-slice','crumbs','final-slip'].includes(f)){
    frame(.23,-.34,1.29,.73,(X,Y)=> {
      if(f!=='last-slice')at(X-.23+.34*m,Y+.028,.69,()=>dog(t*.95));
      pizza(X+.38,Y-.02,.59,true);
      for(let i=0;i<4;i++)paw(X-.50+i*.13,Y+.025,.26,'#a7816f',i*.133);
    }, '#efdbad',-.021);
  }
  if(f==='final-slip'){
    line('#c69a78',.082,[-.71,-.24],[-.48,-.34]);
    shape('#e8d6a5',[-.43,-.35],[-.29,-.18],[-.52,-.167]);
    box(-.51,-.337,.083,.172,'#e7d39682',.014);
  }
}
function a1Fair30(d,s,t) {
  const {box,dot,line,shape,curve,tag,label,at,frame,paperStrip,scissors,bow,hatTop,camera,bike,bench}=d;
  const f=s.focus,p=s.mode==='practice',m=s.motion;
  a1Notice(d,.05,-1.83,artWord("a99c1876b9e"),'');
  if(['last-photo','two-jobs','join','hidden-hat','zero','choice','seated','reason','flash-choice','flash','smile',
      'doubles','shorten','restore','tape-zero','wave','pose','surprise','clock','correction'].includes(f)){
    const pair=f!=='last-photo'&&f!=='hidden-hat';
    for(let i=0;i<(pair?2:1);i++){
      const x=pair?(i-.5)*(1.78+.24*(1-m)):-.90,y=-.38-.10*(i===1?m:0);
      // Two print stands flank Mia, leaving her face and gestures visible.
      box(x-.031,y-.06,.062,.11-y,'#795746',.012);
      box(x-.22,.035,.44,.076,'#986844',.022);
      frame(x,y,pair?.92:1.04,.72,(X,Y)=>{
        box(X-.464,Y-.59,.928,.64,i%2?'#96a6a2':'#c6ad94',.026);
        if(f==='hidden-hat')at(X+.01,Y-.245,.64,hatTop);
        else if(f==='two-jobs'&&i===1&&!s.side)box(X-.40,Y-.576,.8,.57,'#a2a497',.02);
        else if(f==='flash-choice'&&i===1||f==='flash') {
          const x=X+.02,y=Y-.308;
          shape('#f9eac0',[x-.24,y],[x-.09,y-.035],[x-.13,y-.23],[x+.015,y-.08],[x+.133,y-.22],[x+.116,y-.062],
            [x+.27,y],[x+.11,y+.041],[x+.12,y+.213],[x-.016,y+.081],[x-.13,y+.207],[x-.09,y+.059]);
        } else {
          if(pair&&i===0&&['choice','seated','pose','reason'].includes(f))box(X-.40,Y-.184,.80,.067,'#8b7768',.025);
          at(X,Y-.07,1.22,()=>a1PhotoPeople(d, f==='last-photo'?3: ['choice','reason','seated'].includes(f)?4:2,0));
          if(f==='smile'&&i===1)curve('#a3796c',.022,[X-.035,Y-.33],[X+.008,Y-.288],[X+.034,Y-.287],[X+.065,Y-.33]);
        }
      }, '#ecdab0',i?.073:-.06);
    }
    if(pair&&['join','zero','shorten','tape-zero','restore','surprise'].includes(f)){
      const title=f==='join'?'und':f==='restore'?'denn':s.reveal||f==='tape-zero'?'0':'';
      box(-.237,-.252,.476,.236,'#f2dcab8c',.033);
      if(!p)label(title,0,-.135,.113,'#796768','750');
    }
    if(f==='doubles'||f==='shorten'||f==='restore')scissors(.65+.22*m,-.384,.71,.17,.41);
    if(f==='clock')at(.10,-.39,.75,()=>d.clock(7,0));
  }
  if(['scarf','doubles','shorten'].includes(f)){
    at(-.44,-.18,.70,hatTop,-.12);
    d.scarf(-.14,-.239,.77,-.266,.085,'#ab786f',.08,t);
    if(f==='scarf')d.scarf(-.68,-.396,.55,-.42,.076,'#71969b',.08,t);
  }
  if(f==='correction'||f==='cable'){
    at(.71,-.13,.92,camera);
    curve('#637b92',.045,[.71,-.289],[.35,-.019],[-.16,-.53],[-.29,-.186]);
    box(-.356,-.24,.13,.109,'#52647e',.031); dot(-.295,-.208,.035,.028,'#aec0c2');
  }
  if(f==='panorama'){
    const width=2.64+1.19*m;
    frame(0,.09,width,1.65,(X,Y,W,H)=>{
      box(X-W/2,Y-H,W,H,'#acb1a1');
      const top=Y-H;
      for(const offset of [-1.06,1.07]){
        box(offset-.34,top+.12,.68,1.02,offset<0?'#ad6860':'#648499',.055);
        box(offset-.26,top+.32,.52,.73,offset<0?'#8c5860':'#556a89',.028);
        box(offset-.31,top+.12,.62,.19,'#e6bf9a',.031);
      }
      const adultColors=['#a27b7e','#758477','#807682','#8b7d76','#766e7e','#a59075'];
      for(let i=0;i<6;i++){
        const x=(i-2.5)*W*.124, floor=Y-.10;
        dot(x,floor-.65,.084,.102,'#d6a789');dot(x-.006,floor-.71,.086,.064,i===3?'#c8c0ae':'#79625e');
        box(x-.086,floor-.552,.175,.356,adultColors[i],.047);
        line('#7d655e',.047,[x-.041,floor-.24],[x-.046,floor-.087]);
        line('#7d655e',.047,[x+.048,floor-.24],[x+.066,floor-.083]);
        dot(x-.07,floor-.072,.058,.027,'#65585d');dot(x+.069,floor-.071,.057,.027,'#65585d');
      }
      for(const [x,c] of [[-.30,'#6688a7'],[.27,'#bb9368']]){
        dot(x,Y-.546,.066,.075,'#e0af88');dot(x-.005,Y-.604,.070,.043,c);
        box(x-.074,Y-.475,.146,.264,c,.035);
        line(c,.045,[x-.030,Y-.245],[x-.054,Y-.155]);line(c,.045,[x+.03,Y-.245],[x+.051,Y-.157]);
      }
      shape('#e0b494',[X+W*.45,Y-.015],[X+W*.30,Y-.087],[X+W*.19,Y-.16],[X+W*.22,Y-.219],[X+W*.31,Y-.128],[X+W*.48,Y-.077]);
      line('#5e7892',.042,[X+W*.21,Y-.149],[X+W*.14,Y-.077],[X+W*.08,Y-.068]);
    },'#f3dfb2',-.013);
  }
}

function a1FairClosing30(d,s,t) {
  const {box,dot,line,at}=d;
  if (s.finale) return;
  const group = s.focus==='seated'||s.focus==='correction'||s.focus==='cable';
  const glows=s.focus==='last-photo'?6-Math.floor(5*s.motion):1;
  for(let i=0;i<6;i++){
    const x=-2.58+i*1.03, y=-1.74+Math.sin(i*.65)*.19;
    if(i===0||i===5)box(x-.028,y-.22,.056,.27-y,'#786453',.02);
    if(i>0)line('#625968',.016,[x-1.03,-1.94+Math.sin((i-1)*.65)*.19],[x,y-.20]);
    line('#7b6a72',.022,[x,y-.20],[x,y-.04]);
    if(i<glows)dot(x,y,.092,.091,'#f7d39170');
    dot(x,y,.045,.061,i<glows?'#f8d894':'#918481');
  }
  for (const side of [-1,1]) {
    for (let i=0;i<4;i++) {
      const x=side*((group?1.13:1.76)+.26*i), h=.46+.08*Math.sin(i*3.1);
      at(x,(group?-.10:-.22)+.025*i,1,()=>{
        const hue=['#aaa38c','#a58283','#84999f','#b99c7f'][i];
        dot(0,-h,.083,.088,'#cfab90');
        dot(-.012,-h-.055,.089,.044,'#7d6469');
        box(-.084,-h+.080,.169,h-.13,hue,.057);
        const hand=-h-.12+.076*Math.sin(t*2.9+i*.55);
        line(hue,.046,[.042,-h+.119],[.122,-h+.068],[.155,hand]);
        dot(.155,hand,.034,.035,'#d8b198');
      });
    }
  }
}

const A1_WORLDS_30 = {
  radio:a1Radio30, cinema:a1Cinema30, kite:a1Kite30, bakery:a1Bakery30, post:a1Post30,
  race:a1Race30, attic:a1Attic30, pool:a1Pool30, library:a1Library30, fair:a1Fair30,
};
const A1_ROOMS_30 = {
  radio:'breakfast', cinema:'cloakroom', bakery:'kitchen', post:'breakfast',
  attic:'cloakroom', library:'kitchen',
};
const A1_RETRY_30 = {
  radio:[.05,-.58], cinema:[.11,-1.02], kite:[.22,-1.11], bakery:[-.22,-.56],post:[-.19,-.63],
  race:[.14,-.32],attic:[-.51,-.45],pool:[-.23,-.55],library:[0,-.58],fair:[0,-.95],
};
function a1PracticePaint30(d,s,t,world) {
  if(s.mode!=='practice'||world==='fair'&&s.finale)return;
  const {c,box,dot,shape,line,curve,at,reel,paw,frame,cat,bow,stamp,calendar,paperStrip,clock}=d;
  const total=currentScene.practice.length;
  const right=Array.from({length:total},(_,i)=>Boolean(s.printMask & (1<<i)));
  const y=.345, pigment=['#8da6a0','#a47f7d','#c7a377','#8495a6'];
  const width=total===8?2.65:3.18;
  const X=i=>(i-(total-1)/2)*.287;
  switch (world) {
    case 'radio':
      box(-width/2,y-.082,width,.175,'#aa8f7d',.052);
      reel(-width*.44,y,.069+Math.min(.25,s.prints/total*.10),t*.8*s.motion,'#82999a');
      reel(width*.44,y,.070+Math.min(.25,s.prints/total*.10),t*.8*s.motion,'#c3a27f');
      right.forEach((ok,i)=>box(X(i)-.09,y-.033,.175,.068,ok?pigment[i%4]:'#c8ab8a',.024));
      break;
    case 'cinema':
      box(-width/2,y-.117,width,.22,'#826c80',.043);
      right.forEach((ok,i)=>{
        if(ok)dot(X(i),y-.002,.078,.079,'#ceb17878');
        dot(X(i),y,.052,.052,ok?'#f4d597':'#a88f99');
      });
      break;
    case 'kite':
      curve('#997769',.035,[-1.46,y-.077],[-.73,y+.29*(1-s.prints/total)],[.33,y+.19*(1-s.prints/total)],[1.42,y-.12]);
      right.forEach((ok,i)=>{
        if(ok)at(X(i),y+.085*(1-s.prints/total),.67,()=>bow(0,0,pigment[i%4],i%2?.24:-.14));
        else dot(X(i),y+.05,.034,.031,'#bea485');
      });
      break;
    case 'bakery':
      at(-1.31,y+.16,.63,()=>clock(s.prints,Math.floor(59*s.prints/total)));
      at(1.32,y+.19,.66,()=>calendar(0,0,.58,.45,'JUNI',String(4+s.prints),'#ae8980'));
      right.forEach((ok,i)=>dot(X(i)*.64,y,.047,.045,ok?pigment[i%4]:'#d3b897'));
      break;
    case 'post':
      d.envelope(.0,y+.146,3.06,.286,'#e8d1a8');
      right.forEach((ok,i)=>{
        if(ok)at(X(i),y+.042,.63,()=>stamp(0,0,pigment[i%4],'✦',(i%3-1)*.1));
        else box(X(i)-.066,y-.03,.133,.096,'#c8b294',.02);
      });
      break;
    case 'race':
      curve('#b3927b',.060,[-1.57,y],[-.43,y+.137],[.38,y-.01],[1.57,y-.12]);
      right.forEach((ok,i)=>paw(X(i),y+.056*Math.sin(i*.45),.59,ok?pigment[i%4]:'#cfb195',i*.12));
      break;
    case 'attic':
    case 'pool':
      curve('#a88a77',.025,[-1.44,y-.142],[-.52,y+.06],[.42,y+.045],[1.43,y-.13]);
      right.forEach((ok,i)=>{
        const x=X(i);
        if(ok)frame(x,y+.15,.219,.237,(xx,yy)=>{
          if(world==='attic')cat(xx,yy,.42,t+i);
          else at(xx,yy,.39,()=>a1PhotoPeople(d,i%2?2:1));
        },'#e7d6aa',.08*(i%3-1));
        else dot(x,y-.06,.028,.028,'#b8a494');
      });
      break;
    case 'library':
    case 'fair':
      paperStrip(-1.54,y-.094,3.08,.245,'#e4cbaa');
      right.forEach((ok,i)=>{
        if(world==='library')paw(X(i),y+.011,.54,ok?pigment[i%4]:'#c3ac90',.22);
        else if(ok)frame(X(i),y+.092,.224,.22,(xx,yy)=>at(xx,yy,.41,()=>a1PhotoPeople(d,i%2?2:1)),'#f0dcb1');
        else box(X(i)-.092,y-.045,.182,.116,'#c8ad8f',.023);
      });
      break;
  }
  if(s.retry&&!s.reveal&&!s.finale){
    const [x,z]=A1_RETRY_30[world];
    c.save(); c.globalAlpha=.52+.13*Math.sin(t*4);
    c.lineWidth=.045; c.strokeStyle='#f7db9e'; c.beginPath(); c.ellipse(x,z,.55,.315,0,0,Math.PI*2); c.stroke();
    c.restore();
  }
}
function createA1Studio30(background,foreground) {
  const story=currentScene;
  const world=story.world,isFair=world==='fair';
  const stage=isFair?createPhotobooths(background,foreground,true):createVillage(background,foreground);
  const drawBooths=isFair?stage.draw:null, V=stage.V;
  Object.assign(V,story.setStart);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  stage.draw=(time,dt)=>{
    V.t=time;
    const {dpr,W,cam,gy}=V, z=cam.z*dpr;
    if(!(z>0))return;
    const x=(W/2-cam.x*cam.z)*dpr,y=(gy+.02*cam.z)*dpr,t=reduce?0:time;
    const front=foreground.getContext('2d'), paint=background.getContext('2d');
    if(isFair){
      drawBooths(t,dt);
    }else{
      paint.setTransform(1,0,0,1,0,0); paint.clearRect(0,0,background.width,background.height);
      front.setTransform(1,0,0,1,0,0); front.clearRect(0,0,foreground.width,foreground.height);
    }
    paint.save();paint.setTransform(z,0,0,z,x,y);
    const art=a1Art30(paint);
    if(!isFair){
      const room=A1_ROOMS_30[world];
      const street=world==='radio'&&['stop','pickup','boarding','long-bus','bus','trolley'].includes(V.focus);
      if(room&&!street)a1Indoor(art,V,t,room); else a1Outdoor(art,V,t,world);
      if(world==='bakery'||world==='cinema'){
        const top=-gy/cam.z-.4, far=W/cam.z/2+3;
        const night=paint.createLinearGradient(0,top,0,.7);night.addColorStop(0,'#5a526b91');night.addColorStop(1,'#62597417');
        paint.fillStyle=night;paint.fillRect(-far,top,far*2,V.H/cam.z+.66);
      }
      A1_WORLDS_30[world](art,V,t);
    } else {
      const far=W/cam.z/2+3, top=-gy/cam.z-.4;
      const dusk=paint.createLinearGradient(0,top,0,.5);dusk.addColorStop(0,'#585b794e');dusk.addColorStop(1,'#73627b19');
      paint.fillStyle=dusk;paint.fillRect(-far,top,2*far,V.H/cam.z+.66);
      a1FairClosing30(art,V,t);
    }
    paint.restore();
    front.save(); front.setTransform(z,0,0,z,x,y);
    const d=a1Art30(front);
    if(isFair)A1_WORLDS_30[world](d,V,t);
    a1PracticePaint30(d,V,t,world);
    if(isFair&&V.flash>.01){
      front.fillStyle='rgba(255,246,220,'+Math.min(V.flash*.43,.43)+')';
      front.fillRect(-W/cam.z,-gy/cam.z,W/cam.z*2,V.H/cam.z);
    }
    front.restore();
  };
  return stage;
}
