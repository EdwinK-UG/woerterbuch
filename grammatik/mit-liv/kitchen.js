// The festival kitchen shares the fair, palette and prop scale of the photo booth.
// Coordinates here are the same 1040 × 585 design surface as Stage.
function kitchen(ctx,t,focus,stage) {
  Stage.fairground(ctx,t,art=>{
    // The horizon fills the viewport even when the camera follows one cook.
    // The stall itself stays in world coordinates like the actors.
    if (stage) {
      const {dpr,W,gy,cam}=stage, scale=cam.z/184;
      ctx.setTransform(scale*dpr,0,0,scale*dpr,(W/2-cam.x*cam.z-520*scale)*dpr,(gy-441*scale)*dpr);
    }
    const {at,back,grad,box,oval,path,line,text,star,shoes,label}=art;
    const cream='#fff7db',gold='#ffbf32',ink='#192957',red='#f74936',teal='#087f89';
    const {sin,cos,PI}=Math;
    const showAprons=focus==='apron'||focus==='guest';
    function clock(x,y,r) {
      at(x,y,r/50);
      oval(0,3,52,52,'#933b26');
      oval(0,0,50,50,gold);
      oval(0,0,43,43,cream);
      for(let j=0;j<12;j++) {
        const a=j*PI/6;
        line(32*sin(a),32*cos(a),37*sin(a),37*cos(a),ink,3);
      }
      line(0,0,-14,15,ink,6);
      line(0,0,-25,-18,ink,4);
      line(0,0,34*sin(t),-34*cos(t),red,2);
      oval(0,0,5,5,red);
      back();
    }
    function apron(x,y,i) {
      at(x,y,showAprons ? .92 : 1,.07*sin(t*2+i));
      oval(0,16,13,18,null,cream,5);
      oval(0,0,6,6,gold);
      const color=['#fa463c','#ffaf19','#427aff','#21bf91','#ff8854','#b386ff'][i];
      path(color,-15,16,15,16,17,33,30,42,37,91,-37,91,-30,42,-17,33);
      box(-30,42,60,5,cream);
      box(-15,58,30,19,'#fff8c960',5);
      if (showAprons) label(['ich','du','er/sie/es','wir','ihr','sie/Sie'][i],0,65,cream,ink,18,88);
      back();
    }
    function tomato(x,y,s) {
      at(x,y,s);
      oval(0,0,22,20,'#b62929');oval(0,-3,22,19,red);
      oval(-9,-9,6,3,'#ffb084');
      path('#397e41',0,-17,-17,-22,-4,-21,1,-29,4,-21,16,-23,5,-17,2,-11);
      back();
    }
    const skin='#d77a4a',skinLight='#ffb36d',skinShade='#9d4430',hair='#422036';
    function cook(gripX,gripY) {
      // Trace the arm back from the grip. Two equal lengths meet at the
      // lower of the two possible elbows as the spoon crosses the pot.
      const shoulderX=-9,shoulderY=-116;
      const dx=gripX-shoulderX,dy=gripY-shoulderY,d=Math.hypot(dx,dy);
      const bend=Math.sqrt(44*44-d*d/4)/d;
      const elbowX=shoulderX+dx/2-dy*bend,elbowY=shoulderY+dy/2+dx*bend;
      line(shoulderX,shoulderY,elbowX,elbowY,'#d3d9e8',33);
      line(shoulderX,shoulderY-5,elbowX,elbowY-5,'#fffaf2',26);
      line(elbowX,elbowY,gripX,gripY,skinShade,22);
      line(elbowX-2,elbowY-2,gripX-2,gripY-2,skin,19);
      at(elbowX,elbowY,1,Math.atan2(gripY-elbowY,gripX-elbowX));
      box(-12,-16,25,32,'#d1d5ee',6);
      box(-9,-17,17,33,'#fff8ea',5);
      box(3,-16,4,31,red,2);
      back();

      // Jacket, rolled sleeve and neckerchief behind the rim.
      box(-91,-132,95,86,grad(-91,0,4,0,'#ccd4eb','#fffefa','#fff4e0'),31);
      line(-79,-115,-102,-87,'#fff6e7',30);
      line(-102,-87,-108,-67,'#d5d7ee',29);
      if (focus==='carrot') {
        const handY=-124+6*sin(t*3);
        line(-102,-87,-117,handY,skin,20);
        at(-117,handY,1,-.32+.13*cos(t*3));
        oval(-5,1,15,14,skinShade);
        for(let j=-1;j<=1;j++)line(0,-20,j*15,-41+6*j*j,'#79c649',9);
        path('#f8721d',-15,-19,14,-19,1,33);
        oval(0,-19,15,6,'#ffa529');
        line(-12,-1,2,-5,skinLight,8);
        line(-12,6,-1,3,skin,7);
        back();
      }
      path('#cb2832',-79,-135,-12,-135,-40,-111);
      oval(-42,-118,9,10,red);
      path(red,-43,-117,-68,-105,-56,-99);

      // A slight nod follows the spoon. The eyes look into the pot.
      at(-49+3*sin(t*2),-169+2*cos(t*2),1,.08+.04*sin(t*2));
      oval(-2,-5,47,44,hair);
      for(let j of [-1,1]){
        oval(41*j,6,10,12,skin);
        oval(42*j,6,5,6,skinShade);
      }
      oval(2,0,40,40,grad(-16,35,12,-30,skinShade,skin,skinLight));
      for(let j of [-1,1]){
        const x=6+j*17;
        oval(x+5*j,16,8,5,'#e05f40');
        line(x-6,-9+j*2,x+4,-11+j*2,hair,3.5);
        const open=1-Math.pow(Math.max(0,cos(t*1.7+1)),105);
        oval(x,4,6,1+8*open,hair);
        oval(x-1,2,2,2*open,'#fff');
        for(let i=-1;i<2;i++)oval(x+5*j+i*5,15+2*i*i,1.2,1.2,skinShade);
      }
      oval(9,12,4,2.6,skinShade);
      ctx.beginPath();ctx.moveTo(-3,21);ctx.quadraticCurveTo(6,31,16,20);
      ctx.strokeStyle=hair;ctx.lineWidth=3;ctx.stroke();
      for(let j=0;j<5;j++)oval(-36+j*17,-23+13*Math.exp(-j),12,11,hair);
      at(-5,-34,1,-.19);
      const white=grad(0,-55,0,-12,'#fff','#fff9ed','#e3e6f4');
      oval(0,-19,52,22,'#d7d8ee');
      oval(-32,-25,22,20,white);oval(32,-25,22,20,white);
      oval(0,-34,28,25,white);
      box(-40,-23,80,29,grad(-40,0,40,0,'#d6def2','#fffcf4','#fffcf4','#e6e1eb'),9);
      box(-40,-6,80,7,red,3);
      back();
      back();
    }
    function stir(x,y,gripX,gripY) {
      oval(x,y,17,4,null,'#ffde78',2);
      at(gripX,gripY,1,Math.atan2(gripX-x,y-gripY));
      const depth=Math.hypot(gripX-x,y-gripY);
      oval(-3,1,16,15,skinShade);
      line(0,depth,0,-22,'#803923',13);
      line(-1,depth,-1,-22,'#ed9849',9);
      oval(0,-22,9,12,'#f3aa5b');
      oval(0,-23,3,4,'#8f462d');
      // The palm is behind the handle, the curled fingers in front.
      for(let j=0;j<3;j++){
        line(-4,j*8-7,10-j,j*8-7,skinShade,10);
        line(-4,j*8-8,10-j,j*8-8,j?skin:skinLight,8);
      }
      line(-13,2,-5,-6,skinShade,12);
      line(-13,0,-5,-8,skinLight,10);
      back();
    }
    function pot(x,y) {
      at(x,y);
      const sx=sin(2*t),sy=cos(2*t);
      const gripX=44+18*sx,gripY=-151+5*sy;
      cook(gripX,gripY);
      oval(0,0,105,14,'#6e211b66');
      box(-90,-97,180,97,grad(-90,0,90,0,'#18637d','#26b7bf','#13939f','#114e70'),24);
      box(-78,-77,20,54,'#ffffff52',10);
      for (const j of [-1,1]) {
        box(j*95-22,-81,44,17,ink,8);
        box(j*95-19,-80,38,6,'#536482',3);
      }
      oval(0,-97,96,22,'#cffaff');oval(0,-98,88,17,'#244963');oval(0,-92,83,10,'#ff912c');
      for(let i=0;i<9;i++) oval(-65+i*16,-94+4*sin(i*9+t),7,4,[gold,'#83b74a',red][i%3]);
      stir(17+31*sx,-93+4*sy,gripX,gripY);
      for (let j=0;j<2;j++) {
        const x=-58+29*j, a=sin(t*3+j*1.5)*7;
        ctx.beginPath();ctx.moveTo(x,-104);ctx.bezierCurveTo(x+18+a,-120,x-18+a,-131,x+a,-147);
        ctx.strokeStyle=grad(0,-104,0,-137,'#fff9e4','#fff9e400');ctx.lineWidth=7;ctx.stroke();
      }
      back();
    }
    function ticket(x,y) {
      at(x,y,.85,-.14+.05*sin(t*2));
      box(-80,-43,160,86,'#b85729',12);
      box(-80,-48,160,86,gold,12);
      box(-73,-41,146,72,'#fff5bd',9);
      for(let j=0;j<6;j++)line(43,10*j-32,43,10*j-27,'#eb9842',3);
      text('TANZ',-13,-2,29,red,900);
      star(57,-6,11,red);
      back();
    }
    function drum(x,y) {
      at(x,y,1);
      box(-56,-74,112,63,red,6);
      for(let i=-2;i<2;i++) {
        line(i*27,-70,i*27+14,-10,cream,4);
        line(i*27+14,-10,(i+1)*27,-70,cream,4);
      }
      box(-58,-12,116,12,ink,4);oval(0,-73,59,17,ink);oval(0,-76,55,15,cream);
      for(let j of [-1,1]) {
        const y=-92-13*sin(t*9+j);
        line(j*72,-142,j*21,y,'#95482e',8);oval(j*21,y,10,10,gold);
      }
      back();
    }
    // Striped canopy, shaded open shelves and a row of brass hooks.
    oval(510,438,315,31,'#9c4c3338');
    box(256,112,528,304,'#863326',13);
    box(271,120,498,271,grad(0,150,0,390,'#134f66','#27949a','#73d3be'),4);
    for(let i=0;i<10;i++)line(280+i*53,140,280+i*53,381,'#19495637',2);
    for(let x of [248,764]) {
      box(x,106,29,325,'#be3824',8);box(x+4,110,16,311,'#fa6343',6);
      box(x-5,396,39,38,'#9c3828',6);box(x-5,394,39,10,gold,4);
    }
    // Keep the pegs clear of the cook's hand and the labels above the counter.
    const rails=showAprons ? [166,254] : [177,284];
    for(let y of rails) {
      box(508,y,242,13,'#60312a',6);box(506,y-3,246,9,'#ffb857',4);
    }
    for(let i=0;i<6;i++) apron(551+(i%3)*79,rails[i<3?0:1],i);
    const curtain=grad(0,60,0,152,'#ff9362','#fa473f','#d9232a');
    for(let i=0;i<11;i++) {
      const x=212+56*i, u=279+i*44;
      const color=i%2?cream:curtain;
      path(color,u,58,u+45,58,x+57,126,x,126);
      box(x,107,56,49,i%2?'#e4b67a':'#b41c2b',17);
      box(x,107,56,43,i%2?cream:'#fc5246',17);
    }
    box(274,54,493,13,'#dd382c',6);
    box(378,20,284,79,'#ac2b22',32);
    box(376,13,284,78,gold,32);
    box(383,20,270,64,cream,27);
    text('SUPPE',518,53,46,red,900);
    for(let x of [412,624])star(x,53,14,gold);
    if (focus==='window') {
      box(53,154,145,176,'#fff8e34d',3,cream,10);
      line(53,240,198,240,cream,9);
      path('#cff9ff66',53,154,11,132,11,357,53,330);
      line(11,132,11,357,cream,9);
    }
    if (!showAprons&&!['clock','drum','spoons'].includes(focus)) clock(719,222,36);
    box(264,359,512,78,teal,7);
    for(let i=0;i<8;i++) box(280+i*61,372,53,60,i%2?'#1aa3a1':'#189492',3);
    box(238,345,562,29,'#8f4028',10);
    box(236,342,566,19,'#ffb557',9);
    box(242,342,550,7,'#ffe498',3);
    // In the game, Liv stands at the left edge of the counter.
    pot(!stage&&focus==='carrot'?455:411,342);
    tomato(291,325,.9);tomato(311,334,.65);
    if(focus==='shoe'||focus==='dance') shoes(671,339,.71,t);
    else if(focus==='drum'||focus==='spoons') drum(665,344);
    else if(focus==='clock') clock(668,278,61);
    else if(focus==='guest') ticket(251,267);
    else if(['ticket','nametags'].includes(focus)) ticket(676,288);
    else if(focus==='door'||focus==='question') label('?',671,287,cream,ink,52);
    else if(focus==='order-slip') {
      for(let j=0;j<3;j++) label(String(j+1),605+54*j,295,cream,ink,26);
    }
    else if(focus==='recipe') label('koch',664,297,cream,ink,32);
    else if(focus==='hike') {
      at(665,285,1,-.1);
      box(-76,-59,152,119,cream,6);box(-68,-51,136,86,'#8cdcff',3);
      path('#4cac7a',-68,35,-21,-33,8,6,28,-20,68,35);
      path('#fff',-36,-12,-21,-33,-7,-14,-20,-19);
      oval(43,-32,11,11,gold);back();
    }
    else if (!showAprons) {
      for(let j=0;j<3;j++) {
        at(645+j*45,319-j%2*6,1,-.25+j*.18);
        oval(0,0,20,45,grad(-21,0,21,0,'#c46a22','#ffcf6a','#e58332'));
        for(let k=0;k<3;k++)line(-10,-27+k*17,8,-31+k*17,cream,5);
        back();
      }
      box(611,310,151,36,'#ce692f',10);box(606,305,161,13,'#ffb955',6);
      tomato(610,328,.91);
    }
    if(focus==='dance') for(let i=0;i<26;i++) {
      const x=(i*283)%1040, y=(i*113+t*80)%490;
      at(x,y,1,t*3+i);box(-4,-9,8,18,[red,cream,gold,teal][i%4],2);back();
    }

  });
}

// In Liv's copy of the film, stop Frau Huber at the stall entrance.
// Walking all the way to the middle would hide the cook's hand.
function stageKitchen(film) {
  for (const act of film.acts) for (const beat of act.beats) for (const {walk} of beat) {
    if (walk?.huber > -1.52) walk.huber=-1.52;
  }
}

// The A1 course and archive players keep their original sets.
function festivalSet({B,set}) {
  const ctx=B.$('bg').getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  set.draw=t=>{
    const {W,H,dpr,gy,cam,focus}=set.V;
    if (!cam.z) return;
    set.V.t=t;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.fillStyle='#80d2fa';ctx.fillRect(0,0,W,H);
    const skyScale=Math.min(gy/441,W/840);
    ctx.fillStyle='#f9c88a';ctx.fillRect(0,gy,W,H-gy);
    ctx.translate(0,gy-441*skyScale);
    ctx.scale(W/1040,skyScale);
    kitchen(ctx,reduced?0:t,focus,set.V);
    ctx.resetTransform();
  };
}
