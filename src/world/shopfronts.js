// Facing out through the gate, east (+X) is on the left. Only the direction
// and the type of the music shop are remembered. Names here describe trades.
const gateShops=[
 {x:-24.2,z:58.78,angle:Math.PI+Math.atan(.35),width:27.43,depth:12.31,tone:4,bays:[3,6,5,7,6,1,4]},
 {x:2.26,z:49.54,angle:Math.PI+Math.atan(.35),width:28.4,depth:12.31,tone:0,bays:[0,4,8,7,1,3,2]},
 {x:39.3,z:48.08,angle:Math.PI,width:21.5,depth:11.22,tone:1,bays:[4,5,6,7,6,3]}
];
function storefrontFree(x,z){
 // The walkable pavement now ends at each shop's sill, including the bend.
 for(const row of gateShops){
  const s=Math.sin(row.angle),c=Math.cos(row.angle);
  const u=(x-row.x)*c-(z-row.z)*s;
  if(Math.abs(u)>row.width/2+.28)continue;
  return (x-row.x)*s+(z-row.z)*c>.42
 }
 return z<=45.94+Math.max(0,-x-4)*.35
}

// The row uses one shared atlas. The recesses, rails, cases, fittings and
// goods in front of the back wall are separate geometry at walking distance.
function streetAtlas(){
 const R=summerRandom(200110),ink='#2d3941',paper='#ffedbc';
 const names=['文 具 店','小 卖 部','复印打字','粉 面 馆','书  店','理 发 店','','米  皮','音  像'];
 const paintwork=['#9b302d','#24736c','#234772','#502d23','#e2cda6','#7c3b38','#737d75','#4d3023','#21434b'];
 const colours=['#ebc478','#db6842','#9286a2','#487887','#7f9d94','#e6d2a2','#b54a36','#3e5763','#9ab2b3'];
 const pick=()=>colours[Math.floor(R()*colours.length)];
 const atlas=paint(2048,2048,(c,W,H)=>{
  const rect=(x,y,w,h,b)=>{c.fillStyle=b;c.fillRect(x,y,w,h)};
  function disc(x,y,r,b){c.fillStyle=b;c.beginPath();c.arc(x,y,r,0,tw);c.fill()}
  function text(x,y,s,n,b=paper,font=schoolType.kai){
   c.font='bold '+n+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=b;c.fillText(s,x,y)
  }
  function grad(x,y,w,h,a,b){
   const f=c.createLinearGradient(x,y,x,y+h);
   f.addColorStop(0,a);f.addColorStop(1,b);rect(x,y,w,h,f)
  }
  function tape(x,y,w,h,col){
   rect(x,y,w,h,col);rect(x+2,y+h*.32,w-4,h*.46,paper);
   rect(x+w*.18,y+h*.44,w*.64,h*.2,ink);
   for(const r of [.27,.73]){disc(x+w*r,y+h*.54,h*.14,'#283038');disc(x+w*r,y+h*.54,h*.074,paper)}
   rect(x+.08*w,y+.1*h,.45*w,.085*h,'#faf4dbb0')
  }
  function cover(x,y,w,h,n){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();
   const a=pick(),b=pick();
   grad(0,0,w,h,a,b);
   if(n%3===0){
    disc(w*.67,h*.41,w*.24,'#ffcf79');
    for(let j=0;j<3;j++)disc(w*(j%2),h*(1+.1*j),w*(.92-.11*j),j===0?'#47717e':'#234357')
   }else if(n%3===1){
    disc(.48*w,.48*h,w*.44,ink);disc(.48*w,.48*h,w*.2,a);disc(.48*w,.48*h,w*.05,paper)
   }else if(n===5){
    // Small, anonymous printed silhouette under stage lights.
    disc(.45*w,.4*h,.31*w,b);disc(.43*w,.42*h,.22*w,'#d0926b');
    disc(.39*w,.33*h,.235*w,ink);disc(.46*w,h,.52*w,ink);
    rect(w*.75,h*.19,.05*w,.48*h,paper)
   }else if(n===8){
    for(let j=0;j<14;j++)disc(R()*w,h*R(),R()*w*.21,pick());
    rect(w*.23,h*.23,.52*w,.41*h,'#f3dbaba5')
   }else{
    for(let j=0;j<6;j++)rect(w*(.1+.145*j),h*.29,w*.105,h*(.15+R()*.43),pick())
   }
   if(w<80){
    const q=2+.16*w*R(),r=.08*h;
    for(let i=0;i<4;i++)rect(q+w*i*.161,r,w*.134,h*.078,i===0?ink:paper);
    rect(w*.14,h*.81,w*.6,h*.035,paper);
    grad(0,0,w,h,'#fffaea11','#1219235f');
    if(R()<.2)rect(w*.6,h*.63,w*.35,.14*h,'#ffa454')
   }rect(0,0,w,2,'#ffffff77');
   rect(0,0,2,h,'#ffffff66');rect(w-2,0,2,h,'#182d3baa');c.restore()
  }
  for(let i=0;i<names.length;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*448);
   // Dark rear rooms under the balcony, lighter shop contents at the front.
   grad(0,0,512,324,'#181e26','#544d3b');
   if(i===6){
    for(let j=0;j<324;j+=8)grad(0,j,512,8,'#a4aaa2','#5a6468');
    rect(234,268,44,6,ink)
   }else if(i===3||i===7||i===5){
    rect(20,56,472,158,'#a79773');
    for(let j=0;j<4;j++)rect(20,105+28*j,472,2,'#766e5d');
    for(let j=0;j<17;j++)rect(20+28*j,105,2,109,'#847869');
    rect(24,24,220,161,'#45555a');rect(29,29,209,150,'#70868a');
    rect(109,29,5,150,ink);rect(29,86,209,5,ink);rect(23,178,229,7,'#ead197');
    if(i!==5){
     rect(284,55,186,127,'#522d21');rect(288,59,178,119,'#8e3a29');
     for(const [j,t] of ['牛肉粉','素粉','凉面','米皮'].entries()){
      for(const [k,ch] of [...t].entries())text(317+j*41,81+k*33,ch,23)
     }
     rect(23,165,117,13,'#3d4b42');
     for(let j=0;j<42;j++)disc(37+R()*98,155+R()*14,7,R()<.5?'#426443':'#8c8d4e')
    }else{rect(269,36,200,145,'#d4c49e');grad(274,41,190,135,'#759097','#343d41')}
    rect(8,204,492,14,'#895839');rect(8,218,492,106,'#3f352e')
   }else{
    for(let j=0;j<6;j++){
     const Y=32+47*j;
     for(let x=11;x<490;){
      const w=i===8?23:7+R()*14,h=23+R()*16;
      if(i===8)cover(x,Y+2,22,36,Math.floor(R()*9));
      else if(i===1){
       rect(x,Y+39-h,w-2,h,pick());rect(x+w*.29,Y+33-h,.36*w,6,'#b8b398');rect(x,Y+46-h,w-2,8,pick())
      }else{rect(x,Y+39-h,w-1,h,pick());rect(x+1,Y+42-h,w-3,3,paper);rect(x+1,Y+33,w-3,2,ink)}
      x+=w
     }
     rect(8,Y+39,496,6,'#ac8050');grad(8,Y+45,496,21,'#211b24c9','#221d2400')
    }
    for(const x of [4,162,342,496])rect(x,10,9,312,'#80624b')
   }
   grad(0,0,512,320,'#1d1f2790','#15243251');grad(0,0,512,95,'#0c121bce','#21171600');
   // Enamel, painted timber and backlit acrylic seen along Jincang Road.
   // These are generic trades, not a claim about shop names or addresses.
   c.translate(0,324);
   const dark=i===3||i===7||i===8;
   rect(0,0,512,124,paintwork[i]);
   if(dark)for(let j=0;j<12;j++)rect(0,j*11,512,1,'#0d101345');
   grad(0,0,512,124,'#fff3b616','#31162436');
   if(i===1||i===4){
    c.strokeStyle='#dec690';c.lineWidth=3;c.strokeRect(9,8,494,108)
   }else if(dark){
    for(const y of [3,115])rect(0,y,512,6,'#cfbda4')
   }else if(i===0||i===2)rect(0,113,512,5,'#ecd3aa');
   const face=i===0||i===2||i===5?schoolType.hei:i===3||i===7?schoolType.kai:schoolType.song;
   const enamel=i===7?'#ffd25e':i===4?'#254449':'#f7edda';
   c.save();c.translate(256,60);c.scale(.69,1);
   const glyphs=Array.from(names[i].replace(/\s/g,''));
   const step=i===8?127:109;
   glyphs.forEach((ch,j)=>{
    const x=(j-(glyphs.length-1)*.5)*step,n=i===8?83:i===2?75:80;
    text(x+3,5,ch,n,'#25191d9c',face);text(x,0,ch,n,enamel,face)
   });
   c.restore();
   for(let j=0;j<85;j++)rect(512*R(),124*R(),5*R(),1+R()*2,'#ddcb973d');
   grad(0,0,512,19,'#16121566','#261c1300');
   c.restore()
  }
  // Square jewel cases in a spare area of the atlas. Break up the rows with
  // exposed silver discs and printed inserts, keeping the cassette sleeves narrow.
  function compactDisc(x,y,r,label){
   disc(x,y,r+2,'#131c25');disc(x,y,r,'#bdbfbd');
   const bands=['#fbeabe','#afd8dd','#aca6b6','#738a9e','#bbc8d1','#fff8df','#e3aca9','#9eb9bb'];
   for(let j=0;j<16;j++){
    c.beginPath();c.moveTo(x,y);c.arc(x,y,r-.8,j*pi/8,(j+1.02)*pi/8);c.fillStyle=bands[j%8];c.fill()
   }
   disc(x,y,r*.46,label);disc(x,y,r*.249,'#cbd3d0');disc(x,y,r*.147,'#26313a');
   c.lineWidth=1;c.strokeStyle='#f9f2eaa8';c.beginPath();c.arc(x,y,r*.92,0,tw);c.stroke()
  }
  for(let j=0;j<4;j++)for(let i=0;i<10;i++){
   const x=521+i*116,y=904+j*108;
   rect(x,y,115,107,'#1d2931');rect(x+2,y+1,111,104,'#a8a693');
   rect(x+4,y+3,107,100,'#27303a');
   if((3*i+j)%5<2)compactDisc(x+59,y+53,46,pick());
   else{
    cover(x+10,y+5,98,96,(i*7+j*4)%9);
    rect(x+17,y+10,29+i%3*13,4,paper);
    rect(x+17,y+17,24,2,paper)
   }
   for(let k=0;k<3;k++)rect(x+4+2*k,y+3,1,100,'#ffffff69');
   rect(x+3,y+2,107,2,'#fffeecd6')
  }
  rect(1690,913,316,309,'#293039');
  compactDisc(1848,1067,143,'#8d3b2a');
  // Album cases, cassette counter and advertising prints occupy the remaining slots.
  for(let j=0;j<6;j++){
   for(let i=0;i<10;i++)cover(515+i*51,1347+j*77,49,74,Math.floor(9*R()));
   rect(512,1421+j*77,512,3,'#cdad76')
  }
  for(let j=0;j<3;j++){
   for(let i=0;i<10;i++)tape(1026+i*50,1348+j*50,48,37,pick());
   grad(1025,1346+50*j,501,17,'#132334a8','#19383f00');
   rect(1025,1387+j*50,501,5,'#978065')
  }
  for(let i=0;i<4;i++){
   c.save();c.translate(1025+147*i,1348);c.transform(1,0,-.53,1,0,0);
   rect(0,0,49,146,'#bcdeed26');rect(56,0,9,146,'#e9f2fd29');c.restore()
  }
  for(let i=0;i<3;i++){
   cover(1030+i*165,1511,158,236,i);
   text(1109+i*165,1698,['夏 日','流 行','新 歌'][i],25)
  }
  rect(1536,1344,512,271,'#2a3031');
  for(const x of [1641,1942]){
   disc(x,1492,89,'#67645c');disc(x,1492,83,'#222426');disc(x,1492,63,'#363a39');disc(x,1492,38,'#252727');disc(x,1492,26,'#534d3f')
  }
  rect(1553,1357,476,28,'#181920');
  for(let i=0;i<90;i++)rect(1557+i*5.2,1360,1,i%5?8:18,'#cac193');
  rect(1779,1356,5,29,'#e94c26');tape(1735,1477,114,79,'#64675d');
  for(let i=0;i<4;i++)disc(1751+28*i,1420,10,'#b0ac9c');
  for(let i=1;i<5;i++){
   rect(1536+i*102,1640,100,164,['#dcb375','#963a24','#294a56','#702b2a','#efce8b'][i]);
   text(1586+i*102,1688,['','文','书','粉','冷'][i],48,i===4?ink:paper);
   text(1586+i*102,1754,['','具','刊','面','饮'][i],48,i===4?ink:paper)
  }
  // Front covers of the bookshop and the stationer's exercise books.
  for(let j=0;j<2;j++){
   for(let i=0;i<8;i++){
    const x=i*63,y=1350+j*221;
    rect(x,y,61,213,pick());rect(x+4,y+6,52,87,'#f2e1c8');
    text(x+30,y+42,['语文','数理','作文','英语','读物','名著','科学','地理'][(i+j*3)%8],20,ink);
    rect(x+7,y+70,39,3,ink);
    disc(x+30,y+146,17,pick());rect(x+5,y+195,45,7,paper)
   }
  }
  rect(0,1816,2048,232,'#283037');
  for(let i=0;i<45;i++){
   let x=5+45*i;
   rect(x,1838,41,192,pick());rect(x+5,1874,31,5,paper);
   for(let j=0;j<4;j++)rect(x+14,1892+j*17,11,11,ink);
   rect(x,2010,41,6,paper)
  }
  const pixels=c.getImageData(0,0,W,H),data=pixels.data;
  for(let i=0;i<data.length;i+=4){
   const a=11*(R()-.5);data[i]+=a;data[i+1]+=a;data[i+2]+=a
  }
  c.putImageData(pixels,0,0)
 });
 // Restrained fill from the fluorescent tubes under the porch. Match the
 // campus grade and fog even on the nearly black north-facing side.
 const material=mapped(atlas,{emissiveMap:atlas,emissive:0xffe3b8,emissiveIntensity:.38});
 function print(p,x,y,z,w,h,X,Y,U,V,angle=0){
  const o=card(p,x,y,z,w,h,material,angle),uv=o.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(X+1+(U-2)*uv.getX(i))/2048,1-(Y+1+(V-2)*(1-uv.getY(i)))/2048);
  o.castShadow=false;return o
 }
 return print
}

// Local +Z points out to the pavement. Ground-floor depth is inside the
// original balcony line. The counters, not a painting of a door, close the bays.
function buildShop(p,w,id,print){
 const frame=0x53665e,wood=0x81533b,trim=0xc4b085,plaster=0xc6beaa;
 const wall=w/2,inside=w-.33;
 const B=(x,y,z,a,b,d,m)=>box(p,x,y,z,a,b,d,m);
 const P=(x,y,z,a,b,X,Y,U,V)=>print(p,x,y,z,a,b,X,Y,U,V);
 const ax=id%4*512,ay=Math.floor(id/4)*448;
 const food=id===3||id===7,music=id===8;
 B(0,.039,.625,w-.008,.178,1.43,0x948e80);
 B(0,.139,.648,w-.015,.022,1.374,0xc1b8a5);
 B(0,.087,1.345,inside,.017,.026,0x645a4e);
 B(0,2.258,.565,w-.014,.084,1.111,0x796859);
 for(const s of [-1,1]){
  const x=s*(wall-.076);
  B(x,1.543,.561,.147,2.786,1.104,plaster);
  B(x,.346,1.129,.144,.388,.032,0x798e8c);
  B(x-s*.094,1.189,1.058,.045,2.07,.108,frame);
  B(x-s*.13,1.19,1.067,.015,2.066,.044,trim)
 }
 if(id!==6){
  B(0,2.614,1.018,w-.027,.622,.268,frame);
  P(0,2.615,1.164,w-.108,.573,ax+3,ay+327,506,118);
  B(0,2.918,1.102,w-.032,.046,.243,0xd3c7a7);
  B(0,2.235,1.103,inside,.116,.187,0x606960);
  for(let j=0;j<4;j++)B(0,2.174-j*.029,1.092,inside-.032,.026,.083,0x9a9b88);
  B(0,2.041,1.108,inside,.041,.095,frame);
  // A few extended canvas canopies, one folded shade above the cassette cases.
  if(music||food||id===0||id===1||id===4){
   const length=music?.54:id===4?.38:1.05;
   const col=music?0xad4a30:food?0xb75b38:id===1?0x568779:0x39707c;
   const stripes=music?15:11;
   for(let i=0;i<stripes;i++){
    const x=(w-.16)*((i+.5)/stripes-.5),b=(w-.16)/stripes;
    const tint=(i%2===1&&id!==0&&id!==7)?0xe1c388:col;
    B(x,2.3-length*.103,1.19+length*.5,b,.036,length*1.021,tint).rotation.x=.206;
    B(x,2.236-length*.206,1.19+length,b,.088,.026,tint);
   }
   for(const s of [-1,1]){
    const x=s*(wall-.16);
    rod(p,x,1.86,1.13,x,2.26-length*.208,1.17+length,.011,frame,5)
   }
  }
  P(0,1.097,.019,inside+.061,1.91,ax+3,ay+2,506,318);
  for(let j=0;j<2;j++)B((j-.5)*inside*.89,1.076,.297,.057,1.834,.522,wood);
  shade(p,0,.152,.98,inside*1.7,.95);
  B(0,2.176,.51,1.41,.045,.121,frame);
  B(0,2.141,.507,1.31,.027,.073,0xffe6ad)
 }else{
  B(0,2.607,.72,w-.042,.65,.54,0x9a988b);
  P(0,1.211,.986,inside+.036,2.122,ax+4,ay+2,504,319);
  B(0,.193,.985,inside,.077,.067,frame);return
 }
 function cabinet(x,width,tint,top=.93){
  B(x,(top+.10)/2,.833,width,top-.2,.515,tint);
  B(x,top-.027,.842,width+.045,.05,.591,trim);
  for(const y of [.215,top-.11])B(x,y,1.106,width-.02,.031,.043,wood)
 }
 if(music){
  cabinet(-.35,inside-.8,0x554437);
  // Narrow cassette sleeves, square CD cases and an angled counter display.
  for(let j=0;j<2;j++){
   const x=j?-.66:-1.38;
   B(x,1.459,.527,.699,1.05,.312,wood);
   for(let k=0;k<6;k++){
    const row=(k+j*3)%6;
    if(j)P(x,1.035+k*.168,.705,.651,.15,521+116*(k%3*3),904+(row%4)*108,464,108).rotation.x=-.115;
    else P(x,1.035+k*.168,.705,.651,.152,515,1347+row*77,507,74).rotation.x=-.115
   }
   for(let i=0;i<=6;i++)B(x,.95+i*.168,.706,.702,.016,.092,trim)
  }
  for(let j=0;j<2;j++){
   const x=-1.04+1.26*j;
   B(x,.542,1.101,1.2,.56,.035,0x293936);
   if(j)P(x,.554,1.127,1.151,.474,521,904,812,324);
   else P(x,.554,1.127,1.151,.474,1026,1348,500,149);
   B(x,.475,1.143,1.151,.014,.024,trim);B(x,.633,1.143,1.151,.014,.024,trim);
   for(const s of [-1,1])B(x+s*.586,.551,1.128,.019,.51,.027,trim)
  }
  for(let i=0;i<2;i++){
   const x=-1.36+i*.536;
   B(x,.968,1.013,.514,.075,.222,wood);
   P(x,1.023,1.023,.492,.178,514+507*i,1829,500,201).rotation.x=-1.404;
   B(x,.988,1.139,.52,.038,.023,trim)
  }
  // A portable cassette player under the posters.
  shade(p,.503,.933,.836,.97,.459);
  B(.51,1.105,.84,.659,.345,.236,0x242b30);
  P(.51,1.105,.96,.634,.327,1539,1347,506,264);
  for(const x of [.282,.738])B(x,1.33,.84,.021,.116,.04,0x2b3030);
  B(.51,1.392,.84,.48,.025,.041,0x282c2c);
  for(let j=0;j<6;j++)B(.339+j*.052,1.289,.915,.039,.023,.054,j?0x7c817f:0xa43d30);
  rod(p,.72,1.27,.777,.978,1.872,.777,.005,0xc0c7bb,6);
  for(let j=0;j<3;j++){
   const x=-.021+j*.407,y=j===1?1.69:1.728;
   B(x,y,.077,.402,.596,.078,wood);
   P(x,y,.119,.39,.577,1030+165*j,1511,158,236)
  }
  B(1.468,1.086,.48,.577,1.87,.801,0x453e30);
  for(let j=0;j<2;j++)P(1.47,.613+j*.853,.891,.516,.818,515,1347,507,460);
  B(1.47,1.023,.893,.553,.045,.104,trim);
  B(1.462,1.929,.902,.537,.132,.14,0x954430);
  // Open CD cases on the front lip, with a booklet on the left and disc on the right.
  for(let j=0;j<2;j++){
   const q=group(p,-.299+j*.317,.992,1.097,j?.072:-.094);
   q.rotation.order='YXZ';q.rotation.x=-.42;
   for(const s of [-1,1]){
    const x=s*.074;
    box(q,x,0,0,.146,.133,.014,0xa3afaf);
    print(q,x,0,.008,.138,.128,...(s===1?[1690,913,316,309]:[521+(j?1:4)*116,904,115,107]))
   }
  }
 }else if(food){
  cabinet(-.73,1.64,0x9f967a,.87);
  for(const x of [-1.426,-.064])B(x,1.202,.967,.033,.68,.034,frame);
  B(-.74,1.565,.863,1.51,.054,.557,frame);
  for(let j=0;j<3;j++){
   const x=-1.24+.475*j;
   cyl(p,x,1.036,.853,.193,.177,.33,0x9ea59d,12);
   cyl(p,x,1.214,.853,.126,.207,.047,0xccc7b4,12);
   cyl(p,x,1.253,.853,.038,.038,.037,0x39413a,8)
  }
  for(let j=0;j<2;j++){
   const x=.52+.565*j;
   B(x,.413,.997,.35,.047,.32,j?0x437978:0xad4c35);
   for(const k of [-1,1])B(x+k*.128,.27,.997,.04,.241,.266,0x784637)
  }
  P(-wall+.28,1.615,1.143,.295,.521,1843,1640,96,162)
 }else if(id===2||id===5){
  cabinet(-.89,1.36,0x8f7962);
  B(-.975,1.152,.807,.64,.453,.391,0xada994);
  B(-.975,1.16,1.013,.546,.322,.035,id===2?0x344345:0x7d969a);
  B(.736,.631,.716,1.01,.953,.72,0x8f9996);
  B(.736,1.133,.698,1.09,.084,.795,0xc6c7b0);
  for(let i=0;i<3;i++)B(.736,.427+i*.17,1.091,.913,.025,.041,frame)
 }else{
  cabinet(.49,1.81,0x56685d);
  for(let k=0;k<2;k++){
   if(id===4)P(.494,.408+k*.245,1.094,1.714,.213,9+880*k,1819,562,208);
   else if(id===1)P(.494,.408+k*.245,1.094,1.714,.213,ax+15,ay+126+k*47,481,42);
   else P(.494,.408+k*.245,1.094,1.714,.213,1,1350+k*221,500,212);
   B(.49,.277+k*.242,1.112,1.784,.021,.056,trim)
  }
  const x=-1.043;
  B(x,1.039,.595,.85,1.774,.667,0x675644);
  P(x,1.04,.931,.761,1.631,ax+7,ay+19,147,298);
  for(let j=0;j<6;j++)B(x,.236+j*.276,.944,.823,.022,.095,trim);
  const sign=id===0?1:id===4?2:4;
  P(wall-.232,1.615,1.134,.285,.501,1537+102*sign,1640,98,162);
  if(id===1){
   for(let j=0;j<5;j++){
    cyl(p,.04+j*.151,1.049,.928,.037,.042,.238,0x926241,8);
    cyl(p,.04+j*.151,1.196,.928,.019,.028,.066,0x566b4d,8)
   }
  }else if(id===4){
   for(let j=0;j<5;j++){
    const a=.052+.251*j;
    B(a,1.087,.85,.232,.31,.023,wood);
    P(a,1.087,.864,.228,.30,j*63,1350,60,210)
   }
  }else for(let j=0;j<5;j++)B(.914+.019*(j%2),.951+.041*j,.887,.411,.039,.28,j%2?0xd6ae6b:0xb56347)
 }
}
