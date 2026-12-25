// Animated props in scene metres. All lettering comes from the scene.
// The renderer shares the stage clock and delegates stock objects to the regular painter.
export function drawAnimated(c,p,z,age,stock,reduced) {
  c.save(); c.scale(z/100,z/100);
  const tau=Math.PI*2, t=reduced?0:age;
  const clamp=v=>Math.max(0,Math.min(1,v)), smooth=v=>{const a=clamp(v);return a*a*(3-2*a)};
  function path(col,coords){c.fillStyle=col;c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);c.closePath();c.fill()}
  function rect(col,x,y,w,h,r=0){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
  function oval(col,x,y,w,h=w){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()}
  function line(col,w,...xy){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1]);c.stroke()}
  function label(s,x,y,sz=13,col='#fff'){c.font='bold '+sz+'px system-ui';c.textAlign='center';c.fillStyle=col;c.fillText(s,x,y)}
  function halo(x,y,r){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'#ffe092e8');g.addColorStop(1,'#ffc66200');oval(g,x,y,r)}
  const navy='#183349',cream='#fff4d7',gold='#ffd36a',rust='#bf5138',aqua='#148578';
  if(p.thing==='dkBeacon'){
    const light=clamp(p.w),sweep=128*Math.cos(t*1.36);
    // Rock foot, two planes of plaster, a gallery and a rotating Fresnel beam.
    oval('#34506477',0,1,59,5);
    path('#485465',[-53,0,-38,-14,-21,-11,-12,-19,27,-16,50,0]);
    path('#75818b',[-51,-1,-37,-14,-17,-5,-6,-10,9,0]);
    path(cream,[-21,-9,-12,-91,12,-91,21,-9]);
    path('#d3b99c',[5,-91,12,-91,21,-9,10,-9]);
    for(const [y,w] of [[-71,14],[-36,18]])path(rust,[-w,y,w,y,w+1.7,y+15,-w-1.7,y+15]);
    rect(navy,-4,-56,8,11,4);rect(navy,-5,-27,10,18,4);rect(gold,-2,-54,4,7,2);
    rect(navy,-19,-93,38,6,2);rect(navy,-13,-115,26,23,2);rect('#b2d2d1',-10,-112,20,18,1);
    path(rust,[-18,-115,0,-129,18,-115]);line(navy,1.8,0,-132,0,-126);oval(gold,0,-133,2);
    if(light>0){c.save();c.globalAlpha*=light;
      const g=c.createLinearGradient(0,-103,sweep||1,-100);g.addColorStop(0,'#fff8bcd9');g.addColorStop(1,'#fff8bc00');
      path(g,[0,-106,sweep,-127,sweep,-74,0,-100]);halo(0,-103,29);oval('#fffde0',0,-103,6);c.restore()}
    for(const x of [-19,-10,10,19])line(navy,1.4,x,-103,x,-92);line(navy,1.5,-19,-103,19,-103);
    for(let i=0;i<4;i++)line('#e2f5fdad',1.2,-28+i*12+Math.sin(t+i)*3,5+i*3,-17+i*12+Math.sin(t+i)*3,5+i*3);
  }
  if(p.thing==='dkRibbon'){
    // The same horizontal scale is used for simultaneous and sequential examples.
    const [a,b]=p.labels || [], parallel=p.w===2,rev=p.w===3;
    const k=reduced?1:clamp((t-.15)/2.35);
    rect('#132d42ef',-157,-29,314,58,11);
    const bar=(txt,x,y,w,col,part)=>{
      rect('#ffffff22',x,y,w,21,6);
      if(part>0)rect(col,x,y,Math.max(1,w*part),21,6);
      label(txt || '',x+w/2,y+15,13.8);
    };
    if(parallel){
      bar(a,-142,-23,284,'#b9542c',k);bar(b,-142,2,284,'#226cb0',k);
      const x=-142+284*k;line(gold,2,x,-24,x,24);
      if(p.look==='lens'){
        oval('#add9e8',-113,-13,9);oval('#476478',-113,-13,6);
        rect(cream,-117+5*Math.sin(t*5),-16+3*Math.cos(t*5),9,6,2);
        rect(cream,-120,10,14,10,4);oval(cream,-105,14,4);oval('#236391',-105,14,2);
        for(let i=0;i<2;i++)line(cream,1.1,-116+i*6,8,-115+i*6+Math.sin(t*5),5);
      }
    }else{
      bar(a,-147,-10,129,rev?'#226cb0':'#b9542c',clamp(2*k));
      bar(b,18,-10,129,rev?'#b9542c':'#226cb0',clamp(2*k-1));
      line(gold,2.4,-10,0,9,0);path(gold,[4,-5,12,0,4,5]);
    }
  }
  if(p.thing==='dkDetail'){
    // An explicitly framed magnification with a tail towards the speaker, never a third arm.
    path('#fff6dd',[-19,-12,-38,-7,-18,4]);oval('#945938',0,0,31);oval('#fff7e3',0,0,29);
    c.save();c.translate(0,2);stock(c,'daumen',99);c.restore();
  }
  if(p.thing==='dkTrolley'){
    for(const x of [-18,18]){oval(navy,x,-4,4);oval('#c8d0cf',x,-4,1.8)}
    rect('#744325',-26,-11,52,6,2);rect('#e9af62',-26,-12,52,3,1);
    c.save();c.translate(0,-12);if(p.look==='drill'){c.translate(-5,-24.7);stock(c,'bohrer',130)}
    else{c.translate(0,-11.2);stock(c,'ladegeraet',140)}c.restore();
  }
  if(p.thing==='dkCafe'){
    // Close focus on a supported object. The hand and the payload have a common transform
    // until the base physically meets the seat, shelf, hook or table.
    const what=p.look,cat=what==='cat',lantern=what==='lamp',cloth=what==='cloth',box=what==='box';
    const k=reduced?1:clamp(p.w),lift=smooth(k/.24),travel=smooth((k-.17)/.48),lower=smooth((k-.55)/.23),release=smooth((k-.78)/.22);
    const x=-52+98*travel,base=cat?32:box?-3:lantern?-35:20;
    const y=34+(base-34)*travel-28*(lift-lower);
    c.save();
    rect('#142d38aa',-117,-84,234,175,16);
    rect(cream,-117,-88,234,174,16);
    c.beginPath();c.roundRect(-113,-84,226,166,13);c.clip();
    const g=c.createLinearGradient(0,-84,0,75);g.addColorStop(0,'#f8edd7');g.addColorStop(1,'#e5c69c');rect(g,-115,-85,230,172);
    rect('#8c6348',-113,53,226,30);
    // Panelling and a continuous floor line define the depth of the demonstration.
    for(let i=-112;i<113;i+=24)line('#87573621',1.4,i,-84,i,52);
    rect('#b58558',-113,47,226,6);
    rect('#70432e',-113,34,101,19,2);rect('#ad7040',-113,34,102,6,2);
    if(lantern){
      rect('#714733',1,-24,90,84,3);rect('#246461',7,-18,78,78,2);
      rect('#88b5aa',14,-12,64,30,2);line(cream,3,46,-12,46,18);oval(gold,76,33,3);
      line(navy,3,46,-49,46,-36,50,-36,50,-41);
    }else if(box){
      rect('#754329',-1,-3,98,9,2);line('#754329',5,12,6,12,20,28,6);line('#754329',5,85,6,85,20,69,6);
    }else{
      oval('#4b312c50',46,61,56,5);
      if(cat){rect('#875740',3,-8,87,12,3);rect('#996644',3,8,87,12,3);for(const x of [9,84])rect('#653e2e',x,-11,5,71,2)}
      for(const x of [9,80])rect('#693e2b',x,base,7,62-base,1);
      rect('#925332',-1,base,95,10,2);rect('#bd7e45',-1,base,95,4,2);
    }
    // The contour marks the route until the object is at rest.
    if(k<.78){
      c.save();c.setLineDash([4,5]);line(aqua,2.6,-52,32,-52,6,46,base-28,46,base-6);c.restore();
      path(aqua,[39,base-12,46,base-3,53,base-12]);
    }else{oval('#774d26',99,base-7,8);oval(gold,99,base-7,6);oval('#fff9d0',97,base-9,2)}
    if(!lantern)oval('#3e230e44',x,travel<.5?34:base,22-9*(lift-lower),3);
    c.save();c.translate(x,y);
    const grip=cat?-11:cloth?-4:lantern?10:box?-12:-10;
    c.save();c.translate(-194*release,grip+8*release);
    // Forearm enters through the cropped edge, palm behind the object.
    const skin='#df9b71',sleeve=cat?'#a95d69':cloth?'#719064':'#5f4434';
    path(skin,[-125,-7,-25,-6,-11,-12,8,-10,12,2,1,7,-26,6,-125,12]);
    rect(sleeve,-255,-12,220,26,6);rect('#ffefd1',-42,-11,8,24,2);
    c.restore();
    if(cat){
      const fur='#bd602c',shade='#944421',bib='#ffdfae',bob=1.5*Math.sin(2*t);
      c.strokeStyle=shade;c.lineWidth=7;c.beginPath();c.moveTo(-12,-6);c.bezierCurveTo(-36,-1,-39,-8,-31,-22+bob);c.stroke();
      oval(fur,-2,-15,19,15);oval(fur,7,-23,12,17);oval(bib,10,-16,7,12);
      for(const x of [-9,6,14])oval(bib,x,-3,5,3);
      path(fur,[-5,-39,-6,-55,5,-47,15,-47,25,-54,23,-37]);path('#f2ad84',[-3,-43,-4,-51,3,-46]);path('#f2ad84',[16,-46,23,-51,21,-42]);
      oval(fur,10,-37,16,13);oval(bib,10,-31,9,6);oval(shade,10,-47,2,5);
      for(const ex of [3,17])oval(navy,ex,-38,1.65,t%4.2<.14?.3:2.4);
      path('#653531',[7,-34,13,-34,10,-31]);
      for(const sign of [-1,1])for(const a of [-1,1])line('#774637',.9,10+sign*8,-32,10+sign*19,-32+a*3);
    }else if(lantern){
      line(navy,2,-8,9,0,0,8,9);rect(navy,-13,8,26,29,4);rect(gold,-9,12,18,21,2);halo(0,22,27);line(navy,2,0,10,0,34);
    }else if(cloth){
      const w=19+30*release;rect('#a93e42',-w,-7,w*2,7+16*release,2);
      for(let a=-w+4;a<w;a+=10)rect('#fbd9be',a,-7,3,7+16*release);
      rect('#ffebcf',-w,-4,2*w,2);
    }else if(box){
      rect('#ab6530',-21,-30,42,30,2);rect('#e5a459',-23,-32,46,7,1);rect('#7c4322',-7,-21,14,5,2);
    }else if(what==='cup'){
      oval(navy,17,-13,10,10);oval(cream,17,-13,6);rect('#266388',-17,-24,35,24,6);
      oval('#b8dce0',0,-24,17,4);oval('#613424',0,-24,14,3);rect('#6ba7b9',-12,-18,3,11,1);
    }else{
      for(const [dx,dy] of [[-13,-51],[10,-56],[0,-64]]){
        line('#435f35',2,0,-24,dx,dy);oval('#5a8140',dx*.8+3,dy+14,6,3);
        for(let j=0;j<10;j++)oval('#e69b15',dx+7*Math.cos(j*tau/10),dy+7*Math.sin(j*tau/10),3.6);
        oval('#724027',dx,dy,5);
      }
      rect('#14736d',-9,-35,18,20,3);oval('#298a83',0,-15,16,15);
      rect('#176e65',-10,-4,20,4,2);oval('#74b8a7',-8,-19,3,6);
    }
    // Fingers overlap the near edge, then slide away only after touchdown.
    c.save();c.translate(-194*release,grip+8*release);
    for(let n=0;n<3;n++)rect('#f0b287',-22,n*4-5,19-n*2,3.5,1.7);
    line('#f0b287',5,-21,-5,-13,-10,-7,-9);c.restore();
    c.restore();
    const words=p.labels || [];
    rect(navy,-114,60,228,23);label(words[k<.78?0:1] || '',0,76,13,k<.78?'#9affea':gold);
    c.restore();
  }

  c.restore();
}
