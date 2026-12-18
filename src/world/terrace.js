// Both sports grounds are on the same terrace. Only its south edge drops
// to the teaching block. The absolute height and tread count are estimates.
const fieldRise=1.42;
const southApron={x:6.65,top:-43,right:22.8,run:.34,count:9,
 get bottom(){return this.top+this.count*this.run}};
// Top landing centres. The west stair descends south. At the bend, walk
// west from the windows to go up, leaving the table aisle at yard level.
const yardEdge=-23.8, returnX=-10, returnZ=-30;
const yardSteps={run:.33,count:9,get length(){return this.run*this.count}};
const westAccess={x:-40.8,z:yardEdge,half:1.53,east:false};
const bendSteps={x:-16,half:2.18,east:true,
 get z(){return yardEdge-this.half},get north(){return this.z-this.half},
 get foot(){return this.x+yardSteps.length}};
const fieldAccess=[westAccess,bendSteps];
function yardPoint(stair,across,down){
 return stair.east?[stair.x+down,stair.z-across]:[stair.x+across,stair.z+down]
}
const southSeats=[[-35.5,-25.45],[-28.5,-25.45],[-21.5,-25.45],[0,returnZ-1.25]];
// North is -Z. The booth completes the divider all the way to the perimeter.
const northFenceZ=-150.66;
const rearGate={left:9.31,right:15.11,z:-150.47,pier:.37};
const guardRoom={west:4.50,east:rearGate.left-rearGate.pier,front:-146.5,back:-150.89};
const avenueBeds=[[guardRoom.front,-92],[-88,-56],[-52,southApron.top]];
function apronLevel(n){return fieldRise*(southApron.count-n)/southApron.count}
function insideField(x,z){
 const limit=x>southApron.x?southApron.top:x>=returnX?returnZ:x>bendSteps.x?bendSteps.north:yardEdge;
 return x>=-54.8&&x<=49.4&&z>=-150.9&&z<=limit
}
function fieldY(x,z){
 if(insideField(x,z))return fieldRise;
 const a=southApron;
 if(z>a.top&&z<a.bottom&&x>a.x&&x<=a.right)return apronLevel(Math.floor((z-a.top)/a.run));
 for(const s of fieldAccess){
  const t=s.east?x-s.x:z-s.z,u=s.east?s.z-z:x-s.x;
  if(Math.abs(u)<=s.half&&t>=0&&t<yardSteps.length)return fieldRise*(1-Math.floor(t/yardSteps.run)/yardSteps.count)
 }
 return 0
}
function fieldStop(x,z){
 if(z> -20.35)return false;
 const a=southApron;
 if(z<guardRoom.front+.3){
  if(x>guardRoom.west-.3&&x<guardRoom.east+.3)return true;
  const g=rearGate;
  if(z<g.z+g.pier+.3&&[g.left,g.right].some(u=>Math.abs(x-u)<g.pier+.3))return true;
  // Leave room for the camera at either the iron leaves or the fence piers.
  if(z<(x>=g.left&&x<=g.right?g.z+.34:northFenceZ+.5))return true
 }
 // The boards and raised beds sit between the two level playing surfaces.
 if(x>=6.71&&x<=8.64&&avenueBeds.some(([l,r])=>z>l-.30&&z<r+.30))return true;
 if(x>a.x+.36){
  if(Math.abs(z-a.top)<.32&&x>a.right-.30)return true;
  if(z>=a.top&&z<a.bottom+.18&&Math.abs(x-a.right)<.33)return true;
  return false
 }
 for(const [X,Z] of southSeats)if(Math.abs(z-Z)<.51&&Math.abs(x-X)<3.08)return true;
 for(const s of fieldAccess){
  const t=s.east?x-s.x:z-s.z,u=s.east?s.z-z:x-s.x;
  if(t>=-.4&&t<=yardSteps.length+.31&&Math.abs(Math.abs(u)-s.half)<.37)return true
 }
 const b=bendSteps;
 if(x<=b.x+.28&&z>yardEdge-(x<=b.x?1.06:.37)&&z<yardEdge+.56&&
    Math.abs(x-westAccess.x)>westAccess.half-.37)return true;
 if(x>=b.x-.37&&x<=returnX+.37&&Math.abs(z-b.north)<.37)return true;
 if(Math.abs(x-returnX)<.39&&z>=returnZ-.35&&z<=b.north+.28)return true;
 if(x>=returnX-.32&&x<=a.x+.35&&Math.abs(z-returnZ)<.37)return true;
 if(Math.abs(x-a.x)<.37&&z<=returnZ+.28&&z>=a.top-.27)return true;
 return false
}
// The wearing course owns the whole top. Keep the riser below its seat.
function terraceTread(p,x,z,width,run,y,base,depth,lip,body,cap){
 const seat=y-depth;
 box(p,x,(seat+base)/2,z,width,seat-base,run,body);
 box(p,x,y-depth/2,z+lip/2,width,depth,run+lip,cap)
}
function raiseField(){
 const g=group(scene),h=fieldRise,oldSeed=seed0;
 seed0=569634;
 const tile=brick('#d9c79e','#b7a988',23,28,3.6,13),rim=0xede4ce,blue=0x6d9eac,bar=0x79abbd;
 const grass=brick('#838f7b','#838f7b',1,1,2.5,28);
 // Continuous decking and paint across the former gap opposite the hall.
 scene.traverse(o=>{
  let a=o.geometry?.parameters;
  if(a?.width!==50||a?.height!==120||o.geometry.type!=='PlaneGeometry')return;
  const coords=[],tex=[],ids=[];
  function rectangle(x0,z0,x1,z1){
   let k=coords.length/3;
   for(let [x,z] of [[x0,z0],[x1,z0],[x1,z1],[x0,z1]]){
    coords.push(x+18,0,z+88.9);
    tex.push((x+43)/50,(-28.9-z)/120)
   }
   ids.push(k,k+2,k+1,k,k+3,k+2)
  }
  rectangle(-43,-148.9,southApron.x,returnZ);
  rectangle(-43,returnZ,returnX,-28.9);
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(ids);geo.computeVertexNormals();
  o.geometry.dispose();o.geometry=geo;
 });
 function deck(x,z,X,Z){
  box(g,(x+X)/2,(h-.09)/2,(z+Z)/2,X-x,h+.09,Z-z,tile);
  floor(g,(x+X)/2,h+.004,(z+Z)/2,X-x,Z-z,grass);
 }
 const b=bendSteps;
 deck(-54.8,-150.9,southApron.x,returnZ);
 // Cut the stair and lower landing out of the deck, not out of the running lanes.
 deck(-54.8,returnZ,b.x,yardEdge);
 deck(b.x,returnZ,returnX,b.north);
 function edge(x,z,X,Z,wall=false,joined=false){
  let L=Math.hypot(X-x,Z-z),q=group(g,x,h,z,-Math.atan2(Z-z,X-x));
  let postN=Math.ceil(L/2.25);
  if(wall){
   // Butt the facing against the deck and seat the cap on its top.
   box(q,L/2,-.76,.0875,L,1.54,.175,tile);
   box(q,L/2,.048,.05,L,.076,.33,rim);
   const spans=Math.max(1,Math.ceil((L-.56)/4.5));
   for(let j=0;j<=spans;j++){
    const t=.28+j*(L-.56)/spans;
    box(q,t,-.74,.19,.46,1.49,.18,0xdeca9d);
    box(q,t,-.13,.25,.55,.25,.14,rim)
   }
   box(q,L/2,.13,-.48,L,.26,.67,0xbfae89);
   for(let j=.54;j<=L-.48;j+=.65)bush(q,j,.41,-.5,.47+rand()*.215)
  }
  // One upright per corner. End the horizontal rails at the upright faces.
  for(let j=joined?1:0;j<=postN;j++){
   let t=L*j/postN;
   box(q,t,.535,0,.065,1.095,.065,blue);
   box(q,t,.055,0,.127,.118,.13,0xa8aca5)
  }
  for(let y of [.18,.81,1.065])box(q,L/2,y,0,L-.065,.046,.048,bar);
  let n=Math.round(L/.175);
  for(let j=1;j<n;j++)box(q,L*j/n,.61,0,.018,.877,.021,blue)
 }
 edge(-54.78,yardEdge,westAccess.x-westAccess.half,yardEdge,true);
 edge(westAccess.x+westAccess.half,yardEdge,b.x,yardEdge,true);
 edge(b.x,b.north,returnX,b.north);
 edge(returnX,b.north,returnX,returnZ,false,true);
 edge(returnX,returnZ,southApron.x,returnZ,false,true);
 // The path past the noticeboards and gym continues at track level.
 const a=southApron;
 const top=(a.top-150.9)/2;
 box(g,(49.4+a.x)/2,(h-.16)/2,top,49.4-a.x,h+.12,a.top+150.9,ash);
 floor(g,(49.4+a.x)/2,h,top,49.4-a.x,a.top+150.9,pathTile);
 edge(a.x,returnZ,a.x,a.top,false,true);
 edge(a.right,a.top,49.35,a.top);
 // A straight stair ends on a paved landing before the separate, angled school steps.
 const centre=(a.right+a.x)/2,width=a.right-a.x;
 for(let j=0;j<a.count;j++){
  const y=apronLevel(j),z=a.top+(j+.5)*a.run;
  terraceTread(g,centre,z,width,a.run,y,-.06,.036,.001,0xafa99c,rim);
  for(const dz of [.065,.10])box(g,centre,y+.002,z+dz,width,.005,.02,0x737470)
 }
 for(let j=0;j<=a.count;j+=3){
  box(g,a.right,apronLevel(j)+.47,a.top+j*a.run,.072,1.08,.072,blue)
 }
 for(const dy of [.24,.65,1.04])rod(g,a.right,h+dy,a.top,a.right,dy,a.bottom,.034,bar);
 // Reproduce the narrow transverse strip at the end of the west straight.
 floor(g,-34,h+.021,-29.34,40,.91,0xa26452);
 for(let z of [-29.79,-28.89])floor(g,-34,h+.025,z,40,.044,0xeadfcb);
 const {run,count,length}=yardSteps;
 for(const {x,z,half:w,east} of fieldAccess){
  const q=group(g,x,0,z,east?pi/2:0);
  for(let i=0;i<count;i++){
   let t=(i+.5)*run,y=h*(1-i/count);
   terraceTread(q,0,t,2*w,run,y,-.07,.04,.021,0xbcb8ab,rim);
   // Stop the strip between the side pads, without intersecting them.
   box(q,0,y+.003,t+.1,2*w-.86,.008,.044,0x6b726e);
   for(let s of [-1,1]){
    box(q,s*(w-.26),y+.004,t,.34,.01,.31,0x64635e);
    box(q,s*(w-.26),y-.083,t+run/2+.001,.34,.117,.013,0x545853);
   }
  }
  for(let s of [-1,1]){
   // The upper post already belongs to the wall railing. Offset the
   // north handrail into the stairwell to clear the retaining wall.
   const u=s*(east&&s===1?w-.09:w);
   for(let j=1;j<=3;j++){
    let t=j*length/3,y=h*(1-j/3);
    box(q,u,y+.46,t,.067,1.09,.066,blue);
   }
   for(let y of [.48,1]){
    if(u!==w*s)rod(q,w*s,y+h,0,u,y+h,0,.034,bar,8);
    rod(q,u,y+h,0,u,y,length,.034,bar,8)
   }
  }
 }
 seed0=oldSeed
}

