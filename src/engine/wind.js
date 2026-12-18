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

// One sheet in local metres. Verlet integration with structural, diagonal and
// softer two-edge bending constraints. The entire rope edge has zero inverse mass.
function makeFlagCloth(g){
 const nx=16,ny=8,stride=nx+1,dx=2.67/nx,dy=1.78/ny,h=1/90;
 const p=new Float64Array(3*stride*(ny+1)),last=new Float64Array(p.length),links=[];
 const position=g.attributes.position,pin=position.array.slice(0,3);
 const at=(i,j)=>3*(i+stride*j);
 function join(i,j,a,b,k){
  const mass=i?1:0,other=a?1:0;
  if(mass+other)links.push(at(i,j),at(a,b),Math.hypot((a-i)*dx,(b-j)*dy),k*mass/(mass+other),k*other/(mass+other))
 }
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const a=at(i,j),s=i*dx;
  p[a]=s*.36;p[a+1]=-j*dy-.064*s*s;p[a+2]=-s*.92;
  if(i>1)join(i,j,i-2,j,.056);
  if(j>1)join(i,j,i,j-2,.108);
  if(i&&j){join(i,j,i-1,j-1,.52);join(i-1,j,i,j-1,.52)}
  if(i)join(i,j,i-1,j,1);
  if(j)join(i,j,i,j-1,1)
 }
 const constraints=new Float64Array(links);
 last.set(p);
 function step(w){
  const az=w.heading,ex=Math.sin(az),ez=-Math.cos(az);
  const t=w.time,phase=w.phase,eddy=.86*Math.cos(.7*t);
  for(let i=1;i<=nx;i++){
   const u=i/nx,wind=w.strength+(w.fly.value-w.strength)*u;
   // Push along the wind and vary the cross pressure as eddies travel.
   // Wind supplies forces, never prescribed vertex positions.
   const pull=2.1+wind*(12+11*wind),lag=1.45*phase-11.8*u;
   const swirl=Math.sin(.63*t-2.8*u)+.42*Math.sin(t*2.8-4.5*u),lift=Math.sin(.78*lag+.9*swirl);
   for(let j=0;j<=ny;j++){
    const a=at(i,j),v=j/ny-.5;
    const wake=Math.sin(lag+1.36*v+swirl)+.57*Math.sin(1.74*lag-4.3*v+eddy);
    const flutter=Math.sin(2.72*lag+7.2*v-1.4*swirl);
    const side=(2.8+20.7*wind)*(.8+.49*u)*(wake+.35*u*flutter)+1.9*swirl;
    const rise=-9.81+wind*(7.3+4.9*lift+4.3*u*flutter);
    const vx=p[a]-last[a],vy=p[a+1]-last[a+1],vz=p[a+2]-last[a+2];
    last[a]=p[a];last[a+1]=p[a+1];last[a+2]=p[a+2];
    p[a]+=vx*.959+(ex*pull-ez*side)*h*h;
    p[a+1]+=vy*.959+rise*h*h;
    p[a+2]+=vz*.959+(ez*pull+ex*side)*h*h
   }
  }
  for(let pass=0;pass<9;pass++){
   const L=constraints;
   for(let m=0;m<L.length;m+=5){
    const n=pass%2?L.length-m-5:m;
    const a=L[n],b=L[n+1],x=p[a]-p[b],y=p[a+1]-p[b+1],z=p[a+2]-p[b+2];
    const f=1-L[n+2]/Math.sqrt(x*x+y*y+z*z+1e-15);
    const s=f*L[n+3],r=f*L[n+4];
    p[a]-=x*s;p[a+1]-=y*s;p[a+2]-=z*s;
    p[b]+=x*r;p[b+1]+=y*r;p[b+2]+=z*r
   }
  }
 }
 // Separable Catmull-Rom, three display intervals per simulated edge.
 const width=3*nx+1,mid=new Float32Array(3*width*(ny+1));
 function fill(src,a,dst,b,count,inc,out){
  for(let j=0;j<count;j++,a+=inc,b+=3*out){
   const u=src[a],v=src[a+inc],lo=j?src[a-inc]:2*u-v,hi=j+2<=count?src[a+inc*2]:2*v-u;
   dst[b]=u;
   dst[b+out]=(-2*lo+21*u+9*v-hi)/27;
   dst[b+2*out]=(-lo+9*u+21*v-2*hi)/27
  }
  dst[b]=src[a]
 }
 function write(){
  const dst=position.array;
  for(let j=0;j<=ny;j++)for(let k=0;k<3;k++)fill(p,at(0,j)+k,mid,j*3*width+k,nx,3,3);
  for(let k=0;k<3*width;k++)fill(mid,k,dst,k,ny,3*width,3*width);
  for(let a=0;a<dst.length;a++)dst[a]+=pin[a%3];
  position.needsUpdate=true;g.computeVertexNormals()
 }
 position.setUsage(T.DynamicDrawUsage);g.attributes.normal.setUsage(T.DynamicDrawUsage);
 let carry=0;
 return (dt,w)=>{
  carry+=dt;
  if(carry<h-1e-9)return;
  while(carry>=h-1e-9){step(w);carry-=h}
  write()
 }
}
let animateCloth;
function fitFlag(o){
 const g=o.geometry;
 const centre=new T.Vector3().fromBufferAttribute(g.attributes.position,0);
 centre.y-=.89;g.boundingSphere=new T.Sphere(centre,3.61);
 animateCloth=makeFlagCloth(g);
 animateCloth(.34,campusWind);
 watchFlag(o)
}

// Soft backlighting and broad cool shadows pass through the same illustration
// grade and atmospheric perspective as the rest of the school.
const flagLight=`
 float facing=dot(normal,directionalLights[0].direction);
 vec3 clothNormal=gl_FrontFacing?n4:-n4;
 float facingSky=clothNormal.y;
 float ridge=dot(clothNormal,vec3(.38,0.,-.925));
 float lightEdge=smoothstep(-.4,.72,facing+.26*facingSky);
 float through=smoothstep(.08,.86,-facing)*(lightPeriod==2.?.10:.26);
 vec3 pigment=diffuseColor.rgb;
 vec3 textile=outgoingLight*.57+pigment*(.20+through)*vec3(1.,.78,.61);
 // Broad folds and scattered skylight affect the print and ground together.
 float fold=smoothstep(-.08,.56,ridge+.86*facingSky);
 float grazing=1.-abs(dot(normal,normalize(vViewPosition)));
 float farCloth=smoothstep(10.,57.,length(vViewPosition));
 vec3 bounce=lightPeriod==1.?vec3(1.,.64,.45):vec3(.62,.80,1.);
 vec3 painted=textile*mix(vec3(.68,.70,.94),vec3(1.05,1.01,.95),lightEdge);
 painted*=.72+.42*fold+.17*facingSky;
 painted+=bounce*(.026+.041*grazing*grazing+.014*fold);
 vec3 fibre=mix(textile+.021*bounce,painted,illustration);
 outgoingLight=mix(fibre,bounce*.42,.18*farCloth);
`;

// Soften the pigment at the projected texel footprint, including at glancing
// angles. This keeps the cloth opaque and requires just one material sample.
const flagPrint=`
 diffuseColor*=texture2D(map,vMapUv,.56+.61*smoothstep(13.,53.,length(vViewPosition)));
`;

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
 if(!dirty&&(!v.inFrame||v.visible===false)&&(!illustrated.value||breezeLeft<=0))return false;
 advanceWind(dt,campusWeather[lit]);
 if(v.inFrame&&(v.visible!==false||dirty)&&animateCloth)animateCloth(dt,campusWind);
 if(dirty||!v.inFrame||v.visible===false)return false;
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
