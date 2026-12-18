// Playwright CLI run-code on a fresh local 3D page. Reload to resume animation.
// Project sample points on the wall, clear of joints, silhouettes and paving.
// The camera actually moves. Compare framebuffer values at the same pixels
// for a subpixel pan, and separately change how tied depth samples are resolved.
async page=>page.evaluate(()=>{
 tick=()=>{};summerClock(.86);
 const W=1440,H=900,gl=renderer.getContext(),mats=new Set();
 renderer.setDrawingBufferSize(W,H,1);
 scene.traverseVisible(o=>{
  const m=o.material;
  if(o.isMesh&&m.depthTest&&m.depthWrite&&!m.transparent&&m.depthFunc===T.LessEqualDepth)mats.add(m)
 });
 const views=[
  ['passage',[.14,1.63,-28.72,3.32,1.77,-25.87,53],-25.87,[[2.788,2.902,1.01,3.22],[2.788,2.902,.24,.94]]],
  ['class',[-9.3,1.48,-12.11,-16.5,1.17,-7.8,50],-7.8,[[-21.46,-12.32,.026,.129]]],
  ['west',[-19.4,1.48,-10.8,-24.3,.92,-7.8,57],-7.8,[[-27.79,-21.72,.026,.129]]]
 ];
 const frames=[];
 for(const [name,[x,y,z,a,b,c,fov],plane,areas] of views){
  const cam=new T.PerspectiveCamera(fov,W/H,walkingNear(fov,W/H),570);
  const buf=new Uint8Array(W*H*4),sample=new Set();
  function draw(dx,dz){
   cam.position.set(x+dx,y,z+dz);cam.lookAt(a+dx,b,c+dz);sky.position.copy(cam.position);
   renderer.render(scene,cam);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,buf)
  }
  draw(0,0);
  for(const [l,r,low,high] of areas){
   for(let u=l;u<=r;u+=.003)for(let v=low;v<=high;v+=.003){
    const p=new T.Vector3(u,v,plane).project(cam);
    if(Math.abs(p.x)<.998&&Math.abs(p.y)<.998&&p.z<1)
     sample.add(4*(Math.floor((p.x+1)*W/2)+W*Math.floor((p.y+1)*H/2)))
   }
  }
  const indices=[...sample],first=buf.slice(),low=buf.slice(),high=buf.slice();
  try{for(const m of mats)m.depthFunc=T.LessDepth;draw(0,0)}
  finally{for(const m of mats)m.depthFunc=T.LessEqualDepth}
  const delta=(i,u,v)=>Math.max(v[i]-u[i],v[i+1]-u[i+1],v[i+2]-u[i+2]);
  const ties=indices.filter(i=>Math.max(delta(i,first,buf),delta(i,buf,first))>12).length;
  for(let n=-5;n<=5;n++){
   if(!n)continue;
   draw(n*.0001,n*.00006);
   for(const i of indices)for(let j=i;j<i+3;j++){
    low[j]=Math.min(low[j],buf[j]);high[j]=Math.max(high[j],buf[j])
   }
  }
  const changes=indices.map(i=>delta(i,low,high)).sort((a,b)=>a-b);
  if(!changes.length)throw Error('No visible samples '+name);
  frames.push({name,pixels:changes.length,ties,changed:changes.filter(n=>n>12).length,
   p95:changes[Math.floor(changes.length*.95)],max:changes.at(-1)})
 }
 return {depth:gl.getParameter(gl.DEPTH_BITS),samples:gl.getParameter(gl.SAMPLES),error:gl.getError(),frames}
})
