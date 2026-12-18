// Colour bands follow the curved paving in the courtyard photograph of May 2014.
function courtyardPavers(p){
 const w=48,d=24.44,x0=-12,z0=2.06;
 let seed=12389;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const tiles=paint(2560,1280,(c,W,D)=>{
  c.scale(W/w,D/d);c.translate(-x0,-z0);
  c.fillStyle='#807568';c.fillRect(-12,2,49,26);
  const edge=(x)=>15.9+3.8*Math.sin((x-14)*.131+2.57);
  function run(path,f){
   for(let j=0;j<=160;j++){
    let x=-13+j*.32,y=f(x);
    if(!j) path.moveTo(x,y);else path.lineTo(x,y);
   }
  }
  let side=x=>edge(x)-1.95,far=x=>edge(x)+1.95;
  let bands=[new Path2D(),new Path2D()];
  run(bands[0],side);run(bands[1],far);
  let strip=new Path2D(bands[0]);for(let j=160;j>=0;j--){let x=-13+j*.32;strip.lineTo(x,far(x))}
  strip.closePath();
  // Small staggered brick units, desaturated by weathering.
  const courses=(base,a,b,c0,e,f)=>{
   c.fillStyle=base;c.fillRect(-12,2,49,25);
   let shades=Array.from({length:20},(_,i)=>'rgb('+(a+i)+','+(b+i)+','+(c0+i)+')');
   for(let j=0;j<25/f;j++)for(let i=-1;i<49/e;i++){
    let x=-12+(i+.5*(j%2))*e,y=2+j*f;
    c.fillStyle=shades[Math.floor(R()*20)];c.fillRect(x,y,e-.012,f-.012);
    c.fillStyle='rgba(236,228,206,.18)';c.fillRect(x,y,e-.012,.013);
   }
  };
  courses('#7f7867',175,164,126,.255,.134);
  c.save();c.clip(strip);courses('#8d7061',188,138,112,.244,.119);c.restore();
  for(let path of bands){
   c.lineWidth=.13;c.strokeStyle='#87816e';c.stroke(path);
   c.lineWidth=.102;c.strokeStyle='#e2dcca';c.stroke(path)
  }
  c.save();c.beginPath();c.rect(7.5,5.82,17.7,5.42);c.clip();
  courses('#886757',158,88,67,.212,.107);c.restore();
  c.fillStyle='#554e43';c.fillRect(7.48,11.24,17.76,.43);
  for(let i=0;i<5500;i++){
   c.fillStyle=['#312e25','#89806f','#d0c5af','#afa295','#736859'][i%5];
   c.beginPath();c.ellipse(7.49+17.75*R(),11.27+R()*.37,.019+.015*R(),.014+.014*R(),R()*pi,0,tw);c.fill()
  }
  c.fillStyle='#c4b59c';c.fillRect(7.48,11.21,17.76,.034);c.fillRect(7.48,11.66,17.76,.044)
 });
 const m=mapped(tiles,{bumpMap:tiles,bumpScale:.006,roughness:.83});m.userData.gravel=true;
 floor(p,x0+w/2,-.004,z0+d/2,w,d,m).userData.noBounce=true
}
function stoneBowls(p){
 let seed=556;
 const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const points=[[.324,.006],[.32,.061],[.275,.093],[.225,.132],[.155,.22],[.16,.28],[.21,.298],[.216,.34],[.206,.382],[.28,.41],[.38,.48],[.446,.535],[.452,.601],[.461,.619],[.45,.646],[.398,.644],[.387,.601]];
 const bowl=new T.LatheGeometry(points.map(([u,v])=>new T.Vector2(u,v)),48);
 const stem=new T.SphereGeometry(1,7,4),rose=new T.IcosahedronGeometry(1,0);
 for(let [x,z] of [[11.58,10.74],[14.74,10.74],[17.84,10.74],[20.9,10.74]]){
  let g=group(p,x,0,z);
  mesh(g,bowl,0xcabb9d);cyl(g,0,.593,0,.404,.36,.033,0x463b25,24);
  for(let j=0;j<24;j++){
   let t=tw*j/24;
   mesh(g,stem,0xb2a48a,.356*Math.sin(t),.473,.356*Math.cos(t)).scale.set(.052,.07,.053)
  }
  mesh(g,stem,0x315225,0,.632,0).scale.set(.44,.27,.44);
  for(let j=0;j<62;j++){
   let a=2.39996*j,r=Math.sqrt((j+1)/65),u=r*Math.sin(a),v=r*Math.cos(a),y=.621+.277*Math.sqrt(1-r*r)+.068*R();
   mesh(g,stem,[0x416027,0x2b451e,0x425424][j%3],.419*u,y-.045,.419*v).scale.set(.089,.074,.087);
   if(R()<.68)mesh(g,rose,[0xbb1f15,0xce2c11,0xe24226,0x941e17][j%4],.465*u,y+.019,.465*v).scale.set(.052,.047,.051)
  }
  lifeBounds.push([x,z,.641,0,2.4]);shade(p,x,.001,z,1.32,1.09)
 }
}

// The two vertical routes branch off the south arcade. Dimensions in metres.
let galleryPaving;
function hallStone(){
 if(!galleryPaving){
  let old=seed0;seed0=4517;
  galleryPaving=brick('#c5c5c1','#93928d',4,4,2.40,17);
  galleryPaving.roughness=.604;
  galleryPaving.bumpMap=galleryPaving.map;galleryPaving.bumpScale=.0018;
  seed0=old
 }
 return galleryPaving
}
function frontDoor(p,x,y,z,f,j){
 const g=group(p,x,y,z);
 box(g,0,1.235,0,1.3,2.47,.13,0x3a4641);
 box(g,0,1.188,.069,1.13,2.37,.052,0x48625c);
 box(g,0,1.776,.109,.87,.8,.035,0x29393b);
 box(g,0,1.78,.132,.891,.041,.035,0xabc1ac);
 box(g,0,1.78,.132,.038,.78,.035,0xabc1ac);
 box(g,0,.576,.10,.873,.87,.022,0x3c544e);
 box(g,-.435,.94,.123,.061,.204,.051,0xa8a295);cyl(g,-.435,.959,.189,.046,.046,.077,0xb69970,9).rotation.x=pi/2
}
// The forecourt flight is the V24 estimate. The photographed long flight faces the basketball courts.
// Positive run points out of the building. The last tread meets the lower paving.
const forecourt={level:.60,count:4,run:.318,edge:3.698,inner:-4.29,innerCount:3};
const portal={level:.45,count:3,run:.36,edge:11.14};
// Both the west-facing side steps and the walking surface use these limits.
const officeSteps={edge:-1.62,run:.33,rise:.15,
 sections:[[-7.80,-5.46,3,.15],[-11.735,-7.80,4,0]]};
function officeTread(i){return forecourt.level-i*officeSteps.rise}
function treadTop(flight,i){return flight.level*(1-i/flight.count)}
function buildFoyer(p){
 const old=seed0;seed0=11092001;
 const stone=hallStone(),base=0x737268,edge=0x9d9488,wood=joinery().glaze,moss=0xb2bfac,iron=0x576760,
 lamp=new T.MeshBasicMaterial({color:0xfff7dc}),shell=0xe5e1d3;
 const b=(l,r,n,s,y,h,c)=>box(p,(l+r)*.5,y,(n+s)*.5,r-l,h,s-n,c);
 function slab(l,r,n,s,top,th=.151){return b(l,r,n,s,top-th/2,th,stone)}
 function tread(l,r,n,s,top,th=top,north=false){
  slab(l,r,n,s,top,th);
  const z=north?n:s,u=north?1:-1;
  b(l+.003,r-.003,z-.017,z+.017,top-.041,.061,edge);
  for(let i of [.044,.072])box(p,(l+r)/2,top+.002,z+i*u,r-l-.085,.005,.012,base)
 }
 const high=forecourt.level,lobby=portal.level;
 // Three broad, shallow steps under the entrance canopy.
 for(let i=0;i<portal.count;i++){
  const z=portal.edge+i*portal.run,w=3.62+.14*i;
  tread(-w,w,i?z:7.76,z+portal.run,treadTop(portal,i))
 }
 slab(-2.424,2.37,4.69,7.76,lobby,lobby);
 slab(-2.424,10.84,3.698,4.69,lobby,lobby);
 slab(-1.62,5.12,-.70,3.698,lobby,lobby);
 slab(.86,5.12,-1.50,-.70,lobby,lobby);
 tread(-1.62,.86,-1.03,-.70,(lobby+.60)/2);
 tread(-1.62,.86,-1.36,-1.03,.60);
 slab(-2.95,.86,-5.46,-1.36,.60,.455);
 // Continuous raised walk alongside the office, with the existing upper link above.
 slab(-1.62,.86,-16.16,-5.46,.60,.60);
 // Steps face the west courtyard. Close to the gallery the pavement is already 15 cm higher.
 for(const [n,s,num,foot] of officeSteps.sections){
  const {edge:start,run}=officeSteps;
  for(let i=0;i<num;i++){
   const x=start-(i+1)*run,y=officeTread(i);
   slab(x,x+run,n,s,y,y-foot);
   box(p,x-.002,y-.029,(s+n)/2,.023,.05,s-n-.006,edge);
   for(const dx of [.035,.064])box(p,x+dx,y+.002,(s+n)/2,.012,.004,s-n-.055,base)
  }
 }
 // Landing at the courtyard post. Leave the central line clear for through traffic.
 slab(-2.94,-1.62,-16.16,-11.735,.6,.60);
 for(let i=0;i<3;i++){
   const z=-16.16-i*.338;
   tread(-2.58,.86,z-.338,z,.60-.15*i,.45-.15*i,true)
 }
 // Low terrazzo guard on the exposed section after the opening.
 box(p,-2.81,.995,-14.18,.16,.79,3.86,0xb2bfac);
 box(p,-2.81,1.409,-14.18,.191,.056,3.87,0x70877c);
 for(let z of [-12.28,-13.55,-14.84,-16.06])cyl(p,-2.81,1.542,z,.019,.019,.245,iron,10);
 rod(p,-2.81,1.674,-12.23,-2.81,1.674,-16.10,.029,iron);
 for(const z of [-6.38,-9.81,-13.84]){
  box(p,-.43,3.418,z,1.22,.09,.20,0xa8ada3);
  for(let d of [-.052,.052])rod(p,-.99,3.36,z+d,.13,3.36,z+d,.022,lamp,10)
 }
 for(let z of [-7.82,-11.97,-15.98])box(p,-.35,3.425,z,5.17,.226,.235,0xd9d7cb);
 slab(-2.95,-1.62,-1.36,1.25,.6,.45);
 // One rise from the portal to the front gallery, flush with the office walk.
 slab(-28,-1.62,1.25,forecourt.edge,high,high);
 for(const d of [.04,.07])box(p,-1.62-d,high+.002,2.47,.013,.005,2.33,base);
 slab(-12,-8,forecourt.inner,1.25,high,high);
 for(let i=0;i<forecourt.innerCount;i++){
  const z=forecourt.inner-i*forecourt.run,t=high-(high-.15)*i/forecourt.innerCount;
  tread(-12,-8,z-forecourt.run,z,t,t-.15,true)
 }
 // The parapet starts on the raised landing, clear of its exposed stone edge.
 b(-1.75,-1.62,-5.46,1.25,(high+1.195)/2,1.195-high,0xd3cfc2);
 b(-1.77,-1.60,-5.46,1.25,1.22,.05,base);
 for(let j=0;j<7;j++)cyl(p,-1.68,1.46,1.19-1.08*j,.023,.023,.46,iron,10);
 for(let y of [1.38,1.63])rod(p,-1.68,y,1.21,-1.68,y,-5.34,.033,iron);
 slab(5.12,10.84,.30,3.698,lobby,lobby);
 for(let i=0;i<3;i++){
  tread(6.965,10.84,4.69+i*.34,5.03+i*.34,treadTop(portal,i));
  slab(10.84+i*.34,11.18+i*.34,1.45,4.69,treadTop(portal,i),treadTop(portal,i))
 }
 for(let [x,z,w,d] of [[2.436,7.86,.17,.42],[4.05,2.74,.58,.58]]){
  box(p,x,1.97,z,w,3.161,d,0xe8e5dd);
  for(let yy of [.92,1.65,2.35])box(p,x,yy,z,w+.003,.009,d+.003,0xbab9b0);
  for(let [y,h,m] of [[.477,.17,base],[1.41,.03,0xb1b5ab],[3.23,.139,0x353b3b],[3.41,.092,0xebe8df]])box(p,x,y,z,w+.021,h,d+.021,m)
 }
 for(let [a,y] of [[.72,3.445],[.85,3.493]])box(p,4.05,y,2.74,a,.053,a,0xeeeae2);
 // Narrow planted strip along the garden passage. Two shallow steps to the rear walk.
 slab(5.12,7.85,-.37,.30,lobby,lobby);
 tread(5.12,7.85,-.69,-.37,.30,.15,true);
 box(p,7.405,.36,-2.52,.84,.42,3.66,0xd1cfc0);
 box(p,7.405,.573,-2.52,.73,.029,3.55,0x615b48);
 tree(p,7.32,.59,-1.82,2.44,0,.91);
 for(let z of [-.99,-1.74,-2.43,-3.1,-3.85])bush(p,7.34,.80,z,.38);
 box(p,7.0,.575,-2.85,.47,.106,1.83,0xa6a294);
 for(let z of [-2.16,-3.54])box(p,7,.34,z,.32,.38,.21,0x9b998e);
 box(p,9.31,.565,.72,2.72,.35,.76,0xbfbdae);
 for(let x of [8.3,8.93,9.57,10.21])bush(p,x,.855,.73,.35);
 tree(p,9.37,.75,.69,2.68,1,.85);
 tree(p,6.34,.02,-9.14,5.3,1,.97);
 cyl(p,4.07,.64,3.50,.24,.181,.49,0x776450,20);
 cyl(p,4.07,.887,3.50,.225,.225,.025,0x554f38,20);
 tree(p,4.07,.88,3.50,2.04,0,1.17);
 tree(p,6.35,.02,8.52,4.94,0,1.03);
 for(let x of [5.82,6.51,7.01])bush(p,x,.36,8.72,.55);
 // Corridor wall on the far side of the left branch.
 // The floor and the adjacent classroom plinth meet at -2.95. Neither
 // continues up into the end of this wall beside the office steps.
 b(-3.065,-2.861,-5.46,1.237,(high+3.625)/2,3.625-high,shell);
 // Keep the three return mouldings between the plinth and the top rail.
 b(-2.861,-2.835,-5.46,1.237,1.192,.951,moss);
 b(-2.861,-2.814,-5.46,1.237,1.691,.047,iron);
 b(-2.861,-2.811,-5.46,1.237,.65825,.1165,base);
 const notice=(x,y,z,angle,title,w)=>{
  const q=group(p,x,y,z,angle);
  box(q,0,0,0,w,1.127,.083,wood);box(q,0,0,.04,w-.105,1.04,.05,0x345351);
  const ink=['#635d55','#6f6359','#595752'];
  let t=paint(768,330,(c,W,D)=>{
   c.fillStyle='#345351';c.fillRect(0,0,W,D);c.textAlign='center';c.font='bold 32px '+schoolType.song;
   c.fillStyle='#fae7bc';c.fillText(title,W/2,46);
   for(let i=0;i<4;i++){
    let x=25+i*183;c.fillStyle=['#eee4cd','#faf5dd','#eadfcb','#e6e7dc'][i];
    c.fillRect(x,71,162,232);c.fillStyle='#ae4a37';c.fillRect(x+31,92,100,7);
    for(let k=0;k<16;k++){
     c.fillStyle=ink[i%3];c.fillRect(x+(k%6?16:26),116+k*10,119-rand()*(k%6===5?86:13),2.5)
    }
   }
  });
  card(q,0,0,.068,w-.136,.973,mapped(t))
 };
 notice(-2.753,2.174,-1.713,pi/2,'校 园 简 讯',2.607);
 // The entrance to the gallery must remain visibly open from the yard.
 const signal=(x,z,y,name,rot,w=1.17)=>{
  const q=group(p,x,y,z,rot);
  box(q,0,0,0,w+.051,.339,.065,0x8d8c76);
  label(q,0,0,.037,w,.294,name,'#244d4a','#ffefc9');
 };
 signal(-2.075,1.309,3.039,'←  楼 梯',0,1.159);
 b(-2.96,-1.51,1.049,1.265,3.358,.498,shell);
 b(-2.774,-1.375,1.191,1.296,3.017,.381,shell);
 for(let f=0;f<=4;f++){
  let yy=frontSurface(f),ceil=(f+1)*H-.097;
  if(!f)for(let [x,s] of [[-12,1],[-8,-1]]){
   box(p,x+.066*s,yy+.087,-2.114,.135,1.82,6.71,moss);
   box(p,x+.087*s,yy+1.01,-2.11,.142,.055,6.71,iron)
  }
  if(f){
   // The visible finish sits on an opaque 230 mm slab. Having both cast
   // into the campus-scale shadow map caused stripes along sunlit floors.
   floor(p,-13.95,yy+.009,2.455,27.9,2.39,stone);

   
  }
  for(let x of [-20,-14,-8]){
   box(p,x,ceil-.102,2.407,.21,.226,2.467,0xd1cfbe);
   box(p,x+.95,ceil-.105,2.453,1.16,.108,.218,0xc9c8bb);
   box(p,x+.95,ceil-.167,2.453,1.02,.041,.158,lamp)
  }
  if(!f)for(let z of [-3.9,-.36])box(p,-10,ceil-.146,z,1.3,.09,.218,lamp);
  let nm=['一','二','三','四','五'][f];
  if(!f)signal(-10,1.38,ceil-.286,'内 院  ↑',0,1.02);
  if(!f)for(let x of [-12,-8])box(p,x,ceil-.21,1.218,.28,.43,.168,0xc2c6b8);
  if(!f)box(p,-10,ceil-.19,1.204,4.003,.383,.089,ivory)
 }
 // Stone facing and railings either side of the open cross-passage.
 for(let [a,e] of [[-27.8,-11.68],[-8.33,-5.42]]){
  let z=3.573;
  b(a,e,z-.128,z+.148,high+.11,.22,westFin.stone);
  b(a,e,z-.16,z+.17,high+.24,.055,0xb3b1a2);
  for(let h of [.47,.69,.91])rod(p,a,high+h,z,e,high+h,z,.028,iron);
  for(let i=0;i<=Math.ceil(e-a);i++)cyl(p,a+(e-a)*i/Math.ceil(e-a),high+.59,z,.024,.024,.69,iron,9)
 }
 const {edge:topZ,count,run}=forecourt,offset=1.673,cheek=.225,clear=offset-cheek/2;
 for(let i=0;i<count;i++){
  const z=topZ+i*run;
  tread(-10-clear,-10+clear,z,z+run,treadTop(forecourt,i))
 }
 for(const side of [-1,1]){
  const x=-10+offset*side,len=count*run;
  // Side walls follow the stringer. Metal rails meet the horizontal return.
  const wall=box(p,x,0,topZ+len/2,cheek,1,len,westFin.stone);
  wall.geometry=cube.clone();
  const v=wall.geometry.attributes.position;
  for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)>0?.34+high*(.5-v.getZ(i)):0);
  wall.geometry.computeVertexNormals();
  for(let j=0;j<=count;j++){
   let z=topZ+j*run,y=high*(1-j/count);
   cyl(p,x,y+.626,z,.026,.026,.585,iron,9)
  }
  for(let h of [.47,.69,.91])rod(p,x,high+h,topZ,x,h,topZ+len,.029,iron)
 }
 const plaster=new T.MeshStandardMaterial({color:0xf6f5ed,roughness:.79,emissive:0x565653,emissiveIntensity:.42});
 b(-2.458,2.37,3.698,7.768,3.598,.143,plaster);
 b(2.37,6.96,3.698,4.69,3.598,.143,plaster);
 b(-2.46,6.96,-1.38,3.698,3.598,.143,plaster);
 for(let x=-1.9;x<5.9;x+=.77){
  let edgeZ=x<2.37?7.73:4.69;
  box(p,x,3.524,(edgeZ-1.37)/2,.009,.009,edgeZ+1.37,0xc3c2b9)
 }
 for(let x of [-1.16,.38,1.92,3.46,5.0])for(let z of [-.57,1.24,3.12,5.02,6.88]){
  if(z>4.69&&x>2.37)continue;
  cyl(p,x,3.516,z,.073,.073,.017,0xe4e2d7,16);
  cyl(p,x,3.504,z,.057,.057,.012,lamp,16)
 }
 for(let i=0;i<3;i++)box(p,2.955,3.41+.043*i,-1.33+.086*i,4.3,.065,.186,plaster);
 for(let z of [-1.47,-3.55,-5.40]){
  box(p,-1,3.479,z,3.72,.211,.219,shell)
 }
 for(let z of [-2.85,-4.68]){
  box(p,-.34,3.481,z,1.401,.093,.257,0xbcb6a8);
  for(let d of [-.067,.067])cyl(p,-.34,3.426,z+d,.033,.033,1.326,lamp,9).rotation.z=pi/2;
 }
 seed0=old
}
function frontSurface(f){return f===0?forecourt.level:f*H+(f===5?.235:.15)}
function buildTowerStairs(p){
 const saved=seed0;seed0=400;
 const stone=hallStone(), plaster=0xe9e5d6,trim=0x496259,moss=0x98b2a1,wood=joinery().walnut,
       metal=0x374847,step=brick('#b8b4a8','#888778',1,1,2.93,46),lamp=new T.MeshBasicMaterial({color:0xfff6dc});
 const slab=(l,r,n,s,y,h,m)=>box(p,(l+r)/2,y-h/2,(n+s)/2,r-l,h,s-n,m);
 const landing=(l,r,n,s,y)=>{slab(l,r,n,s,y-.022,.148,plaster);slab(l,r,n,s,y,.022,stone)};
 const a=-5.276,b=-2.513,mid=-3.90,st=3.70,ed=6.40,dep=.27;
 // Only the west portion of the tower contains the folded flights.
 // The adjacent blue-glass bays form a lit return corridor on the upper storeys.
 slab(a,b,forecourt.edge,7.414,frontSurface(0),frontSurface(0),stone);
 slab(a,mid+.012,3.714,6.422,2.022,2.022-frontSurface(0),moss);
 slab(a,mid+.005,3.718,3.796,2.209,.117,trim);
 box(p,-4.56,1.324,3.696,1.13,1.412,.053,0x4a544b);
 box(p,-4.56,1.318,3.66,1.03,1.316,.036,0x59766b);
 box(p,-4.56,1.32,3.637,.024,1.305,.026,0x49594e);
 for(let j=1;j<6;j++)box(p,-4.56,1.51+.068*j,3.632,.76,.035,.039,0x3d504b);
 box(p,-4.442,1.19,3.614,.034,.115,.034,0xc99d65);
 // High-level continuation is confined to the footprint of the tower.
 box(p,-1.571,22.226,1.362,7.655,7.43,.19,ivory);
 for(let x of [-5.34,2.248])box(p,x,22.213,2.447,.166,7.433,2.39,ivory);
 for(let f=1;f<=6;f++){
  let y=frontSurface(f);
  if(f===6)landing(-5.40,2.361,1.418,3.703,y);
  if(f===5)slab(-5.40,2.361,1.418,3.703,y,.042,stone);
  landing(-2.446,2.375,3.681,7.531,y);
  if(f<5)box(p,1.159,y+1.737,3.586,2.329,3.51,.11,plaster);
  if(f===1)box(p,3.79,y+1.737,3.586,3.01,3.51,.11,plaster);
  box(p,-.042,y+.404,7.399,4.673,.828,.104,0xb6c6c0);
  box(p,-.04,y+.847,7.396,4.676,.07,.183,0x8a8373);
  box(p,2.25,y+1.806,5.589,.166,3.60,3.97,plaster);
  box(p,-.063,y+3.431,5.251,1.191,.062,.138,lamp);
  for(let x of [-1.897,1.784])rod(p,x,y+.882,7.304,x,y+1.24,7.304,.019,trim,9);
  rod(p,-2.37,y+1.207,7.304,2.25,y+1.207,7.304,.026,trim,10);
  if(f>=5){   box(p,-3.81,y+.59,1.473,2.99,1.11,.066,moss);
   label(p,-3.948,y+1.864,1.479,.692,.468,(f+1)+' 楼','#27554e','#fff0d3')
  }
 }
 for(let i=0;i<6;i++){
  let y=frontSurface(i),Y=frontSurface(i+1),half=(y+Y)/2,dh=(Y-y)/20;
  landing(a,b,ed,7.473,half);
  box(p,mid,half+.572,7.322,2.776,1.15,.053,moss);
  box(p,mid,half+1.169,7.29,2.771,.047,.055,trim);
  box(p,mid,half+1.756,7.298,1.264,.571,.063,wood);
  label(p,mid,half+1.756,7.262,1.172,.471,(i+1)+' 楼   ↗   '+(i+2)+' 楼','#31574e','#f4e7c6',pi);
  box(p,mid,half+3.137,6.83,.956,.076,.164,lamp);
  for(let side of [0,1]){
   let l=side?a:mid+.045,r=side?mid-.045:b;
   for(let j=0;j<10;j++){
    let z=st+j*dep,t=y+(side?19-j:j+1)*dh;
    slab(l,r,z,z+dep,t,.211,step);
    let zz=side?z+dep:z,sg=side?-1:1;
    box(p,(l+r)*.5,t-.033,zz-sg*.0055,r-l,.053,.011,0x979384);
    for(let offset of [.033,.057])box(p,(l+r)*.5,t+.002,zz+sg*offset,r-l-.035,.005,.011,0x736c60)
   }
   let x=side?r-.035:l+.035,s=side?-1:1;
   const enamel=0xe5e1d4;
   const rail=(j)=>y+(side?20-j:j)*dh;
   for(let j=0;j<=10;j++){
    let z=st+j*dep,y1=rail(j);
    cyl(p,x,y1+.476,z,j%5?.014:.024,j%5?.014:.024,.972,enamel,8);
    if(j%5===0)cyl(p,x,y1+.077,z,.041,.042,.116,trim,8)
   }
   for(let j=0;j<10;j++){
    let z=st+j*dep+.112;
    rod(p,x,rail(j)+.125,z,x,rail(j)+.944+s*dh*.41,z,.012,enamel,8);
    for(let yy of [.30,.64]){
     const u=st+j*dep;
     rod(p,x,rail(j)+yy,u,x,rail(j)+yy,u+.112,.012,enamel,8)
    }
   }
   for(let [dy,radius,m] of [[.944,.043,wood],[.855,.014,enamel],[.132,.015,enamel]])
    rod(p,x,rail(0)+dy,st,x,rail(10)+dy,ed,radius,m,10);
   let out=side?l+.119:r-.119;
   rod(p,out,rail(0)+.917,st,out,rail(10)+.917,ed,.036,wood,12);
   for(let j of [1,5,9])rod(p,out,rail(j)+.911,st+dep*j,out+.12*s,rail(j)+.756,st+dep*j,.017,metal,8)
  }
  rod(p,mid-.11,half+.944,ed,mid+.11,half+.944,ed,.043,wood,10);
  for(let x of [a+.009,b-.008]){
   let right=x>mid;
   const ya=right?y:Y,dir=right?1:-1;
   // Continuous sloped green skirting, its top trim follows the pitch of the flight.
   let g=new T.BoxGeometry(.036,1.272,ed-st);
   const v=g.attributes.position;
   for(let j=0;j<v.count;j++)v.setY(j,v.getY(j)+ya+.395+(v.getZ(j)+(ed-st)/2)*10*dir*dh/(ed-st));
   g.computeVertexNormals();mesh(p,g,moss,x,0,(st+ed)/2);
   rod(p,x,ya+1.036,st,x,half+1.036,ed,.022,trim,8);
   box(p,x,half+.493,6.88,.037,.986,.96,moss);
  }
 }
 // Top dead-end separated from the open stair eye.
 landing(mid+.038,b,st,4.079,frontSurface(6));
 box(p,(mid+b)*.5,frontSurface(6)+.533,3.89,b-mid,1.05,.101,moss);
 box(p,(mid+b)*.5,frontSurface(6)+1.096,3.89,b-mid,.075,.158,wood);
 // Floor plates on the arrival-facing cheek of the tower.
 for(let i=0;i<=6;i++){
  let y=frontSurface(i);
  box(p,-2.44,y+1.845,3.588,.401,.557,.109,trim);
  label(p,-2.44,y+1.845,3.524,.332,.465,String(i+1),'#e9e2c9','#304f4c',pi)
 }
 seed0=saved
}

// The annotated photograph shows the office opening to the left of a mural wall.
