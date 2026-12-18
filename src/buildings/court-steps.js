// The flight starts on the apron below the shared sports terrace. Local u
// runs along the facade, v increases from the courts towards the folded link.
// Only the outer flight is visible in the photograph. The two returns are estimates.
const courtFlight={
 level:1.215,count:9,run:.31,edge:-5.94,left:6.16+bendExtra,right:3.37,
 descent:.74,inside:8,west:11.2,westCount:8,
 get foot(){return this.edge-this.count*this.run},
 get westTop(){return this.west+this.westCount*this.run}
};
function courtDrop(n){return courtFlight.level-(courtFlight.level-lecture.base)*n/courtFlight.inside}
function galleryTop(u){
 const a=courtFlight;
 return lecture.base+(a.level-lecture.base)*clamp(1+Math.floor((u-a.west)/a.run),0,a.westCount)/a.westCount
}
// null leaves the point to the surrounding yard. false blocks the cheeks,
// balustrades and walls. A number is the elevation of the walkable surface.
function courtSurface(x,z){
 if(x<2.8||x>41||z> -21||z< -42)return null;
 const [eastU,eastV]=pitchLocal(2,x,z);
 if(eastU>farRise.left-.37&&eastU<pitchParts[2].len+.16&&eastV> -4.18&&eastV<5.94)
  return eastLanding(eastU,eastV,0)?courtFlight.level:false;
 const a=courtFlight;
 for(let i=0;i<3;i++){
  const p=pitchParts[i],[u,v]=pitchLocal(i,x,z);
  if(v<a.foot-.36||v> -3.45||u<p.left*v-.0001||u>p.len-p.right*v+.0001)continue;
  if(i===0&&u<8.6)continue;
  const run=i===1?u-a.left:i===2?a.right-u:-10;
  if(v<a.edge+.35){
   if(run>.34)return treadTop(a,clamp(Math.floor((a.edge-v)/a.run),0,a.count));
   if(run>=-.30&&v>=a.foot-.26)return false;
   if(v>=a.edge-.28&&(i!==0||u>=a.west))return false;
   if(v<a.edge)return null
  }
  if(i===2&&u>p.len-.34)return false;
  if(v> -4.13){
   if(i===1&&Math.abs(u-northBay.u)<northBay.half+.25)return null;
   return false
  }
  return i===0?galleryTop(u):a.level
 }
 return null
}
function crossingTop(v){
 const a=courtFlight;
 return courtDrop(clamp(1+Math.floor((v-a.descent)/a.run),0,a.inside))
}
function buildCourtSteps(p){
 const a=courtFlight,old=seed0,stone=westFin.stone,iron=0x646563,cap=0xb9b4a6;
 const terrazzo=hallStone(),joint=0x838079;
 const part=i=>{const q=pitchParts[i];return group(p,q.x,0,q.z,-q.a)};
 // All strips share the exact intersections of the adjoining wall planes.
 for(let i=0;i<3;i++){
  const b=pitchParts[i],q=part(i),lo=v=>i?b.left*v:a.westTop,hi=v=>b.len-b.right*v;
  function strip(l,r,v,V,y,h,m){
   return slab(q,[[l(v),v],[r(v),v],[r(V),V],[l(V),V]],y,h,m)
  }
  // One shared line where the western stair and external gallery meet.
  const inner=-3.76;
  strip(lo,i===2?()=>b.len-.22:hi,a.edge,inner,.14,a.level-.14,terrazzo);
  if(!i){
   for(let j=0;j<a.westCount;j++){
    const u=a.west+(j+.5)*a.run,y=galleryTop(u);
    const outer=-5.791;
    box(q,u,(y+.14)/2,(outer+inner)/2,a.run,y-.14,inner-outer,terrazzo);
    box(q,u-a.run/2+.026,y+.002,(outer+inner)/2,.036,.004,inner-outer-.06,joint)
   }
  }
  const l=i===2?()=>a.right:!i?()=>a.west:lo,r=i===1?()=>a.left:hi;
  strip(l,r,-6.015,-5.791,-.02,a.level+.455,stone);
  strip(l,r,-6.04,-5.77,a.level+.435,.055,cap);
  const z=-5.94,L=l(z),R=r(z),N=Math.ceil((R-L)/1.16);
  for(let k=0;k<=N;k++)box(q,L+(R-L)*k/N,a.level+.735,z,.051,.53,.061,iron);
  for(let y of [.62,.81,1.0])rod(q,L,a.level+y,z,R,a.level+y,z,.026,iron);
  if(i===2)box(q,b.len-.11,(a.level+1)/2,-4.86,.22,a.level+1,2.2,stone);
  if(i){
   const cheek=.218,start=i===1?()=>a.left+cheek/2:lo,end=i===2?()=>a.right-cheek/2:hi;
   for(let j=0;j<a.count;j++){
    const v=a.edge-(j+1)*a.run,y=treadTop(a,j);
    strip(start,end,v,v+a.run,-.024,y+.024,terrazzo);
    strip(start,end,v+.018,v+.044,y,.004,joint);
    strip(start,end,v-.012,v,y-.051,.051,cap)
   }
   const u=i===1?a.left:a.right;
   const wall=box(q,u,0,(a.edge+a.foot)/2,cheek,1,a.edge-a.foot,stone);
   wall.geometry=cube.clone();
   const w=wall.geometry.attributes.position;
   for(let j=0;j<w.count;j++)w.setY(j,w.getY(j)>0?.46+a.level*(w.getZ(j)+.5):-.02);
   wall.geometry.computeVertexNormals();
   for(let j=0;j<=3;j++)box(q,u,.72+a.level*j/3,a.foot+(a.edge-a.foot)*j/3,.061,.54,.061,iron);
   for(let h of [.62,.81,1])rod(q,u,h,a.foot,u,a.level+h,a.edge,.029,iron)
  }
  // The concrete posts stand at the rear of the landing, leaving its turn clear.
  if(i===1){
   box(q,northBay.right+.24,2.41,-3.89,.44,2.41,.42,ivory);
   box(q,northBay.left-.18,2.41,-3.89,.34,2.41,.42,ivory)
  }
 }
 seed0=old
}
function buildGroundCrossing(q){
 const g=group(q,northBay.u,0,0),a=courtFlight,w=2*northBay.half,m=hallStone();
 // Closing the comparison affects only the unobserved courtyard end.
 const wall=box(g,0,1.87,5.63,w,3.45,.20,ivory);
 wall.userData.infill=true;wall.visible=!crossingOpen;
 for(const s of [-1,1]){
  box(g,s*(w/2+.044),1.87,1.015,.09,3.44,9.59,ivory);
  box(g,s*(w/2-.01),.69,1.015,.04,1.08,9.36,0x93afa2)
 }
 box(g,0,(a.level+.14)/2,(a.descent-3.76)/2,w,a.level-.14,a.descent+3.76,m);
 for(let j=0;j<a.inside;j++){
  const z=a.descent+j*a.run,y=courtDrop(j+1);
  box(g,0,(y+.137)/2,z+a.run/2,w,y-.137,a.run,m);
  box(g,0,y+.002,z+a.run-.035,w-.02,.004,.035,0x838079)
 }
 for(const s of [-1,1]){
  const x=s*(w/2-.102),end=a.descent+a.run*a.inside;
  rod(g,x,a.level+.86,a.descent,x,lecture.base+.86,end,.034,0x6b716e);
  for(const [z,y] of [[a.descent,a.level],[end,lecture.base]]){
   rod(g,x,y+.86,z,s*w/2,y+.74,z,.025,0x6b716e)
  }
 }
 for(const z of [-3.61,1,5.72]){
  box(g,0,3.49,z,w,.21,.26,ivory);
  box(g,0,3.355,z,1.18,.06,.21,0xd6d5c8);
  box(g,0,3.32,z,1.1,.019,.16,new T.MeshBasicMaterial({color:0xfff6de}))
 }
}
