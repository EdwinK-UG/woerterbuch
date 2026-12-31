// The little stage beside Liv uses the same prop drawings as the A1 films.
// All dimensions outside a prop's own coordinate system are in the 1040×585 frame.
import {a1Art30} from '../a1/drawing.js?v=3';

const {sin,cos,PI}=Math;
const ink='#20325d', cream='#fff9df', red='#fa5141', yellow='#ffbd29',
  blue='#365bd5', aqua='#078e90', purple='#8442aa', green='#30856d';
const themes=[aqua,red,blue,purple,green,blue,purple,red,aqua,blue];
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};

// Each pair is a contrast the child can try without being scored.
export const discoveries={
  11:['ein Koffer','a suitcase','kein Koffer','no suitcase'],
  12:['der Schuh','the shoe','der Schuhladen','the shoe shop'],
  13:['den Bäcker','the baker in the picture','den Maler','the painter in the picture'],
  14:['der Schal','the scarf','mit der Bahn','by train'],
  15:['meine Socke','my sock','meine Socken','my socks'],
  16:['welcher Bus?','which bus?','dieser Bus!','this bus!'],
  17:['Ich rufe ihn an.','I call him.','Ich helfe ihm.','I help him.'],
  18:['Ich kann brüllen.','I can roar.','Ich muss den Mond halten.','I must hold the moon.'],
  19:['Ich kann spielen.','I can play.','Ich möchte Tee.','I would like tea.'],
  20:['Du musst nicht.','You don’t have to.','Du darfst nicht.','You mustn’t.'],
  21:['anrufen','to phone','Ich rufe Opa an.','I call Grandpa.'],
  22:['Das Licht ist aus.','The light is off.','Das Licht ist an.','The light is on.'],
  23:['Warte!','Wait! (one friend)','Wartet!','Wait! (a group)'],
  24:['am Freitag','on Friday','um zwölf Uhr','at twelve o’clock'],
  25:['zu meiner Tante','to my aunt’s','von meiner Tante','from my aunt’s'],
  26:['um den See','around the lake','durch den Tunnel','through the tunnel'],
  27:['auf dem Stuhl','on the chair','unter dem Stuhl','under the chair'],
  28:['Ich bin zehn.','I am ten.','Ich war zehn.','I was ten.'],
  29:['Ich esse Pizza.','I am eating pizza.','Ich habe Pizza gegessen.','I ate pizza.'],
  30:['rot oder blau?','red or blue?','rot und blau','red and blue']
};

export function exhibit(ctx,art,n,k,t,won,choice) {
  const p=a1Art30(ctx),{at,back,box,oval,line,grad,path,star,text,label}=art;
  // Reuse the appropriate side of the opening contrast for each short.
  const second={
    11:[2,4],12:[6,7],13:[5],14:[2,3,4,6],15:[2],16:[2,7],17:[2],
    18:[1,2,6],19:[6],20:[2],21:[1],22:[1,6],23:[2,6],24:[3,4,5],
    25:[3,4],26:[3],27:[2],28:[2,3,4,5,6,7],29:[1,3],30:[1,6]
  };
  const alt=choice===1 || (choice==null && second[n].includes(k));
  const hue=themes[n%10], night=[17,18,19,20,22,24,30].includes(n);
  const step=ease(t/1.45), turn=PI*2*step;
  const prop=(x,y,s,fn,angle=0)=>p.at(x,y,s,fn,angle);
  // Keep a planted paw stationary for the supporting half of each stride.
  function runningDog(distance) {
    ctx.save();ctx.beginPath();ctx.rect(-1,-1,2,.87);ctx.clip();
    p.dog(t);ctx.restore();
    p.shadow(.4);
    for(const [j,x] of [-.27,.07].entries())for(const side of [-1,1]){
      const stride=(distance*3.4+j*.31+(side+1)/4)%1;
      const swing=stride<.5?1-4*stride:4*stride-3;
      const lift=stride<.5?0:.083*sin(2*PI*(stride-.5));
      const dx=.075*swing;
      p.line(side<0?'#825937':'#bd7c45',.074,[x,-.163],[x+dx*.43,-.097],[x+dx,-.037-lift]);
    }
  }
  const shade=(x,y,w)=>oval(x,y,w,12,'#451c422b');
  const glow=(x,y)=>star(x,y,12+4*sin(t*4+x),cream);
  const sign=(s,x,y,color=ink,size=36,max=510)=>label(s,x,y,color,cream,size,max);

  // A lit proscenium, with space to the left for Liv's gestures.
  box(371,68,640,461,'#623e5144',52);
  box(365,57,640,461,hue,52,cream,9);
  box(384,77,602,418,grad(0,75,0,460,...(night?['#30275f','#67418f','#f98c73']:['#88defa','#fff0ae','#fff7d8'])),36);
  ctx.save();
  ctx.beginPath();ctx.roundRect(384,77,602,418,36);ctx.clip();
  if(night)for(let i=0;i<30;i++) {
    const x=402+(i*83)%570,y=95+(i*113)%231;
    star(x,y,3+2*sin(t*3+i),'#ffefbd');
  }
  else {
    oval(531,403,244,95,'#88cd91');oval(870,425,304,109,'#69bc89');
    oval(900,152,47,47,'#ffe681');
  }
  box(380,408,610,92,grad(0,408,0,500,'#ffe3a6','#f7a961'));
  line(380,408,990,408,cream,6);
  for(let x=403;x<=980;x+=72)line(x,411,x+(x-685)/6,500,'#ba735645',3);
  // Cut in to the thing named in a clip. Keep the same object on the
  // question screen so a child can use the visual clue before asking for help.
  const closeUp={
    bag:()=>p.bag(red), key:()=>p.key(yellow), purse:()=>p.cashPurse(step>.48),
    glass:()=>p.glass(step>.38), jacket:()=>p.jacket(blue), hammer:()=>p.hammer(),
    tee:()=>p.cup(red,true), camera:()=>p.camera(blue),
    bread:()=>p.roll(), clock:()=>p.clock(n===21?6:11,60*step,yellow),
    microphone:p.micStand, phone:()=>p.phone(()=>p.heart(),true),
    book:()=>p.book(blue,step>.37), light:()=>p.torch(t,true),
    crown:p.crown, dog:()=>p.dog(t), ticket:()=>p.ticket(n===16?'Zoo':'Kino',.8,cream),
    picture:()=>p.frame(0,0,.73,.69,()=>p.cat(-.02,-.12,1.05,t)),
    glasses:()=>p.glasses(0,-.13,1.33),
    pizza:()=>p.pizza(0,-.18,1), car:()=>p.car(yellow),
    booth:()=>p.house(red), train:()=>p.train(blue,step*6)
  };
  const propName={
    11:'- bag bread purse - key -',
    12:'dog bread glass purse glasses - -',
    13:'- - picture picture - picture -',
    14:'- - train - car - -',
    15:'- - jacket hammer bag bag bag',
    16:'- - ticket ticket - - -',
    17:'- - microphone microphone - dog -',
    18:'- - - camera crown - phone',
    19:'- - clock - purse tee camera',
    20:'- - light book bag - -',
    21:'- clock clock bread - - purse',
    22:'- - ticket ticket jacket - -',
    23:'- - - - - - phone',
    24:'- - clock bread clock - bread',
    25:'- - - - bread - clock',
    26:'dog - - glasses - - clock',
    27:'- - - picture - - -',
    28:'- clock key bread - - -',
    29:'- pizza - book bread phone dog',
    30:'camera - - - - - booth'
  }[n].split(' ')[k-1];
  const focus=closeUp[propName];
  if (focus) {
    const size={microphone:279,train:209,glasses:524,bread:649,car:351,booth:382,glass:541,
      tee:562,camera:523,purse:543,ticket:554,picture:413,phone:456,dog:464}[propName]||422;
    const x=685-112*(1-step);
    if (propName==='ticket'&&k===4)for(let i=0;i<2;i++)prop(x-45+i*26,336+i*47,size,focus);
    shade(x,435,Math.min(220,size*.38));
    prop(x,431,size,focus);
    if(propName==='camera'&&t>.78&&t<1.2)star(x+size*.18,431-size*.331,53*sin((t-.78)*PI/.42),cream);
    if(propName==='key'||propName==='glasses')glow(x+83,331);
  } else switch(n){
    case 11: {
      if(k===1) {
        // The film supplies a rabbit head for peeking out of the case.
        // Keep its shoulders and paws planted here in the full-body view.
        shade(686,430,92);
        oval(748,397,26,24,cream);
        oval(686,377,61,55,'#d6bda5');
        oval(686,379,46,49,'#ede0d2');
        for(const x of [644,728])oval(x,421,34,15,cream);
        prop(686,430,440,()=>p.rabbit(t));
        if(step<.9)text('Z z z',805,162-42*step,44,ink);
        else star(797,171,28,cream);
        break;
      }
      const x=690-((1-step)*206);
      shade(680,435,193);
      if(alt) {
        prop(659,431,345,()=>p.basket(false));
        prop(837,459,217,()=>p.shoe());
      } else {
        prop(x,431,421,()=>p.luggage20(step>.35,k%2?blue:red));
        if(step>.35)prop(x,282,217,()=>p.shoe(),-.08);
      }

      break;
    }
    case 12: {
      if(k===7){
        for(const x of [535,829]){
          prop(x,429,341,()=>p.house(yellow));
          prop(x,353,151,()=>p.shoe());
          sign('Schuhladen',x,135,blue,29);
        }
        break;
      }
      const w=(alt||k)?1:step;
      box(458,192,457,240,'#ffc056',13);
      box(483,229,254,170,'#40899b',9,cream,12);box(764,226,130,205,aqua,8);
      oval(867,335,10,10,yellow);
      for(let i=0;i<10;i++)box(431+i*51,161,51,91,(i%2)?cream:red,17);
      prop(610,386,289,()=>p.shoe());
      if(!alt || step<1)sign('Schuh',533+69*w,137,blue,41);
      if(alt && step<1)sign('laden',839-69*step,137,aqua,41);
      if(alt && step===1)sign('Schuhladen',685,137,aqua,41);
      break;
    }
    case 13: {
      const swap=alt||k===5;
      for(const [j,name] of (swap?['Bäcker','Maler']:['Maler','Bäcker']).entries()){
        const x=536+294*j;
        prop(x,430,273,()=>p.easel());
        prop(x,368,292,()=>p.portrait(name,j?blue:red,j?Math.ceil(10*step):10));
        sign((j?'den ':'der ')+name,x,405,j?blue:aqua,30);
      }
      break;
    }
    case 14: {
      const x=702-(1-step)*264;
      line(380,433,999,433,ink,8);
      prop(x,430,213,()=>p.train(alt?aqua:blue,step*8));
      if(alt)prop(x-17,410,194,()=>p.scarf(-.34,-.54,.41,-.20,.11,red,.09,t));
      else {
        line(499,185,877,185,ink,12);
        prop(681,192,340,()=>p.scarf(-.34,-.02,.42,.27,.18,red,.09,t));
        oval(565,188,15,15,yellow);
      }
      break;
    }
    case 15: {
      if(k===2){
        prop(545,424,340,()=>p.shoe());
        prop(932-116*step,424,340,()=>p.shoe());
        break;
      }
      prop(852,428,228,()=>p.tent(aqua,step));
      line(393,170,995,151,ink,6);
      const count=alt?2:1;
      for(let i=0;i<count;i++) {
        const x=554+i*168,y=165-5*i;
        at(x,y,1,.18*sin(t*4+i));prop(0,221,411,()=>p.sock(i?blue:red));back();
        box(x-10,y-21,20,49,yellow,6,ink,3);
      }
      break;
    }
    case 16: {
      for(let i=0;i<44;i++){
        const x=397+(i*73)%601,y=(i*137+t*249)%360+70;
        line(x,y,x-6,y+16,'#fff9',3);
      }
      box(384,356,602,93,'#506e87');
      for(let i=0;i<8;i++)box(401+i*84,438,46,6,cream);
      prop(815,316,175,()=>p.bus('Flughafen',0,yellow));
      const x=584+106*step;
      prop(x,426,270,()=>p.bus('Zoo',step*5,yellow));
      if(alt)path(red,x-28,149,x+28,149,x,199);
      else sign('?',x,158,ink,40);
      break;
    }
    case 17: {
      const call=!alt;
      prop(839,426,259,()=>p.micStand());
      prop(599,431,397,()=>p.phone(()=>p.label(call?'Anton':'→',0,-.35,.19),true),call?.022*sin(37*t):0);
      if(call)for(let i=0;i<3;i++){
        ctx.beginPath();ctx.arc(641,266,65+i*22+5*sin(t*5),-.71,.71);
        ctx.strokeStyle=yellow;ctx.lineWidth=9;ctx.stroke();
      }
      else sign('Schule →',755,149,aqua);
      break;
    }
    case 18: {
      box(382,76,610,48,red);
      for(let x=402;x<990;x+=48)oval(x,98,10,10,cream);
      const y=286+18*sin(2*t);
      if(alt)line(808,408,808,y-75,ink,15);
      else line(808,120,808,y-130,cream,3);
      prop(808,y,235,()=>p.moon(t));
      line(576,439,576,334,ink,14);
      prop(576,428,309,()=>p.dragon(t,!alt));
      box(379,393,612,65,red);box(380,389,611,16,yellow);
      break;
    }
    case 19: {
      if(k===1 || k===4){
        prop(682,302,150,()=>p.piano());
        for(let i=0;i<(k===1?1:2);i++)prop(570+i*234,437,245,()=>p.chair(blue));
        break;
      }
      prop(658,428,254,()=>p.piano());
      if(alt)prop(763,174,225,()=>p.cup(red,true));
      else for(let i=0;i<3;i++)text('♪',549+i*121,126+20*sin(5*t+i),59,yellow);
      break;
    }
    case 20: {
      if(alt) {
        prop(686,420,335,()=>p.tent(aqua,step));
        oval(686,303,149,149,null,red,20);
        line(582,198,790,406,red,19);
      } else {
        prop(710,417,491,()=>p.pillow(cream));
        for(let i=0;i<2;i++)sign(i?'✓':'?',585+i*185,174,i?green:blue,46);
      }
      prop(476,434,330,()=>p.torch(t,true));
      break;
    }
    case 21: {
      prop(677,430,341,()=>p.phone(()=>p.label('Opa',0,-.35,.24),true),.023*sin(t*26));
      if(!alt)sign('anrufen',681,155,blue,42);
      else {
        sign('Ich rufe',525,145,blue,41);
        sign('Opa',729,145,aqua,41);
        sign('an',572+step*320,216-71*step*step,red,41);
      }
      break;
    }
    case 22: {
      if(k===2){
        box(554,120,260,312,ink,8,cream,9);
        const width=18+242*step;
        box(554,120,width,312,aqua,8);
        oval(554+width*.83,287,13,13,yellow);
        break;
      }
      box(477,172,413,252,ink,21,cream,8);
      box(496,192,375,211,alt?cream:'#131e4e',8);
      if(alt)path('#ffefaa70',471,370,809,202,809,397);
      prop(687,433,310,()=>p.reel(0,-.41,.288,alt?t:0,red));
      for(let i=0;i<7;i++)oval(514+57*i,138,12,12,alt?yellow:'#493868');
      break;
    }
    case 23: {
      const count=alt?2:1;
      for(let i=0;i<count;i++) {
        const x=(count===2?553+i*240:674)+39*sin(t*2+i),y=214+16*cos(3*t+i);
        const base=count===2?516+i*256:597;
        line(base,432,x,y,ink,3);
        prop(x,y,205,()=>p.kite(0,0,1,i?blue:red,.19*sin(t+i)));
        oval(base,429,40,16,ink);box(base-24,381,48,48,yellow,9);
        art.person(k===3?'berger':i?'c02':'mia',base+91,440,k===3?228:193,'wave',t);
      }
      break;
    }
    case 24: {
      prop(570,399,312,()=>p.calendar(0,0,.86,.89,'Juni','4',red));
      prop(844,364,379,()=>p.clock(11,60*step,yellow));
      for(let i=0;i<3;i++)prop(686+i*99,438,309,()=>p.roll());
      if(alt)sign('12:00',838,137,ink,36);
      else sign('Freitag',579,349,ink,33);
      break;
    }
    case 25: {
      if(k===6){
        prop(524+208*step,430,236,()=>p.bus('Wien',step*9,yellow));
        break;
      }
      prop(535,420,318,()=>p.house(yellow));
      prop(859,420,304,()=>p.house(red));
      if(k===1){
        art.person('mia',787,433,197,'wave',t);
        sign('Tante',878,180,purple,30);
        break;
      }
      const x=530+330*(alt?1-step:step);
      const arrow=alt?-1:1;
      line(683-60*arrow,251,683+60*arrow,251,ink,9);
      path(ink,683+80*arrow,251,683+52*arrow,229,683+52*arrow,273);
      prop(x,230-53*sin(PI*step),238,()=>p.envelope(0,0,.62,.37),.13*sin(turn));
      sign('Tante',856,431,purple,30);
      break;
    }
    case 26: {
      if(k===5){
        for(let i=0;i<5;i++)box(769+i*39,201,32,230,'#965332',5);
        for(const y of [243,355])box(756,y,212,29,'#b56d38',5);
        const hit=Math.min(1,t/.95),bounce=ease((t-.95)/.86);
        const x=457+260*hit-134*bounce,y=390-135*hit-79*sin(hit*PI)+135*bounce-63*sin(bounce*PI);
        shade(x,431,47);
        oval(x,y,40,40,red,cream,5);
        line(x-12,y-18,x+13,y+18,cream,8);
        break;
      }
      if(alt) {
        box(563,177,260,252,'#bb724c',109);box(608,222,170,207,ink,81);
        box(563,359,45,72,'#bb724c');box(778,359,45,72,'#bb724c');
        prop(698,319+111*step,137+230*step,()=>runningDog(step*2));
      } else {
        oval(686,345,165,64,'#2ea9cd',cream,8);
        line(609,327,648,327,cream,5);line(703,356,748,356,cream,5);
        const x=684-203*cos(turn),y=341-101*sin(turn);
        at(x,y,1);ctx.scale(sin(turn)<0?-1:1,1);
        prop(0,0,202-37*sin(turn),()=>runningDog(5*step));back();
      }
      break;
    }
    case 27: {
      const cat=(x,y,size,pose='sit')=>prop(x,y,size,()=>p.cat(0,0,1,t,pose,'#ed8734'));
      if(k===1) {
        prop(685,426,318,()=>p.chair(blue));
        box(504,196,370,17,'#99573d',6);
        for(const x of [546,819])path(ink,x,213,x+37,213,x,249);
        cat(640+29*step,196,284);
        break;
      }
      if(k===2||k===7){
        const bed=k===2;
        box(462,bed?225:143,457,151,aqua,26);
        for(const x of [473,876])box(x,275,32,158,ink,6);
        box(455,279,462,36,blue,16);
        if(bed)prop(541,250,171,()=>p.pillow(cream));
        cat(631+51*step,bed?428:275,340,'curl');
        break;
      }
      if(k===3) {
        box(498,266,378,166,'#945339',9);
        cat(642,415-104*step,413);
        box(498,308,378,126,'#cb8649',8,ink,6);
        box(481,288,412,35,'#f2b344',6,ink,6);
        break;
      }
      if(k===5 || k===6) {
        if(k===5)art.person('mia',534,436,300,'wave',t);
        else for(const x of [479,888])for(let i=0;i<3;i++)prop(x,423-i*91,222,()=>p.book([aqua,red,blue][i]));
        cat(k===5?759:638,427,354);
        break;
      }
      box(539,149,291,123,blue,24,ink,9);
      for(const x of [553,818])line(x,244,x,430,ink,29);
      box(511,267,353,33,'#df7950',13,ink,8);
      const end=alt?427:267,x=448+(661-448)*step,y=429+(end-429)*step-(alt?0:103*sin(PI*step));
      prop(x,y,360,()=>p.cat(0,0,1,t,alt?'curl':step<1?'jump':'sit','#ed8734'));
      break;
    }
    case 28: {
      box(459,118,452,316,alt?'#9e7164':aqua,21,ink,7);
      for(let i=0;i<3;i++)box(497,170+i*33,111,13,ink,6);
      sign('7',772,179,ink,39);
      at(683,136,1,.17*sin(4*t));prop(0,226,453,()=>p.medal(0,0,1));back();
      oval(683,136,16,16,cream);
      sign(alt?'damals':'heute',804,385,ink,32);
      art.person(alt?'c02':'mia',526,439,274,'wave',t);
      break;
    }
    case 29: {
      prop(696,370,657,()=>p.plate());
      if(!alt)prop(696,356,533,()=>p.pizza(0,0,1));
      else for(const x of [595,656,721,800])oval(x,352+17*sin(x),8,5,'#c8803a');
      sign(alt?'gestern':'jetzt',684,137,blue,42);
      break;
    }
    case 30: {
      prop(675,416,358,()=>p.camera());
      line(451,203,947,203,ink,7);
      prop(552,423,274,()=>p.scarf(-.38,-.75,-.09,-.03,.21,red,.11,t));
      prop(842,423,274,()=>p.scarf(.19,-.75,-.19,-.03,.21,blue,.11,t));
      for(const x of [448,894])box(x-9,181,18,57,yellow,5);
      if(alt||step<.5)glow(524,187);
      if(alt||step>=.5)glow(866,187);
      const joiner=k===2||k===3?'≠':k===5?'→':alt?'+':'?';
      sign(joiner,679,165,ink,44);
      break;
    }
  }
  ctx.restore();
  const word=k===0 ? discoveries[n][alt?2:0] : k===8 ? 'Play along' :
    (won ? LIV_UNITS[n].clips[k-1][5].split('|')[0] : LIV_UNITS[n].clips[k-1][0]);
  sign(word,685,491,won?green:ink,39,552);
}
