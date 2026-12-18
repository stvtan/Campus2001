// Match the colour of the low sky and the haze between the ranges.
const horizonLight={value:new T.Color()};
const forestNoise={value:null};

// Project a few pale, broken streaks across both the sky and the last ridge.
// World directions keep the haze steady as the camera pans. Use the existing
// seamless relief texture, with most of the variation in the vertical axis.
const distantMist=`
 float wisps(vec3 ray){
  float h=ray.y-.155-.016*ray.x+.009*ray.z;
  if(abs(h)>.115)return 0.;
  float along=dot(ray.xz,vec2(.79,.63));
  vec2 p=vec2(along*1.14+.18*ray.x*ray.z,h*3.8+.53+.09*along);
  vec2 noise=texture2D(woods,p).rg;
  float billow=noise.r+.165*(noise.g-.5)-abs(h)*1.45;
  return .285*smoothstep(.438,.75,billow)*(1.-smoothstep(.045,.108,abs(h)));
 }
`;
function softenHorizon(material){
 material.onBeforeCompile=s=>{
  const varyings='varying float horizon; varying vec3 skyRay;\n';
  s.uniforms.horizonLight=horizonLight;s.uniforms.woods=forestNoise;
  s.uniforms.illustration=illustrated;
  s.vertexShader=varyings+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   skyRay=normalize(mat3(modelMatrix)*position);
   horizon=1.-smoothstep(.025,.329,abs(skyRay.y));
  `);
  s.fragmentShader=varyings+`
   uniform vec3 horizonLight;
   uniform float illustration;
   uniform sampler2D woods;
  `+distantMist+s.fragmentShader.replace('#include <opaque_fragment>',`
    float veil=wisps(normalize(skyRay));
    outgoingLight=mix(outgoingLight,horizonLight,.57*horizon*illustration);
    outgoingLight=mix(outgoingLight,horizonLight*1.14,veil*illustration);
    #include <opaque_fragment>
   `)
 }
}

// Azimuth runs from south through east. Heights are an artistic approximation,
// not surveyed topography. A separate seed keeps the school and streets stable.
function buildWoodedHills(parent){
 let seed=412078;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mat=woodedHillMaterial(random),ranges=[];
 function periodic(n){
  const heights=Array.from({length:n},()=>random()*2-1);
  return u=>{
   const x=(u-Math.floor(u))*n,i=Math.floor(x),f=x-i;
   return heights[i]+(heights[(i+1)%n]-heights[i])*f*f*(3-2*f)
  }
 }
 function belt(layer,radius,segments,profile,repeats){
  const verts=[],colors=[],coords=[],indices=[];
  const offset=periodic(9),bends=periodic(23),spurs=periodic(55);
  const rough=periodic(113),small=periodic(218),tops=periodic(381);
  // Two shorter middle-distance spurs break up the skyline across the
  // track. Keep the saddles between them open from the upper classrooms.
  function shoulder(u,centre,width){
   const d=(u*profile.length-centre)/width;
   return Math.max(0,1-d*d)**2
  }
  function height(u){
   // Periodic cubic B-spline: continuous shoulders, long saddles and
   // occasional small adjoining peaks, with no join at due south.
   const n=profile.length,t=(u-Math.floor(u))*n,i=Math.floor(t),f=t-i,g=1-f;
   const main=(g*g*g*profile[(i+n-1)%n]+(4-6*f*f+3*f*f*f)*profile[i]+
              (4-6*g*g+3*g*g*g)*profile[(i+1)%n]+f*f*f*profile[(i+2)%n])/6;
   const relief=layer===1?16*shoulder(u,10.83,.63)+15*shoulder(u,7.13,.76):
                layer===2?6.8*spurs(u+.022)+3.4*rough(u+.5):0;
   return main+relief+4.4*bends(u)+3.8*spurs(u)+1.73*rough(u)+.87*small(u)+.57*tops(u)
  }
  for(let i=0;i<=segments;i++){
   const u=i/segments,a=(i%segments)*tw/segments,h=height(u);
   const r=radius+15*offset(u)+6*bends(u)+2.8*spurs(u);
   const slope=(height(u+.007)-height(u-.007))/(radius*.014*tw);
   const turn=.012*offset(u);
   const shoulder=.51+.09*bends(u+.31)+.04*rough(u);
   // Toe, lower wooded spur, treeline and reverse slope. Move the lower
   // shoulder sideways as a whole so ravines descend obliquely.
   const row=(distance,angle,y,exposure,bias)=>{
    verts.push(distance*Math.sin(angle),y,distance*Math.cos(angle)-51);
    colors.push(layer*.5,exposure,bias);
    coords.push(u*repeats,y/105)
   };
   row(r-46,a+turn,-7,0,slope*.3);
   row(r-22+5*spurs(u+.016),a+turn*.62,h*shoulder,shoulder,slope*.81+.26*spurs(u+.19));
   row(r,a,h,1,slope);
   row(r+23,a,-8,0,0);
   if(i<segments)for(let j=0;j<3;j++){
    const k=i*4+j;
    indices.push(k,k+4,k+1,k+1,k+4,k+5)
   }
  }
  const g=new T.BufferGeometry();
  for(const [name,values,size] of [['position',verts,3],['uv',coords,2],['color',colors,3]])
   g.setAttribute(name,new T.Float32BufferAttribute(values,size));
  g.setIndex(indices);
  ranges.push(g)
 }
 // Each aspect has different openings. Leave space above the residential
 // blocks and avoid a sequence of isolated peaks behind the gym.
 belt(0,225,896,[17,27,24,18,39,57,26,21,43,33,49,32,17,30,41,58,34,26,34,26,22,37,35,18],14);
 belt(1,286,720,[34,31,49,38,37,61,68,41,35,70,49,36,44,66,48,56,66,51,36,44,55,39,28,46],18);
 belt(2,353,544,[49,59,45,55,71,86,56,59,85,57,46,78,54,50,79,78,71,48,69,74,56,68,53,46],22);
 // Preserve the procedural seed order. Draw far to near so a translucent
 // treetop has the next hillside (or the real sky) behind it.
 for(const g of ranges.reverse()){
  const o=mesh(parent,g,mat);o.castShadow=o.receiveShadow=false
 }
}

// One small, seamlessly repeating field of relief and tree crowns. Build once,
// independent of the architecture, the baked light maps and camera motion.
function woodlandPattern(random){
 const n=256,pixels=new Uint8Array(n*n*4);
 function field(k){
  const grid=Float32Array.from({length:k*k},()=>random());
  const smooth=x=>x*x*(3-2*x);
  return (x,y)=>{
   x*=k/n;y*=k/n;
   const a=Math.floor(x),b=Math.floor(y),c=(a+1)%k,d=(b+1)%k;
   const i=smooth(x-a),j=smooth(y-b);
   return (1-j)*((1-i)*grid[b*k+a]+i*grid[b*k+c])+j*((1-i)*grid[d*k+a]+i*grid[d*k+c])
  }
 }
 const low=field(5),fold=field(13),brush=field(29),grain=field(74);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=4*(y*n+x);
  pixels[k]=255*(.55*low(x,y)+.28*fold(x,y)+.17*brush(x,y));
  pixels[k+1]=255*(.49*brush(x,y)+.28*grain(x,y)+.23*random());
  pixels[k+3]=0
 }
 // Small overlapping groups rather than a uniform scatter of dots.
 for(let i=0;i<1200;i++){
  const u=n*random(),v=n*random(),tone=85+95*random();
  for(let j=0;j<6;j++){
   const x=u+12*random(),y=v+7*random(),r=1.6+3.2*random(),h=.71*r+random();
   const light=tone+random()*68;
   for(let b=Math.floor(y-h);b<=y+h;b++)for(let a=Math.floor(x-r);a<=x+r;a++){
    const dx=(a-x)/r,dy=(b-y)/h;
    if(dx*dx+dy*dy>1)continue;
    const k=4*((b&255)*n+(a&255))+2;
    pixels[k]=light*(.68+.27*dy-.08*dx)
   }
  }
 }
 // The last channel carries a periodic, mip-filtered forest edge. Mix
 // broad crowns with occasional narrow tips, leaving no vertical seam.
 const line=new Uint8Array(n);
 for(let i=0;i<114;i++){
  const x=random()*n,narrow=random()<.19,r=narrow?1.4:2+random()*4;
  const top=narrow?139+random()*116:60+random()*103;
  for(let k=Math.ceil(x-r);k<=x+r;k++){
   const d=Math.abs((k-x)/r);
   line[k&255]=Math.max(line[k&255],top*(narrow?1-d:Math.sqrt(1-d*d)))
  }
 }
 for(let i=0;i<n*n;i++)pixels[4*i+3]=line[i&255];
 const tex=new T.DataTexture(pixels,n,n);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex
}
function woodedHillMaterial(random){
 // Keep a depth-writing batch in the opaque queue. Vertex channels carry
 // depth layer, height up the slope and the signed lateral gradient.
 forestNoise.value=woodlandPattern(random);
 return new T.ShaderMaterial({
  // From inside the ring only the inward face contributes. Preserve a
  // fully opaque canvas when compositing coverage for photo exports.
  side:T.BackSide,vertexColors:true,extensions:{derivatives:true},
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,
  blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
  uniforms:{horizonLight,woods:forestNoise,lightPeriod:shadeParams,illustration:illustrated},
  vertexShader:`
   varying vec2 forestUV;
   varying vec3 ridge;
   varying vec3 landscape;
   void main(){
    forestUV=uv;
    ridge=color;
    landscape=position;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }
  `,
  fragmentShader:`
   uniform sampler2D woods;
   uniform vec3 horizonLight;
   ${distantMist}
   uniform float lightPeriod,illustration;
   varying vec2 forestUV;
   varying vec3 ridge;
   varying vec3 landscape;
   void main(){
    float layer=ridge.x,up=ridge.y;
    vec2 dir=normalize(landscape.xz+vec2(0.,51.));
    vec2 sun=lightPeriod==1.?vec2(-.85,.52):vec2(.525,.851);
    float across=dot(vec2(dir.y,-dir.x),sun);
    vec2 uv=forestUV+vec2(.31,.55)*layer;
    vec4 canopy=texture2D(woods,uv);
    float belowCrest=(1.-up)*max(landscape.y,16.);
    float edge=(1.-canopy.a)*mix(2.55,.9,layer);
    vec2 bigUV=uv*vec2(.5,.61);
    bigUV.x+=.23*uv.y+.083*canopy.r;
    float valley=texture2D(woods,bigUV).r-.5;
    vec2 gullies=uv*vec2(1.,.63);
    gullies.x+=.28*uv.y+.094*valley+.041*canopy.g;
    float folds=texture2D(woods,gullies).r-.5;
    float cut=belowCrest-edge;
    float pixel=max(.04,fwidth(belowCrest));
    float softness=max(.79*pixel,.09+.29*layer);
    float coverage=smoothstep(-softness*.47,softness*1.54,cut);
    float veil=wisps(normalize(landscape-cameraPosition));
    if(coverage<=0.)discard;
    float leaves=canopy.b-.43;
    float side=-.22*dot(dir,sun)-.66*across*ridge.z;
    float sunward=side+.98*valley+folds*.84+up*.34;
    float rim=(1.-smoothstep(1.,5.,belowCrest-edge))*canopy.a;
    float streaks=(canopy.g-.5)*.56+leaves*.435+rim*.22;
    float glow=smoothstep(.005,.56,sunward+streaks);
    float tips=smoothstep(.44,.82,sunward+streaks+.16*leaves);
    vec3 blue=vec3(.019,.081,.127);
    vec3 green=vec3(.077,.25,.186);
    vec3 yellow=vec3(.247,.436,.147);
    vec3 wood=mix(blue,green,glow);
    wood=mix(wood,yellow,tips*.86);
    wood*=1.+streaks*.73+valley*.29;
    // The air is thickest at the foot of each hill. Keep the upper slopes
    // legible instead of fogging the entire distant mesh to a flat colour.
    float metres=length(landscape.xz-cameraPosition.xz);
    float low=1.-smoothstep(.2,1.03,up+.34*valley);
    // The last range is visible across wide gaps in the nearer ridges.
    // Let blue haze pool in its valleys without bleaching the sunlit spurs.
    float distant=max(2.*layer-1.,0.);
    float mist=.10+.56*layer+.19*low+.00074*(metres-215.);
    float spur=smoothstep(-.33,.45,valley+.48*folds-.67*across*ridge.z+.23*streaks);
    mist-=distant*(.29-.146*low+.04*spur);
    mist=clamp(mist,.075,.91);
    vec3 slope=mix(vec3(.006,.042,.125),vec3(.265,.478,.267),spur);
    wood=mix(wood,slope*(1.+.82*streaks),.61*distant);
    // On backlit ridges diffuse skylight still picks out the forest canopy.
    float bounce=smoothstep(-.18,.32,.82*valley+.63*folds+streaks);
    wood+=vec3(.062,.155,.095)*(bounce-.32)*(1.-glow)*min(1.,1.7*layer);
    vec3 air=mix(vec3(.29,.58,.785),vec3(.58,.807,.947),low*.82);
    air+=distant*vec3(.056,.03,.068);
    if(lightPeriod==1.){
     mist=min(.95,mist+.125*distant);
     air=mix(vec3(.54,.44,.65),vec3(.988,.668,.485),low*.82+.16*layer);
     wood=mix(wood*vec3(.90,.63,.96),vec3(.54,.245,.094),tips*.36);
    }
    if(lightPeriod==2.){
     air=mix(vec3(.32,.463,.577),vec3(.54,.66,.745),low);
     wood=mix(wood,vec3(.062,.137,.159),.34)*vec3(.75,.84,.98);
     mist=min(.93,mist*.86+.125+.09*low+.12*distant);
    }
    vec3 result=mix(wood,air,mist);
    // Sky light filters through the edge of the forest. Fade over a
    // wider angle behind open saddles, and leave the nearer crowns crisp.
    float openSky=smoothstep(.12,.88,.49+valley+.75*folds+.24*side);
    float reach=metres*(.0015+.008*layer);
    float fringe=1.-smoothstep(0.,reach*(.56+openSky),max(0.,cut));
    coverage*=1.-illustration*(.042+.32*layer)*(.5+.70*openSky)*fringe;
    result=mix(result,horizonLight*1.14,veil*layer*layer*illustration);
    if(illustration<.5){
     float luma=dot(result,vec3(.21,.72,.07));
     result=mix(result,vec3(luma),.31);
    }
    gl_FragColor=vec4(result,coverage);
    #include <colorspace_fragment>
   }
  `
 })
}
