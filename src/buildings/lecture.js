// V27. The two courts share a single set of survey coordinates. Y is measured
// from yard paving, not from the road surface in the Jixiang Road panoramas.
const northBay={u:8.35,half:1.35,get left(){return this.u-this.half},get right(){return this.u+this.half}};
const lecture={floor:frontSurface(1),base:.15,doorT:3.50,half:1.35,
 rise:.15,rows:6,front:7.52,pitch:1.04,aisle:.82,
 stairStart:5.02,step:.285,count:22,outer:.16,inner:1.36};
const nose=mz-musicShell.depth;
const sideAngle=Math.atan2(musicShell.depth,musicShell.half);
const sideX=Math.cos(sideAngle),sideZ=Math.sin(sideAngle);
// Distance along the northeast wall and distance inward, in metres.
function sidePoint(t,d=0){return [mx+t*sideX-d*sideZ,nose+t*sideZ+d*sideX]}
function sideUV(x,z){return [(x-mx)*sideX+(z-nose)*sideZ,(z-nose)*sideX-(x-mx)*sideZ]}
function northGeometry(){
 const a=pitchWorld(1,northBay.u,5.94),c=sidePoint(lecture.doorT);
 const p=pitchParts[1],f=[-p.s,p.c],g=[-sideZ,sideX];
 const l=((c[0]-a[0])*g[1]-(c[1]-a[1])*g[0])/(f[0]*g[1]-f[1]*g[0]);
 const b=[a[0]+l*f[0],a[1]+l*f[1]];
 const m=(f[0]*g[1]-f[1]*g[0])/(1+f[0]*g[0]+f[1]*g[1]);
 const leg=(start,dir,len)=>({start,dir,len});
 return [leg(a,f,l),leg(b,g,Math.hypot(c[0]-b[0],c[1]-b[1]))].map((s,i)=>({...s,lo:i?-m:0,hi:i?0:m}))
}
const northLegs=northGeometry();
function northSide(d){
 const [[x,z],[X,Z]]=northLegs.map(({start:[x,z],dir:[a,b],lo})=>[x-d*(a*lo+b),z+d*(a-lo*b)]);
 const [u,v]=sidePoint(lecture.doorT-d);
 return [[x,z],[X,Z],[u,v]]
}
const northPath=northSide(0);
function northStrip(x,z,w){
 for(const {start:[X,Z],dir:[a,b],len,lo,hi} of northLegs){
  const t=(x-X)*a+(z-Z)*b,d=(z-Z)*a-(x-X)*b;
  if(Math.abs(d)<=w&&t>=-lo*d-.005&&t<=len-hi*d+.005)return true
 }
 return false
}
let trialPassage=false;
function setPassage(open){
 trialPassage=open;
 scene.traverse(o=>{if(o.userData.infill)o.visible=!open});
 if(renderer)renderer.shadowMap.needsUpdate=true;
 dirty=true
}
function buildCrossing(q,f){
 // On the upper floor q already includes frontSurface(1).
 const g=group(q,northBay.u,f?0:lecture.base,0),w=2*northBay.half;
 if(!f){
  const infill=group(g);
  box(infill,0,1.713,1.01,w+.005,3.426,9.53,ivory);
  windowAt(infill,0,1.78,5.84,1.99,1.89,0,2);
  windowAt(infill,0,1.77,-3.84,1.91,1.79,pi,1);
  infill.traverse(o=>{if(o.isMesh)o.userData.infill=true});
  for(const s of [-1,1]){
   box(g,s*(w/2+.044),1.72,1.015,.09,3.44,9.59,ivory);
   box(g,s*(w/2-.01),.54,1.015,.04,1.08,9.36,0x93afa2)
  }
 }
 box(g,0,.005,0,w,.012,11.87,hallStone());
 for(const z of [-3.61,1,5.72]){
  box(g,0,3.265,z,w,.36,.26,ivory);
  box(g,0,3.042,z,1.19,.08,.22,0xd6d5c8);
  box(g,0,2.996,z,1.13,.018,.16,new T.MeshBasicMaterial({color:0xfff6de}))
 }
 if(f){
  for(const s of [-1,1])box(g,s*1.28,1.55,5.74,.14,3.1,.26,ivory);
  label(g,0,2.815,-3.765,1.89,.38,'阶 梯 教 室  ↑','#31554c','#fff4ce',pi)
 }
}
// Mitre every layer at the same fold, including both edges of the pavement.
function slab(p,points,y,h,mat,holes=[]){
 const vec=path=>path.map(([x,z])=>new T.Vector2(x,-z));
 const shape=new T.Shape(vec(points));
 for(const hole of holes)shape.holes.push(new T.Path(vec(hole)));
 const geometry=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false});
 const obj=mesh(p,geometry,mat,0,y,0);obj.rotation.x=-pi/2;
 return obj
}
function buildNorthLink(p){
 const {floor:y,half:w}=lecture,bronze=0x533a31;
 const strip=(d,h,t,m)=>slab(p,[...northSide(d),...northSide(-d).reverse()],h,t,m);
 strip(w+.13,-.02,.16,0x968f81);strip(w+.07,.14,.01,hallStone());
 strip(w+.09,y-.29,.29,ivory);strip(w,y,.012,hallStone());
 strip(w+.12,7.014,.117,bronze);strip(w+.28,7.13,.137,0x865747);
 for(const s of [-1,1]){
  const path=northSide(s*w);
  for(let j=0;j<2;j++){
   const [x,z]=path[j],[X,Z]=path[j+1],len=Math.hypot(X-x,Z-z);
   const g=group(p,x,0,z,-Math.atan2(Z-z,X-x));
   const beam=(h,t,d,m)=>box(g,len/2,h,0,len,t,d,m);
   beam(y+.335,.69,.167,ivory);beam(y+.692,.055,.237,0xc9b697);
   beam(y-.226,.115,.218,0xa48a72);beam(6.948,.15,.154,bronze);
   const n=Math.max(1,Math.round(len/3.1)),span=len/n;
   for(let k=0;k<n;k++){
    const u=k*span;
    if(j||k){
     linkPosts.push([x+(X-x)*k/n,z+(Z-z)*k/n]);
     box(g,u,1.83,0,.381,3.46,.381,redtile);
     box(g,u,.259,0,.454,.59,.454,0x938370);
     box(g,u,3.42,0,.51,.22,.51,0xc2ad8a)
    }
    box(g,u,5.72,0,.151,2.58,.162,bronze);
    box(g,u+span/2,5.71,0,span-.116,2.367,.024,groundGlaze);
    for(let a=1;a<4;a++)box(g,u+a*span/4,5.71,0,.046,2.408,.089,bronze);

   }
   for(const h of [4.58,6.27,6.892])beam(h,.055,.111,bronze)
  }
 }
}

function buildFlank(g,side,len){
 const {doorT,floor}=lecture,half=len/2;
 const pier=(left,right,l,h,m)=>box(g,(left+right)/2-half,(l+h)/2,0,right-left,h-l,.19,m);
 // Upper windows are openings with glazing on both faces.
 const start=side===1?doorT+1.12:0;
 for(const [base,top] of [[0,3.56],[3.56,7.35]]){
  const lower=base===0,m=lower?redtile:ivory;
  if(side===1){
   pier(0,doorT-1.12,base,top,m);
   const y=lower?lecture.base:floor;
   pier(doorT-1.12,start,y+2.91,top,ivory);
   doubleDoors(g,doorT-half,y,0,pi,.99,lower?'阶 梯 教 室  ·  北 门':'阶 梯 教 室')
  }
  if(lower){
   pier(start,len,0,top,m);
   for(let j=0;j<3;j++)windowAt(g,start-half+(len-start)*(j+.5)/3,1.92,-.157,2.47,1.67,pi,j);
   continue
  }
  const n=side===1?3:4,w=(len-start)/n;
  for(let j=0;j<n;j++){
   const a=start+w*j,b=a+w,x=(a+b)/2-half;
   pier(a,a+.25,base,top,m);pier(b-.25,b,base,top,m);
   pier(a+.25,b-.25,base,4.82,m);pier(a+.25,b-.25,6.64,top,m);
   box(g,x,5.73,0,w-.5,1.82,.022,groundGlaze);
   for(const h of [4.82,6.19,6.64])box(g,x,h,0,w-.44,.057,.138,0x676d67);
   for(let k=0;k<5;k++)box(g,x+(w-.52)*(k/4-.5),5.73,0,.049,1.83,.12,0x656a65);
   box(g,x,4.79,0,w-.33,.07,.32,0xbcb6a8)
  }
 }
 pier(0,len,7.35,8.45,ivory);
 box(g,0,8.46,0,len+.19,.106,.29,0xd3d0c3);
 for(const h of [3.67,7.39])box(g,0,h,-.089,len+.16,.13,.18,0xc2bcae)
}
function buildUpperArc(g,R,trim){
 const face=Math.atan2(link2.door-mx,link2.south-mz),gap=.208;
 const arc=(a,b,y,h,r,m)=>{
  const geo=new T.CylinderGeometry(r,r,h,Math.ceil((b-a)*24),1,true,a,b-a);
  mesh(g,geo,m,0,y,0);
  const liner=geo.clone();liner.scale(-1,1,1);
  mesh(g,liner,m===ivory?0xe8e3d6:m,0,y,0).rotation.y=a+b
 };
 arc(-pi/2,pi/2,7.501,1.88,R,ivory);
 arc(-pi/2,pi/2,8.47,.078,R+.014,0xd7d3c6);
 const gate=group(g,link2.door-mx,lecture.floor,link2.south-mz,face);
 doubleDoors(gate,0,0,0,0,1.01,'阶 梯 教 室');
 for(const s of [-1,1])box(gate,s*1.169,1.43,0,.195,2.86,.236,ivory);
 const a=face+gap;
 arc(-pi/2,face-gap,5.14,2.89,R,ivory);
 arc(a,pi/2,4.23,1.06,R,ivory);
 arc(a,pi/2,6.48,.17,R,ivory);
 const n=6,bay=(pi/2-a)/n;
 for(let j=0;j<n;j++){
  const q=group(g,0,0,0,a+(j+.5)*bay),w=2*R*Math.tan(bay/2);
  const rib=group(g,0,0,0,a+j*bay);
  box(rib,0,5.53,R,.75,1.89,.27,ivory);
  if(j)box(rib,0,5.53,R+.156,.84,2.77,.19,trim);
  box(q,0,5.57,R-.06,w-.39,1.73,.03,groundGlaze);
  for(let i=-2;i<=2;i++)box(q,(w-.63)*i/4,5.575,R-.06,.058,1.69,.147,0x4b514f);
  for(const h of [4.77,5.94,6.39])box(q,0,h,R-.06,w-.52,.053,.159,0x4b514f);
  box(q,0,4.73,R,w-.41,.072,.41,0xd3c9b6)
 }
}
function stairEnd(){return lecture.stairStart+lecture.step*lecture.count}
function lectureStair(p){
 const {stairStart:a,count,step,outer,inner,base,floor}=lecture,b=stairEnd();
 const g=group(p,mx,0,nose,-sideAngle),r=(floor-base)/count;
 for(let j=0;j<count;j++){
  const x=a+j*step,y=base+(j+1)*r;
  box(g,x+step/2,(y+base)/2,(outer+inner)/2,step,y-base,inner-outer,hallStone());
  box(g,x+.028,y+.005,(outer+inner)/2,.052,.01,inner-outer,0x75695b);
  if(j%2===0)rod(g,x,y,inner,x,y+.87,inner,.021,steel)
 }
 rod(g,a,base+.97,inner,b,floor+.97,inner,.043,0x875039);
 box(g,b-.038,floor+.49,inner,.064,.98,.064,steel);
 // Guard the exposed edge of the cutout at second-floor level.
 for(let j=0;j<=10;j++){
  const x=a+(b-a)*j/10;
  box(g,x,floor+.48,inner,.038,.96,.041,steel)
 }
 box(g,(a+b)/2,floor+.98,inner,b-a,.064,.079,0x774932);
 box(g,(a+b)/2,floor+.47,inner,b-a,.03,.039,steel);
 box(g,a,floor+.47,(outer+inner)/2,.069,.96,inner-outer,0x759182);
 box(g,(a+b)/2,(floor+base)/2,inner+.047,b-a,floor-base,.092,0xd6d2be);
 // Partition the lower vestibule from the existing freestanding music room.
 const left=mx-(-.444-nose)*sideX/sideZ;
 const [right]=sidePoint((-.444-nose-inner*sideX)/sideZ,inner);
 box(p,(left+right)/2,1.85,-.444,right-left,3.42,.139,0xe4e1ce);
 box(p,(left+right)/2,.693,-.527,right-left,1.09,.045,0x92b09c);
 label(p,mx,1.94,-.542,2.09,.395,'←  阶 梯 教 室  ·  上 楼','#2c5c54','#fff6dc',pi);
}


// Row 0 is nearest the south teaching wall. The aisle and the walk surface
// use the same seven landing edges, including the raised rear cross-aisle.
function rowWidth(j){return 4.84-.41*j}
function rearEdge(){return lecture.front-lecture.rows*lecture.pitch}
const rearStart=-.93,rearRun=.268;
function buildLecture(p){
 const {floor,base,rows,pitch,rise,front,aisle,stairStart:a,outer,inner}=lecture,b=stairEnd();
 const {walnut,glaze,plywood,iron,boards,brass}=joinery();
 const hole=[sidePoint(a,outer),sidePoint(b,outer),sidePoint(b,inner),sidePoint(a,inner)];
 slab(p,musicFootprint(),3.56,floor-3.56,hallStone(),[hole]);
 slab(p,[[mx,nose],[mx+musicShell.half,mz],[mx-musicShell.half,mz]],-.02,base+.02,hallStone());
 lectureStair(p);
 const g=group(p,mx,floor,0),litPanel=new T.MeshBasicMaterial({color:0xfff8de});
 // Connected wooden desks with slatted backs, cast steel legs and a center aisle.
 for(let j=0;j<rows;j++){
  const z=front-pitch*j,y=(j+1)*rise,w=rowWidth(j);
  box(g,0,y/2,z-pitch/2,2*w,y,pitch,boards);
  box(g,0,y+.003,z-.043,aisle*2,.007,.073,0xcbb088);
  for(const s of [-1,1]){
   const end=w-.13,len=end-aisle,m=s*(aisle+len/2),n=Math.max(2,Math.floor(len/.59));
   box(g,m,y+.733,z-.221,len,.065,.36,plywood[j%3]);
   box(g,m,y+.506,z-.109,len,.402,.055,glaze);
   box(g,m,y+.502,z-.262,len,.035,.256,walnut);
   box(g,m,y+.931,z-.932,len,.051,.064,walnut);
   for(let k=0;k<n;k++){
    const x=s*(aisle+len*(k+.5)/n),v=len/n-.035;
    box(g,x,y+.44,z-.754,v,.06,.323,plywood[(j+k)%3]);
    box(g,x,y+.757,z-.925,v,.283,.041,plywood[(j+k+1)%3]).rotation.x=-.083;
    for(const offset of [-.2,.2]){
     const u=x+offset;
     box(g,u,y+.36,z-.233,.038,.72,.052,iron);
     box(g,u,y+.452,z-.898,.043,.90,.045,iron);
     box(g,u,y+.235,z-.766,.044,.47,.242,iron)
    }
   }
   box(g,s*(w-.05),y+.44,z-pitch/2,.057,.886,pitch,0x497567);
   box(g,s*(w-.05),y+.91,z-pitch/2,.084,.055,pitch,walnut)
  }
 }
 const z0=rearStart+rows*rearRun,rh=rise*rows;
 box(g,0,rh/2,(z0+rearEdge())/2,2*rowWidth(rows-1),rh,rearEdge()-z0,boards);
 for(let i=0;i<rows;i++){
  const z=rearStart+i*rearRun,y=rise*(i+1);
  box(g,0,y/2,z+rearRun/2,2.08,y,rearRun,boards);
  box(g,0,y+.006,z+.03,2.08,.012,.046,0xd6b584)
 }
 for(const s of [-1,1]){
  for(let i=0;i<=rows;i++)box(g,s,1.0/2+rise*i,rearStart+i*rearRun,.043,1,.045,iron);
  rod(g,s,1,rearStart,s,1+rh,z0,.037,walnut);
  box(g,s*1.902,rh+.465,z0,.048,.93,.056,iron);
  box(g,s*1.887,rh+.93,z0,1.78,.055,.067,walnut);
  box(g,s*2.762,rh+.47,(z0+rearEdge())/2,.067,.94,rearEdge()-z0,0x497567)
 }
 // The board is freestanding inside the curved band of southern windows.
 const frontWall=9.99;
 box(g,0,1.61,frontWall,6.55,3.22,.185,0xeae6d3);
 box(g,0,.43,frontWall-.108,6.54,.86,.05,0x93b39e);
 box(g,0,1.674,frontWall-.14,5.42,1.643,.072,walnut);
 box(g,0,1.674,frontWall-.19,5.29,1.513,.05,0x1b3934);
 box(g,0,.86,frontWall-.25,5.45,.048,.176,0xb29b75);
 for(const s of [-1,1]){
  box(g,s*1.54,.921,frontWall-.294,.11,.041,.043,0xfcf5e4);
  box(g,s*2.982,1.72,frontWall-.118,.296,.483,.09,0x805843);
  for(let j=0;j<8;j++)box(g,s*2.982,1.61+j*.035,frontWall-.171,.224,.011,.019,0x403734)
 }
 label(g,0,2.854,frontWall-.12,3.323,.391,'团 结　勤 奋　求 实　创 新','#f2edda','#a33223',pi);
 box(g,0,.07,9.001,6.64,.14,1.836,boards);
 box(g,0,.15,8.12,6.64,.022,.077,walnut);
 box(g,0,.631,8.95,1.34,.99,.586,glaze);
 box(g,0,.646,8.631,1.12,.651,.057,walnut);
 box(g,0,.64,8.59,.983,.521,.027,glaze);
 box(g,0,1.158,8.95,1.54,.085,.777,plywood[1]);
 rod(g,.52,1.207,8.84,.42,1.47,9,.014,brass);
 box(g,.42,1.48,9,.06,.08,.09,iron);
 for(const z of [.27,3.2,6.35,8.84])for(const s of [-1,1]){
  const x=s*(z<1?1.51:2.17);
  box(g,x,3.404,z,1.579,.139,.296,0xbcb9ae);
  for(const t of [-.078,.078])box(g,x,3.32,z+t,1.469,.039,.059,litPanel)
 }
}


// Keep both floors on the same footprint. Walking under the bridge never
// inherits the upper glazing or the height of the tiered room.
function northWalk(x,z,f){
 if(x<20||x>46||z< -38||z>12.6||f>1)return null;
 const [u,v]=pitchLocal(1,x,z),a=Math.abs(u-northBay.u);
 if(a<northBay.half+.21&&v<=6.29&&v>=(f?-3.91:-6.34)){
  return (f===1||trialPassage)&&a<northBay.half-.32
 }
 const [t,d]=sideUV(x,z),L=lecture;
 if(Math.abs(t-L.doorT)<1.36&&d>=-1.23&&d<.46)
  return Math.abs(t-L.doorT)<.56;
 if(f===1&&northStrip(x,z,L.half-.31))return true;
 // Avoid falling back to a different upper floor or into the yard at a bend.
 if(f===1&&northStrip(x,z,L.half+.29)&&v>5.94&&d<0)return false;
 if(t>L.stairStart-.22&&t<stairEnd()+.22&&d>-.3&&d<L.inner+.28){
  if(d<L.outer+.21||d>L.inner-.21)return false;
  if(t<L.stairStart&&f===1)return false;
  if(t>stairEnd()&&!f)return false;
  return true
 }
 const dx=x-mx,w=Math.abs(dx),west=(z-nose)*sideX+dx*sideZ;
 if(!f){
  if(z<-.17&&d>-.34&&west>-.34){
   if(Math.min(d,west)<.36)return false;
   return z<-.76&&t<=L.stairStart&&d>.37
  }
  return null
 }
 if(x>link2.door-1.28&&x<link2.door+1.18&&Math.abs(z-link2.south)<1.45)
  return Math.abs(z-link2.south)<.55;
 if(z<=mz?Math.min(d,west)<.4:Math.hypot(dx,z-mz)>musicShell.radius-.44)return null;
 if(z<mz&&w>musicShell.half-.6&&z>mz-.46)return false;
 if(z>mz-.4&&w>musicShell.radius-.39)return false;
 if(t>=L.stairStart-.3&&t<stairEnd()+.22&&d<L.inner+.34)return false;
 if(z<rearStart)return true;
 // The east aisle joins the stair landing to the front of the seats.
 if(dx>0&&z>3.19&&z<L.front+.18){
  const j=clamp(Math.floor((L.front-z-.23)/L.pitch),0,L.rows-1);
  if(dx>rowWidth(j)+.23)return true
 }
 if(z<L.front+.18)return w<(z<rearEdge()?.71:L.aisle-.21);
 if(z>9.51||z>8.29&&w<1.01)return false;
 return true
}
function onLectureStair(x,z){
 const [t,d]=sideUV(x,z);
 return t>=lecture.stairStart&&t<=stairEnd()&&d>=lecture.outer&&d<=lecture.inner
}
function lectureHeight(x,z,f){
 if(x<20||x>46||z< -38||z>12.6||f>1)return null;
 const L=lecture,[u,v]=pitchLocal(1,x,z),[t,d]=sideUV(x,z);
 if(onLectureStair(x,z))
  return L.base+(L.floor-L.base)*Math.min(L.count,1+Math.floor((t-L.stairStart)/L.step))/L.count;
 if(!f){
  if(northStrip(x,z,L.half+.14)||trialPassage&&Math.abs(u-northBay.u)<L.half&&Math.abs(v)<=5.94||
    z<-.17&&d>=0&&z>=nose&&(z-nose)*sideX+(x-mx)*sideZ>=0)return L.base;
  return null
 }
 const w=Math.abs(x-mx);
 if(w<1.04&&z>=rearStart&&z<rearEdge())return L.floor+Math.min(L.rows,1+Math.floor((z-rearStart)/rearRun))*L.rise;
 if(w<L.aisle&&z>=rearEdge()&&z<L.front)return L.floor+Math.ceil((L.front-z)/L.pitch)*L.rise;
 if(w<3.32&&z>=8.083&&z<9.919)return L.floor+.14;
 return L.floor
}
function lectureStep(f){
 const {x,z}=pos;
 if(x<20||z< -38||z>12.6||f>1)return false;
 const [t]=sideUV(x,z);
 if(onLectureStair(x,z)){
  f=t>=(lecture.stairStart+stairEnd())/2?1:0;
  mode=f?'hall':'walk';passageFloor=f
 }
 const h=lectureHeight(x,z,f);
 if(h===null)return false;
 pos.y=h+1.68;return true
}
