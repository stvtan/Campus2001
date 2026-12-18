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

// All planes belonging to a bough share a smooth field in world space.
// Bake exposure for the two sun directions and a sky term while merging the mesh.
function crownExposure(data,i,p,o){
 const c=o.userData.spray, tree=o.parent.userData.crown;
 if(!c){data.set([100,100,127,113],i*4);return}
 // Some hedges are nested under rotated, raised terrace groups.
 const center=c.center??=new T.Vector3(c.x,c.y,c.z).applyMatrix4(o.parent.matrixWorld);
 const u=(p.x-center.x)/c.r,v=(p.y-center.y)/c.h,w=(p.z-center.z)/c.r;
 const a=tree?(p.x-tree.x)/tree.r:u;
 const b=tree?(p.y-tree.y)/tree.h:v;
 const d=tree?(p.z-tree.z)/tree.r:w;
 const x=.50*a+.45*u, y=.58*b+.48*v, z=.50*d+.45*w;
 const sky=.45+.28*y+.08*(a*a+d*d);
 const saturation=tree?tree.hue:c.hue;
 function byte(t){return Math.round(clamp(t,0,1)*255)}
 data[i*4]=byte(.44+.50*(.447*x+.524*y+.726*z)+.25*(sky-.5));
 data[i*4+1]=byte(.44+.53*(-.767*x+.435*y+.473*z)+.26*(sky-.5));
 data[i*4+2]=byte(sky);
 data[i*4+3]=byte(saturation*.57+c.hue*.43);
}
function paintCanopy(m){
 m.customProgramCacheKey=()=>'crown35';
 m.onBeforeCompile=s=>{
  s.uniforms.illustration=illustrated;s.uniforms.lightPeriod=shadeParams;
  s.vertexShader='attribute vec4 crown;varying vec4 vCrown;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCrown=crown;');
  s.fragmentShader='uniform float illustration,lightPeriod;varying vec4 vCrown;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(illustration>.5){
    float openness=vCrown.z;
    float sunlit=lightPeriod==1.?vCrown.y:vCrown.x;
    float detail=clamp((diffuseColor.g-.155)*1.36,-.19,.29);
    float daylight=lightPeriod==2.?.78*openness:mix(openness,sunlit,.82);
    float t=daylight+detail*.75+.115*(vCrown.w-.54);
    vec3 shade=vec3(.010,.052,.066);
    vec3 mid=vec3(.036,.176,.111);
    vec3 upper=vec3(.139,.381,.108);
    vec3 tips=vec3(.55,.747,.208);
    vec3 paint=mix(shade,mid,smoothstep(.11,.51,t));
    paint=mix(paint,upper,smoothstep(.47,.76,t));
    paint=mix(paint,tips,smoothstep(.75,1.08,t));
    paint*=mix(vec3(.66,.95,1.32),vec3(1.27,1.02,.72),vCrown.w);
    if(lightPeriod==1.)paint*=mix(vec3(.96,.58,.85),vec3(1.53,.82,.42),sunlit);
    if(lightPeriod==2.)paint*=vec3(.78,.91,1.01);
    outgoingLight=paint*(.94+detail*.42)+outgoingLight*.08;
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
