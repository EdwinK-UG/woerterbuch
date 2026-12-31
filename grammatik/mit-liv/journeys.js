// A1 story posters and interactive scenes. All artwork is in the same
// 1040 × 585 coordinates as the photo booth and festival kitchen.
window.journeyScene = (() => {
  const base=document.currentScript?.src || document.baseURI;
  const sheets = new Map(), pending = new WeakMap();
  const {sin,cos,PI} = Math;
  const red='#fc473e', plum='#a63248', navy='#1e345e', blue='#3477e2',
    sky='#8be3ff', teal='#078386', mint='#35c1ab', gold='#ffbd2e',
    orange='#ed7b2f', cream='#fff4d2', white='#fffef7', wood='#9f512d',
    lilac='#9b65db', rose='#ff87ad';
  const colors=[red,gold,blue,mint,rose,lilac,orange];

  function scene(ctx,chapter,index=0,t=0,won=false,choice) {
    const pose=won?'thumb':chapter===11 && index===1?'sleep':chapter>=11 && index?'present':['wave','present','cat','present','present','cat','wave','present'][index%8];
    if (!sheets.has(pose)) {
      const sprite=new Image();
      sprite.src=new URL(MOVES[pose],base);
      sheets.set(pose,sprite);
    }
    const img=sheets.get(pose);
    // Small cards render only once. Retain the most recent request per canvas
    // so a late image cannot paint over a different clip or a correct answer.
    if (!img.complete) {
      if (!pending.has(ctx)) {
        const ready=()=>{
          const request=pending.get(ctx);
          if (!request) return;
          pending.delete(ctx);
          ctx.save();
          ctx.setTransform(request.matrix);
          scene(ctx,...request.args);
          ctx.restore();
        };
        img.addEventListener('load',ready,{once:true});
        img.addEventListener('error',ready,{once:true});
      }
      pending.set(ctx,{matrix:ctx.getTransform(),args:[chapter,index,t,won,choice]});
    } else pending.delete(ctx);

    ctx.save();
    Stage.fairground(ctx,t,art=>{
      const {at,back,grad,box,oval,path,line,star}=art;
      const accent=colors[index%colors.length];
      const goldMetal=()=>grad(-40,0,46,0,'#e98a24','#fff4a2',gold,'#e89027');
      const gleam=(x,y,s)=>star(x,y,s*(1+.25*sin(4*t+x)),white);
      const shadow=(x,y,r)=>oval(x,y,r,r*.095,'#6c382840');
      function arc(x,y,r,a,b,color,width) {
        ctx.beginPath();ctx.arc(x,y,r,a,b);
        ctx.lineWidth=width;ctx.strokeStyle=color;ctx.lineCap='round';ctx.stroke();
      }
      function balloon(x,y,s,color) {
        at(x+8*sin(t+x),y+7*cos(t+y),s,.09*sin(t+x));
        line(0,45,9,203,cream,3);
        path(color,-7,56,0,40,7,56);
        oval(0,0,38,46,color);
        oval(-14,-18,7,13,'#ffffffa6');
        back();
      }
      function berry(x,y,s=1) {
        at(x,y,s);
        line(0,0,7,-21,'#368451',4);
        oval(15,-19,10,4,'#5fb844');
        oval(0,0,14,13,'#bc2244'); oval(-1,-3,13,11,red);
        oval(-5,-6,4,3,white);back();
      }
      function cake(x,y,s) {
        at(x,y,s);
        oval(0,2,128,18,'#1a739c');oval(0,-3,130,16,white);
        box(-108,-93,216,90,grad(-107,0,107,0,plum,'#ff8eaa','#ff4469'),13);
        box(-108,-43,216,12,cream);
        for(let i=0;i<9;i++)box(-108+i*24,-88,24,26+14*(i%3===0),cream,12);
        oval(0,-89,109,18,white);
        for(let i=-2;i<=2;i++) {
          if(i%2) berry(i*48,-103);
          else {
            const h=-147+5*(i+index%3);
            box(i*41-8,h,16,-h-90,i===0?accent:mint,4);
            for(let j=0;j<3;j++)line(i*41-6,h+11+j*12,i*41+6,h+6+j*12,cream,4);
            at(i*41,h-16,1,.18*sin(7*t+i));
            oval(0,0,10,16,orange); oval(0,4,6,11,'#fff495'); back();
          }
        }
        back();
      }
      function cup(x,y,s,color) {
        at(x,y,s);
        oval(0,0,63,10,'#438eb3');oval(0,-5,63,10,white);
        oval(42,-37,21,17,null,color,10);
        box(-41,-69,82,62,color,20); oval(0,-64,42,10,white);
        oval(0,-63,34,6,'#87432b');line(-28,-47,-28,-34,'#ffffff87',6);
        for(let i=0;i<2;i++) {
          const u=i*24-12, v=8*sin(t*3+i);
          ctx.beginPath();ctx.moveTo(u,-77);ctx.bezierCurveTo(u-v,-95,u+v,-100,u,-120);
          ctx.strokeStyle='#fffdf4cb';ctx.lineWidth=6;ctx.stroke();
        }
        back();
      }
      function flowers(x,y,s) {
        at(x,y,s);
        for(let i=-1;i<2;i++) {
          const u=35*i+4*sin(t*2+i),v=i?-80:-115;
          line(0,0,u,v,'#43833b',7);
          at(u,v,.85,.2*sin(t));
          for(let j=0;j<6;j++) {
            ctx.rotate(PI/3);
            oval(0,14,8,13,i===0?rose:white);
          }
          oval(0,0,9,9,gold);back();
        }
        box(-28,-58,56,63,teal,19);box(-22,-62,44,12,mint,4);back();
      }
      function basket(x,y,s) {
        at(x,y,s);
        arc(0,-94,107,PI,2*PI,wood,21);
        arc(0,-94,107,PI,2*PI,'#ffbd65',11);
        path('#b45c28',-132,-98,132,-98,100,0,-100,0);
        for(let j=0;j<4;j++) {
          const w=124-j*7;
          box(-w,-92+j*23,w*2,16,'#ef973b',6);
          for(let i=-4;i<=4;i++) if ((i+j)%2) box(i*w/5-11,-92+j*23,22,16,'#ffc963',4);
        }
        box(-138,-110,276,23,'#da7629',10);box(-137,-111,274,13,'#ffd284',6);back();
      }
      function suitcase(x,y,s,color) {
        at(x,y,s);
        box(-24,-101,48,31,null,9,navy,9);
        box(-86,-81,172,94,'#613645',16);box(-86,-86,172,90,color,15);
        box(-72,-78,144,6,'#ffffff54',3);
        for(const j of [-1,1]) {
          box(51*j-9,-86,18,90,wood,4);box(51*j-11,-50,22,19,gold,5);
        }
        box(-15,-50,30,17,cream,5);back();
      }

      // Breakfast on the terrace.
      function breakfast() {
        shadow(646,485,310);
        if(index%3!==1)for(let j=0;j<2;j++) balloon(863+j*65,172+j*39,1.16,j?gold:accent);
        box(638,80,19,336,wood,8);
        const roof=grad(0,64,0,194,'#9cf4d8',mint,teal);
        for(let j=0;j<9;j++) {
          const x=345+j*67;
          path(j%2?cream:roof,647,58,x,182,x+68,182);
          box(x,178,67,30,j%2?cream:teal,14);
        }
        oval(647,55,16,16,gold);
        for (const x of [440,839]) {
          box(x-57,265,114,146,'#965035',26);
          box(x-47,276,94,117,'#ffc160',21);
          for(const dx of [-45,45])box(x+dx-8,377,16,100,wood,6);
          box(x-62,393,124,21,'#ed8431',9);
        }
        for(const x of [482,797])box(x,360,28,126,wood,9);
        box(374,333,542,93,'#e5754a',20);
        box(374,323,542,87,grad(0,320,0,411,white,'#ffe5bb'),18);
        for(let i=0;i<14;i++)oval(396+i*38,394,6,6,accent);
        oval(646,332,268,30,white);
        if(index%3===2)flowers(643,330,.98);
        else cake(643,330,.68);
        cup(470,336,.76,blue);
        if(index%2) flowers(838,327,.92);
        else cup(819,336,.76,accent);
        for(let i=0;i<2+index%3;i++) {
          at(570+i*56,358,.68,-.16);
          oval(0,0,45,19,'#d37b28');oval(0,-5,44,18,'#ffbf55');
          for(let j=-1;j<=1;j++)line(16*j,-15,16*j-7,-5,cream,5);
          back();
        }
      }

      // The delivery bike carries a cake in the front basket.
      function bicycle() {
        shadow(649,488,325);
        at(647+10*sin(t),372);
        for(const x of [-190,190]) {
          at(x,0,1,t*.51);
          oval(0,0,112,112,'#fffbee64',navy,20);
          oval(0,0,100,100,null,cream,8);
          for(let i=0;i<10;i++) {
            ctx.rotate(PI/5);
            line(0,0,0,-94,'#627998',3);
          }
          oval(0,-86,6,12,gold);back();
          arc(x,0,128,PI*1.16,PI*1.88,red,12);
          oval(x,0,18,18,navy);
        }
        for(const [a,b,c,d] of [[-190,0,-46,-165],[-190,0,-11,14],[-11,14,-56,-205],
           [-12,13,149,-127],[149,-127,190,0],[149,-127,-48,-159]]) {
          line(a,b,c,d,'#a8263e',20);line(a,b-3,c,d-3,red,14);
        }
        box(-118,-224,126,32,navy,15);
        box(-113,-224,113,13,'#bc5e39',6);
        line(149,-126,121,-237,navy,13);
        line(121,-237,63,-245,navy,13);line(73,-244,35,-248,wood,19);
        oval(102,-248,15,14,gold);gleam(94,-260,9);
        oval(-12,14,44,44,navy);oval(-12,14,32,32,cream);
        at(-12,14,1,t*1.4);
        line(-50,0,50,0,navy,10);
        for(const x of [-50,50]) {at(x,0,1,-t*1.4);box(-20,-6,40,12,orange,4);back()}
        back();
        if(index%2)flowers(-219,-151,1.1);
        else balloon(-214,-218,1.24,accent);
        box(-312,-150,212,11,navy,4);
        basket(214,-145,.68);
        if(index%3===1)flowers(212,-215,.92);
        else cake(213,-211,.61);
        back();
      }


      function station() {
        box(-50,417,1140,33,navy);
        for(let j=0;j<18;j++) box(j*62,421,33,28,wood,4);
        box(-50,415,1140,9,'#e0effa');box(-50,447,1140,8,'#d28e53');
        at(639+15*sin(t*.61),401);
        // A brass bell, steam whistle and three linked driving wheels.
        for(let i=0;i<5;i++) {
          const p=(t*.32+i/5)%1;
          oval(138-200*p,-209-102*p,28+p*35,24+p*23,'#fffdf1cc');
        }
        box(102,-218,61,112,navy,5);
        box(88,-227,89,24,red,7);
        box(95,-228,75,8,gold,4);
        oval(184,-109,52,78,navy);
        oval(214,-112,27,46,gold);oval(218,-112,15,31,white);
        box(-125,-190,300,148,grad(0,-190,0,-42,'#46bcbf',teal,navy),30);
        for(const x of [-35,76]) box(x,-190,15,145,gold,7);
        box(-259,-242,182,201,'#ad2d3b',11);
        box(-263,-244,185,186,red,10);
        box(-226,-211,103,94,navy,12);box(-217,-201,85,77,sky,7);
        path('#f7fffca1',-209,-201,-164,-201,-201,-124,-217,-124,-217,-173);
        box(-287,-259,235,32,navy,10);box(-282,-259,226,11,gold,4);
        box(-287,-70,532,42,'#cb3040',10);box(-288,-73,534,12,gold,6);
        for(const x of [-195,-25,148]) {
          at(x,-31,1,t*.94);
          oval(0,0,61,61,navy);oval(0,0,49,49,red);
          for(let i=0;i<8;i++){ctx.rotate(PI/4);line(0,0,0,-44,cream,5)}
          oval(0,0,16,16,gold);back();
        }
        at(18*cos(t),-31+18*sin(t));
        line(-195,0,148,0,'#b5d6e9',15);
        for(const x of [-195,-25,148])oval(x,0,8,8,white);
        back();
        path(red,217,-54,272,-55,327,14,249,14);back();
        line(919,12,919,89,navy,12);
        at(919,126);
        oval(0,0,66,66,navy);oval(0,0,56,56,white);
        for(let j=0;j<12;j++){ctx.rotate(PI/6);line(0,-42,0,-49,navy,4)}
        line(0,0,-24,-13,navy,8);line(0,0,13,-36,navy,6);
        line(0,0,43*sin(t),-43*cos(t),red,3);
        oval(0,0,7,7,red);back();
        shadow(837,513,124);
        suitcase(841,510,1.08,accent);
        if(index%3===1) suitcase(838,415,.78,gold);
        if(index%3===2) hat(838,420,.81,navy);
      }

      function ferry() {
        box(-50,315,1140,300,grad(0,315,0,585,'#7decf3','#21b3d0','#2e86cd'));
        for(let i=0;i<70;i++) {
          const x=(i*319)%1040+16*sin(t+i),y=322+i*37%263;
          line(x,y,x+12+i%6*6,y,i%2?'#b8faff':'#edfffc70',4);
        }
        at(639,396+5*sin(t*2),1,.012*cos(t*2));
        line(0,-109,0,-325,navy,9);
        path(accent,4,-322,104,-293+9*sin(t*3),4,-265);
        oval(0,-323,9,9,gold);
        for(const x of [-160,-91]) {
          box(x-19,-230,38,91,red,4);
          box(x-19,-201,38,14,white);box(x-23,-236,46,18,navy,5);
        }
        box(10,-209,189,105,cream,10);
        box(-4,-219,215,20,red,7);
        for(let j=0;j<3;j++)box(25+59*j,-189,48,57,navy,6);
        box(-233,-140,474,103,white,13);
        box(-240,-147,485,18,gold,8);
        for(let i=0;i<8;i++) {
          box(-205+54*i,-113,39,46,navy,8);
          box(-199+54*i,-109,26,29,sky,5);
        }
        path(navy,-310,-57,321,-57,248,51,-260,51);
        path(red,-310,-56,318,-56,296,-19,-295,-19);
        for(let j=0;j<7;j++) oval(j*65-186,14,17,17,sky,white,6);
        for(const x of [-241,250]) {
          at(x,-59,.94,t*.15);
          oval(0,0,38,38,null,white,19);
          for(let j=0;j<4;j++){ctx.rotate(PI/2);arc(0,0,38,-.29,.29,red,20)}
          back();
        }
        for(let j=0;j<31;j++)oval(-272+j*18,51+sin(t*4+j)*4,14,7,'#e7ffffdc');
        back();
        // Mooring posts and gulls.
        path('#bb6a38',-50,490,513,490,653,615,-50,615);
        for(let j=0;j<5;j++)box(-50,491+j*26,569+j*31,22,'#f9bd6f',4);
        for(const x of [356,462]){
          box(x,439,37,92,wood,8);oval(x+18,439,19,7,'#ffc771');
          for(let y=453;y<482;y+=9)box(x-4,y,45,8,cream,4);
        }
        if(index%3===1)hat(420,433,.71,navy);
        if(index%3===2)suitcase(390,484,.86,accent);
        for(let j=0;j<2+index%3;j++){
          at(367+j*46,120+40*sin(j*6+t),.8+j*.07);
          for(const side of [-1,1])line(0,0,side*20,-11-7*sin(t*4+j),navy,4);
          back();
        }
      }

      function piano() {
        box(566,171,353,270,'#fac46a',10);
        path('#d74635',510,201,740,59,969,201);
        path('#ffeece',566,199,740,92,915,199);
        box(815,219,86,194,teal,9);
        box(828,229,60,66,sky,5);oval(881,327,6,6,gold);
        at(627,479);
        shadow(0,0,282);
        for(const x of [-180,180])oval(x,0,20,20,gold,navy,8);
        box(-228,-277,456,268,'#112340',17);
        box(-225,-275,450,240,grad(-221,0,225,0,'#234382',blue,'#153469'),15);
        box(-240,-289,480,26,navy,10);box(-234,-284,469,7,gold,4);
        box(-198,-237,396,85,navy,9,gold,4);
        for(let k=0;k<5;k++)star(k*56-112,-197,k===2?23:12,gold);
        box(-245,-145,490,75,navy,7);
        const pressed=(Math.floor(t*4)+index*3)%17;
        for(let j=0;j<17;j++) {
          const x=-229+j*27;
          box(x,-138,25,j===pressed?47:56,j===pressed?gold:white,3);
          if(j%7!==2&&j%7!==6&&j<16)box(x+18,-138,16,33,navy,3);
        }
        for(const x of [-213,213])box(x,-74,30,69,navy,7);
        for(const x of [-28,0,28])box(x-9,-42,18,40,gold,7);
        if(index%3===1) suitcase(-147,-289,.85,accent);
        else flowers(-147,-289,.89);
        for(let j=0;j<3;j++) {
          const x=-35+62*j,y=-322-30*sin(t*2+j);
          at(x,y,1,.1*sin(t*2+j));
          const color=[accent,navy,teal][j];
          oval(0,0,15,10,color);line(11,1,11,-53,color,7);line(11,-53,29,-41,color,7);back();
        }
        back();
        line(917,256,917,471,wood,15);
        at(917,276,.79);ctx.scale(index%2?-1:1,1);
        path(red,-72,-21,39,-21,39,-38,91,0,39,38,39,21,-72,21);
        oval(0,0,6,6,cream);back();
      }


      function picnic() {
        box(-50,371,1140,244,grad(0,370,0,585,'#99cf50','#59b267'));
        for(let i=0;i<96;i++){
          const x=i*391%1040,y=378+i*27%206;
          oval(x,y,6,4,i%3?cream:gold);
        }
        // Perspective checks on the picnic blanket.
        for(let j=0;j<6;j++)for(let i=0;i<11;i++){
          const u=(i-5.5),a=43+j*5,b=a+5,y=386+28*j;
          path([cream,'#ffb49f','#f35c57'][i%2+j%2],650+u*a,y,650+(u+1)*a+1,y,650+(u+1)*b+1,y+29,650+u*b,y+29);
        }
        shadow(660,429,222);
        basket(665,422,1.43);
        for(let i=0;i<2;i++) {
          at(570+i*48,290,1,-.49+.23*i);
          box(-25,-166,50,179,grad(-25,0,25,0,orange,'#ffda74',orange),25);
          for(let j=0;j<4;j++)line(-13,-130+j*31,13,-143+j*31,cream,6);
          back();
        }
        // A bottle of lemonade and a bunch of summer fruit.
        box(704,180,44,66,teal,11);box(683,215,87,85,teal,16);
        box(702,169,48,21,accent,6);box(683,225,86,57,cream,6);
        oval(727,252,20,20,gold);oval(735,233,13,5,'#479640');
        for(let i=0;i<3;i++)berry(621+i*51,252+sin(i*2)*8,2.18);
        box(479,269,380,21,'#ffbc56',8);
        cup(503,467,.98,accent);
        if(index%2)flowers(857,466,1.15);
        else {oval(792,478,111,17,white);berry(787,453,2.1);berry(829,459,1.54)}
        for(let i=0;i<2;i++) {
          at(406+i*445+31*sin(t+i),211+28*cos(t*2+i),1,.3*sin(t+i));
          for(let j of [-1,1]) {
            oval(j*15,-7,13+6*sin(t*9),19,gold);
            oval(j*13,12,10+4*sin(t*9),11,red);
          }
          line(0,-13,0,15,navy,6);back();
        }
      }

      function hat(x,y,s,color) {
        at(x,y,s,.07*sin(t));
        box(-58,-107,116,106,color,19);
        box(-59,-36,118,27,gold,4);
        oval(0,0,91,13,color);
        box(-44,-94,11,51,'#ffffff47',6);
        back();
      }
      function lost() {
        shadow(657,482,306);
        box(371,101,566,382,'#823948',18);
        box(385,112,536,348,grad(390,0,930,0,'#115d79',teal,'#065875'),14);
        for(const x of [385,714,903])box(x,111,16,337,'#cf6d3b',6);
        for(const y of [236,362])box(719,y,203,12,'#ffb751',5);
        box(345,88,614,42,'#d75933',15);box(345,83,614,26,gold,10);
        for(let i=0;i<14;i++)oval(375+42*i,96,6,6,white);
        // Stray books, a top hat and a small suitcase in the collection booth.
        if(index%3===1)cup(814,228,1.12,accent);
        else hat(814,226,.78,navy);
        for(let j=0;j<5;j++){
          const h=66+(j*71+index*3)%43;
          at(758+j*29,362,1,j===4?.18:0);
          box(-13,-h,25,h,colors[(j+index)%7],4);
          box(-12,-h+9,23,5,cream);
          box(-12,-16,23,6,cream);back();
        }
        suitcase(822,460,.91,accent);
        box(354,459,594,19,'#ffae4c',7);
        at(560,121,1,.085*sin(t*1.7));
        line(0,-6,0,46,gold,10);oval(0,76,43,44,null,white,10);
        for(let j=-1;j<=1;j++){
          at(0,91,1,j*.69+.046*sin(3*t+j));
          line(0,2,0,70,cream,6);
          const color=j===1?rose:j===0?blue:red;
          path(color,-36,88,-18,62,18,62,36,88,36,187,-36,187);
          oval(0,78,8,8,white);star(0,134,19,cream);back();
        }
        at(0,92,.84,.40*sin(t*1.1+index));
        box(-20,142,48,176,'#b96728',9);
        box(-22,138,44,173,goldMetal(),7);
        for(let y of [249,291])box(4,y,63,24,gold,5);
        oval(1,79,67,67,null,'#a9602b',34);
        oval(0,73,68,68,null,gold,30);
        oval(0,73,76,76,null,'#fff091',6);gleam(-55,31,20);
        back();back();
        if(index%2) flowers(916,493,.89);
      }

      function cloakroom() {
        shadow(660,493,315);
        box(376,83,554,370,grad(360,0,944,0,'#631f5a','#c45874','#671c54'),12);
        for(let j=0;j<12;j++)box(378+j*46,84,42,360,'#4e166733',14);
        for(const side of [-1,1]){
          at(650+side*234,70);ctx.scale(-side,1);
          for(let j=0;j<3;j++){
            const x=-74+j*30;
            path(j%2?red:'#d62b48',x,0,x+94,0,x+41,223,x+77,388,x-4,388,x+14,220);
          }
          box(-57,211,120,24,gold,10);back();
        }
        box(334,54,631,60,plum,22);box(333,47,630,55,red,22);
        for(let i=0;i<15;i++)oval(369+i*40,74,8,8,cream);
        for(let x of [457,849]) {
          box(x-8,132,16,351,gold,6);
          box(x-56,472,112,18,orange,7);
        }
        box(409,136,486,13,gold,6);
        for(let i=0;i<2;i++) {
          at(553+i*193,161,1,.035*sin(t*2+i));
          arc(0,-9,13,PI,2*PI+.3,cream,6);
          line(12,-7,0,18,cream,5);
          for(let j of [-1,1])line(0,18,j*62,50,wood,12);
          // The second coat becomes a dotted silhouette at each turn.
          ctx.save();
          const color=i?mint:index%2?lilac:blue;
          ctx.globalAlpha=i ? .24+.31*(1+sin(t*2+index)) : 1;
          const outline=new Path2D('M-24 21 L-68 43 L-92 166 L-62 174 L-44 94 L-65 248 L65 248 L44 94 L62 174 L92 166 L68 43 L24 21Z');
          ctx.fillStyle=color;ctx.fill(outline);
          path(cream,-26,20,0,73,26,20,40,48,0,94,-40,48);
          line(0,94,0,244,'#19356077',4);
          for(let j=0;j<4;j++)oval(10,100+j*38,6,6,gold);
          box(-49,140,98,15,navy);
          box(-14,138,28,18,null,3,gold,5);
          ctx.restore();
          if(i){ctx.setLineDash([9,8]);ctx.strokeStyle=cream;ctx.lineWidth=4;ctx.stroke(outline);ctx.setLineDash([]);gleam(72,77,19);gleam(-50,212,17)}
          back();
        }
        if(index%3===1)suitcase(874,477,.87,accent);
        else hat(875,471,.94,navy);
      }

      // Alternate camera angles leave Liv room to point towards each exhibit.
      const flip=chapter<11 && index%2;
      if(flip){ctx.translate(1040,0);ctx.scale(-1,1)}
      at(644,292,chapter>=11 ? 1 : index%3===2 ? 1.09 : index%3===1 ? .95 : 1);
      ctx.translate(-644,-292);
      const draw=[breakfast,bicycle,station,ferry,piano,picnic,lost,cloakroom][chapter-3];
      if (chapter>=11) journeyScene.exhibit(ctx,art,chapter,index,t,won,choice);
      else draw();
      back();
      if(img.naturalWidth) {
        const i=Math.min(19,Math.floor(t*10));
        const h=pose==='cat'?375:index===0?541:index%3===2?462:510, w=h*474/345;
        const x=pose==='cat'?-15:230-w/2, y=pose==='cat'?557-h:586-h;
        ctx.drawImage(img,i%5*474,Math.floor(i/5)*345,474,345,x,y,w,h);
      }
      if(won) {
        for(let i=0;i<33;i++){
          at((i*379)%1040,(i*161+t*76)%520,1,i+3*t);
          box(-5,-10,10,20,colors[i%7],3);back();
        }
        gleam(370,169,27);gleam(82,395,21);
      }
    });
    ctx.restore();
  }
  return scene;
})();


// Draw the festival behind the film’s own walking actors and animated props.
// Keep distant scenery steady while the camera pans across the stage.
function stageJourney({B,set}) {
  B.$('people').style.filter='saturate(1.32) brightness(1.08)';
  set.use('a1').drawBackdrop=({c},{W,H,gy,dpr},time,world)=>{
    c.save();
    const scale=gy/430;
    c.setTransform(dpr*W/1040,0,0,dpr*scale,0,0);
    c.fillStyle='#f7bb7e';
    c.fillRect(0,0,1040,H/scale);
    Stage.fairground(c,time,({box,line,grad,path,oval,star})=>{
      // The festival tent doubles as a breakfast room and theatre lobby.
      if (world==='breakfast'||world==='cloakroom') {
        const show=world==='cloakroom';
        const dark=show?'#69264e':'#087f84', light=show?'#a93d62':'#22b0a3';
        box(0,0,1040,385,show?grad(0,0,0,360,'#4c2149','#a74264'):grad(0,0,0,330,'#ffcf8b','#fff7d9'));
        for(let x=0;x<1040;x+=40) {
          if (show) box(x,0,23,385,'#ffbacc17');
          box(x,275,40,110,x%80?light:dark);
        }
        box(0,271,1040,9,'#ffbd51');
        box(0,376,1040,10,dark);
        if (!show) {
          for(const x of [64,776]) {
            box(x,86,200,181,'#b86534',12);
            box(x+8,94,184,165,'#89dcff',7);
            path('#6eb4bc',x+8,211,x+74,127,x+192,221,x+192,259,x+8,259);
            path('#fff',x+40,170,x+74,127,x+110,156,x+76,151,x+68,165);
            box(x+8,227,184,32,'#76be64');
            line(x+100,94,x+100,260,'#fff7dc',8);
            line(x+10,180,x+190,180,'#fff7dc',8);
            box(x-7,254,214,14,'#ef9354',5);
          }
        }
        for(let i=0;i<13;i++) {
          const x=i*80;
          box(x,0,80,show?59:46,show?'#d93552':i%2?'#fff4db':'#fa5b40',15);
          if (show) {
            oval(x+40,28,14,14,'#ffd973');
            oval(x+40,28,9,9,'#fff7e1');
            star(x+38,89+21*Math.sin(i*2),i%2?6:11,'#ffd875');
          } else {
            const y=49+37*Math.sin(i*Math.PI/12);
            line(x,y,x+80,49+37*Math.sin((i+1)*Math.PI/12),'#89532e',2);
            path(['#ee5248','#ffc139','#149c96','#4873cf'][i%4],x+15,y,x+65,y+3,x+40+3*Math.sin(time+i),y+39);
          }
        }
      } else if (world==='ferry') {
        box(0,283,1040,114,grad(0,280,0,395,'#7ee6e3','#299dda'));
        for (let i=0;i<32;i++) {
          const x=(i*187)%1013, y=300+(i*41)%86+2*Math.sin(time+i);
          line(x,y,x+32,y,'#d9fff7aa',3);
        }
      }
      // A level deck keeps feet, wheels and chair legs on the same plane.
      box(0,386,1040,Math.max(200,H/scale-386),grad(0,380,0,584,'#ffce90','#e49055'));
      for(let i=-6;i<=6;i++) line(520+i*90,386,520+i*128,595,'#9e582940',2);
      for(let y=386;y<590;y+=44) line(0,y,1040,y,'#9e582950',2);
    });
    c.restore();
  };
}
