// Precomputed diffuse visibility atlas. Pack each continuous surface from its physical dimensions,
// including non-square grid meshes and trapezoidal paving. Rebuilt identically at startup.
const bakeSize=4096, offlineBake=typeof window.collectDaylight==='function';
// Match the original chart by its four world corners and normal, in atlas
// order. A changed face gets zero UVs and uses the neutral shader fallback.
function surfaceKey(values){
 let a=2166136261,b=5381;
 for(let i=0;i<15;i++){
  const v=Math.round(Math.fround(values[i])*1000);
  a=Math.imul(a^v,16777619);
  b=Math.imul(b,33)^v
 }
 return (a>>>0)+(b&1023)*4294967296
}
function originalSlots(bytes){
 const slots=new Map(),data=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 let x=2,y=2,inc=0;
 for(let i=0;i<data.byteLength;i+=8){
  const dims=data.getUint32(i+4,true),W=(dims>>>11)&2047,H=dims&2047;
  if(x+W+1>bakeSize){x=2;y+=inc;inc=0}
  const id=data.getUint32(i,true)+(dims>>>22)*4294967296;
  slots.set(id,{x,y,W,H});
  x+=W+2;inc=Math.max(inc,H+2)
 }
 return slots
}
// Local, short-range occlusion in a second atlas. Do not reinterpret the
// original daylight atlas when a surface was moved since its bake.
let contactMap;
function readCourtAtlas(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 const side=v.getUint16(0,true),count=v.getUint16(2,true),table=new Map();
 if(4+16*count+side*side!==bytes.length)throw Error('Invalid contact atlas');
 for(let i=0;i<count;i++){
  const p=4+i*16;
  table.set(v.getFloat64(p,true),[0,2,4,6].map(j=>v.getUint16(p+8+j,true)))
 }
 const format=renderer.capabilities.isWebGL2?T.RedFormat:T.LuminanceFormat;
 contactMap=new T.DataTexture(bytes.subarray(4+16*count),side,side,format);
 contactMap.minFilter=contactMap.magFilter=T.LinearFilter;
 contactMap.needsUpdate=true;
 return table
}
function mapContact(r,[x,y,W,H]){
 const {o,i,j,k,l,cols,rows,idx}=r;
 const uv=o.userData.contactUV??=new Uint16Array(o.geometry.attributes.position.count*2);
 const scale=65535/contactMap.image.width;
 function at(a,u,v){
  uv[2*a]=Math.round(scale*(x+.5+(W-1)*u));
  uv[2*a+1]=Math.round(scale*(y+.5+(H-1)*v))
 }
 if(idx){
  for(let h=0;h<=rows;h++)for(let w=0;w<=cols;w++)at(i+h*(cols+1)+w,w/cols,h/rows)
 }else{at(i,0,0);at(j,1,0);at(k,0,1);at(l,1,1)}
}
function unwrapDaylight(){
 const V=T.Vector3, slots=[], all=[], geom=new Map();
 scene.updateMatrixWorld(true);
 let serial=0;
 scene.traverse(o=>{
  let g=o.geometry,m=o.material;if(!o.isMesh||!o.visible||o.userData.kid||!m?.isMeshStandardMaterial||m.transparent||m.alphaTest||m.userData.plant)return;
  let A=g.attributes.position, P=g.parameters||{};
  if(g.type==='CylinderGeometry'&&P.radiusTop===5.48&&P.height<.02){
   const a=new V(-5.48,.007,-5.48).applyMatrix4(o.matrixWorld),b=new V(5.48,.007,-5.48).applyMatrix4(o.matrixWorld),c=new V(-5.48,.007,5.48).applyMatrix4(o.matrixWorld),d=new V(5.48,.007,5.48).applyMatrix4(o.matrixWorld);
   let data=o.userData.uvBounce=new Float32Array(A.count*2);
   slots.push({data,a,b,c,d,n:new V(0,1,0),ux:423,vy:423,sn:serial++,round:A,NN:g.attributes.normal});return;
  }
  if(g.type!=='PlaneGeometry'&&g.type!=='BoxGeometry'&&A.count!==4)return;
  if(o.userData.outside||!offlineBake&&o.userData.noBounce)return;
  const pt=i=>new V().fromBufferAttribute(A,i).applyMatrix4(o.matrixWorld);
  const C=new V().setFromMatrixPosition(o.matrixWorld);
  let data;
  function face(i,j,k,l,cols=1,rows=1,idx=0){
   const a=pt(i),b=pt(j),c=pt(k),d=pt(l),M=new V().addVectors(a,b).add(c).add(d).multiplyScalar(.25),x=M.x,y=M.y,z=M.z;
   if(x< -58||x>58||z<-153||z>52||y<-.07)return;
   const u=a.distanceTo(b),v=Math.max(a.distanceTo(c),b.distanceTo(d)),area=u*v;
   let n=new V().fromBufferAttribute(g.attributes.normal,i).transformDirection(o.matrixWorld);
   if(g.type==='BoxGeometry'){
    let norm=new V().subVectors(b,a).cross(new V().subVectors(c,a)).normalize();if(norm.lengthSq()>.9)n.copy(norm.multiplyScalar(norm.dot(n)>0?1:-1))
   }
   if(area<.025||Math.min(u,v)<.045||area>12000||y<.07&&n.y<-.9||n.y<-.92&&y<=1.44&&area>50)return;
   let s=z<-32?4:y>8?6.5:y>7.32?9:12;
   if(z> -8&&y<7.36&&x>=-8&&x<=0&&z<.91 || x>29&&x<42&&y<3.95&&z>-3&&z<9.66)s=28;
   else if(x<-37&&z>13&&z<30&&y<8||x>=-11&&x<=10&&z> -8&&z<9&&y<7.4)s=17;
   if(y<.1&&area>90)s=z<-33?5:12;
   if(area>3000)s=4;
   if(area<.6)s*=1.35;
   if(y>11&&area<.19)return;
   if(!data)data=o.userData.uvBounce=new Float32Array(A.count*2);
   slots.push({o,i,j,k,l,cols,rows,idx,data,a,b,c,d,n,ux:u*s,vy:v*s,sn:serial++})
  }
  if(g.type==='BoxGeometry'||g.type==='PlaneGeometry'){
   let w=P.widthSegments,h=P.heightSegments,d=P.depthSegments;
   let i=0;for(const [u,v] of g.type==='BoxGeometry'?[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]:[[w,h]]){
     face(i,i+u,i+v*(u+1),i+u+v*(u+1),u,v,1);i+=(u+1)*(v+1)
   }
  }else face(0,1,3,2)
 });
 if(typeof window.collectCourtAO==='function')window.collectCourtAO(slots,surfaceKey);
 const detail=!offlineBake&&renderer&&window.campusMedia[38]?readCourtAtlas(window.campusMedia[38]):null;
 const atlas=offlineBake?null:originalSlots(window.campusMedia[36]);
 const corners=new Float32Array(15);
 if(offlineBake)for(let scale=1;;scale*=.935){
  for(let r of slots){
   let u=1+Math.min(2046,Math.ceil(r.ux*scale-.0001)),v=1+Math.min(2046,Math.ceil(r.vy*scale-.0001));
   r.W=Math.max(u,v);r.H=Math.min(u,v);r.rot=u<v;
  }
  let y=2,x=2,inc=0;
  slots.sort((a,b)=>b.H-a.H||b.W-a.W||a.sn-b.sn);
  for(let r of slots){
   if(x+r.W+1>bakeSize){x=2;y+=inc;inc=0}
   r.x=x;r.y=y;x+=r.W+2;inc=Math.max(inc,r.H+2);
  }
  if(y+inc<=bakeSize){if(offlineBake)console.log('diffuse',slots.length,y+inc,scale);break}
 }
 for(let r of slots){
  let {x,y,W,H,data,i,j,k,l,cols,rows,idx,rot}=r;
  if(atlas){
   r.a.toArray(corners,0);r.b.toArray(corners,3);r.c.toArray(corners,6);
   r.d.toArray(corners,9);r.n.toArray(corners,12);
   const id=surfaceKey(corners),block=detail?.get(id);
   if(block&&!r.round)mapContact(r,block);
   let chart=atlas.get(id);
   rot=!chart;
   if(rot){
    r.c.toArray(corners,3);r.b.toArray(corners,6);
    chart=atlas.get(surfaceKey(corners))
   }
   if(!chart)continue;
   ({x,y,W,H}=chart)
  }
  function set(a,u,v){
   data[2*a]=(x+.5+(W-1)*(rot?v:u))/bakeSize;
   data[2*a+1]=(y+.5+(H-1)*(rot?u:v))/bakeSize;
  }
  if(r.round){
   for(let h=0;h<r.round.count;h++)if(r.NN.getY(h)>.5)set(h,.5+r.round.getX(h)/10.96,.5+r.round.getZ(h)/10.96)
  }else if(idx){for(let h=0;h<=rows;h++)for(let w=0;w<=cols;w++)set(i+h*(cols+1)+w,w/cols,h/rows)}
  else{set(i,0,0);set(j,1,0);set(k,0,1);set(l,1,1)}
  if(offlineBake)all.push(x,y,W,H,...r.a.toArray(),...(rot?r.c:r.b).toArray(),...(rot?r.b:r.c).toArray(),...r.d.toArray(),...r.n.toArray())
 }
 if(offlineBake)window.bounceList=new Float32Array(all)
}
async function sendBake(){
 async function send(buf){
  let a=new Uint8Array(buf.buffer),s='';
  for(let i=0;i<a.length;i+=24576){
   s+=btoa(String.fromCharCode(...a.subarray(i,i+24576)));
   if(s.length>=1000000){await window.collectDaylight(s);s=''}
  }
  if(s)await window.collectDaylight(s)
 }
 await send(new Uint32Array([window.bounceList.length/19]));await send(window.bounceList);
 let triangles=[];
 scene.traverse(o=>{
  let m=o.material;
  if(!o.isMesh||m.isMeshBasicMaterial||m.transparent||m.alphaTest||m.userData.plant||o.userData.kid)return;
  let A=o.geometry.attributes.position.array,I=o.geometry.index.array;
  for(let i=0;i<I.length;i+=3){
   let a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;
   if(A[a]<-68||A[a]>65||A[a+2]<-165||A[a+2]>62)continue;
   triangles.push(A[a],A[a+1],A[a+2],A[b],A[b+1],A[b+2],A[c],A[c+1],A[c+2])
  }
 });
 await send(new Uint32Array([triangles.length/9]));await send(new Float32Array(triangles));return triangles.length/9
}

