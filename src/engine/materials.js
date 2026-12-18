function reflective(m){m.userData.window=true;m.roughness=.29;return m}
const shadedGlass=reflective(new T.MeshStandardMaterial({color:0x34454b})),boothGlaze=reflective(new T.MeshStandardMaterial({color:0x1d4947}));
// Real source materials: Poly Haven, CC0, credits and asset links in the help panel.
const finishTex={},shadeParams={value:0};
const finishSources={clouds:window.campusMedia[37],mural:window.campusMedia[1],sun:window.campusMedia[2],mist:window.campusMedia[3],eve:window.campusMedia[4],bake:window.campusMedia[5],road:window.campusMedia[6],paving:window.campusMedia[7],grit:window.campusMedia[8],marks:window.campusMedia[9],concrete:window.campusMedia[10]};
const localProbes=[[window.campusMedia[11], window.campusMedia[12], window.campusMedia[13], window.campusMedia[14], window.campusMedia[15], window.campusMedia[16]], [window.campusMedia[17], window.campusMedia[18], window.campusMedia[19], window.campusMedia[20], window.campusMedia[21], window.campusMedia[22]], [window.campusMedia[23], window.campusMedia[24], window.campusMedia[25], window.campusMedia[26], window.campusMedia[27], window.campusMedia[28]], [window.campusMedia[29], window.campusMedia[30], window.campusMedia[31], window.campusMedia[32], window.campusMedia[33], window.campusMedia[34]]];
function prepareMaps(){
 let val=[];
 for (let [name,url] of Object.entries(finishSources)){
  if(name==='bake'){
    const bytes=readBounce(url);
    const t=new T.DataTexture(bytes,4096,4096,renderer.capabilities.isWebGL2?T.RedFormat:T.LuminanceFormat);
    t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;finishTex[name]=t;continue
   }
   let image=new Image();image.src=url;
  val.push(image.decode().then(()=>{
   let t=new T.Texture(image);t.needsUpdate=true;
   {
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=['sun','eve'].includes(name)?1:touch?2:5;
    if(name==='mural'||name==='sun'||name==='eve'||name==='mist'||name==='road'||name==='paving'||name==='concrete')t.colorSpace=T.SRGBColorSpace;
   }
   if(name==='clouds'){
    t.colorSpace=T.SRGBColorSpace;t.wrapT=T.ClampToEdgeWrapping;
    t.repeat.y=2;t.offset.y=-1;t.anisotropy=1
   }
   finishTex[name]=t;
  }))
 }
 for(let [i,set] of localProbes.entries()){
  let imgs=set.map(url=>{let im=new Image();im.src=url;return im});
  val.push(Promise.all(imgs.map(a=>a.decode())).then(()=>{
   let cube=new T.CubeTexture(imgs);cube.colorSpace=T.SRGBColorSpace;cube.flipY=true;cube.needsUpdate=true;finishTex['local'+i]=cube
  }))
 }
 return Promise.all(val)
}
function surfaceFinish(){
 const tx=finishTex;
 for(let [m,t,l,col] of [[pathTile,tx.paving,3.4,0xffebcf],[slate,tx.concrete,3.48,0xf5ebdd],[ash,tx.concrete,4.33,0xd3d2c5],[street,tx.road,6.5,0xefe7dd]]){
  m.map=t;m.color.setHex(col).multiplyScalar(m===street?1.23:m===pathTile?2.6:3.32);
  m.roughness=m===street?.8:.72;m.bumpMap=t;m.bumpScale=m===street?.012:.009;m.userData.gravel=true;
 }
 for(let m of [redtile,ivory]){m.roughness=m===redtile?.42:.59;m.bumpMap=m.map;m.bumpScale=.004}
 groundGlaze.color.setHex(0x759b9f);groundGlaze.opacity=.29;groundGlaze.roughness=.23;groundGlaze.forceSinglePass=true;
 const coated=new Set();
 scene.traverse(o=>{
  if(!o.isMesh)return;
  let m=o.material;if(coated.has(m))return;coated.add(m);
  if(m.isMeshLambertMaterial&&foliage.includes(m)){paintCanopy(m);return}
  if(!m.isMeshStandardMaterial)return;
  if(m.userData.flag)fitFlag(o);
  if(m.userData.mural)m.map=tx.mural;
  const windowPane=m===groundGlaze||m.userData.window||paneMats.includes(m);
  const metric=m.map&&m.userData.len;
  const tile=m.userData.len&&!m.userData.gravel&&m!==classroomFinishes.boards;
  const wear=!(m.userData.flag||o.userData.kid||m.userData.plant||m.transparent||m.alphaTest);
  const dapple=m===ivory||m===slate||m===pathTile||m.userData.gravel||m.userData.bark;
  let features=(windowPane?1:0)+(tile?2:0)+(wear?4:0)+(m.userData.gravel?8:0)+(m===groundGlaze?16:0)+(paneMats.includes(m)?32:0)+(o.userData.kid?64:0)+(m.userData.court?256:0)+(dapple?512:0)+(m===ivory?1024:0)+(m.userData.bark?2048:0)+(metric?4096:0)+(m.userData.flag?8192:0);
  if(tile&&m.roughness===.88)m.roughness=.69;
  m.customProgramCacheKey=()=>'courtyard'+features;
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{
    tileMetres:{value:metric||0},drift:rustle,flecks:fleckMap,illustration:illustrated,paintedClouds:{value:tx.clouds},
    indirectMap:{value:tx.bake},roughPlaster:{value:tx.grit},waterMark:{value:tx.marks},lightPeriod:shadeParams,
    courtyardMap:{value:tx.local0||null},playgroundMap:{value:tx.local1||null},hallwayMap:{value:tx.local2||null},westMap:{value:tx.local3||null}
   });
   s.vertexShader='attribute vec2 bounceUV; varying vec2 vBake; varying vec3 fixedPoint; varying vec3 planeCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBake=bounceUV; fixedPoint=position; planeCoord=normal;');
   s.fragmentShader=`
    varying vec2 vBake;
    varying vec3 fixedPoint, planeCoord;
    uniform sampler2D indirectMap, roughPlaster, waterMark;
    uniform float lightPeriod,illustration,tileMetres;
    uniform sampler2D paintedClouds;
    ${dapple?'uniform vec2 drift; uniform sampler2D flecks;':''}
    uniform samplerCube courtyardMap, playgroundMap, hallwayMap, westMap;
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 pt4=fixedPoint;
    vec3 n4=normalize(planeCoord);
    float absY4=abs(n4.y);
    vec2 appUV=${metric?'vMapUv*tileMetres':'absY4>.70?pt4.xz:vec2(dot(pt4.xz,vec2(n4.z,-n4.x)),pt4.y)'};
    float gr4=texture2D(roughPlaster,appUV*.146).r-.365;
    float w4=texture2D(waterMark,appUV*.262+0.15).r-.55;
    float age4=texture2D(roughPlaster,appUV*vec2(.035,.058)+.131).r-.365;
    // Micro-pitting, sun bleaching, and runoff. Vary in world units independent of box dimensions.
    ${wear?`
     float rain4=texture2D(roughPlaster,appUV*vec2(.52,.031)+0.31).r-.365;
     float low4=(1.-smoothstep(.10,1.43,abs(pt4.y)));
     float bands4=1.-smoothstep(.0,.71,abs(mod(pt4.y-.066+1.84,3.68)-1.84));
     float soil4=clamp((.081+bands4*.14+low4*.45)*(.46-rain4*1.55-gr4),0.0,.52)*(1.-absY4);
     float grain4=clamp(1.+gr4*.41+w4*.58+age4*.49-soil4,.48,1.42);
     diffuseColor.rgb *= mix(1.,grain4,mix(.72,.24,illustration))*mix(vec3(1.),vec3(1.01,.977,.931),clamp(-2.7*(age4+gr4),.0,1.));
     ${m===ivory?`
      // A small, warm return at the feet of the tiled walls; break up
      // the repeated tile grid in broad patches using existing samples.
      float kick4=1.-smoothstep(.14,1.65,mod(pt4.y+.05,3.68));
      float coat=illustration*(1.-absY4);
      diffuseColor.rgb*=1.+coat*(vec3(.135,.038,-.073)*kick4+
                            clamp(.42*age4+.19*rain4-.17*soil4,-.18,.12));
     `:''}
     ${m.userData.gravel?`
       float chip4=texture2D(roughPlaster,appUV*1.42).r-.365;
       diffuseColor.rgb*=mix(clamp(1.+.34*gr4+chip4*.27+.53*age4,.47,1.43),1.,illustration*.71);
      `:''}
    `:''}
    float light4=vBake.x>0.0?texture2D(indirectMap,vBake).r:.886;
    ${m.userData.gravel?`
     // The old terrace and field facade are still baked into the yard.
     // Fade their footprint on the exposed low paving, retaining direct sun.
     if(pt4.y<0. && pt4.z< -22.8 && pt4.z> -29. && pt4.x> -14. && pt4.x<8.4){
      float landing=smoothstep(-14.,-13.,pt4.x)*(1.-smoothstep(-9.5,-8.6,pt4.x))
                   *(1.-smoothstep(-23.6,-22.8,pt4.z));
      float walk=smoothstep(-10.,-9.,pt4.x)*(1.-smoothstep(-25.4,-24.6,pt4.z));
      light4=mix(light4,.886,smoothstep(-29.,-28.55,pt4.z)*max(landing,walk));
     }
    `:''}
    // The V24 atlas still contains the deleted wing on two shared paving meshes.
    // Fade only that patch to neutral. Keep realtime sun and column shadows.
    if(pt4.y<.10 && pt4.x>9. && pt4.z<6.){
     float court27=smoothstep(9.,12.,pt4.x)*(1.-smoothstep(34.,37.,pt4.x))
                  *smoothstep(-19.,-16.,pt4.z)*(1.-smoothstep(3.,6.,pt4.z));
     light4=mix(light4,.886,court27);
    }
    vec3 vMusic=pt4-vec3(${mx.toFixed(2)},0.,${mz.toFixed(2)});
    float music4=(1.-smoothstep(5.1,5.65,length(vMusic.xz)))*(1.-smoothstep(3.52,3.77,pt4.y));
    float room4=(1.-smoothstep(4.54,4.82,abs(pt4.x+16.8)))*(1.-smoothstep(4.13,4.36,abs(pt4.z+3.225)))*(1.-smoothstep(18.12,18.5,pt4.y));
    float inside4=max(room4,music4);
    float gallery4=(1.-smoothstep(1.02,1.66,abs(pt4.z-2.44)))*(1.-smoothstep(12.7,13.18,abs(pt4.x+15.)));
    float entry4=(1.-smoothstep(6.0,7.2,abs(pt4.z-1.39)))*(1.-smoothstep(7.88,8.25,abs(pt4.x-2.575)))*(1.-smoothstep(3.43,3.58,pt4.y));
    float core4=(1.-smoothstep(3.18,3.51,abs(pt4.z-4.5)))*(1.-smoothstep(3.85,4.,abs(pt4.x+1.5)));
    float end4=(1.-smoothstep(4.16,4.5,abs(pt4.z+3.31)))*(1.-smoothstep(2.96,3.18,abs(pt4.x+24.8)));
    float cross4=(1.-smoothstep(3.42,3.71,abs(pt4.z+2.04)))*(1.-smoothstep(1.94,2.14,abs(pt4.x+1.45)));
    float foyer4=max(max(max(end4,entry4),cross4),max(core4,.59*gallery4));
   `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float shadow4=clamp(pow(max(.025,light4),2.08),.05,1.);
    float occ4=mix(.085,1.,shadow4);
    float aperture4=max(smoothstep(-5.6,.85,pt4.z),.86*(1.-smoothstep(-7.6,-2.4,pt4.z)));
    // Skylight reaches the desks through the window wall. Gentle diffuse return from the floor.
    float indoor4=room4*(.29+.58*aperture4)+music4*(.38+smoothstep(1.,5.7,length(vMusic.xz))*.41);
    indoor4*=(1.-.37*max(-n4.y,0.));
    vec3 warm4=vec3(1.,.859,.68);
    vec3 cool4=vec3(.815,.929,1.);
    reflectedLight.indirectDiffuse*=occ4*mix(vec3(1.),vec3(1.025,.984,.945),inside4);
    reflectedLight.indirectSpecular*=occ4;
    reflectedLight.directDiffuse*=mix(.75,1.,light4);
    reflectedLight.directSpecular*=mix(.66,1.,light4);
    ${wear?`
    float shine4=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),4.);
    float gloss4=.24*shine4*max(n4.y,0.)*(1.-roughnessFactor);
    reflectedLight.indirectSpecular+=gloss4*occ4*cool4;
    vec3 bounce4=mix(cool4,warm4,lightPeriod==1.?.81:.32);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*bounce4*occ4*indoor4*(lightPeriod==1.?.77:.88);
    vec3 lightTint=lightPeriod==1.?vec3(1.0,.86,.73):vec3(1.0,.986,.92);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*lightTint*foyer4*clamp(.522-.51*occ4,.045,.40)*(.95+.18*n4.y);
    float westRoom=(1.-smoothstep(5.51,5.88,abs(pt4.x+44.)))*(1.-smoothstep(6.17,6.60,abs(pt4.z-22.50)))*smoothstep(.85,1.08,pt4.y);
    float westSun=smoothstep(-48.,-38.,pt4.x);
    reflectedLight.indirectDiffuse+=westRoom*diffuseColor.rgb*vec3(1.,.982,.926)*(.51+.26*westSun+.10*n4.y)*(.34+.66*light4);
    float lobbyFill=(1.-smoothstep(3.5,5.35,abs(pt4.z-3.23)))*(1.-smoothstep(3.99,5.0,abs(pt4.x-2.16)))*(1.-smoothstep(3.53,3.73,pt4.y));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.981,1.,1.045)*lobbyFill*(.45-.18*n4.y)*(.32+.68*light4);
    float sideDay=(1.-smoothstep(.94,2.,abs(pt4.x-6.55)))*(1.-smoothstep(3.5,5.4,abs(pt4.z+2.83)))*(1.-smoothstep(3.22,3.58,pt4.y));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.98,1.,.94)*sideDay*(.62+.32*light4);

    if(inside4>.001&&lightPeriod!=2.){
      vec3 sun4=lightPeriod==0.?vec3(.615,.721,1.):vec3(-1.622,.92,1.);
      vec3 window4=pt4+sun4*max(.0,.765-pt4.z);
      float j4=abs(window4.x+15.53);
      float edge4=lightPeriod==0.?.041:.081;
      float panes4=(1.-smoothstep(1.17,1.24,j4))*(1.-smoothstep(.905,.983,abs(window4.y-5.795)))
       *smoothstep(.006,edge4,abs(mod(j4+.3975,.795)-.3975))*smoothstep(.016,edge4+.024,abs(window4.y-6.27));
      float leaf4=smoothstep(-.14,.065,texture2D(roughPlaster,window4.xy*.165).r-.323);
      float lightBeam4=panes4*room4*(.44+.56*leaf4);
      vec2 v4=sun4.xz;
      float vv4=dot(v4,v4);
      float t4=dot(v4,vMusic.xz);
      float cap4=(sqrt(max(0.,t4*t4+vv4*(29.20-dot(vMusic.xz,vMusic.xz))))-t4)/vv4;
      vec3 hit4=vMusic+sun4*cap4;
      float phi4=atan(hit4.x,hit4.z)+.91;
      float seg4=mod(phi4+.22439948,.44879895)-.22439948;
      float rect4=5.4*tan(seg4);
      float shape4=(1.-smoothstep(.62,.78,abs(rect4)))*(1.-smoothstep(.77,.89,abs(hit4.y-1.983)));
      shape4*=smoothstep(.0,.055,abs(mod(rect4+.23,.46)-.23))*smoothstep(.01,.063,abs(hit4.y-2.424));
      if(abs(phi4)<.202)shape4=(1.-smoothstep(.88,1.08,abs(rect4)))*(1.-smoothstep(2.60,2.70,hit4.y));
      if(phi4<-.6||phi4>2.46)shape4=0.;
      float canopy4=smoothstep(.227,.473,texture2D(roughPlaster,hit4.xy*.28).r);
      lightBeam4+=music4*shape4*(.54+.46*canopy4);
      reflectedLight.directDiffuse+=vec3(1.,.83,.56)*diffuseColor.rgb*max(0.,dot(n4,normalize(sun4)))*lightBeam4*occ4*1.19;
    }
    float deskLight=max(.0,dot(n4,normalize(vec3(0.,.68,1.))));
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*room4*deskLight*aperture4*.24*occ4;
    `:''}
    ${o.userData.kid?'reflectedLight.indirectDiffuse*=1.19;':''}
   `).replace('#include <opaque_fragment>',`
    ${windowPane&&tx.local0?`
      vec3 refRay=reflect(normalize(pt4-cameraPosition),n4);
      float facing=abs(dot(normalize(pt4-cameraPosition),n4));
      refRay.y+=w4*.04+gr4*.018;
      vec3 mirror4;
      if(pt4.z< -13.)mirror4=textureCube(playgroundMap,refRay,1.13).rgb;
      else if(pt4.x< -27.)mirror4=textureCube(westMap,refRay,1.18).rgb;
      else if(pt4.z< -4.5)mirror4=textureCube(hallwayMap,refRay,1.13).rgb;
      else mirror4=textureCube(courtyardMap,refRay,1.04).rgb;
      vec3 glassLight=mirror4*vec3(.72,.93,1.08)*(lightPeriod==1.?vec3(1.1,.63,.39):lightPeriod==2.?vec3(.74,.8,.89):vec3(1.));
      ${reflectedSky}
      float shineGlass=pow(1.-facing,3.);
      ${m===groundGlaze?`
       outgoingLight=outgoingLight*.52+glassLight*(.62+shineGlass*.30);
       diffuseColor.a=clamp(.28+shineGlass*.33-music4*.24,.045,.67);
       if(room4>.25 && pt4.z < -7.45 && cameraPosition.z > -7.62)
         diffuseColor.a=.105+.13*shineGlass;
       if(pt4.z>28.90&&pt4.z<29.07&&abs(pt4.x+44.)<2.38){
          outgoingLight=glassLight*vec3(.38,.552,.717)+outgoingLight*.165;
          diffuseColor.a=cameraPosition.z>29.0?.38:.17;
       }
       if(pt4.x< -38.31 && pt4.x> -38.5 && pt4.z>15.83 && pt4.z<25.21 && cameraPosition.x> -38.26){
         outgoingLight=glassLight*.58+outgoingLight*.19;
         diffuseColor.a=pt4.y>4.65?.69:.41;
       }
      `:`
       float frame4=${paneMats.includes(m)?'1.-smoothstep(.11,.27,diffuseColor.g)':'1.'};
       outgoingLight=mix(outgoingLight,outgoingLight*.56+glassLight*(.23+.21*shineGlass)*mix(.63,1.,occ4),frame4);
      `}
    `:''}
    ${paintedLight}
    ${m===ivory?`
    if(illustration>.5){
     // Under the eaves, softly warm the upward bounce. In sunlight
     // preserve the tile colour rather than clipping it to white.
     float under=max(-n4.y,0.);
     float midday=smoothstep(.24,.68,reflectedLight.directDiffuse.g);
     outgoingLight*=mix(vec3(1.),vec3(.895,.907,.943),midday);
     outgoingLight+=vec3(.048,.032,.016)*under*occ4;
    }
    `:''}
    ${m.userData.bark?`
    if(illustration>.5){
     float mottling=clamp(1.+.33*gr4+.55*w4,.74,1.23);
     outgoingLight=outgoingLight*vec3(.94,1.,.96)*mottling+vec3(.012,.008,.002)*smoothstep(.0,.52,n4.z);
    }
    `:''}
    ${m.userData.flag?flagLight:''}
    ${dapple?canopyLight:''}
    // A gentle shoulder keeps the cream ceramic tiles from clipping in strong sunlight.
    outgoingLight=max(outgoingLight,vec3(0.));
    vec3 hl4=max(outgoingLight-.68,vec3(0.));
    outgoingLight=min(outgoingLight,vec3(.68))+.345*(1.-exp(-hl4/.345));
    outgoingLight=pow(max(vec3(.00002),outgoingLight),vec3(1.052,1.051,1.044))*vec3(1.018,1.01,.996);
    ${m.userData.court?`
     // Work in screen pixels, so a distant tiled column does not acquire
     // a thick line. Subtle edge wear is limited to the baked front wing.
     vec2 span=max(fwidth(vFace),vec2(.00001));
     if(illustration>.5&&vCourt.x>0.){
       float contact=texture2D(courtShade,vCourt).r;
       vec2 px=(1.-abs(vFace))/span;
       float nearEdge=1.-smoothstep(2.,12.,vViewPosition.z);
       float lip=1.-smoothstep(.14,1.38+.9*nearEdge,min(px.x,px.y));
       float topEdge=(px.y<px.x?vFace.y:.34*vFace.x);
       float sheen=lip*nearEdge*(.81+gr4)*(.52+.48*topEdge)*(1.-absY4);
       outgoingLight+=vec3(.161,.161,.125)*sheen;
       outgoingLight*=max(vec3(.27),1.-vec3(1.38,1.27,1.14)*contact);
     }
    `:''}
    #include <opaque_fragment>
   `).replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    float density4=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);
    float haze=density4*.805;
    if(illustration>.5){
      float distanceFog=fogDensity*vFogDepth;
      haze=.89*(1.-exp(-distanceFog*(distanceFog*1.13+.47)));
    }
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,haze);
   #endif
   `)
   if(m.userData.flag)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',flagPrint);
   if(m.userData.court){
    s.uniforms.courtShade={value:contactMap};
    s.vertexShader='attribute vec2 courtUV,faceUV; varying vec2 vCourt,vFace;\n'+s.vertexShader.replace('vBake=bounceUV;', 'vBake=bounceUV; vCourt=courtUV; vFace=faceUV;');
    s.fragmentShader='uniform sampler2D courtShade; varying vec2 vCourt,vFace;\n'+s.fragmentShader
   }
  };
 })
}

