async function compare(page,offline,url){
 const bc=await page.context().browser().newContext({viewport:{width:1280,height:720}});
 try{
 const tab=await bc.newPage();
 await tab.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='tick'?0:raf(fn)
 });
 const results=[];
 for(const src of [offline,url]){
  await tab.goto(src);
  if(await tab.locator('#startVisit').count())await tab.locator('#startVisit').click();
  await tab.waitForSelector('html[data-ready="3d"]',{state:'attached'});
  results.push(await tab.evaluate(async () => {
  tick=()=>{};summerClock(.86);
  renderer.setDrawingBufferSize(960,540,1);
  const gl=renderer.getContext(), out={};
  for(const [name,x,y,z,a,b,c,f] of [['yard',-9.93,1.48,14.35,-9.54,4.08,1.16,63],['hall',-.5,2.08,-2.2,-.5,1.26,2.8,72],['stair',-26.93,2.08,-4.98,-23.5,2.74,-5.14,65],['relief',4.38,1.5,30.11,8.08,2.74,23.3,46],['room',-18.5,5.31,-3.31,-12.22,5.02,-3.31,64]]){
    const cam=new T.PerspectiveCamera(f,16/9,walkingNear(f,16/9),570);
    cam.position.set(x,y,z);cam.lookAt(a,b,c);sky.position.copy(cam.position);
    renderer.render(scene,cam);
    const bytes=new Uint8Array(960*540*4);
    gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
    out[name]={sha,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,gl:gl.getError()}
  }
  return out
}))
 }
 const matches=Object.keys(results[0]).filter(k=>results[0][k].sha===results[1][k].sha);
 return {matches,batches:Object.values(results[1]).map(m=>[m.calls,m.triangles,m.gl])}
 }finally{await bc.close()}
}
module.exports=compare;
