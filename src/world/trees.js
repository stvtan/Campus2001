// Camphor and privet branchlets use cut-out leaves with a distinct tonal gradient on each spray.
// The separate generator leaves the placement of all other scenery unchanged.
let groveSeed=651785;
const groveRand=()=>((groveSeed=Math.imul(groveSeed,1664525)+1013904223>>>0)/4294967296);
const foliage=[];
// A spray is a handful of branching stems with alternating pairs of leaves.
// Its random stream must not perturb the historical placement or bark textures.
function summerSpray(n){
 const random=summerRandom(14753+n*749);
 return paint(512,512,c=>{
  const leaf=(x,y,a,L,b,t)=>{
   c.save();c.translate(x,y);c.rotate(a);
   const h=82+random()*20;
   c.fillStyle='hsl('+h+',39%,'+t+'%)';
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(.32*L,-1.6*b,.74*L,-.89*b,L,-.23*b);
   c.bezierCurveTo(.69*L,.32*b,.32*L,1.43*b,0,0);c.fill();
   c.fillStyle='rgba(255,252,164,'+(.08+random()*.13)+')';
   c.beginPath();c.moveTo(0,0);
   c.bezierCurveTo(.32*L,-1.6*b,.74*L,-.89*b,L,-.23*b);
   c.quadraticCurveTo(.5*L,-.30*b,0,0);c.fill();c.restore()
  };
  const stem=(x,y,angle,length,weight)=>{
   let a=angle;
   const count=Math.ceil(length/13),step=length/count;
   const tint=17+12*random();
   for(let i=0;i<count;i++){
    const v=i/count;
    a+=.23*(random()-.5)+.044*Math.cos(a);
    const X=x+Math.cos(a)*step,Y=y+Math.sin(a)*step;
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle='#554530';
    c.lineWidth=weight*(1-.66*v);c.stroke();
    if(v>.12||weight<2){
     for(let side of [-1,1]){
      if(random()<.20)continue;
      const size=(n===4?21:25)*(1.14-.39*v)*(.73+random()*.62);
      const bend=a+side*(.48+random()*.8);
      leaf(X,Y,bend,size,size*(.16+random()*.117),tint+v*11+random()*10)
     }
    }
    if(i===count-1)leaf(X,Y,a,18+16*random(),6,tint+14);
    x=X;y=Y
   }
  };
  for(let i=0;i<9;i++){
   const a=i*2.4+.43*random(),l=133+62*random();
   stem(256,265,a,l,3.2);
   for(let j=0;j<5;j++){
    const d=l*(.16+.163*j);
    stem(256+d*Math.cos(a),265+d*Math.sin(a),a+(j%2?1:-1)*(.6+.75*random()),45+random()*50,1.7)
   }
  }
 })
}
function summerRandom(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
// Local painterly ground cover, not a claim about specific plant species.
// One front-garden batch, tapered blades and the occasional pale seed head.
let summerGrass;
function edgeGrass(){
 const R=summerRandom(1426),points=[],colors=[],normals=[];
 function add(x,y,z,color,f){
  points.push(x,y,z);normals.push(.12,.97,.21);
  colors.push(color.r*f,color.g*f,color.b*f)
 }
 function tuft(x,z,size){
  const color=new T.Color().setHSL(.196+.066*R(),.47+.23*R(),.135+.083*R());
  for(let j=0;j<8;j++){
   const a=tw*R(),c=Math.cos(a),s=Math.sin(a),d=.086*R();
   const u=x+d*c,v=z+d*s;
   const w=.008+.018*R(),h=size*(.45+.64*R()),lean=h*(.2+.6*R());
   const X=u+c*lean,Z=v+s*lean;
   add(u-w*s,.339,v+w*c,color,.16);
   add(u+w*s,.339,v-w*c,color,.19);
   add(X,.34+h,Z,color,1.05+R()*.69);
   if(j===0&&R()<.31){
    const tip=new T.Color(0xf0d289);
    add(X-w*.36,.34+h,Z,tip,.45);add(X+w*.36,.34+h,Z+w*.46,tip,.64);
    add(X+.023*c,.38+h,Z+.023*s,tip,1)
   }
  }
 }
 for(const [x,z,w,d] of frontGardenBeds){
  const W=w/2-.18,D=d/2-.18;
  for(const s of [-1,1]){
   for(let t=-W;t<W;t+=.027+.073*R()){
    const f=.65+.25*Math.sin(t*4)+.1*Math.sin(11*t);
    tuft(x+t,z+s*(D-.23*R()),.05+.23*f*R())
   }
   for(let t=-D;t<D;t+=.037+.079*R())tuft(x+s*(W-.26*R()),z+t,.056+.15*R())
  }
  for(let j=0;j<w*d*4;j++)tuft(x+W*(R()*2-1),z+D*(R()*2-1),.076+R()*.19)
 }
 const g=new T.BufferGeometry();
 for(const [key,data] of [['position',points],['normal',normals],['color',colors]])
  g.setAttribute(key,new T.Float32BufferAttribute(data,3));
 const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  s.uniforms.breeze=summerTime;
  s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float bend=max(position.y-.34,0.);
   transformed.x+=bend*.27*sin(breeze*2.04-dot(position.xz,vec2(.96,.66)));
   transformed.z+=bend*.13*sin(breeze*3.11-position.z*1.42);
  `);
  // The blades represent two-sided leaf surfaces.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',
   '#include <normal_fragment_begin>\nnormal*=faceDirection;')
 };
 summerGrass=mesh(scene,g,m);
 summerGrass.castShadow=false
}
function leaves(n){
 if(foliage[n])return foliage[n];
 if(n<4)for(let i=0;i<13600;i++)rand();
 const R=groveRand,base=[88,82,66,98,88,113][n];
 let t=paint(512,512,(c,w,h)=>{
  function stick(x,y,X,Y,b,col){c.lineWidth=b;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
  for(let i=0;i<13;i++){
   let a=2.4*i+.42*R(),d=116+76*R(),dx=Math.cos(a),dy=Math.sin(a);
   stick(256,273,256+dx*d,256+dy*d,2.9,'#453e2c');
   let branchLight=(R()-.5)*10;
   for(let k=0;k<12;k++){
    let s=k%2?1:-1,l=30+d*(k/13),j=16+R()*38;
    let u=256+dx*l,v=256+dy*l,x=u+s*j*dy,y=v-s*j*dx;
    let lum=19+branchLight+6*R()+8*k/12+10*(1-y/512);
    stick(u,v,x,y,1.5,'#504732');
    for(let b=0;b<11;b++){
     let q=tw*R(),r=R()*44,X=x+Math.sin(q)*r,Y=y+Math.cos(q)*r;
     const length=n===5?18+24*R():11+18*R(),wid=length*(n===5?.055:n===4?.29:.13+.13*R());
     let hue=base-9+R()*20,sat=(n===5?18:25)+R()*18,L=lum+12*R()-4+Math.sin(q)*4;
     c.save();c.translate(X,Y);c.rotate(q+R()*.7);
     c.fillStyle='hsl('+hue+','+sat+'%,'+L+'%)';
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.34,-2.28*wid,length,0);
     c.quadraticCurveTo(length*.45,1.91*wid,0,0);c.fill();
     c.fillStyle='rgba(238,225,127,.118)';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(length*.34,-2*wid,length,0);c.fill();
     c.restore()
    }
   }
  }
 });
 let m=new T.MeshLambertMaterial({map:t,alphaTest:.321,side:T.DoubleSide,shadowSide:T.DoubleSide});
 m.userData.plant=true;
 m.userData.plain=t;
 m.userData.summer=n===5?t:summerSpray(n);
 foliage[n]=m;return m
}
// Tilted normals keep neighbouring clusters softly lit across their intersections.
const leafPlanes=new T.PlaneGeometry(1,1,2,2);
{
 let a=leafPlanes.attributes.position,b=leafPlanes.attributes.normal;
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i),z=.069-.255*(x*x+y*y);
  a.setZ(i,z);let n=new T.Vector3(1.31*x,.73+1.16*y,.73).normalize();b.setXYZ(i,n.x,n.y,n.z)
 }
}
function tuft(p,x,y,z,r,n,h=1){
 let R=groveRand;
 const spray={x,y,z,r,h:h*r,hue:(1+Math.sin(x+z*2.63+y*4.9))*.5};
 if(p.userData.crown)p.userData.crown.sprays.push(spray);
 rand();
 for(let i=0;i<5;i++){
  let a=i*2.4+x+.45*R(),d=i===4?0:r*(.21+.37*R()),v=i===4?.42:-.2+.46*R();
  let o=mesh(p,leafPlanes,leaves(n),x+d*Math.sin(a),y+h*v*r,z+d*Math.cos(a));
  o.userData.spray=spray;
  o.scale.set((1.77+R()*.35)*r,(1.77+R()*.33)*h*r,1.42*r);
  o.rotation.order='YXZ';o.rotation.y=a;o.rotation.x=i===4?-1.38:-.18-.58*R();o.rotation.z=1.42*R()-.71;
  if(i<4)rand()
 }
}
function bush(p,x,y,z,r){
 let n=Math.floor(rand()*4);
 if(y>2){leaves(n);tuft(p,x,y,z,r,4,.51)}
 else tuft(p,x,y,z,r,n,.72)
}
const groveWood=[];
function barkMap(white){
 if(groveWood[+white])return groveWood[+white];
 const R=groveRand;
 let t=paint(256,512,(c,w,h)=>{
  c.fillStyle=white?'#cecaba':'#635748';c.fillRect(0,0,w,h);
  for(let i=0;i<2300;i++){
   let x=w*R(),y=h*R(),l=6+R()*69;
   c.strokeStyle=R()>.5?'rgba(40,30,16,'+(white?.057:.098)+')':'rgba(235,223,196,'+(white?.058:.079)+')';
   c.lineWidth=.24+5*R()**3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6*R()-3,y+.5*l,x+4*R()-2,y+l);c.stroke()
  }
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#15160925');g.addColorStop(.77,'#49391f0d');g.addColorStop(1,'#3433209a');c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 let m=mapped(t);m.userData.plant=true;m.userData.bark=true;return groveWood[+white]=m
}
function twig(p,x,y,z,X,Y,Z,d,D){
 const axis=new T.Vector3(X-x,Y-y,Z-z);
 let o=cyl(p,(X+x)*.5,(Y+y)*.5,(Z+z)*.5,D,d,axis.length()+.008,barkMap(false),5);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize())
}
function tree(p,x,y,z,h,n=0,fan=1){
 const G=group(p,x,y,z),R=groveRand;
 G.userData.crown={sprays:[],x,y:y+h*.676,z,r:h*fan*.344,h:h*.326,hue:.5+.4*Math.sin(32*x+3.42*z)};
 if(z>9&&z<16&&x>-26&&x<9)courtCrowns.push(G.userData.crown);
 let L=h*.13,dx=h*(R()-.5)*.045,dz=h*(R()-.5)*.053;
 cyl(G,0,L/2,0,h*.021,h*.029,L,barkMap(true),11);
 twig(G,0,L-.04,0,dx,h*.39,dz,h*.021,h*.018);
 twig(G,dx,h*.38,dz,dx*.67,h*.75,dz*.87,h*.018,h*.006);
 for(let i=0;i<10;i++){
  let a=i*2.399963+rand()*.42,r=h*fan*(i<7?.15+rand()*.12:.08),X=Math.sin(a)*r,Z=Math.cos(a)*r,Y=(i<7?.53+.23*rand():.8+.1*rand())*h;
  Y+=h*.10*(R()-.4);X*=.9+.46*R();Z*=.9+.46*R();
  let H=Y*.62,m=X*.47+dx*.66,k=Z*.54+dz*.72,g=H+(Y-H)*(.21+.47*R());
  twig(G,dx*.9,H,dz*.94,m,g,k,h*.012,h*.008);
  twig(G,m,g,k,X,Y,Z,h*.008,h*.0023);
  let width=(.163+rand()*.081)*h*fan;
  tuft(G,X,Y,Z,width,(i%4===0?1:n),.91/fan);
  let u=m-Z*.44,v=k+X*.46,t=g+(Y-g)*.7;
  twig(G,m,g,k,u,t,v,h*.0055,h*.0021);
  let f=mesh(G,leafPlanes,leaves(n),u,t,v);f.userData.spray={x:u,y:t,z:v,r:width,h:width,hue:G.userData.crown.hue};f.scale.set(1.68*width,1.68*width,width);f.rotation.order='YXZ';f.rotation.set(-.39,a-.92,R()-.5)
 }
 shade(p,x,y+.016,z,h*.83,h*.71);
 shade(p,x,y+.017,z,1.44,1.27);
 if(y<.01||Math.abs(y-fieldRise)<.1)treePit(p,x,y,z,h)
}
function treePit(p,x,y,z,h){
 let g=group(p,x,y,z),r=h*.039+.147;
 let dirt=cyl(g,0,-.043,0,r,r,.112,0x493e2a,14);dirt.castShadow=false;
 for(let j=0;j<10;j++){
  let a=tw*j/10;
  let o=box(g,Math.sin(a)*r,.006,Math.cos(a)*r,r*.62,.045,.058,j%2?0x9e9586:0x8c887e,a);o.castShadow=false
 }
}
// Cycads and low masonry planters follow those visible in the 2010 courtyard photograph.
// Their exact original locations and sizes are estimates. The centreline stays clear.
function gardenAccents(p){
 const R=groveRand;
 function cutout(map,tint=false){
  let m=new T.MeshLambertMaterial({map,alphaTest:.33,side:T.DoubleSide,shadowSide:T.DoubleSide,vertexColors:tint});
  m.userData.plant=true;return m
 }
 const clayMap=[];
 function planterMat(stone){
  if(clayMap[+stone])return clayMap[+stone];
  let t=paint(512,160,(c,w,h)=>{
   let g=c.createLinearGradient(0,0,0,h);
   let shades=stone?['#675445','#9a8870','#b9a98b','#b3a082','#71634d']:['#562e21','#87503a','#a86346','#9a573c','#713721'];
   [0,.13,.38,.85,1].forEach((v,i)=>g.addColorStop(v,shades[i]));
   c.fillStyle=g;c.fillRect(0,0,w,h);
   for(let j=0;j<94;j++){
    c.strokeStyle=R()>.5?'rgba(250,236,181,.039)':'rgba(55,39,20,.071)';
    c.beginPath();let y=R()*h;c.moveTo(0,y);c.bezierCurveTo(w*.4,y+3*R(),w*.63,y-3*R(),w,y);c.stroke()
   }
   for(let i=0;i<7000;i++){
    c.fillStyle=R()>.5?'rgba(250,244,195,.133)':'rgba(35,28,23,.188)';
    c.fillRect(w*R(),h*R(),2*R()+.42,R()*1.69+.65)
   }
  });let m=mapped(t);m.userData.plant=true;return clayMap[+stone]=m
 }
 const needles=cutout(paint(192,512,(c,w,h)=>{
  c.fillStyle='#70673b';c.fillRect(92,0,8,h);
  for(let i=0;i<46;i++){
   let t=.075+i/51,len=12+78*Math.pow(Math.sin(t*pi),.77);
   for(let s of [-1,1]){
    let H=78+R()*17,L=19+12*R()+15*t;
    let X=96+s*len*(.74+.25*R()),Y=512-t*512;
    c.fillStyle='hsl('+H+',38%,'+L+'%)';c.beginPath();c.moveTo(96,Y+6);
    c.quadraticCurveTo(96+s*len*.39,Y,X,Y-32);c.quadraticCurveTo(96+s*len*.35,Y-13,96,Y-6);c.fill()
   }
  }
 }),true);
 function cycad(x,z,r,stone=true){
  let g=group(p,x,0,z);
  g.scale.setScalar(r);
  let warm=stone?0xb7a789:0x9e5b42,pale=stone?0xd0c1a6:0xbf7656;
  cyl(g,0,.036,0,.27,.28,.08,pale,24);
  cyl(g,0,.229,0,.345,.231,.34,planterMat(stone),36);
  cyl(g,0,.076,0,.249,.247,.015,0x68412f,24);
  cyl(g,0,.354,0,.338,.334,.015,stone?0x8d7f65:0x733827,24);
  cyl(g,0,.381,0,.353,.354,.044,pale,24);
  cyl(g,0,.426,0,.371,.371,.062,warm,24);
  cyl(g,0,.452,0,.343,.343,.023,0x362e1b,24);
  cyl(g,0,.56,0,.098,.128,.21,barkMap(false),9);
  for(let i=0;i<34;i++){
   let q=i/34,d=1.08-q*.82,L=(.79-.18*q)*(.81+.34*R()),a=2.4*i,tip=1.09+R()*.28;
   let geo=new T.PlaneGeometry(1,1,2,7),pos=geo.attributes.position,uv=geo.attributes.uv,color=[];
   for(let v=0;v<pos.count;v++){
    let t=uv.getY(v),u=uv.getX(v)-.5;
    let j=(1-t)*t*2,k=t*t;
    pos.setXYZ(v,u*L*.335+.074*k, .604+L*(j*(.65+.14*q)+k*(tip-d*1.39))+Math.abs(u)*.044, .043+L*(j*.34+k*d));
    let m=.26+.44*q+.26*t+.34*R();color.push(m,m,m);
   }
   geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.computeVertexNormals();
   let o=mesh(g,geo,needles);o.rotation.y=a;
  }
  shade(p,x,.0005,z,r*1.46,r*1.23);
  shade(p,x,.0007,z,r*1.17,r*1.06);
  lifeBounds.push([x,z,.37*r+.16,0,2.5])
 }
 for(let s of [-1,1]){
  let [x,z]=musicCoord(2.47*s,5.52);
  cycad(x,z,s===1?.987:1.05)
 }
 cycad(14.28,10.50,1.087,false);cycad(8.43,10.66,1.08,false);
 // Wandering stems and pendant racemes under the red-column pergola.
 const climber=cutout(paint(256,512,(c,w,h)=>{
  for(let i=0;i<5;i++){
   let a=34+i*47,b=R()*6,L=200+R()*257;
   let p=y=>a+11*Math.sin(.031*y+b)+8*Math.sin(.067*y+b);
   for(let j=0;j<L;j+=17){
    let x=p(j),s=R()>.5?1:-1,k=.7+.5*R();
    c.lineWidth=2.7;c.strokeStyle='#584535';c.beginPath();c.moveTo(x,j);c.lineTo(p(j+17),j+17);c.stroke();
    c.save();c.translate(x,j);c.rotate(.94*s*(.57+R()));c.scale(k,k);
    c.fillStyle='hsl('+(76+R()*27)+',38%,'+(22+17*R()+j*.027)+'%)';
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(14,-7,21,9,0,36);c.bezierCurveTo(-21,9,-14,-7,0,0);c.fill();
    c.fillStyle='#ecedb02b';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(14,-7,21,9,0,36);c.fill();
    c.restore()
   }
  }
 }));
 // Only tendrils hanging from the top are free to move. The stems
 // trained around the columns remain attached to their supports.
 climber.onBeforeCompile=s=>{
  s.uniforms.breeze=summerTime;s.uniforms.illustration=illustrated;
  s.vertexShader='uniform float breeze,illustration; varying float trailing;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   trailing=illustration*step(2.34,position.y)*smoothstep(10.12,10.35,position.z);
   float flex=trailing*(1.-uv.y);
   transformed.x+=.069*flex*sin(breeze*2.12-position.x*.93);
   transformed.z+=.039*flex*sin(breeze*1.77-position.x*1.28);
  `);
  s.fragmentShader='varying float trailing;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=mix(outgoingLight,vec3(.033,.14,.061)+
      vec3(.54,.58,.12)*smoothstep(.09,.57,diffuseColor.g),trailing*.61);
    #include <opaque_fragment>
  `)
 };
 for(let i=0;i<46;i++){
  const d=.33+R()*.61,x=8.1+i*.15,z=10.31+R()*.19;
  let o=card(p,x,3.34-d*.46,z,.26+R()*.34,d,climber,.48-R());
  o.rotation.z=.38*(R()-.5)
 }
 for(let i=0;i<8;i++){
  let d=.36+R()*.84;
  let o=card(p,14.96+R()*.23,3.34-d*.46,7.25+i*.403,.31+R()*.32,d,climber,pi/2+.88*(R()-.5));
  o.rotation.z=.28*(R()-.5)
 }
 for(let x of [8.5,11.6,14.7]){
  for(let j=1;j<11;j++){
   let t=j*.301,s=t-.301;
   twig(p,x+.209*Math.sin(3*s),s+.066,9.95+.197*Math.cos(3*s),x+.209*Math.sin(3*t),t+.065,9.95+.197*Math.cos(3*t),.023,.021);
   if(j>4&&(x===14.7||R()<.68)) {
    let o=card(p,x+.234*Math.sin(3*t),t-.072,9.95+.243*Math.cos(3*t),.207,.46,climber,3*t);
    o.rotation.z=R()-.5
   }
  }
 }
 // Dry leaves settle under trees, beside the trellis and at the edges of the paving.
 const pos=[],cols=[],indices=[],uv=[];
 function scatter(x,z,N,spread,y){
  for(let i=0;i<N;i++){
   let s=R()*tw,r=.19+spread*R()**1.72,X=x+Math.cos(s)*r,Z=z+Math.sin(s)*r;
   let t=R()*tw,si=Math.sin(t),co=Math.cos(t),d=.020+R()*.039,w=d*(.25+.21*R());
   let color=new T.Color([0x937440,0x7e692f,0x968353,0x725b37,0xae8d48,0x6c7236,0xb7a269][Math.floor(R()*7)]);
   for(let b of [0,1]){
    let u=pos.length/3;
    for(let [a,v,k] of [[0,-d,0],[-w,-.1*d,.001],[0,.11*d,.007],[w,-.16*d,.002],[0,.92*d,.005],[-.66*w,.54*d,.002],[.77*w,.49*d,.003],[.29*w,-.9*d,.001]]){
     pos.push(X+co*a+si*v+.006*b,y+(k+.003)*b,Z-si*a+co*v-.007*b);
     let f=b?(k>.004?1.13:.89):.33;cols.push(color.r*f,color.g*f,color.b*f);uv.push(0,0);
    }
    indices.push(u,u+1,u+2,u+2,u+1,u+5,u+2,u+5,u+4,u+2,u+4,u+6,u+2,u+6,u+3,u,u+2,u+7,u+7,u+2,u+3)
   }
  }
 }
 for(let [x,z,r] of lifeBounds)if(z>-22&&z<30)scatter(x,z,23,3.27,-.008);
 for(let x=7.75;x<=24.81;x+=1.2)scatter(x,10.41,8,2.05,-.008);
 for(let [x,z,N,S] of [[27.8,7.58,27,3.16],[30.14,12.3,24,3.76],[33,15,32,3.88],[19.71,19.37,31,4.15]])scatter(x,z,N,S,-.008);
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
 m.userData.plant=true;mesh(p,g,m).castShadow=false;
}
// Obstructions use eye height to separate exterior, stepped seating and upper galleries.
const lifeBounds=[],lifeBeds=[];
function lifeBlocked(x,z,y=1.68){
 if(y-fieldY(x,z)<3)for(let b of lifeBeds)if(x>b[0]&&x<b[1]&&z>b[2]&&z<b[3])return true;
 for(let a of haveActors?lifeBounds:lifeBounds.slice(0,actorStart))if(Math.abs(x-a[0])<a[2]&&y>a[3]&&y<a[4]&&(x-a[0])**2+(z-a[1])**2<a[2]*a[2])return true;
 return false
}
function flora(){
 const p=group(scene),old=seed0;seed0=19920901;
 lifeBounds.length=lifeBeds.length=0;
 function plant(x,z,h,n=0,y=0,fan=1){
   y+=fieldY(x,z);tree(p,x,y,z,h,n,fan);
   lifeBounds.push([x,z,.23+h*.033,y-.2,y+h*.52+1])
 }
 function row(x,z,x1,z1,N,y=.52,r=.62){
  for(let j=0;j<N;j++){let t=j/(N-1);bush(p,x+(x1-x)*t+.17*rand(),y+rand()*.08,z+(z1-z)*t+rand()*.18,r*(.76+rand()*.43))}
 }
 function bed(x1,x2,z1,z2){lifeBeds.push([x1-.2,x2+.2,z1-.2,z2+.2])}
 // Keep established tree spacing and the random sequence beyond this avenue.
 // The solid beds are continuous past the north crossing, including both infills.
 for(const [a,b] of avenueBeds)bed(6.95,8.35,a,b);
 const avenueSeed=seed0;
 plant(7.30,-140,5.52,1,.34,.85);
 row(7.29,guardRoom.front+.8,7.29,-135.6,10,fieldRise+.59,.59);
 row(7.29,-116.6,7.29,-113.4,4,fieldRise+.59,.59);
 seed0=avenueSeed;
 for(const [a,b] of [[-135,-117],[-113,avenueBeds[0][1]],...avenueBeds.slice(1)]){
   let n=Math.ceil((b-a)/6.95);
   for(let i=0;i<n;i++)plant(7.30,a+(i+.5)*(b-a)/n,5.1+rand()*1.49,i%3,.34,.91);
   row(7.29,a+.6,7.29,b-.6,Math.ceil((b-a)/1.09),fieldRise+.59,.59)
 }
 for(let z of [-127,-120,-103,-95])plant(17.52,z,6.24+rand()*1.91,3);
 for(let z of [-77,-68.5,-60.4,-52,-45.9])plant(48.86,z,6.8+rand()*1.7,0);
 for(let x of [24,29.9,42.7])plant(x,-88.72,4.71+rand(),1,0,.82);
 bed(23,41,-47.5,-44.5);
 for(let x of [24.1,29.4,34.3,39.4])plant(x,-46,6.3+rand()*1.22,0,.34);
 row(23.46,-45.35,40.3,-45.35,24,fieldRise+.71,.81);
 for(let x of [-46,-38,-31,-23,-15,-8,.2,26,19])plant(x,-149.93+rand()*.47,5.96+rand()*2.8,3);
 for(let z of [-133,-116,-104,-69,-45])plant(-54.23,z,7.2+rand()*1.7,3);
 for(let x of [-49,-44.7,-35,-28,-21])plant(x,-27.62,4.88+rand()*1.5,0);
 for(let [x,z] of [[-31,-15],[-23,-14],[-12,-15],[30.58,-37],[29.92,-40.4],[46,-37],[46,-14],[46,-4],[45.9,1.1],[39,14],[30,19]])plant(x,z,6+rand()*1.4,1);
 // The two front garden beds frame the uninterrupted view from the road.
 for(const [x,z,w,d] of frontGardenBeds)bed(x-w/2,x+w/2,z-d/2,z+d/2);
 plant(-21.55,12.4,7.32,1,.34);plant(-16,12,6.45,0,.34);
 row(-23.5,14.04,-14.6,14.04,12,.72,.83);
 row(-23.5,10.78,-14.6,10.78,12,.72,.78);
 plant(5.82,14.18,3.49,3,.34,.81);
 row(4.77,14.97,6.67,14.97,4,.77,.8);
 row(4.77,12.98,6.67,12.98,4,.77,.71);
 plant(-7.52,12.22,6.62,3,0,.68);
 for(let x of [-37.3,-30.4,-24.9,-19.1,18.1,24.8,31.3,40]){
   let z=35+Math.max(0,-x-4)*.35;
   plant(x,z-10.02,6.87+rand()*1.34,3)
 }
 for(let x of [-34.4,-24,-14.9,16.5,27.6,37.2])plant(x,42.2+Math.max(0,-x-4)*.35,7.1+rand()*1.6,0);
 // Low greenery and blue seats along the field-facing gallery, as in the early school photos.
 // Keep the low walk continuous around both ends of the retaining wall.
 // Turn the west part of the long bed along the court fence, above the walk.
 const bx=southApron.x-.93,bz=returnZ-2.93;
 box(p,bx,fieldRise+.158,bz,.99,.326,5.06,0xa7a393);
 box(p,bx,fieldRise+.329,bz,.85,.035,4.92,0x6e7749);
 row(bx-.08,bz-2.16,bx-.08,bz+2.13,9,fieldRise+.826,.866);
 bed(bx-.51,bx+.51,bz-2.53,bz+2.53);
 for(const [l,r,z] of [[8.61,10.8,-29.13],[15.6,20.3,-29.13],[-7.85,-3.7,returnZ-.83]]){
  const y=fieldY((l+r)*.5,z);
  box(p,(l+r)*.5,y+.158,z,r-l,.326,.99,0xa7a393);box(p,(l+r)*.5,y+.329,z,r-l-.14,.035,.85,0x6e7749);
  row(l+.37,z-.15,r-.4,z-.15,Math.ceil((r-l)/.57),y+.826,.866);bed(l,r,z-.51,z+.51);
 }
 for(const [x,z] of [[bx,bz],[9.69,-29.12],[17.8,-29.12]])plant(x,z,3.38+rand()*.52,3,.34,.66);
 for(let x of [11.49,12.09,12.69,13.29,13.89,14.49,15.09]){
  box(p,x,.461,-29.45,.56,.083,.49,0x538495);box(p,x,.71,-29.23,.55,.434,.075,0x6296ac).rotation.x=.14;
  for(let s of [-.17,.17])box(p,x+s,.23,-29.45,.046,.463,.07,steel)
 }
 bed(11.24,15.36,-29.71,-29.17);
 for(let [x,z,h] of [[40.7,16.6,8.53],[33.8,15.75,8.88],[-48.4,34.55,7.69]]){
   cyl(p,x,h*.38,z,.074,.166,h*.76,0x654434,9);lifeBounds.push([x,z,.44,0,h]);
   for(let k=0;k<8;k++){
    let y=1.61+(h-1.61)*k/8,r=(8-k)*.219+.23;
    let con=group(p,x,y,z);for(let i=0;i<4;i++){let m=mesh(con,leafPlanes,leaves(5),0,.61,0);m.scale.set(r*1.84,1.86,.3);m.rotation.set(-.25,i*.79+k*.54,.24)}
    for(let i=0;i<7;i++){let a=tw*i/7+k*.56;tuft(p,x+.68*r*Math.sin(a),y+.114,z+.68*r*Math.cos(a),r*.59,5,.63)}
   }
   shade(p,x,.012,z,6.52,5.1)
 }
 gardenAccents(p);stoneBowls(p);
 // Two small crowns along the classroom flank, clear of both walking routes.
 // The aerial establishes the planting strip, not its exact species or count.
 for(const [x,z,h] of [[28.12,-.31,5.84],[25.44,3.64,4.78]]){
  cyl(p,x,.154,z,1.03,1.12,.31,0x9b8d76,16);
  cyl(p,x,.316,z,.951,.95,.024,0x637543,16);
  lifeBounds.push([x,z,1.29,-.2,.34+2.03]);
  plant(x,z,h,1,.32,.82);
  for(let j=0;j<6;j++)bush(p,x+.65*Math.cos(j*tw/6),.53,z+.65*Math.sin(j*tw/6),.51)
 }
 seed0=old;
}
let actorStart=0, haveActors=true;
