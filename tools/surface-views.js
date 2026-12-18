// Playwright CLI run-code on a fresh, fully loaded offline page. Reload after use.
// Compare identical frames with LEQUAL and LESS. Static geometry that ties in the
// depth buffer can change colour. This includes distant subpixel edges as well
// as coplanar faces. Also measure a tiny camera translation along the entrance run.
async page=>page.evaluate(()=>{
 tick=()=>{};summerClock(.86);
 const w=900,h=540,gl=renderer.getContext(),mats=new Set(),poses=[];
 renderer.setDrawingBufferSize(w,h,1);
 scene.traverse(o=>{
  if(o.isMesh&&o.material.depthTest&&o.material.depthWrite&&!o.material.transparent&&o.material.depthFunc===T.LessEqualDepth)mats.add(o.material)
 });
 for(const [i,views] of Object.entries(sideViews)){
  if(+i===6)continue;
  for(const [j,[name,v]] of views.entries()){
   if(!Array.isArray(v)||v.length<7||!v.every(Number.isFinite))continue;
   const a=v.slice();a[1]-=.2;a[4]-=.2;
   poses.push([i+'-'+j+name,a])
  }
 }
 for(let i=0;i<32;i++){
  const z=14-i*.9,y=1.48+entryHeight(-.5,z);
  for(const sign of [-1,1])poses.push(['run'+sign+'/'+i,[-.5,y,z,-.5,y-.82,z+sign*5,72],true])
 }
 const results=[],buf=()=>new Uint8Array(w*h*4),one=buf(),two=buf();
 function change(){
  let count=0,largest=0,loc=0;
  const blocks=new Uint16Array(45*27);
  for(let i=0;i<one.length;i+=4){
   if(Math.max(Math.abs(one[i]-two[i]),Math.abs(one[i+1]-two[i+1]),Math.abs(one[i+2]-two[i+2]))<=24)continue;
   count++;const pixel=i/4,b=(pixel%w/20|0)+45*(pixel/w/20|0);
   if(++blocks[b]>largest){largest=blocks[b];loc=b}
  }
  return [count,largest,loc%45*20+10,h-10-(loc/45|0)*20]
 }
 for(const [name,[x,y,z,a,b,c,f],run] of poses){
  const cam=new T.PerspectiveCamera(f,w/h,typeof walkingNear==="function"?walkingNear(f,w/h):.085,570);
  function draw(shift,p){
   cam.position.set(x+shift,y,z);cam.lookAt(a+shift,b,c);
   sky.position.copy(cam.position);renderer.render(scene,cam);
   gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,p)
  }
  draw(0,one);
  try{for(const m of mats)m.depthFunc=T.LessDepth;draw(0,two)}
  finally{for(const m of mats)m.depthFunc=T.LessEqualDepth}
  const r=[name,...change()];
  if(run){draw(.0003,two);r.push(...change())}
  results.push(r)
 }
 return {depth:gl.getParameter(gl.DEPTH_BITS),samples:gl.getParameter(gl.SAMPLES),error:gl.getError(),results}
})
