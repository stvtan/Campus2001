// Wind headings are measured east of north, strengths are relative (0..1).
// Presets drive the same moving air through lulls, gusts and weather changes.
const campusWind={
 time:0, strength:.58, heading:.38, phase:0,
 field:{value:new T.Vector4(.38,.58,0,0)},fly:{value:.58}
};
function advanceWind(dt,weather){
 const w=campusWind,{mean,gust,heading}=weather.wind;
 w.time+=dt;
 const t=w.time;
 const surge=.66*Math.sin(.75*t+.44)+.34*Math.sin(1.38*t-1.6)+.25*Math.sin(.34*t+1.3);
 const demand=clamp(mean+gust*surge,.035,1);
 // A gust takes hold faster than a lifted fly settles back under gravity.
 w.strength+=(demand-w.strength)*(1-Math.exp(-dt*(demand>w.strength?3.2:1.8)));
 w.fly.value+=(w.strength-w.fly.value)*(1-Math.exp(-dt*2.35));
 const bearing=heading+.15*Math.sin(t*.65)+.07*Math.sin(t*1.52+.5);
 w.heading+=(bearing-w.heading)*(1-Math.exp(-dt*1.85));
 w.phase+=dt*(2.4+5.1*w.strength);
 w.field.value.set(w.heading,w.strength,w.phase,t)
}

// Integrate a unit tangent from the hoist to each point on the actual cloth.
// This keeps the rows at their sewn length even as the fly folds and drops.
// The two waves travel away from the mast. Short creases grow at the free edge.
const flagSurface=`
 uniform vec4 campusAir;
 uniform float flyStrength;
 vec3 clothTangent(float s,float v){
  float force=mix(campusAir.y,flyStrength,s),phase=campusAir.z,t=campusAir.w;
  float swell=9.4*s-phase+1.36*v+.56*sin(3.1*v-1.37*s+.66*t);
  float ripple=17.5*s-1.59*phase-3.4*v+.58*sin(.83*t);
  float hem=29.*s-2.28*phase+6.5*v;
  float gust=force+.048*sin(4.*s-1.81*t);
  float fold=(.37+.69*s)*(.92-.24*force);
  float turn=campusAir.x+fold*(sin(swell)+.53*sin(ripple)+.31*s*sin(hem))
            +.15*sin(7.9*v-3.1*s-.71*t)*s;
  float drop=1.14*pow(max(0.,1.-gust),1.86)*(.61+.55*s)
            +.045+.155*s*sin(swell-1.1)+.12*s*sin(ripple+.9)
            +.14*s*s*sin(hem+1.37)+.135*s*sin(1.7*t-3.7*s+v);
  drop=min(drop,1.19);
  return vec3(sin(turn)*cos(drop),-sin(drop),-cos(turn)*cos(drop));
 }
 vec3 clothPoint(float u,float v){
  vec3 reach=vec3(0.);
  for(int i=0;i<14;i++){
   reach+=clothTangent((float(i)+.5)*(u/14.),v);
  }
  return vec3(0.,-1.78*v,0.)+reach*(2.67/14.*u);
 }
`;

function fitFlag(o){
 const g=o.geometry,m=o.material;
 const pin={value:new T.Vector3().fromBufferAttribute(g.attributes.position,0)};
 // Bounding volume of the full sweep, including a nearly vertical lull.
 g.boundingSphere=new T.Sphere(pin.value.clone().add(new T.Vector3(0,-.89,0)),2.67+.89);
 m.customProgramCacheKey=()=>'campus-cloth';
 m.onBeforeCompile=s=>{
  s.uniforms.campusAir=campusWind.field;
  s.uniforms.flagPin=pin;
  s.uniforms.flyStrength=campusWind.fly;
  s.vertexShader=flagSurface+'uniform vec3 flagPin; varying vec2 fabric;\n'+s.vertexShader
    .replace('#include <beginnormal_vertex>',`
     float u=uv.x,v=1.-uv.y;
     vec3 panel=clothPoint(u,v);
     vec3 down=clothPoint(u,v+.008)-panel;
     vec3 tangentU=clothTangent(u,v);
     vec3 objectNormal=normalize(cross(down,tangentU));
     fabric=vec2(objectNormal.y,dot(tangentU,vec3(cos(campusAir.x),0.,sin(campusAir.x))));
    `)
    .replace('#include <begin_vertex>','vec3 transformed=flagPin+panel;');
  // Diffuse transmission through the backlit fabric keeps folds readable.
  s.fragmentShader='varying vec2 fabric;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float backLight=.5-.5*dot(normal,directionalLights[0].direction);
    float slope=fabric.x*(gl_FrontFacing?1.:-1.);
    float weave=clamp(.89+.33*slope+.17*fabric.y-.16*fabric.y*fabric.y,.52,1.15);
    outgoingLight=(outgoingLight*.77+diffuseColor.rgb*(.12+.24*backLight))*weave;
    #include <opaque_fragment>
  `)
 };
 watchFlag(o)
}

// While moving the scene already draws. At rest test actual visible flag
// samples once after the opaque buildings. No pixel readback or extra pass.
// null = awaiting a test at this camera pose. A foliage redraw must not
// restart animation after a negative result.
const flagView={inFrame:false,probe:false,query:null,visible:null,next:0};
function watchFlag(o){
 const gl=renderer.getContext(),v=flagView;
 let sampling=false;
 o.renderOrder=3;
 o.onBeforeRender=(r,scene,cam)=>{
  if(cam!==camera)return;
  v.inFrame=true;
  if(!v.probe)return;
  v.probe=false;
  v.query=gl.createQuery?.();
  if(v.query){gl.beginQuery(gl.ANY_SAMPLES_PASSED,v.query);sampling=true}
  else{
   // WebGL 1 has no occlusion queries. Check a single sight line at rest.
   const centre=o.geometry.boundingSphere.center.clone();
   centre.x+=Math.sin(campusWind.heading);centre.z-=Math.cos(campusWind.heading);
   centre.y-=.65*(1-campusWind.strength);
   const ray=new T.Raycaster(cam.position,centre.clone().sub(cam.position).normalize(),
                             .1,cam.position.distanceTo(centre)-.25);
   v.visible=!o.parent.children.some(w=>w!==o&&w.visible&&w.isMesh&&w.renderOrder===0&&
    !w.material.transparent&&!w.material.alphaTest&&ray.intersectObject(w,false).length)
  }
 };
 o.onAfterRender=(r,scene,cam)=>{
  if(cam===camera&&sampling){gl.endQuery(gl.ANY_SAMPLES_PASSED);sampling=false}
 }
}
function resetFlagView(){
 const v=flagView;
 if(v.query)renderer.getContext().deleteQuery(v.query);
 v.query=null;v.probe=false;v.visible=null;v.inFrame=false;v.next=0
}
function windStep(dt,ms){
 if(mode==='air'||document.hidden||reduceBreeze.matches)return false;
 const v=flagView;
 if(!dirty&&(!v.inFrame||v.visible===false))return false;
 advanceWind(dt,campusWeather[lit]);
 if(dirty)return false;
 if(v.query){
  const gl=renderer.getContext();
  if(!gl.getQueryParameter(v.query,gl.QUERY_RESULT_AVAILABLE))return false;
  v.visible=!!gl.getQueryParameter(v.query,gl.QUERY_RESULT);
  gl.deleteQuery(v.query);v.query=null
 }else if(v.visible===null)v.probe=true;
 if(!v.probe&&(!v.visible||ms<v.next))return false;
 v.next=ms+(touch?48:31);
 return true
}
