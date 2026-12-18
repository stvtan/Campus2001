// Compare physical support, walk height and mesh ownership, independently of
// renderer sorting. Include the sector next to the field-end curved windows.
{
 const saved=built;
 const pad=[[0,0],[4,0],[4,3],[0,3]];
 const footprint=pieces=>pieces.reduce((sum,p)=>sum+p.reduce((a,[x,z],i)=>{
  const [u,v]=p[(i+1)%p.length];
  return a+(x*v-u*z)/2
 },0),0);
 closeTo(footprint(cutPaving(pad,[[1,1],[3,1],[3,2],[1,2]])),10);
 closeTo(footprint(cutPaving(pad,pad)),0);
 closeTo(footprint(cutPaving(pad,[[4,1],[5,1],[5,3],[4,3]])),12);
 for(const aspect of [9/16,5/3,16/9]){
  const near=walkingNear(72,aspect);
  assert.ok(near>.085&&near*Math.hypot(1,Math.tan(pi/5)*Math.hypot(1,aspect))<.22)
 }
 const subset=(items,x,z,X,Z,y,Y)=>items.filter(o=>{
  const a=bounds.get(o)||new T.Box3().setFromObject(o);
  return a.max.x>=x&&a.max.z>=z&&a.max.y>=y&&a.min.x<=X&&a.min.z<=Z&&a.min.y<=Y
 });
 // A single visible owner at the parapet, corner return and curved window sill.
 for(const [point,normal] of [[[-1.62,.527,.554],[1,0,0]],[[-2.956,.288,-5.46],[0,0,-1]],[[2.91,.45,7.864],[0,1,0]]]){
  const n=new T.Vector3(...normal);
  ray.near=0;ray.far=.06;
  ray.set(new T.Vector3(...point).addScaledVector(n,.05),n.negate());
  const hits=ray.intersectObjects(subset(originalMeshes,-4,-6,4,9,0,1),false)
   .filter(h=>h.object.visible&&Math.abs(h.distance-.05)<.00004);
  assert.equal(new Set(hits.map(h=>h.object)).size,1,'门厅表面重复或缺失 '+point)
 }
 console.log('通过 · 门厅护墙、端头与弧窗单面，铺地区域扣除及常用宽高比近裁面');
 // Check the whole height of both returns, including the lower finish.
 // Two meshes can share the very same material but have different baked UVs.
 function faceOwner(items,x,y,z,dx=0,dz=-1){
  ray.set(new T.Vector3(x+dx*.04,y,z+dz*.04),new T.Vector3(-dx,0,-dz));
  ray.near=0;ray.far=.042;
  const hits=ray.intersectObjects(items,false).filter(h=>h.object.visible&&Math.abs(h.distance-.04)<.00004);
  assert.equal(new Set(hits.map(h=>h.object)).size,1,'墙面缺失或重叠 '+[x,y,z])
 }
 const jambs=subset(originalMeshes,-3,rowEdge-.16,3.2,rowEdge+2.34,0,3.65);
 for(const y of [.225,.73,.965,.993,1.29,2.32,3.18]){
  for(const x of [2.755,2.79,2.85,2.9,2.93,2.956])faceOwner(jambs,x,y,rowZ-3.77);
  faceOwner(jambs,-2.807,y,rowEdge)
 }
 const strip=subset(originalMeshes,-28.1,-7.94,-11.8,-7.42,0,3.6);
 for(let i=0;i<128;i++){
  const x=-27.953+i*.125;
  for(const y of [.024,.091,.146,.156,.477])faceOwner(strip,x,y,-7.8)
 }
 const ends=subset(originalMeshes,-12.36,-7.8,-11.9,1.28,.6,3.6);
 for(const z of [-7.651,-7.556,1.108,1.196]){
  for(const y of [1.86,2.47,3.27])faceOwner(ends,-12,y,z,1,0)
 }
 for(const y of [.67,1.38,1.74,2.38])faceOwner(ends,-12.118,y,-7.7);
 const returns=subset(originalMeshes,-28.12,-7.84,-27.95,-7.53,0,22);
 for(let f=0;f<=5;f++)faceOwner(returns,-28,frontSurface(f)-.108,-7.694,-1,0);
 console.log('通过 · 操场穿楼通道两侧、北窗墙基和西梯连续 16 米、教室端墙及各层平台表面唯一');
 // One opaque surface per tread (allow the two triangles of the same quad).
 function oneSurface(x,z,y){
  ray.near=0;ray.far=.061;
  ray.set(new T.Vector3(x,y+.06,z),new T.Vector3(0,-1,0));
  const hits=ray.intersectObjects(built,false).filter(h=>h.object.visible&&Math.abs(h.point.y-y)<.0001);
  assert.equal(new Set(hits.map(h=>h.object)).size,1,'踏面重复或缺失 '+[x,y,z])
 }
 for(const stair of fieldAccess){
  const {run,count}=stair;
  const {x,z,half:w}=stair;
  built=subset(saved,x-3.2,z-3.2,x+3.2,z+3.2,0,2);
  for(let j=0;j<count;j++){
   const t=(j+.5)*run,y=fieldY(...yardPoint(stair,0,t));
   for(const u of [-.71,0,.71])oneSurface(...yardPoint(stair,u,t),y);

   // Survey both side pads and the ends of the strip. The old strip
   // crossed the underside of the pads on every tread.
   for(const s of [-1,1]){
    oneSurface(...yardPoint(stair,s*(w-.26),t+.1),y+.009);
    oneSurface(...yardPoint(stair,s*(w-.49),t+.1),y+.007);
    oneSurface(...yardPoint(stair,s*(w-.56),t-.06),y);
   }
  }
 }
 built=subset(saved,-18,-33,3,-23,-.02,3);
 for(const x of [-2.16,-.86,0,1.65,2.16]){
  faceOwner(built,x,.78,-30,0,1);
  oneSurface(x,-32.3,fieldRise+.016)
 }
 faceOwner(built,-17,.51,yardEdge+.175,0,1);
 for(const x of [-12.7,-11.4])faceOwner(built,x,.51,bendSteps.north,0,1);
 for(const x of [-8,-5.5,-1,1,2.94])for(const z of [-29.34,-28.5,-26.74])oneSurface(x,z,-.018);
 built=subset(saved,3,-44,22,-28,-.02,3);
 for(const z of [-29.34,-32.4,-36.49]){
  for(const x of [7.65,9.42,9.46])oneSurface(x,z,-.012)
 }
 for(const x of [8.8,11.44,13.91])oneSurface(x,-39.7,fieldRise+.004);
 for(const x of [18,19.5,21])oneSurface(x,-39.7,-.012);
 faceOwner(built,18.2,.6,-43,0,1);faceOwner(built,11.44,.6,-36.8,0,1);
 oneSurface(6.63,-29.34,-.018);oneSurface(6.67,-29.34,-.012);
 // Include the upper terraces above the low court ray filter.
 built=subset(sportMeshes,-54,-115,-43,-61,1.3,6);
 for(const [z,n,run,rise] of [[-65,24,.35,.17],[-80,12,.35,.17],[-67,12,.7,.34]]){
  for(let i=0;i<n;i++){
   const x=-44-(i+.42)*run,h=fieldRise+rise*(i+1);
   closeTo((rostrumY(x,z)??standY(x,z))+fieldRise,h);
   oneSurface(x,z,h)
  }
  if(run===.35){
   const path=[[-43.61,z],[-44-(n-.5)*run,z]];
   travel(0,path);travel(0,path.reverse())
  }
 }
 built=subset(originalMeshes,-4,-12,0,-5,0,3);
 for(const [z,n] of [[-6.52,3],[-9.15,4]]){
  for(let j=0;j<n;j++)for(const d of [.12,.57,.84]){
   const x=-1.62-(j+d)*.33,y=.60-.15*j;
   closeTo(entryHeight(x,z),y);
   oneSurface(x,z,y)
  }
  const path=[[-3.26,z],[-.64,z]];
  travel(0,path);travel(0,path.reverse())
 }
 built=subset(originalMeshes,-9,-29,6,-15,0,22);
 for(let f=1;f<=4;f++){
  const y=frontSurface(f);
  const path=[[-1.36,-16.62],[-1.36,galleryZ],[4.2,galleryZ]];
  travel(f,path);travel(f,path.reverse());
  for(const [x,z] of path)footing(x,z,y);
  for(const dy of [.33,pupilSize.eye,pupilSize.height,2.01]){
   clear([-1.36,y+dy,-16.62],[-1.36,y+dy,galleryZ]);
   clear([-1.36,y+dy,galleryZ],[4.2,y+dy,galleryZ])
  }
  for(const z of rearCells)clear([-1.36,y+1.5,z],[-4.4,y+1.5,z]);
  for(const [from,to] of [[[4.46,-21.55],[5.36,-21.55]],[[-4.5,-20.7],[-4.5,-19.7]]]){
   ray.near=.001;ray.far=1;
   const a=new T.Vector3(from[0],y+1.96,from[1]),b=new T.Vector3(to[0],y+1.96,to[1]);
   ray.set(a,b.sub(a).normalize());
   const hits=ray.intersectObjects(built,false).filter(h=>h.object.visible);
   assert.equal(new Set(hits.map(h=>h.object)).size,1,'共用隔墙缺失或多造 '+[f,...from])
  }
 }
 built=saved;
 console.log('通过 · 操场三组下阶、内院侧阶、看台和主席台踏面唯一，中廊逐层转弯净空、门洞及共用隔墙')
}
// World-space lengths on flat, diagonal, pitched and curved surfaces.
// Include a non-zero batch offset to detect accidental writes into a neighbour.
{
 const period=4.8;
 function checkUV(shape,rx,ry,end){
  const o=new T.Mesh(shape,ivory);o.position.set(-7,4,-25);
  o.rotation.set(rx,ry,0);o.updateMatrixWorld();
  const p=shape.attributes.position.clone().applyMatrix4(o.matrixWorld);
  const n=shape.attributes.normal.clone().applyNormalMatrix(new T.Matrix3().getNormalMatrix(o.matrixWorld));
  const pos=new Float32Array((p.count+1)*3),normal=pos.slice(),uv=new Float32Array((p.count+1)*2);
  pos.set(p.array,3);normal.set(n.array,3);uv.set(shape.attributes.uv.array,2);
  tiledUV(o,period,pos,normal,uv,1,p.count);
  assert.equal(uv[0],0);assert.equal(uv[1],0);assert.ok(uv.every(Number.isFinite));
  function chord(i,j){
   const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,j);
   const U=k=>uv[2*k+2],V=k=>uv[2*k+3];
   closeTo(Math.hypot(U(i)-U(j),V(i)-V(j))*period,a.distanceTo(b),.00002)
  }
  for(let i=0;i<end;i++)chord(i,i+1);
  chord(0,end+1)
 }
 for(const angle of [0,.53,pi/4,pi/2])checkUV(new T.PlaneGeometry(7,3),0,angle,1);
 checkUV(new T.PlaneGeometry(6,3),-pi/2+.15,0,1);
 checkUV(new T.CylinderGeometry(2.969,2.969,1,20,1,false,pi,pi/2),0,0,20);
 console.log('通过 · 斜墙、屋面和圆弧窗台的实际长度与贴图尺度一致')
}
