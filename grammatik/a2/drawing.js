import { createVillage } from '../dorf/village.js?v=2479475698';
import { a1Art, a1Art30, a1Garland, a1Outdoor, a1Shop } from '../a1/drawing.js?v=3606322212';
import { opaHands } from './opa-hands.js?v=2202669008';

const artWord = (key) => sceneData.artText?.[key] || '';
let sceneData = { setStart: {} };

export function prepareArt(scene) {
  Object.assign(sceneData, scene);
}
export function a2Stage(film, background, foreground) {
  const stage = film.chapter === 31 ? createLaundryStudio(background, foreground) : makeA2Studio(background, foreground);
  const { V, setCam, foot } = stage;
  // The shared village raises actors on its bridge at x=1.55. All A2 floors
  // are flat. Keep the village depth projection, without that rise.
  stage.foot = (x, depth = 0) => ({ ...foot(0, depth), x: V.W / 2 + (x - V.cam.x) * V.cam.z });
  stage.setCam = (x, z, ty = 0) => {
    // Stable headroom and subtitle space, independent of line length.
    const floor = Math.min(V.H * .8, V.H - Math.min(92, V.H * .27), V.H * .48 + 1.35 * z);
    const zoom = Math.min(z, (floor - V.H * .28) / 2.04);
    setCam(x, zoom, ty + (floor - V.H * .8) / zoom);
  };
  return stage;
}

// Chapter 31 uses the series' Rive cast over a two-layer painted laundry set.
function laundryMachine(d, x, y, running, time, color = '#e7e7d9') {
  const { box, dot, line, at, shape } = d;
  at(x, y, 1, () => {
    const shake = running ? Math.sin(time * 29) * .018 : 0;
    box(-.45, -.03, .91, .06, '#61554466', .02);
    box(-.44 + shake, -.93, .88, .90, color, .065);
    box(-.44 + shake, -.94, .88, .046, '#f7f2dc', .024);
    box(-.38 + shake, -.86, .76, .14, '#bdc9bd', .028);
    box(-.331 + shake, -.814, .25, .04, '#e6e9d8', .008);
    dot(.245 + shake, -.791, .042, .042, '#778d8a');
    dot(.135 + shake, -.79, .014, .014, running ? '#65b28a' : '#9ca898');
    dot(shake, -.411, .29, .28, '#789094');
    dot(shake, -.411, .242, .231, '#3e6068');
    dot(shake, -.411, .201, .193, '#547e86');
    at(shake, -.411, 1, () => {
      shape('#aac7c2', [-.168,.036], [-.144,-.04], [-.051,-.063], [.021,.014], [.144,.02], [.112,.153], [-.045,.171]);
      shape('#c28571', [-.083,.053], [.024,-.042], [.077,.046], [.145,.083], [.098,.154], [-.059,.159]);
    }, running ? time * 4 : .12);
    line('#cfe4d277', .019, [-.161 + shake,-.486], [-.098 + shake,-.563], [-.015 + shake,-.577]);
  });
}

function laundryShirt(d, x, y, scale, color, angle = 0) {
  const { at, shape, curve, line } = d;
  at(x, y, scale, () => {
    shape('#463e426c',[-.178,-.259],[-.355,-.175],[-.408,.022],[-.234,.104],[-.178,.035],
      [-.191,.339],[.198,.339],[.177,.030],[.242,.102],[.418,.018],[.361,-.182],[.180,-.263]);
    shape(color,[-.167,-.259],[-.34,-.176],[-.393,.015],[-.235,.088],[-.17,.015],
      [-.177,.324],[.183,.324],[.16,.012],[.238,.087],[.401,.014],[.343,-.176],[.169,-.26]);
    curve('#f5ecdbb5', .024, [-.115,-.258],[-.093,-.112],[.086,-.112],[.111,-.26]);
    line('#fff2dc77',.011,[-.157,.288],[.166,.289]);
    line('#66586047',.016,[.109,-.088],[.102,.191]);
  }, angle);
}

function laundryBasket(d, x, y, hasShirt, color = '#b38058') {
  const { c, shape, line, dot, box } = d;
  dot(x, y+.009, .48,.062,'#473e4350');
  shape(color,[x-.49,y-.36],[x+.49,y-.36],[x+.36,y],[x-.35,y]);
  if (hasShirt) {
    c.save();
    c.beginPath();
    c.rect(x-.51,y-.76,1.02,.43);
    c.clip();
    laundryShirt(d,x-.03,y-.405,.63,'#a8b7bf',-.2);
    c.restore();
  }
  box(x-.52,y-.375,1.04,.079,'#d49d6d',.038);
  for (let i=0;i<12;i++){
    const pos=(i-5.5)*.078;
    line('#825c4590',.014,[x+pos,y-.286],[x+pos*.76,y-.023]);
  }
  for (const dy of [-.249,-.172,-.098]) line('#e6b782b5',.015,[x-.39+dy*.22,y+dy],[x+.4-dy*.17,y+dy]);
}

function laundryPeg(d, x, y, color, angle = 0) {
  const { at, box, dot, line } = d;
  at(x,y,1,()=>{
    box(-.046,-.114,.1,.224,'#57505065',.023);
    box(-.055,-.126,.099,.224,color,.019);
    line('#faf0d6a6',.013,[-.033,-.101],[-.033,.073]);
    dot(.006,-.008,.022,.022,'#5f554a');
  },angle);
}

function laundryBoardGame(d, x, sill, flipped, turn) {
  const { at, box, dot, line, shape } = d;
  // Both views share the bottom edge and contact shadow on the sill.
  at(x,sill,1,()=>{
    dot(0,.005,.42,.035,'#4d403952');
    const tilt = flipped ? Math.cos(turn*Math.PI) : 1;
    const rise = .48 * Math.max(.08,Math.abs(tilt));
    shape('#754c35',[-.425,0],[.425,0],[.351,-rise],[-.351,-rise]);
    shape('#ab7952',[-.398,-.03],[.398,-.03],[.33,-rise+.025],[-.33,-rise+.025]);
    if (tilt < 0) {
      box(-.285,-rise+.052,.57,Math.max(.01,rise-.098),'#eedaba',.019);
      const h=Math.max(0,rise-.14);
      if(h>.12) {
        box(-.241,-rise+.078,.482,h,'#a4b6a1',.013);
        for (const [px,color] of [[-.164,'#778792'],[.144,'#794b58']]) {
          dot(px,-.073-h*.57,.036,.037,'#dfb189');
          box(px-.042,-.073-h*.43,.084,h*.34,color,.018);
        }
        box(-.084,-.075,.168,.043,'#ab7650',.007);
        line('#ead0a1',.008,[-.08,-.057],[.08,-.057]);
      }
      return;
    }
    const v0=-.032,v1=-rise+.027;
    for(let row=0;row<8;row++) for(let col=0;col<8;col++){
      const u=row/8,v=(row+1)/8, w0=.373-u*.049,w1=.373-v*.049;
      const yo=v0+(v1-v0)*u,yp=v0+(v1-v0)*v;
      const l=-1+col/4,r=l+.25;
      shape((row+col)%2?'#a47a59':'#eddaae',[w0*l,yo],[w0*r,yo],[w1*r,yp],[w1*l,yp]);
    }
    if (rise>.24) {
      for (const [px,py,paint] of [[-.22,.45,'#674954'],[-.11,.66,'#f5ecda'],[.12,.31,'#56434b'],[.25,.62,'#eee0c7']]) {
        const y=-rise*py;
        dot(px,y,.038,.016,'#52413865');box(px-.024,y-.055,.048,.052,paint,.01);
        dot(px,y-.055,.023,.022,paint);
      }
    }
  });
}

function laundryTicket(d, x, y, scale, labelText = '18:00', angle = 0) {
  const { at, box, dot, label, line } = d;
  at(x,y,scale,()=>{
    box(-.33,-.17,.67,.27,'#7c635457',.024);
    box(-.35,-.184,.66,.265,'#f7e3b4',.027);
    dot(-.35,-.057,.025,.03,'#b2a18d');
    dot(.31,-.057,.025,.03,'#b2a18d');
    line('#b5806d',.015,[-.206,-.143],[-.206,.044]);
    label(labelText,.043,-.054,.108,'#614d44','800');
  },angle);
}

const LAUNDRY_WINDOW = { x: 1.055, y: -2.02, w: 1.30, h: 1.24 };
const LAUNDRY_ROPE = { left: -1.90, right: .87, y: -.965 };
const LAUNDRY_BASKET = { x: -1.49, y: .098 };

function laundryWindow(d, open, foreground) {
  const { box, line, shape, dot } = d;
  const { x,y,w,h } = LAUNDRY_WINDOW, bottom=y+h;
  if (foreground) {
    box(x-.07,bottom-.015,w+.15,.091,'#9d774e',.018);
    box(x-.07,bottom-.021,w+.15,.032,'#d3ab7a',.012);
    if (!open) {
      line('#d9c7a4',.043,[x+w*.5,y],[x+w*.5,bottom]);
      line('#e9d4a9',.037,[x,y+h*.53],[x+w,y+h*.53]);
    }
    return;
  }
  box(x-.063,y-.069,w+.126,h+.133,'#9c7f61',.053);
  box(x-.017,y-.021,w+.037,h+.033,'#c2a783',.025);
  box(x,y,w,h,open?'#b6cfcb':'#bed5d0',.012);
  shape('#a2b28a',[x,y+.76],[x+.28,y+.47],[x+.54,y+.73],[x+.86,y+.56],[x+w,y+.75],[x+w,bottom],[x,bottom]);
  box(x,bottom-.27,w,.27,'#b8b58f',.01);
  for(let i=0;i<5;i++) dot(x+.13+i*.27,bottom-.27,.11,.07,'#8fa67e');
  if (open) {
    shape('#d2b48a',[x+w,y],[x+w+.16,y+.085],[x+w+.16,bottom-.085],[x+w,bottom]);
    line('#f1d5a8',.014,[x+w+.11,y+.10],[x+w+.11,bottom-.08]);
  }
}

function laundryPhone(d, V, t) {
  const { at,box,dot,line,shape }=d;
  const ring=V.call==='ringing';
  const lit=ring||V.call==='live'||V.call==='glitch';
  at(1.46,-.52,1,()=>{
    shape('#63594b',[-.072,.012],[.128,.012],[.01,-.163]);
    box(-.085,-.35,.173,.352,'#394848',.024);
    box(-.068,-.321,.138,.27,lit?'#5f8580':'#435756',.012);
    box(-.025,-.333,.049,.008,'#9cb2a7',.004);
    dot(.003,-.026,.012,.012,'#859b90');
    if(lit) {
      box(-.035,-.232,.053,.041,'#f8edce',.009);
      shape('#f8edce',[.018,-.218],[.046,-.234],[.046,-.188],[.018,-.202]);
    }
    if (ring) {
      const pulse=.026*Math.sin(t*8)+.03;
      line('#5a8b81',.018,[-.114-pulse,-.268],[-.142-pulse,-.230],[-.116-pulse,-.193]);
      line('#5a8b81',.018,[.121+pulse,-.268],[.149+pulse,-.230],[.123+pulse,-.193]);
    }
  });
}

function laundryCallRect(V) {
  const w=Math.min(252, V.W*.365, Math.max(110, V.H*.48));
  const h=Math.round(w*.63+28);
  return { x:V.W-w-12, y:10, w, h, header:26, dock:24 };
}

function laundryCall(d,V,t,foreground) {
  const { box,dot,shape,line,label,c }=d;
  if(V.boardOn||V.call==='off'||V.call==='ready') return;
  const {x,y,w,h,header,dock}=laundryCallRect(V);
  const incoming=V.call==='ringing', glitch=V.call==='glitch';
  const bottom=y+h, content=y+header;
  if(!foreground) {
    box(x+2,y+4,w,h,'#202b2a55',13);
    box(x,y,w,h,'#253c3e',13);
    box(x+3,content,w-6,h-header-dock,'#92aaa3',5);
    if(!incoming) {
      box(x+w*.08,content+8,w*.34,h*.32,'#79969a',3);
      box(x+w*.10,content+10,w*.30,h*.30,'#c7d7d9',2);
      line('#e8eddd',1.1,[x+w*.246,content+10],[x+w*.246,content+h*.30+10]);
      box(x+w*.77,content+9,w*.125,h*.16,'#dfd8b7',3);
    }
    return;
  }
  box(x,y,w,header,'#253c3e',11);
  box(x,y+header-10,w,10,'#253c3e');
  box(x,bottom-dock,w,dock,'#253c3e',9);
  box(x,bottom-dock,w,10,'#253c3e');
  const tx=x+13;
  box(tx,y+9,11,8,'#c5e7d9',2);
  shape('#c5e7d9',[tx+11,y+11],[tx+16,y+9],[tx+16,y+17],[tx+11,y+15]);
  const font=w<158?10:13;
  label(incoming?'Incoming video call':'Lena · video call',x+w*.55,y+13,font,'#f4f5e9','700');
  dot(x+w-11,y+13,3,3,incoming||glitch?'#f3c57f':'#83d9ae');

  for (const dx of [-21,0,21]) dot(x+w*.5+dx,bottom-12,8,8,dx===0?'#bc5858':'#4c6264');
  const mid=x+w*.5;
  line('#fff3de',2,[mid-4,bottom-10],[mid-2,bottom-13],[mid+2,bottom-13],[mid+4,bottom-10]);
  box(mid-24,bottom-16,6,5,'#e4eee7',1);
  shape('#e4eee7',[mid-18,bottom-15],[mid-16,bottom-16],[mid-16,bottom-11],[mid-18,bottom-12]);
  line('#e4eee7',1.3,[mid+21,bottom-16],[mid+21,bottom-11]);

  if(incoming) {
    const cy=(content+bottom-dock)*.5;
    dot(mid,cy,18,18,'#345e5b');
    box(mid-8,cy-5,11,10,'#e0ebdf',2);
    shape('#e0ebdf',[mid+3,cy-2],[mid+8,cy-5],[mid+8,cy+5],[mid+3,cy+2]);
  }
  if(glitch) {
    box(x+4,bottom-dock-22,w-8,19,'#294244ee',4);
    label('Reconnecting…',mid,bottom-dock-12,font-1,'#f6e9c8','700');
    c.save();
    c.globalAlpha=.17+.065*Math.sin(t*14);
    for (let i=0;i<3;i++) box(x+4,content+7+i*13,w-8,2,'#e5f5eb');
    c.restore();
  }
}

function laundrySet(d, V, t) {
  const { c, box, dot, line, shape, curve, at, tag, clock, table, cup, plate, chair } = d;
  const far = V.W / V.cam.z / 2 + 2;
  const top = -V.gy / V.cam.z - .34, floorBottom = (V.H - V.gy) / V.cam.z + .5;
  const paint = c.createLinearGradient(-2.8,top,2,.2);
  paint.addColorStop(0,'#f4dfb2'); paint.addColorStop(.58,'#d9dfc9'); paint.addColorStop(1,'#afc4b7');
  box(-far,top,far*2,floorBottom-top,paint);
  box(-far,-.95,far*2,.62,'#b4c4b2');
  for (let j=-20;j<21;j++) line('#688d8440',.014,[j*.36,-.939],[j*.36,-.335]);
  line('#e2e5ce',.054,[-far,-.955],[far,-.955]);
  box(-far,-.377,far*2,.071,'#9f8a72');
  box(-far,-.31,far*2,floorBottom+.31,'#b49e80');
  for (let j=-13;j<14;j++) line('#715f4860',.01,[j*.28,-.31],[j*.71,1.42]);
  for (const y of [-.16,.09,.39,.84,1.41]) line('#816f554d',.017,[-far,y],[far,y]);
  shape('#f9dcaa55',[-2.68,-1.19],[-2.04,-1.19],[.04,.51],[-1.17,.74],[-2.26,.16]);
  // Window and shelf sit behind the cast and the actual washing line.
  box(-2.46,-2.18,1.01,.92,'#95826b',.038);
  box(-2.412,-2.13,.914,.82,'#a9c9cb',.026);
  shape('#9fb3a2',[-2.4,-1.55],[-2.22,-1.83],[-1.96,-1.63],[-1.79,-1.74],[-1.51,-1.54],[-1.51,-1.32],[-2.4,-1.32]);
  line('#f1dec0',.033,[-1.954,-2.12],[-1.954,-1.32]);
  line('#f1dec0',.033,[-2.39,-1.742],[-1.52,-1.742]);
  box(-2.518,-1.306,1.13,.062,'#ae8866',.018);
  box(-.77,-1.176,.73,.069,'#a88966',.024);
  for (let k=0;k<3;k++) box(-.72+k*.199,-1.24+(k===1?-.04:0),.18,.068,
    ['#b88c7d','#e6d7b1','#97a8a5'][k],.018);
  laundryMachine(d,-.74,-.153,false,t,'#d1ddd0');
  laundryMachine(d,.214,-.153,['answering','cut-out','question','watch'].includes(V.focus),t);
  if (V.finale) {
    at(1.34,.08,1,()=>table(1.53,.77,true));
    at(1.15,-.7,.7,plate);at(1.55,-.68,.83,()=>cup('#839c96',true));
    at(1.67,.041,.9,()=>chair('#987456'));
    laundryTicket(d,1.28,-.73,.54,'18:00',-.03);
  } else {
    laundryWindow(d,V.windowOpen,false);
    at(1.49,.005,.87,()=>table(.95,.59,false));
  }
}

function laundryImagine(d, y, time) {
  const { box, dot, label, at, c } = d;
  for (const [x, labelText] of [[-.455,'waschen'],[.455,artWord("a63da130853")]]) {
    box(x-.44,y-.37,.88,.71,'#795d5465',.14);
    box(x-.42,y-.39,.84,.68,'#f6e6bc',.135);
    box(x-.385,y-.35,.77,.54,'#e1dfc6',.097);
    const who=x<0?x+.225:x-.23;
    dot(who,y+.018,.079,.11,'#78827c');
    dot(who,y-.096,.056,.066,'#deb48c');
    box(who-.074,y-.151,.149,.033,'#8a6c5d',.014);
    label(labelText,x,y+.232,.106,'#4e5448','750');
    if (x<0) at(x-.103,y+.145,.345,()=>laundryMachine(d,0,0,true,time));
    else {
      d.line('#87715e',.023,[x-.19,y-.177],[x+.302,y-.177]);
      laundryShirt(d,x+.09,y-.057,.268,'#8aaeb5');
    }
  }
  dot(-.963,y+.336,.048,.039,'#f7e8c5');
  dot(-1.063,y+.387,.029,.025,'#f7e8c5');
}

function laundryForeground(d,V,t) {
  const { box,dot,line,curve,shape,tag,at,clock,plate,cup } = d;
  const f = V.focus;
  const animation = Math.max(0,Math.min(1,V.motion ?? 1));
  const ease = animation * animation * (3 - 2 * animation);
  const chess = V.windowOpen && V.mode !== 'practice';
  const grip = V.grip;
  const lifting = V.shirt === 'pickup' && grip && V.gripTime >= .78;
  laundryBasket(d,LAUNDRY_BASKET.x,LAUNDRY_BASKET.y,
    V.shirt === 'basket' || V.shirt === 'pickup' && !lifting);
  if (V.finale && ease>.62) {
    laundryShirt(d,-1.535,LAUNDRY_ROPE.y+.16,.61,'#82a5b5',-.015);
    laundryPeg(d,-1.535,LAUNDRY_ROPE.y,'#dfad77');
  }
  if (f === 'puzzled' || f === 'imagined' || f === 'no') {
    // Detergent stays on the washer; the two choices are visibly thought bubbles.
    box(-.99,-1.328,.159,.235,'#92a9aa',.036);
    box(-.956,-1.371,.089,.055,'#687f85',.016);
    box(-.961,-1.268,.105,.075,'#f4e3bd',.014);
    if (f !== 'puzzled') laundryImagine(d,-1.19,t);
  }
  if (!V.finale) {
    laundryWindow(d,V.windowOpen,true);
    laundryPhone(d,V,t);
  }
  if (chess) {
    const turn = f==='chess-past' ? ease : f==='photos' ? 1 : 0;
    laundryBoardGame(d,LAUNDRY_WINDOW.x+.48,LAUNDRY_WINDOW.y+LAUNDRY_WINDOW.h-.014,
      f==='chess-past'||f==='photos',turn);
    if (f==='photos') {
      // Camera is set on the side table before the photograph is shown.
      box(1.605,-.651,.25,.136,'#62697b',.025);
      dot(1.732,-.583,.044,.047,'#abc4bd');
      dot(1.732,-.583,.027,.028,'#3f6572');
    }
  }
  const practice = V.mode === 'practice';
  const twoPegs = ['topic','modal','plural','separable','time','two-cards','hanger','basement','wash','wet-peg',
    'first','command','w-prompt','w-question','second','stretch','summary','return','question'].includes(f);
  {
    const {left:x1,right:x2,y} = LAUNDRY_ROPE;
    const sag= f==='stretch'? .123*(1-ease)+.027 : .073;
    curve('#765741',.022,[x1,y],[x1+.69,y+sag],[x2-.69,y+sag],[x2,y]);
    const ropeAt=x=>{
      const p=(x-x1)/(x2-x1);
      return y+3*sag*p*(1-p);
    };
    if (V.shirt==='line' && (!V.finale || ease<=.62)) {
      const x=-1.54;
      const pinch=ropeAt(x);
      laundryShirt(d,x,pinch+.205,.76,'#a1b9c4',.006*Math.sin(t*2));
      laundryPeg(d,x-.107,ropeAt(x-.107),'#c7976b',-.08);
      laundryPeg(d,x+.107,ropeAt(x+.107),'#c7976b',.08);
    }
    if (twoPegs && !practice) {
      const firstAtFront=['first','command','question'].includes(f)||f==='summary'&&V.phase>=2;
      const movedBack=['w-question','second'].includes(f);
      const lead = f==='topic' ? -.19-(.45*ease) :
        firstAtFront?-.97+(1-ease)*.31:movedBack?-.68-(1-ease)*.31:-.72;
      const tail = f==='topic' ? -.025+(.68*ease) : x2-.18;
      laundryPeg(d,lead,ropeAt(lead),'#d8a36c',-.09+(1-ease)*.12);
      laundryPeg(d,tail,ropeAt(tail),'#91b1b0',.079);
      if (f==='time') tag(artWord("a46ea2fff7a"), -.941+.35*(1-ease), y+.201, .52, '#f0d3a1');
      if (f==='topic') {
        if (V.phase<2) tag(artWord("a2693eb451b"),(lead+tail)/2,y+.212,1.28,'#f1ddae');
        if (V.phase>=2) {
          tag('muss',lead,y+.205,.49,'#e9d1a2');
          tag(artWord("a63da130853"),tail,y+.208,.73,'#c6d9cf');
        }
      }
      if (f==='modal'||f==='plural') {
        if (V.phase||f==='plural') tag(f==='plural'&&V.phase?artWord("a5e6e2b33d6"):'muss',lead,y+.203,.58,'#e9d1a2');
        if (V.phase>=2||f==='plural') tag(artWord("a63da130853"),x2-.18,y+.203,.737,'#c6d9cf');
      }
      if (['separable','time','wash','wet-peg','command','w-question','first','second','summary','question'].includes(f)) {
        const pair = f==='wash' ? ['habe',V.phase>=2?'gewaschen':'…'] :
          f==='wet-peg' ? ['ist','nass'] :
          f==='command' ? [artWord("a662c7aa89a"),'an'] :
          f==='w-question'||f==='second' ? ['rufe','an'] :
          f==='first'||f==='question'||f==='summary'&&V.phase>=2 ? [artWord("a07399d4cb2"),'abholen'] :
          f==='summary'&&V.phase===0 ? ['muss',artWord("a63da130853")] : [artWord("a929c34a566"),'auf'];
        tag(pair[0],lead,y+.205,.57,'#e9d1a2');
        if (f!=='question'||V.phase) tag(pair[1],tail,y+.205,pair[1].length>5?.73:.43,'#c6d9cf');
      }
      if (f==='two-cards') {
        tag('heute',-.72,y-.11-(1-ease)*.19,.49,'#f0d3a1');
        tag(artWord("a24496c04d9"),-.18,y-.17+(1-ease)*.13,.49,'#f0d3a1');
      }
      if (f==='hanger'||f==='basement') {
        const place=f==='basement' && V.phase;
        line('#6a6959',.025,[-.779,y+.072],[-.993,y+.306],[-.518,y+.307],[-.779,y+.072]);
        tag(place?artWord("a8ee93368b9"):artWord("a3911b0d1e4"),-.756,y+.305,.95,'#e6cda0');
      }
      if (f==='stretch') {
        for (let i=0;i<4;i++) {
          const x=-.48+ease*(i*.251), Y=ropeAt(x)+.046;
          const color=['#a97376','#adc2b4','#bd9a83','#acb8c1'][i];
          box(x-.064,Y,.127,.192,color,.024);box(x-.064,Y+.125,.199,.071,color,.024);
          laundryPeg(d,x,ropeAt(x),'#bf8c66',.08*(i%2));
        }
      }
    }
  }
  if (lifting) {
    const tilt=.09*Math.sin(Math.min(1,V.gripTime/2.05)*Math.PI*2);
    laundryShirt(d,grip.x,grip.y+.139,.54,'#a1b9c4',tilt);
    dot(grip.x,grip.y,.029,.022,'#c69a75',-.29);
  }
  if (f==='flashback'&&!practice) {
    box(-.77,-1.25,1.44,.71,'#e6d6ad',.07);
    at(.04,-.57,.64,()=>laundryMachine(d,0,0,true,t*.72));
    tag(artWord("acaa9da780f"),-.437,-1.026,.64,'#f7e3b6');
  }
  if (f==='wet'||f==='wet-peg') {
    const hand=grip;
    const x=-1.19, bottom=.03;
    shape('#7597a0',[x-.245,bottom-.37],[x+.245,bottom-.37],[x+.189,bottom],[x-.173,bottom]);
    dot(x,bottom-.367,.24,.073,'#b4c7bd');
    dot(x,bottom-.357,.20,.047,'#7aabb3');
    if (V.shirt==='cuff' && grip && V.gripTime>=.78) {
      laundryShirt(d,hand.x+.036,hand.y+.15,.40,'#9aafb8',.23);
      dot(hand.x,hand.y,.027,.021,'#c69a75',-.25);
      const hem=hand.y+.29;
      for(let i=0;i<3;i++) {
        const fall=(t*1.83+i*.37)%1;
        const drop=hem+Math.max(0,bottom-.386-hem)*fall*fall;
        if(drop<bottom-.386) dot(hand.x+.051,drop,.014,.024,'#7bafc4');
      }
    }
  }
  if (['reservation','meal','meal-past','return','breakfast'].includes(f)) {
    // Props rest on the side table. The final reservation is clipped to the rope.
    const x=1.81,y=-.507;
    if(f==='return'){
      laundryTicket(d,.41,LAUNDRY_ROPE.y+.185,.83,'18:00');
      laundryPeg(d,.41,LAUNDRY_ROPE.y+.038,'#d19a6b');
    } else {
      laundryTicket(d,x,y-.018,.54,'18:00',-.055);
      at(x+.095,y,.43,()=>plate());
      if (f==='breakfast') at(x+.16,y,.56,()=>cup('#a5726c',true));
    }
  }
  if (['watch','six','w-question','second','question','w-prompt'].includes(f)) {
    at(1.84,-.525,.54,()=>clock(6,0));
  }
  if(f==='swim'){
    const y=LAUNDRY_ROPE.y;
    shape('#7a9caf',[-.305,y+.04],[.284,y+.04],[.239,y+.35],[.045,y+.37],[-.012,y+.208],[-.057,y+.362],[-.274,y+.36]);
    line('#ead5a1',.028,[-.298,y+.067],[.278,y+.067]);
    for(const x of [-.177,.164]) laundryPeg(d,x,y+.039,'#d19a6b');
    if(ease<.65) {
      tag('zu',.39,y+.20,.27,'#ecd1a0');
      laundryPeg(d,.39,y+.034,'#c29770',-.05);
    }
  }
  if (f==='bonus') {
    const x=1.84,y=-.524;
    if(V.phase===0) {
      box(x-.188,y-.271,.37,.27,'#f2dfb6',.024);
      box(x-.161,y-.244,.315,.179,'#c4d2b4',.018);
      shape('#a36c67',[x-.125,y-.099],[x-.12,y-.168],[x-.032,y-.183],[x+.027,y-.213],[x+.115,y-.204],[x+.143,y-.116]);
      dot(x-.073,y-.107,.026,.026,'#575760');dot(x+.085,y-.107,.025,.025,'#575760');
    } else if (V.phase===1) {
      at(x-.012,y,.54,()=>plate());at(x+.161,y,.56,()=>cup('#a5726c',true));
    } else {
      at(1.96,.01,.72,()=>d.chair('#906b56'));
    }
  }
  if (practice) {
    for(let i=0;i<10;i++){
      const x=-1.12+i*.198, fraction=(x-LAUNDRY_ROPE.left)/(LAUNDRY_ROPE.right-LAUNDRY_ROPE.left);
      const y=LAUNDRY_ROPE.y+3*.073*fraction*(1-fraction);
      const earned=Boolean(V.printMask&(1<<i)), current=i===V.round-1;
      if(earned||current) laundryPeg(d,x,y,earned?'#c9915f':'#e1c49a',current&&V.retry?.12*Math.sin(t*7):0);
      else dot(x,y,.021,.021,'#a98d73');
    }
  }
}

function createLaundryStudio(background, foreground) {
  const stage = createVillage(background, foreground);
  const V = stage.V;
  Object.assign(V, sceneData.setStart);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let holding = false, since = 0;

  function stagePoint(x,y) {
    return [V.W/2+(x-V.cam.x)*V.cam.z,V.gy+(y+.02)*V.cam.z];
  }

  function clipTo(rect, x, y, w, h) {
    const pad=[rect.y-y,x+w-rect.x-rect.w,y+h-rect.y-rect.h,rect.x-x];
    return 'inset('+pad.map(value=>Math.max(0,value).toFixed(1)+'px').join(' ')+')';
  }

  stage.showActor = (actor) => actor.key === 'lena' ?
    !V.boardOn && (V.call === 'live' || V.call === 'glitch') : actor.key !== 'anton' || V.windowOpen;

  stage.actorLayout = (actor) => {
    const foot=stage.foot(actor.x,actor.d);
    const h=actor.C.m*V.cam.z*foot.k, w=h*.75;
    const base={x:foot.x-w/2,y:foot.y-h*actor.C.g/2048,w,h};
    if(actor.key==='lena') {
      const frame=laundryCallRect(V);
      const body={x:frame.x+4,y:frame.y+frame.header,w:frame.w-8,h:frame.h-frame.header-frame.dock};
      const headH=frame.w*1.21, headW=headH*.75;
      const x=frame.x+(frame.w-headW)*.5+frame.w*.058;
      const y=body.y-headH*.095;
      return {x,y,w:headW,h:headH,clip:clipTo(body,x,y,headW,headH),
        body:{x:frame.x,y:frame.y,w:frame.w,h:frame.h}};
    }
    if(actor.key==='anton') {
      const rect=LAUNDRY_WINDOW, [x,y]=stagePoint(rect.x,rect.y);
      const trim={x,y,w:rect.w*V.cam.z,h:rect.h*V.cam.z};
      return {...base,clip:clipTo(trim,base.x,base.y,w,h),body:trim};
    }
    return base;
  };

  function followGrip(now) {
    if(V.holdOpa!==holding) {
      holding=V.holdOpa;
      since=now;
    }
    const opa=window.__szene?.A?.opa;
    V.grip=null;
    V.gripTime=0;
    if(!holding||!opa?.clean) return;
    const frames=opaHands;
    const elapsed=now-since;
    const pickupLength=(frames.pickup.length-1)/30;
    const lifting=elapsed<pickupLength;
    const animation=lifting?frames.pickup:frames.holding;
    const index=lifting?elapsed*30:((elapsed-pickupLength)*30)%(animation.length-1);
    const a=animation[Math.min(animation.length-1,Math.floor(index))];
    const b=animation[Math.min(animation.length-1,Math.ceil(index))];
    const fraction=index%1;
    const [wrX,wrY,fiX,fiY]=a.map((point,i)=>point+(b[i]-point)*fraction);
    const contactX=(wrX+.64*(fiX-wrX))/1536;
    const contactY=(wrY+.64*(fiY-wrY))/2048;
    const box=stage.actorLayout(opa);
    const [zeroX,zeroY]=stagePoint(0,0);
    V.grip={
      x:(box.x+box.w*(opa.left?1-contactX:contactX)-zeroX)/V.cam.z,
      y:(box.y+box.h*contactY-zeroY)/V.cam.z,
    };
    V.gripTime=elapsed;
  }

  stage.draw = (time) => {
    V.t = time;
    const { cam, dpr, W, gy } = V, scale = cam.z * dpr;
    if (!(scale > 0)) return;
    followGrip(time);
    const x = (W/2-cam.x*cam.z)*dpr, y=(gy+.02*cam.z)*dpr;
    for (const [surface, paint] of [[background,laundrySet],[foreground,laundryForeground]]) {
      const context=surface.getContext('2d');
      context.setTransform(1,0,0,1,0,0);
      context.clearRect(0,0,surface.width,surface.height);
      context.save();
      context.setTransform(scale,0,0,scale,x,y);
      const art=a1Art(context);
      paint(art,V,still ? 0 : time);
      if(surface===background) {
        const {left,right,y:top}=LAUNDRY_ROPE;
        for(const x of [left,right]) {
          art.box(x-.077,.063,.154,.051,'#7f6750',.018);
          art.box(x-.033,top-.104,.066,1.177,'#92765a',.025);
          art.box(x-.023,top-.069,.016,1.068,'#cfab7e',.005);
          art.dot(x,top,.035,.034,'#a88661');
        }
      }
      context.restore();
      context.save();
      context.setTransform(dpr,0,0,dpr,0,0);
      laundryCall(a1Art(context),V,time,surface===foreground);
      context.restore();
    }
  };
  return stage;
}

// A2 painted sets and the moving, supported props in them.
function A2Board(d,x,y,w,h,title='') {
  d.box(x-w/2-.035,y-h-.035,w+.07,h+.07,'#865d48',.047);
  d.box(x-w/2,y-h,w,h,'#385e53',.03);
  d.line('#e5d5aa',.018,[x-w*.43,y-.08],[x+w*.43,y-.08]);
  if(title) d.label(title,x,y-h+.139,.112,'#f8e8bf','760');
}

function A2Window(d,x,y,w,h,sky='#afd0d0',night=false) {
  const {box,shape,line,dot}=d;
  box(x-.054,y-h-.052,w+.108,h+.098,'#937057',.038);
  box(x,y-h,w,h,sky,.026);
  if(night) for(let i=0;i<9;i++) dot(x+w*(.09+(i*19%79)/100),y-h+h*(.12+(i*13%58)/100),.013,.015,'#eee3b2');
  shape(night?'#41556a':'#809d98',[x,y-h*.44],[x+w*.25,y-h*.78],[x+w*.53,y-h*.43],
    [x+w*.76,y-h*.69],[x+w,y-h*.39],[x+w,y],[x,y]);
  shape(night?'#526579':'#a1b69b',[x,y-h*.27],[x+w*.33,y-h*.21],[x+w*.54,y-h*.40],
    [x+w*.86,y-h*.25],[x+w,y-h*.35],[x+w,y],[x,y]);
  line('#eee1bd',.025,[x+w*.5,y-h],[x+w*.5,y]);
  box(x-.092,y-.008,w+.184,.077,'#b48c65',.024);
}

function A2Table(d,x,y,w=2.56,h=.69,color='#9d734f') {
  d.dot(x,y+.006,w*.54,.051,'#52494142');
  for(const s of [-1,1]){
    d.box(x+s*w*.405-.052,y-h+.062,.103,h-.062,'#826047',.021);
    d.box(x+s*w*.405-.043,y-h+.071,.021,h-.11,'#b8845b',.009);
  }
  d.box(x-w*.5,y-h,w,.128,color,.038);
  d.box(x-w*.5,y-h,w,.031,'#d7ac79',.012);
}

function A2Phone(d,x,y,scale,mode='call'){
  const {at,box,shape,dot,label,line}=d;
  at(x,y,scale,()=>{
    shape('#555c56',[-.07,0],[.13,0],[.035,-.16]);
    box(-.115,-.4,.225,.407,'#3e4c52',.039);
    box(-.092,-.356,.179,.312,mode==='flat'?'#52635f':'#84aeb0',.024);
    box(-.023,-.383,.046,.01,'#c5c9a8',.005);
    dot(-.001,-.024,.014,.014,'#9aaca2');
    if(mode==='flat'){
      box(-.057,-.246,.111,.065,'#c9c9a2',.01);box(-.045,-.234,.01,.041,'#aa5d53',.003);
      box(.056,-.227,.012,.028,'#c9c9a2',.004);
    }else{
      box(-.047,-.231,.063,.051,'#e8ead0',.009);
      shape('#e8ead0',[.015,-.218],[.059,-.235],[.059,-.177],[.015,-.194]);
    }
  });
}

function A2Parcel(d,x,y,w=.68,h=.47,open=0,color='#bf9267') {
  const {box,line,shape,dot}=d;
  dot(x,y+.008,w*.57,.034,'#554b434c');
  box(x-w/2,y-h,w,h,color,.033);
  box(x-w/2+.015,y-h+.087,w-.03,h-.11,'#d6a97b',.018);
  box(x-.038,y-h,.08,h,'#eac18d',.008);
  if(open) {
    shape('#785a4e',[x-w*.485,y-h],[x+w*.485,y-h],[x+w*.39,y-h-.13],[x-w*.37,y-h-.13]);
    shape('#c79b70',[x-w*.49,y-h],[x+w*.49,y-h],[x+w*.40,y-h-open*.29],[x-w*.42,y-h-open*.31]);
    line('#edca93',.015,[x-w*.45,y-h-open*.29],[x+w*.37,y-h-open*.27]);
  }
  box(x+w*.1,y-h*.55,w*.27,.095,'#f2e1b9',.016);
  line('#ab9774',.012,[x+w*.14,y-h*.51],[x+w*.325,y-h*.51]);
}

function A2Cone(d,x,y,scoops=2,scale=1){
  const {at,box,shape,dot,line}=d;
  at(x,y,scale,()=>{
    box(-.203,-.052,.406,.064,'#ac8a69',.027);
    dot(0,-.054,.12,.037,'#765e4f');
    shape('#c89a61',[-.151,-.363],[.151,-.363],[.028,-.066],[-.028,-.066]);
    for(let i=0;i<4;i++) line('#e9b782',.009,[-.111+i*.057,-.321],[.037+i*.011,-.128-i*.028]);
    for(let i=0;i<scoops;i++){
      const dx=(i%2?.05:-.04)*(i>1?1:.55);
      dot(dx,-.4-i*.105,.131-i*.006,.113,['#d1848d','#e8c389','#9fb38e','#d9a2a2'][i%4]);
      dot(dx-.046,-.423-i*.105,.058,.034,'#fff5d64f');
    }
  });
}

function A2Clock(d,x,y,h,m,scale=.82) { d.at(x,y,scale,()=>d.clock(h,m)); }

function A2Drum(d,x,y,scale,time){
  const {at,dot,box,line}=d;
  at(x,y,scale,()=>{
    dot(0,0,.407,.068,'#59443844');
    box(-.396,-.349,.792,.323,'#a45e55',.047);
    dot(0,-.356,.397,.116,'#d8ad7d');
    dot(0,-.368,.341,.078,'#f2deb1');
    for(let i=0;i<5;i++)line('#e7bf8b',.017,[-.32+i*.158,-.306],[-.28+i*.158,-.054]);
    const contact=-.373;
    line('#956a47',.035,[-.29,contact-.015],[-.042,contact+.018]);
    line('#a4774f',.035,[.253,contact-.024],[.033,contact+.03]);
  });
}

function A2WornCoat(d,anchor,green,time) {
  const {at,shape,line,dot}=d;
  const color=green?'#75936b':'#9b6c56', trim=green?'#586f55':'#775346';
  at(anchor.x,anchor.y,anchor.scale*.74,()=>{
    const wiggle=green?.028*Math.sin(time*3.7):0;
    if (green) {
      shape('#637f60',[-.10,-.131],[-.224,-.020],[-.318,.175+wiggle],[-.246,.219+wiggle],[-.133,.069]);
      shape('#6a8965',[.103,-.133],[.245,-.017],[.316,.186-wiggle],[.241,.218-wiggle],[.131,.070]);
    }
    shape(color,[-.115,-.154],[-.177,-.094],[-.235,.097],[-.144,.132],[-.121,.043],
      [-.153,.22],[.146,.224],[.122,.041],[.156,.125],[.233,.083],[.175,-.099],[.105,-.155]);
    shape(trim,[-.116,-.153],[-.048,-.092],[-.002,.008],[-.117,-.046]);
    shape(trim,[.104,-.154],[.051,-.096],[.011,.014],[.115,-.044]);
    line('#dbbd8c',.012,[.002,-.03],[.002,.203]);
    for(const y of [.015,.078,.142])dot(.022,y,.009,.011,'#cfa16f');
  });
}

function A2StickFigure(d,x,y,color='#a77475') {
  d.dot(x,y-.105,.055,.063,'#ddb38b');
  d.box(x-.063,y-.095,.125,.083,color,.025);
  d.line('#53534b',.014,[x-.025,y-.018],[x-.039,y+.036]);
  d.line('#53534b',.014,[x+.025,y-.018],[x+.04,y+.036]);
}

function A2Sheet(d,x,y,w,h,painter,paper='#f4e3b8'){
  const {box,line,c}=d;
  box(x-w/2+.024,y-h+.028,w,h,'#51463767',.035);
  box(x-w/2,y-h,w,h,paper,.03);
  line('#bca77a',.011,[x-w*.44,y-.048],[x+w*.44,y-.048]);
  c.save();c.beginPath();c.roundRect(x-w/2+.028,y-h+.029,w-.056,h-.072,.025);c.clip();
  painter(x,y-h,w,h);
  c.restore();
}

function A2Rail(d,left,right,y,end=0,color='#8b705b'){
  const {box,line,curve}=d;
  for(const x of [left,right]){
    box(x-.072,end-.008,.144,.047,'#826957',.021);
    box(x-.027,y-.07,.054,end-y+.087,color,.017);
    line('#bb9972',.012,[x-.012,y-.047],[x-.012,end-.018]);
  }
  curve('#725746',.024,[left,y],[left+.69,y+.067],[right-.62,y+.067],[right,y]);
}

function A2Route(d,x,y,w,h,mode,t) {
  const {box,shape,line,dot,curve,at,c}=d;
  box(x-w/2,y,w,h,'#cad2ab',.023);
  curve('#91b6b5',.19,[x-w*.42,y+h*.38],[x-w*.09,y+h*.21],[x+w*.09,y+h*.62],[x+w*.4,y+h*.42]);
  const stops=[[-.33,.68],[-.11,.32],[.15,.47],[.35,.72]];
  for(const [dx,dy] of stops){
    dot(x+w*dx,y+h*dy,.04,.04,'#776d61');
    dot(x+w*dx,y+h*dy,.022,.022,'#f4dfaa');
  }
  c.save();
  c.setLineDash([.046,.035]);
  const p=Math.max(0,Math.min(1,t));
  line('#a55353',.029,[x-w*.33,y+h*.68],[x-w*.105,y+h*.32],[x+w*(-.105+.455*p),y+h*(.32+.34*p)]);
  c.restore();
  if(mode==='track') at(x-w*.33+.65*w*p,y+h*.68-.32*h*p,.34,()=>d.train());
  else if(mode==='boat') A2Boat(d,x-w*.25+w*.50*p,y+h*.46,.34);
  else if(mode==='car') at(x-w*.33+.64*w*p,y+h*.70,.40,()=>d.car('#a77368'));
}

function A2Boat(d,x,y,scale=1){
  d.at(x,y,scale,()=>{
    d.shape('#8d5f4b',[-.53,-.091],[.50,-.102],[.36,.045],[-.37,.045]);
    d.line('#d9bd86',.025,[-.48,-.088],[.46,-.094]);
    d.line('#805f4a',.032,[-.15,-.501],[-.15,-.097]);
    d.shape('#eddaa6',[-.128,-.467],[.24,-.13],[-.119,-.13]);
    d.dot(.015,.043,.39,.026,'#6d969d59');
  });
}

function A2Duck(d,x,y,scale=1,left=false,t=0) {
  d.at(x,y,scale,()=>{
    if(left)d.c.scale(-1,1);
    d.dot(-.024,-.066,.164,.096,'#e5d0a4',-.05);
    d.dot(-.027,-.056,.103,.053,'#b58d6a',.06);
    d.dot(.105,-.158,.077,.072,'#68928a');
    d.shape('#cb924f',[.154,-.151],[.218,-.163],[.206,-.135],[.159,-.135]);
    d.dot(.127,-.171,.013,.014,'#4e4c46');
  });
}

function A2StageBase(d,V,t,data){
  const {box,line,dot,shape,curve,at,label,c}=d;
  const {world,primary,accent}=data.look;
  const top=-V.gy/V.cam.z-.22,bottom=(V.H-V.gy)/V.cam.z+.28,far=V.W/V.cam.z/2+2;
  const coast=['picnic','market','station','garden','bikehire','fair'].includes(world);
  const wood=['attic','hall','charity','repair','sleeper','costume'].includes(world);
  if(coast) {
    a1Outdoor(d,V,t,world==='picnic'?'ferry':world);
  } else {
    const g=c.createLinearGradient(-2,top,2,.02);
    g.addColorStop(0,'#eee2bc');g.addColorStop(.6,primary);g.addColorStop(1,accent);
    box(-far,top,far*2,bottom-top,g);
    box(-far,-1.16,far*2,.81,accent);
    for(let x=-far;x<far;x+=.36)line('#625c4c40',.012,[x,-1.15],[x,-.37]);
    line('#e9d4ad',.045,[-far,-1.171],[far,-1.171]);
    box(-far,-.37,far*2,.067,'#897159');
    box(-far,-.30,far*2,bottom+.30,wood?'#b99c7b':'#c4b59c');
    for(let x=-far;x<far;x+=.37)line('#6d635243',.011,[x,-.297],[x*1.48,bottom]);
    for(const y of [-.14,.13,.43,.91])line('#f1ddb147',.014,[-far,y],[far,y]);
    if(world==='attic'){
      shape('#ac8d79',[-far,top],[far,top],[far,-1.41],[2.08,-1.49],[0,-2.72],[-2.02,-1.49],[-far,-1.36]);
      line('#886754',.16,[-2.65,-1.25],[0,-2.89],[2.65,-1.25]);
    }
    const isNight=world==='sleeper'&&['night','three'].includes(V.shot);
    A2Window(d,world==='sleeper'?-1.34:1.14,-1.18,world==='sleeper'?2.66:1.19,world==='attic'? .74:1.03,isNight?'#273b58':'#b2ccca',isNight);
    if(['wedding','lakecafe'].includes(world)) A2Window(d,-2.34,-1.22,.85,.99,'#9fbec4');
    if(world==='wedding'&&['storm','rain','droplets','message','pockets'].includes(V.shot)){
      for(let i=0;i<21;i++){
        const x=1.19+(i*29%107)/100,y=-2.19+(i*.103+t*.57)%1;
        line('#e9f4e6a5',.013,[x,y],[x-.028,y+.073]);
      }
    }
  }

  if(world==='sleeper'){
    for(const x of V.seats) at(x,-.04,1.22,()=>d.chair('#9d775c'));
  }
  if(world==='kiosk'){
    box(-1.48,-2.15,2.89,.94,'#84674f',.052);
    const shutter=V.shot==='freezer'?1:V.shot==='hatch'?1-V.progress:0;
    box(-1.4,-2.08,2.75,.79,'#799990',.035);
    for(let j=0;j<2;j++){
      const x=j?1.07:-1.07;
      box(x-.24,-1.41,.48,.088,'#ad8064',.02);
      for(let k=0;k<3;k++)A2Cone(d,x+(k-1)*.13,-1.41,k===1?2:1,.34);
    }
    if(shutter>0)box(-1.4,-2.08,2.75,.79*shutter,'#bfa57d',.035);
    A2Board(d,0,-1.64,1.02,.33,artWord("a189a3d2135"));
  }
  if(world==='hall'){
    box(-.61,-2.15,1.23,1.91,'#775a49',.048);
    box(-.56,-2.08,1.12,1.82,['knock','repeat','tools'].includes(V.shot)?'#b48766':'#a78365',.039);
    box(-.398,-1.93,.78,.31,'#eddaac',.038);label(artWord("ac4dc122420"),0,-1.778,.13,'#714f46','750');
    dot(.37,-1.025,.045,.046,'#dfb57e');
  }
  if(world==='costume'){
    box(-.625,-2.45,1.25,2.03,'#755d58',.066);
    box(-.55,-2.38,1.10,1.90,'#b7cdcc',.048);
    shape('#d9e4db72',[-.48,-2.30],[-.27,-2.30],[.49,-.67],[.24,-.67]);
    box(-.73,-.492,1.45,.113,'#9a7865',.03);
  }
  if(world==='dogwash'){
    box(-.81,-1.93,1.62,.89,'#877f64',.038);
    box(-.75,-1.875,1.50,.766,'#b3d0cf',.032);
    line('#e3e9d6',.026,[-.67,-1.21],[.64,-1.21]);
  }
  if(world==='station'){
    box(-far,-.43,far*2,.22,'#7b7766',.016);
    for(let i=-12;i<13;i++)line('#a68b72',.036,[i*.52,-.39],[i*.52,-.22]);
    for(const y of [-.41,-.233])line('#5e6161',.041,[-far,y],[far,y]);
    box(-far,-.20,far*2,bottom+.2,'#c4b299',.018);
    line('#e9c369',.027,[-far,-.178],[far,-.178]);
    for(const x of [-.73,.25,1.19]){
      box(x-.038,-1.79,.076,1.59,'#59625e',.02);
      box(x-.096,-.29,.192,.10,'#434f4c',.018);
    }
    A2Clock(d,1.19,-1.61,9,17,.81);
    A2Board(d,-.24,-1.73,1.24,.414,artWord("af079711187"));
  }
  if(world==='market'||world==='bikehire'){
    a1Shop(d,-.68,-.34,1.47,1.31,'#c08f72',world==='bikehire'?artWord("a8e1bf18c2a"):artWord("a30055f2416"));
    a1Shop(d,1.14,-.35,1.52,1.14,'#b5a27e',world==='bikehire'?artWord("a2f815613a8"):artWord("a0ccc8fa79a"));
    for(const x of [-1.56,1.95])line('#f0dca1',.018,[x-.19,.389],[x+.2,.369]);
  }
  if(world==='garden'){
    for(let k=-5;k<=5;k++) {
      if(Math.abs(k)<2&&['gate','dog','tomorrow'].includes(V.shot))continue;
      const x=k*.39;
      shape('#a77c58',[x-.112,-.19],[x+.112,-.19],[x+.112,-.89],[x,-1.02],[x-.112,-.89]);
    }
    line('#7f6650',.067,[-2.0,-.49],[2.0,-.49]);
  }
  if(world==='fair'){
    a1Garland(d,-2.48,2.48,-1.82,t);
  }
}

function A2SceneProps(d,V,t,data) {
  const {at,box,dot,line,curve,shape,label,tag,card,clock,c,pegs,paperStrip,calendar,photo,frame}=d;
  const f=V.shot, i=V.act, phase=V.progress||0, p=Math.max(0,Math.min(1,phase));
  const q=p*p*(3-2*p), ch=data.chapter;
  const one=(keys)=>keys.split(' ').includes(f);
  const desk=(y=.045,w=2.48,h=.68,color)=>A2Table(d,0,y,w,h,color);
  const sheet=(fn,paper='#f0ddb5',x=0,w=1.85,h=.56,y=-.625)=>A2Sheet(d,x,y,w,h,fn,paper);
  const plaque=(word,x,y,w=.61,color='#eace9d')=>tag(word,x,y,w,color);
  const pieces=(items,y=-.635)=>items.forEach(([kind,x,s=.7])=>at(x,y,s,()=>d[kind]?.()));
  switch(ch){
    case 32: {
      desk(.06,2.48,.88,'#a98158');
      at(-1.1,.049,.9,()=>{box(-.285,-.76,.65,.76,'#cad8ca',.065);box(-.297,-.78,.67,.112,'#819f9f',.035);
        line('#556967',.029,[-.24,-.656],[.263,-.656]);dot(.23,-.731,.027,.028,f==='rescue'?'#71b48b':'#a17668');});
      if(one('freezer hatch pinklake drip')){
        A2Cone(d,-.08,-.82,f==='drip'?1:2,.94);
        for(let j=0;j<2;j++) {
          const drop=(t*.9+j*.46)%1;
          dot(.05,-1.126+drop*drop*.284,.016,.027,'#d58d95');
        }
        dot(.082,-.812,.08*q,.017,'#c98591');
        if(f==='pinklake')sheet((x,y,w,h)=>{box(x-w/2,y,w,h,'#e099a3',.025);A2Boat(d,-.59+1.1*q,y+h*.7,.5);},'#edc9b0',0,1.88,.47,-.81);
      }else if(one('counter cause crowded recap caseletters')){
        for(let j=0;j<3;j++){A2Cone(d,-.72+j*.70,-.82,1+(j===1),.82);
          if(f==='crowded'&&j===0)A2Cone(d,-.54-.065*Math.sin(q*Math.PI),-.82,1,.64);}
      }else if(one('battery phone')){
        A2Phone(d,-.46,-.82,.95,'flat');A2Phone(d,.48,-.82,.93,f==='phone'?'call':'flat');
        if(q>.22)d.arrow(-.29,-1.065,.27,-1.065,'#746353');
      }else if(one('pitch delivery rainqueue rescue')){
        const x=-1+q*2;at(x,.12,1,()=>d.bike(x/.255,'cargo','#7b9c9d'));
        box(x-.33,-.36,.34,.239,'#96b3ad',.033);box(x-.355,-.36,.38,.06,'#d5dfce',.02);
        if(f==='rainqueue') for(const [x,y] of [[-.91,-1.45],[-.35,-1.31],[.32,-1.45]]) {
          curve('#a7656f',.068,[x-.25,y],[x-.18,y-.31],[x+.17,y-.31],[x+.25,y]);
          line('#8d6f56',.026,[x,y-.165],[x,.035]);
        }
        if(f==='rescue')A2Cone(d,.25,-.82,3,1);
      }else{
        pieces([['cup',-.52,.83],['plate',.1,.83],['key',.64,.78]],-.82);
        for(let j=0;j<4;j++)A2Cone(d,-.79+j*.32,-.82,one('cones cone')?2+j%2:1,.62);
      }
      break;
    }
    case 33:{
      desk(.03,2.23,.70);
      for(const x of [-.62,.18,1.38])at(x,.016,.74,()=>d.chair('#9e8b72'));
      if(one('storm rose umbrella sunshine')){
        at(-.34,-.67,1,()=>{d.cup('#a2b3a5');line('#6d7856',.024,[0,-.2],[-.04,-.74]);d.flower(-.04,-.72,.047,'#b36b71');
           line('#6d7856',.023,[.04,-.19],[.16,-.59]);d.flower(.16,-.59,.046,'#ce9a8f');});
        const ux=.68;
        shape('#a87985',[ux-.38,-1.05],[ux-.25,-1.23],[ux,-1.35],[ux+.23,-1.23],[ux+.37,-1.05]);
        line('#795e5c',.028,[ux,-1.36],[ux,-.67]);
        box(ux-.09,-.711,.18,.043,'#835d53',.019);
        line('#dbc9a3',.013,[ux,-1.344],[ux-.207,-1.062]);
        if(f==='sunshine')for(let j=0;j<5;j++){
          const x=-.48+j*.10,y=-1.09-(j%2)*.11;
          line('#6d7856',.013,[-.34,-.86],[x,y]);
          d.flower(x,y,.046,'#d6a67f');
        }
      }else if(one('bus detour arrival message watch')){
        sheet((x,y,w,h)=>A2Route(d,x,y,w,h,'car',q),'#efe0b3',0,1.96,.63,-.67);
        const x=-.66+1.31*q;
        at(x,-.69,.70,()=>{box(-.41,-.32,.82,.27,'#ac6e65',.043);box(-.34,-.286,.58,.102,'#c7d9ce',.024);
          d.wheel(-.23,-.052,.075,x/.052);d.wheel(.24,-.052,.075,x/.052);});
      }else if(one('rings pockets')){
        A2Parcel(d,0,-.67,.61,.34,q,'#8c6e74');
        if(q>.38){d.wheel(-.098,-1.019,.058,0,'#c9a35e');d.wheel(.087,-1.019,.061,0,'#c9a35e');}
      }else if(one('seat seats prefix crowd')){
        for(let j=0;j<4;j++)at(-.72+j*.49,-.67,.52,()=>d.chair(j===3?'#b88573':'#8d9b8b'));
      }else{
        sheet((x,y,w,h)=>{for(let j=0;j<3;j++)at(-.61+j*.61,y+h*.8,.64,()=>d.ticket(''));
          if(f==='droplets')for(let j=0;j<3;j++)dot(-.36+j*.32,y+.11+q*.19,.043,.063,'#87b4bf');
          if(f==='invitation')A2Clock(d,.21,y+h-.07,3,0,.57);},'#e8d5a6',0,1.8,.55,-.68);
      }
      break;
    }
    case 34:{
      desk(.06,2.42,.70);
      const broken=one('broken knock repeat welcome books leg glue');
      for(let j=0;j<3;j++)at(-.66,-.65-j*.12,.75,()=>d.book(['#a77d69','#788d89','#926f75'][j]));
      const cx=.51;
      if(broken){
        d.dot(cx,.063,.27,.057,'#60483c40');
        d.at(cx,.04,1,()=>{line('#896244',.060,[-.18,0],[-.127,-.34],[-.124,-.67]);
          line('#896244',.060,[.19,-.13],[.16,-.348],[.16,-.666]);
          box(-.234,-.66,.467,.105,'#a97d5d',.027);box(-.236,-.372,.475,.091,'#b99067',.022);
          box(-.145,.067,.46,.071,'#a17650',.016);},f==='broken'?.17*q:0);
      }else{
        at(cx,.045,1,()=>d.chair('#9b7651'));
        if(one('stools chairfix tools'))for(const x of [-.42,1.02])at(x,.051,.58,()=>d.chair('#a58359'));
      }
      if(one('calendar tomorrow')){
        at(.36,-.651,1,()=>calendar(0,0,.68,.55,artWord("a8fddce5ad6"),f==='tomorrow'?'2':'1','#a97571'));
      }else if(one('leg glue handover seatplan')){
        line('#916741',.047,[.142,-.65],[.71,-.65]);
        if(f==='seatplan')sheet((x,y)=>{line('#819b95',.047,[-.43,y+.22],[.45,y+.22]);},'#f0dba9',.2,1.29,.38,-.65);
      }else if(one('tools housephoto')){
        at(.51,-.64,.72,()=>d.key());
        if(f==='housephoto')sheet((x,y)=>at(0,y+.31,.66,()=>d.house()),'#e2cda5',0,1.32,.45,-.65);
      }
      if(one('knocker beat repeat')){
        d.at(.35,-1.12,1,()=>{dot(0,0,.075,.081,'#d1a76d');line('#785542',.039,[-.058,.002],[-.046,.102],[.043,.102],[.064,.013]);},Math.sin(t*11)*.22*(1-q));
      }
      break;
    }
    case 35:{
      desk(.052,2.72,.72);
      A2Parcel(d,-.67,-.67,.78,.44,one('mouse photo moon catnap')?q:.16);
      A2Parcel(d,.61,-.67,.72,.43,one('scarf ribbon recipients shortlabels')?q:.08,'#9baba2');
      if(one('boxes cat sheltercat catnap mouse recap')){
        const cx=one('catnap')?-.67:-.69+q*.80;
        d.cat(cx,one('catnap')?-.67:-.676,.70,t,one('catnap sheltercat')?'curl':'sit');
        dot(.25+q*.52,-.714,.078,.043,'#899297');dot(.19+q*.52,-.743,.029,.032,'#a7aba6');
        curve('#6a7370',.014,[.32+q*.52,-.714],[.45+q*.52,-.73],[.47+q*.52,-.65],[.51+q*.52,-.69]);
      }
      if(one('scarf ribbon knot recipients shortlabels labels singlelabel')){
        curve('#ab6769',.082,[-1.23,-.679],[-.36,-.82],[.38,-.67],[1.24,-.71]);
        plaque(f==='shortlabels'?'mir':'Mia',-.31,-.79,.38,'#e6cfaf');
        plaque(f==='shortlabels'?'ihn':'Opa',.38,-.805,.43,'#c3d4c4');
      }
      if(one('photo phonephoto thumbnail phone')) {
        if(one('phone phonephoto'))A2Phone(d,.58,-1.09,.72);
        else sheet((x,y)=>{d.cat(0,y+.23,.53,t,'sit');},'#e6d8b4',.03,1.05-q*.29,.49,-.67);
      }
      if(one('menu storybook moon')){
        at(.03,-.677,.96,()=>d.book('#809883',true));
        if(f==='moon')dot(.02,-.89,.104,.102,'#dbc37f');
      }
      break;
    }
    case 36:{
      A2Rail(d,-1.11,1.16,-1.62,.026,'#8e715e');
      desk(.045,2.48,.53);
      if(V.costumeAnchor && one('jacket bow zip sleeve feet beetle')){
        A2WornCoat(d,V.costumeAnchor,true,t);
      }else if(one('jacket bow zip fit sleeve costume feet beetle recap stitch')){
        curve('#917a60',.024,[-.034,-1.62],[.053,-1.574],[-.051,-1.473],[-.046,-1.428]);
        d.at(-.04,-.73,.98,()=>{
          d.coat('#7d9974');
          const shift=one('jacket bow zip')?Math.sin(t*3.9)*.08:.005;
          shape('#819c75',[-.26,-.588],[-.378,-.516],[-.443,-.185+shift],[-.311,-.185],[-.236,-.40]);
          shape('#738f70',[.228,-.57],[.392,-.502],[.458,-.198-shift],[.34,-.18],[.225,-.40]);
          line('#c3c69d',.016,[.02,-.534],[.017,-.051]);
        });
        if(one('bow'))d.bow(.13,-1.11,'#d9af73',.12);
        if(f==='fit')line('#c78674',.044,[-.88,-.485],[.89,-.48]);
      }
      if(f==='shoes'||f==='feet')for(const x of [-.45,.35])at(x,-.485,.76,()=>d.shoe());
      if(f==='tape')line('#c78674',.044,[-.88,-.485],[.89,-.48]);
      if(one('wings onewing mirror party beetle')){
        // The costume wings hang by their inner eyelets, even with one missing.
        const side=one('onewing')?-1:1;
        for(const x of [-1,1].slice(0,side===-1?1:2)){
          line('#82634d',.015,[x*.26,-1.58],[x*.26,-1.19]);
          d.at(x*.26,-1.22,.75,()=>{
            dot(x*.13,.14,.225,.287,'#bcbc91',x*.38);dot(x*.18,.317,.128,.171,'#a4ac83',x*.38);
            line('#8c936d',.028,[0,-.012],[x*.15,.232]);
          });
        }
        if(f==='party')at(.83,-.487,.74,()=>calendar(0,0,.58,.47,artWord("a8fddce5ad6"),'18'));
      }
      if(one('priceflip tagquestion fourtags postcard cookies shoes')){
        for(let j=0;j<(f==='fourtags'?4:2);j++){
          const x=-.68+j*.43;
          line('#876953',.014,[x,-1.621],[x,-1.469]);
          plaque(f==='priceflip'&&q>.4?'dir':f==='tagquestion'?'?':'',x,-1.373,.357,'#f0d6a7');
        }
        if(f==='postcard')sheet((x,y)=>{at(.18,y+.30,.52,()=>d.house());},'#e9d9ac',0,1.6,.48,-.485);
        if(f==='cookies')for(let j=0;j<6;j++)dot(-.63+j*.22,-.514,.075,.038,'#c68d59');
      }
      break;
    }
    case 37:{
      const moving=one('platform bus')?(-1.65+2.13*q):-.75;
      // Clip the stock train's short track. The station owns the rails.
      c.save();c.beginPath();c.rect(-4,-1.50,8,1.08);c.clip();
      at(moving,-.407,.86,()=>d.train('#577f86',moving/.085));
      c.restore();
      const sx=one('pickup route suitcase bus')?-.32+.54*q:-.28;
      at(sx,.194,.99,()=>d.suitcase('#a26866'));
      if(one('dog biscuit leash hat car')) {
        const x=.36+q*.60;
        at(x,.174,.79,()=>d.dog(t));
        if(f==='leash')curve('#866954',.023,[x,.01],[x+.19,-.15],[1.19,-.14],[1.44,-.19]);
        if(f==='hat')at(x-.16,.16,.53,()=>d.hat('#947e65'));
      }
      if(!one('platform bus suitcase dog biscuit hat')){
        A2Table(d,.46,.201,1.34,.52,'#a08062');
        sheet((x,y,w,h)=>{
          if(one('pickup route routes car recap'))A2Route(d,x,y,w,h,'car',q);
          else for(let j=0;j<4;j++)at(-.12+j*.36,y+h*.75,.52,()=>d.ticket(''));
        },'#e5dcba',.46,1.18,.41,-.319);
      }
      if(one('platform bus')){
        for(let j=0;j<6;j++){
          const age=(t*.65+j/6)%1;
          dot(moving-.71-age*.64,-.99-age*.32,.05+.10*age,.035+.06*age,'rgba(240,242,232,'+(.72*(1-age))+')');
        }
      }
      break;
    }
    case 38:{
      desk(.06,2.48,.58,'#a9a586');
      const air=one('wash hood fringe mirror air curl');
      box(.87,.027-.89,.08,.88,'#5d7677',.025);box(.74,.025,.34,.053,'#697b77',.025);
      line('#698c8f',.073,[.91,-.827],[.88,-1.07],[.54,-1.07]);
      shape('#9eae9e',[.23,-1.06],[.62,-1.06],[.691,-.916],[.16,-.916]);
      const x=one('fringe curl')?.16-.78*q:-.8+.84*q;
      if(air) {
        at(x,-.52,.80,()=>d.dog(t*2));
        for(let j=0;j<5;j++)curve('#f3e6c898',.022,[.48,-.916],[.71-j*.1,-.8],[.16-j*.07,-.65],[.42-j*.19,-.59+j*.024]);
      }else if(one('shirts towels basket')){
        for(let j=0;j<4;j++)box(-.46+j*.03,-.556-j*.075,.69,.07,['#c6a3a3','#b9c9bb','#ecd1a4'][j%3],.027);
        if(f==='basket')at(.46,-.52,.63,()=>d.basket(true,0));
      }else if(one('cards time icons loop recap')){
        if(f==='time')A2Clock(d,0,-.52,4,0);
        else {
          for(const x of [-.56,.57])A2StickFigure(d,x,-.555);
          // The action returns to the same person.
          for(const x of [-.56,.57]){
            curve('#386b68',.026,[x-.08,-.69],[x-.52,-1.15],[x+.52,-1.15],[x+.08,-.69]);
            d.arrow(x+.16,-.80,x+.08,-.685,'#386b68');
          }
        }
        if(f==='icons')at(.01,-.52,.74,()=>d.key());
      }else if(one('tangled van flip')){
        sheet((x,y,w,h)=>A2Route(d,x,y,w,h,f==='van'?'car':'track',q),'#f0dbb4',0,1.71,.52,-.52);
      } else pieces([['chair',.90,.85],['key',-.29,.68]],.04);
      break;
    }
    case 39:{
      const bright=!one('night three')&&(f!=='sleep'||q>.67);
      if(bright){
        const y=-1.77;
        dot(.71,y-Math.max(0,q-.26)*.57,.185,.187,'#f1be78');
      }
      desk(.06,1.82,.61,'#a58970');

      if(one('night three photo flash develop sleep sunrise viewer recap')){
        for(let j=0;j<3;j++) at(-.62+j*.53,-.554,.65,()=>frame(0,0,.62,.69,(x,y,w,h)=>{
          box(-w/2,y-h+.02,w,h,bright?'#8faab0':'#354f62');
          if(bright){dot(.12,y-.144,.094,.094,'#f2c275');line('#e8d8a9',.014,[-w*.37,y+.047],[w*.38,y+.048]);}
        },'#f0dfb9',j*.06-.05));
      }else if(one('route footsteps suitcase station')){
        sheet((x,y,w,h)=>A2Route(d,x,y,w,h,'track',q),'#ecd5ad',0,1.54,.53,-.55);
        if(f==='suitcase')at(.84,-.55,.46,()=>d.suitcase('#9b6c65'));
      }else if(one('album garage van helpers sunday height rocket')){
        at(0,-.55,1.27,()=>d.book('#8d9d8d',true));
        if(one('garage van'))at(.08,-.72,.57,()=>d.car('#b57570'));
        if(one('sunday height rocket'))at(-.22,-.71,.42+q*.21,()=>d.house());
      }else{
        pieces([['plate',.06,.87],['cup',.61,.78],['roll',-.02,1.03]],-.55);
        dot(-.017,-.64,.095,.027,'#c88652');
      }
      break;
    }
  }
}

function A2Shirt(d,x,y,s,color='#9ab2b0'){
  d.at(x,y,s,()=>{
    d.shape(color,[-.16,-.25],[-.34,-.15],[-.41,.048],[-.22,.135],[-.162,.048],[-.17,.34],[.19,.34],[.166,.04],[.237,.119],[.415,.032],[.339,-.151],[.16,-.24]);
    d.curve('#f0ddbf',.020,[-.142,-.239],[-.106,-.089],[.113,-.089],[.157,-.234]);
    d.line('#e8d0a275',.013,[-.158,.308],[.17,.308]);
  });
}

function A2Boot(d,x,y,s,water=false){
  d.at(x,y,s,()=>{
    d.shape('#856655',[-.194,-.493],[.082,-.493],[.126,-.16],[.30,-.114],[.338,-.03],[-.206,-.025]);
    d.shape('#634f43',[-.223,-.067],[.335,-.066],[.352,.009],[-.235,.012]);
    d.line('#c3956f',.015,[-.176,-.452],[.074,-.453]);
    d.line('#b68b68',.025,[-.142,-.425],[-.128,-.102]);
    if(water)d.dot(.204,.043,.02,.031,'#89aeb4');
  });
}

function A2Footprints(d, x0,y0,x1,y1,zigzag,progress){
  const {at,dot,shape,line}=d;
  for(let j=0;j<9;j++){
    const k=j/8;
    if(k>progress)continue;
    const x=x0+(x1-x0)*k,y=y0+(y1-y0)*k+(j%2?.038:-.025);
    at(x,y,.63+k*.21,()=>{
      if(zigzag) {
        d.box(-.091,-.050,.180,.099,'#779aa0a6',.024);
        line('#72949b',.012,[-.085,-.019],[-.052,.016],[-.025,-.024],[.004,.016],[.031,-.021],[.064,.019],[.087,-.008]);
      }else{
        dot(-.003,0,.071,.038,'#81a5aabf',.20);dot(.056,-.034,.028,.013,'#83acb2');dot(.075,-.016,.022,.012,'#83acb2');
      }
    },.22+(j%2?.085:-.085));
  }
}

function A2MiniHamster(d,x,y,t,left=false,s=1){
  d.at(x,y,s,()=>{
    if(left)d.c.scale(-1,1);
    const bob=Math.sin(t*14)*.012;
    d.dot(-.047,-.066+bob,.113,.067,'#bd8c66',-.12);
    d.dot(-.004,-.041+bob,.11,.043,'#e2bf91',-.11);
    d.dot(.075,-.101+bob,.064,.063,'#c7956d');
    d.dot(.058,-.148+bob,.026,.032,'#b9825a');
    d.dot(.062,-.147+bob,.014,.019,'#eab38b');
    d.dot(.101,-.115+bob,.011,.012,'#584d43');
    d.dot(.133,-.09+bob,.015,.011,'#8d6664');
    d.dot(-.04,0,.03,.012,'#c78962');
  });
}

function A2LaterScenes(d,V,t,data) {
  const {at,box,dot,line,curve,shape,label,tag,card,clock,c,pegs,calendar,frame}=d;
  const f=V.shot,p=Math.max(0,Math.min(1,V.progress||0)),q=p*p*(3-2*p),ch=data.chapter;
  const one=keys=>keys.split(' ').includes(f);
  const desk=(y=.045,w=2.45,h=.70,color)=>A2Table(d,0,y,w,h,color);
  const sheet=(fn,paper='#efddb5',x=0,w=1.85,h=.56,y=-.655)=>A2Sheet(d,x,y,w,h,fn,paper);
  const plaque=(word,x,y,w=.61,color='#eace9d')=>tag(word,x,y,w,color);
  const pieces=(items,y=-.655)=>items.forEach(([kind,x,s=.7])=>at(x,y,s,()=>d[kind]?.()));
  switch(ch){
    case 40: {
      desk(.044,2.65,.75,'#9b7a5e');
      // A shelf for the spare dies and a guide for the moving stamp.
      box(-1.11,-.92,.70,.046,'#87654d',.012);
      for(const x of [-1.06,-.50])box(x,-.90,.046,.20,'#87654d');
      for(let j=0;j<4;j++)box(-1.08+j*.164,-1.11,.125,.20,['#b98f72','#bfa181','#899d94','#a37e74'][j],.025);
      sheet((x,y,w,h)=>{for(let j=0;j<4;j++)line('#b29d7d',.011,[x-.51,y+.14+j*.059],[x+.52,y+.14+j*.059]);},
        '#e9d5a4',.05,1.57,.44,-.704);
      const down=one('stamp coffee ticket jam letters fixed reject')?Math.sin(Math.PI*q)*.26:0;
      box(-.436,-1.37,.054,.67,'#66574c',.014);
      box(-.436,-1.382,.50,.064,'#886849',.014);
      box(-.198,-1.341,.036,.28+down,'#5c564f');
      box(-.385,-1.006+down,.413,.084,'#876149',.02);
      box(-.243,-1.228+down,.13,.227,'#a77c5b',.045);
      box(-.29,-1.253+down,.231,.083,'#aa8063',.043);
      if(q>.53&&one('stamp coffee ticket jam letters fixed reject'))plaque(f==='fixed'?artWord("a1687c35072"):'ge',.18,-.814,f==='fixed'?1.16:.34,'#d5ae91');
      if(one('stamp coffee'))pieces([['cup',.86,.94]],-.705);
      if(f==='bicycle')at(.77,-.703,.54,()=>d.bike(0,'plain'));
      if(one('phone telephone receiver'))A2Phone(d,.78,-.706,1.04,'call');
      if(one('clock lock'))A2Clock(d,.75,-.704,10,10,.90);
      if(one('key lock'))pieces([['key',-.69,.82]],-.708);
      if(one('cabinet bolts vowels trays')){
        for(let j=0;j<3;j++)box(.33+j*.27,-.96,.20,.26,'#c6b28a',.023);
        if(one('vowels trays'))for(let j=0;j<3;j++)plaque(q>.5?['u','u','i'][j]:'i',.43+j*.27,-.862,.17);
      }
      if(f==='wheel') at(.66,-.81,.83,()=>d.wheel(0,0,.19,t*.9,'#a17b60'));
      break;
    }
    case 41:{
      const open=one('sticks photo tape surprise')?q:.62;
      A2Parcel(d,-.68,.049,.92,.40,open,'#aa8769');
      if(one('sticks present ending dots cushions surprise drum')){
        A2Drum(d,.42,.07,1.04,t);
        if(one('surprise drums'))for(const [x,y,s] of [[-.02,.05,.63],[.88,.043,.73],[.68,.041,.42]])A2Drum(d,x,y,s,t);
      }else{
        A2Table(d,.51,.061,1.47,.65,'#926d58');
        sheet((x,y,w,h)=>{
          box(x-w*.47,y+.035,w*.94,h*.83,'#c5aa86',.023);
          if(one('wish stage piano'))at(x+.03,y+h*.78,.65,()=>d.piano());
          else {for(let j=0;j<3;j++)A2StickFigure(d,-.02+j*.245,y+h*.65,'#937872');}
        },'#f0ddb5',.51,1.32,.68,-.59);
      }
      if (one('clock eights townwatch pad broom')){
        A2Clock(d,-.84,-.362,one('townwatch')?4:8,0,1.02);
        if(one('eights pad'))at(.91,.062,.7,()=>d.cake(0,1));
        if(f==='broom')line('#9c7856',.043,[1.07,.02],[.71,-1.12]);
      }
      if(f==='surprise')d.bow(.44,-.347,'#996a78');
      break;
    }
    case 42:{
      desk(.055,2.55,.73,'#b19065');
      const ly=-.677;
      at(-.84,ly,.84,()=>d.plate());
      dot(-.81,ly-.072,.104,.064,'#dec36a',-.18);dot(-.88,ly-.071,.033,.041,'#d7b65f');
      if(one('lemon tin shop reverse')) {
        dot(.55,ly-.014,.27,.05,'#6b574555');box(.33,ly-.144,.44,.147,'#8a9d99',.038);
        dot(.552,ly-.143,.223,.056,'#bac9b9');dot(.552,ly-.143,.186,.033,'#7e8a7d');
      }
      sheet((x,y,w,h)=>{
        if(one('calendar list plans flip lunch')){
          for(let j=0;j<3;j++){box(x-w*.46+j*w*.31,y+h*.19,w*.24,h*.56,['#cd9a83','#adc3b1','#d4b582'][j],.024);
            line('#f4e7bb',.013,[x-w*.44+j*w*.31,y+h*.36],[x-w*.25+j*w*.31,y+h*.36]);}
          const day=f==='calendar'?0:f==='flip'?2*q:f==='plans'||f==='lunch'?2:1;
          dot(x+w*(-.34+day*.31),y+h*.61,.046,.046,'#834636');
        }else{
          box(x-w*.48,y+.04,w*.96,h-.118,'#a9c7b8',.020);
          curve('#709caa',.11,[x-w*.41,y+.186],[x-w*.07,y+.081],[x+w*.10,y+.37],[x+w*.43,y+.25]);
          if(one('boats sketch morning'))A2Boat(d,-.32+.60*q,y+h*.64,.37);
          if(one('fish morning')) {
            dot(.39,y+h*.49,.16,.061,'#a97863',-.11);shape('#a97863',[.24,y+h*.51],[.12,y+h*.43],[.12,y+h*.58]);dot(.474,y+h*.454,.011,.011,'#634e49');
          }
          if(one('tangle trail'))curve('#a9635f',.016,[-.53,y+.18],[.04,y-.04],[-.1,y+.53],[.35,y+.29]);
        }
      },'#e5d0a7',.11,1.55,.56,ly);
      if (f==='book')at(.71,ly,.80,()=>d.book('#a68076',true));
      break;
    }
    case 43:{
      desk(.063,3.03,.77,'#ad8e65');
      const y=-.71;
      box(-1.38,y-.036,2.77,.077,'#8ca57f',.039);
      box(-1.05,y-.198,1.04,.17,'#a3ad84',.035);
      for(let j=0;j<7;j++)line('#808b6b',.022,[-1.08+j*.146,y-.253],[-1.08+j*.146,y-.042]);
      line('#a3a379',.032,[-1.092,y-.141],[-.12,y-.141]);
      const h=.59; at(.36,y-.042,1.12,()=>d.house('#ceac77'));
      if(one('roof leaf window home')){
        shape('#d6b392',[-.36,y-.037],[.19,y-h],[.31,y-h+.03],[-.29,y-.034]);
        line('#edcea1',.012,[-.287,y-.049],[.225,y-h+.015]);
      }
      if(one('trees carrot carrier cross laps park pin recap trail')){
        for(const x of [.73,1.14]){box(x-.026,y-.308,.053,.29,'#816b56',.01);dot(x,y-.332,.113,.126,'#88a885');}
      }
      if(one('carrot carrier wheel')){
        at(1.01,y-.025,.68,()=>d.carrot());
        if(one('carrier wheel')){A2Parcel(d,1.1,y-.02,.47,.26,.38,'#a78e75');at(1.12,y-.18,.81,()=>d.wheel(0,0,.12,t*4,'#8a8062'));}
      }
      let hx=-1.31+2.27*q, hy=y-.024;
      if(one('cross gate park pin'))hx=-1.38+1.27*q;
      if(f==='laps')hx=-.65+.36*Math.sin(t*4.7);
      if(one('roof leaf')){hx=-.33+.55*q;hy=y-.04-.55*q;}
      if(f==='leaf'){hx=.22+.42*q;hy=y-.59+.56*q*q;}
      if(f==='lantern'){
        // A small table in the diorama, with a lamp hanging above it.
        hx=-1.26+.65*q;
        A2Table(d,-.64,y-.03,.82,.32,'#976850');
        const top=y-.51-.22*q;
        line('#625750',.029,[-1.1,y-.03],[-1.1,y-.96],[-.64,y-.96],[-.64,top]);
        dot(-.64,top+.095,.047,.06,'#fff2b5');
        shape('#b9724b',[-.77,top+.09],[-.69,top],[-.59,top],[-.51,top+.09]);
      }
      if(one('door doorway'))hx=-.39+.37*q;
      if(f==='trees')hx=.93;
      if(f==='window'){
        hx=.49;hy=y-.37;
        box(.33,hy,.34,.038,'#855f47',.012);
      }
      if(f==='carrier')hx=.35+.67*q;
      if(f==='wheel'){hx=1.13;hy=y-.09;}
      A2MiniHamster(d,hx,hy,t,f==='laps'&&Math.cos(t*4.7)<0,.93);
      if(one('door doorway')){
        box(-.14,y-.323,.26,.301,'#b98c65',.016);box(-.10,y-.278,.19,.234,'#c59d72',.011);
        dot(.039,y-.139,.021,.022,'#e6cf99');
      }
      if(one('map fold island signs')){
        sheet((x,py,w,h)=>A2Route(d,x,py,w,h,f==='island'?'boat':'car',q),'#ebd9a9',.19,2.26,.43,y-.054);
      }
      break;
    }
    case 44:{
      const x1=-.96+.57*q,x2=1.04-.42*q;
      at(x1,.061,.99,()=>d.suitcase('#779a84'));at(x2,.065,.94,()=>d.suitcase('#8b9a7f'));
      if(one('cases umbrella exchange departure return')){
        at(x2,.065-.43*.94,.50,()=>d.hat('#b88c6f'));
        if(f==='umbrella'){
          shape('#a67076',[x1-.32,-.86],[x1-.20,-1.034],[x1,-1.157],[x1+.24,-1.028],[x1+.34,-.86]);
          line('#62514d',.026,[x1,-1.16],[x1,-.35]);
        }
      }
      if(one('shoe exchange dentist threshold'))at(x2,.065-.43*.94,.66,()=>d.shoe());
      if(one('tennis cases exchange'))dot(x1+.22,.026-.16*(1-q),.052,.053,'#cbbb78');
      if(one('tags hamburg shores contraction outlines mountains shore swim pigeon recap room')) {
        desk(.03,1.63,.58);
        sheet((x,y,w,h)=>A2Route(d,x,y,w,h,one('shores shore swim')?'boat':'car',q),'#e9d7aa',0,1.53,.45,-.551);
        if(f==='pigeon'){
          const x=1.55-.86*q,y=-.55-.62*(1-q)-.29*Math.sin(Math.PI*q);
          at(x,y,1,()=>{
            for (const dx of [-.07,.035]) line('#a16648',.016,[dx,-.08],[dx,0],[dx-.04,0]);
            dot(0,-.13,.17,.105,'#8f9da6');
            dot(-.12,-.23,.079,.08,'#647f82');
            dot(-.145,-.25,.013,.013,'#353336');
            shape('#c89762',[-.188,-.23],[-.259,-.206],[-.173,-.194]);
            dot(.063,-.135,.14,.067,'#647180',q===1?-.23:-.5+.74*Math.cos(q*19));
          });
        }
      }
      break;
    }
    case 45: {
      if(f==='bench'){
        box(-1.42,-.392,1.07,.095,'#9a795a',.035);
        for(const x of [-1.33,-.44])line('#785b4c',.061,[x,-.313],[x,.146]);
      }
      const by=f==='call'?.16:.083;
      at(-.15,by,.75,()=>d.basket(one('guests plates sandwiches bench'),one('sandwiches plates')?3:0));
      if(f==='call')A2Phone(d,-.22,by-.343,.58);
      if(one('sandwiches plates bench levels recap')){
        at(.63,.067,.76,()=>d.table(1.3,.60,true));
        for(let j=0;j<3;j++)at(.28+j*.29,-.389,.56,()=>d.plate());
        if(f==='sandwiches')at(.72,-.419,.68,()=>d.roll());
      }
      const duckX=-1.08+2.10*q, duckY=one('ducks bridge')?-.55+q*.53:-.55;
      A2Duck(d,duckX,duckY,.75,false,t);
      A2Boat(d,1.46-.72*q,-.57,.74);
      if(one('bridge market')){
        box(.18,-.344,1.64,.095,'#ba9970',.036);
        for(const x of [.31,1.60])line('#876e56',.042,[x,-.86],[x,-.06]);
        line('#a58262',.048,[.31,-.76],[1.59,-.76]);
      }
      if(one('guests models clinic vienna railway trees')){
        desk(.084,1.81,.62);
        sheet((x,y,w,h)=>A2Route(d,x,y,w,h,f==='railway'?'track':'car',q),'#e6d2aa',0,1.57,.49,-.536);
        if(f==='clinic')at(.55,-.535,.68,()=>calendar(0,0,.32,.35,artWord("a8fddce5ad6"),'6'));
      }
      if(f==='menu'){
        line('#876e56',.05,[1.26,-.21],[1.26,.08]);
        A2Board(d,1.26,-.16,.65,.54,'Café');
      }
      break;
    }
    case 46: {
      const reverse=one('duckmap crossing rewind recap');
      A2Footprints(d,-1.46,.178,.71,.066,false,reverse?1-q:.94);
      A2Footprints(d,1.75,.38,-.62,.22,true,reverse?1-q:1);
      if(one('duckmap shallow crossing')){
        A2Duck(d,-.80+1.59*q,-.317+.445*q,.86,false,t);
        curve('#8ab7c2',.039,[-.95,-.249],[-.61,-.152],[-.07,-.32],[.67,-.169]);
      }
      A2Boot(d,1.09,.218,.86,one('bucket boots'));
      if(one('bucket boots socks mop')){
        box(.96,-.191,.51,.423,'#82a0a0',.065);dot(1.214,-.192,.26,.059,'#b8c9b9');
        dot(1.212,-.189,.22,.041,'#7fa9b0');
        if(f==='mop'){
          line('#957854',.047,[1.05,-.941],[.22,.273]);
          box(.03,.264,.46,.092,'#dddac0',.036);
          for(let j=0;j<9;j++)line('#b9a58e',.012,[.046+j*.044,.286],[.034+j*.044,.347]);
        }
      }else{
        desk(.035,2.29,.70);
        if(one('map forest walkers club appointment badge tower origins cellar')){
          sheet((x,y,w,h)=>A2Route(d,x,y,w,h,'car',1-q),'#e7d7ab',0,1.72,.55,-.664);
          if(f==='tower')at(.55,-.664,.65,()=>d.house());
          if(f==='appointment')at(.62,-.664,.71,()=>calendar(0,0,.49,.39,artWord("a788a66ff5d"),'9'));
        }else if(one('chair sandals')){
          at(.29,.033,.85,()=>d.chair('#9b745a'));
          if(f==='chair') d.cat(.29-.67*q,-.264+.297*q-.25*Math.sin(Math.PI*q),.51,t,q<1?'jump':'sit');
          else for(const x of [-.32,.12])at(x,.049,.62,()=>d.shoe());
        }else pieces([['cup',-.64,.54],['plate',.51,.68]],-.665);
      }
      break;
    }
    case 47: {
      A2Rail(d,-.97,.98,-1.49,.046,'#8b6c5c');
      const rotation=f==='wave'? Math.sin(t*4.5)*.089:0;
      const wearing=V.costumeAnchor&&one('coat money sold');
      if(wearing) A2WornCoat(d,V.costumeAnchor,false,t);
      else {
        // Swing from the rail, not around the lower hem.
        at(-.35,-1.44,.84,()=>at(0,.97,1,()=>d.coat('#936955')),rotation);
        line('#745955',.023,[-.35,-1.50],[-.35,-1.39]);
        line('#bd9e73',.025,[-.57,-1.31],[-.35,-1.402],[-.12,-1.31]);
      }
      if(one('shirt shirtend hanger')){
        A2Shirt(d,.39,-1.168,.85,'#a1b2ba');
        line('#765e51',.021,[.39,-1.49],[.39,-1.38]);
      }
      const tagX=f==='tagmove'?-.58+q*.49:-.46;
      line('#9e7958',.018,[tagX,-1.463],[tagX,-1.365]);
      plaque(one('tagr')?'der':f==='tagden'?'den':f==='sold'?artWord("a1ff4d6c44b"):'',tagX,-1.294,f==='sold'?.94:.45);
      if(one('socks laundry initial scarves receipt toys car money')){
        desk(.042,2.32,.64);
        if(one('socks laundry initial')) {
          for(let j=0;j<5;j++){
            const x=-.68+j*.24+(.25*q*(j%2));
            box(x,-.81,.129,.21,['#9d717d','#aa9069','#819d9b'][j%3],.025);
            box(x,-.665,.193,.07,['#9d717d','#aa9069','#819d9b'][j%3],.023);
            for(let s=0;s<3;s++)line('#e8d8b2',.014,[x+.01,-.623+.03*s],[x+.115,-.623+.03*s]);
          }
        }else if(one('toys car')){
          at(-.78+q*1.27,-.61,.84,()=>d.car('#82a48f'));
          if(f==='toys')at(.66,-.598,.47,()=>d.house());
        }else{
          sheet((x,y,w,h)=>{for(let j=0;j<4;j++)line('#ae9778',.011,[-.48,y+.15+j*.06],[.48,y+.15+j*.06]);},
            '#f2dcb1',0,1.4,.43,-.599);
        }
      }
      break;
    }
    case 48:{
      A2Parcel(d,-.43,.082,.84,.46,one('lid animals cat basket horse tomorrow')?q:.11,'#bd9b79');
      if(one('lid basket animals ink tomorrow guestlist pawprint')){
        const rise=one('lid basket')?q:1;
        c.save();c.beginPath();c.rect(-.88,-1.5,.90,1.12);c.clip();
        d.cat(-.433,-.03-.29*rise,.64,t,'sit','#454149');
        c.restore();
      }
      if(one('dog spot gate puppies smallanimals group')){
        at(.09+q*.95,.143,.71,()=>d.dog(t));
        if(one('puppies group'))at(-.11,.165,.55,()=>d.dog(t*.91));
      }
      if(one('horse group animals')){
        at(-.33,-.361,.7,()=>{
          dot(0,-.012,.15,.06,'#ad8c65');shape('#ad8c65',[.11,-.031],[.173,-.206],[.264,-.201],[.267,-.133],[.192,-.083]);
          for(const x of [-.068,.065])line('#8d6a55',.049,[x,-.024],[x-.005,.066]);
        });
      }
      A2Table(d,.65,.097,1.36,.64);
      if(one('dates calendar tomorrow ladder')){
        at(.64,-.545,.96,()=>calendar(0,0,.66,.52,f==='tomorrow'?artWord("a8fddce5ad6"):artWord("a7c9fe2300d"),f==='tomorrow'?'1':f==='ladder'?(q>.48?'20':'19'):'30','#a47e78'));
      }else{
        sheet((x,y,w,h)=>{
          for(let j=0;j<5;j++){line('#b8a483',.011,[x-.40,y+.11+j*.067],[x+.44,y+.11+j*.067]);
            if(j<Math.ceil(q*4)&&one('stamp ink pawprint guestlist recap'))d.paw(x-.27+j*.13,y+.13+j*.067,.37,'#8c747d');}
        },'#e9d9ad',.66,1.19,.55,-.544);
      }
      break;
    }
    case 49:{
      const tandem=one('tandem finish');
      const y=.086;
      line('#e3cc8c',.035,[-1.50,y+.045],[1.75,y+.045]);
      for(let i=0;i<5;i++)box(1.00+i*.068,y+.047,.067,.045,i%2?'#dec79b':'#7b7462',.005);
      for(let j=0;j<(tandem?1:2);j++){
        const color=j?'#729eaa':'#ad746a';
        const race=f==='race',scale=tandem?1.12:race?.68:.81;
        const lane=race?y-.47+j*.62:y+j*.10;
        const x=race?-1.13+1.69*q:tandem?-.78+1.27*q:j?.81:-.81;
        if(race)line('#f9eebd',.034,[1.19,lane-.15],[1.19,lane+.15]);
        at(x,lane,scale,()=>d.bike(x/(.255*scale),tandem?'tandem':'plain',color));
        if(one('rack baskets bottles')){
          const w=f==='baskets'&&!j?.44:.31;
          box(x+.47-w/2,lane-.62,w,.235,'#c4a779',.022);
          if(f==='bottles') for(let k=0;k<(j&&q>.45?3:2);k++)box(x+.35+k*.09,lane-.765,.075,.199,'#8eaab0',.017);
        }
      }
      if(one('watches tie score scale bells prices calendar recap hill ramp')){
        desk(.033,1.82,.66);
        if(one('hill ramp'))sheet((x,y,w,h)=>A2Route(d,x,y,w,h,'car',q),'#e9d7ab',0,1.54,.56,-.625);
        else {
          if(one('watches tie score recap')){
            for(const x of [-.4,.4]){
              box(x-.32,-.99,.64,.36,x<0?'#ad6554':'#4f8794',.049);
              box(x-.268,-.936,.536,.25,'#e6eee0',.024);
              label('00:12',x,-.81,.16,'#364845','760');
            }
          }
          if(f==='calendar')calendar(0,-.625,.81,.54,'Sa','✓','#698c81');
          if(f==='scale'){
            box(-.05,-.99,.10,.37,'#947453');
            const tilt=.11*q;
            line('#746145',.04,[-.64,-.95+tilt],[.64,-.95-tilt]);
            for(const side of [-1,1])at(side*.56,-.97-side*tilt,.30,()=>d.bike(0,'plain',side<0?'#ad6554':'#4f8794'));
          }
          if(f==='prices'){
            plaque('12 €',-.42,-.687,.47,'#d9a498');
            plaque('8 €',.46,-.687,.47,'#aad0c8');
          }
          if(f==='bells'){
            box(-.54,-.645,.085,.09+.206*q,'#cd948a',.024);
            box(.43,-.645,.085,.09+.29*q,'#84aeb0',.024);
          }
        }
      }
      break;
    }
    case 50:{
      desk(.06,2.81,.72,'#a8805f');
      const y=-1.52;
      A2Rail(d,-1.17,1.21,y,.07,'#9a785c');
      const scale=.72;
      a1Shop(d,-.78,-.659,.81,.61,'#c29773',artWord("a719ef67b8b"));
      a1Shop(d,.09,-.659,.72,.48,'#b3897d','Café');
      a1Shop(d,.93,-.659,.63,.59,'#a0a78c',artWord("a00d5d22d95"));
      if(one('sheet drawing awning recap')){
        const x=-.20+(f==='sheet'?.65*q:0);
        shape('#e9dec0',[x-.73,y+.029],[x+.71,y+.03],[x+.79,y+.64],[x-.73,y+.61]);
        for(const dx of [-.55,.53])pegs(x+dx,y+.036,'#d2a477',.02);
        if(f!=='awning') at(x,y+.512,.81,()=>d.house());
      }
      if(one('pegs mouse bag book order letter delivery')){
        for(const [j,x] of [[0,-.54],[1,.47]]){
          pegs(x,y+.036,j?'#a4b8ad':'#d4a57c');
          box(x-.263,y+.099,.526,.228,'#eed6a1',.030);
          if(one('pegs mouse'))label(j?artWord("a36aa888d9c"):artWord("a08628824ec"),x,y+.208,.066,'#4e5e53','760');
          else if(one('order letter'))at(x,y+.277,.40,()=>d.envelope(0,0,.53,.32));
          else if(f==='bag'){
            box(x-.09,y+.176,.18,.127,'#9f6251',.018);
            curve('#784d41',.014,[x-.06,y+.18],[x-.06,y+.11],[x+.06,y+.11],[x+.06,y+.18]);
          }
          else if(f==='book')at(x,y+.251,.53,()=>d.book('#8b9e90',true));
        }
      }
      if(one('clock bakers cook aprons')){
        A2Clock(d,.01,-1.081,7,30,.46);
        A2StickFigure(d,-.79,-.71,'#b0aa93');
        if(one('cook aprons'))A2StickFigure(d,.14,-.71,'#c49991');
      }
      if(one('sheet rolling delivery loaf crumbs mouse')){
        for(let j=0;j<3;j++)at(-.60+j*.31,-.65,.62,()=>d.roll());
        A2MiniHamster(d,.12+.77*q,-.650,t,false,.62);
        if(f==='crumbs')for(let j=0;j<5;j++)dot(.25+j*.132,-.648,.018,.013,'#cb9666');
      }
      break;
    }
  }
}

const A2BeatAnimations = {
  scoops:'cone', tickets:'ticket', chair:'chair', parcels:'parcel', wings:'wing',
  photos:'photo', arrows:'arrow', stamps:'stamp', drums:'drum', pages:'page',
  routes:'route', stops:'tag', places:'place', prints:'print', tags:'tag',
  paws:'paw', checks:'watch', signs:'sign'
};
const A2CallerNames={opa:'Opa Sepp',lena:'Lena',finn:'Finn',bride:'Bride',groom:'Groom'};

function a2CallRects(V){
  const names=(V.calls||'').split(',').filter(Boolean);
  const gap=8, n=names.length, h=Math.min(V.W<530?99:131,Math.max(82,V.H*.29));
  if(!n)return [];
  const w=Math.min(n===1?232:153,(V.W-(n+1)*gap)/n,n===1?V.W*.49:Infinity);
  // Centre a single call over the table, away from either speaker.
  const x=(V.W-n*w-(n-1)*gap)/2;
  return names.map((who,i)=>({who,x:x+i*(w+gap),y:8,w,h}));
}

function a2CallPortrait(d,V,rect,foreground){
  const {box,dot,line,shape,label,at}=d;
  const {x,y,w,h,who}=rect, head=22, foot=19;
  if(!foreground){
    box(x+2,y+4,w,h,'#20313855',11);
    box(x,y,w,h,'#294348',11);
    if(V.callStatus==='ringing'){
      box(x+3,y+head,w-6,h-head-foot,'#91a9a7',4);
      dot(x+w*.5,y+h*.5,13,13,'#496e70');
      box(x+w*.5-6,y+h*.5-4,9,8,'#e6f3dc',1.5);
      shape('#e6f3dc',[x+w*.5+2,y+h*.5-2],[x+w*.5+7,y+h*.5-5],[x+w*.5+7,y+h*.5+5],[x+w*.5+2,y+h*.5+2]);
      return;
    }
    const backdrop=who==='bride'||who==='groom'?'#b4c5bf':'#99bbc4';
    box(x+3,y+head,w-6,h-head-foot,backdrop,4);
    if(who==='bride'||who==='groom') {
      box(x+11,y+head+7,w*.59,h*.29,'#809c9f',4);
      line('#ebdac0',1.6,[x+w*.38,y+head+8],[x+w*.38,y+head+h*.29]);
      box(x+w*.23,y+h-foot-25,w*.56,25,'#a97672',4);
      // Fit the caller to the live video area, including its small portrait layout.
      const bride=who==='bride';
      at(x+w*.55,y+h-foot,(h-head-foot)/90,()=>{
        if(bride)shape('#fdfaf2ce',[-18,-70],[18,-70],[33,-4],[-37,-4]);
        box(-26,-33,52,33,bride?'#faf3dc':'#49535b',10);
        shape('#fff9ee',[-13,-33],[13,-33],[0,-15]);
        if(!bride)shape('#963f45',[-9,-26],[9,-33],[9,-26],[-9,-33]);
        at(0,-51,1,()=>{
          dot(0,-2,21,24,bride?'#735244':'#543e34');
          dot(0,1,18,20,'#e3b394');
          dot(-5,-15,16,6,'#69473a',-.23);
          for(const ex of [-7,7])dot(ex,0,2,(V.t%3.4<.12?.5:2.5),'#463533');
          d.curve('#904f42',1.7,[-5,9],[-3,13],[3,13],[5,9]);
          if(bride)for(let i=-2;i<=2;i++)dot(i*7,-21+i*i,4,4,i%2?'#ebafa0':'#fff3d8');
        },.035*Math.sin(3*V.t));
      });
      if(who==='groom'&&V.shot==='rings'){
        box(x+w*.72,y+h-foot-18,13,9,'#9d706e',2);
        dot(x+w*.74,y+h-foot-15,2,2,'#edc15b');
      }
    }else{
      shape('#80a49e',[x+4,y+h*.59],[x+w*.25,y+h*.41],[x+w*.52,y+h*.56],[x+w-4,y+h*.39],[x+w-4,y+h-foot],[x+4,y+h-foot]);
      box(x+4,y+h*.67,w-8,h*.11,'#83a9b2',3);
      line('#d8e6d9',1,[x+10,y+h*.71],[x+w*.33,y+h*.71]);
      if(who==='lena')line('#aa8b66',2.5,[x+w*.9,y+head+10],[x+w*.71,y+h-foot-3]);
    }
    return;
  }
  box(x,y,w,head,'#294348',10);
  box(x,y+head-8,w,8,'#294348');
  box(x,y+h-foot,w,foot,'#294348',9);
  box(x,y+h-foot,w,7,'#294348');
  box(x+7,y+7,8,6,'#e2edd8',1.6);
  shape('#e2edd8',[x+15,y+8],[x+19,y+6],[x+19,y+13],[x+15,y+11]);
  const title=V.callStatus==='ringing'?(w<123?'Incoming call':'Incoming video call'):
      rect.w<128?A2CallerNames[who]:A2CallerNames[who]+' · video call';
  label(title,x+w*.55,y+10.7,w<126?10:11.5,'#f7f1d9','750');
  dot(x+w-8,y+10.7,2.4,2.4,V.callStatus==='ringing'?'#e7bf83':'#94d8a7');
  const cx=x+w*.5,cy=y+h-9.5;
  if(who==='lena'&&V.callStatus!=='ringing'){
    const water=y+h-foot-1;
    shape('#ab7a62',[x+w*.24,water-9],[x+w*.93,water-10],[x+w*.82,water],[x+w*.34,water]);
  }
  dot(cx-16,cy,5.7,5.7,'#577273');dot(cx,cy,6.3,6.3,'#b45758');dot(cx+16,cy,5.7,5.7,'#577273');
  line('#f7e8d4',1.45,[cx-3,cy+1],[cx-1,cy-1.2],[cx+1,cy-1.2],[cx+3,cy+1]);
  line('#dce8dc',1.15,[cx+16,cy-2.4],[cx+16,cy+2.3]);
  box(cx-18.75,cy-1.6,5.5,3.5,'#dce8dc',.9);
  if(V.callStatus==='glitch'){
    box(x+5,y+h-foot-16,w-10,13,'#27444ae9',2);
    label('Reconnecting…',cx,y+h-foot-9.5,8.5,'#f4e5be','710');
  }
}

function a2Progress(d,V,data) {
  const keys=A2BeatAnimations[data.look.reward];
  const practice=V.mode==='practice';
  if(!practice)return;
  const y=V.finale?.25:.415, labelWidth=2.85;
  // The reward strip is a real stage object, mounted on a short wooden stand.
  d.box(-1.34,y+.07,.062,.214,'#86694f',.018);
  d.box(1.28,y+.07,.062,.214,'#86694f',.018);
  d.box(-labelWidth/2,y-.08,labelWidth,.193,'#a68a66',.06);
  d.box(-labelWidth/2+.039,y-.051,labelWidth-.078,.127,'#e5cfa4',.044);
  for(let i=0;i<10;i++){
    const x=(i-4.5)*.257, won=Boolean(V.printMask&(1<<i)),current=i===V.round-1;
    const paint=won?['#7faaa0','#b68480','#ba9863','#8597a2'][i%4]:current?'#d2b17a':'#baa785';
    if(keys==='paw'||keys==='print'){
      if(won)d.paw(x,y+.018,.52,paint);
      else d.dot(x,y+.011,.027,.025,paint);
    }else if(keys==='arrow'||keys==='route'||keys==='place'){
      d.arrow(x-.068,y+.014,x+.055,y+.014,paint);
    }else if(keys==='cone'){
      d.dot(x,y+.014,won?.057:.031,won?.054:.028,paint);
    }else if(keys==='watch'||keys==='drum'){
      d.dot(x,y+.012,.059,.054,paint);
      if(won)d.line('#fff1ca',.013,[x,y+.014],[x+.025,y-.014]);
    }else{
      d.box(x-.052,y-.022,.104,.071,paint,.019);
      if(won)d.line('#f1e0be',.010,[x-.027,y+.012],[x+.022,y+.012]);
    }
  }
}

function makeA2Studio(background,foreground){
  const stage=createVillage(background,foreground), V=stage.V;
  const data=sceneData;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(V,data.setStart);
  const calls=()=>a2CallRects(V);
  stage.showActor=(a)=> {
    const r=calls().find(x=>x.who===a.key);
    return !r||(!V.boardOn && V.callStatus!=='ringing');
  };
  stage.actorLayout=(a)=>{
    const foot=stage.foot(a.x,a.d), h=a.C.m*V.cam.z*foot.k,w=h*.75;
    const base={x:foot.x-w/2,y:foot.y-h*a.C.g/2048,w,h};
    const rect=calls().find(x=>x.who===a.key);
    if(!rect)return base;
    const viewport={x:rect.x+3,y:rect.y+22,w:rect.w-6,h:rect.h-41};
    const headH=Math.min(rect.w*1.15,rect.h*1.50),headW=headH*.75;
    const x=rect.x+(rect.w-headW)*.5,y=viewport.y-headH*.064;
    const pads=[viewport.y-y,x+headW-viewport.x-viewport.w,y+headH-viewport.y-viewport.h,viewport.x-x]
      .map(p=>Math.max(0,p).toFixed(1)+'px').join(' ');
    return {x,y,w:headW,h:headH,clip:'inset('+pads+')',body:rect};
  };
  stage.draw=(time)=>{
    V.t=time;
    const {cam,dpr,W,gy}=V;
    if(!(cam.z>0) || !data.look)return;
    const z=cam.z*dpr,x=(W/2-cam.x*cam.z)*dpr,y=(gy+.02*cam.z)*dpr;
    const t=still?0:time;
    const portraits=calls();
    const actors=Object.values(window.__szene?.A || {}).filter(actor =>
      actor.show && actor.clean && !portraits.some(r=>r.who===actor.key));
    V.seats=actors.filter(a=>a.sit).map(a=>a.x);
    V.costumeAnchor=null;
    if(data.chapter===36||data.chapter===47){
      const wearer=window.__szene?.A?.[data.chapter===36?'finn':'max'];
      if(wearer?.show){
        const f=stage.actorLayout(wearer);
        V.costumeAnchor={x:(f.x+f.w*.53-x/dpr)/cam.z,y:(f.y+f.h*.45-y/dpr)/cam.z,scale:f.h/cam.z};
      }
    }
    for(const [surface,front] of [[background,false],[foreground,true]]){
      const g=surface.getContext('2d');
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,surface.width,surface.height);
      g.save();g.setTransform(z,0,0,z,x,y);
      const art=a1Art30(g);
      if(front){
        if(data.chapter<40)A2SceneProps(art,V,t,data);
        else A2LaterScenes(art,V,t,data);
        a2Progress(art,V,data);
      } else {
        A2StageBase(art,V,t,data);
        for(const actor of actors){
          const foot=stage.foot(actor.x,actor.d);
          art.dot(actor.x,(foot.y-y/dpr)/cam.z,.22*foot.k,.038,'#43302936');
        }
      }
      g.restore();
      g.save();g.setTransform(dpr,0,0,dpr,0,0);
      if(!V.boardOn) for(const rect of portraits) a2CallPortrait(a1Art(g),V,rect,front);
      g.restore();
    }
  };
  return stage;
}

export { A2Boat, A2Parcel, A2StickFigure, A2Window };
