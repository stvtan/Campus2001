// Run with dist/Campus2001.html open. Optional hashes #tree or #gallery
// switch the gate walk to a fixed 4-second round trip past each detail.
async page=>{
 const root=page.url().replace(/((?:V36|CourtyardStudy)\/)?Campus2001\.html.*$/,'');
 // Repeat in the reverse order with #reverse, #reverse-tree or #reverse-gallery.
 const reverse=page.url().includes('#reverse');
 const route=page.url().match(/#(?:reverse-)?(tree|gallery)$/)?.[1]||'gate';
 const samples={};
 await page.setViewportSize({width:1920,height:1080});
 async function pass(version){
  await page.goto(root+(version===35?'CourtyardStudy/':'')+'Campus2001.html');
  await page.waitForSelector('html[data-ready="3d"]',{timeout:30000});
  await page.waitForTimeout(650);
  return page.evaluate(async ([version,route])=>{
   if(!document.title.includes('V'+version))throw Error(document.title);
   const gl=renderer.getContext(),gpu=gl.getExtension('WEBGL_debug_renderer_info');
   const hardware=gpu?gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
   const raf=()=>new Promise(resolve=>requestAnimationFrame(resolve));
   // Temporarily run the same controller and render loop on a controlled clock.
   // Avoid both adaptive resolution and moving farther on slower frames.
   const saved=tick;
   tick=()=>{};
   await raf();await raf();
   try{
    renderer.setDrawingBufferSize(1920,1080,1);
    const times=[],queries=[],gpuMs=[];
    const timer=gl.getExtension('EXT_disjoint_timer_query_webgl2');
    let calls=0,tris=0;
    const cam=new T.PerspectiveCamera(65,1920/1080,.085,570);
    function sceneFrame(n){
     if(route==='gate'){draw();return}
     const t=Math.sin(n*2*Math.PI/240);
     if(route==='tree'){cam.position.set(-19+2.7*t,1.48,17.5);cam.lookAt(-20,4.2,12)}
     else{cam.position.set(-15.6+1.6*t,5.31,2.5);cam.lookAt(-4,4,12)}
     sky.position.copy(cam.position);renderer.render(scene,cam)
    }
    const loop=async(count,record)=>{
     select(0);keys.KeyW=route==='gate';sceneFrame(0);
     let start=await raf();
     for(let n=0;n<count;n++){
      if(route==='gate')advanceWalk(1/60);
      if(version===36)summerClock(n/60);
      const q=timer&&record&&n%4===0?gl.createQuery():null;
      if(q){queries.push(q);gl.beginQuery(timer.TIME_ELAPSED_EXT,q)}
      sceneFrame(n);
      if(q)gl.endQuery(timer.TIME_ELAPSED_EXT);
      const end=await raf();
      if(world.width!==1920||world.height!==1080||gl.isContextLost())throw Error('canvas');
      if(record){
       times.push(end-start);
       calls+=renderer.info.render.calls;
       tris+=renderer.info.render.triangles
      }
      start=end
     }
     delete keys.KeyW
    };
    await loop(60,false);
    if(timer)gl.getParameter(timer.GPU_DISJOINT_EXT);
    await loop(240,true);
    if(queries.length){
     for(let i=0;i<30&&!gl.getQueryParameter(queries.at(-1),gl.QUERY_RESULT_AVAILABLE);i++)await raf();
     if(!gl.getParameter(timer.GPU_DISJOINT_EXT)&&queries.every(q=>gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))){
      for(const q of queries)gpuMs.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6)
     }
     for(const q of queries)gl.deleteQuery(q)
    }
    if(route==='gate'&&(pos.z>15||pos.z<13))throw Error('walk '+pos.toArray());
    return {times,calls,tris,gpuMs,hardware,end:route==='gate'?pos.toArray():route}
   }finally{
    delete keys.KeyW;tick=saved;select(0);resizeModel();prevTime=0;requestAnimationFrame(tick)
   }
  },[version,route])
 }
 for(const ver of (reverse?[36,35,35,36]:[35,36,36,35])){
  const data=await pass(ver);
  (samples[ver]??=[]).push(data)
 }
 const summary={};
 for(const [version,runs] of Object.entries(samples)){
  const all=runs.flatMap(i=>i.times).sort((a,b)=>a-b);
  const mean=arr=>arr.reduce((a,b)=>a+b,0)/arr.length;
  const sum=k=>runs.reduce((a,b)=>a+b[k],0);
  const timings=runs.flatMap(i=>i.gpuMs).sort((a,b)=>a-b);
  summary[version]={gpuSamples:timings.length,gpuRuns:runs.map(r=>mean(r.gpuMs)),gpuMean:mean(timings),gpuP95:timings[Math.ceil(timings.length*.95)-1],frames:all.length,ms:mean(all),p95:all[Math.ceil(all.length*.95)-1],
   slow25:all.filter(t=>t>25).length,worst:all.at(-1),runs:runs.map(r=>mean(r.times)),
   draws:sum('calls')/all.length,triangles:sum('tris')/all.length,end:runs[0].end,gpu:runs[0].hardware}
 }
 await page.goto(root+'Campus2001.html');
 return summary
}
