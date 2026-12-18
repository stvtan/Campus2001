// Both sports grounds are on the same terrace. Only its south edge drops
// to the teaching block. The absolute height and tread count are estimates.
const fieldRise=1.42;
const southApron={x:6.65,top:-43,right:22.8,run:.34,count:9,
 get bottom(){return this.top+this.count*this.run}};
const fieldAccess=[[-40.8,-23.8,1.53],[0,-32.97,2.18]];
// North is -Z. The booth completes the divider all the way to the perimeter.
const northFenceZ=-150.66;
const rearGate={left:9.31,right:15.11,z:-150.47,pier:.37};
const guardRoom={west:4.50,east:rearGate.left-rearGate.pier,front:-146.5,back:-150.89};
const avenueBeds=[[guardRoom.front,-92],[-88,-56],[-52,southApron.top]];
function apronLevel(n){return fieldRise*(southApron.count-n)/southApron.count}
function insideField(x,z){
 return x>=-54.8&&x<=49.4&&z>=-150.9&&z<=(x>southApron.x?southApron.top:x< -10?-23.8:Math.abs(x)<2.18?-32.97:-30)
}
function fieldY(x,z){
 if(insideField(x,z))return fieldRise;
 const a=southApron;
 if(z>a.top&&z<a.bottom&&x>a.x&&x<=a.right)return apronLevel(Math.floor((z-a.top)/a.run));
 for(const [X,Z,w] of fieldAccess){
  const t=z-Z;
  if(Math.abs(x-X)<=w&&t>=0&&t<2.97)return fieldRise*(9-Math.floor(t/.33))/9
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
 if(Math.abs(z+25.45)<.51&&[-35.5,-28.5,-21.5,-14.5].some(c=>Math.abs(x-c)<3.08))return true;
 for(let [X,Z,w] of fieldAccess){
  if(z-Z>=-.4&&z-Z<=3.28&&Math.abs(Math.abs(x-X)-w)<.37)return true
 }
 if(x<= -9.72&&Math.abs(z+23.8)<.43&&Math.abs(x+40.8)>1.16)return true;
 if(Math.abs(x+10)<.39&&z>=-30.35&&z<=-23.52)return true;
 if(x>=-10.32&&x<=7&&Math.abs(z+30)<.37&&Math.abs(x)>1.81)return true;
 if(Math.abs(x-a.x)<.37&&z<=-29.72&&z>=a.top-.27)return true;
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
 // Trim the unpainted edges of the original track plane at the top of each flight.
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
  rectangle(-43,-148.9,6.65,-32.97);
  rectangle(-43,-32.97,-2.18,-30);
  rectangle(2.18,-32.97,6.65,-30);
  rectangle(-43,-30,-10,-28.9);
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(ids);geo.computeVertexNormals();
  o.geometry.dispose();o.geometry=geo;
 });
 function deck(x,z,X,Z){
  box(g,(x+X)/2,(h-.09)/2,(z+Z)/2,X-x,h+.09,Z-z,tile);
  floor(g,(x+X)/2,h+.004,(z+Z)/2,X-x,Z-z,grass);
 }
 deck(-54.8,-150.9,6.65,-32.97);
 deck(-54.8,-32.97,-2.18,-30);
 deck(2.18,-32.97,6.65,-30);
 deck(-54.8,-30,-10,-23.8);
 function edge(x,z,X,Z,west=false){
  let L=Math.hypot(X-x,Z-z),q=group(g,x,h,z,-Math.atan2(Z-z,X-x));
  let postN=Math.ceil(L/2.25);
  if(west){
   box(q,L/2,-.75,.05,L,1.56,.25,tile);
   box(q,L/2,.048,.05,L,.076,.33,rim);
   for(let j=0;j<=postN;j+=2){
    let t=j*L/postN;
    box(q,t,-.74,.19,.46,1.49,.18,0xdeca9d);
    box(q,t,-.13,.25,.55,.25,.14,rim)
   }
   box(q,L/2,.13,-.48,L,.26,.67,0xbfae89);
   for(let j=.28;j<L;j+=.65)bush(q,j,.41,-.5,.47+rand()*.215)
  }
  for(let j=0;j<=postN;j++){
   let t=L*j/postN;
   box(q,t,.535,0,.065,1.095,.065,blue);
   box(q,t,.055,0,.127,.118,.13,0xa8aca5)
  }
  for(let y of [.18,.81,1.065])box(q,L/2,y,0,L,.046,.048,bar);
  let n=Math.round(L/.175);
  for(let j=1;j<n;j++)box(q,L*j/n,.61,0,.018,.877,.021,blue)
 }
 edge(-54.78,-23.8,-42.33,-23.8,true);
 edge(-39.27,-23.8,-10,-23.8,true);
 edge(-10,-23.8,-10,-30);
 edge(-10,-30,-2.18,-30);
 edge(2.18,-30,6.65,-30);
 // The path past the noticeboards and gym continues at track level.
 const a=southApron;
 const top=(a.top-150.9)/2;
 box(g,(49.4+a.x)/2,(h-.16)/2,top,49.4-a.x,h+.12,a.top+150.9,ash);
 floor(g,(49.4+a.x)/2,h,top,49.4-a.x,a.top+150.9,pathTile);
 edge(a.x,-30,a.x,a.top);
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
 for(let [x,z,w] of fieldAccess){
  let q=group(g,x,0,z);
  for(let i=0;i<9;i++){
   let t=i*.33+.165,y=h*(9-i)/9;
   terraceTread(q,0,t,2*w,.33,y,-.07,.04,.021,0xbcb8ab,rim);
   box(q,0,y+.003,t+.1,2*w-.02,.008,.044,0x6b726e);
   for(let s of [-1,1]){
    box(q,s*(w-.26),y+.004,t,.34,.01,.31,0x64635e);
    box(q,s*(w-.26),y-.083,t+.166,.34,.117,.013,0x545853);
   }
  }
  for(let s of [-1,1]){
   for(let j=0;j<=3;j++){
    let t=j*.99,y=h*(1-j/3);
    box(q,w*s,y+.46,t,.067,1.09,.066,blue);
   }
   for(let y of [.48,1])rod(q,w*s,y+h,0,w*s,y,2.97,.034,bar,8);
  }
 }
 seed0=oldSeed
}

