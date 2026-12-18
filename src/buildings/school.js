const H=3.68,F=19.25,arc=x=>-7.8;
const groundSlabTop=.15;
function curved(p,a,b,y,h,lo,hi,m){
let g=new T.BoxGeometry(b-a,h,hi-lo,Math.max(1,Math.round((b-a)/1.3)),1,1),A=g.attributes.position;
for(let i=0;i<A.count;i++){let x=A.getX(i)+(a+b)/2;A.setXYZ(i,x,A.getY(i)+y,A.getZ(i)+(lo+hi)/2+arc(x))}
g.computeVertexNormals();return mesh(p,g,m)}
function along(p,a,b,y,z,h,d,m){let da=arc(a),db=arc(b);return box(p,(a+b)/2,y,(da+db)/2+z,Math.hypot(b-a,db-da),h,d,m,-Math.atan2(db-da,b-a))}
function windowAt(p,x,y,z,w,h,rot,variant){
let G=group(p,x,y,z,rot);
box(G,0,0,0,w+.12,h+.15,.1,0x787e7c);card(G,0,0,.055,w,h,windows(variant));box(G,0,-h/2-.085,.08,w+.24,.11,.29,0xb1afa6);box(G,0,h/2+.11,.07,w+.19,.092,.25,0xe0dad0);
}
function school(){
let p=group(scene),grid=32/8;
for(let f=0;f<=5;f++){
let y=f*H;
// Only the internal west stair bay is open through the slabs.
const cut=galleryStair.south-galleryStair.north;
if(f>0&&f<=5){
 for(let [a,b,lo,hi] of [[galleryStair.west,classroom.west,cut,11.5],[classroom.west,5.1,0,11.5],[10.9,12.1,0,11.5]])curved(p,a,b,y+.035,.23,lo,hi,ivory);
 curved(p,5.1,10.9,y+.035,.23,0,11.5,ivory);
}else curved(p,-28.1,12.1,groundSlabTop-.23/2,.23,0,11.5,ivory);
if(f===5)break;
for(let s of [-1,1]){
let l=s>0?(f===0?2.95:0):-28,r=s>0?12:(f===0?-2.95:0);
if(s===1){
 if(!f){
  // Keep the garden passage by the foyer open, with a continuous wall to its east.
  curved(p,7.85,r,1.86,3.55,2.34,8.045,ivory);
  curved(p,7.85,r,.44,.61,2.302,2.37,0xb1ae9f);
  windowAt(p,9.91,1.94,-5.53,2.89,1.74,pi,2);
  windowAt(p,7.78,1.96,-2.55,2.53,1.66,-pi/2,2)
 }else if(f===1){
  curved(p,5.05,r,y+1.86,3.55,2.34,9.97,ivory);
  windowAt(p,6.86,y+1.94,-5.53,2.79,1.74,pi,1);
  windowAt(p,10.16,y+1.94,-5.53,2.79,1.74,pi,2)
 }else curved(p,5.05,r,y+1.86,3.55,2.34,11.2,ivory);
}else{
 if(!f){ curved(p,-12,-8,y+3.361,.536,2.34,9.05,ivory);
 // The continuous slab owns the bottom 15 cm, including the north face.
 // Room plinths sit on it. Leave the opening between -12 and -8 clear.
 for(const [a,b,lo] of [[galleryStair.west,classroom.west,cut],[classroom.west,-12,0],[-8,-2.95,2.34]])
  curved(p,a,b,(forecourt.level+groundSlabTop)/2,forecourt.level-groundSlabTop,lo,9.05,ivory);
 }
}
if(f>0&&s>0){
 curved(p,5.05,r,y+.58,1.03,.02,.19,ivory);curved(p,5.05,r,y+1.1,.045,0,.206,0xa4a79e);curved(p,5.05,r,y+1.29,.052,.068,.123,steel)
}
if(f>0&&s<0){curved(p,l,-5.465,y+.58,1.03,11.25,11.49,ivory);curved(p,l,-5.465,y+1.3,.05,11.32,11.38,steel)}
for(let j=0;j<(s<0?7:3);j++){
let x=s*(j+.5)*grid,ry=0,d=arc(x);
if((f>0&&(s<0||j===0))||(s<0&&j>=1))continue;
if(!f&&(!j||s>0)||s<0&&(j===2||j===6)||s<0&&j===0&&f===1)continue;
if(!f&&s<0&&(j===1||j===3)){}else if((s<0&&j===6)||(f===1&&s===-1&&j<2)||(s===1&&f<2&&(j===1||j===2))){} else if(j%2===1){
let door=group(p,x,y+.13,d+2.27,pi+ry);
box(door,0,1.24,0,1.29,2.49,.115,0x545956);box(door,0,1.2,.067,1.15,2.37,.04,0x476463);
box(door,0,1.83,.1,.87,.69,.045,0x23383e);box(door,0,1.82,.131,.86,.027,.025,0x9faca9);box(door,-.44,1.04,.13,.1,.14,.05,0xd1c4a4);
box(door,-.96,2.19,.078,.47,.224,.055,0x254753);
if(f===1)label(door,-.96,2.19,.112,.46,.208,'初二（'+(s<0?8-Math.floor(j/2):1+Math.floor(j/2))+'）班','#26485c','#fff');
}else windowAt(p,x,y+1.94,d+2.22,3.19,1.82,pi+ry,(j+f)%4);
if(s<0&&j===6)windowAt(p,-26,y+1.965,-7.808,3.53,2.66,pi,2);
if(s===-1&&j>0&&j<5){
 const dd=f?0:.45;
 if(j%2)windowAt(p,x,y+1.94+dd*.62,d+9.21,2.7,1.87,ry,3);
 else if(f)frontDoor(p,x,y+.15+dd,d+9.105,f,j);
}
if(s===1&&j>0&&f!==1)windowAt(p,x,y+1.92,d+11.29,3.42,2.02,ry,(f*3+j)%4);
}
}
for(let i=-7;i<=3;i++){
let x=i*4,z=arc(x);if(i===0&&f===0)continue;
if(!f&&x>=-12||x>5){box(p,x,y+1.84,z+.58,.41,3.65,.5,ivory);if(f>0)box(p,x,y+1.19,z+.107,.06,.215,.07,steel);}
if(i< -1){box(p,x,y+1.84,z+10.84,.42,3.65,.42,ivory);if(f>0)box(p,x,y+1.15,z+11.38,.05,.3,.062,steel)}
}
if(f>0)for(let x=-27;x<12;x+=2){if(x>5.05)box(p,x,y+1.19,arc(x)+.107,.04,.21,.056,steel);if(x< -5.48)box(p,x,y+1.17,arc(x)+11.35,.045,.31,.05,steel)}
if(f!==1)curved(p,5.3,12,y+.15,.42,11.18,11.7,0xc7c1ae);
}

for(let s of [-1,1]){
curved(p,s===1?-28:classroom.west,s===1?-5.5:12,18.81,.79,s===1?11.28:0,s===1?11.53:.23,ivory);if(s===1)curved(p,2.48,12,18.81,.79,11.28,11.53,ivory);
}
curved(p,classroom.west,12,18.58,.08,.22,11.24,0x868584);
curved(p,galleryStair.west,classroom.west,18.58,.08,galleryStair.south-galleryStair.north,11.24,0x868584);
curved(p,classroom.west,11.95,19.25,.088,-.03,.26,0xc3c0b5);
// Leave a full-height opening into the glass link on level two only.
box(p,11.95,9.56,-2.815,.26,19.12,9.97,ivory);
for(const [a,b] of [[0,frontSurface(1)],[6.67,19.12]])
 box(p,11.95,(a+b)/2,2.935,.26,b-a,1.53,ivory);
// Stop the parapet at the side of the west landing, clear of the exit.
along(p,classroom.west,-19,19.72,.16,.05,.05,steel);
for(let i=-19;i<12;i+=4){box(p,i,19.47,arc(i)+.15,.039,.45,.051,steel);along(p,i,Math.min(i+4,12),19.72,.16,.05,.05,steel)}
// Raised shallow roof of the front gallery
const tile=brick('#894b3d','#733c2e',28,12,3.42,22);
const roofWidth=-5.62-classroom.west,roofX=classroom.west+roofWidth/2;
for(let j of [-1,1])box(p,roofX,19.28,-2.04+j*2.66,roofWidth,.18,5.47,tile).rotation.x=.15*j;
box(p,roofX,19.69,-2.04,roofWidth,.21,.27,0x71362d);

wings(p);
buildFoyer(p);for(let f=0;f<=5;f++)teachingFloor(p,f);buildFrontOffice(p);buildWindowBay(p);buildTowerStairs(p);buildEndStairs(p);
tower(group(p,0,0,-2.65));
}
function tower(p){
// Local z = school z + 2.65. Ground-level passage continues through to the rear court.
const G=group(p),roof=7*H+.4,soffit=3.54,rx=2.33,rz=7.34,r=3.09;
const sector=(x,z,y,h,radius,a,b,m,open=true,n=28)=>
  mesh(G,new T.CylinderGeometry(radius,radius,h,n,1,open,a,b-a),m,x,y,z);
const body=(x1,x2,z1,z2,y1,y2,m=ivory)=>box(G,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,x2-x1,y2-y1,z2-z1,m);
// The left portion is a real stairwell. Only the outer shell spans the storeys.
// West wall seen from the yard. The return flight rises towards the gallery.
// The reveals and sloping sill are solid. There is no glass in the openings.
const west0=-5.43,west1=-5.275,along0=3.872,along1=6.536;
const stairAperture=(f,z)=>{
 const top=frontSurface(f+1),low=frontSurface(f),rise=(top-low)*.5;
 return top-rise*(z-3.70)/2.70+1.112;
};
body(west0,west1,6.20,along0+2.65,.008,roof+.30);
body(west0,west1,along1+2.65,10.19,.008,roof+.30);
function slopeWall(a,b,c,d,x=west0,X=west1,material=ivory){
 const g=new T.BoxGeometry(X-x,1,along1-along0),v=g.attributes.position;
 for(let i=0;i<v.count;i++){
   let atSouth=v.getZ(i)>0,upper=v.getY(i)>0;
   v.setY(i,atSouth?(upper?d:b):(upper?c:a));
 }
 g.computeVertexNormals();
 mesh(G,g,material,(x+X)/2,0,2.65+(along0+along1)/2);
}
let prevA=.008,prevB=.008;
for(let f=0;f<6;f++){
 const a=stairAperture(f,along0),b=stairAperture(f,along1),h=1.372;
 slopeWall(prevA,prevB,a,b);
 slopeWall(a-.045,b-.045,a+.014,b+.014,west0-.026,west1+.025,0xbcb29e);
 slopeWall(a-.064,b-.064,a-.045,b-.045,west0-.013,west0+.005,0x897e6e);
 slopeWall(a+h,b+h,a+h+.025,b+h+.025,west0-.002,west1+.008,0xe4e1d6);
 prevA=a+h+.025;prevB=b+h+.025
}
slopeWall(prevA,prevB,roof+.30,roof+.30);

body(-5.421,-2.442,10.055,10.197,.01,roof+.41);
body(-2.51,-2.372,6.271,10.285,.01,roof+.38);
body(-2.45,rx,10.092,10.32,roof-.61,roof);
body(-5.445,rx,6.20,10.34,roof-.15,roof);
body(rx,rx+r,6.22,rz,soffit,roof);
body(rx,rx+.15,rz,10.19,soffit,roof);
body(-5.35,rx,6.198,6.316,7*H-.05,roof);
// Rounded white face and the period school awards.
const lx=-3.98,lz=7.94,lr=2.84,la=.59,leftTop=roof+.70;
sector(lx,lz,(leftTop+soffit)/2,leftTop-soffit,lr,-la,la,ivory,true);
sector(lx,lz,soffit/2,soffit,lr,-la,.465,ivory,true);
for(const [a,b,h] of [[-la,-.50,.23],[-.5,-.075,.106],[.075,.50,.106],[.50,la,.23]])
 sector(lx,lz,leftTop+h/2,h,lr,a,b,ivory,false,10);
sector(lx,lz,.481,.96,lr+.025,-la,.465,ash);
sector(lx,lz,.997,.06,lr+.043,-la,.465,0x968a77);
for(let i=0;i<3;i++){
 let a=-.369+i*.311,g=group(G,lx,0,lz,a);
 for(let j=0;j<3;j++){
  let y=1.39+j*.612;
  box(g,0,y,lr+.017,.772,.505,.065,0x81583b);
  box(g,0,y,lr+.058,.726,.465,.025,(i+j)%3?0xb48d4e:0xc9a869);
  for(let k=0;k<3;k++)box(g,0,y+.084-.071*k,lr+.077,k?.468:.253,.012,.009,0x774831)
 }
}
let gt=paint(512,1024,(c,w,h)=>{let g=c.createLinearGradient(0,0,20,h);g.addColorStop(0,'#92bad7');g.addColorStop(.32,'#689cbe');g.addColorStop(.76,'#42697d');g.addColorStop(1,'#294554');c.fillStyle=g;c.fillRect(0,0,w,h);
for(let i=0;i<100;i++){c.fillStyle='rgba(237,250,255,.012)';c.beginPath();c.ellipse(rand()*w,rand()*450,60+rand()*100,8+rand()*18,-.17,0,tw);c.fill()}
for(let i=0;i<250;i++){let x=rand()*w;c.fillStyle='rgba(24,58,60,.16)';c.beginPath();c.arc(x,880+rand()*200-115*Math.sin(x/80),rand()*39,0,tw);c.fill()}
for(let i=0;i<4;i++)for(let j=0;j<18;j++){c.fillStyle='rgba(17,32,41,'+(j<16?rand():.48)*.1+')';c.fillRect(i*128,j*h/18,128,h/18)}noise(c,w,h,6)});
// Blue curtain wall. Keep a continuous sky reflection across the panes.
const gx=-2.395,gz=10.264,gw=4.55,gy=4.89,gh=roof-.52-gy,trim=0x304953;
card(G,gx+gw/2,gy+gh/2,gz,gw,gh,reflective(mapped(gt)));
let looking=new T.MeshStandardMaterial({color:0x8ac0d6,roughness:.12,transparent:true,opacity:.205,depthWrite:false,side:T.FrontSide});
card(G,gx+gw/2,gy+gh/2,gz-.064,gw,gh,looking,pi).castShadow=false;
for(let j=0;j<=18;j++)box(G,gx+gw/2,gy+j*gh/18,gz-.066,gw+.074,j%3?.038:.068,.1,trim);
for(let i=0;i<=4;i++)box(G,gx+gw*i/4,gy+gh/2,gz-.066,.057,gh,.105,trim);
for(let i=0;i<=4;i++)box(G,gx+gw*i/4,gy+gh/2,gz+.026,.054,gh+.034,.071,trim);
for(let i=0;i<=18;i++)box(G,gx+gw/2,gy+i*gh/18,gz+.022,gw+.064,i%3?.038:.063,.062,trim);
for(const [i,j] of [[1,3],[2,3],[1,6],[1,9],[2,12],[1,12]]){
  const x=gx+(i+.5)*gw/4,y=gy+(j+.675)*gh/18;
  box(G,x,y,gz+.029,gw/4-.048,.68,.026,0x15232a);
  let q=group(G,x,y+.31,gz+.077);q.rotation.x=-.24;
  box(q,0,-.267,0,gw/4-.076,.536,.062,trim);
  box(q,0,-.265,.032,gw/4-.129,.477,.011,j>8?0x7294aa:0x4d6d7f);
}
body(gx,rx,10.19,10.377,soffit,gy-.017);
body(gx-.103,gx-.015,10.19,10.412,soffit,roof);
body(gx+gw+.019,rx+.01,10.194,rz+r,soffit,roof);
// Seven curved strips of glazing, with reveals, transoms and sills.
const panes=reflective(new T.MeshStandardMaterial({color:0x394851})),sash=0x918e84;
sector(rx,rz,(roof+soffit)/2,roof-soffit,r,0,pi/2,ivory,false);

for(let i=1;i<7;i++){
  let y=i*H+1.975,a=i?.306:.276,b=pi/2-.105;
  sector(rx,rz,y,2.10,r+.013,a,b,panes);
  for(let j=0;j<=7;j++){
    let t=a+j*(b-a)/7;
    box(G,rx+(r+.036)*Math.sin(t),y,rz+(r+.036)*Math.cos(t),j===0||j===7?.088:.047,2.117,.075,sash,t);
  }
  for(let dy of [-1.037,.658,1.027])sector(rx,rz,y+dy,.061,r+.07,a,b,sash);
  sector(rx,rz,y-1.085,.085,r+.088,a-.013,b+.013,0xb7b5a9,false);
}
// Earlier barrel vault over the forecourt. Cross ribs rest on the two long side beams.
const spring=4.04,half=3.18,rise=2.42,rad=(half*half+rise*rise)/(2*rise),ang=Math.asin(half/rad),
      base=spring+rise-rad,back=10.225,front=15.8,depth=front-back,mid=(front+back)/2,
      rib=0x6f817c,edge=0xb0ae9e;
let canopy=new T.MeshStandardMaterial({color:0x168780,emissive:0x052a25,roughness:.4,side:T.DoubleSide,transparent:true,opacity:.79,depthWrite:false});
function arch(z,d,R,m){
  const o=mesh(G,new T.CylinderGeometry(R,R,d,40,1,true,-ang,ang*2),m,0,base,z);
  o.rotation.x=-pi/2;return o
}
arch(mid,depth,rad,canopy).castShadow=false;
let band=mat(rib).clone();band.side=T.DoubleSide;
for(let i=0;i<=7;i++){
  let z=back+.079+i*(depth-.121)/7;
  arch(z,i===7?.092:.056,rad+.022,band);
  arch(z,i===7?.092:.056,rad-.046,band);
}
for(let j=-4;j<=4;j++){
  let a=j*ang/4;
  rod(G,(rad-.039)*Math.sin(a),base+(rad-.039)*Math.cos(a),back,(rad-.039)*Math.sin(a),base+(rad-.039)*Math.cos(a),front,.032,rib,8);
}
// Framed, fan-shaped translucent end panel.
const fan=new T.Shape();fan.moveTo(-half,0);
for(let i=1;i<=40;i++){const a=-ang+i*ang/20;fan.lineTo(rad*Math.sin(a),base+rad*Math.cos(a)-spring)}
fan.closePath();mesh(G,new T.ShapeGeometry(fan),canopy,0,spring,front-.025).castShadow=false;
const ring=new T.RingGeometry(rad-.083,rad+.047,40,1,pi/2-ang,2*ang);
mesh(G,ring,band,0,base,front+.023);
for(let j=-4;j<=4;j++){
  let a=j*ang/5;
  rod(G,0,spring,front+.027,rad*Math.sin(a),base+rad*Math.cos(a),front+.027,.023,rib);
}
for(let s of [-1,1]){
  let x=s*2.83;
  box(G,x,1.787,11.85,.697,3.502,.70,ivory);
  box(G,x,.311,11.85,.787,.33,.79,ash);
  box(G,x,.49,11.85,.753,.061,.753,0xab9a7d);
  box(G,x,3.336,11.85,.756,.244,.751,ivory);
  box(G,x,3.476,11.85,.81,.083,.814,edge);
  box(G,s*2.977,3.764,mid,.53,.566,depth,ivory);
  box(G,s*3.231,4.072,mid,.133,.103,depth+.051,edge);
  box(G,s*3.24,3.51,mid,.051,.079,depth+.037,0x87765f);
  for(let j=1;j<8;j++)box(G,s*3.245,3.797,back+j*depth/8,.017,.497,.02,edge);
}
box(G,0,3.772,front,6.56,.564,.226,ivory);
for(let y of [3.487,4.061])box(G,0,y,front,6.629,.064,.265,edge);
box(G,0,3.595,11.85,5.558,.226,.34,ivory);
for(let z of [10.52,13.26,15.55])box(G,0,4.005,z,6.15,.09,.072,rib);
// Portal stairs span the full width between the outer corners.
shade(G,0,.015,11,15,10);
}

// Centre lines in metres, east positive X, south positive Z. Upper and lower courts.
// The field frontage moves inward, keeping the courtyard wall and the
// eastern stair fixed. The first turn slides along the existing diagonal.
const fieldBay={x:-4.52,z:-22.69,r:2.969,shift:2.8};
const rowZ=-22.1+fieldBay.shift, galleryZ=rowZ-4.61, rowEdge=rowZ-5.94;
const bendRun=fieldBay.shift*10.25/5.6, bendExtra=Math.hypot(bendRun,fieldBay.shift);
const backLine=[[-5.8,rowZ],[22.4-bendRun,rowZ],[32.65,-27.7],[39.1,-37.4]];
const frontLine=[[-44,29],[-44,14.4],[-36.8033984,4.2203511],[-28,-2.05]];
const foot=[];
function wings(p){
 const stone=ivory.clone();stone.userData.len=4.8;stone.vertexColors=false;stone.color.setHex(0xb7bab9);
 const grey=0x868782, band=0xc6c4b9, railing=0x798485,base=0xa3a298;
 function stretch(path,n,d,kind,tail=0){
 const A=path.slice(1).map(([x,z],i)=>Math.atan2(z-path[i][1],x-path[i][0]));
 for(let i=0;i<A.length;i++){
 const [x,z]=path[i],[X,Z]=path[i+1],a=A[i],L=Math.hypot(X-x,Z-z);
 const first=i===0, last=i===A.length-1, front=kind===1,pass=!kind&&first;
 const u=first?0:Math.tan((a-A[i-1])/2),v=last?Math.tan(tail-a)*(front?1:0):Math.tan((A[i+1]-a)/2);
 const q=group(p,x,0,z,-a);
 const field=kind===0,west=front&&first;
 const part=field?pitchParts[i]:null,back=part?part.back:d;
 const slabMid=.041,slabDepth=.215;
 const bottom=slabMid+slabDepth/2,ceiling=H+slabMid-slabDepth/2;
 // The west wing ends on mitered planes. A rectangular blocker leaves
 // triangular gaps on the outside of both bends and at the bridge wall.
 foot.push({x,z,c:Math.cos(a),s:Math.sin(a),len:L,d,pass,front,first,last,
            left:front?u:0,right:front?v:0,part});
 const run=(y,h,l,r,m,s=0,e=L,cut=0)=>{
 // The gallery and the rooms meet on different mitres. Split a slab
 // at the classroom wall so both wings share the same three vertices.
 if(field&&i<2&&l< -3.51&&r> -3.51){
  run(y,h,l,-3.51,m,s,e,1);run(y,h,-3.51,r,m,s,e,-1);return
 }
 let g=new T.BoxGeometry(e-s,h,r-l),pos=g.attributes.position;
 for(let j=0;j<pos.count;j++){
 let k=pos.getZ(j)+(l+r)/2,t=pos.getX(j)>0;
 pos.setXYZ(j,t?(e===L?part?part.hi(k):L-v*k:e):(s===0?part?part.lo(k):u*k:s),pos.getY(j)+y,k)}
 g.computeVertexNormals();
 // Only hide end faces where two solids meet over the whole face.
 // Keep the BoxGeometry vertices for face UVs and lightmap registration.
 if(field&&i<2){
  const join=h===slabDepth||r<=-d+.30;
  const hidden=[join&&i===0&&e===L,join&&i===1&&s===0,false,false,cut===1,cut===-1];
  if(hidden.some(Boolean)){
   g.setIndex(Array.from(g.index.array).filter((_,k)=>!hidden[Math.floor(k/6)]));
   g.clearGroups()
  }
 }
 const o=mesh(q,g,m);
 // The wall and lamp shadows of the previous classroom cross the new corridor.
 if(field&&i===1&&h===slabDepth&&y<8)o.userData.noBounce=true
 };
 if(front){westSection(q,i,L,u,v,run);continue}
 for(let f=0;f<=n;f++){
 let y=f*H;
 if(west&&f>0&&f<n){
 run(y+slabMid,slabDepth,-d,-3.66,ivory);run(y+slabMid,slabDepth,2.215,d,ivory);
 run(y+slabMid,slabDepth,-3.66,2.215,ivory,5.97,L);
 }else if(field&&last&&f>0&&f<n){
  // Continuous cuts above each pair of flights, including the second and sixth floors.
  run(y+slabMid,slabDepth,-d,farRise.start,ivory);
  run(y+slabMid,slabDepth,farRise.start,d,ivory,0,farRise.left);
 }else run(y+slabMid,slabDepth,-d,back,ivory);
 if(field&&f>=1&&f<n){
   run(y+.514,1.06,-d-.02,-d+.17,ivory);
   run(y+1.066,.055,-d-.04,-d+.205,band);
   for(let h of [1.19,1.33])run(y+h,.04,-d+.016,-d+.07,railing);
   const a=u*(-d+.39),end=L-v*(-d+.39),N=Math.ceil((end-a)/3.98);
   for(let j=0;j<N;j++){
    if(pass&&!j)continue; // The curved end enclosure already supports the slab.
    const t=a+(end-a)*j/N;
    box(q,t,y+1.84,-d+.435,.331,H,.35,ivory);
    for(let h of [0,.5])box(q,t+h*(end-a)/N,y+1.19,-d+.051,.041,.318,.05,railing);
    box(q,t,y+3.435,-d+1.22,.23,.265,2.46,band)
   }
   continue
 }
 if(f===n){run(y+(field?.511:.39),field?.934:.61,-d,-d+.25,ivory);run(y+.39,.61,back-.24,back,ivory);
 run(y+.174,.05,-d+.2,back-.2,grey);
 run(y+(field?1.001:.71),.082,-d-.04,-d+.29,band);run(y+.71,.082,back-.29,back+.04,band);
 break}
 let l=-d+2.17,r=back-(front?2.17:.19),start=west?6.11:0;
 // The room ends meet the returns, never extending behind their exposed faces.
 const room=(from,to=L,low=bottom,high=ceiling)=>run((high+low)/2,high-low,l,r,ivory,from,to);

 if(!f&&field&&i===1){
   // The first-floor opening is aligned with the landing at the bend.
   room(0,northBay.left);
   room(northBay.right);
   buildCrossing(q,0);
 }else if(!f&&field&&last){
   room(0,farRise.left);
   buildEastStair(q)
 }else if(!f&&pass){
   const trim=.975;
   for(const [h,side] of [[2.99,-1],[8.61,1]]){
    const z=side>0?l:-d;
    for(const [low,high,half,m] of [[bottom,trim,.13,base],[trim,ceiling,.11,ivory]]){
     const edge=h+side*half;
     box(q,h,(low+high)/2,(z+back)/2,2*half,high-low,back-z,m);
     if(side>0)room(edge,L,low,high);
     else room(0,edge,low,high)
    }
    // The east lintel stops at the window wall so the gallery stays open.
    if(side>0)box(q,h,(3.23+ceiling)/2,(l-d)/2,.22,ceiling-3.23,d+l,ivory)
   }
   for(let t of [-4,0,back-1.02]){box(q,5.8,3.51,t,5.6,.24,.35,band);box(q,5.8,3.35,t,1.24,.1,.27,0xf9eed8)}
 }else {
 run(y+1.866,3.56,l,r,ivory,start);
 run(y+1.855,3.43,l-.032,l-.01,stone,start);
 run(y+3.436,.44,-d+.04,-d+.35,ivory,start)
 }
 for(let s of [-1,1]){
 let outer=s>0?back:-d,fac=s<0?l:r,rail=s<0||front;
 const eastGallery=front&&s>0,pitch=field&&s<0;
 if(west&&s<0){
  let a=6.04,b=L-v*outer,nn=Math.round((b-a)/3.85);
  run(y+.526,.883,outer-.09,outer+.09,ivory,a);
  run(y+3.33,.59,outer-.105,outer+.105,ivory,a);
  for(let j=0;j<nn;j++){
   let w=(b-a)/nn,t=a+w*(j+.5);
   windowAt(q,t,y+2.01,outer-.04,w-.25,1.965,pi,(j+f)%4);
   box(q,t-w*.5,y+1.86,outer,.187,3.5,.2,ivory)
  }
 }
 if(eastGallery&&f){
  // Shallow apron, three handrails, glazed galleries with an open top storey.
  const st=west?6.036:0,begin=st||u*outer,end=L-v*outer;
  const bays=Math.max(1,Math.round((end-begin)/4)),width=(end-begin)/bays;
  run(y+.384,.685,outer-.144,outer+.107,ivory,st);
  run(y+.756,.065,outer-.166,outer+.146,band,st);
  run(y+3.408,.405,outer-.165,outer+.089,ivory,st);
  for(let k of [.931,1.122,1.312])run(y+k,.037,outer+.033,outer+.076,0x7b898a,st);
  for(let k=0;k<=bays*3;k++){
   const x=begin+k*width/3;
   box(q,x,y+1.03,outer+.053,.038,.589,.049,0x718181)
  }
  if(f<n-1){
   const z=outer-.112;
   for(let k=0;k<bays;k++){
    const t=begin+width*k;
    card(q,t+width/2,y+1.988,z,width,2.425,groundGlaze).castShadow=false;
    box(q,t,y+1.978,z,.18,2.48,.172,ivory);
    for(let h=1;h<=4;h++)box(q,t+width*h/5,y+1.98,z+.009,.051,2.469,.082,0xa1a9a5);
   }
   for(let h of [.807,2.561,3.16])run(y+h,.059,z-.064,z+.055,0x98a19e,st)
  }
 }else if(rail&&f&&!west){
  if(pitch){
   // Continuous ceramic fascia and an inset pipe rail facing the playing field.
   run(y+.396,1.185,outer-.098,outer+.133,ivory);
   run(y+1.007,.052,outer-.119,outer+.151,band);
   run(y-.201,.032,outer-.082,outer+.055,0x898a80);
   for(let k of [1.161,1.319])run(y+k,.037,outer+.018,outer+.058,railing)
  }else{
   run(y+.603,1.05,outer-.098,outer+.098,ivory);run(y+1.137,.047,outer-.132,outer+.132,band);
   run(y+1.312,.041,outer-.025,outer+.025,railing)
  }
 }
 if(!rail&&!(field&&i===1&&!f)){run(y+.116,.288,outer-.093,outer+.093,band)}
 let a0=start+part.lo(fac)+.07,b0=part.hi(fac)-.07,count=Math.max(1,Math.round((b0-a0)/3.82)),w=(b0-a0)/count;
 for(let j=0;j<count;j++){
 let t=a0+(j+.5)*w;
 if(!f&&pass&&Math.abs(t-5.8)<3.8)continue;
 if(!f&&field&&last&&t+Math.min(1.35,w*.32)>farRise.left)continue;
 if(!f&&field&&i===1){
  const halfWidth=(rail&&j%2) ? .72 : w*.47;
  if(t+halfWidth>northBay.left&&t-halfWidth<northBay.right)continue
 }
 if(!f&&pitch&&(i>0||t>courtFlight.west)){
  // Cills and door thresholds follow the raised gallery, not the courtyard.
  const top=i?courtFlight.level:galleryTop(t);
  if(j%2&&(i||t>=courtFlight.westTop)){
   const bay=group(q,t,top,fac-.059,pi);
   bay.scale.y=(H-.19-top)/2.5;
   frontDoor(bay,0,0,0,0,0)
  }else windowAt(q,t,top+1.29,fac-.08,Math.min(2.56,w*.62),1.49,pi,(i+j)%4)
 }else if(pitch&&first&&j<2&&f){
  // Darker recessed end of the gallery before the corner stair.
  box(q,t,y+1.81,fac-.061,w+.015,3.255,.053,0x656965);
  if(j===1)windowAt(q,t+.27,y+1.91,fac-.131,2.32,1.94,pi,3);
 }else if(rail&&j%2){
 let b=group(q,t,y,fac+s*.06,s<0?pi:0);
 box(b,0,1.36,0,1.36,2.52,.119,0x53615e);box(b,0,1.36,.071,1.17,2.41,.068,0x536b63);
 box(b,0,1.95,.119,.88,.84,.047,0x273841);box(b,0,1.91,.158,.88,.038,.026,0xb2c4c1);box(b,.45,1.04,.14,.096,.13,.044,0xcab995)
 }else windowAt(q,t,y+1.96,fac+s*.08,Math.min(3.53,w*(pitch?.46:eastGallery&&!f?.889:rail?.68:.78)),eastGallery&&!f?2.16:rail?1.78:2.02,s<0?pi:0,(i+j+f)%4)
 }
 if(rail){
 let a0=start+u*(outer-.39*s),b0=L-v*(outer-.39*s),count=Math.max(1,Math.round((b0-a0)/4));
 for(let j=0;j<=count*2;j++){
 let t=a0+(b0-a0)*j/(2*count);
 if(!f&&pass&&Math.abs(t-5.8)<3.55)continue;
 if(!f&&pitch&&(i||t>=courtFlight.west))continue;
 if(pitch){
  if(j===0&&first||j===2*count&&last||!f&&j%4===0)
   box(q,t,y+1.84,outer+.61,.371,H,.41,ivory);
  else if(j%4===0)box(q,t,y+1.84,outer+1.882,.282,H,.43,ivory);
  if(f){
   const x=u*(outer+.04)+(L-(u+v)*(outer+.04))*j/(2*count);
   box(q,x,y+1.162,outer+.04,.038,.34,.042,railing)
  }
  continue
 }
 if(!(j%4)||j===2*count){
 box(q,t,y+1.84,outer-.39*s,.45,H,.49,ivory);
 if(!f&&front&&s>0)westPost.push([x+Math.cos(a)*t-Math.sin(a)*(outer-.39*s),z+Math.sin(a)*t+Math.cos(a)*(outer-.39*s)])}
 if(f&&!eastGallery)box(q,t,y+1.2,outer,.042,.23,.045,railing)}
 }
 }
 }
 if(field&&last){
  const top=H*n;
  box(q,L-1.71,top+1.473,-3.48,3.47,2.8,4.85,ivory);
  box(q,L-1.71,top+2.91,-3.48,3.58,.11,4.99,band);
  windowAt(q,L-1.49,top+1.791,-5.945,1.037,1.31,pi,3)
 }
 if(front&&last)box(p,-27.94,21.026,-2.05,.25,4.06,11.5,ivory);
 if((first&&!pass||last&&!front)&&!west){
 let e=first&&!pass?0:L,side=e===0?-1:1;
 box(q,e,n*H*.5+.41,0,.23,n*H+.8,d*2,ivory);
 if(!(field&&last))for(let f=0;f<n;f++)for(let b of [-1,1])windowAt(q,e+side*.16,f*H+1.98,b*d*.43,d*.58,1.84,side*pi/2,2)
 }
 }
 }
 stretch(backLine,6,5.94,0);stretch(frontLine,6,5.75,1);
 buildCourtSteps(p);
 // Field-end enclosure beside the toilets. No stair flight confirmed here.
 // Its north wall ends before the passage through the teaching block.
 {
  const g=group(p,fieldBay.x,0,fieldBay.z),r=fieldBay.r,roof=H*6;
  const rim=0xacb2b0,shadow=0x667576;
  box(g,-.477,H/2,3.44,4.984,H,6.88,ivory);
  box(g,-.477,H*5.5+.494,3.44,4.984,H+.988,6.88,ivory);
  box(g,-2.872,H*3,3.44,.19,H*4,6.88,ivory);
  box(g,1.006,roof/2+.494,-1.48,2.012,roof+.988,2.978,ivory);
  const quadrant=(radius,y,h,m,closed=false)=>{
   const geo=new T.CylinderGeometry(radius,radius,h,20,1,!closed,pi,pi/2);
   mesh(g,geo,m,0,y,0)
  };
  // The curved windows sit behind the tiled sill and head rather than on a cylinder.
  quadrant(r-.171,roof/2,roof,shadow);
  function slit(x,z,y,rot,w,h){
   const m=group(g,x,y,z,rot);
   box(m,0,0,.018,w+.075,h+.078,.034,shadow);
   card(m,0,0,.038,w,h,shadedGlass);
   for(let k of [-1,1])box(m,k*w/2,0,.067,.042,h+.06,.113,rim);
   for(let v of [-h/2,h*.203,h/2])box(m,0,v,.067,w+.063,.045,.101,rim);
   box(m,0,-h/2-.047,.078,w+.142,.063,.19,band)
  }
  for(let f=0;f<6;f++){
   const floor=f*H,y=floor+1.996;
   quadrant(r,floor+.449,.898,ivory,true);
   quadrant(r,floor+3.387,.586,ivory,true);
   quadrant(r-.093,y,2.205,shadedGlass);
   for(let j=0;j<=8;j++){
    let a=pi+j*pi/16;
    box(g,(r-.046)*Math.sin(a),y,(r-.046)*Math.cos(a),j===0||j===8?.135:.048,2.216,.15,rim,a)
   }
   for(let dy of [-1.103,.197,1.103])quadrant(r-.014,y+dy,.054,rim);
   quadrant(r+.036,floor+.868,.067,band,true);
   slit(1.223,-r,y,pi,.589,2.277);
   slit(-r,1.722,y,-pi/2,1.086,2.069);
   windowAt(g,-r-.072,y,5.317,1.801,1.776,-pi/2,2)
  }
  quadrant(r,roof+.489,1.002,ivory,true);
  quadrant(r+.044,roof+1.024,.079,band,true);
  box(g,-.478,roof+1.024,3.432,5.07,.083,6.957,band);
  box(g,1.017,roof+1.024,-1.508,2.046,.083,3.016,band);
  // Anchor the roof enclosure to the southwest corner of the field-end
  // return. Its use and the position of any stair below remain unverified.
  const hut=group(p,g.position.x-r+9.5,roof,g.position.z+6.88-2.6);
  box(hut,0,1.4,0,3.04,2.48,4.14,ivory);
  box(hut,0,2.75,0,3.24,.22,4.34,grey);
  windowAt(hut,0,1.68,-2.135,2.67,1.62,pi,3);
  windowAt(hut,-1.59,1.68,0,3.7,1.62,-pi/2,3)
 }
 buildMusic(p);
 // Upper link across the courtyard. Keep the ground-level route open.
 let deck=group(p,0,0,-11.97);
 for(let f=1;f<=5;f++){let y=f*H;
 box(deck,0,y,0,6.01,.29,8.79,ivory);

 if(f<5){
   box(deck,-2.89,y+.59,0,.18,1.04,8.68,ivory);box(deck,-2.89,y+1.26,0,.047,.057,8.69,steel);
   for(let z of [-3.91,0,3.91]){box(deck,-2.69,y+1.84,z,.39,3.68,.44,ivory);box(deck,-2.89,y+1.15,z,.039,.26,.04,steel)}
 }}
 for(let j of [-1,1]){box(deck,j*2.86,1.86,0,.34,3.69,.49,ivory);box(deck,j*2.86,.49,0,.4,.98,.51,redtile)}
 // Stop the paving beneath the north wing, inside its outer face.
 box(p,0,.017,(-7.39+galleryZ)/2,5.96,.056,-7.39-galleryZ,slate);
}
function wingsBlocked(x,z){
 const b=fieldBay;
 if((x-b.x)**2+(z-b.z)**2<(b.r+.36)**2||x>b.x-b.r-.29&&x< -2.56&&z>b.z-.13&&z<b.z+6.88+.29)return true;
 for(const p of foot){
  if(p.pass&&Math.abs(x)<2.42)continue;
  const u=(x-p.x)*p.c+(z-p.z)*p.s,v=(z-p.z)*p.c-(x-p.x)*p.s;
  if(p.part){
  if(v>=-p.d-.28&&v<p.part.back+.28&&u>p.part.lo(v)-.3&&u<p.part.hi(v)+.3)return true;
  continue
 }
 if(u>p.left*v-.3&&u<p.len-p.right*v+.3&&Math.abs(v)<p.d+.28)return true
 }
 return false
}

