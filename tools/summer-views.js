// With dist/Campus2001.html open, use playwright-cli run-code --filename=...
// Copies only canvas output. Never use the historical photo folders as inputs.
async page=>{
 const root=page.url().replace(/((?:V36|CourtyardStudy)\/)?Campus2001\.html.*$/,'');
 const shots=[["gate",[-0.6,1.48,29.4,0,5.4,6.2,72]],
              ["yard",[-21,1.48,22,-8,13.6,0,72]],
              ["gallery",[-15.6,5.31,2.5,-4,4,12,72]],
              ["sunpatch",[-13.9,1.48,9.3,-9.5,1.25,6.7,72]],
              ["bed",[-16.55,1.48,18.5,-20,1.3,10.3,66]],
              ["courtyard",[-16.1,1.48,8,-23.4,.55,7.6,68]],
              ["walkway",[-16.7,5.31,2.45,-11.2,5.1,.37,69]],
              ["tree",[-19,1.48,17.5,-20,4.2,12,62]],
              ["trellis",[7.29,1.48,15.75,13.4,2.92,8.4,69]]];
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 const render=async(view,period,output)=>{
  const download=page.waitForEvent('download');
  const proof=await page.evaluate(([view,period])=>{
   const [x,y,z,a,b,c,fov]=view;
   if(lit!==period){lit=period;lightCaption();mood()}
   if(typeof summerClock==='function')summerClock(.86);
   const cam=new T.PerspectiveCamera(fov,1.6,.085,570);
   cam.position.set(x,y,z);cam.lookAt(a,b,c);sky.position.copy(cam.position);
   scene.fog.density=[.0045,.0054,.0079][lit];
   renderer.setDrawingBufferSize(1600,1000,1);
   renderer.render(scene,cam);
   const link=document.createElement('a');
   link.href=world.toDataURL('image/jpeg',.96);
   link.download='campus.jpg';link.click();
   if(renderer.info.programs.some(p=>p.diagnostics?.runnable===false))throw Error('shader');
   const {calls,triangles}=renderer.info.render;
   return [calls,triangles]
  },[view,period]);
  await (await download).saveAs('output/playwright/'+output+'.jpg');
  return proof.join('/')
 };
 const baseline={};
 for(const version of [35,36]){
  await page.setViewportSize({width:1600,height:1000});
  await page.goto(root+(version===35?'CourtyardStudy/':'')+'Campus2001.html');
  await page.waitForSelector('html[data-ready="3d"]',{timeout:30000});
  if(!(await page.title()).includes('V'+version))throw Error('version');
  await page.waitForTimeout(600);
  for(const [id,view] of shots){
   const stat=await render(view,0,id+version);
   if(version===35)baseline[id]=stat;
   else{
    const old=baseline[id].split('/').map(Number),now=stat.split('/').map(Number);
    if(now[0]>old[0]+2||now[1]>old[1]+7000)throw Error('Budget: '+id);
    baseline[id]+=' to '+stat
   }
  }
  if(version===36){
   // Use a new document for weather and style comparisons (9+3 exports).
   await page.reload();
   await page.waitForSelector('html[data-ready="3d"]',{timeout:30000});
   await render(shots[1][1],1,'sunset');
   await render(shots[1][1],2,'cloudy');
   await page.locator('#light').click();
   await page.keyboard.press('v');
   if(await page.locator('#artStyle').getAttribute('aria-pressed')!=='false')throw Error('V');
   await render(shots[1][1],0,'original');
   await page.locator('#artStyle').click();
   for(const [k,name] of [[6,'仰望'],[7,'树梢'],[8,'树影']]){
    await page.getByRole('button',{name,exact:true}).click();
    await page.waitForTimeout(360);
    const state=await page.evaluate(()=>[subIndex,illustrated.value,lit,free(pos.x,pos.z)]);
    if(state.join()!==k+',1,0,true')throw Error(state.join());
   }
  }
 }
 if(errors.length)throw Error(errors.join('\n'));
 await page.reload();
 return baseline
}
