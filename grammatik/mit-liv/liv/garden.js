// Liv, Minka and the ball. Adapted from the supplied First Words with Liv sample.
const Garden=(()=>{
let T;
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();
  g.position.set(x,y,z);parent.add(g);return g;
}
function workshop(scene) {
  const ball=new T.SphereGeometry(1,24,16);
  const paints=new Map();
  function piece(parent,geometry,color,x,y,z){
    if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.88}));
    const m=new T.Mesh(geometry,paints.get(color));
    m.position.set(x,y,z);parent.add(m);return m;
  }
  function oval(p,color,x,y,z,a,b,c){
    const obj=piece(p,ball,color,x,y,z);obj.scale.set(a,b,c);return obj;
  }
  function spindle(p,c,x,y,z,r,s,h){
    return piece(p,new T.CylinderGeometry(r,s,h,36),c,x,y,z);
  }
  function stroke(p,c,r,...pts){
    const curve=new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v)));
    return piece(p,new T.TubeGeometry(curve,12,r,7,false),c,0,0,0);
  }
  function shade(p,x,y,z,rx,rz) {
    const c=document.createElement('canvas');c.width=c.height=128;
    const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#56270a7a');g.addColorStop(.55,'#56270a32');g.addColorStop(1,'#56270a00');
    ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
    const o=new T.Mesh(new T.PlaneGeometry(2*rx,2*rz),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));
    o.rotation.x=-Math.PI/2;o.position.set(x,y,z);p.add(o);
  }
  const stand=group(scene,.47,0,0);
  const nut=0xaa5f37,honey=0xe8a762,fur=0xcb682f,cream=0xffedcf,rust=0x8c4321,ink=0x282829;
  shade(stand,0,.001,0,.47,.35);
  for(const x of [-1,1]) for(const z of [-1,1]){
    const wood=spindle(stand,nut,x*.159,.27,z*.159,.023,.017,.54);
    wood.rotation.z=x*.11;wood.rotation.x=-z*.11;
  }
  spindle(stand,nut,0,.497,0,.257,.25,.065);
  spindle(stand,honey,0,.545,0,.29,.29,.055);
  spindle(stand,0x266962,0,.585,0,.25,.255,.045);
  shade(stand,0,.61,0,.26,.23);
  const cat=group(stand,0,.608,0),head=group(cat,0,.41,.035);
  oval(cat,fur,0,.218,-.014,.155,.224,.137);
  oval(cat,cream,0,.25,.055,.106,.15,.079);
  const eyes=[];
  for(const sign of [-1,1]){
    oval(cat,fur,sign*.123,.099,-.02,.082,.102,.117);
    oval(cat,fur,sign*.067,.153,.09,.049,.146,.052);
    for(let i=0;i<2;i++)oval(cat,rust,sign*.069,.084+i*.036,.127,.038,.009,.015);
    oval(cat,cream,sign*.067,.036,.124,.061,.037,.071);
    const ear=group(head,sign*.11,.105,0);
    ear.rotation.z=-sign*.3;
    oval(ear,fur,0,.018,0,.064,.063,.045);
    spindle(ear,fur,0,.05,0,.008,.069,.128).scale.z=.78;
    spindle(ear,0xe2967c,0,.043,.029,.003,.049,.097).scale.z=.49;
    const eye=group(head,.075*sign,0,.137);eyes.push(eye);
    oval(eye,ink,0,.003,0,.032,.036,.018);
    oval(eye,0x89a45f,0,.001,.003,.029,.032,.019);
    oval(eye,ink,0,.004,.008,.019,.029,.019);
    oval(eye,0xffffff,-.009,.018,.026,.006,.006,.004);
    oval(head,cream,.035*sign,-.051,.143,.048,.041,.022);
    for(let i=0;i<2;i++){
      oval(head,rust,.151*sign,.006-i*.027,.073,.025,.01,.03).rotation.z=sign*.18;
      stroke(head,0x764929,.0018,[sign*.05,-.057-i*.014,.161],[sign*.125,-.048-i*.027,.17],[sign*.202,-.043-i*.044,.137]);
    }
    stroke(head,ink,.0026,[0,-.059,.17],[sign*.016,-.072,.17],[sign*.034,-.066,.166]);
  }
  oval(head,0xe48b44,0,0,0,.179,.143,.153);
  for(const i of [-1,0,1])oval(head,rust,i*.038,.095,.105,.013,.049,.012).rotation.x=-.68;
  oval(head,0x76392f,0,-.039,.169,.019,.014,.013);
  spindle(cat,0x307b77,0,.315,0,.135,.146,.04);
  oval(cat,0xeeb746,0,.285,.144,.022,.023,.009);
  const tail=group(cat,.121,.072,-.053);
  stroke(tail,fur,.032,[0,0,0],[.143,.062,-.063],[.172,.21,-.063],[.207,.267,-.02]);
  stroke(tail,cream,.032,[.207,.267,-.02],[.23,.282,.007],[.24,.29,.026]);
  oval(tail,cream,.24,.29,.026,.032,.032,.032);
  // A few stems in a clay pot on either side of the wooden stool.
  for(const [x,y,z,scale] of [[-1.02,0,-.4,1.38],[1.03,0,-.5,.89]]){
    const pot=group(scene,x,y,z);pot.scale.setScalar(scale);
    shade(pot,0,.001,0,.26,.2);
    spindle(pot,0xb9553c,0,.104,0,.142,.098,.204);
    spindle(pot,0xd2704e,0,.21,0,.154,.154,.048);
    spindle(pot,0x73452e,0,.236,0,.139,.139,.01);
    for(let i=0;i<11;i++){
      const stem=group(pot,0,.23,0);stem.rotation.y=i*2.4;
      const blade=oval(stem,[0x266c58,0x54965a,0x90b95e][i%3],.084,.155+i%4*.024,0,.063,.195+i%4*.032,.032);
      blade.rotation.z=-.75+i%4*.18;
    }
  }
  return {stand,cat,head,eyes,tail,pose(t,energy,active) {
    head.rotation.z=(active?.04:-.06)+Math.sin(t*5)*energy*.14;
    head.rotation.y=active?-.05:-.41;
    head.position.y=.412+energy*.017*Math.sin(t*10);
    cat.rotation.y=-.14+Math.sin(t*3.48)*energy*.08;
    tail.rotation.z=.08+.16*Math.sin(t*2.3)+.25*energy;
    eyes.forEach(o=>o.scale.y=1-.93*Math.pow(Math.max(0,Math.cos(t*2.5)),95));
  }};
}

// The same Minka as in the pronoun exercises, on the grass instead of her stool.

function makeYard(T, scene, liv) {
  const spare=new T.Group();
  spare.visible=false;
  scene.add(spare);
  const {cat, head, eyes, tail, pose}=workshop(spare);
  scene.add(cat);
  const ball=new T.Group();
  const paint=color=>new T.MeshStandardMaterial({color,roughness:.64});
  const red=paint(0xf04a22), cream=paint(0xfff7d7), sea=paint(0x0a78a5);
  [red,cream,sea,cream,red,cream,sea,cream].forEach((mat,i)=>{
    ball.add(new T.Mesh(new T.SphereGeometry(1,12,32,i*Math.PI/4,Math.PI/4),mat));
  });
  for(const side of [-1,1]){
    const cap=new T.Mesh(new T.SphereGeometry(.26,18,14),sea);
    cap.scale.y=.24;cap.position.y=side*.97;ball.add(cap);
  }
  scene.add(ball);
  function patch(x,y,z,w,d,alpha){
    const mesh=new T.Mesh(new T.CircleGeometry(1,48),new T.MeshBasicMaterial({
      color:0x214c38,transparent:true,opacity:alpha,depthWrite:false
    }));
    mesh.rotation.x=-Math.PI/2;mesh.position.set(x,y,z);mesh.scale.set(w,d,1);
    scene.add(mesh);return mesh;
  }
  const shade=patch(0,0,0,.2,.2,.22), mat=patch(0,0,0,.31,.27,.22);
  const base=patch(0,0,0,.29,.24,.21);
  let mode='', swap=false, start=0, reaction='', when=0;
  const arc=x=>x<0||x>1?0:4*x*(1-x);
  function show(type,flipped,now){
    mode=type;swap=flipped;start=now;reaction='';
    const paired=type==='pair';
    const playing=['play','solo','your','team'].includes(type);
    const close=type==='sleep' || type==='kitten';
    const withLiv=playing||['ball','cat','friend','with','object'].includes(type);
    const turn=['play','team','your','friend','cat','ball','with','object'].includes(type);
    const yaw=type==='solo'?.31:turn?.68:0;
    liv.root.visible=!type||withLiv;
    liv.root.position.x=withLiv?-.405:0;
    liv.root.scale.setScalar((type?1.055:liv.rig.M.headY)/liv.rig.M.headY);
    liv.turnTo(yaw);
    liv.lookAt(new T.Vector3(turn?1.23:0,turn?.44:liv.rig.M.headY,turn?.22:4));
    base.visible=withLiv;base.position.x=liv.root.position.x;
    cat.visible=mat.visible=paired||close||['cat','play','your','team','friend'].includes(type);
    ball.visible=shade.visible=paired||playing||['ball','with','kitten'].includes(type);
  }
  function touch(what,now){
    reaction=what;when=now;
  }
  function animate(now){
    if(!mode)return;
    const t=Math.max(0,(now-start)/1000), u=(now-when)/1000;
    const pair=mode==='pair', alone=mode==='solo', catTurn=mode==='your'||mode==='kitten';
    const both=mode==='play'||mode==='team', sleep=mode==='sleep';
    const tapCat=reaction==='cat'?arc(u/.62):0;
    const big=mode==='ball'||mode==='with'||pair;
    let r=big?.278:.143,x=pair?(swap?.48:-.48):big?.431:catTurn?.21:-.255;
    let lift=0,spin=0,leap=0,stalking=0;
    // A pass starts at the foot, then rebounds from Minka's paws.
    if(both || alone){
      const time=Math.max(0,t-.49), fly=Math.min(1,time/.73);
      const sinceReturn=mode==='play'?(reaction==='pass'?Math.min(u,time-.73):-1):time-.73;
      const back=Math.min(1,Math.max(0,sinceReturn)/.93);
      const distance=alone?.89:.59;
      x+=distance*(fly-back);
      lift=.42*arc(fly)+.23*arc(back);
      leap=both?.126*arc((time-.46)/.55):0;
      stalking=both?arc((sinceReturn+.075)/.5):0;
      spin=(fly-back)*distance/r;
    }else if(catTurn){
      const roll=Math.min(1,Math.max(0,(t-.36)/1.15));
      x-=.86*(2*roll-roll*roll);spin=(x-.21)/r;
      lift=.16*arc(roll*1.95)+.07*arc((roll-.51)*2.05);
      stalking=arc((t-.15)/.55);
      leap=.13*arc((t-.05)/.48);
    }else if(!pair){
      const drop=Math.min(1,t/.42);
      lift=.74*(1-drop*drop)+.24*arc((t-.42)/.45)+.075*arc((t-.87)/.26);
      spin=2.25*drop;
    }
    if(reaction==='ball'){
      lift+=.63*arc(u/.64)+.23*arc((u-.64)/.4)+.07*arc((u-1.04)/.25);
      spin+=5*Math.min(1,u/1.25);
    }
    if(mode==='cat'||mode==='friend')leap+=.24*arc(t/.64);
    leap+=.29*tapCat;
    const catX=pair?(swap?-.48:.48):sleep?0:.455;
    const k=pair?1.34:sleep?1.77:mode==='cat'?1.51:1.22;
    const lean=sleep?.72+.018*Math.sin(t*3.7):1;
    cat.position.set(catX-.082*stalking,leap,.055);
    cat.scale.set(k,k*lean,k);
    pose(now*.001,sleep?0:tapCat+.18,true);
    head.rotation.y=sleep?-.18:both||catTurn?-.54+Math.min(.27,x*.62):-.04;
    head.rotation.x=sleep?.48:both||catTurn?.23-lift*.76:0;
    head.rotation.z+=.27*stalking+.18*tapCat;
    cat.rotation.z=stalking*.22;
    if(sleep){eyes.forEach(o=>o.scale.y=.07);tail.rotation.z=-.47;}
    mat.position.set(catX,.002,.055);mat.material.opacity=.24-leap*.37;
    mat.scale.set(.21*k,.31*k,1);
    ball.position.set(x,r+lift,.255);ball.scale.setScalar(r);
    ball.rotation.set(.53,.47+.35*spin,.62-spin);
    shade.position.set(x,.003,.255);shade.scale.set(r*.97,r*.73,1);
    shade.material.opacity=.25/(1+lift*4);
  }
  return {show,animate,touch};
}
// An isolated close-up. The film's camera, gestures and sound remain independent.


async function createStage(canvas, model, failed) {
  // Liv's morph targets need WebGL 2. With a WebGL 1 context the shaders
  // can fail silently, leaving an empty landscape in place of the poster.
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'});
  if(!context)throw new Error('WebGL 2 unavailable');
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, .05, 20);
  const light = new T.DirectionalLight(0xfff4db, 1.6);
  light.position.set(-3, 4, 3);
  scene.add(light, new T.HemisphereLight(0xfff9f3, 0xf2c59c, 1.98));
  const liv = await T.LivActor.load(model, {seed: 5});
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const h = liv.rig.M.headY;
  liv.reset({yaw:0});
  liv.setExpression('happy');
  liv.lookAt(new T.Vector3(0, h*1.1, 4));
  scene.add(liv.root);
  for (let i=0;i<10;i++) liv.update(.032);
  const yard=makeYard(T,scene,liv);
  let field=false;
  const mouth = liv.vrm.expressionManager;
  const types = ['aa','ee','ih','oh','ou'];
  const zero = new Map(types.map(t=>[t,0]));
  let last=0, frame=0, until=0, start=0, move='', speech=null, dead=false;
  function draw(now) {
    frame=0;
    if(dead || !canvas.isConnected || document.hidden)return;
    const dt=Math.min(.06, Math.max(0,(now-last)/1000));
    last=now;
    const t=(now-start)*.001;
    const weight=move==='self' ? Math.max(0,Math.min(1,t*3,(1.65-t)*3)) : 0;
    liv.setHandTarget('R',weight ? new T.Vector3(-.07*h,.84*h,.19*h) : null,
      {w:weight,shape:'open',palm:new T.Vector3(0,0,-1)});
    if(!reduced.matches)liv.update(dt);
    const shape = !reduced.matches && speech?.();
    if(mouth){
      for(const [key,prev] of zero){
        const goal=shape?.key===key ? shape.value : 0;
        const v=prev+((goal-prev)*(1-Math.exp(-dt*33)));
        zero.set(key,v);
        mouth.setValue(key,v);
      }
      mouth.update();
    }
    yard.animate(now);
    renderer.render(scene,camera);
    canvas.parentNode?.classList.add('live');
    if(!reduced.matches && now<until)frame=requestAnimationFrame(draw);
  }
  function wake(ms=50){
    until=Math.max(until,performance.now()+ms);
    if(!frame && !dead){last=performance.now()-16;frame=requestAnimationFrame(draw);}
  }
  function frameView(w,b){
    const v=field?Math.max(1.46,2.00*b/w):Math.max(.97,1.10*b/w)*h;
    const y=field?.676:.922*h;
    camera.position.set(0,field?1.56:1.14*h,4);
    camera.lookAt(0,y,0);
    camera.left=-v*w/b/2;camera.right=-camera.left;
    camera.top=v/2;camera.bottom=-v/2;camera.updateProjectionMatrix();
  }
  function size(){
    const w=canvas.clientWidth,b=canvas.clientHeight;
    if (!w || !b || dead)return;
    renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));
    renderer.setSize(w,b,false);
    frameView(w,b);
    wake();
  }
  const resize=new ResizeObserver(size);
  resize.observe(canvas);
  canvas.addEventListener('webglcontextlost',failed);
  size();

  renderer.debug.onShaderError = () => queueMicrotask(failed);
  function dispose(){
    if(dead)return;
    dead=true;cancelAnimationFrame(frame);resize.disconnect();
    canvas.removeEventListener('webglcontextlost',failed);
    const resources=new Set();
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry);
      if(o.skeleton)resources.add(o.skeleton);
      if(o.material)for(const m of [o.material].flat()){
        resources.add(m);
        for(const tex of Object.values(m))if(tex?.isTexture)resources.add(tex);
      }
    });
    for(const r of resources)r.dispose();
    renderer.dispose();
  }
  return {dispose,
    touch(which){yard.touch(which,performance.now());wake(1560);},
    act(gesture,read,mode='',flipped=false){
      field=!!mode;
      frameView(canvas.clientWidth||360,canvas.clientHeight||270);
      yard.show(mode,flipped,performance.now());
      start=performance.now();move=gesture;speech=read;
      liv.stopAction();
      if(!reduced.matches && gesture && gesture!=='self'){
        if(gesture==='kick')liv.play('kick',{side:'L'});
        else liv.play(gesture,{side:'R',dur:gesture==='nod'?1.04:1.94});
      }
      wake(5400);
    },
    wake, stop(){speech=null;wake(250);}
  };
}
function firstName(value){
  const s=String(value || '').normalize('NFC').trim().split(/\s/)[0];
  return /^[\p{L}\p{M}][\p{L}\p{M}’'\-]{0,29}$/u.test(s)?s:'';
}
const hills=`<svg viewBox="0 0 830 375" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
 <defs>
 <g id="tree"><path d="M-3 0h6v-83h-6" fill="#8f5b31"/><path d="M0-126l-25 55h10l-20 37h70L16-71h10Z" fill="#296f5a"/><path d="M0-126l-25 55h10l-20 37H0Z" fill="#52a171"/></g>
 <g id="home"><path fill="#fff5d6" d="M-30 0v-51L0-77l30 26V0Z"/><path d="M-35-47 0-78l35 31" stroke-width="10" stroke="#c85b3c" stroke-linejoin="round" fill="none"/><path fill="#5d898c" d="M-20-42h10v14h-10zm30 0h10v14H10zM-6-19H6V0H-6Z"/></g>
 <g id="cloud" fill="#fffdf0"><ellipse rx="49" ry="11"/><circle cy="-8" r="20"/><circle cx="-22" cy="-3" r="13"/><circle cx="24" cy="-2" r="10"/></g>
 </defs>
 <g opacity=".88"><use href="#cloud" x="169" y="73"/><use href="#cloud" transform="translate(586 102) scale(.65)"/><use href="#cloud" transform="translate(782 134) scale(1.28)"/></g>
 <path d="M0 201 81 128l66 60 49-39 103 108 96-75 87 71 92-117 39 35 42-55 103 91 72-45v166H0Z" fill="#93c4bc"/>
 <path d="m49 157 32-29 40 36-33-11-11 9-10-13zm490 24 35-45 39 35-30-11-9 7-9-10zm86-26 30-39 51 45-45-20-14 16-5-18Z" fill="#f9fffb"/>
 <path d="M0 207 Q157 173 467 278T830 209V375H0" fill="#87ba79"/>
 <path d="M830 194Q638 193 379 291L0 274V375H830" fill="#a7cd71"/>
 <use href="#home" transform="translate(165 255) scale(.77)"/><use href="#home" transform="translate(229 268) scale(.97)"/>
 <use href="#tree" transform="translate(116 269) scale(.88)"/><use href="#tree" transform="translate(273 290) scale(.59)"/>
 <use href="#home" transform="translate(651 249) scale(.7)"/><use href="#tree" transform="translate(592 275) scale(.73)"/><use href="#tree" transform="translate(701 256) scale(1.04)"/>
 <path fill="#5d9e6c" d="M0 244Q233 333 529 279T830 252V375H0"/>
 <path fill="#92c965" d="M0 261Q385 319 830 292V375H0"/>
 <path fill="#5aaf67" d="M0 311Q191 297 570 357T830 293V375H0"/>
 <use href="#tree" transform="translate(62 368) scale(1.85)"/><use href="#tree" transform="translate(785 355) scale(1.5)"/>
 <path stroke="#497373" stroke-width="3.4" fill="none" stroke-linecap="round" d="M245 94q9-1 14 7 4-9 14-10m-9-13q7 0 10 5 5-7 11-8"/>
 <g fill="#ffde6f">${[99,135,158,189,257,279,562,622,646,665,704,730].map((x,i)=>'<circle cx="'+x+'" cy="'+(308+(i*17)%60)+'" r="'+(4+i%3)+'"/>').join('')}</g>
 </svg>`;
function mouthAt(word,progress){
  const units=word.toLowerCase().match(/ie|ei|au|eu|äu|sch|ch|[a-zäöüß]/g)||[];
  const float=Math.max(0,progress)*units.length;
  const unit=units[Math.floor(float)];
  const key=({a:'aa',e:'ee',ä:'ee',i:'ih',ie:'ih',o:'oh',ö:'oh',u:'ou',ü:'ou',
    ei:'aa',eu:'oh',äu:'oh',au:'aa'})[unit];
  return key?{key,value:.52+.38*Math.sin(Math.PI*(float%1))}:null;
}

let prepare;
function init(canvas,fail){
 if(!prepare)prepare=LIVENGINE.startsWith('./')?import(LIVENGINE):import(URL.createObjectURL(new Blob([Uint8Array.from(atob(LIVENGINE),a=>a.charCodeAt(0))],{type:'text/javascript'})));
 return prepare.then(engine=>{T=engine;return createStage(canvas,LIVMODEL,fail)})
}
return {init,firstName,hills,mouthAt};
})();
