async function inspectSite(page,{url,version,full=false,mobile=false,stills=false}){
 const errors=[],bad=[],report={};
 function must(ok,why){if(!ok)throw Error(why)}
 const b=page.context().browser();
 const c=await b.newContext(mobile?{viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720},deviceScaleFactor:1});
 try{
  const p=await c.newPage();
  p.on('pageerror',e=>errors.push(e.message.slice(0,120)));
  p.on('console',m=>{if(m.type()==='error'&&!stills)errors.push(m.text().slice(0,120))});
  p.on('response',r=>{if(r.status()>=400||(/\.(js|bin)$/.test(r.url())&&r.headers()['content-type']?.includes('text/html')))bad.push(r.status())});
  p.on('requestfailed',r=>bad.push(r.failure()?.errorText));
  await p.addInitScript(disable=>{
   if(disable){
    const original=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(kind,...a){return /webgl/.test(kind)?null:original.call(this,kind,...a)}
   }
   document.addEventListener('click',e=>{
    if(e.target.closest('#startVisit'))window.visitStart=performance.now()
   },{capture:true});
   new MutationObserver(()=>{
    if(document.documentElement?.dataset.ready&&!window.verifiedReady)window.verifiedReady=performance.now()
   }).observe(document,{subtree:true,attributes:true,attributeFilter:['data-ready']})
  },stills);
  const goto=async()=>{
   await p.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
   // The provider may show a visitor warning before the first navigation.
   if(url.startsWith('https:')&&!await p.locator('meta[name="nostovia"]').count()){
    const next=p.getByText(/^(继续访问|继续前往|确认访问|继续浏览|我已知晓，继续访问)$/);
    if(await next.count()===1)await next.click({timeout:4000})
   }
   await p.waitForSelector('#startVisit,html[data-ready]',{state:'attached',timeout:45000});
   const start=p.locator('#startVisit');
   if(await start.count()){
    must(await p.evaluate(()=>!window.campusMedia&&!document.documentElement.dataset.ready&&
      !performance.getEntriesByType('resource').some(r=>/\.(bin|js)$/.test(r.name))&&
      document.getElementById('loading').textContent.includes('2002届StevenTan')),'开始页或延迟加载异常');
    await p.locator('#showGuide').click();
    await p.locator('#visitGuide[open] button').click();
    if(mobile)await start.tap();else await start.click()
   }
   await p.waitForSelector('html[data-ready]',{state:'attached',timeout:45000});
   return p.evaluate(()=>{
    const net=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].filter(r=>r.name.startsWith('http'));
    return {version:document.querySelector('meta[name=nostovia]')?.content,ready:document.documentElement.dataset.ready,
     ms:Math.round(window.verifiedReady),
     startToReadyMs:window.visitStart?Math.round(window.verifiedReady-window.visitStart):null,
     transfer:net.reduce((v,r)=>v+r.transferSize,0),
     requests:net.map(r=>[new URL(r.name).pathname,r.transferSize,r.responseStatus]),
     sameOrigin:net.every(r=>new URL(r.name).origin===location.origin),sw:!!navigator.serviceWorker?.controller}
   })
  };
  report.cold=await goto();report.browser=b.version();
  must(report.cold.version===version&&report.cold.ready===(stills?'still':'3d'),'首屏检查失败 '+JSON.stringify({report,errors,bad}));
  if(stills){
   report.preview=await p.evaluate(async()=>{await document.getElementById('still').decode();return [document.getElementById('still').naturalWidth,document.getElementById('helpText').innerText]});
   must(report.preview[0]>0&&report.preview[1].includes('WebGL'),'降级提示缺失');return report
  }
  must(report.cold.sameOrigin&&!report.cold.sw,'出现第三方请求或 Service Worker');
  if(mobile){
   for(const [width,height] of [[390,844],[844,390]]){
    await p.setViewportSize({width,height});
    await p.waitForFunction(w=>Math.abs(innerWidth-w)<2,width,{timeout:4000});
    const touch=await p.evaluate(()=>{
     select(0);const z=pos.z,a=yaw;
     const box=stick.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
     const send=(el,type,id,X,Y)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:id,clientX:X,clientY:Y,buttons:1}));
     send(stick,'pointerdown',4,x,y);send(world,'pointermove',4,x,y-40);
     send(world,'pointerdown',5,innerWidth*.8,innerHeight*.5);send(world,'pointermove',5,innerWidth*.7,innerHeight*.5);
     for(let i=0;i<24;i++)advanceWalk(1/60);
     send(world,'pointerup',4,x,y);send(world,'pointerup',5,innerWidth*.7,innerHeight*.5);
     const fits=['dock','jump','stick','duck','how'].every(k=>{let r=document.getElementById(k).getBoundingClientRect();return r.width>0&&r.left>=-1&&r.top>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1});
     return [innerWidth,innerHeight,devicePixelRatio,z-pos.z,Math.abs(yaw-a),fits,renderer.getContext().getError()]
    });
    must(touch[3]>.2&&touch[4]>.02&&touch[5]&&!touch[6],'触控或布局异常 '+touch);
    report[width]=touch;
   }
   must(!bad.length&&!errors.length,'手机视图异常 '+JSON.stringify([bad,errors]));return report
  }
  await p.keyboard.down('w');
  await p.waitForFunction(()=>pos.z<29,null,{timeout:4500});
  await p.keyboard.up('w');
  for(const key of ['g','r','Enter'])await p.keyboard.press(key);
  report.safe=await p.evaluate(()=>typeof practice==='undefined'&&typeof jimao==='undefined'&&!document.querySelector('#equip,#focusDot,#practiceHud,#ammo')&&free(pos.x,pos.z));
  must(report.safe,'快捷键或起点不符');
  if(full){
   report.warm=await goto();
   must(report.warm.ready==='3d'&&report.warm.version===version,'重复进入失败');
   report.run=await p.evaluate(async()=>{
    select(0);const t=[];let start;
    keys.KeyW=keys.ShiftLeft=true;
    for(let i=0;i<48;i++){const ms=await new Promise(requestAnimationFrame);if(i>7)t.push(ms-start);start=ms}
    clearMove();tick=()=>{};
    const gl=renderer.getContext(),info=gl.getExtension('WEBGL_debug_renderer_info');
    const metrics={fps:1000*t.length/t.reduce((a,b)=>a+b),p95:t.sort((a,b)=>a-b)[37],size:[innerWidth,innerHeight,devicePixelRatio],gpu:info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL):'unknown',
     calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory};
    select(0);let steps=0,peak=0,maxFloor=0;
    const follow=route=>{for(const [x,z] of route){
     const d=x-pos.x,e=z-pos.z,n=Math.ceil(Math.hypot(d,e)/.06);
     yaw=Math.atan2(d,-e);
     for(let i=0;i<n;i++){const y=pos.y;move(d/n,e/n);peak=Math.max(peak,Math.abs(pos.y-y));steps++;maxFloor=Math.max(maxFloor,seamFloor())}
     if(Math.hypot(pos.x-x,pos.z-z)>.001)throw Error('受阻 '+[x,z,...pos.toArray()]);
     resetStride();draw()
    }};
    const route=[[0,14],[0,2.18],[-3.27,2.18],[-3.27,6.86],[-4.52,6.86],[-4.52,2.86],[6.22,2.86],[6.22,3.56],[17.8,3.56],[17.8,8.6],[28.55,8.6]];
    follow(route);
    if(seamFloor()!==1||free(14,4.87))throw Error('楼层或连廊碰撞失败');
    follow([...route].reverse());
    follow([[0,2.31],[-13.31,2.31],[-13.31,.41],[-20.55,.41],[-20.55,2.31],[0,2.31],[0,14]]);
    if(seamFloor()!==0||peak>.21)throw Error('返回高度异常');
    return {steps,peak,maxFloor,metrics,gl:gl.getError()}
   });
   must(!report.run.gl,'WebGL 报错');
   if(url.startsWith('http://127.0.0.1')){
    for(const path of ['private/','AGENTS.md','.env','missing.js','Campus2001.html','assets/00.jpg','.git/config']){
     const r=await c.request.get(url+path);must(r.status()===404,'站点范围错误 '+path)
    }
   }
  }
  must(!errors.length&&!bad.length,'浏览器错误 '+JSON.stringify([errors,bad]));return report
 }finally{await c.close()}
}
module.exports=inspectSite;
