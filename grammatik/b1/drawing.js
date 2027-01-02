import { createVillage } from '../dorf/village.js?v=2479475698';
import { a1Art, a1Art30, a1Garland, a1Outdoor, a1Shop } from '../a1/drawing.js?v=3606322212';
import { A2Boat, A2Parcel, A2StickFigure, A2Window } from '../a2/drawing.js?v=1159207963';

const sceneData = { setStart: {} };
const artWord = key => sceneData.artText?.[key] || '';

export function prepareArt(scene) {
  Object.assign(sceneData, scene);
}

export function b1Stage(film, background, foreground) {
  const stage = film.chapter === 51 ? createPressStudio(background, foreground) :
    createB1Series(background, foreground);
  // These indoor floors and paved squares have no village bridge.
  stage.foot = (x, depth = 0) => {
    const { W, gy, hz, cam } = stage.V;
    const y = gy + (depth < 0 ? (gy - hz) * Math.max(-1, depth / 2.6) : depth * cam.z * .55);
    return { x: W / 2 + (x - cam.x) * cam.z, y, k: 1 + Math.min(0, depth) * .06 };
  };
  return stage;
}

/* Chapter 51. The square, the newspaper cutaways and the press share the same floor and tabletop. */
const PressPalette = {
  ink:'#27424a', cream:'#fff0cf', paper:'#f8e9c8', brass:'#d8a96c', rust:'#a45642',
  moss:'#829b83', blue:'#759bab', wood:'#8d6650', water:'#709eae',
};
const pressClamp = n => Math.max(0, Math.min(1, n || 0));

function pressTile(d, word, x, y, width=.54, color=PressPalette.rust) {
  const {box,label}=d;
  box(x-width/2+.018,y-.139,width,.274,'#473e3847',.036);
  box(x-width/2,y-.16,width,.27,color,.04);
  box(x-width/2+.026,y-.137,width-.052,.032,'#fff3cd36',.012);
  label(word,x,y-.024,Math.min(.145,width/(Math.max(2,word.length)*.61)),PressPalette.cream);
}

function bakeryCart(d,x,y,scale,turn,unfold=0,side='') {
  const {box,dot,line,shape,at,label,curve}=d;
  at(x,y,scale,()=>{
    dot(0,.018,.76,.071,'#483e3a44');
    for(const w of [-.46,.47]){
      dot(w,-.193,.155,.174,'#403f40');
      dot(w,-.193,.092,.109,'#aa8f73');
      for(let i=0;i<6;i++){
        const a=turn+i*Math.PI/3;
        line('#564d43',.018,[w,-.193],[w+.078*Math.cos(a),-.193+.082*Math.sin(a)]);
      }
      dot(w,-.193,.028,.033,'#656359');
    }
    box(-.691,-.335,1.382,.14,'#666052',.034);
    box(-.649,-.996,1.296,.671,'#ad725a',.044);
    for(let i=0;i<5;i++)line('#784c415d',.014,[-.638,-.923+i*.125],[.639,-.923+i*.125]);
    shape('#844941',[-.72,-.978],[-.56,-1.156],[.55,-1.156],[.73,-.985]);
    box(-.686,-1.008,1.376,.061,'#c48464',.028);
    box(-.521,-.894,.799,.386,'#664c40',.025);
    box(-.483,-.86,.72,.316,'#dcc2a0',.018);
    box(.339,-.89,.242,.522,'#835e4e',.027);
    box(.371,-.821,.171,.15,'#9bb6b3',.018);
    dot(.524,-.605,.027,.023,'#e7c178');
    const canopyHeight=.089+unfold*.12;
    box(-.594,-.905,.98,canopyHeight,'#eee0bb',.025);
    for(let i=0;i<4;i++)box(-.569+i*.25,-.897,.122,canopyHeight-.02,'#b85e49',.009);
    if(unfold>.1){
      box(-.511,-.52,.797,.047+unfold*.053,'#8e624a',.019);
      box(-.324,-.661,.286,.139,'#d9b27d',.023);
      if(side)label(side,-.183,-.589,.067,'#614639');
      d.roll && at(.111,-.528,.58,()=>d.roll());
    }
    box(-.415,-1.234,.631,.212,'#64534a',.031);
    box(-.395,-1.213,.592,.169,'#f3d8a4',.02);
    label(artWord("b719ef67b8b"),-.10,-1.129,.103,'#594837','750','Georgia');
  });
}

function pressGround(d,V,t,scene) {
  const {c,box,dot,line,shape,label}=d;
  const far=V.W/(V.cam.z*2)+2.5, top=-V.gy/V.cam.z-.3, bottom=(V.H-V.gy)/V.cam.z+.4;
  const night=['midnight','blocked','river','flood','hill','overnight','flood-note','type-vowels'].includes(scene);
  const sky=c.createLinearGradient(0,top,0,-.75);
  sky.addColorStop(0,night?'#5a768d':'#9dbcc7');
  sky.addColorStop(.64,night?'#a7b4b2':'#d3d8ba');
  sky.addColorStop(1,night?'#cbcdb4':'#f2ddab');
  c.fillStyle=sky;c.fillRect(-far,top,far*2,bottom-top);
  if(night){dot(-1.82,-2.95,.27,.26,'#e7d7ab');dot(-1.70,-3.0,.24,.23,'#70879b');}
  else {
    dot(-2.23,-2.89,.23,.22,'#edd3a1');
    for(let i=0;i<3;i++){
      const x=-3.15+2.35*i+.055*Math.sin(t*.35+i), y=-2.56-.2*Math.sin(i*2);
      dot(x,y,.52,.078,'#f8ecd0a0');dot(x+.04,y-.074,.29,.092,'#fbefd7a1');
    }
  }
  shape(night?'#7a9297':'#a4b4a8',[-far,-1.36],[-4,-2.03],[-2.57,-1.82],[-1.28,-2.13],[.11,-1.74],[1.65,-2.24],[3.05,-1.91],[far,-1.5],[far,1],[-far,1]);
  shape('#879b8b',[-far,-1.04],[-2.3,-1.41],[-.61,-1.15],[1.14,-1.61],[2.71,-1.34],[far,-1.21],[far,2],[-far,2]);
  for(const x of [-3.11,2.83,3.84]){
    box(x-.31,-1.47,.62,.68,'#cdaf8c',.025);
    shape('#92665c',[x-.39,-1.46],[x,-1.76],[x+.37,-1.46]);
    box(x-.18,-1.33,.14,.21,night?'#ebc780':'#91b1ac',.018);
    box(x+.075,-1.33,.14,.21,night?'#b79e86':'#8ca8a2',.018);
    line('#75594e',.026,[x-.29,-.817],[x+.29,-.817]);
  }
  shape(night?'#af9e89':'#ceba97',[-far,-.60],[-2,-.78],[2.5,-.66],[far,-.5],[far,bottom],[-far,bottom]);
  for(let i=-11;i<=11;i++)
    line('#70645844',.011,[i*.318,-.58],[i*.84,bottom]);
  for(let y=-.47;y<bottom;y+=.21+(y+.47)*.14)
    line('#7e68553d',.015,[-far,y],[far,y]);
  if(['empty','newspaper','question','return','topic','practice','finale'].includes(scene)){
    shape('#efe0bb',[-1.65,-.43],[-.82,-.61],[.94,-.49],[1.33,-.03],[.28,.35],[-1.39,.18]);
    for(let i=0;i<22;i++){
      const x=-1.22+(i*7%19)*.121,y=-.312+(i*13%23)*.024;
      dot(x,y,.012+(i%3)*.005,.010,'#fdf2ceab');
    }
    for(const shift of [-.27,.38]){
      d.curve('#8c795f9f',.062,[shift-.6,.16],[shift-.52,-.093],[shift+.06,-.333],[shift+.71,-.55]);
      for(let i=0;i<7;i++){
        const p=i/8,x=shift-.51+1.06*p*p,y=.098-p*.617;
        line('#b6a186',.018,[x-.025,y+.023],[x+.034,y+.011]);
      }
    }
    box(1.30,-1.33,.047,.855,'#685348',.014);
    box(1.06,-1.44,.527,.219,'#775d50',.038);
    box(1.094,-1.410,.461,.153,'#ead9b8',.025);
    label(artWord("b719ef67b8b"),1.326,-1.331,.084,'#654c42');
  }
}

function pressTable(d,x=0,y=.17,width=2.13) {
  const {box,dot,shape}=d;
  const top=y-.946;
  dot(x,y+.011,width*.47,.062,'#46382c3c');
  box(x-width*.414,top+.093,.098,.849,'#735342',.022);
  box(x+width*.360,top+.084,.099,.867,'#785947',.022);
  box(x-width*.415,y-.337,width*.819,.088,'#8f6851',.017);
  shape('#bd9573',[x-width*.442,top-.183],[x+width*.42,top-.183],[x+width*.531,top],[x-width*.531,top]);
  box(x-width*.531,top,width*1.062,.108,'#966b50',.038);
  box(x-width*.494,top+.01,width*.988,.033,'#c99870',.016);
  return top;
}

function pressSheet(d,x,y,scale,kind,p) {
  const {box,dot,line,shape,label,at,c}=d;
  at(x,y,scale,()=>{
    shape('#5d4d3d38',[-.93,.025],[.86,.025],[.72,-.67],[-.72,-.67]);
    const left=-.70, right=.70, wide=.90, back=-.71, front=.0;
    shape('#f6e6c3',[left,back],[right,back],[wide,front],[-wide,front]);
    line('#cba57b',.019,[-wide,front],[wide,front]);
    line('#b1a18a',.013,[0,-.69],[0,-.047]);
    label(kind==='note'?artWord("b74b487d9d2"):artWord("b5f9d0ea4a5"),-.34,-.605,.132,'#524b42','800','Georgia');
    line('#a7685d',.017,[-.612,-.527],[-.096,-.527]);
    for(let i=0;i<4;i++)line('#a78f77',.012,[-.61,-.448+i*.076],[-.098-(i%2)*.105,-.448+i*.076]);
    box(.081,-.575,.531,.341,kind==='river'?'#9db9bd':'#b4c2af',.018);
    if(kind==='castle'){
      box(.229,-.49,.29,.206,'#a58d96',.014);
      box(.18,-.539,.077,.251,'#8d7981',.014);
      box(.488,-.54,.074,.251,'#917b85',.014);
      shape('#91665d',[.16,-.536],[.217,-.599],[.277,-.536]);
      shape('#91665d',[.466,-.536],[.522,-.593],[.58,-.536]);
      box(.334,-.382,.082,.091,'#796969',.019);
    }else if(kind==='river'||kind==='note'){
      for(let k=0;k<4;k++)
        d.curve('#688fa4',.016,[.125,-.52+k*.065],[.245,-.57+k*.066],[.478,-.45+k*.067],[.57,-.49+k*.065]);
    }else{
      d.at(.353,-.274,.19,()=>bakeryCart(d,0,0,1,0));
    }
    for(let i=0;i<2;i++)line('#a3927d',.012,[.085,-.176+i*.073],[.71-i*.074,-.176+i*.073]);
    if(kind==='river'){
      const run=.05+.55*p;
      for(let k=0;k<5;k++)dot(.27+k*.107,-.27+run*k*.11,.045+k*.013,.016+k*.009,'#608aa58d');
    }
  });
}

function pressMachine(d,V,t,p,top) {
  const {box,dot,line,shape,label,at}=d;
  box(-.89,top-.118,1.78,.136,'#5e6865',.039);
  box(-.801,top-.231,1.602,.114,'#748c82',.035);
  box(-.808,top-.595,.158,.413,'#56786d',.036);
  box(.644,top-.597,.159,.413,'#4e6f64',.036);
  box(-.81,top-.609,1.618,.137,'#557166',.037);
  box(-.747,top-.58,1.50,.055,'#91a486',.027);
  dot(-.713,top-.55,.035,.035,'#c7a975');
  dot(.703,top-.55,.035,.035,'#c7a975');
  const cycle=V.developPrint&&!V.retry ? Math.sin(Math.PI*pressClamp(V.motion)) : 0;
  const down=cycle*.101;
  box(-.349,top-.48+down,.697,.139,'#986f55',.022);
  box(-.27,top-.427+down,.540,.073,'#b99872',.018);
  const hx=.83+.24*Math.cos(-.88+down*7), hy=top-.54+.24*Math.sin(-.88+down*7);
  line('#735944',.044,[.823,top-.542],[hx,hy]); dot(hx,hy,.058,.056,'#ad6f53');
  const mask=V.printMask||0;
  for(let i=0;i<10;i++){
    const x=-.925+i*.205;
    const won=Boolean(mask&(1<<i)), active=i===V.round-1;
    box(x-.084,top-.21,.168,.104,won?'#ddbd83':active?'#eff0b9':'#a8b4a0',.019);
    if(won)line('#8a6b59',.016,[x-.042,top-.163],[x+.041,top-.163]);
  }
  if(V.finale){
    pressSheet(d,-.2,top-.121+.074*p,.67,'newspaper',p);
    at(.79,top-.025,.92,()=>d.roll());
    return;
  }
  if(V.retry){
    // The paper shows a cropped scene motif while the spoken cue gives the clue.
    if(V.round===2 || V.round===9) bakeryCart(d,0,top-.237,.28,0);
    else if(V.round===10) pressSheet(d,0,top-.233,.43,'note',p);
    else if(V.round===7 || V.round===8) at(.03,top-.242,.85,()=>d.cup('#82a1a7',false));
    else pressTile(d,'·',0,top-.222,.31,'#7e8f82');
  }else if(mask){
    pressSheet(d,0,top-.213,.36,'newspaper',p);
  }
}

const pressPairs=()=>[
  [artWord("b837ceb63da"),artWord("bc85119d6eb"),'steps'],[artWord("b529f00bc62"),artWord("b0f9dfb30eb"),'door'],[artWord("b4b7da3b65a"),artWord("b9130bce74e"),'basket'],
  [artWord("bfb85930a82"),artWord("b1c3f28b9d0"),'roll'],[artWord("b7f45a1ec06"),artWord("bbb79010528"),'seat'],[artWord("b066399c520"),artWord("bd37a24b801"),'steps'],
  [artWord("b88e832540f"),artWord("bcf0c595714"),'steps'],[artWord("bbeeb26352f"),artWord("b260924b20e"),'clock'],[artWord("b9508201864"),artWord("b02d5d0522a"),'book'],
  [artWord("be1e2f4cee6"),artWord("b2d0042b2b8"),'seat'],[artWord("b71b9f9cbf5"),artWord("bfcc960f520"),'phone'],[artWord("b35487809a6"),artWord("b456ef18b32"),'paper'],
  [artWord("b1e67673cd8"),artWord("b2eed943088"),'phone'],[artWord("b119ee69013"),artWord("be0c5930853"),'roll'],
];
function pressPair(d,index,top) {
  const {box,at,line}=d;
  for(let side=0;side<2;side++){
    const pairs=pressPairs();
    const row=pairs[Math.min(pairs.length-1,index*2+side)], x=side?.521:-.521;
    box(x-.47,top-.30,.94,.26,'#ddc79e',.043);
    pressTile(d,row[0],x-.241,top-.178,.41,'#687f7b');
    pressTile(d,row[1],x+.23,top-.178,.39,'#9e6362');
    at(x,top-.313,.45,()=>{
      if(row[2]==='clock')d.clock(1,25);
      if(row[2]==='roll')d.roll();
      if(row[2]==='seat')d.chair();
      if(row[2]==='phone')d.ticket('◦');
      if(row[2]==='book'||row[2]==='paper')d.book();
      if(row[2]==='basket')d.basket();
      if(row[2]==='door')box(-.30,-.7,.6,.7,'#996c52',.025);
      if(row[2]==='steps')for(let i=0;i<4;i++)d.dot((i-1.5)*.15,-.06+(i%2)*.1,.076,.052,'#a97e5f');
    });
    line('#fff0bf',.014,[x-.039,top-.177],[x+.018,top-.177]);
  }
}
function pressPicture(d,V,t,scene) {
  const {box,dot,line,shape,label,at}=d;
  const p=pressClamp(V.progress), smooth=p*p*(3-2*p);
  if(scene==='empty'){
    at(-1.18,-.182,.65,()=>d.basket());
    return;
  }
  if(scene==='overnight'||scene==='midnight'||scene==='flood'||scene==='hill'||scene==='return'){
    const arriving=scene==='return', fleeing=scene==='hill';
    const x=arriving?2.62-2.49*smooth:fleeing?-1.18+2.47*smooth:-.14;
    const y=fleeing?-.11-.32*smooth:-.11;
    if(scene==='flood'||fleeing){
      const level=scene==='flood'?.37+.14*smooth:.20;
      shape('#7ca6b4c4',[-3.60,.54],[-2.64,-level],[-1.2,-level-.11],[-.04,-level+.05],[.68,.015],[1.19,.59]);
      for(let i=0;i<9;i++){
        const k=-3.08+i*.439;
        line('#b1c9c9d1',.018,[k,.17+.052*Math.sin(i+t)],[k+.28,.18+.02*Math.sin(i+t)]);
      }
    }
    bakeryCart(d,x,y,1.10,(arriving?-2.49:fleeing?2.47:0)*smooth/(1.10*.174),arriving?smooth:0,arriving?artWord("ba4ed6c71bc"):'');
    if(scene==='midnight'||scene==='overnight')
      at(-1.24,-.21,.63,()=>d.clock(0,0));
    return;
  }
  const top=pressTable(d);
  const onTable=top-.064;
  if(scene==='practice'||scene==='finale'||V.mode==='practice'){
    pressMachine(d,V,t,p,top);
    return;
  }
  if(scene==='pairs'){
    // Broad rollers support the large type trays while each pair is on display.
    box(-1.65,top-.421,3.30,.229,'#71594b',.04);
    box(-1.527,top-.348,3.054,.045,'#c89b73',.016);
    for(const end of [-1.4,1.4]){
      line('#836752',.063,[end,top-.345],[end*.707,top+.008]);
      dot(end,top-.36,.062,.055,'#af8b68');
    }
    at(0,top-.199,1.71,()=>pressPair(d,Math.min(6,Math.floor(p*7)),.18));
    return;
  }
  if(scene==='topic'||scene==='separated'){
    // A pitched wooden display sits on the table and supports the sheet and its paper model.
    shape('#8c6d56',[-.88,onTable+.007],[-.66,onTable-.699],[.675,onTable-.699],[.892,onTable+.007]);
    box(-.93,onTable-.049,1.86,.058,'#a38263',.023);
    pressSheet(d,0,onTable,.94,'newspaper',p);
    bakeryCart(d,.01,top-.4,.55+smooth*.18,0);
    at(-.09,top+.018,.52,()=>d.clock(scene==='separated'?6:0,0));
    pressTile(d,scene==='separated'?artWord("b0f9dfb30eb"):artWord("b5ca8788658"),-.82,top-.042,.54,'#8e635f');
    pressTile(d,scene==='separated'?artWord("b98360a5943"):artWord("bcb6e53541e"),.85,top-.042,.59,'#6a8a81');
    return;
  }
  if(scene==='return-prompt'||scene==='wait-send'||scene==='send'||scene==='voice'){
    const send=scene==='send';
    pressSheet(d,-.29,onTable,.75,send?'newspaper':'note',p);
    shape('#4b5557',[.34,onTable],[.89,onTable],[.79,onTable-.44],[.27,onTable-.44]);
    shape('#c3d5c8',[.38,onTable-.037],[.84,onTable-.037],[.76,onTable-.397],[.312,onTable-.397]);
    if(scene==='voice'){
      for(let i=0;i<7;i++){
        const y=.018+.035*Math.abs(Math.sin(i*.8+t*3));
        line('#6c8790',.025,[.4+i*.054,onTable-.22-y],[.4+i*.054,onTable-.22+y]);
      }
    }else{
      dot(.714,onTable-.142,.054,.048,send?'#689380':'#b57c61');
      shape('#f7ead2',[.684,onTable-.162],[.745,onTable-.142],[.693,onTable-.118]);
    }
    return;
  }
  if(scene==='wait-food'||scene==='food'){
    at(-.70,onTable,.84,()=>d.basket());
    at(0,onTable,.74,()=>d.clock(11,45));
    at(.73,onTable,.95,()=>d.plate());
    if(scene==='food')at(.68,onTable-.03,.62,()=>d.roll());
    return;
  }
  if(scene==='regular'||scene==='blocked'||scene==='mixed'||scene==='type-vowels'||scene==='joined'){
    pressSheet(d,0,onTable,.91,scene==='mixed'?'note':'newspaper',p);
    const words={
      regular:[artWord("be2e0d92ae7"),artWord("b2d6c9a90dd")],blocked:[artWord("bf8160d620f"),artWord("b3f79bb7b43"),artWord("b2d6c9a90dd")],mixed:[artWord("b1f77f8a3d9"),artWord("b2d6c9a90dd")],
      'type-vowels':[artWord("b643c3b12d9"),artWord("b2913df4149"),artWord("bf788709aff")],joined:[artWord("b82cefa8283"),artWord("b5cc6bae18e"),artWord("b0f9dfb30eb")],
    }[scene];
    words.forEach((word,index)=>{
      const dx=(index-(words.length-1)/2)*(.66-(scene==='joined'?.14*smooth:0));
      const shift=scene==='blocked'&&index===1?Math.max(0,.17*(1-smooth)):0;
      pressTile(d,word,dx+shift,top-.078,.54,index%2?'#739085':'#a16f61');
    });
    return;
  }
  if(scene==='memory'||scene==='summary'){
    for(let i=0;i<3;i++){
      at((i-1)*.65,top-.1,1.23,()=>d.roll());
      pressTile(d,(scene==='memory'?[artWord("bd65b49c17f"),artWord("b5ca8788658"),artWord("b952d814dde")]:[artWord("bc478361e68"),artWord("bce7611e748"),artWord("bf0ddd5855f")])[i],(i-1)*.65,top+.024,.62);
    }
    return;
  }
  if(scene==='bonus'){
    at(-.48,onTable+.02,1.05,()=>d.book());
    at(.52,onTable,.83,()=>d.basket());
    return;
  }
  const kind=scene==='castle'?'castle':scene==='river'?'river':scene==='flood-note'?'note':'newspaper';
  const turning=scene==='newspaper'||scene==='castle'||scene==='flood-note';
  const scale=turning?.82+.14*smooth:1;
  pressSheet(d,0,onTable,scale,kind,p);
  if(scene==='newspaper'){
    // A small folded corner moves on the sheet’s edge and stays in contact with it.
    shape('#dfc79f',[.25,onTable-.11],[.75,onTable-.035],[.55,onTable-.21*(1-smooth)-.045]);
  }
}

function createPressStudio(background,foreground) {
  const stage=createVillage(background,foreground), V=stage.V;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(V,sceneData.setStart);
  stage.showActor=()=>true;
  stage.actorLayout=(a)=>{
    const foot=stage.foot(a.x,a.d), h=a.C.m*V.cam.z*foot.k, w=h*.75;
    return {x:foot.x-w/2,y:foot.y-h*a.C.g/2048,w,h};
  };
  stage.draw=(time)=>{
    if(!(V.cam.z>0))return;
    const scene=V.mode==='practice'?(V.finale?'finale':'practice'):V.shot||'empty';
    const t=still?0:time;
    const {cam,dpr,W,gy}=V, z=cam.z*dpr, x=(W/2-cam.x*cam.z)*dpr, y=(gy+.02*cam.z)*dpr;
    for(const [surface,front] of [[background,false],[foreground,true]]){
      const ctx=surface.getContext('2d');
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,surface.width,surface.height);
      ctx.save();ctx.setTransform(z,0,0,z,x,y);
      const drawing=a1Art30(ctx);
      if(front)pressPicture(drawing,V,t,scene);
      else pressGround(drawing,V,t,scene);
      ctx.restore();
    }
  };
  return stage;
}

/* Painted sets have a common floor line. Stage objects use that floor or a visible tabletop. */
const B1Outdoor = new Set(['park','fair','market','courtyard','shuttle','square']);
const B1CastNames = {opa:'Opa Sepp',mia:'Mia',max:'Max',liv:'Liv',lena:'Lena',finn:'Finn',anton:'Anton',huber:'Frau Huber',berger:'Herr Berger'};
const B1Inks = {ink:'#364651', shall:'#f1e0ba', surface:'#b48d69', red:'#ac6d5c', teal:'#779e9a', wood:'#8e6e57', glass:'#aec9cb', cream:'#f5eacb'};
const b1Clamp = n => Math.max(0,Math.min(1,n||0));
function b1Sign(d,text,x,y,w=.96,h=.25,back='#e1c7a1'){
  const {box,label}=d;
  box(x-w/2+.018,y+.022,w,h,'#4f493a48',.032);
  box(x-w/2,y,w,h,back,.027);
  box(x-w/2+.034,y+.033,w-.068,h-.064,'#fff2d06a',.021);
  label(text,x,y+h/2,Math.min(.127,w/Math.max(7,text.length)*1.4),'#574a42','750');
}
function b1Counter(d,x,y,w=1.8,h=.73,c='#a98163') {
  const {box,line,dot,shape}=d;
  dot(x,y+.017,w*.50,.055,'#4a3d3541');
  box(x-w*.405,y-h+.071,.092,h-.085,'#6e5346',.02);
  box(x+w*.355,y-h+.064,.102,h-.079,'#6e5346',.02);
  box(x-w*.415,y-.289,w*.827,.064,'#8c674f',.019);
  shape(c,[x-w*.43,y-h-.112],[x+w*.456,y-h-.112],[x+w*.519,y-h],[x-w*.52,y-h]);
  box(x-w*.52,y-h,w*1.04,.078,'#85624d',.021);
  line('#e7bf9759',.017,[x-w*.435,y-h-.009],[x+w*.431,y-h-.009]);
  return y-h-.018;
}
function b1Shelf(d,x,y,w=1.45,h=.84,paint='#a5886d') {
  const {box}=d;
  box(x-w/2-.06,y-h-.14,w+.12,h+.18,'#735c50',.036);
  box(x-w/2,y-h-.096,w,h+.07,'#c2aa8b',.027);
  box(x-w*.46,y-h*.47,w*.92,.057,paint,.018);
  box(x-w*.5,y-.06,w,.096,paint,.026);
}
function b1Panel(d,x,y,w,h,fill='#b8c8ba'){
  const {box}=d;
  box(x-.048,y-.053,w+.096,h+.101,'#785f51',.043);
  box(x,y,w,h,fill,.031);
  box(x+.025,y+.024,w-.05,h-.057,'#e6e7c94f',.021);
}
function b1Floor(d,V,color,publicRoom) {
  const {box,line,shape}=d, far=V.W/(2*V.cam.z)+2.6, bottom=(V.H-V.gy)/V.cam.z+.35;
  const join=-.565;
  box(-far,join,2*far,bottom-join,color);
  for(let i=-15;i<=15;i++){
    line('#6f66564b',.012,[i*.30,join],[i*.67,bottom]);
  }
  for(let y=join+.13;y<bottom;y+=.126+(y-join)*.17)
    line('#78695545',.013,[-far,y],[far,y]);
  if(publicRoom)shape('#f2ddb448',[-far,-.41],[-2.21,-.48],[.10,-.38],[3.90,.80],[-1.66,.83]);
}
function b1TimberRoom(d,V,t,look) {
  const {c,box,line,shape,dot}=d;
  const kind=look.world, far=V.W/(2*V.cam.z)+2.6, top=-V.gy/V.cam.z-.35,bottom=(V.H-V.gy)/V.cam.z+.35;
  const g=c.createLinearGradient(-far,top,far,.3);
  g.addColorStop(0,'#f4e1b8');g.addColorStop(.53,look.primary);g.addColorStop(1,look.accent);
  c.fillStyle=g;c.fillRect(-far,top,2*far,bottom-top);
  box(-far,-1.16,2*far,.60,look.accent,.005);
  line('#fff0c579',.033,[-far,-1.164],[far,-1.164]);
  line('#665a4d65',.06,[-far,-.574],[far,-.574]);
  for(let x=-far+.12;x<far;x+=.42)line('#544d4334',.016,[x,-1.108],[x,-.60]);
  b1Floor(d,V,['station','hotel','pool','cinema'].includes(kind)?'#b4ab92':'#c6aa86',!['bedroom','living','cinema'].includes(kind));
  if(['kitchen','cafe','dining','bakery','music'].includes(kind)){
    A2Window(d,-2.63,-2.36,.95,1.07,'#a6c5c4');
    b1Shelf(d,2.61,-1.31,1.36,.77,kind==='bakery'?'#a57d5e':'#879689');
    for(let i=0;i<4;i++){
      d.at(2.11+i*.305,-1.364,.47,()=>kind==='bakery'?d.roll():d.cup(i%2?'#a4866d':'#6f9d9e'));
      if(i<3)d.at(2.2+i*.38,-1.671,.5,()=>kind==='bakery'?d.roll():d.glass(false));
    }
    if(kind==='music')d.at(1.75,-.445,.86,()=>d.piano());
    if(kind==='cafe'||kind==='bakery'){
      box(2.02,-.90,1.58,.17,'#8d6754',.032);
      for(let i=0;i<8;i++)box(2.05+i*.19,-.716,.018,.133,'#78604e',.005);
    }
  } else if(kind==='salon'){
    for(const x of [-2.69,1.84]){
      b1Panel(d,x,-2.43,.85,1.08,'#9dbebc');
      line('#e5eee0bd',.026,[x+.14,-2.22],[x+.60,-1.63]);
      box(x-.126,-1.31,1.09,.11,'#a57660',.021);
    }
    d.at(2.45,-.531,.72,()=>d.chair('#738f88'));
    box(-3.13,-1.84,.162,.6,'#f1e1be',.056);
    for(let k=0;k<4;k++)line('#b27666',.045,[-3.126,-1.71+k*.122],[-2.98,-1.807+k*.123]);
  } else if(kind==='bike'){
    // A raised rack supports the two display bikes against the shop wall.
    box(-3.49,-.69,1.8,.14,'#85654b',.016);
    if(sceneData.chapter!==54){
      for(let i=0;i<2;i++)d.at(-3.03+i*.87,-.69,.45,()=>d.bike(0,'road',i?'#a46962':'#658a85'));
    }
    b1Shelf(d,2.48,-.76,1.42,1.47);
    box(1.82,-2.07,1.32,.115,'#947055',.02);
    for(let n=0;n<4;n++){
      const x=2+n*.32;
      // Hang each key vertically by the eye on its peg.
      d.at(x-.065,-1.93,.35,()=>d.key(),Math.PI/2);
      dot(x,-2.01,.024,.024,'#664e43');
    }
    box(2.06,-2.31,.81,.2,'#c7a074',.022);
  } else if(kind==='station'){
    for(const x of [-2.66,1.73]){
      b1Panel(d,x,-2.15,.94,.94,'#a4b6ad');
      line('#e7d9b1',.025,[x+.47,-2.10],[x+.47,-1.28]);
      box(x-.08,-1.21,1.1,.118,'#8a6d56',.022);
    }
    d.at(0,-2.33,.74,()=>d.clock(8,22));
    for(let i=0;i<2;i++)line('#76665c4f',.026,[-far,-.48+i*.19],[far,-.48+i*.19]);
  } else if(kind==='cinema'){
    box(-1.67,-2.48,3.31,1.59,'#776169',.043);
    box(-1.52,-2.36,3.02,1.32,'#cbc6b3',.056);
    for(let i=0;i<4;i++){
      const x=-1.63+i*.18;
      shape('#916977',[x,-2.5],[x+.179,-2.53],[x+.245,-.91],[x+.051,-.91]);
      const right=1.65-i*.18;
      shape('#916977',[right,-2.5],[right-.179,-2.53],[right-.245,-.91],[right-.051,-.91]);
    }
    for(const x of [-2.75,2.72])box(x-.23,-1.87,.46,.69,'#8b786f',.052);
  } else if(kind==='hotel'||kind==='pool'){
    b1Panel(d,-.66,-2.45,1.32,1.86,kind==='pool'?'#9ebaba':'#b1aca5');
    line('#8a8277',.02,[0,-2.38],[0,-.65]);
    if(kind==='hotel') {
      box(.85,-1.78,.201,.39,'#8a8079',.033);
      dot(.951,-1.66,.034,.034,'#c7d5a9');dot(.951,-1.50,.032,.032,'#e5c188');
    }else{
      A2Window(d,1.94,-2.38,1.10,1.22,'#8bb8bd');
      for(let i=0;i<5;i++)line('#e7ead188',.021,[1.99,-1.43+i*.047],[2.97,-1.43+i*.047]);
    }
  } else if(kind==='library'||kind==='hall'||kind==='circus'){
    const shelf=kind==='circus'?'#a57978':'#a58a72';
    for(const x of [-2.47,2.51]){
      b1Shelf(d,x,-.58,1.25,1.50,shelf);
      for(let y of [-1.28,-.65])for(let i=0;i<6;i++){
        const h=.26+((i*13)%5)*.052;
        box(x-.48+i*.169,y-h,.129,h,['#a57066','#799798','#baa27e','#8d8496'][i%4],.012);
      }
    }
    if(kind==='circus')for(let i=-3;i<=3;i++){
      const x=i*.69;
      shape('#a4797948',[x-.25,top],[x+.22,top],[x+.06,-1.05],[x-.22,-1.05]);
    }
  } else {
    A2Window(d,-2.8,-2.43,1.35,1.26,kind==='bedroom'?'#8295aa':'#97bdc2',kind==='bedroom');
    if(kind==='bedroom'){
      box(1.59,-1.49,1.71,.72,'#a68b87',.06);
      box(1.74,-1.34,1.33,.46,'#c6adb2',.06);
      box(1.27,-1.08,2.14,.393,'#acb5bd',.051);
      box(1.43,-.99,1.43,.21,'#e0c0b3',.047);
    }else if(kind==='living'){
      box(-1.24,-1.40,2.48,.57,'#949786',.15);
      box(-1.41,-1.02,2.82,.41,'#a3ab94',.12);
      for(const x of [-1.19,1.14])box(x-.05,-.65,.10,.16,'#785d52',.025);
    }else{
      box(1.63,-1.77,1.14,1.16,'#ad9b89',.041);
      b1Sign(d,'',2.21,-1.648,.84,.47,'#d9c6a7');
    }
  }
  if(!V.remote&&V.act===0&&!['station','hotel','pool'].includes(kind))
    b1Sign(d,look.place,0,-2.65,Math.min(2.32,Math.max(.82,look.place.length*.077)),.25);
}
function b1OutdoorSet(d,V,t,look,shot) {
  const {box,c,shape,line,dot}=d;
  const kind=look.world, far=V.W/(2*V.cam.z)+2.5, top=-V.gy/V.cam.z-.35;
  // Keep the quiet Alpine background used by the A2 stage underneath the authored set.
  a1Outdoor(d,V,t,kind==='park'&&shot==='pool'?'ferry':'park');
  if(kind==='market'){
    c.fillStyle='#534b7854';c.fillRect(-far,top,far*2,-top-.74);
  }
  if(kind==='market'||kind==='fair'){
    for(const x of [-2.48,2.53]){
      box(x-.59,-1.48,1.22,.83,'#c9aa83',.029);
      shape(look.accent,[x-.72,-1.51],[x-.52,-1.83],[x+.46,-1.83],[x+.72,-1.51]);
      for(let i=0;i<4;i++)box(x-.64+i*.37,-1.56,.16,.075,'#efe0b8',.024);
      box(x-.67,-.86,1.36,.084,'#856854',.025);
      line('#eadeb4',.024,[x-.45,-1.57],[x-.45,-.87]);
      line('#eadeb4',.024,[x+.41,-1.57],[x+.41,-.87]);
    }
    a1Garland(d,-2.67,2.72,-2.06,t);
  }else if(kind==='courtyard'){
    box(-3.29,-2.49,2.15,1.87,'#d9ba94',.053);
    shape('#a17468',[-3.39,-2.48],[-2.20,-2.91],[-1.05,-2.48]);
    A2Window(d,-2.94,-2.305,.73,.81,'#a9bfc1');
    A2Window(d,-2.015,-2.305,.65,.81,'#a9bfc1');
    box(-2.65,-1.31,.64,.69,'#8f6b58',.04);
    for(let k=0;k<8;k++)line('#8b6457',.038,[1.19+.287*k,-1.11],[1.17+.287*k,-.59]);
    line('#8b6457',.063,[1.11,-.88],[3.34,-.88]);
    if(shot==='stars'||shot==='lights'||shot==='remote')for(let i=0;i<6;i++){
      const x=-2.88+(i%3)*.294,y=-2.166+Math.floor(i/3)*.35;
      b1Star(d,x,y,.094,i%2?'#ffe1a0':'#fff0bb');
    }
  }else if(kind==='park'){
    b1Shelter(d,2.20,-.572,1.45,.91,look.accent);
    for(let i=0;i<6;i++)dot(-3.21+i*.18,-.718+(i%2)*.027,.14,.065,'#a6b77e');
  }else if(kind==='shuttle'){
    b1Shelter(d,2.1,-.586,1.51,.92,'#769d9e');
    for(let i=0;i<3;i++)line('#e7dcb7',.028,[-3.5+i*1.01,-.39],[-2.92+i*1.01,-.39]);
  }else{
    const floor='#ead9b5';
    shape(floor,[-1.86,-.49],[-1.12,-.62],[1.16,-.54],[1.62,-.04],[.33,.33],[-1.6,.24]);
    for(const offset of [-.23,.36])
      d.curve('#89745f8c',.058,[offset-.72,.15],[offset-.50,-.03],[offset+.29,-.44],[offset+.72,-.58]);
  }
  if(kind!=='square'&&V.act===0)b1Sign(d,look.place,0,-2.61,Math.min(2.31,Math.max(.92,look.place.length*.077)),.24);
}
function b1Shelter(d,x,y,w,h,color){
  const {box,shape,line}=d;
  shape(color,[x-w*.64,y-h],[x,y-h-.34],[x+w*.62,y-h]);
  box(x-w*.54,y-h,w*1.08,.087,'#777960',.033);
  for(const j of [-.46,.46])box(x+w*j-.035,y-h+.064,.07,h-.064,'#86715e',.02);
  box(x-w*.45,y-.23,w*.90,.077,'#9c785f',.035);
  for(const j of [-.34,.34])line('#846350',.047,[x+w*j,y-.20],[x+w*j,y]);
}

/* Physical props have local origins at their feet. Illustrative cards rest on the same surface. */
function b1Star(d,x,y,s,color='#e2bd78'){
  const points=Array.from({length:10},(_,i)=>{
    const a=Math.PI*(i/5-.5),r=i%2?s*.46:s;
    return [x+Math.cos(a)*r,y+Math.sin(a)*r];
  });
  d.shape(color,...points);
}
function b1Paper(d,text,x=0,y=0,w=.61,h=.41,color='#f7e6c2'){
  const {box,line,label,shape}=d;
  shape('#654c3d2b',[x-w/2-.07,y-.016],[x+w/2+.09,y-.016],[x+w/2+.054,y+.051],[x-w/2-.042,y+.029]);
  box(x-w/2,y-h,w,h,color,.032);
  if(text)label(text,x,y-h*.58,Math.min(.132,w/Math.max(2,text.length)*1.44),'#544c43','780');
  line('#ac8d6c',.014,[x-w*.35,y-h*.237],[x+w*.32,y-h*.237]);
}
function b1Ticket(d,value='17',color='#e9c583'){
  const {box,dot,label,line}=d;
  box(-.47,-.23,.94,.232,'#66534469',.045);
  box(-.49,-.25,.94,.23,color,.043);
  for(let y=-.229;y<-.043;y+=.049)dot(.204,y,.009,.009,'#876b58');
  label(value,-.101,-.132,.127,'#625245','780');
  line('#9b7c62',.013,[.279,-.164],[.393,-.164]);
  line('#9b7c62',.013,[.279,-.111],[.393,-.111]);
}
function b1Alarm(d,notes=6,p=1) {
  const {at,dot,line,box}=d;
  for(let i=0;i<notes;i++){
    const x=(i-(notes-1)/2)*.344;
    at(x,0,.58,()=>d.clock(i+3,15+i*7));
    for(const side of [-1,1])line('#725746',.019,[x+side*.078,-.29],[x+side*.104,-.337]);
    dot(x-.104,-.337,.051,.028,'#a5715b',-.30);
    dot(x+.104,-.337,.051,.028,'#a5715b',.30);
    line('#725746',.014,[x-.07,-.031],[x-.105,0]);line('#725746',.014,[x+.074,-.031],[x+.109,0]);
  }
}
function b1Rooster(d,p=1){
  const {dot,shape,box,line,curve}=d, flap=.08*Math.sin(p*Math.PI);
  dot(0,.01,.222,.043,'#6651462a');
  for(const leg of [-.059,.079]){
    line('#a77a43',.026,[leg,-.144],[leg,-.023],[leg-.055,.004],[leg+.032,.004]);
  }
  shape('#887b88',[-.117,-.14],[-.384,-.237],[-.317,-.483],[-.26,-.269+flap],[-.178,-.431],[-.139,-.255]);
  dot(-.041,-.19,.205,.164,'#c37759');
  dot(.13,-.334,.132,.133,'#e2a15d');
  dot(.119,-.471,.035,.055,'#a8514c',-.19);
  dot(.175,-.468,.040,.047,'#ae594d',.26);
  shape('#e6bd68',[.225,-.353],[.32,-.321],[.217,-.285]);
  dot(.189,-.358,.023,.023,'#4c4946');
  d.at(-.035,-.082,.43,()=>d.clock(6,0));
}
function b1Snail(d,x,y,s,color,p) {
  const {dot,line,at}=d;
  at(x,y,s,()=>{
    dot(0,.002,.267,.041,'#6e665743');
    dot(0,-.06,.249,.074,color);
    dot(.193,-.162,.11,.126,color);
    line('#69544e',.018,[.173,-.216],[.154,-.301]);
    line('#69544e',.018,[.241,-.209],[.264,-.298]);
    dot(.154,-.304,.020,.020,'#5a4d43');
    dot(.263,-.300,.020,.020,'#5a4d43');
    dot(-.060,-.193,.182,.169,'#a27664');
    let lx,ly;
    for(let i=0;i<=48;i++){
      const q=i/48,k=.128*(1-q),a=q*8.7+p;
      const xx=-.063+k*Math.cos(a),yy=-.197+k*Math.sin(a);
      if(i)line('#ddbc93',.012,[lx,ly],[xx,yy]);
      lx=xx;ly=yy;
    }
    for(const w of [-.114,.138])dot(w,-.026,.043,.043,'#5c5550');
  });
}
function b1Race(d,p,props) {
  const {box,line,dot}=d;
  box(-1.64,-.348,3.28,.52,'#ddc595',.066);
  for(let lane=0;lane<3;lane++){
    const y=-.24+lane*.152;
    line('#fff1ca',.021,[-1.51,y+.057],[1.49,y+.057]);
    const start=props==='ramps'&&lane===2?-.73:-1.28;
    line('#a47d62',.021,[start,y-.076],[start,y+.042]);
    line('#8a6a5f',.021,[1.21,y-.078],[1.21,y+.044]);
    const movement=lane===0?.65*(1-p):lane===1?1.41*p:1.98*p;
    b1Snail(d,start+.13+movement,y+.065,.59,['#b57262','#759ba0','#8ca078'][lane],p*5);
  }
  dot(1.53,.077,.178,.052,'#956a5843');
  d.at(1.51,.07,.53,()=>b1Star(d,0,-.17,.19));
}
function b1Bus(d,x,y,scale,turn,color='#b7685b',labelText=''){
  const {at,box,dot,line,label}=d;
  at(x,y,scale,()=>{
    dot(0,.015,.66,.066,'#60504440');
    for(const k of [-.415,.403]){
      dot(k,-.107,.124,.124,'#454b4d');
      dot(k,-.107,.068,.066,'#c2a383');
      line('#6e6357',.017,[k-.059*Math.cos(turn),-.107-.049*Math.sin(turn)],[k+.059*Math.cos(turn),-.107+.049*Math.sin(turn)]);
    }
    box(-.64,-.553,1.302,.391,color,.071);
    box(-.59,-.515,1.151,.196,'#a8c3bf',.025);
    for(const w of [-.39,-.158,.078,.32])line('#eed1a4',.021,[w,-.494],[w,-.339]);
    box(.437,-.563,.187,.181,'#a7c8c2',.035);
    box(-.52,-.582,.65,.102,'#efd7a6',.028);
    if(labelText)label(labelText,-.192,-.534,.061,'#695246','780');
    dot(.641,-.249,.025,.035,'#f5d594');dot(-.646,-.229,.028,.031,'#a5524c');
  });
}
function b1Device(d,kind='phone',time=0,live=false){
  const {box,dot,shape,line,label}=d;
  const w=kind==='camera'?.66:.44, h=kind==='camera'?.42:.64;
  dot(0,.008,.284,.044,'#6d5d5141');
  box(-w/2,-h,w,h,'#414c4d',.047);
  box(-w/2+.029,-h+.038,w-.058,h-.122,live?'#7aa3a0':'#acbeb0',.037);
  if(kind==='camera'){
    dot(.037,-.244,.128,.115,'#5b747c');
    dot(.041,-.242,.084,.073,'#8da6a8');
    dot(-.22,-.322,.020,.020,Math.sin(time*6)>0?'#e2a68c':'#98635a');
    box(-.039,-.078,.075,.079,'#776452',.016);
    line('#6c584d',.025,[0,-.033],[-.16,.01]);line('#6c584d',.025,[0,-.032],[.161,.01]);
  } else if(live){
    label('Call',0,-h+.118,.081,'#fbefcb');
    for(let i=0;i<6;i++){
      const m=.025+.065*Math.abs(Math.sin(i*.63+time*4));
      line('#f7edcb',.016,[(i-2.5)*.049,-.295-m],[(i-2.5)*.049,-.295+m]);
    }
    dot(0,-.127,.038,.036,'#ad6b68');
  }else{
    for(let i=0;i<3;i++)box(-w*.34,-h+.127+i*.09,w*(.55-i*.075),.051,'#e4d9ae',.018);
    dot(0,-.038,.022,.021,'#788481');
  }
}
function b1Mic(d,p){
  const {box,dot,line}=d;
  box(-.165,-.057,.33,.058,'#69554b',.041);
  line('#60534b',.041,[0,-.053],[0,-.37],[.126,-.462]);
  dot(.159,-.475,.083,.053,'#596865',-.31);
  for(let y=-.501;y<-.443;y+=.019)line('#a8ad9e',.008,[.112,y],[.196,y-.018]);
  dot(.069,-.068,.013,.013,p>.4?'#d9a17c':'#9b967a');
}
function b1KitchenItem(d,key,p,t){
  const {box,dot,shape,line,at}=d;
  switch(key){
    case 'blender':
      box(-.31,-.20,.61,.20,'#719394',.045);
      dot(.109,-.09,.046,.046,'#4f6d69');
      shape('#96a9a1',[-.19,-.20],[.18,-.20],[.26,-.75],[-.25,-.75]);
      shape('#bfd1c1',[-.151,-.237],[.16,-.235],[.19,-.697],[-.20,-.697]);
      dot(0,-.239,.13,.041,'#e6a880');
      line('#b78364',.018,[-.1,-.239],[.086,-.239+.035*Math.sin(t*16)*p]);
      box(-.273,-.765,.546,.094,'#676b5e',.034);
      break;
    case 'oven':
      box(-.432,-.59,.864,.59,'#7c8278',.049);
      box(-.347,-.442,.692,.318,'#674f44',.027);
      box(-.29,-.385,.583,.199,'#9a6d5b',.03);
      for(let i=0;i<3;i++)dot(-.27+i*.132,-.51,.041,.033,'#d8c6a1');
      line('#d6ad80',.03,[-.291,-.186],[.294,-.185]);
      dot(.319,-.511,.024,.025,'#dca26e');
      break;
    case 'pizza':
    case 'dough':
    case 'pancake':
    case 'pan':
      dot(0,-.02,.487,.09,'#938673');dot(0,-.045,.440,.069,'#f0ddb3');
      dot(0,-.051,key==='pancake'?.21+.18*p:.383,key==='pancake'?.06+.07*p:.11,key==='pizza'?'#d88e5a':key==='dough'?'#efe1b6':'#ddad6c');
      if(key==='pizza')for(let i=0;i<9;i++){
        const a=i*2.1;
        dot(Math.sin(a)*.277,-.062+Math.cos(a)*.081,.044,.020,i%3?'#af6050':'#748955');
      }
      if(key==='pan'||key==='pancake')line('#5f5d53',.058,[.34,-.053],[.66,-.107]);
      break;
    case 'tomatoes':
    case 'olives':
      d.plate();
      for(let i=0;i<6;i++){
        const x=(i-2.5)*.127, y=-.142-(i%2)*.056;
        const moved=x*(.70+.30*p);
        dot(moved,y,.067,.059,key==='olives'?'#7d9466':'#b46053');
        line('#72895f',.014,[moved-.027,y-.041],[moved+.023,y-.075]);
      }
      break;
    case 'milk':
    case 'jugs':
    case 'kettle':
      at(-.19,0,.94,()=>d.cup('#aab9ae',true));
      at(.20,0,.75,()=>d.glass(true));
      break;
    case 'plates':
    case 'tray':
    case 'trays':
    case 'cutlery':
      for(let i=0;i<3;i++)at((i-1)*.33,-i*.014,.73,()=>d.plate());
      line('#866c58',.030,[.264,-.115],[.51,-.151]);
      break;
    default: d.cup('#8ba6a5',key!=='cups');
  }
}
function b1Furniture(d,key,p){
  const {box,dot,line,at,shape}=d;
  switch(key){
    case 'sofa':
      dot(0,.012,.94,.073,'#5b554341');
      box(-.88,-.74,1.76,.59,'#98a291',.16);
      box(-.96,-.51,1.93,.30,'#aeb49d',.14);
      for(const x of [-.77,.77])box(x-.045,-.239,.092,.24,'#7b6451',.026);
      A2Parcel(d,.45-.5*p,-.049,.50,.203,0,'#ca9b74');
      break;
    case 'bookcase':
    case 'upright':
    case 'cupboard':
    case 'rack':
    case 'rack-empty':
    case 'loaves': {
      // As the shelf tilts, its lowest corner stays on the tabletop.
      const angle=key==='bookcase'?-.62*(1-p):0;
      at(0,-.68*Math.abs(Math.sin(angle))-.04*Math.cos(angle),1,()=>{
        b1Shelf(d,0,0,1.24,.75,'#a9856c');
        if(key==='rack-empty')return;
        for(let k=0;k<4;k++){
          const x=-.445+k*.292;
          if(key==='rack'||key==='loaves'){
            at(x,-.079,.62,()=>d.roll());
            if(key==='loaves')at(x,-.416,.55,()=>d.roll());
          }else{
            box(x-.052,-.307,.104,.227,['#b37764','#889b8c','#987f8f','#c7a47e'][k],.016);
            box(x+.017,-.615,.137,.228,['#8aa9a8','#b6766a','#d6b183','#7b9b9a'][k],.02);
          }
        }
      },angle);
      break;
    }
    case 'chair':
    case 'chairs':
    case 'seat':
    case 'seats':
      for(let i=0;i<3;i++)at((i-1)*.59,-.012,.75+i*.05,()=>d.chair(['#9b745f','#7e9a8d','#ad8d6b'][i]));
      break;
    case 'hotel':
    case 'dollhouse':
      box(-.59,-.69,1.18,.69,'#d0ae89',.028);
      shape('#a47365',[-.695,-.67],[.009,-1.05],[.689,-.67]);
      for(const x of [-.40,.26])b1Panel(d,x,-.54,.18,.224,'#a8bbb4');
      box(-.09,-.255,.208,.255,'#98745c',.02);
      break;
    case 'lift':
      b1Panel(d,-.53,-1.14,1.06,1.12,'#b0b0a4');
      for(const x of [-.47,.013]){
        const shift=(x<0?-1:1)*.27*p;
        box(x+shift,-1.057,.459,1.027,'#8e9a90',.036);
        line('#ced4ba88',.025,[x+shift+.058,-1.002],[x+shift+.058,-.13]);
      }
      b1Sign(d,p>.56?'2':'1',0,-1.174,.28,.177,'#d1c7a4');
      break;
    case 'trolley':
      for(const x of [-.29,.30])dot(x,-.071,.059,.066,'#575a58');
      box(-.38,-.207,.76,.142,'#779994',.034);
      line('#898975',.033,[.30,-.165],[.43,-.55],[.58,-.55]);
      for(let i=0;i<4;i++)box(-.263,-.246-i*.079,.507,.089,['#d8b7a6','#a6c1ba','#e7d4aa','#9bb0b9'][i],.025);
      break;
    case 'door':
    case 'hatch':
    case 'window':
    case 'curtain':
      b1Panel(d,-.514,-1.034,1.028,.988,'#8babac');
      for(const x of [-.418,.061])
        box(x+(x<0?-p:p)*.21,-1.01,.361,.958,key==='curtain'?'#ad827f':'#a08067',.043);
      if(key==='window')line('#d3bb97',.021,[-.472,-.535],[.489,-.535]);
      break;
    default: d.table(.84,.62);
  }
}
function b1StarChart(d,key,p) {
  const {box,dot,line,label,shape}=d;
  b1Paper(d,'',0,0,1.45,.61,'#e8d6ab');
  const y=-.241,pin=-.58+1.16*p;
  line('#7f9587',.038,[-.62,y],[.63,y]);
  for(let i=0;i<8;i++){
    const x=-.55+i*.156;
    line('#a78a70',.013,[x,y-.062],[x,y+.07]);
  }
  if(['timeline','path','lane','arrow'].includes(key)){
    d.arrow(pin-.14,y,pin+.13,y,'#a16d63');
    dot(-.55,y,.037,.036,'#719e9b');
  }else if(key==='staff'){
    for(let i=0;i<5;i++)line('#8b6d69a3',.013,[-.61,-.423+.059*i],[.61,-.423+.059*i]);
    for(let i=0;i<5;i++){
      const x=-.43+i*.214, q=-.29+(i%3)*.047;dot(x,q,.046,.031,i/5<p?'#a16d64':'#79998d',-.22);
      line('#846359',.017,[x+.034,q],[x+.034,q-.128]);
    }
  }else if(key==='calendar'){
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=-.57+i*.167,z=-.452+j*.174;
      box(x,z,.138,.129,i===Math.floor(p*6) && j===0 ? '#b98270':'#f4e6c5',.013);
    }
  }else{
    for(let i=0;i<3;i++)b1Star(d,-.36+i*.36,-.308,.092,i/3<p?'#b27463':'#86a293');
  }
}
function b1SmallProp(d,key,p,t){
  const {box,dot,shape,line,at,label}=d;
  if(key==='rack' && sceneData.look?.world==='bike')key='cycle-rack';
  if(b1AttachedDetail(d,key,p,t))return;
  switch(key) {
    case 'cake':case 'cake-lit':
      d.plate();
      box(-.56,-.36,1.12,.32,'#c28a67',.069);
      dot(0,-.354,.546,.095,'#f4dfb4');
      for(let i=0;i<10;i++){
        const x=-.38+(i%5)*.188, y=-.349-Math.floor(i/5)*.045;
        if(key==='cake'){
          dot(x,y,.021,.013,'#a78b6f');
        }else{
          box(x-.014,y-.139,.028,.138,i%2?'#acaab0':'#b67872',.011);
          dot(x,y-.165,.016,.032+.009*Math.sin(t*5+i),'#e6bd71');
        }
      }
      return;
    case 'candles':
      box(-.39,-.179,.78,.171,'#bb9380',.033);
      box(-.353,-.143,.704,.129,'#e0c4a4',.015);
      for(let i=0;i<10;i++)
        line(i%2?'#9a898d':'#aa6e65',.025,[-.314+i*.063,-.125],[-.314+i*.063,-.045]);
      if(p<.31)box(-.38,-.193,.746,.052,'#be9a87',.02);
      return;
    case 'clock':case 'timer':case 'stopwatch':case 'dial':
      return d.clock(key==='timer'?6:8,Math.floor(p*58));
    case 'alarms':return at(0,0,.84,()=>b1Alarm(d,6,p));
    case 'rooster':return b1Rooster(d,p);
    case 'photo':case 'photos':case 'portraits':case 'portrait':
      b1Paper(d,'',0,0,.78,.64);
      box(-.325,-.584,.65,.44,'#9fb4a5',.027);
      shape('#728776',[-.312,-.206],[-.12,-.407],[.035,-.271],[.223,-.463],[.313,-.342],[.313,-.143],[-.312,-.143]);
      dot(-.20,-.478,.063,.060,'#e7ca90');
      if(key==='photos')b1Paper(d,'',.412,-.014,.36,.35,'#ddd8a9');
      return;
    case 'camera':return b1Device(d,'camera',t,true);
    case 'phone':case 'callphone':case 'mic':case 'remote':
      return key==='mic'?b1Mic(d,p):b1Device(d,'phone',t,key==='callphone');
    case 'foam':case 'basin':case 'mirror':case 'beard':
      if(key==='mirror'||key==='beard'){
        box(-.31,-.86,.62,.515,'#7a685a',.18);
        box(-.267,-.818,.534,.428,'#a4c4be',.148);
        for(let i=0;i<5;i++)line('#e5dab49b',.011,[-.194+i*.081,-.736],[-.123+i*.081,-.56]);
        if(key==='beard')shape('#7f6e63',[-.156,-.621],[0,-.696],[.153,-.623],[.077,-.498],[-.062,-.495]);
        line('#846854',.063,[0,-.349],[0,-.041]);
      }
      dot(0,-.043,.402,.099,'#749b9b');dot(0,-.056,.352,.066,'#c4d9d0');
      if(key==='foam')for(let i=0;i<7;i++){
        const x=(i-3)*.093,y=-.093-(i%3)*.064-p*.11;
        dot(x,y,.071,.073,'#f3ead5');
      }
      return;
    case 'coat':case 'scarf':case 'towel':case 'towels':case 'blanket':case 'pillow':case 'rug':
      box(-.33,-.141,.66,.128,'#bc8984',.044);
      box(-.278,-.258,.55,.127,'#d6aea0',.047);
      line('#8c766359',.014,[-.256,-.178],[.247,-.178]);
      return;
    case 'glasses':case 'comb':case 'haircut':case 'chalk':case 'whistle':
      for(const x of [-.152,.152])dot(x,-.047,.107,.053,'#7f8da0');
      line('#6b564b',.028,[-.061,-.066],[.060,-.066]);
      if(key!=='glasses')box(-.272,-.15,.549,.061,'#ad796e',.013);
      return;
    case 'helmet':case 'helmets':case 'cap':
      dot(-.102,-.134,.211,.118,'#739c99');
      dot(.206,-.112,.175,.112,'#b27865');
      line('#aa947b',.015,[-.275,-.084],[.337,-.071]);
      return;
    case 'bike':case 'tandem': return d.bike(0,key==='tandem'?'tandem':'cargo','#719b95');
    case 'key':case 'keys':case 'keyring':case 'washer': {
      // A small stand holds the keys, with a hinged ring beside a sealed one.
      const single=key==='key', compare=key==='washer'||key==='keyring';
      const width=single?.50:.97;
      box(-width/2,-.043,width,.049,'#896347',.016);
      box(-.025,-.606,.05,.57,'#936f52',.01);
      box(-width/2,-.622,width,.05,'#936f52',.012);
      for(const x of single?[0]:[-.26,.26]){
        const open=compare && x<0, gap=open?p*.82:0;
        d.c.save();
        d.c.strokeStyle=gap?'#567c78':'#716158';
        d.c.lineWidth=.033;
        d.c.beginPath();
        d.c.arc(x,-.493,.111,Math.PI+gap,3*Math.PI-gap);
        d.c.stroke();
        d.c.restore();
        dot(x,-.604,.024,.024,'#ecc479');
        at(x-.084,-.28,.45,()=>d.key(x>0?'#c49748':'#b67848'),Math.PI/2);
        if(open && key==='washer'){
          const dx=x-.30+.19*p;
          dot(dx,-.493,.065,.065,'#c88943');
          dot(dx,-.493,.029,.029,'#754f38');
        }
      }
      return;
    }
    case 'clip':
      box(-.30,-.25,.6,.25,'#f7e2b7',.012);
      box(-.062,-.278,.124,.104,'#536d70',.016);
      line('#786253',.014,[-.034,-.27],[-.052,-.354],[.052,-.354],[.034,-.27]);
      return;
    case 'punch':
      box(-.36,-.085,.72,.085,'#59685e',.021);
      box(-.30,-.245,.16,.18,'#957158',.015);
      box(-.10,-.114,.55,.033,'#fae6ad',.005);
      at(-.22,-.234,1,()=>box(-.07,-.055,.64,.10,'#ad6154',.03),-.2+.4*Math.sin(p*Math.PI));
      dot(-.22,-.234,.035,.035,'#f0c079');
      return;
    case 'basket':case 'bag':case 'bags':case 'mysterybag':case 'paperbag':case 'movingbox':
      if(key==='basket')return d.basket();
      for(let i=0;i<(key==='bags'?3:1);i++){
        const x=(i-(key==='bags'?1:0))*.326;
        shape('#c09c73',[x-.245,0],[x+.226,0],[x+.198,-.441],[x-.190,-.457]);
        line('#88684f',.026,[x-.136,-.429],[x-.105,-.561],[x+.079,-.591],[x+.136,-.443]);
        line('#e4c294',.021,[x-.14,-.119],[x+.166,-.119]);
      }
      return;
    case 'bank':case 'parcel':case 'dollhouse':
      return A2Parcel(d,0,0,.77,.44,p*.88,'#c69b76');
    case 'cycle-rack':
      box(-.61,-.054,1.22,.054,'#6f6e61',.014);
      for(const x of [-.41,0,.41]){
        line('#547572',.046,[x-.10,-.04],[x-.10,-.42],[x+.10,-.42],[x+.10,-.04]);
      }
      return;
    case 'sofa':case 'bookcase':case 'upright':case 'cupboard':case 'rack':case 'rack-empty':case 'loaves':
    case 'chair':case 'chairs':case 'seat':case 'seats':case 'hotel':case 'lift':case 'trolley':
    case 'door':case 'hatch':case 'window':case 'curtain':
      return b1Furniture(d,key,p);
    case 'piano':return d.piano();
    case 'milk':case 'jugs':case 'kettle':case 'pizza':case 'dough':case 'pancake':case 'pan':case 'tomatoes':case 'olives':
    case 'oven':case 'blender':case 'cup':case 'cups':case 'tea':case 'cutlery':case 'plates':case 'trays':case 'tray':case 'mitt':case 'plate':
      return b1KitchenItem(d,key,p,t);
    case 'bread':case 'rolls':case 'sandwich':case 'loaf':
      d.plate();at(0,-.036,1.16,()=>d.roll());return;
    case 'umbrella':
      shape('#988b9c',[-.37,-.547],[-.24,-.797],[-.01,-.897],[.211,-.798],[.37,-.550]);
      line('#7d6554',.036,[0,-.845],[0,-.048],[.095,-.008],[.16,-.078]);
      dot(0,-.905,.041,.042,'#c9a77f');
      return;
    case 'forecast':case 'rain':
      for(let i=0;i<4;i++)dot((i-1.5)*.132,-.475+(i%2)*.05,.136,.104,'#aebbb6');
      for(let i=0;i<5;i++){
        const x=(i-2)*.087, y=-.28+.032*Math.sin(i+p*3);
        line('#739bab',.022,[x,y],[x-.041,y-.101]);
      }
      b1Paper(d,'',0,0,.69,.13);
      return;
    case 'train':return at(0,0,.58,()=>d.train());
    case 'buses':case 'bus':
      return b1Bus(d,0,0,.73,0);
    case 'boat':
      return A2Boat(d,0,0,.78);
    case 'camera-tripod':case 'scaffold':case 'ladder':
      for(const x of [-.224,.212])line('#88664f',.05,[x,-.833],[x*.89,0]);
      for(let i=0;i<4;i++)line('#ba9569',.039,[-.20,-.166-i*.176],[.192,-.166-i*.176]);
      return;
    case 'flowers':case 'lettuce':case 'paint':
      shape('#87a07c',[-.183,-.238],[.151,-.253],[.083,-.007],[-.052,-.014]);
      for(let i=0;i<5;i++){
        const x=(i-2)*.091,y=-.274-(i%2)*.08;
        line('#748d64',.019,[0,-.125],[x,y]);
        dot(x,y,.065,.055,['#c48d83','#d7b479','#b17778','#889f7f'][i%4]);
      }
      return;
    case 'dog':case 'cats':case 'cat':
      if(key==='dog')return d.dog?.(t);
      dot(0,-.12,.201,.102,'#ae927b');
      dot(.124,-.199,.086,.084,'#b7997a');
      shape('#93785f',[.056,-.233],[.065,-.303],[.111,-.259]);
      shape('#93785f',[.159,-.239],[.193,-.307],[.211,-.228]);
      d.curve('#a08f78',.057,[-.137,-.103],[-.33,-.042],[-.387,-.19],[-.347,-.25]);return;
    case 'bear':case 'lion':case 'tails':case 'portrait-cast':
      dot(0,-.226,.167,.195,key==='lion'?'#b58562':'#a28e75');
      dot(0,-.405,.187,.171,'#b98d6c');dot(0,-.41,.116,.106,'#ddaf83');
      dot(-.068,-.422,.014,.015,'#665344');dot(.066,-.422,.014,.015,'#665344');
      dot(0,-.379,.034,.023,'#806252');
      return;
    case 'ribbon':case 'medal':case 'badges':case 'badge':case 'crown':case 'coin':
      b1Paper(d,'',0,0,.60,.44);
      dot(0,-.241,.132,.126,'#caa569');dot(0,-.241,.098,.096,'#e9c57e');
      b1Star(d,0,-.235,.060,'#ad8455');
      return;
    case 'stars':case 'lights':case 'dawn':case 'sky':
      b1Paper(d,'',0,0,.95,.57);
      for(let i=0;i<4;i++)b1Star(d,(i-1.5)*.178,-.251+(i%2)*.113,.088,i<Math.ceil(p*4)?'#dca660':'#b3a579');
      return;
    case 'dice':
      for(let i=0;i<2;i++)at((i-.5)*.31,0,1,()=>{
        box(-.123,-.247,.246,.245,i?'#d4ba6b':'#b66e62',.038);
        for(const [x,y] of [[-.054,-.198],[0,-.119],[.054,-.073]])dot(x,y,.022,.022,'#f4dec0');
      },Math.sin(p*4+i)*.24*(1-p));
      return;
    case 'plane':
      shape('#e8dcb8',[-.318,-.02],[.372,-.095],[-.073,-.29],[-.058,-.12]);
      line('#9d8a73',.016,[-.058,-.128],[-.310,-.025],[.369,-.095]);
      return;
    case 'drum':
      return d.drum(t);
    case 'roller':case 'brush':case 'repairs':case 'tools':case 'toolbox':
      box(-.40,-.18,.80,.18,'#7d9990',.03);
      for(let i=0;i<3;i++)line('#917057',.040,[-.23+i*.174,-.16],[-.35+i*.194,-.391]);
      return;
    case 'hoops':
      for(let i=0;i<4;i++){
        const x=(i-1.5)*.223;
        dot(x,-.249,.125,.239,['#b08172','#729396','#c3a275','#9c869b'][i]);
        dot(x,-.249,.090,.199,'#d5c6a7');
      }
      return;
    case 'timeline':case 'calendar':case 'map':case 'path':case 'lane':case 'arrow':case 'staff':case 'thread':case 'floorplan':case 'pin':
      return b1StarChart(d,key,p);
    case 'ticket':case 'tickets':case 'passes':case 'invites':case 'diploma':case 'coupon':case 'number':
      return b1Ticket(d,key==='number'?'17':key==='coupon'?'✓':key==='passes'?'2':'');
    case 'dialogue':
      // The two speakers take turns, with their speech contained on a card.
      b1Paper(d,'',0,0,1,.55);
      for(const side of [-1,1]){
        const x=side*.22,y=side>0?-.21:-.365;
        const color=(p<.5)===(side<0)?'#396a68':'#907863';
        box(x-.185,y-.092,.37,.184,color,.062);
        shape(color,[x,y+.065],[x+side*.11,y+.147],[x+side*.10,y+.05]);
        for(const dx of [-.076,0,.076])dot(x+dx,y,.019,.019,'#ffecd1');
      }
      return;
    case 'post':case 'sign':
      box(-.28,-.055,.56,.055,'#87644d',.014);
      box(-.034,-.568,.068,.548,'#a17251',.012);
      for(const side of [-1,1]){
        const y=side<0?-.48:-.26,x=side*.47;
        shape(side<0?'#517e78':'#b2664e',[-x*.67,y-.085],[x*.78,y-.085],[x,y],[x*.78,y+.085],[-x*.67,y+.085]);
        line('#f9e6c5',.02,[-x*.43,y],[x*.64,y],[x*.51,y-.046]);
        line('#f9e6c5',.02,[x*.64,y],[x*.51,y+.046]);
      }
      return;
    case 'warning':case 'board':case 'notice':case 'notices':case 'poster':case 'menu':case 'signposts':case 'banner':case 'arrivals':
      b1Paper(d,'',0,0,.95,.53,key==='menu'?'#a0a891':'#e9d4ac');
      for(let i=0;i<3;i++)line(i===0?'#aa7967':'#9e8e71',.022,[-.33,-.41+i*.095],[.33-i*.095,-.41+i*.095]);
      return;
    default:
      if(['book','ledger','diary','leaflets','guest','seating','schedule','drawings'].includes(key))
        return d.book();
      return b1Paper(d,'',0,0,.69,.42,key==='heart'?'#e7b8ac':'#e9d7b3');
  }
}

function b1StoryProps(d,V,time,data){
  const emptyShop=data.chapter===54 && V.mode!=='practice';
  const shot=emptyShop && V.shot==='bike'?'cycle-rack':V.shot || data.look.motifs[0];
  const p=b1Clamp(V.progress), q=p*p*(3-2*p);
  const {box,dot,line,at,shape}=d;
  if(V.mode==='practice'){
    const y=.17, top=b1Counter(d,0,y,2.39,.79);
    if (V.finale) {
      const hero=V.shot||data.look.motifs[0];
      at(0,top-.049,.91,()=>b1SmallProp(d,hero,q,time));
      b1Paper(d,'✓',.89,top-.041,.38,.295,'#d5d7ab');
    } else {
      const current=data.look.practise[(V.round||1)-1]||data.look.motifs[0];
      const left=V.retry?-.085:0;
      at(left,top-.058,.95,()=>b1SmallProp(d,current,q,time));
    }
    const stripY=top+.061;
    box(-1.26,stripY,2.52,.142,'#6c8175',.036);
    for(let i=0;i<10;i++){
      const x=(i-4.5)*.227, won=Boolean(V.printMask&1<<i), active=i===V.round-1;
      box(x-.086,stripY+.03,.172,.085,won?'#eed2a0':active?'#bcc89b':'#91a299',.024);
      if(won)b1Star(d,x,stripY+.073,.035,'#a87862');
    }
    return;
  }
  if(data.chapter===85 && ['bakerycart','bakery-open','hatch'].includes(shot)){
    const scale=shot==='bakery-open'?1.39:1.31;
    bakeryCart(d,.07,-.061,scale,0,shot==='bakery-open'?q:0,'Sepp');
    return;
  }
  if(data.chapter===65 && ['snails','race','ramps','track','tape','flags'].includes(shot)){
    b1Race(d,q,shot);
    return;
  }
  if(shot==='train' && data.look.world==='station'){
    at(0,0,1.12,()=>d.train('#587c82'));
    return;
  }
  if(['buses','bus'].includes(shot) && ['station','shuttle'].includes(data.look.world)){
    const busCount=data.chapter===75?3:1;
    for(let i=0;i<busCount;i++){
      const travel=busCount===1 ? .9*q : .038*q, scale=busCount===1?.96:.818;
      const x=(busCount===1 ? -.53 : (i-1)*1.138)+travel;
      b1Bus(d,x,-.065+i*.039,scale,travel/(.124*scale),'#b1685d',busCount===3?String(i+1):'');
    }
    return;
  }
  if(shot==='cycle-rack'||(shot==='rack'&&data.look.world==='bike')){
    at(0,.025,1.58,()=>b1SmallProp(d,'cycle-rack',q,time));
    return;
  }
  if(shot==='sofa'){at(.04,-.023,1.13,()=>b1Furniture(d,'sofa',q));return;}
  if(shot==='lift'){at(.10,-.013,1.51,()=>b1Furniture(d,'lift',q));return;}
  if(shot==='bandstand'){b1Shelter(d,.47,.022,2.49,1.04,'#8ea59a');return;}
  if(shot==='scaffold'){for(const x of [-1.17,1.17])at(x,.012,1.01,()=>b1SmallProp(d,'ladder',p,time));return;}
  if(shot==='bike'||shot==='tandem'||shot==='trolley'){
    const travel=.33*q, scale=1.22;
    at(-.24+travel,.021,scale,()=>{
      if(shot==='trolley')b1SmallProp(d,shot,q,time);
      else d.bike(travel/(.255*scale),shot==='tandem'?'tandem':'cargo','#719b95');
    });
    return;
  }
  const top=b1Counter(d,0,.13,2.16,.76,data.look.accent);
  const main=shot==='dawn'?'rooster':shot==='terrace'?'cups':shot==='roller'?'brush':shot==='separated'?'tickets':shot;
  const secondary=data.look.motifs.find(key=>key!==main&&(!emptyShop||key!=='bike'))||'';
  const accentPair=V.act===0||V.act===1;
  if(accentPair){
    at(-.54,top+.01,.82,()=>b1SmallProp(d,main,q,time));
    at(.54,top+.01,.68,()=>b1SmallProp(d,secondary,q,time));
  }else{
    const paired=V.act>4&&main!==secondary&&!['alarms','train','keyring','washer','keys'].includes(main);
    at(paired?-.17:0,top+.013,1.22,()=>b1SmallProp(d,main,q,time));
    if(paired)
      at(.79,top+.008,.47,()=>b1SmallProp(d,secondary,q,time));
  }
}

/* Story cutaways use the same foot anchoring as the larger set. */
function b1AttachedDetail(d,requested,p,t) {
  const {box,dot,shape,line,at,label}=d;
  const key={
    bell:'bells', frame:'screen', balcony:'houses', stamps:'stamp',
    tag:'label', tags:'label', name:'label', endings:'letter',
    receipt:'ledger', receipts:'ledger', list:'ledger', guests:'figures',
    diya:'lamp', sleeping:'guest', table:'seating', tables:'seating', chairs:'seating',
    snippets:'cards', heart:'card', ticketmachine:'booth', desk:'counter',
    clockface:'clocks', numbers:'clocks', paths:'checkboxes',
    thermometer:'heater', tape:'scale', formula:'scale', notebook:'diary', credits:'diary',
    tomato:'olives', print:'stamp', paw:'stamp', printout:'ledger', maps:'houses',
    seatingplan:'seating', diving:'pool', swim:'pool', tapeplayer:'screen',
    sun:'stars', pin:'label', pins:'label', plan:'floorplan', warning:'notice',
    rays:'torch', heels:'shoes', ladles:'ladle', ladle:'ladle', rocket:'plane',
    grandstand:'hall', clues:'cards', signs:'notice', doors:'booth',
    receiptbook:'ledger', stacks:'bookends', tableset:'seating'
  }[requested]||requested;
  switch(key){
  case 'lamp':case 'torch':{
    const beam=p*.48;
    if(key==='torch'){
      shape('#e9d5a98f',[-.19,-.12],[.57,-.39-beam],[.67,-.01],[-.23,-.061]);
      box(-.46,-.153,.38,.145,'#839e93',.053);
      dot(-.084,-.08,.033,.057,'#e6d4a5');
    }else{
      shape('#ead3a686',[-.126,-.345],[-.59,-.029],[.29,-.023],[.12,-.352]);
      box(-.265,-.055,.57,.057,'#7f6c59',.034);
      line('#8c8c78',.036,[.105,-.042],[.284,-.581],[.037,-.642]);
      shape('#c48568',[-.074,-.693],[.170,-.681],[.34,-.409],[-.255,-.414]);
      dot(.049,-.404,.168,.038,'#f0d6a3');
    }
    return true;
  }
  case 'envelope':case 'cards':case 'card':case 'ordercard':case 'letter':case 'label':case 'slips':{
    const wide=key==='label'?.57:.87, high=key==='label'?.25:.47;
    b1Paper(d,'',-.057,0,wide,high,'#f4dfba');
    if(key==='envelope'){
      shape('#d4ad81',[-.475,-.443],[-.05,-.227],[.359,-.424]);
      line('#9c7760',.018,[-.470,-.395],[-.052,-.222],[.356,-.403]);
      dot(-.052,-.228,.045,.052,'#af6d68');
    }else if(key==='ordercard'){
      line('#a28366',.023,[-.051,-.443],[-.047,-.081]);
      for(const x of [-.269,.078])for(let i=0;i<2;i++){
        box(x,-.361+i*.12,.096,.077,'#d9b583',.012);
        line('#846b5d',.012,[x+.121,-.318+i*.12],[x+.211,-.318+i*.12]);
      }
      if(p>.48)label('✓',.13,-.20,.125,'#758c6b');
    }else{
      b1Star(d,.189,-high*.56,.062,'#a98865');
      if(key==='cards'||key==='card')line('#caa27d',.02,[-.05,-.421],[-.05,-.075]);
    }
    return true;
  }
  case 'ledger':case 'diary':case 'pad':case 'leaflets':case 'book':case 'note':{
    at(-.039,0,.88,()=>d.book('#708f84',key!=='book'));
    if(key!=='book')b1Paper(d,'',.188,-.078,.42,.39);
    return true;
  }
  case 'bells':{
    for(let i=0;i<3;i++){
      const x=(i-1)*.32, r=.12-.016*(i%2);
      line('#735847',.02,[x,-.356],[x+.04*p,-.29]);
      shape('#c09762',[x-r,-.091],[x-r*.69,-.151],[x-r*.60,-.316],[x+r*.59,-.318],[x+r*.82,-.13],[x+r,-.091]);
      dot(x,-.093,r,.021,'#a87953');dot(x+.03*p,-.068,.029,.026,'#a77453');
    }
    box(-.59,-.053,1.18,.051,'#826754',.023);
    return true;
  }
  case 'pool':{
    shape('#628b98',[-.577,-.259],[.511,-.268],[.644,-.026],[-.639,-.029]);
    shape('#82aeb5',[-.524,-.235],[.464,-.235],[.573,-.067],[-.564,-.061]);
    for(let i=0;i<5;i++){
      const y=-.23+i*.044;
      line('#c1d3c9',.014,[-.43,y+.006*Math.sin(t+i)],[.44,y]);
    }
    line('#e2cb97',.023,[-.565,-.089],[.553,-.099]);
    return true;
  }
  case 'seating':case 'figures':case 'queue':case 'guest':{
    const count=key==='guest'?1:key==='seating'?4:3;
    for(let i=0;i<count;i++){
      const x=(i-(count-1)/2)*.31, y=-.039+(i%2)*.069;
      dot(x,y+.01,.108,.029,'#6754473f');
      A2StickFigure(d,x,y,i%2?'#78978f':'#ac7b6d');
    }
    return true;
  }
  case 'screen':case 'film':{
    box(-.555,-.624,1.11,.525,'#665d61',.046);
    box(-.493,-.573,.987,.416,'#aaaca1',.022);
    shape('#d8c3a4',[-.444,-.26],[-.163,-.438],[.084,-.318],[.38,-.44],[.443,-.233],[.441,-.161],[-.444,-.161]);
    dot(.318,-.469,.052,.043,'#ead093');
    box(-.058,-.134,.116,.098,'#8b7060',.016);
    box(-.27,-.04,.54,.044,'#8f705c',.022);
    return true;
  }
  case 'heater':case 'clocks':{
    const mercury=.12+p*.14;
    dot(0,.008,.173,.030,'#51443734');
    box(-.104,-.591,.208,.573,'#d8c8ab',.08);
    box(-.046,-.518,.092,.396,'#efddbe',.036);
    box(-.034,-.135-mercury,.067,mercury,'#ae6d61',.021);
    dot(0,-.121,.063,.058,'#b36f63');
    for(let i=0;i<5;i++)line('#8c7964',.014,[.071,-.199-i*.072],[.137,-.199-i*.072]);
    return true;
  }
  case 'scale':case 'checkboxes':{
    b1Paper(d,'',0,0,1.14,.423);
    for(let j=0;j<2;j++){
      const x=(-.5+j)*.49;
      box(x-.135,-.364,.27,.248,'#d5be9b',.019);
      if(key==='checkboxes')label(p>.59&&j?'✓':'·',x,-.235,.145,'#8e7565');
      else for(let i=0;i<5;i++)line('#9b7f66',.013,[x-.094,-.339+i*.047],[x-.009-i*.007,-.339+i*.047]);
    }
    return true;
  }
  case 'shoes':{
    for(let i=0;i<2;i++)at((i-.5)*.29,.015,.62,()=>d.shoe());
    return true;
  }
  case 'sandwiches':case 'crumbs':{
    d.plate();
    for(let i=0;i<2;i++){
      const x=(i-.5)*.33;
      shape('#a77b55',[x-.258,-.166],[x+.267,-.166],[x+.198,-.051],[x-.212,-.052]);
      shape('#8d9371',[x-.241,-.138],[x+.252,-.138],[x+.208,-.103],[x-.229,-.105]);
      shape('#e2bc87',[x-.233,-.171],[x+.232,-.171],[x+.193,-.127],[x-.189,-.13]);
    }
    return true;
  }
  case 'counter':case 'booth':case 'reception':{
    const y=b1Counter(d,0,0,1.32,.42,'#92a098');
    if(key==='booth'){
      b1Panel(d,-.55,y-.5,1.10,.49,'#aec7bd');
      line('#e5d5ae',.024,[0,y-.47],[0,y-.02]);
    }else b1Ticket(d,key==='reception'?'↗':'');
    return true;
  }
  case 'houses':{
    for(let i=0;i<2;i++)at((i-.5)*.53,0,.52,()=>d.house());
    return true;
  }
  case 'stamp':{
    b1Paper(d,'',0,0,.76,.32);
    box(-.138,-.243-.13*(1-p),.274,.161,'#8b6c56',.035);
    dot(0,-.345-.125*(1-p),.086,.074,'#a57860');
    if(p>.56)dot(.24,-.129,.047,.029,'#a57271');
    return true;
  }
  case 'ladle':{
    for(let i=0;i<2;i++){
      const x=(i-.5)*.33;
      line('#8d725a',.041,[x,.004],[x+.16,-.307]);
      dot(x+.187,-.34,.107,.057,'#a7aba2',-.53);
    }
    return true;
  }
  case 'bookends':{
    for(const x of [-.22,.21])shape('#a17c65',[x-.135,0],[x+.114,0],[x+.102,-.339],[x+.025,-.302]);
    box(-.078,-.31,.144,.30,'#c4a279',.016);
    return true;
  }
  case 'bakerycart':case 'bakery-open':
    bakeryCart(d,0,0,.68,0,key==='bakery-open'?1:0);return true;
  case 'track':case 'ramps':case 'flags':case 'snails':case 'race':
    b1Snail(d,0,0,.80,'#9ca37d',p*4);return true;
  default:return false;
  }
}

function b1CallLayout(V) {
  if(!V.remote)return null;
  const width=Math.min(V.W*.43,234,V.H*.62), height=Math.min(149,.68*width);
  return {x:V.W-width-11,y:Math.max(12,Math.min(V.H*.35,V.H-height-88)),w:width,h:height,who:V.remote};
}
function b1CallWindow(d,area,stage,front){
  if(!area)return;
  const {x,y,w,h,who}=area, {box,dot,line,shape,label}=d;
  const head=23, foot=21, px=x+3, py=y+head, pw=w-6, ph=h-head-foot;
  if(!front){
    box(x+2,y+5,w,h,'#263f495e',12);
    box(x,y,w,h,'#2d414d',12);
    box(px,py,pw,ph,stage.ringing?'#92a6ad':'#8fa4b4',4);
    if(stage.ringing){
      dot(x+w*.5,y+h*.52,13,13,'#476678');
      box(x+w*.5-6,y+h*.52-4,11,8,'#eaf0dd',2);
      shape('#eaf0dd',[x+w*.5+3,y+h*.52-2],[x+w*.5+9,y+h*.52-5],[x+w*.5+9,y+h*.52+5],[x+w*.5+3,y+h*.52+2]);
      return;
    }
    box(px+12,py+9,pw*.27,ph*.49,'#c3d1c9',5);
    line('#e5dbb9',2,[px+pw*.211,py+10],[px+pw*.211,py+ph*.51]);
    box(px,py+ph*.67,pw,ph*.33,'#c3b19a',2);
    box(px+pw*.71,py+ph*.59,pw*.22,ph*.39,'#9d8384',4);
    return;
  }
  box(x,y,w,head,'#2d414d',10);
  box(x,y+head-6,w,6,'#2d414d');
  box(x,y+h-foot,w,foot,'#2d414d',10);
  box(x,y+h-foot,w,7,'#2d414d');
  box(x+8,y+8,9,7,'#e6ead6',1.4);
  shape('#e6ead6',[x+17,y+9],[x+22,y+6],[x+22,y+16],[x+17,y+14]);
  const heading=stage.ringing?'Incoming video call':(B1CastNames[who]||who)+' · video call';
  label(heading,x+w*.53,y+11,w<162?10:12,'#f8efd6','750');
  dot(x+w-9,y+11,2.6,2.6,stage.ringing?'#f2c17e':'#8fcea8');
  const cy=y+h-11,cx=x+w*.50;
  dot(cx-18,cy,6,6,'#4d6776');dot(cx,cy,7,7,'#b85f68');dot(cx+18,cy,6,6,'#4d6776');
  box(cx-21,cy-1.8,5.8,3.7,'#e6ead6',.8);
  line('#e6ead6',1.4,[cx+18,cy-3],[cx+18,cy+3]);
  line('#f9eddb',1.5,[cx-3,cy+1],[cx-1,cy-1.6],[cx+1.5,cy-1.6],[cx+3.8,cy+1]);
}
function createB1Series(background,foreground){
  const stage=createVillage(background,foreground), V=stage.V;
  const data=sceneData;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(V,data.setStart);
  stage.showActor=(actor)=>actor.key!==V.remote || !V.ringing;
  stage.actorLayout=(actor)=>{
    const foot=stage.foot(actor.x,actor.d), h=actor.C.m*V.cam.z*foot.k, w=h*.75;
    if(actor.key!==V.remote)return {x:foot.x-w/2,y:foot.y-h*actor.C.g/2048,w,h};
    const r=b1CallLayout(V);
    const viewport={x:r.x+3,y:r.y+23,w:r.w-6,h:r.h-44};
    const height=Math.min(r.w*1.24,r.h*1.64), width=height*.75;
    const x=r.x+(r.w-width)*.56, y=viewport.y-height*.067;
    const parts=[viewport.y-y,x+width-viewport.x-viewport.w,y+height-viewport.y-viewport.h,viewport.x-x];
    const clip='inset('+parts.map(p=>Math.max(0,p).toFixed(1)+'px').join(' ')+')';
    return {x,y,w:width,h:height,clip,body:r};
  };
  stage.draw=(time)=>{
    if(!(V.cam.z>0))return;
    const t=still?0:time;
    const {cam,dpr,W,gy}=V, z=cam.z*dpr, x=(W/2-cam.x*cam.z)*dpr, y=(gy+.02*cam.z)*dpr;
    if(!data.look)return;
    const outside=B1Outdoor.has(data.look.world)||(data.chapter===73&&V.act>=7);
    const set= data.chapter===73&&V.act>=7?{...data.look,world:'park',place:'Charity run'}:data.look;
    for(const [surface,front] of [[background,false],[foreground,true]]){
      const c=surface.getContext('2d');
      c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,surface.width,surface.height);
      c.save();c.setTransform(z,0,0,z,x,y);
      const drawing=a1Art30(c);
      if(front)b1StoryProps(drawing,V,t,data);
      else if(outside)b1OutdoorSet(drawing,V,t,set,V.shot);
      else b1TimberRoom(drawing,V,t,set);
      c.restore();
      if(V.remote){
        c.save();c.setTransform(dpr,0,0,dpr,0,0);
        b1CallWindow(a1Art(c),b1CallLayout(V),V,front);
        c.restore();
      }
    }
  };
  return stage;
}
