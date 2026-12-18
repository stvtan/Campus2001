// A shared switch keeps the same geometry, light atlas, controls and camera.
// The sunny hemisphere was painted offline by tools/sky.cpp. The other two
// skies retain their original projection and use separate light palettes.
const illustrated={value:1};
const campusWeather=[
 {key:0xfff0ce, power:4.5, dome:0xb7deff, ground:0xd6d8fa, ambient:1.9,
  fog:0xa6dfff, sky:0xffffff, gain:1.0},
 {key:0xffad6c, power:4.8, dome:0xc8d4ff, ground:0xffc1ad, ambient:1.6,
  fog:0xffd2bc, sky:0xffdfd3, gain:1.25},
 {key:0xe6f8ff, power:.73, dome:0xd9efff, ground:0xd2dbe5, ambient:2.55,
  fog:0xc9e4ed, sky:0xd2ecff, gain:1.84}
];
function paintAtmosphere(){
 const w=campusWeather[lit];
 sun.color.setHex(w.key);sun.intensity=w.power;
 hemi.color.setHex(w.dome);hemi.groundColor.setHex(w.ground);hemi.intensity=w.ambient;
 scene.fog.color.setHex(w.fog);
 if(lit===0){sky.material.map=finishTex.clouds;sky.rotation.y=0}
 sky.material.color.setHex(w.sky).multiplyScalar(w.gain)
}

// Finite gusts let the renderer go back to sleep after the player stops.
// The wind clock freezes in the menu, in the background and in reduced motion.
const courtCrowns=[];
const summerTime={value:0},rustle={value:new T.Vector2()};
const reduceBreeze=matchMedia('(prefers-reduced-motion: reduce)');
let breezeLeft=touch?2.2:4.8,windFrame=0;
function summerClock(seconds){
 summerTime.value=seconds;
 rustle.value.set(.047*Math.sin(seconds*1.82)+.023*Math.sin(seconds*3.43),
                  .026*Math.sin(seconds*1.57)+.012*Math.sin(seconds*3.27))
}
function summerStep(dt,ms){
 if(!illustrated.value||reduceBreeze.matches||mode==='air'||document.hidden){
  breezeLeft=0;return false
 }
 if(dirty)breezeLeft=touch?2.2:4.8;
 if(breezeLeft<=0)return false;
 summerClock(summerTime.value+dt*Math.min(1,breezeLeft/.85));
 breezeLeft-=dt;
 if(!dirty&&ms-windFrame<(touch?60:36))return false;
 windFrame=ms;return true
}
// On a branch behind another bough the lower leaves see less direct sun.
// Only evaluated at load time. The plant meshes themselves do not change.
function neighbourShade(crown,point,origin,sun){
 let loss=0;
 for(const q of crown.sprays){
  if(q===origin)continue;
  const x=q.center.x-point.x,y=q.center.y-point.y,z=q.center.z-point.z;
  const t=x*sun.x+y*sun.y+z*sun.z;
  if(t<.08)continue;
  const dist2=x*x+y*y+z*z-t*t;
  loss+=Math.max(0,1-dist2/(q.r*q.r*1.22))*Math.min(t/q.r,1)
 }
 return .39*loss/(1+loss)
}
const dayRay=new T.Vector3(82,96,133).normalize();
const eveningRay=new T.Vector3(-120,68,74).normalize();

// Project actual bough centres along the current sunlight onto y=0.
// Each cluster leaves a few soft apertures. Illumination on a receiver
// still requires a shadow in the scene's directional shadow map.
const fleckMap={value:null};
let fleckPeriod=-1;
function setFlecks(period){
 if(period===2||period===fleckPeriod)return;
 fleckPeriod=period;
 const sun=period===1?eveningRay:dayRay, R=summerRandom(314159);
 const width=1024,height=512,scale=width/48;
 if(!fleckMap.value){
  const tex=new T.DataTexture(new Uint8Array(width*height),width,height,renderer.capabilities.isWebGL2?T.RedFormat:T.LuminanceFormat);
  tex.magFilter=tex.minFilter=T.LinearFilter;
  fleckMap.value=tex
 }
 const pixels=fleckMap.value.image.data;pixels.fill(0);
 for(const tree of courtCrowns)for(const q of tree.sprays){
  const p=q.center;
  const x=(p.x-p.y*sun.x/sun.y+33)*scale,z=(p.z-p.y*sun.z/sun.y+5)*scale;
  for(let i=0;i<9;i++){
   const a=R()*tw,d=R()**.62*q.r*scale;
   const u=x+Math.cos(a)*d,v=z+Math.sin(a)*d*1.35;
   const energy=57+R()*169;
   for(let j=0;j<4;j++){
    const cx=u+(R()-.5)*10,cz=v+(R()-.5)*12;
    const r=1.03+R()**2*3.01,h=r*(.7+R()*1.18);
    for(let b=Math.floor(cz-h);b<cz+h;b++){
     if(b<=0||b>=height-1)continue;
     const vy=(b-cz)/h;
     for(let k=Math.floor(cx-r-2);k<cx+r+2;k++){
      if(k<=0||k>=width-1)continue;
      const vx=(k-cx-vy*1.6)/r;
      const s=clamp((1-vx*vx-vy*vy)*1.44,0,1);
      const idx=b*width+k;
      pixels[idx]=Math.max(pixels[idx],Math.round(s*s*(3-2*s)*energy))
     }
    }
   }
  }
 }
 fleckMap.value.needsUpdate=true
}
const canopyLight=`
 if(illustration>.5 && lightPeriod!=2. && pt4.y<2.42 && pt4.z>3.4 && pt4.z<19.){
  vec2 slope=lightPeriod==1.?vec2(-1.765,1.088):vec2(.854,1.385);
  vec2 lens=pt4.xz-slope*pt4.y+vec2(33.,5.);
  vec2 ripple=drift*(.94+gr4*2.+w4*.67);
  float dapple=texture2D(flecks,(lens+ripple+vec2(w4,gr4)*.137)/vec2(48.,24.)).r;
  float unlit=1.-smoothstep(.04,.48,reflectedLight.directDiffuse.g/(.04+diffuseColor.g));
  float sunFace=clamp(dot(n4,vec3(slope.x,1.,slope.y)),0.,1.);
  vec3 tint=lightPeriod==1.?vec3(1.49,.72,.31):vec3(1.14,.94,.49);
  outgoingLight+=diffuseColor.rgb*tint*dapple*unlit*sunFace*.82;
 }
`;

// All planes belonging to a bough share a smooth field in world space.
// Bake exposure for the two sun directions and a sky term while merging the mesh.
function crownExposure(data,i,p,o){
 const c=o.userData.spray, tree=o.parent.userData.crown;
 if(!c){data.set([100,100,127,113],i*4);return}
 // Some hedges are nested under rotated, raised terrace groups.
 if(tree&&!tree.ready){
  for(const q of tree.sprays)q.center=new T.Vector3(q.x,q.y,q.z).applyMatrix4(o.parent.matrixWorld);
  tree.ready=true
 }
 const center=c.center??=new T.Vector3(c.x,c.y,c.z).applyMatrix4(o.parent.matrixWorld);
 const u=(p.x-center.x)/c.r,v=(p.y-center.y)/c.h,w=(p.z-center.z)/c.r;
 const a=tree?(p.x-tree.x)/tree.r:u;
 const b=tree?(p.y-tree.y)/tree.h:v;
 const d=tree?(p.z-tree.z)/tree.r:w;
 const x=.57*a+.41*u, y=.55*b+.48*v, z=.54*d+.44*w;
 const sky=.45+.28*y+.08*(a*a+d*d);
 const saturation=tree?tree.hue:c.hue;
 function byte(t){return Math.round(clamp(t,0,1)*255)}
 data[i*4]=byte(.49+.55*(.447*x+.524*y+.726*z)+.28*(sky-.5)-(tree?neighbourShade(tree,p,c,dayRay):0));
 data[i*4+1]=byte(.49+.56*(-.767*x+.435*y+.473*z)+.26*(sky-.5)-(tree?neighbourShade(tree,p,c,eveningRay):0));
 data[i*4+2]=byte(sky);
 data[i*4+3]=byte(saturation*.57+c.hue*.43);
}
function paintCanopy(m){
 m.customProgramCacheKey=()=>'crown36';
 m.onBeforeCompile=s=>{
  s.uniforms.illustration=illustrated;s.uniforms.lightPeriod=shadeParams;
  s.uniforms.breeze=summerTime;
  s.vertexShader='attribute vec4 crown;varying vec4 vCrown;uniform float breeze,illustration,lightPeriod;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vCrown=crown;
   if(illustration>.5){
    vec3 eye=cameraPosition-position;
    float fade=1.-smoothstep(18.,46.,length(eye));
    float reach=smoothstep(.24,3.7,position.y);
    float phase=dot(position,vec3(.83,.26,.54));
    float swell=sin(breeze*1.82-phase*.57)+.48*sin(breeze*3.43-phase);
    float flicker=sin(breeze*4.24+phase*2.36+position.y*2.74);
    float flex=fade*(.37+.63*reach)*(.58+.48*crown.z);
    transformed+=flex*(vec3(.046,-.009,.021)*swell+vec3(.011,.023,.009)*flicker);
    vec3 sunDir=lightPeriod==1.?vec3(-.767,.435,.473):vec3(.447,.524,.726);
    float forward=smoothstep(.32,.99,-dot(normalize(eye),sunDir));
    vCrown.z+=flex*.027*flicker;
    vCrown.xy+=vec2(.143*forward*crown.z+.023*flicker*flex);
    // Low foliage takes less sky bounce at the bottom of the clipped hedge.
    vCrown.xy-=.17*(1.-smoothstep(.28,.88,position.y));
   }
  `);
  s.fragmentShader='uniform float illustration,lightPeriod;varying vec4 vCrown;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(illustration>.5){
    float openness=vCrown.z;
    float sunlit=lightPeriod==1.?vCrown.y:vCrown.x;
    float detail=clamp((diffuseColor.g-.203)*1.09,-.17,.29);
    float daylight=lightPeriod==2.?.78*openness:mix(openness,sunlit,.82);
    float t=daylight+detail*.79+.145*(vCrown.w-.55);
    vec3 shade=vec3(.005,.039,.051);
    vec3 mid=vec3(.024,.156,.096);
    vec3 upper=vec3(.112,.35,.084);
    vec3 tips=vec3(.629,.854,.194);
    vec3 paint=mix(shade,mid,smoothstep(.11,.51,t));
    paint=mix(paint,upper,smoothstep(.47,.76,t));
    paint=mix(paint,tips,smoothstep(.73,1.075,t));
    paint+=vec3(.19,.134,.035)*smoothstep(.13,.28,detail)*smoothstep(.33,.74,sunlit);
    paint*=mix(vec3(.66,.95,1.32),vec3(1.27,1.02,.72),vCrown.w);
    if(lightPeriod==1.)paint*=mix(vec3(.96,.58,.85),vec3(1.53,.82,.42),sunlit);
    if(lightPeriod==2.)paint*=vec3(.78,.91,1.01);
    outgoingLight=paint*(.94+detail*.40)+outgoingLight*.039;
   }
   #include <opaque_fragment>
  `)
 }
}

// Preserve two overlapping mountain silhouettes in humid air. The outer
// range takes more skylight, independently of the player's viewing angle.
const paintedRidges=`
 if(illustration>.5){
   float farHill=smoothstep(260.,304.,length(pt4.xz+vec2(0.,51.)));
   float fold=dot(n4,vec3(.43,.35,.32));
   vec3 mountain=mix(vec3(.043,.15,.21),vec3(.155,.37,.42),smoothstep(-.31,.83,fold));
   mountain=mix(mountain,vec3(.32,.53,.74),farHill*.8);
   if(lightPeriod==1.)mountain*=vec3(1.2,.71,.87);
   outgoingLight=mix(mountain,outgoingLight,.19);
 }
`;

// Elevation and azimuth match SphereGeometry's UVs. Only glazing that sees
// the sky gets new reflections. At eye level keep the local cubemap.
const reflectedSky=`
 if(illustration>.5 && lightPeriod==0.){
   vec3 r=normalize(refRay);
   vec2 skyUV=vec2(.75-atan(r.x,-r.z)*.15915494,asin(clamp(r.y,0.,1.))*.63661977);
   vec3 horizon=texture2D(paintedClouds,skyUV,1.0).rgb;
   float clearSky=smoothstep(.09,.42,r.y);
   glassLight=mix(glassLight*vec3(.75,1.12,1.4),horizon*vec3(.42,.78,1.04),clearSky);
 }
`;

// Work in linear light before the existing highlight rolloff. Keep light
// coming through real openings and use the direct contribution for the ramp.
const paintedLight=`
 if(illustration>.5){
   float facingSun=dot(reflectedLight.directDiffuse,vec3(.22,.70,.08))/
                  (.04+dot(diffuseColor.rgb,vec3(.22,.70,.08)));
   float litEdge=smoothstep(.05,.49,facingSun);
   vec3 penumbra=lightPeriod==1.?vec3(.75,.78,1.19):vec3(.79,.93,1.17);
   if(lightPeriod==2.)penumbra=vec3(.89,.99,1.11);
   vec3 skyTint=mix(penumbra,vec3(1.11,1.045,.985),litEdge);
   outgoingLight=outgoingLight*skyTint+vec3(.004,.009,.022)*(.94-.75*litEdge);
   float value=dot(outgoingLight,vec3(.21,.72,.07));
   outgoingLight=mix(vec3(value),outgoingLight,1.10);
 }
`;
