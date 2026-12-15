// The five paintings of the Gilded Lens atelier.
// Every scene is drawn twice from the same code: variant 0 is the original,
// variant 1 is the copy, and each listed difference flips exactly one detail
// between them. Coordinates live in a 620x500 panel space.
export const PW = 620, PH = 500;

export const SCENES = [
  { id:'harbor', title:'Harbor at Dawn', sub:'Painting I · the fishing fleet wakes', diffs:[
    {id:'sail', x:302,y:292,r:46,label:'the sail stripe changed colour'},
    {id:'lantern', x:88,y:348,r:34,label:'the dock lantern vanished'},
    {id:'bird', x:492,y:74,r:34,label:'an extra gull joined the flock'},
    {id:'lamp-room', x:548,y:178,r:32,label:'the lighthouse lamp went dark'},
    {id:'buoy', x:438,y:432,r:34,label:'the buoy was repainted violet'},
    {id:'cat', x:150,y:428,r:36,label:'the crate cat slipped away'},
    {id:'flag', x:176,y:196,r:32,label:'the rooftop flag is missing'},
    {id:'cloud', x:386,y:84,r:42,label:'a small cloud drifted off'},
  ]},
  { id:'cabin', title:'Pine Hollow Cabin', sub:'Painting II · supper smoke & fireflies', diffs:[
    {id:'smoke', x:408,y:118,r:40,label:'the chimney smoke stopped'},
    {id:'curtain', x:318,y:268,r:36,label:'the curtains turned plum'},
    {id:'mushroom', x:96,y:436,r:36,label:'a third toadstool sprouted'},
    {id:'owl', x:528,y:210,r:36,label:'the owl left its branch'},
    {id:'rabbit', x:452,y:428,r:36,label:'the rabbit hid in the grass'},
    {id:'wreath', x:238,y:300,r:32,label:'the door wreath is gone'},
    {id:'porch', x:168,y:318,r:32,label:'the porch lantern went out'},
    {id:'flowers', x:540,y:442,r:38,label:'the foxgloves turned blue'},
  ]},
  { id:'market', title:'Market Lane', sub:'Painting III · bunting, bread & balloons', diffs:[
    {id:'awning', x:150,y:218,r:46,label:'the awning stripes turned teal'},
    {id:'sign', x:452,y:150,r:52,label:'the bakery sign lost a letter'},
    {id:'balloon', x:570,y:82,r:40,label:'one balloon turned green'},
    {id:'window-cat', x:318,y:196,r:34,label:'the window cat wandered off'},
    {id:'fruit', x:66,y:358,r:42,label:'the apples became oranges'},
    {id:'clock', x:318,y:92,r:36,label:'the tower clock tells a new time'},
    {id:'bunting', x:250,y:150,r:38,label:'a bunting flag is missing'},
    {id:'basket', x:478,y:420,r:40,label:'the bicycle basket lost its flowers'},
    {id:'bulb', x:392,y:236,r:30,label:'one festoon bulb went dark'},
  ]},
  { id:'observatory', title:'The Observatory', sub:'Painting IV · a very clear night', diffs:[
    {id:'telescope', x:330,y:250,r:48,label:'the telescope band turned gold'},
    {id:'ring', x:112,y:104,r:44,label:'the ringed planet lost its ring'},
    {id:'star', x:470,y:86,r:34,label:'a new star joined the constellation'},
    {id:'dome-window', x:196,y:318,r:34,label:'the dome window went dark'},
    {id:'comet', x:520,y:196,r:44,label:'the comet tail faded away'},
    {id:'roof-cat', x:452,y:330,r:36,label:'the roof cat slipped inside'},
    {id:'moon', x:548,y:64,r:38,label:'the crescent moon flipped'},
    {id:'lantern', x:96,y:430,r:34,label:'the path lantern turned rose'},
  ]},
  { id:'garden', title:'Garden Tea Party', sub:'Painting V · cake at four o’clock', diffs:[
    {id:'teapot', x:286,y:356,r:38,label:'the teapot turned mint'},
    {id:'cherry', x:368,y:330,r:32,label:'the cake cherry was eaten'},
    {id:'butterfly', x:120,y:150,r:36,label:'the butterfly turned violet'},
    {id:'roses', x:84,y:392,r:42,label:'the roses turned apricot'},
    {id:'birdhouse', x:526,y:190,r:38,label:'the birdhouse bird flew off'},
    {id:'umbrella', x:452,y:250,r:50,label:'the parasol stripes turned plum'},
    {id:'under-cat', x:330,y:442,r:38,label:'the cat under the table left'},
    {id:'duck', x:150,y:452,r:38,label:'a duck paddled into the pond'},
  ]},
];

// ---------- little painting helpers ----------
function grad(c,x,y,w,h,stops){const g=c.createLinearGradient(x,y,x,y+h);for(const[o,col]of stops)g.addColorStop(o,col);c.fillStyle=g;c.fillRect(x,y,w,h);}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function ell(c,x,y,rx,ry,col,rot=0){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill();}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function rr(c,x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();}
function tri(c,x1,y1,x2,y2,x3,y3,col){c.fillStyle=col;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();c.fill();}
function line(c,x1,y1,x2,y2,col,w=3){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function cloud(c,x,y,s,col){ell(c,x,y,44*s,17*s,col);ell(c,x-28*s,y+5*s,30*s,13*s,col);ell(c,x+30*s,y+5*s,32*s,14*s,col);ell(c,x+2*s,y-11*s,28*s,15*s,col);}
function bird(c,x,y,s,col){c.strokeStyle=col;c.lineWidth=3*s;c.lineCap='round';c.beginPath();c.arc(x-9*s,y,9*s,Math.PI*1.15,Math.PI*1.95);c.stroke();c.beginPath();c.arc(x+9*s,y,9*s,Math.PI*1.05,Math.PI*1.85);c.stroke();}
function pine(c,x,y,s,dark='#1e4d3a',light='#2e6b4c'){rect(c,x-4*s,y-26*s,8*s,28*s,'#5a3d26');tri(c,x,y-118*s,x-34*s,y-52*s,x+34*s,y-52*s,dark);tri(c,x,y-96*s,x-28*s,y-34*s,x+28*s,y-34*s,light);tri(c,x,y-72*s,x-22*s,y-16*s,x+22*s,y-16*s,dark);}
function roundTree(c,x,y,s,leaf='#3d7a44',hi='#57a05a'){rect(c,x-6*s,y-52*s,12*s,54*s,'#6b4630');circ(c,x,y-84*s,42*s,leaf);circ(c,x-34*s,y-62*s,30*s,leaf);circ(c,x+34*s,y-62*s,30*s,hi);circ(c,x-12*s,y-96*s,16*s,hi);circ(c,x+18*s,y-78*s,12*s,hi);}
function cat(c,x,y,s,col='#2b2440'){ell(c,x,y,20*s,12*s,col);circ(c,x+17*s,y-9*s,10*s,col);tri(c,x+10*s,y-16*s,x+13*s,y-26*s,x+17*s,y-16*s,col);tri(c,x+19*s,y-16*s,x+24*s,y-25*s,x+26*s,y-14*s,col);c.strokeStyle=col;c.lineWidth=5*s;c.lineCap='round';c.beginPath();c.arc(x-22*s,y-4*s,13*s,Math.PI*0.4,Math.PI*1.5);c.stroke();circ(c,x+20*s,y-10*s,1.8*s,'#ffd97a');}
function lantern(c,x,y,s,lit=true,col='#ffca6a'){line(c,x,y-26*s,x,y-12*s,'#3a2c22',3*s);rr(c,x-10*s,y-12*s,20*s,26*s,4*s,'#3a2c22');rr(c,x-7*s,y-9*s,14*s,20*s,3*s,lit?col:'#4a4258');if(lit){const g=c.createRadialGradient(x,y,2,x,y,44*s);g.addColorStop(0,'rgba(255,205,110,.55)');g.addColorStop(1,'rgba(255,205,110,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,44*s,0,7);c.fill();}}
function flowers(c,x,y,n,cols,seed=1){let s=seed*7919;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};for(let i=0;i<n;i++){const fx=x+(rnd()-0.5)*90,fy=y+(rnd()-0.5)*26;line(c,fx,fy+10,fx,fy,'#3d7a44',2);circ(c,fx,fy,4.5,cols[i%cols.length]);circ(c,fx,fy,1.8,'#fff3c4');}}
function grain(c){c.save();c.globalAlpha=0.05;let s=12345;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};c.fillStyle='#fff';for(let i=0;i<260;i++)c.fillRect(rnd()*PW,rnd()*PH,2,2);c.fillStyle='#000';for(let i=0;i<200;i++)c.fillRect(rnd()*PW,rnd()*PH,2,2);c.restore();const g=c.createRadialGradient(PW/2,PH/2,PH*0.45,PW/2,PH/2,PH*0.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,10,40,.28)');c.fillStyle=g;c.fillRect(0,0,PW,PH);}

// ---------- Painting I: harbor ----------
function harbor(c,v){
  grad(c,0,0,PW,PH,[[0,'#2e2a5e'],[0.35,'#8a4a72'],[0.58,'#e8836b'],[0.72,'#f7b267']]);
  circ(c,300,318,52,'#ffd98a');circ(c,300,318,72,'rgba(255,190,110,.25)');
  cloud(c,110,86,1,'rgba(255,205,190,.85)');cloud(c,540,130,0.8,'rgba(255,190,180,.7)');
  if(!v)cloud(c,386,84,0.72,'rgba(255,220,205,.9)');
  bird(c,430,66,1,'#2b2440');bird(c,466,88,0.8,'#2b2440');bird(c,404,96,0.7,'#2b2440');
  if(v)bird(c,492,74,0.95,'#2b2440');
  // distant headland + lighthouse
  tri(c,470,330,620,250,620,340,'#4a3560');ell(c,600,330,90,26,'#4a3560');
  rect(c,536,196,24,118,'#f3e9d8');rect(c,536,226,24,18,'#c94f5e');rect(c,536,262,24,18,'#c94f5e');
  rr(c,530,168,36,30,4,'#2b2440');rect(c,540,174,16,18,v?'#4a4258':'#ffe29a');
  tri(c,526,168,570,168,548,146,'#c94f5e');if(!v){const g=c.createRadialGradient(548,183,2,548,183,60);g.addColorStop(0,'rgba(255,226,154,.6)');g.addColorStop(1,'rgba(255,226,154,0)');c.fillStyle=g;c.beginPath();c.arc(548,183,60,0,7);c.fill();}
  // harbour houses
  const houses=[[30,'#7a4a63','#4a2c4a'],[92,'#9a5a5e','#5e3550'],[150,'#6b4a7a','#3d2c55'],[205,'#8a5a4a','#54303e']];
  for(const[hx,wall,roof]of houses){rect(c,hx,258,54,72,wall);tri(c,hx-5,258,hx+59,258,hx+27,226,roof);rr(c,hx+9,276,13,17,2,'#ffe29a');rr(c,hx+32,276,13,17,2,'#ffd97a');rr(c,hx+20,300,15,30,3,'#33243e');}
  line(c,176,226,176,196,'#2b2440',3);if(!v)tri(c,176,196,200,203,176,211,'#e8b34b');
  // sea
  grad(c,0,330,PW,170,[[0,'#e88a6b'],[0.25,'#7a5a8a'],[1,'#2e3a6e']]);
  let s=999;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<70;i++){const y=340+rnd()*150,x=rnd()*PW,w=14+rnd()*36;c.strokeStyle=`rgba(255,${190+Math.floor(rnd()*50)},150,${0.25+rnd()*0.4})`;c.lineWidth=2.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.stroke();}
  ell(c,300,392,60,10,'rgba(255,220,150,.5)');ell(c,300,420,42,8,'rgba(255,220,150,.4)');
  // main boat
  line(c,302,214,302,352,'#4a3226',5);
  tri(c,308,224,308,340,378,340,'#fdf3dd');tri(c,296,238,296,340,238,340,'#f7e3c2');
  c.save();c.beginPath();c.moveTo(308,262);c.lineTo(308,292);c.lineTo(348,292);c.closePath();c.clip();rect(c,300,258,60,38,v?'#2a9d8f':'#c94f5e');c.restore();
  tri(c,302,214,330,222,302,231,'#e8b34b');
  c.fillStyle='#7a3b4a';c.beginPath();c.moveTo(232,352);c.lineTo(386,352);c.lineTo(362,388);c.lineTo(258,388);c.closePath();c.fill();
  rect(c,232,346,154,9,'#a85a4a');ell(c,310,396,86,9,'rgba(20,16,50,.35)');
  circ(c,282,366,7,'#ffe29a');circ(c,312,366,7,'#ffe29a');circ(c,342,366,7,'#ffe29a');
  // small boat
  tri(c,452,330,452,378,492,378,'#f3e9d8');line(c,452,322,452,384,'#4a3226',4);
  c.fillStyle='#3d5a7a';c.beginPath();c.moveTo(420,384);c.lineTo(500,384);c.lineTo(486,404);c.lineTo(434,404);c.closePath();c.fill();
  // dock, crates, lantern, cat, buoy
  rect(c,0,404,220,16,'#5a4030');for(let x=8;x<220;x+=34)rect(c,x,404,5,16,'#46301f');
  for(const px of[20,90,170])rect(c,px,420,10,44,'#46301f');
  line(c,88,404,88,352,'#3a2c22',5);line(c,88,352,104,352,'#3a2c22',4);
  if(!v)lantern(c,104,366,1,true);else lantern(c,88,348,0.001,false);
  rr(c,116,368,40,36,3,'#a8763e');rr(c,158,378,34,26,3,'#8a5f30');line(c,116,386,156,386,'#7a5228',3);
  if(!v)cat(c,148,428,1.15,'#241d38');
  circ(c,438,432,17,v?'#8a5adf':'#f2762e');rect(c,421,426,34,9,'#fdf3dd');circ(c,438,412,6,'#33243e');ell(c,438,452,26,6,'rgba(20,16,50,.3)');
  grain(c);
}

// ---------- Painting II: cabin ----------
function cabin(c,v){
  grad(c,0,0,PW,PH,[[0,'#1d2a52'],[0.45,'#3d4a7a'],[0.72,'#c96f5a'],[1,'#e8a06a']]);
  circ(c,84,74,26,'#f7ead0');circ(c,96,66,22,'#232f5c');
  let s=4242;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<80;i++)circ(c,rnd()*PW,rnd()*210,1.4,'rgba(255,244,214,.8)');
  ell(c,120,330,300,90,'#2c4a44');ell(c,540,340,280,100,'#24403c');
  pine(c,44,360,1.5);pine(c,108,348,1.1);pine(c,566,356,1.6);pine(c,508,344,1.05);pine(c,596,380,1.2);
  // cabin
  rect(c,168,252,252,158,'#7a5236');
  for(let y=268;y<410;y+=22)line(c,168,y,420,y,'#65422a',3);
  tri(c,146,256,442,256,294,168,'#4a2f3a');tri(c,162,256,426,256,294,182,'#5e3a44');
  rect(c,392,176,30,58,'#8a6a5a');rect(c,388,168,38,12,'#6b5044');
  if(!v){ell(c,408,146,14,10,'rgba(247,234,208,.85)');ell(c,424,122,19,13,'rgba(247,234,208,.7)');ell(c,446,96,25,16,'rgba(247,234,208,.5)');}
  rr(c,214,292,48,118,5,'#4a3226');circ(c,252,352,4,'#e8b34b');
  if(!v){c.strokeStyle='#3d7a44';c.lineWidth=9;c.beginPath();c.arc(238,318,17,0,7);c.stroke();circ(c,226,306,5,'#c94f5e');circ(c,250,306,5,'#e8b34b');circ(c,238,334,5,'#c94f5e');}
  // windows with curtains
  for(const wx of[180,300]){rr(c,wx,258,58,64,5,'#33243e');rr(c,wx+5,263,48,54,3,'#ffe2a0');
    const col=(wx===300&&v)?'#8a4a9e':'#c94f5e';
    c.fillStyle=col;c.beginPath();c.moveTo(wx+5,263);c.lineTo(wx+24,263);c.quadraticCurveTo(wx+14,292,wx+20,317);c.lineTo(wx+5,317);c.closePath();c.fill();
    c.beginPath();c.moveTo(wx+53,263);c.lineTo(wx+34,263);c.quadraticCurveTo(wx+44,292,wx+38,317);c.lineTo(wx+53,317);c.closePath();c.fill();
    line(c,wx+29,263,wx+29,317,'#33243e',3);}
  rr(c,368,286,40,46,5,'#33243e');rr(c,373,291,30,36,3,'#ffd97a');
  // porch lantern
  line(c,168,300,150,300,'#33243e',4);lantern(c,150,318,1,!v);
  // ground, path, fence
  grad(c,0,410,PW,90,[[0,'#2e5a44'],[1,'#1c3a34']]);
  c.fillStyle='#c9a876';c.beginPath();c.moveTo(224,410);c.lineTo(262,410);c.lineTo(300,500);c.lineTo(180,500);c.closePath();c.fill();
  ell(c,242,436,20,7,'#a8885e');ell(c,252,464,26,8,'#a8885e');ell(c,238,488,32,9,'#a8885e');
  for(let x=16;x<150;x+=26){rect(c,x,392,7,34,'#6b4a30');tri(c,x-2,392,x+9,392,x+3,382,'#6b4a30');}
  line(c,10,402,150,402,'#7a5638',5);line(c,10,416,150,416,'#7a5638',5);
  // owl on branch
  line(c,478,238,584,214,'#4a3226',9);pine(c,580,330,0.9);
  if(!v){ell(c,528,208,17,22,'#8a6a4a');circ(c,528,190,15,'#9a7a56');circ(c,522,190,6,'#fdf3dd');circ(c,534,190,6,'#fdf3dd');circ(c,522,190,3,'#241d38');circ(c,534,190,3,'#241d38');tri(c,524,197,532,197,528,203,'#e8b34b');}
  // mushrooms, rabbit, foxgloves, fireflies
  const shroom=(x,y,sc)=>{rect(c,x-4*sc,y-14*sc,8*sc,14*sc,'#f3e9d8');c.fillStyle='#c94f5e';c.beginPath();c.arc(x,y-13*sc,15*sc,Math.PI,0);c.fill();circ(c,x-6*sc,y-20*sc,2.6*sc,'#fdf3dd');circ(c,x+5*sc,y-24*sc,2.2*sc,'#fdf3dd');};
  shroom(72,452,1.2);shroom(118,458,0.9);if(v)shroom(96,438,1.05);
  if(!v){ell(c,452,434,24,15,'#cfc4d8');circ(c,474,424,12,'#ddd2e8');ell(c,468,398,5,17,'#ddd2e8',-0.25);ell(c,480,398,5,17,'#cfc4d8',0.25);circ(c,478,422,2.4,'#241d38');circ(c,430,430,8,'#fdf3dd');}
  flowers(c,540,448,16,v?['#6a8adf','#8ab0f2','#5a7ad0']:['#e88ab0','#f2a8c4','#d86a9e'],7);
  flowers(c,70,478,12,['#ffd97a','#f2a8c4','#fdf3dd'],3);
  for(let i=0;i<26;i++){const fx=rnd()*PW,fy=300+rnd()*170;circ(c,fx,fy,2.2,'rgba(255,226,130,.9)');circ(c,fx,fy,5,'rgba(255,226,130,.18)');}
  grain(c);
}

// ---------- Painting III: market ----------
function market(c,v){
  grad(c,0,0,PW,PH,[[0,'#7ec8e3'],[0.5,'#bfe3ee'],[1,'#f7e3c2']]);
  circ(c,66,62,30,'#ffd94d');circ(c,66,62,44,'rgba(255,217,77,.3)');
  cloud(c,220,64,0.85,'rgba(255,255,255,.95)');cloud(c,470,44,0.65,'rgba(255,255,255,.9)');
  // buildings
  const blds=[[0,150,'#e8a87a','#b85a4a'],[150,120,'#f2c48d','#c96f5a'],[300,140,'#e89a9a','#a84a5e'],[440,130,'#f2d49a','#b87a4a']];
  for(const[bx,bw,wall,roof]of blds){rect(c,bx,150,bw,300,wall);tri(c,bx-6,152,bx+bw+6,152,bx+bw/2,104,roof);}
  // clock tower window
  circ(c,318,92,30,'#fdf3dd');c.strokeStyle='#7a4a3a';c.lineWidth=6;c.beginPath();c.arc(318,92,30,0,7);c.stroke();
  line(c,318,92,318,72,'#33243e',4);line(c,318,92,v?300:336,v?104:100,'#33243e',4);circ(c,318,92,4,'#33243e');
  // windows
  for(const[wx,wy]of[[28,190],[92,190],[330,180],[500,200],[556,200],[28,300],[500,300]]){rr(c,wx,wy,36,48,4,'#4a5a7a');rr(c,wx+4,wy+4,28,40,3,'#bfe3ee');line(c,wx+18,wy+4,wx+18,wy+44,'#4a5a7a',3);rr(c,wx-3,wy+48,42,9,3,'#7a4a3a');flowers(c,wx+18,wy+48,5,['#e86a8a','#ffd97a','#fdf3dd'],wx);}
  // window cat
  rr(c,300,172,38,50,4,'#4a5a7a');rr(c,304,176,30,42,3,'#ffe2a0');
  if(!v)cat(c,318,206,0.72,'#3a2c4a');
  // bakery sign
  rr(c,386,128,134,44,8,'#7a3b2e');rr(c,392,134,122,32,6,'#fdf3dd');
  c.fillStyle='#7a3b2e';c.font='bold 25px Georgia,serif';c.textAlign='center';c.fillText(v?'BAKFRY':'BAKERY',453,159);
  // awnings
  const awning=(x,y,w,colA,colB)=>{for(let i=0;i<6;i++){c.fillStyle=i%2?colA:colB;c.beginPath();c.moveTo(x+i*w/6,y);c.lineTo(x+(i+1)*w/6,y);c.lineTo(x+(i+1)*w/6+8,y+34);c.lineTo(x+i*w/6-8,y+34);c.closePath();c.fill();}for(let i=0;i<6;i++){c.fillStyle=i%2?colA:colB;c.beginPath();c.arc(x+i*w/6+w/12,y+34,w/12,0,Math.PI);c.fill();}};
  awning(36,196,190,v?'#2a9d8f':'#c94f5e','#fdf3dd');
  awning(392,262,190,'#e8b34b','#fdf3dd');
  // bunting across lane
  c.strokeStyle='#7a4a3a';c.lineWidth=2.5;c.beginPath();c.moveTo(120,128);c.quadraticCurveTo(310,182,500,124);c.stroke();
  const bcols=['#c94f5e','#e8b34b','#2a9d8f','#6a8adf','#e88ab0'];
  for(let i=0;i<11;i++){if(v&&i===5)continue;const t=i/10,x=120+380*t,y=128+ (182-128)*2*t*(1-t) + (124-128)*t*t + 6;tri(c,x-11,y,x+11,y,x,y+24,bcols[i%5]);}
  // festoon bulbs
  c.strokeStyle='#5a4030';c.lineWidth=2;c.beginPath();c.moveTo(300,214);c.quadraticCurveTo(400,258,520,210);c.stroke();
  for(let i=0;i<7;i++){const t=i/6,x=300+220*t,y=214+44*2*t*(1-t)-4*t*t+8;const dark=v&&i===3;circ(c,x,y+8,6,dark?'#8a8496':'#ffd94d');if(!dark)circ(c,x,y+8,11,'rgba(255,217,77,.25)');}
  // stalls + fruit
  rect(c,30,380,200,16,'#7a4a30');rect(c,44,396,12,62,'#5a3822');rect(c,204,396,12,62,'#5a3822');
  for(const[cx,col]of[[66,v?'#f2762e':'#c92e3e'],[128,'#e8b34b'],[188,'#7ab648']]){
    rr(c,cx-28,356,56,26,3,'#a8763e');for(let i=0;i<5;i++)circ(c,cx-18+i*9,354,8,col);for(let i=0;i<4;i++)circ(c,cx-13+i*9,342,8,col);}
  rect(c,400,392,180,14,'#7a4a30');rect(c,414,406,12,52,'#5a3822');rect(c,554,406,12,52,'#5a3822');
  for(let i=0;i<6;i++){rr(c,420+i*26,362,20,30,4,['#e88ab0','#6a8adf','#e8b34b'][i%3]);circ(c,430+i*26,358,7,'#fdf3dd');}
  // street
  grad(c,0,450,PW,50,[[0,'#c9a876'],[1,'#a8885e']]);
  for(let x=20;x<PW;x+=64)ell(c,x,472,26,7,'rgba(122,90,60,.35)');
  // balloons
  const balloons=[[520,72,'#c94f5e'],[548,56,'#e8b34b'],[574,78,v?'#57a05a':'#6a8adf'],[548,96,'#e88ab0']];
  for(const[bx,by,col]of balloons){ell(c,bx,by,17,21,col);ell(c,bx-6,by-7,5,8,'rgba(255,255,255,.55)');c.strokeStyle='#7a6a5a';c.lineWidth=1.6;c.beginPath();c.moveTo(bx,by+21);c.quadraticCurveTo(bx-8,by+70,548,196);c.stroke();}
  // bicycle with flower basket
  c.strokeStyle='#3a4a6e';c.lineWidth=5;
  for(const wx of[442,516]){c.beginPath();c.arc(wx,448,27,0,7);c.stroke();circ(c,wx,448,4,'#3a4a6e');}
  line(c,442,448,478,410,'#3a4a6e',5);line(c,478,410,516,448,'#3a4a6e',5);line(c,478,410,470,448,'#3a4a6e',5);
  line(c,516,448,524,404,'#3a4a6e',5);line(c,510,402,538,402,'#33243e',5);line(c,466,406,490,406,'#33243e',6);
  rr(c,462,414,34,26,4,'#a8763e');
  if(!v)flowers(c,479,414,9,['#e86a8a','#ffd97a','#e88ab0','#fdf3dd'],11);
  grain(c);
}

// ---------- Painting IV: observatory ----------
function observatory(c,v){
  grad(c,0,0,PW,PH,[[0,'#0d1233'],[0.55,'#232a5e'],[1,'#3d356e']]);
  let s=777;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<170;i++){const x=rnd()*PW,y=rnd()*360;circ(c,x,y,rnd()*1.7+0.5,'rgba(255,248,225,.9)');}
  // crescent moon (flips in the copy)
  circ(c,548,64,30,'#f7ead0');circ(c,v?534:562,56,26,'#141a42');
  // ringed planet
  circ(c,112,104,30,'#e8a87a');ell(c,102,96,18,9,'rgba(255,220,190,.6)',-0.4);ell(c,124,116,14,7,'rgba(184,90,74,.5)',-0.4);
  if(!v){c.strokeStyle='#f2d49a';c.lineWidth=7;c.beginPath();c.ellipse(112,104,58,16,-0.32,0,7);c.stroke();c.strokeStyle='rgba(242,212,154,.45)';c.lineWidth=3;c.beginPath();c.ellipse(112,104,70,20,-0.32,0,7);c.stroke();}
  circ(c,240,70,13,'#8ab0d8');circ(c,236,66,4,'rgba(255,255,255,.6)');
  circ(c,420,150,9,'#e88ab0');
  // constellation
  const stars=[[430,110],[462,86],[496,104],[520,72],[486,140]];
  c.strokeStyle='rgba(180,200,255,.55)';c.lineWidth=2;c.beginPath();
  stars.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();
  for(const[x,y]of stars){circ(c,x,y,4,'#fdf3dd');circ(c,x,y,9,'rgba(253,243,221,.25)');}
  if(v){circ(c,470,86,5,'#ffe29a');circ(c,470,86,12,'rgba(255,226,154,.35)');}
  // comet
  circ(c,556,214,9,'#bfe3ee');
  if(!v){const g=c.createLinearGradient(556,214,470,170);g.addColorStop(0,'rgba(160,220,255,.85)');g.addColorStop(1,'rgba(160,220,255,0)');c.fillStyle=g;c.beginPath();c.moveTo(556,205);c.lineTo(466,162);c.lineTo(488,190);c.lineTo(556,224);c.closePath();c.fill();}
  // hills
  ell(c,90,520,340,120,'#1c2a4a');ell(c,560,530,360,130,'#16223e');
  pine(c,52,452,1.3,'#12263a','#1a3448');pine(c,112,468,1,'#12263a','#1a3448');pine(c,578,462,1.25,'#12263a','#1a3448');
  // observatory building + dome
  rect(c,168,330,270,128,'#4a4470');
  for(let y=352;y<458;y+=24)line(c,168,y,438,y,'#3d3860',3);
  c.fillStyle='#6a6396';c.beginPath();c.arc(303,332,118,Math.PI,0);c.fill();
  c.fillStyle='#7d76ab';c.beginPath();c.arc(303,332,118,Math.PI,Math.PI*1.5);c.lineTo(303,332);c.fill();
  rect(c,288,206,34,128,'#0d1233');
  // telescope through the slit
  c.save();c.translate(330,262);c.rotate(-0.62);
  rr(c,-16,-86,32,118,9,'#b8b2d8');rr(c,-16,-86,32,20,9,v?'#e8b34b':'#c94f5e');rr(c,-11,18,22,16,5,'#8a84b8');
  circ(c,0,-88,13,'#7ec8e3');c.restore();
  line(c,330,300,292,392,'#33243e',7);line(c,330,300,368,392,'#33243e',7);line(c,330,300,330,396,'#33243e',7);
  circ(c,330,300,11,'#e8b34b');
  // dome window + door + windows
  rr(c,178,300,36,44,16,'#33243e');rr(c,183,305,26,34,12,v?'#2c2850':'#ffe2a0');
  rr(c,282,386,44,72,18,'#2c2850');circ(c,316,424,4,'#e8b34b');
  for(const wx of[196,368]){rr(c,wx,382,36,44,5,'#33243e');rr(c,wx+5,387,26,34,3,'#ffd97a');line(c,wx+18,387,wx+18,421,'#33243e',3);}
  // roof cat, path, lantern, books & star chart table
  if(!v)cat(c,452,332,1,'#14102a');
  rect(c,438,338,120,10,'#3d3860');
  c.fillStyle='#8a84a8';c.beginPath();c.moveTo(288,458);c.lineTo(322,458);c.lineTo(356,500);c.lineTo(252,500);c.closePath();c.fill();
  ell(c,304,474,18,6,'#6a6396');ell(c,310,490,24,7,'#6a6396');
  line(c,96,470,96,424,'#241d38',5);lantern(c,96,438,1.05,true,v?'#f28ab0':'#ffca6a');
  rr(c,470,420,86,12,3,'#5a4030');rect(c,480,432,9,34,'#46301f');rect(c,536,432,9,34,'#46301f');
  rr(c,482,398,44,22,3,'#fdf3dd');circ(c,496,409,3,'#6a8adf');circ(c,512,405,2.4,'#c94f5e');line(c,496,409,512,405,'#8ab0d8',1.6);
  rr(c,532,392,10,28,2,'#c94f5e');rr(c,544,388,10,32,2,'#2a9d8f');
  grain(c);
}

// ---------- Painting V: garden tea ----------
function garden(c,v){
  grad(c,0,0,PW,PH,[[0,'#a8dcf0'],[0.5,'#d8f0e0'],[1,'#f7ecc8']]);
  circ(c,556,60,28,'#ffd94d');circ(c,556,60,42,'rgba(255,217,77,.3)');
  cloud(c,140,62,0.9,'rgba(255,255,255,.95)');cloud(c,360,46,0.7,'rgba(255,255,255,.9)');
  bird(c,250,96,0.9,'#4a5a7a');bird(c,286,116,0.7,'#4a5a7a');
  // hedge + trees
  ell(c,80,300,190,110,'#4a8a52');ell(c,560,300,200,116,'#3d7a44');ell(c,320,282,240,84,'#57a05a');
  roundTree(c,84,330,1.25);roundTree(c,548,322,1.15,'#35703e','#4a9450');
  flowers(c,90,300,14,['#e86a8a','#ffd97a','#fdf3dd'],5);flowers(c,540,296,14,['#e88ab0','#fdf3dd','#ffd97a'],9);
  // lawn
  grad(c,0,330,PW,170,[[0,'#6ab86a'],[1,'#3d8a4c']]);
  let s=31337;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647;};
  for(let i=0;i<90;i++){const x=rnd()*PW,y=340+rnd()*150;line(c,x,y,x+3,y-9,'rgba(30,90,50,.5)',2);}
  // pond + duck
  ell(c,140,456,104,34,'#7ec8e3');ell(c,140,450,88,26,'#a8dcf0');
  ell(c,96,448,30,6,'rgba(255,255,255,.6)');ell(c,186,464,36,6,'rgba(255,255,255,.45)');
  if(v){ell(c,150,452,24,13,'#fdf3dd');circ(c,170,440,10,'#fdf3dd');tri(c,178,440,192,444,178,449,'#f2762e');circ(c,173,438,2,'#241d38');ell(c,146,448,13,7,'#e8dcc2');}
  // rose bush
  circ(c,72,398,40,'#35703e');circ(c,112,410,32,'#3d7a44');circ(c,44,420,28,'#2e6b38');
  flowers(c,76,398,18,v?['#f2a65a','#f7c48a','#e88a4a']:['#d83a5e','#e86a8a','#c92e4e'],13);
  // birdhouse
  line(c,526,330,526,214,'#6b4630',7);
  rr(c,500,168,52,52,5,'#c96f5a');tri(c,492,170,560,170,526,138,'#7a3b2e');
  circ(c,526,192,11,'#33243e');line(c,514,212,538,212,'#6b4630',4);
  if(!v){ell(c,526,202,9,11,'#4a8adf');circ(c,526,190,7,'#6ab0e8');tri(c,532,190,541,193,532,197,'#e8b34b');}
  // parasol
  line(c,452,392,452,238,'#7a5638',6);
  for(let i=0;i<6;i++){c.fillStyle=i%2?(v?'#8a4a9e':'#e86a8a'):'#fdf3dd';c.beginPath();c.moveTo(452,232);c.arc(452,268,104,Math.PI+i*Math.PI/6,Math.PI+(i+1)*Math.PI/6);c.closePath();c.fill();}
  circ(c,452,228,7,'#e8b34b');
  // tea table
  ell(c,330,470,150,20,'rgba(20,60,40,.25)');
  rect(c,216,386,228,14,'#fdf3dd');rect(c,216,386,228,5,'#e8b8c8');
  for(const lx of[232,416])rect(c,lx,400,10,58,'#8a6a5a');
  // teapot, cups, cake
  ell(c,286,362,30,22,v?'#7ad8c8':'#e86a8a');circ(c,286,340,8,v?'#57b8a8':'#c94f6e');
  c.strokeStyle=v?'#57b8a8':'#c94f6e';c.lineWidth=7;c.beginPath();c.arc(316,360,13,-1.1,1.1);c.stroke();
  tri(c,258,354,238,342,260,368,v?'#7ad8c8':'#e86a8a');circ(c,278,354,4,'rgba(255,255,255,.7)');
  for(const cx of[238,404]){rr(c,cx-13,368,26,16,4,'#fdf3dd');ell(c,cx,368,13,4,'#b87a4a');rr(c,cx-16,384,32,4,2,'#e8dcc2');}
  rr(c,342,352,54,18,4,'#f7c8d8');rr(c,348,334,42,18,4,'#fdf3dd');rr(c,342,368,54,6,3,'#e88ab0');
  if(!v){circ(c,369,328,8,'#c92e3e');line(c,369,322,376,312,'#3d7a44',2.5);circ(c,366,325,2.4,'rgba(255,255,255,.8)');}
  // chairs + cat under table
  for(const chx of[196,452]){rr(c,chx,352,12,66,4,'#7a5638');rr(c,chx,352,44,10,4,'#8a6a44');rect(c,chx+4,418,8,40,'#6b4a30');rect(c,chx+32,418,8,40,'#6b4a30');}
  if(!v)cat(c,330,446,1.1,'#4a3a5e');
  // butterfly
  const bcol=v?'#8a5adf':'#f2762e';
  ell(c,106,140,17,11,bcol,-0.6);ell(c,134,140,17,11,bcol,0.6);ell(c,110,160,13,9,bcol,0.5);ell(c,130,160,13,9,bcol,-0.5);
  ell(c,120,150,4,15,'#33243e');circ(c,120,134,5,'#33243e');
  flowers(c,480,470,16,['#e86a8a','#ffd97a','#8ab0f2','#fdf3dd'],17);
  flowers(c,300,486,12,['#fdf3dd','#e88ab0','#ffd97a'],19);
  grain(c);
}

const PAINTERS = { harbor, cabin, market, observatory, garden };
export function paintScene(c, sceneId, variant){
  c.save();c.beginPath();c.rect(0,0,PW,PH);c.clip();
  PAINTERS[sceneId](c, variant);
  c.restore();
}
