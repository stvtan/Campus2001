
;
const T=THREE, scene=new T.Scene(), camera=new T.PerspectiveCamera(52,1,.065,570), $=s=>document.getElementById(s),pi=Math.PI,tw=2*pi;
const touch=matchMedia('(pointer:coarse)').matches;
let renderer,seed0=88433;
function rand(){seed0=(1664525*seed0+1013904223)>>>0;return seed0/4294967296}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let solids=new Map(),cube=new T.BoxGeometry(),caches=new Map();
function mat(c){if(c?.isMaterial||Array.isArray(c))return c;if(!solids.has(c))solids.set(c,new T.MeshStandardMaterial({color:c,roughness:.88}));return solids.get(c)}
function group(p,x=0,y=0,z=0,ry=0){let o=new T.Group();o.position.set(x,y,z);o.rotation.y=ry;p.add(o);return o}
function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,mat(m));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
function box(p,x,y,z,w,h,d,m,a=0){let s=mesh(p,cube,m,x,y,z);s.scale.set(w,h,d);s.rotation.y=a;return s}
function cyl(p,x,y,z,a,b,h,m,s=16){let k=[a,b,h,s].join();if(!caches.has(k))caches.set(k,new T.CylinderGeometry(a,b,h,s));return mesh(p,caches.get(k),m,x,y,z)}
function rod(p,x,y,z,X,Y,Z,r,m,n=6){let v=new T.Vector3(X-x,Y-y,Z-z);let o=cyl(p,(X+x)/2,(Y+y)/2,(Z+z)/2,r,r,1,m,n);o.scale.y=v.length();o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
function paint(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d',{willReadFrequently:true}),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
function mapped(map,options={}){return new T.MeshStandardMaterial({map,roughness:.88,...options})}
function card(p,x,y,z,w,h,m,a=0){let o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.rotation.y=a;return o}
function floor(p,x,y,z,w,d,m){let o=card(p,x,y,z,w,d,m);o.rotation.x=-pi/2;o.castShadow=false;return o}
// Lettering painted into the scene. Keep UI fonts and the user's OS separate.
const schoolType={
 song:'"Songti SC","STSong","SimSun","Noto Serif CJK SC","Source Han Serif SC",serif',
 kai:'"STKaiti","Kaiti SC","KaiTi","FangSong","Noto Serif CJK SC",serif',
 hei:'"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
};
function label(p,x,y,z,w,h,str,bg,fg,a=0,v=false){
 const ww=v?160:Math.min(960,Math.max(256,Math.round(w*600))),hh=v?1536:Math.round(h/w*ww);
 const tx=paint(ww,hh,(c,W,H)=>{
  const enamel=parseInt(bg.slice(1,3),16)<128,face=enamel?schoolType.song:schoolType.kai;
  c.fillStyle=bg;c.fillRect(0,0,W,H);
  const glaze=c.createLinearGradient(0,0,0,H);
  glaze.addColorStop(0,'#fffae725');glaze.addColorStop(.48,'#c8c8ab08');glaze.addColorStop(1,'#100f1c24');
  c.fillStyle=glaze;c.fillRect(0,0,W,H);
  const pad=Math.min(H,W)*.062;
  c.lineWidth=pad*.19;c.strokeStyle=fg;c.globalAlpha=enamel?.55:.28;
  c.strokeRect(pad,pad,W-2*pad,H-2*pad);c.globalAlpha=1;
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=fg;
  // Size against the actual advances, including narrow digits and arrows.
  const phrase=str.trim().replace(/ +/g,' ');
  c.font='bold 100px '+face;
  const size=v?W*.71:Math.min(H*.65,(W-pad*4)*100/Math.max(1,c.measureText(phrase).width));
  c.font='bold '+size+'px '+face;
  if(v)Array.from(phrase).forEach((t,i)=>c.fillText(t,W/2,H*(i+1)/(phrase.length+1)));
  else c.fillText(phrase,W/2,H*.52,W-pad*4)
 });
 const sign=card(p,x,y,z,w,h,mapped(tx),a);
 sign.castShadow=false;
 return sign
}
function noise(c,w,h,n){let im=c.getImageData(0,0,w,h),q=im.data;for(let i=0;i<q.length;i+=4){let d=n*(rand()-.5);q[i]+=d;q[i+1]+=d;q[i+2]+=d}c.putImageData(im,0,0)}
function brick(bg,ln,cols,rows,len,jitter=8,offset=false){let t=paint(512,512,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);let bw=w/cols,bh=h/rows;
if(cols>1)for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){let xx=(i+(offset?(j%2)*.5:0))*bw,yy=j*bh;c.fillStyle=rand()<.52?'rgba(47,30,19,'+rand()*.06+')':'rgba(248,245,226,'+rand()*.14+')';c.fillRect(xx,yy,bw,bh);c.strokeStyle=ln;c.lineWidth=.95;c.strokeRect(xx,yy,bw,bh)}noise(c,w,h,jitter)});t.wrapS=t.wrapT=T.RepeatWrapping;let m=mapped(t);m.userData.len=len;return m}
let ivory=brick('#e6e1d6','#c9c5ba',40,40,4.8),redtile=brick('#a14b34','#713b31',32,16,3.2),slate=brick('#bdbab0','#968e81',7,7,4.2,20),pathTile=brick('#cfbfa6','#a39783',14,28,4.2,23,true),ash=brick('#aaa89c','#868784',8,8,5,26),street=brick('#6c6c6a','#6b6b69',1,1,4,64),glassframe=0x506368,steel=0x345668;
const paneMats=[];
function windows(k){
if(paneMats[k])return paneMats[k];
let tx=paint(512,384,(c,w,h)=>{let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,k===4?'#224749':'#576976');g.addColorStop(.55,k===4?'#427374':'#37474f');g.addColorStop(1,'#202829');c.fillStyle=g;c.fillRect(0,0,w,h);
for(let i=0;i<4;i++){c.fillStyle='rgba(4,18,22,'+rand()*.35+')';c.fillRect(128*i,0,128,h)}
if(k<3){for(let j=0;j<2;j++){let len=30+rand()*120;for(let i=0;i<len;i++){let v=110+Math.sin(i*.35)*10+Math.cos(i*.21)*10+rand()*10;c.fillStyle='rgba('+v+','+(v+10)+','+(v+8)+',.78)';c.fillRect(j?w-1-i:i,85,1,h-82-5*Math.sin(i/5))}}}
for(let i=0;i<=4;i++){let x=i*128;c.fillStyle='#18282d';c.fillRect(x-6,0,12,h);c.fillStyle='#b8c2c1';c.fillRect(x-3,0,7,h);c.fillStyle='#f2f1e9';c.fillRect(x-3,0,2,h)}
for(let y of [3,86,378]){c.fillStyle='#1c282f';c.fillRect(0,y-6,w,14);c.fillStyle='#c9cdc8';c.fillRect(0,y-4,w,8)}
noise(c,w,h,8)});return paneMats[k]=mapped(tx)}
// Tile lengths are in metres. Set these UVs once, while each source surface
// is still identifiable. Leave sign, photo, window and light-map UVs alone.
function tiledUV(o,period,pos,norm,uv,start,count){
 const g=o.geometry,p=g.parameters;
 const cylinder=g.type==='CylinderGeometry';
 const stride=cylinder?p.radialSegments+1:0,side=stride?(p.heightSegments+1)*stride:0;
 const transform=o.matrixWorld.elements;
 const upright=cylinder&&Math.abs(transform[4])+Math.abs(transform[6])<1e-6;
 const height=cylinder?p.height*Math.hypot(transform[4],transform[5],transform[6]):0;
 let along=0;
 for(let i=0;i<count;i++){
  const k=(start+i)*3,t=(start+i)*2,x=pos[k],y=pos[k+1],z=pos[k+2];
  const a=norm[k],b=norm[k+1],c=norm[k+2],s=Math.hypot(a,c);
  let u=x,v=z;
  if(i<side){
   // Unroll each ring, using chord lengths after the building transform.
   // A continuous U spans the entire bend, even across a 45-degree normal.
   along=i%stride?along+Math.hypot(x-pos[k-3],y-pos[k-2],z-pos[k-1]):0;
   u=along;
   v=upright?y:uv[t+1]*height
  }else if(Math.abs(b)>.707){
   // Rotate a sloped roof into the horizontal plane without shrinking its pitch.
   const h=Math.sign(b)*y+(a*x+c*z)/(1+Math.abs(b));
   u=x-a*h;v=z-c*h
  }else if(s>1e-6){
   const direction=Math.sign(Math.abs(c)>=Math.abs(a)?c:-a);
   u=direction*(c*x-a*z)/s;
   v=s*y-b*(a*x+c*z)/s
  }
  uv[t]=u/period;uv[t+1]=v/period
 }
}
// Large opaque batches otherwise span the entire campus: even when looking at
// an interior wall the GPU receives the whole batch. Keep the original material,
// lightmap attributes and transparent sorting. Three.js culls each cell normally.
function localBatches(packets){
 const parts=[];
 for(const pack of packets.values()){
  if(pack.ni<3*100000||pack.m.transparent||pack.items.length<10||offlineBake){
   parts.push(pack);continue
  }
  const cells=new Map(),pt=new T.Vector3();
  for(const item of pack.items){
   const [o,part]=item,g=o.geometry;
   if(!g.boundingSphere)g.computeBoundingSphere();
   const {x,y,z}=pt.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
   const span=g.boundingSphere.radius*o.matrixWorld.getMaxScaleOnAxis();
   // Separate unusually large primitives so their bounds don't engulf a room.
   const core=Math.abs(x)<55&&z>-46&&z<43;
   const size=core?24:72;
   const key=span>19?'wide':[size,Math.floor((x+6)/size),core&&y>11?1:0,Math.floor((z+8)/size)].join('/');
   if(!cells.has(key))cells.set(key,{...pack,items:[],nv:0,ni:0});
   const cell=cells.get(key);
   cell.items.push(item);cell.nv+=g.attributes.position.count;cell.ni+=part.count
  }
  parts.push(...cells.values())
 }
 return parts
}
// Static batches preserve real depth, material UVs, normals and baked vertex tint.
function batch(){
unwrapDaylight();
const packets=new Map(),trash=new Set(),merged=new T.Group();const white=new T.Color(1,1,1);let selector=0;
scene.traverse(o=>{if(!o.isMesh||(!o.visible&&!o.userData.infill))return;let geo=o.geometry;trash.add(geo);
let list=Array.isArray(o.material)?geo.groups:[{start:0,count:geo.index?.count||geo.attributes.position.count}];
for(let part of list){let m=Array.isArray(o.material)?o.material[part.materialIndex]:o.material;if(!m)continue;
let simple=solids.get(m.color?.getHex())===m&&!m.map&&!m.transparent&&!m.vertexColors&&m.side===T.FrontSide;
let k=(o.userData.infill?'infill_':'')+(o.userData.kid?'kids_':'')+(simple?'plain':m.id)+'_'+Boolean(o.castShadow)+'_'+Boolean(o.receiveShadow);
if(m===ivory)m.vertexColors=true; if(!packets.has(k))packets.set(k,{m:simple?new T.MeshStandardMaterial({vertexColors:true,roughness:.88}):m,items:[],nv:0,ni:0,cast:o.castShadow,rec:o.receiveShadow});
let pack=packets.get(k);pack.items.push([o,part,simple?m.color:white]);pack.nv+=geo.attributes.position.count;pack.ni+=part.count;
}});
const groups=localBatches(packets);
for(let pack of groups){let {m,items,nv,ni,cast,rec}=pack,pos=new Float32Array(nv*3),norm=new Float32Array(nv*3),uv=new Float32Array(nv*2),col=m.vertexColors?new Float32Array(nv*3):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni),u=0,v=0;const a=new T.Vector3(),b=new T.Matrix3(),unlit=new Float32Array(nv*2);
const crown=foliage.includes(m)?new Uint8Array(nv*4):null;
const contacts=items.some(([o])=>o.userData.contactUV)?new Uint16Array(nv*2):null;
// Preserve local face edges before tiledUV replaces the original box UVs.
const trim=contacts?new Int8Array(nv*2):null;
if(contacts){m.userData.court=true;m.defaultAttributeValues={courtUV:[0,0],faceUV:[0,0]}}
for(let [o,part,clr] of items){let g=o.geometry,A=g.attributes,P=A.position,N=A.normal,U=A.uv,C=A.color;b.getNormalMatrix(o.matrixWorld);if(o.userData.uvBounce)unlit.set(o.userData.uvBounce,u*2);if(o.userData.contactUV){
 contacts.set(o.userData.contactUV,u*2);
 if(g.type==='BoxGeometry')for(let i=0;i<P.count;i++){
  trim[(u+i)*2]=Math.round(254*U.getX(i)-127);
  trim[(u+i)*2+1]=Math.round(254*U.getY(i)-127)
 }
}
for(let i=0;i<P.count;i++){let j=i+u;a.fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld).toArray(pos,j*3);if(crown)crownExposure(crown,j,a,o);if(N)a.fromBufferAttribute(N,i).applyNormalMatrix(b).toArray(norm,j*3);if(U){uv[j*2]=U.getX(i);uv[j*2+1]=U.getY(i)}if(col){if(C)a.fromBufferAttribute(C,i).toArray(col,j*3);else if(m===ivory){
let x=pos[j*3],y=pos[j*3+1],z=pos[j*3+2],t=z-arc(x),strength=1;
if(x>-28.1&&x<12.3&&y<18.5){
let dark=clamp((t-.14)/2.15,0,1)*clamp((2.65-t)*4,0,1);
if(x<-4)dark=Math.max(dark,clamp((11.31-t)/2,0,1)*clamp((t-8.8)*4,0,1));
strength-=.68*dark;
if(Math.abs(x)<3.3&&y<3.7&&t>1.5&&z<11)strength*=.61;
if(!norm[j*3+1]&&y<.25)strength*=.79;
if(norm[j*3+1]<-.55)strength*=.49;
}col[j*3]=strength*.985;col[j*3+1]=strength;col[j*3+2]=Math.min(1,strength+.015)
}else clr.toArray(col,j*3)}}
if(m.userData.len)tiledUV(o,m.userData.len,pos,norm,uv,u,P.count);
for(let i=part.start;i<part.start+part.count;i++)idx[v++]=u+(g.index?g.index.getX(i):i);u+=P.count}
let g=new T.BufferGeometry();if(contacts){
 g.setAttribute('courtUV',new T.BufferAttribute(contacts,2,true));
 g.setAttribute('faceUV',new T.BufferAttribute(trim,2,true))
}
if(crown)g.setAttribute('crown',new T.BufferAttribute(crown,4,true));for(let [name,buf,dim] of [['position',pos,3],['normal',norm,3],['bounceUV',unlit,2],['uv',uv,2],['color',col,3]])if(buf)g.setAttribute(name,new T.BufferAttribute(buf,dim));g.setIndex(new T.BufferAttribute(idx,1));let out=mesh(merged,g,m);out.userData.kid=items[0][0].userData.kid;out.userData.infill=items[0][0].userData.infill;if(out.userData.infill)out.visible=!crossingOpen;out.castShadow=cast&&m!==groundGlaze;out.receiveShadow=rec;selector+=ni/3}
scene.clear();scene.add(merged);for(let g of trash)g.dispose();caches.clear();console.log('Campus geometry',selector,'triangles',groups.length,'batches')
}
const shadeMap=paint(128,128,(c,w,h)=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(29,24,17,.65)');g.addColorStop(.53,'rgba(36,30,26,.31)');g.addColorStop(1,'rgba(30,36,27,0)');c.fillStyle=g;c.fillRect(0,0,w,h)});
let shadeMat=new T.MeshBasicMaterial({map:shadeMap,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
function shade(p,x,y,z,w,d){let sh=floor(p,x,y,z,w,d,shadeMat);sh.receiveShadow=false;return sh}


