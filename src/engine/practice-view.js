
// The campus renderer bakes vertices into world coordinates during batch().
// Cull small contiguous ranges in each static batch before testing triangles.
// Skipping the sky and actor batches here also keeps them out of the hit index.
function practiceSurfaces(){
 const batches=[],a=new T.Vector3(),b=a.clone(),c=a.clone(),p=a.clone(),ray=new T.Ray();
 scene.traverse(o=>{
  if(!o.isMesh||o===sky||o.userData.kid||o.material.opacity<.15)return;
  const g=o.geometry,pos=g.attributes.position,idx=g.index?.array;
  if(!idx)return;
  const blocks=[];
  if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i<idx.length;){
   const start=i,end=Math.min(i+3*48,idx.length),bounds=new T.Box3();
   for(;i<end;i++)bounds.expandByPoint(a.fromBufferAttribute(pos,idx[i]));
   blocks.push({start,end,bounds})
  }
  batches.push({o,pos,idx,blocks})
 });
 return (origin,dir,range=300)=>{
  ray.set(origin,dir);
  let nearest=range,hit=null;
  for(const {o,pos,idx,blocks} of batches){
   if(!o.visible||!ray.intersectsBox(o.geometry.boundingBox))continue;
   for(const {start,end,bounds} of blocks){
    if(!ray.intersectsBox(bounds))continue;
    for(let j=start;j<end;j+=3){
     a.fromBufferAttribute(pos,idx[j]);b.fromBufferAttribute(pos,idx[j+1]);c.fromBufferAttribute(pos,idx[j+2]);
     if(!ray.intersectTriangle(a,b,c,false,p))continue;
     const d=p.distanceTo(ray.origin);
     if(d<.005||d>=nearest)continue;
     nearest=d;
     const normal=T.Triangle.getNormal(a,b,c,new T.Vector3());
     if(dir.dot(normal)>0)normal.negate();
     hit={point:p.clone(),normal,distance:d,surface:o.material.metalness>.45?'metal':'concrete'}
    }
   }
  }
  return hit
 }
}

// Adapt the supplied V1 factories to the campus renderer. Weapon and FX keep
// their original layers, depth ordering, animations and event protocol.
async function practiceView(){
 const stage=new T.Scene(),fxScene=game.scene=new T.Scene();
 const lens=game.viewCamera=new T.PerspectiveCamera(jimao.settings.viewFov,1,.01,10);
 lens.layers.set(jimao.layer);
 const light=new T.DirectionalLight(0xffedd6,3.4),rim=new T.DirectionalLight(0xbcdcff,2.8);
 const ambient=new T.HemisphereLight(0xeaf4ff,0xffe6c9,2.35);
 for(const l of [light,rim,ambient])l.layers.enable(jimao.layer);
 light.position.set(-3,6,2);rim.position.set(3,2,-4);
 stage.add(game.camera,light,rim,ambient);
 fxScene.add(ambient.clone(),light.clone());
 const materials=new Map();
 game.mats={get(name,options={}){
  const key=name+(options.vertexColors?'_paint':'');
  if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({
   color:name==='brass'?0xc29945:0x111417,vertexColors:!!options.vertexColors,
   roughness:name==='brass'?.32:.85,metalness:name==='brass'?.45:0
  }));
  return materials.get(key)
 }};
 const raycast=game.physics.raycast=practiceSurfaces();
 game.combat={playerShot(origin,dir,{range}){
  const hit=raycast(origin,dir,range);
  if(hit)game.events.emit('impact',{...hit,dir});
  return hit
 }};
 const fx=game.fx=await jimao.effects(game);
 const gun=await jimao.weapon(game);
 gun.setWetness(0);
 // Keep the world camera and the sight at the same point. The imported optics
 // compute the dot from camera position and lens normals directly in the shader.
 function render(){
  lens.aspect=camera.aspect;
  lens.fov=2*Math.atan(Math.tan(jimao.settings.viewFov*pi/360)/Math.min(1,camera.aspect/.93))*180/pi;
  lens.updateProjectionMatrix();
  lens.position.copy(camera.position);lens.quaternion.copy(camera.quaternion);
  game.camera.position.copy(lens.position);game.camera.quaternion.copy(lens.quaternion);
  light.color.setHex(lit===1?0xffbf89:lit===2?0xe9edff:0xffedd6);
  const auto=renderer.autoClear;
  renderer.autoClear=false;
  try{
   renderer.render(fxScene,camera);
   renderer.clearDepth();renderer.render(stage,lens)
  }finally{renderer.autoClear=auto}
 }
 return {gun,fx,render}
}
