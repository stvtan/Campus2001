// Furnishings in the local coordinates of the round music room.
const musicBounds=[];
function musicObstacle(x,z){
 for(const [a,b,c,s,w,d] of musicBounds){
  const X=x-a,Z=z-b;
  if(Math.abs(X*c-Z*s)<w&&Math.abs(X*s+Z*c)<d)return true;
 }
 return false
}
function musicInside(p){
 const originalSeed=seed0;seed0=9182001;musicBounds.length=0;
 function bound(x,z,a,w,d){musicBounds.push([x,z,Math.cos(a),Math.sin(a),w*.5+.22,d*.5+.22])}
 const finish=joinery(),{beveled,brass,curtain}=finish,wood=finish.plywood[0],edge=finish.glaze;
 // Interior side of the perimeter walls, flooring and a curtain against the adjoining wing.
 for(const obj of p.children){
  if(obj.isMesh && obj.geometry.type==='CylinderGeometry' && Math.abs(obj.position.y-.003)<.0001)obj.material=finish.boards;
  if(obj.isMesh && obj.material===mat(0xf9efdb))obj.material=finish.lime;
  if(obj.isMesh && obj.material===mat(0x97b7a1))obj.material=finish.mint;
  if(obj.isGroup){
   for(const part of obj.children){
    if(part.isMesh && part.material===mat(0xf9efdb))part.material=finish.lime;
    if(part.isMesh && part.material===mat(0x97b7a1))part.material=finish.mint;
   }
  }
 }
 cyl(p,0,3.418,0,5.47,5.47,.021,finish.lime,48);
 box(p,0,.065,-4.58,5.33,.11,.055,0x527263);
 for(let i=1;i<14;i++){
  const g=group(p,0,0,0,tw*i/14);
  box(g,0,3.36,5.255,2.43,.105,.122,finish.lime);
  if(Math.cos(ma+tw*i/14)<.19)continue;
  for(const sign of [-1,1])curtain(g,sign*1.005,2.801,5.075,.365+.069*Math.sin(i*3+sign),1.95,i+sign,-sign)
 }
 const thick=group(p,0,0,0,-2.037);
 box(thick,0,3.256,5.025,3.49,.317,.153,finish.lime);
 rod(thick,-1.764,3.121,4.968,1.764,3.121,4.968,.029,brass,8);
 for(const sign of [-1,1])curtain(thick,sign*1.725,3.103,4.96+sign*.017,1.771,3.054,sign*3,-sign);
 box(thick,0,.058,5.024,3.25,.088,.054,0x4d6860);
 const ink=0x191716,ivories=0xfff1ce;
 const slim=(g,x,y,z,w,h,d,m,tilt=0)=>{const q=box(g,x,y,z,w,h,d,m);q.rotation.x=tilt;return q};
 // Four original 4/4 measures. Degrees are counted from middle C.
 const tune=[[0,2,1,3],[4,5,4,2],[3,1,2,4],[1,0,0]];
 function staff(c,x,y,spacing,dx,color,pen,seq,numbers){
  c.save();c.translate(x,y);c.scale(dx,spacing);
  c.lineCap='round';c.lineJoin='round';
  function line(X,Y,A,B,t=1){
   c.beginPath();c.moveTo(X,Y);c.lineTo(A,B);c.lineWidth=pen*t;c.strokeStyle=color;c.stroke()
  }
  c.fillStyle=color;c.strokeStyle=color;
  for(let k=0;k<5;k++)line(.1,k,49.25,k,.58);
  // Treble clef, with the interior curl centred on the G line.
  c.beginPath();c.lineWidth=pen*1.45;
  c.moveTo(1.82,3.8);c.bezierCurveTo(.4,2.74,2.46,1.26,3.2,2.91);
  c.bezierCurveTo(3.97,4.76,.45,5.28,.41,3.09);
  c.bezierCurveTo(.35,1.53,3.86,.3,1.9,-1.87);
  c.bezierCurveTo(.69,-.79,2.4,2.35,2.48,5.15);
  c.bezierCurveTo(2.53,6.35,1.24,6.28,1.27,5.61);c.stroke();
  c.beginPath();c.arc(1.38,5.55,.29,0,tw);c.fill();
  c.font='bold 2.28px Georgia,serif';c.textAlign='center';
  for(const k of [1.87,3.9])c.fillText('4',4.81,k);
  for(let b=0;b<4;b++){
   const X=6.18+b*10.72;
   line(X+10.72,0,X+10.72,4);
   if(b===3)line(49.25,0,49.25,4,2.7);
   seq[b].forEach((v,j)=>{
    const xx=X+1.26+2.57*j,yy=5-.5*v,high=v>=6,half=j===2&&seq[b].length===3;
    if(!v)line(xx-.86,5,xx+.86,5,.85);
    c.beginPath();c.ellipse(xx,yy,.635,.405,-.48,0,tw);
    c.lineWidth=pen*1.6;if(half)c.stroke();else c.fill();
    const off=high?-.548:.548;line(xx+off,yy-off*.35,xx+off,yy+(high?3.2:-3.2),1.14);
    if(numbers){
     c.font='italic 1.67px Georgia,serif';c.fillStyle='#ffde9d';c.fillText(v+1,xx,8.16);
     if(half)c.fillText('–',xx+2.57,8.16);
     c.fillStyle=color
    }
   });
   if(numbers)line(X+10.72,6.98,X+10.72,8.17,.75)
  }
  c.restore()
 }
 const chalk=paint(1536,512,(c,w,h)=>{
  c.fillStyle='#1e423b';c.fillRect(0,0,w,h);
  for(let i=0;i<475;i++){
   c.fillStyle='rgba(235,247,216,.017)';c.beginPath();c.ellipse(rand()*w,rand()*h,26+125*rand(),2+rand()*15,rand()*.36-.18,0,tw);c.fill()
  }
  function hand(t,x,y,size,col){
   c.font=size+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';c.fillStyle=col;
   for(const l of t){
    c.save();c.translate(x,y+rand()*4-2);c.rotate((rand()-.5)*.091);c.transform(1,0,-.085,1,0,0);c.fillText(l,0,0);c.restore();x+=c.measureText(l).width+size*.082
   }
  }
  hand('视唱练习',77,104,70,'#ffe09c');
  c.strokeStyle='#ffd093';c.beginPath();c.moveTo(76,124);c.quadraticCurveTo(250,129,384,121);c.lineWidth=3;c.stroke();
  hand('1 = C',603,97,53,'#edfff8');hand('四四拍',859,94,49,'#ffe6ab');hand('中速　连贯',1175,94,43,'#efc7bb');
  staff(c,69,216,28,28.3,'#edf9e9',.101,tune,true);
  hand('简谱',94,443,46,'#ffdea2');
  finish.chalkDust(c,w,h);noise(c,w,h,34)
 });
 const panel=group(p,0,1.861,-4.58);
 box(panel,0,0,0,4.79,1.645,.089,edge);
 box(panel,0,0,.04,4.715,1.561,.033,0x294e44);
 card(panel,0,0,.059,4.64,1.523,mapped(chalk,{emissiveMap:chalk,emissive:0x6b6963}));
 for(let t of [-1,1]){
  box(panel,0,t*.803,.045,4.79,.036,.055,wood);
  box(panel,t*2.373,0,.045,.04,1.643,.055,wood)
 }
 box(panel,0,-.817,.088,4.813,.04,.164,wood);
 box(panel,-.092,-.768,.102,.156,.048,.084,0x63462e);
 box(panel,-.092,-.738,.102,.156,.019,.084,0xb27b3d);
 for(let k=0;k<4;k++)box(panel,.13+k*.09,-.785,.11,.068,.014,.014,[0xf3dfb7,0xffaba8,0xffedda,0xffecbe][k],k*.145);
 // Walnut upright, lacquer highlights, brass pedals, keyboard and adjustable music desk.
 const yaw=.445,px=-1.87,pz=-3.16,body=group(p,px,0,pz,yaw);
 const {walnut,glaze,shadow:dark}=finish;
 const b=(...a)=>box(body,...a);
 bound(px,pz,yaw,1.53,.677);
 shade(body,0,.017,0,2.51,1.16);
 b(0,.667,-.126,1.48,1.207,.365,walnut);
 b(0,.129,-.112,1.5,.115,.406,dark);
 b(0,1.281,-.127,1.536,.048,.447,dark);
 beveled(body,0,1.309,-.127,1.53,.019,.44,.006,glaze);
 b(0,1.298,.097,1.508,.003,.005,brass);
 b(0,.661,.351,1.49,.003,.004,glaze);
 b(0,.395,.067,1.316,.434,.039,glaze);
 b(0,.391,.089,1.253,.378,.015,walnut);
 b(0,1.063,.057,1.389,.336,.052,glaze);
 b(0,1.074,.083,1.329,.29,.01,walnut);
 for(const sign of [-1,1]){
  b(sign*.645,1.091,.09,.003,.249,.003,brass);
  b(sign*.617,.393,.1,.004,.336,.005,glaze);
  b(0,.393+.165*sign,.1,1.238,.004,.006,glaze);
  b(0,1.091+.125*sign,.09,1.294,.003,.003,brass);
 }
 b(0,.645,.044,1.52,.088,.614,dark);
 b(0,.697,.21,1.39,.032,.265,ink);
 b(0,.871,.088,1.351,.192,.069,dark);
 b(0,.819,.126,.189,.017,.008,brass);
 b(0,.774,.124,1.294,.013,.021,0x953a31);
 for(const sign of [-1,1]){
  const x=.711*sign;
  beveled(body,x,.765,.167,.112,.123,.37,.012,walnut);
  b(x,.365,.265,.072,.514,.076,dark);
  b(x,.101,.013,.112,.085,.649,dark);
  for(let z of [-.236,.265])cyl(body,x,.042,z,.034,.034,.074,brass,8);
  for(let h of [.176,.54])b(x,h,.265,.092,.057,.097,glaze);
  b(x,.654,.349,.09,.043,.012,glaze);
  b(x,1.057,.058,.052,.386,.061,dark);
  b(x,1.272,.099,.049,.017,.01,brass)
 }
 for(let k=-1;k<=1;k++){
  const x=k*.063;
  rod(body,x,.103,.089,x,.059,.237,.009,brass);
  b(x,.062,.234,.039,.015,.089,brass)
 }
 // 52 white and 36 raised black keys, A0 through C8.
 for(let k=0;k<52;k++){
  const x=(k-25.5)*.0236;
  beveled(body,x,.733,.233,.02261,.041,.229,.0014,k%4?ivories:0xf5ead3);
  if(k!==51&&[0,2,3,5,6].includes(k%7))beveled(body,x+.0118,.769,.187,.0133,.031,.138,.0015,0x151419)
 }
 slim(body,0,.995,.175,.57,.309,.021,walnut,-.257);
 b(0,.864,.234,.587,.022,.096,glaze);
 const sheet=paint(512,648,(c,w,h)=>{
  c.fillStyle='#fff3d1';c.fillRect(0,0,w,h);
  c.font='bold 25px "Noto Serif CJK SC",serif';c.fillStyle='#372c22';c.textAlign='center';c.fillText('视 唱 练 习',256,51);
  for(let i=0;i<6;i++)staff(c,28,93+i*93,8.3,9.2,'#352f23',.116,tune.map(seq=>seq.map(v=>(v+i)%7)),false);
  noise(c,w,h,8)
 });
 const pages=mapped(sheet,{emissive:0x3a342a});
 const booklet=group(body,0,1.018,.202);booklet.rotation.x=-.257;
 for(const s of [-1,1]){
  const leaf=group(booklet,s*.107,0,.015,-s*.114);
  box(leaf,0,0,0,.222,.296,.017,0x7f3a2e);
  box(leaf,0,0,.008,.219,.285,.012,ivories);
  card(leaf,0,0,.015,.215,.282,pages)
 }
 // Pendulum metronome on the piano lid.
 const clock=group(body,.56,1.318,-.077);
 mesh(clock,new T.CylinderGeometry(.018,.082,.217,4,1,false,pi/4),0x91563b,0,.109,0);
 slim(clock,0,.119,.037,.034,.181,.008,ivories,-.201);
 for(let k=0;k<9;k++)box(clock,0,.05+k*.016,.055-k*.0033,.019,.003,.002,ink);
 rod(clock,0,.035,.068,.032,.212,.036,.0037,brass,5);box(clock,.014,.113,.054,.028,.023,.017,dark);
 const seat=group(body,0,0,.827);
 bound(px+Math.sin(yaw)*.827,pz+Math.cos(yaw)*.827,yaw,.685,.378);
 shade(seat,0,.017,0,1.21,.75);box(seat,0,.414,0,.658,.064,.351,dark);
 beveled(seat,0,.463,0,.682,.055,.372,.023,0x43312b);
 for(let side of [-1,1])box(seat,0,.451,.185*side,.642,.005,.003,0x634335);
 for(let x of [-.273,.273])for(let z of [-.129,.129])box(seat,x,.204,z,.05,.403,.05,walnut);
 for(let i=-2;i<=2;i++)for(let j of [-.077,.077])cyl(seat,i*.111,.491,j,.008,.008,.003,0x191211,6);
 // Vintage plywood chairs with painted iron frames.
 const seats=finish.plywood;
 for(let row=0;row<6;row++)for(let i=0;i<(row===5?2:4);i++)for(const s of [-1,1]){
  const x=s*(1.112+i*.748)+(rand()-.5)*.046,z=-.56+row*.893-.07*(x*x-1.24)+(rand()-.5)*.059;
  const a=.66*Math.atan2(x,z+4.78)+(rand()-.5)*.068,q=group(p,x,0,z,a);
  const varnish=seats[Math.floor(rand()*3)],iron=finish.iron;
  bound(x,z,a,.418,.468);shade(q,0,.017,.03,.97,.9);
  beveled(q,0,.439,0,.408,.033,.385,.011,varnish);
  for(const side of [-1,1]){
   const xx=side*.17;
   slim(q,xx,.22,-.163,.026,.442,.026,iron,.062);
   slim(q,xx,.388,.173,.026,.765,.026,iron,.049);
   box(q,xx,.404,.003,.026,.041,.365,iron);
   box(q,xx,.186,0,.021,.022,.324,iron)
  }
  box(q,0,.397,-.145,.34,.042,.026,iron);
  box(q,0,.182,.162,.343,.023,.023,iron);
  beveled(q,0,.712,.216,.412,.148,.024,.011,varnish).rotation.x=.097;
  for(let X of [-.17,.17]){
   rod(q,X,.714,.223,X,.714,.233,.007,brass,8);
   for(let Z of [-.174,.156])box(q,X,.021,Z,.032,.029,.032,0x383531)
  }
 }
 seed0=originalSeed;
}

// The approach from the courtyard is based on an eyewitness recollection.
// The upper band, paired windows, projecting roof frame and link are based on the 2015/16 panorama.
const mx=35.31,mz=5.90,ma=-.91,ms=Math.sin(ma),mc=Math.cos(ma);
// North-up aerial and 2017 satellite outline. The curved facade faces the courtyard.
const musicShell={half:9.3,depth:11.6,radius:6.12};
const link2={start:5.05,bend:17.8,z:3.56,south:8.60,half:1.341,door:29.07,end:30.89};
const linkPosts=[];
function linkSide(offset,end=link2.end){
 const {start,bend,z,south}=link2;
 return [[start,z+offset],[bend-offset,z+offset],[bend-offset,south+offset],[end,south+offset]]
}
function musicFootprint(){
 const {half,depth,radius}=musicShell;
 const pts=[[mx-half,mz],[mx,mz-depth],[mx+half,mz]];
 for(let i=0;i<=32;i++)pts.push([mx+radius*Math.cos(pi*i/32),mz+radius*Math.sin(pi*i/32)]);
 return pts
}
function musicCoord(u,v){return [mx+mc*u+ms*v,mz-ms*u+mc*v]}
function musicCan(x,z){
 let a=x-mx,b=z-mz,u=a*mc-b*ms,v=a*ms+b*mc,r=Math.hypot(u,v);
 // The two straight flanks enclose the uncharted area behind the fitted classroom.
 if(r>6.08&&b<.36&&Math.abs(a)<musicShell.half*(1+b/musicShell.depth)+.43)return false;
 if(r>6.08&&v<4.8)return null;
 if(v>=4.65&&v<=7.03&&Math.abs(u)<1.47){
  if(v>5.02&&Math.abs(u)>.65)return false;
  if(Math.abs(u)<.68)return !musicObstacle(u,v)
 }
 if(r>6.08)return null;
 if(r>5.06||v< -4.38)return false;
 return !musicObstacle(u,v)
}
function buildMusic(p){
 const q=group(p,mx,.156,mz,ma),wall=0xf9efdb,dado=0x97b7a1,base=0x577569,edge=0x456167,cap=0xd3c1a2;
 const planks=brick('#cb9368','#906549',4,22,3.3,22,true);
 const trim=brick('#c7ac89','#b5a082',18,27,3.46,16);
 // Tangential wall panels leave actual voids between the columns.
 const N=14,a=tw/N,r=5.31,w=2*r*Math.tan(a*.5),R=musicShell.radius;
 cyl(q,0,-.096,0,5.72,5.72,.191,slate,56);
 cyl(q,0,.003,0,5.48,5.48,.014,planks,56);
 // Join the southern semicircle to the two straight walls. The roof uses
 // the very same outline as the plan, without a second circular roof beneath it.
 const {half:wide,depth}=musicShell;
 const hull=group(p,mx,0,mz);
 const shape=new T.Shape(musicFootprint().map(([x,z])=>new T.Vector2(x-mx,mz-z)));
 function plate(y,h,material){
  const geometry=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});
  mesh(hull,geometry,material,0,y,0).rotation.x=-pi/2
 }
 plate(3.56,.26,0xb5a388);plate(7.36,.16,ivory);plate(7.52,.06,0x54575b);
 // The northern walls are outside the original piano and blackboard area.
 const sideLen=Math.hypot(wide,depth);
 for(const side of [-1,1]){
  const a=Math.atan2(-side*depth,wide);
  const g=group(hull,side*wide/2,0,-depth/2,a);
  box(g,0,4.215,0,sideLen+.10,8.43,.19,ivory);
  box(g,0,1.78,-.102,sideLen,3.56,.05,redtile);
  box(g,0,8.46,0,sideLen+.19,.106,.29,0xd3d0c3);
  for(let h of [3.67,7.39])box(g,0,h,-.089,sideLen+.16,.13,.18,0xc2bcae);
  for(let j=-1;j<=1;j++)for(let f=0;f<2;f++)
   windowAt(g,j*3.69,1.91+f*3.62,-.157,2.84,1.68,pi,2);
  for(const [h,w,y,m] of [[3.58,5.39,1.79,redtile],[4.66,R,6.12,ivory],[.11,R,8.46,0xd3d0c3]])
   box(hull,side*(wide+w)/2,y,0,wide-w+.08,h,.21,m)
 }
 for(const [y,h,radius,m] of [[4.115,.89,R,ivory],[5.384,1.67,R-.29,0x3e4340],
  [6.74,1.078,R,ivory],[7.291,.034,R-.017,0xc9c5b9],[7.802,.994,R,ivory],[8.322,.049,R+.012,0xd7d3c6]])
  mesh(hull,new T.CylinderGeometry(radius,radius,h,64,1,true,-pi/2,pi),m,0,y+.156,0);
 // Inside face and coping of the arc meet the two short straight parapets.
 const inside=new T.CylinderGeometry(R-.17,R-.17,.86,64,1,true,-pi/2,pi);
 inside.scale(-1,1,1);
 mesh(hull,inside,0x595958,0,8.01,0);
 const coping=new T.RingGeometry(R-.19,R+.04,64,1,pi,pi);
 mesh(hull,coping,0xd3d0c3,0,8.503,0).rotation.x=-pi/2;
 const sash=0x555350,catchLight=0xb6b3a7;
 const smoke=reflective(new T.MeshStandardMaterial({color:0x283337}));
 for(let i=0;i<N;i++){
  const t=i*a,b=group(q,0,0,0,t),blank=Math.cos(ma+t)<.19;
  let face=(u,h,y,d=0.24,col=wall,rad=r+.12,bw=w+.105)=>box(b,u,y,rad,bw,h,d,col);
  if(i){
   face(0,.94,.47,.26,wall);
   face(0,.79,.405,.033,dado,r-.023,w+.006);face(0,.112,.06,.038,base,r-.036,w);
   face(0,.79,3.084,.26,wall);
   if(blank)face(0,1.84,1.82,.26,wall);
   else{
    let glass=group(b,0,1.827,r+.086);
    for(let h of [-.892,.44,.889])box(glass,0,h,0,1.89,.052,.124,edge);
    for(let j=-2;j<=2;j++)box(glass,j*.46,0,0,.041,1.78,.132,edge);
    box(glass,0,0,0,1.84,1.77,.021,groundGlaze);
    box(glass,0,-.923,0,2.04,.086,.46,0xc4b69d);
    for(let s of [-1,1]){
     face(s*(.93+(w/2-.93)/2),1.83,1.823,.26,wall,r+.12,w/2-.87);
     for(let k=0;k<3;k++)cyl(glass,s*(.876-.058*k),-.01,-.139,.069,.072,1.87,k%2?0xb1c3ba:0xbad1c0,8);
    }
    rod(glass,-1.094,.98,-.19,1.094,.98,-.19,.025,0x7b7060)
   }
   // Cladding stops at the window jambs. The lime and mint finish inside is retained.
   const jamb=r+.269,span=2*(jamb+.027)*Math.tan(a/2)+.005;
   face(0,.195,.094,.069,0x70584c,jamb,span);
   if(blank)face(0,3.235,1.806,.052,redtile,jamb,span);
   else{
    face(0,.763,.571,.052,redtile,jamb,span);
    face(0,.727,3.0575,.052,redtile,jamb,span);
    for(let side of [-1,1])
     face(side*(span/2+.91)/2,1.742,1.823,.052,redtile,jamb,span/2-.91);
    box(b,0,.929,jamb-.024,1.99,.062,.269,0xbaa891);
    for(let k=-5;k<=5;k++)box(b,k*.156,1.816,jamb-.031,.017,1.722,.021,0xc8c9c1);
    for(let h of [.998,1.733,2.625])box(b,0,h,jamb-.034,1.858,.028,.033,0xc9c8bc);
   }
  }else{
   for(let s of [-1,1])box(b,1.20*s,1.73,5.461,.193,3.47,.42,wall);
   face(0,.613,3.19,.36,ivory,r+.127,w+.19);
   doubleDoors(b,0,.006,r+.126,0,1.091,'音 乐 教 室');
   // The courtyard doors sit under the cantilever, without a second canopy.
   box(b,0,3.093,5.603,2.7,.46,.051,redtile);
   box(b,0,3.377,5.612,2.85,.113,.287,0xd9d0bd);
   for(let s of [-1,1]){
    box(b,s*1.37,1.715,5.557,.323,3.43,.439,redtile);
    box(b,s*1.37,.177,5.557,.37,.356,.49,0x907d66);
    box(b,s*1.37,3.31,5.557,.375,.101,.488,cap);
   }
   box(b,0,-.075,5.99,3.45,.16,1.27,slate);
   box(b,0,-.12,6.755,3.78,.085,.37,slate);
   for(let y of [0,-.082]){
    const z=y===0?6.604:6.913;
    box(b,0,y,z,y===0?3.45:3.78,.022,.083,0xa29b8e);
    for(let j of [1,2])box(b,0,y+.009,z-.04-j*.016,3.34,.006,.007,0x827969)
   }
  }
  if(Math.cos(ma+t+a*.5)<0)continue;
  // Nearest upper bay aligns with the westward glazed link. Piers project beyond
  // the window heads and sills, a detail visible in both Jin Cang Road views.
  const bay=group(q,0,0,0,t+a*.5),e=R-.169;
  mesh(b,new T.CylinderGeometry(R,R,1.65,5,1,true,-.091,.182),ivory,0,5.38,0);
  if(i!==12&&i!==13){
   box(b,0,5.396,R+.051,1.005,2.82,.214,trim);
   box(b,0,6.812,R+.056,1.016,.046,.223,0xd0ba9c);
   box(b,0,3.982,R+.041,.988,.024,.174,0xa79a89);
  }
  if(i===12){
   box(bay,0,5.386,e,1.724,1.669,.172,smoke);
   continue;
  }
  for(let side of [-1,1]){
   box(bay,side*.827,5.38,e+.039,.081,1.667,.226,ivory);
   box(bay,side*.78,5.38,e,.049,1.633,.101,sash);
   box(bay,side*.387,5.38,e-.032,.769,1.624,.022,(i+(side>0?1:0))%4?shadedGlass:smoke);
  }
  box(bay,0,5.38,e+.007,.057,1.632,.106,sash);
  box(bay,.013,5.38,e+.062,.018,1.623,.012,catchLight);
  for(let h of [4.584,5.742,6.179])box(bay,0,h,e+.009,1.606,.048,.095,sash);
  box(bay,0,5.758,e+.061,1.576,.012,.013,catchLight);
  box(bay,0,4.552,e+.042,1.739,.044,.257,0xd3cec2)
 }
 let roof=group(q,0,0,0,1.421);
 for(let j of [-1,1])box(roof,j*1.19,8.71,5.756,.346,1.104,.321,trim);
 box(roof,0,9.394,5.756,2.728,.397,.331,trim);
 box(q,0,1.721,-4.759,5.32,3.416,.221,wall);box(q,0,.414,-4.632,5.35,.821,.048,dado);
 for(let u of [-2.7,0,2.7])for(let v of [-2.36,1.625]){
  box(q,u,3.276,v,1.44,.108,.275,0xadb1a3);
  for(let t of [-1,1]){box(q,u+.53*t,3.36,v,.021,.182,.017,steel);
  box(q,u,3.216,v+.078*t,1.35,.053,.059,new T.MeshBasicMaterial({color:0xfff9d9}))}
 }
 musicInside(q);
 // The link above the trellis has slender bronze sashes, red masonry posts
 // and a deep shadow beneath a shallow pitched metal roof.
 const bridge=group(p),m=0x674538,metal=0x493c36;
 const {start:x0,end:x1,z,half,door,bend,south}=link2;
 const deckY=frontSurface(1);
 // Three non-overlapping rectangles make both 90-degree corners flush.
 function strip(d,y,h,material,skip=0){
  for(const [l,r,n,s] of [[x0+skip,bend+d,z-d,z+d],[bend-d,bend+d,z+d,south-d],
                         [bend-d,x1,south-d,south+d]])
   box(bridge,(l+r)/2,y,(n+s)/2,r-l,h,s-n,material)
 }
 strip(1.508,deckY-.159,.318,ivory);
 strip(1.335,deckY+.006,.012,hallStone());
 box(bridge,x0/2,deckY+.006,2.34,x0,.012,2.32,hallStone());
 strip(1.532,6.695,.128,metal,.22);
 strip(1.69,6.814,.123,m,.22);
 strip(1.71,6.916,.085,0x896254,.22);
 // Lintel and jambs frame the opening where the gallery meets the stair tower.
 box(bridge,5.05,6.925,2.85,.26,1.35,1.55,ivory);
 for(const s of [-1,1])box(bridge,5.05,5.05,2.85+.697*s,.23,2.45,.11,m);
 label(bridge,4.913,6.50,2.85,1.16,.29,'二 楼 连 廊','#275548','#fff8d2',-pi/2);
 // Only the first-floor music room is documented. Stop at the upper entrance.
 const endDoor=group(bridge,door,deckY,south,-pi/2);
 box(endDoor,0,1.42,0,2.65,2.84,.16,ivory);
 for(let side of [-1,1]){
  box(endDoor,.55*side,1.165,.108,1.084,2.33,.08,m);
  box(endDoor,.55*side,1.551,.159,.922,1.344,.019,smoke);
  box(endDoor,.11*side,1.06,.21,.042,.376,.056,cap);
 }
 label(endDoor,0,2.56,.094,1.38,.307,'音 乐 楼  ·  二 楼','#275548','#fff8d2');
 // Sweep posts and glazing around both sides. Each corner owns one shared post.
 linkPosts.length=0;
 for(const side of [-1,1]){
  const path=linkSide(side*half);
  for(let k=0;k<path.length-1;k++){
   const [x,Z]=path[k],[X,B]=path[k+1],L=Math.hypot(X-x,B-Z);
   const turn=-Math.atan2(B-Z,X-x),g=group(bridge,x,0,Z,turn);
   const count=Math.max(2,Math.round(L/3.08)),bay=L/count;
   const bar=(y,h,w,t)=>box(g,L/2,y,0,L,h,w,t);
   bar((deckY+4.38)/2,4.38-deckY,.183,ivory);
   bar(4.376,.058,.262,0xc6baaa);bar(3.514,.105,.229,0xc3b6a0);bar(6.632,.111,.133,metal);
   for(let h of [4.428,5.943,6.097])bar(h,h===5.943?.035:.061,.075,metal);
   for(let i=0;i<count;i++){
    const t=i*bay,c=t+bay/2,px=x+(X-x)*i/count,pz=Z+(B-Z)*i/count;
    box(g,t,5.51,0,.146,2.223,.166,m);
    if(px>12.4&&px<28.6){
     linkPosts.push([px,pz]);
     box(g,t,1.778,0,.38,3.56,.394,redtile);
     box(g,t,.196,0,.454,.404,.465,0x8c7d69);
     box(g,t,3.41,0,.505,.146,.528,0xb19880);
     box(g,t,5.521,side*.049,.234,2.321,.224,m);
     box(g,t,4.35,side*.092,.28,.197,.243,cap)
    }
    for(let j=1;j<4;j++)box(g,t+j*bay/4,5.51,0,.048,2.221,.091,metal);
    for(let s of [-1,1])box(g,c+s*(bay/2-.211),5.51,0,.034,2.209,.074,metal);
    box(g,c,5.505,-.038*side,bay-.092,2.201,.027,groundGlaze);
    box(g,c,6.344,-.111*side,bay-.092,.478,.026,smoke)
   }
  }
 }
 // The ground trellis ends before the first bend.
 // Connect their rear ends to the gallery, leaving the path under it open.
 for(let i=0;i<3;i++){
  let x=8.5+i*3.1;
  box(bridge,x,3.02,5.61,.19,.165,2.47,0x5d4030);
  box(bridge,x,3.276,4.754,.236,.399,.234,0x5d4030);
  for(let side of [-1,1]){
   const post=8.6+side*1.35;
   box(bridge,x,2.696,post,.352,.07,.352,0xc6ad8c);
   box(bridge,x,2.639,post,.326,.041,.326,0x7d5141);
   box(bridge,x,.479,post,.364,.083,.364,0xb8a285);
  }
 }
 for(let h=0;h<5;h++)box(bridge,11.6,3.163,4.86+h*.432,7.11,.136,.115,0x583f32);
 for(let j of [-1,1])box(bridge,11.6,2.958,8.6+j*1.35,7.06,.147,.173,0x674532);
 for(let x of [12.18]){
  cyl(p,x,.31,6.11,.38,.233,.561,cap,18);cyl(p,x,.623,6.11,.45,.45,.097,0xb8a489,18);
  bush(p,x,.773,6.11,.443)
  for(let i=0;i<10;i++){let t=i*tw/10;cyl(p,x+.302*Math.cos(t),.95+.05*Math.sin(i),6.11+.31*Math.sin(t),.061,.05,.094,0xb74734,6)}
 }
}


