let sky,sun,hemi,fill;
function mood(){
 const sunDir=[[82,96,133],[-120,68,74],[53,135,77]][lit];
 sun.position.set(sunDir[0],sunDir[1],sunDir[2]-53);
 sun.intensity=[3.8,4.46,.58][lit];
 sun.color.setHex([0xffebcf,0xffbf89,0xf5f6ff][lit]);
 fill.intensity=[.19,.17,.15][lit];hemi.color.setHex([0xd2e5ff,0xe3e6ff,0xd9eaff][lit]);
 hemi.groundColor.setHex([0xf1d9bd,0xecc5a6,0xe5ded2][lit]);hemi.intensity=[1.73,1.35,2.23][lit];
 sky.material.map=[finishTex.sun,finishTex.eve,finishTex.mist][lit];sky.rotation.y=[-1.39,2.96,.75][lit];sky.material.color.setHex([0xffffff,0xffdaba,0xffffff][lit]);
 sky.material.color.multiplyScalar(lit===1?1.09:lit===2?1.54:1.18);sky.material.needsUpdate=true;scene.fog.color.setHex([0xdce4e3,0xe4c8b5,0xc8d1d4][lit]);
 if(summerGrass)summerGrass.visible=!!illustrated.value;
 for(const m of foliage)if(m)m.map=illustrated.value?m.userData.summer:m.userData.plain;
 if(illustrated.value){paintAtmosphere();setFlecks(lit)}
 horizonLight.value.setHex([0xcbe9f8,0xffdbc3,0xc6d8e2][lit]);
 shadeParams.value=lit;renderer.shadowMap.needsUpdate=true;dirty=true;
}
function lightScene(){
 scene.fog=new T.FogExp2(0xdce4e3,.0044);
 surfaceFinish();edgeGrass();
 sky=mesh(scene,new T.SphereGeometry(428,96,52),new T.MeshBasicMaterial({map:finishTex.sun,side:T.BackSide,fog:false,depthWrite:false}));
 softenHorizon(sky.material);
 sky.renderOrder=-4;sky.castShadow=sky.receiveShadow=false;
 hemi=new T.HemisphereLight(0xe0efff,0xf4ece0,1.56);scene.add(hemi);
 sun=new T.DirectionalLight(0xfff0da,3.77);scene.add(sun);sun.target.position.set(0,0,-53);scene.add(sun.target);sun.castShadow=true;
 let sc=sun.shadow.camera;Object.assign(sc,{left:-107,right:107,top:104,bottom:-104,near:1,far:328});sc.updateProjectionMatrix();
 let res=Math.min(touch?2560:4096,renderer.capabilities.maxTextureSize);sun.shadow.mapSize.set(res,res);sun.shadow.bias=-.000075;sun.shadow.normalBias=.024;
 fill=new T.DirectionalLight(0xd7efff,.19);fill.position.set(0,25,-64);scene.add(fill);mood()
}
async function renderModel(){
renderer=new T.WebGLRenderer({canvas:$('world'),antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
let pendingMaps=offlineBake?null:prepareMaps();const image=$('relief');
// The inscription is composited once, before the mural enters the batch.
if(!image.complete)await image.decode();
const art=new T.Texture(image);art.colorSpace=T.SRGBColorSpace;art.needsUpdate=true;art.anisotropy=8;
land();school();if(typeof buildRoom==='function')buildRoom();buildGate(art);buildGrounds();if(typeof buildGym==='function')buildGym();buildNeighborhood();flora();raiseField();let start=scene.children.length;people();for(let o of scene.children.slice(start))o.traverse(t=>t.userData.kid=true);
batch();if(!offlineBake){await pendingMaps;lightScene()}
}
// Measure consecutive rendered frames only. Keep full resolution at rest,
// on small canvases and for the separate high-resolution photo export.
const renderBudget={last:0,count:0,total:0,scale:1,fullRatio:1,applied:1};
function resizeModel(){
 const b=renderBudget;
 b.last=b.count=b.total=0;
 const overview=mode==='air',limit=overview?720000:3000000;
 b.fullRatio=Math.min(devicePixelRatio,overview?1:touch?1.64:2,Math.sqrt(limit/(innerWidth*innerHeight)));
 b.applied=b.scale=1;
 renderer.setDrawingBufferSize(innerWidth,innerHeight,b.fullRatio);
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
function adaptDrawing(ms){
 const b=renderBudget;
 if($('expose').disabled)return;
 if(innerWidth*innerHeight*b.fullRatio*b.fullRatio<900000)return;
 const gap=ms-b.last;
 if(dirty){
  if(b.last&&gap>0&&gap<100){
   b.total+=gap;
   if(++b.count===36){
    const mean=b.total/b.count;
    if(mean>23)b.scale=Math.max(.76,b.scale-.12);
    else if(mean<18)b.scale=Math.min(1,b.scale+.06);
    b.count=b.total=0
   }
  }else b.count=b.total=0;
  b.last=ms
 }else if(gap<240||b.applied===1)return;
 const wanted=dirty?b.scale:1;
 if(Math.abs(wanted-b.applied)<.01)return;
 b.applied=wanted;
 renderer.setDrawingBufferSize(innerWidth,innerHeight,b.fullRatio*wanted);
 dirty=true
}
