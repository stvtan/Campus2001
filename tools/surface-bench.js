// Playwright CLI run-code --filename=tools/surface-bench.js on a disposable 3D page.
// Freezes animation until reload.
// Compares a 1 mm pan (11 frames) at selected 5x5 patches and across 9 step centres.
// A depth-test tie is a diagnostic for a candidate, not a count of visible defects.
async page=>page.evaluate(()=>{
 tick=()=>{};summerClock(.86);
 const W=1000,Ht=620,gl=renderer.getContext(),mats=new Set();
 renderer.setDrawingBufferSize(W,Ht,1);
 scene.fog.density=.0045;
 scene.traverse(o=>{
  if(o.isMesh&&o.material.depthTest&&o.material.depthWrite&&!o.material.transparent&&o.material.depthFunc===T.LessEqualDepth)mats.add(o.material)
 });
 const poses=[["gate",[-0.6,1.48,29.4,0,5.4,6.2,72]],["entrance",[0,1.48,16,0,1.04,10.3,65]],["fore",[-10.02,1.48,8,-10.1,1.1,4.8,63]],["sunpatch",[-13.9,1.48,9.3,-9.5,1.25,6.7,72]],["stairs",[-32.51,1.48,27.87,-38.92,2.15,27.87,64]],["outside",[-4.36,2.08,2.14,-24,2.12,2.44,66]],["hall",[-13.06,5.31,2.34,-4.16,4.96,1.39,72]],["yard",[-21,1.48,22,-8,13.6,0,72]],["tower",[-2.775,2.08,1.85,-3.481,2.66,4.58,73]]];
 for(const [i,j,n] of [[5,5,"long"],[5,4,"down"],[1,5,"foyer"],[7,4,"west-field"],
  [2,6,"passage"],[2,9,"east"],[7,11,"lab"],[8,9,"cross"],[2,11,"classdoor"],[3,0,"class"],[8,6,"bridge"],[7,7,"westwell"]]){
  const t=sideViews[i][j][1].slice();t[1]-=.20;t[4]-=.20;poses.push([n,t])
 }
 poses.push(["nine",[12.8,2.90,basketSteps.z,16.4,.78,basketSteps.z,61]]);
 const points={fore:[772,479],sunpatch:[51,350],long:[290,426],down:[798,396]};
 const ties={},motion={},stats=[];
 for(const [name,[x,y,z,a,b,c,f]] of poses){
  const cam=new T.PerspectiveCamera(f,W/Ht,.085,570);
  function draw(shift){
   cam.position.set(x+shift,y,z);cam.lookAt(a+shift,b,c);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   const p=new Uint8Array(W*Ht*4);gl.readPixels(0,0,W,Ht,gl.RGBA,gl.UNSIGNED_BYTE,p);return p
  }
  const first=draw(0);
  stats.push([renderer.info.render.calls,renderer.info.render.triangles]);
  let second;
  try{for(const m of mats)m.depthFunc=T.LessDepth;second=draw(0)}
  finally{for(const m of mats)m.depthFunc=T.LessEqualDepth}
  let changed=0;
  for(let i=0;i<first.length;i+=4)if(Math.max(...[0,1,2].map(j=>Math.abs(first[i+j]-second[i+j])))>24)changed++;
  ties[name]=changed;
  const samples=[];
  if(name in points){
   const [u,v]=points[name],q=[];
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)q.push(4*((Ht-1-v+i)*W+u+j));
   samples.push(q)
  }
  if(name==="nine")for(let j=0;j<basketSteps.count;j++){
   const q=[];
   for(let i=-32;i<=32;i++){
    const v=new T.Vector3(basketSteps.x+(j+.5)*basketSteps.run-.03,fieldRise*(1-j/basketSteps.count),basketSteps.z+i*.025).project(cam);
    const u=Math.floor((1+v.x)*W/2),t=Math.floor((1+v.y)*Ht/2);
    if(u>=0&&u<W&&t>=0&&t<Ht)q.push(4*(u+t*W))
   }
   samples.push(q)
  }
  if(!samples.length)continue;
  const series=Array.from({length:11},(_,i)=>{
   const p=i?draw(i*.0001):first;
   return samples.map(q=>q.map(k=>Math.round(.2126*p[k]+.7152*p[k+1]+.0722*p[k+2])))
  });
  motion[name]=samples.map((q,j)=>{
   const d=q.map((_,i)=>{const s=series.map(v=>v[j][i]);return Math.max(...s)-Math.min(...s)}).sort((a,b)=>a-b);
   return [q.length,d[Math.floor(d.length/2)],d.at(-1)]
  })
 }
 return {depth:gl.getParameter(gl.DEPTH_BITS),samples:gl.getParameter(gl.SAMPLES),ties,motion,
  avg:[0,1].map(i=>Math.round(stats.reduce((sum,v)=>sum+v[i],0)/stats.length)),error:gl.getError()}
})
