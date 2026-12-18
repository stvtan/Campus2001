// Upper teaching floors. All dimensions are estimates in metres. +z is the entrance courtyard.
const pitchParts=backLine.slice(0,-1).map(([x,z],i)=>{
 const [X,Z]=backLine[i+1],len=Math.hypot(X-x,Z-z),a=Math.atan2(Z-z,X-x);
 return {x,z,len,a,c:Math.cos(a),s:Math.sin(a),back:i?5.94:5.94-fieldBay.shift,
  lo(v){return this.left*v+(i===1?bendExtra*Math.max(0,v+3.51)/9.45:0)},
  hi(v){return len-this.right*v+(i?0:(bendRun-this.right*fieldBay.shift)*Math.max(0,v+3.51)/(this.back+3.51))}
 }
});
pitchParts.forEach((p,i,A)=>{p.left=i?Math.tan((p.a-A[i-1].a)/2):0;p.right=A[i+1]?Math.tan((A[i+1].a-p.a)/2):0});
function pitchLocal(i,x,z){let p=pitchParts[i];return [(x-p.x)*p.c+(z-p.z)*p.s,(z-p.z)*p.c-(x-p.x)*p.s]}
function pitchWorld(i,u,v){let p=pitchParts[i];return [p.x+p.c*u-p.s*v,p.z+p.s*u+p.c*v]}
// Flight coordinates follow the normal to the last facade, within its end bay.
const farRise={name:'东梯',pitch:true,mid:pitchParts[2].len-2.14,half:1.63,gap:.29,
 start:-1.45,length:3.63,bottom:-.12,turn:3.97,stop:6.72,top:5,
 get left(){return this.mid-2.07},get end(){return this.start+this.length}};
function eastFloor(f){return f?H*f+.15:courtFlight.level}
const officeZ=[-1.95,-11.85,-19.51],frontCells=[-6.34],rearCells=[-21.37,-19.03],classDoor=[-20.55,-13.31],smallOfficeDoor=-10.97,eastDoors=[14.14,4.74,2.43];
// The same room outline and furniture coordinates drive all five floors.
const classroom={west:-21.6,east:-12,north:-7.617,south:1.164,
 rear:classDoor[0],front:classDoor[1],rows:[-5.80,-3.24,-.68],first:-14.50,pitch:.82,count:7};
// The west landing, parallel flights and half-landing share one bay inside the north wall.
const galleryStair={west:-28,north:-7.8,south:-4,mid:-5.9,start:-26.25,length:2.97};
const northBays=[[-21.28,-18.56],[-18.24,-15.36],[-15.04,-12.32]];
// V24: the wet room is built from one common plan on all five levels.
// The adjoining passage at x=-12..-8 remains open on the ground floor.
const washBay={center:-5.50,width:4.872,front:1.163,back:-5.377,door:frontCells[0]};
function nearRooms(x,z,f){
 const ground=f===0;
 if(x>=-12&&z<(ground?-5.14:-7.18))return false;
 if(x>=-8){
  if(!ground&&z< -5.76)return x> -7.56&&z> -7.26;
  if(z>.70)return Math.abs(x-washBay.door)<.391;
  if(x< -7.56||x> -3.44||z< -3.93)return false;
  return !(x< -7.11&&Math.abs(z+.52)<.87)
 }
 if(x>=-12){
  if(ground)return x> -11.513&&x< -8.488;
  if(z>.70)return Math.abs(x-smallOfficeDoor)<.389;
  if(x< -11.61||x> -8.39||z< -7.11)return false;
  if(z>-.53&&Math.abs(x-smallOfficeDoor-.61)<.295)return false;
  if(x> -9.89&&[-1.58,-4.53].some(t=>Math.abs(z-t)<1.12))return false;
  return !(x< -11.02&&z< -4.99)
 }
 const c=classroom;
 if(z>.70)return classDoor.some(t=>Math.abs(x-t)<.39);
 if(x<c.west+.41||x>c.east-.43||z<c.north+.47)return false;
 if(z>-.46&&classDoor.some((t,i)=>Math.abs(x-t-(i?.612:-.612))<.297))return false;
 if(x>c.east-1.36&&Math.abs(z+3.24)<1.03)return false;
 if(x<c.first+.47&&x>c.first-(c.count-1)*c.pitch-.87&&c.rows.some(t=>Math.abs(z-t)<.84))return false;
 return true
}

function officeRoom(x,z,k){
 const Z=z-officeZ[k];
 if(x<.39)return Math.abs(Z)<.409;
 if(k===0&&z>(seamFloor()===1?.80:3.09))return false;
 if(k===1)x/= .589;
 if(x>4.58||z>[3.09,-8.13,-16.61][k]||z<[-7.36,-15.78,-22.59][k])return false;
 if(Math.abs(Z-.61)<.285&&x<1.75)return false;
 return !(x>2.05&&Math.abs(Math.abs(Z)-(k===2?1.72:1.977))<1.03)
}
function rearFloor(x,z,f){
 if(f===5&&x<5.16&&z>rowZ-3.95)return false;
 // The return of the curved end wall closes the west end of the field gallery.
 if(x< -2.18&&z<=rowZ-3.77)return false;
 if(z> -16.22&&x> -2.24&&x<3.04)return x<-.28||officeRoom(x,z,1);
 if(x< -2.77&&z>rowZ-3.77){
  const d=Math.min(...rearCells.map(t=>Math.abs(z-t)));
  return x> -5.79&&d<(x> -3.56?.405:.81)
 }
 if(x<-.283&&x>=-2.77&&z>rowZ-3.945)return x> -2.6||rearCells.some(t=>Math.abs(z-t)<.405);
 if(x>=-.283&&x<5.02&&z>rowZ-3.945)return officeRoom(x,z,2);
 for(let i=0;i<3;i++){
  const p=pitchParts[i],[u,v]=pitchLocal(i,x,z);
  if(u<p.lo(v)-.001||u>p.hi(v)+.001||v>p.back||v< -5.94)continue;
  if(v< -3.89)return v> -5.128&&u>.41&&(i!==2||u<p.len-.455);
  if(i===2&&u>farRise.left-.37)return eastLanding(u,v,f);
  if(f===1&&i===1&&u>northBay.left-.38)return false;
  if(v< -3.02)return Math.abs(u-eastDoors[i])<.405;
  if(v>p.back-.65||u<p.lo(v)+.49||u>p.hi(v)-.49||i===0&&u<11.26)return false;
  if(v< -1.85&&Math.abs(u-eastDoors[i]+.61)<.28)return false;
  const [a,span]=eastDesks(i,f);
  if(u>a-.46&&u<a+span+.72&&deskRows(i).some(t=>Math.abs(v-t)<.85))return false;
  if(u<(i===0?12.43:p.lo(v)+1.47)&&Math.abs(v-(i?1:-.2))<1.01)return false;
  return true
 }
 return false
}
function deskRows(i){return i?[-1.02,.99,3]:[-1.72,-.12,1.48]}
function eastDesks(i,f){if(f===1&&i===1)return [6.12,5.45];return [[15.74,4.9],[6.12,8.68],[3.49,2.34]][i]}
function teachingFloor(p,f){
 const y=f===5?eastFloor(f):frontSurface(f),{lime,mint,walnut,plywood,brass,iron}=joinery();
 const root=group(p,0,y,0),ceilH=H-.08-(f?.15:y);let g=root;
 const b=(...a)=>box(g,...a),green=0x40665c,base=0x56665e,steelBlue=0x748984,sill=0xb6b3a4;
 const porcelain=0xe8e9dc,metal=0x939f9e,tube=westFin.tube;
 const wall=(x1,x2,z1,z2,tiled=false,returnEnd=false)=>{
  let x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1,d=z2-z1;
  // A single face at every height, including wall ends beside a doorway.
  const noBounce=g===root&&Math.abs(x-classroom.east)<.1;
  let low=0;
  for(const [top,relief,m] of [[.13,.03,base],[1.1245,.022,tiled?0xadd0c0:mint],
    [1.1515,.026,green],[ceilH,0,tiled?ivory:lime]]){
   // Even a very short pier between a window and a return runs along X.
   // Stop its paint and skirting exactly at the matching layer of the return.
   const across=returnEnd||w>=d,cut=returnEnd?relief/2:0;
   const panel=b(x-cut/2,(top+low)/2,z,w+(across?0:relief)-cut,top-low,d+(across?relief:0),m);
   if(noBounce)panel.userData.noBounce=true;
   low=top
  }
 };
 function windowRow(l,r,z,low=.946,high=2.89,panes=5,frost=false){
  high=Math.min(high,ceilH-.085);
  const width=r-l,x=(l+r)/2;
  b(x,low/2,z,width,low,.164,z< -7?ivory:mint);
  b(x,(ceilH+high+.026)/2,z,width,ceilH-high-.026,.164,lime);
  b(x,low,z,width+.104,.072,.274,sill);
  if(frost)b(x,(low+high)/2,z,width,high-low,.045,0x92a6a4);
  else card(g,x,(low+high)/2,z,width,high-low,groundGlaze).castShadow=false;
  for(let n=0;n<=panes;n++)b(l+width*n/panes,(low+high)/2,z,n%2?.042:.061,high-low,.117,steelBlue);
  for(let h of [low+.039,high-.443,high])b(x,h,z,width,.052,h===high?.164:.124,steelBlue)
 }
 function frame(x,z,name,col,open=true,hinge=1){
  let h=f?2.64:2.29;
  b(x,(ceilH+h)/2,z,1.44,ceilH-h,.18,lime);
  for(let s of [-1,1])b(x+s*.676,h/2,z,.088,h,.201,green);
  for(let a of (f?[2.231,2.602]:[2.231]))b(x,a,z,1.39,.087,.186,green);
  if(f)card(g,x,2.42,z,1.26,.295,groundGlaze);
  b(x,f?2.89:2.448,z+.103,1.144,.356,.064,0x645543);
  label(g,x,f?2.89:2.448,z+.14,1.088,.312,name,col,'#fff7db');
  if(open){
   let X=x+.612*hinge;
   b(X,.604,z-.748,.082,1.2,1.25,green);
   b(X-.048*hinge,.593,z-.747,.019,.93,1.032,0x54776d);
   for(let a of [-.17,-1.32])b(X,1.69,z+a,.085,1.04,.097,green);
   for(let a of [1.196,1.704,2.173])b(X,a,z-.745,.085,.078,1.053,green);
   card(g,X,1.71,z-.74,1.15,.98,groundGlaze,pi/2);
   b(X-.074*hinge,.997,z-1.181,.104,.057,.157,brass)
  }
 }
 function lamp(x,z,along=true){
  b(x,ceilH-.07,z,along?.189:1.28,.103,along?1.28:.189,0x838583);
  b(x,ceilH-.156,z,along?.119:1.2,.068,along?1.2:.119,tube)
 }
 function face(X,Z,a=0){g=group(root,X,0,Z,a)}
 function board(x,z){
  b(x,1.77,z,.112,1.66,3.84,walnut);
  card(g,x+.062,1.77,z,3.695,1.51,westFin.board,pi/2);
  b(x+.06,.947,z,.19,.069,3.81,plywood[0]);
  b(x+.682,.469,z,.536,.938,1.27,walnut);b(x+.682,.959,z,.707,.063,1.38,plywood[1]);
  b(x+.685,1.015,z+.16,.22,.057,.332,0x974f37)
 }
 function desks(a,span,rows,N){
  for(let j=0;j<N;j++)for(let z of rows){
   const x=a+j*span/(N-1);
   b(x,.751,z,.454,.051,1.197,plywood[(j+f)%3]);
   b(x-.153,.594,z,.056,.297,1.193,walnut);
   b(x+.366,.442,z,.233,.047,1.035,plywood[0]);
   for(let s of [1,-1]){
    b(x,.358,z+.535*s,.361,.716,.052,0x745444);
    b(x+.366,.21,z+.464*s,.156,.42,.046,0x725138)
   }
   if((j+f+Math.floor(z))%3===0)b(x,.802,z+.225,.223,.048,.307,0x858f81)
  }
 }
 function wc(X,Z,a,depth,w,entry=0,opening=false,sharedLeft=false){
  face(X,Z,a);
  for(let s of (sharedLeft?[1]:[-1,1]))wall(s*w/2-.062,s*w/2+.062,-depth,0,true);
  wall(-w/2,entry-.72,-.08,.08,true);
  if(opening){
   wall(entry+.72,.39,-.08,.08,true);
   windowRow(.39,1.68,0,1.44,f?2.68:2.56,2,true);
   wall(1.68,w/2,-.08,.08,true)
  }else wall(entry+.72,w/2,-.08,.08,true);
  for(let s of (w>3?[-1.5,-.5,.5,1.5]:[-1,1])){
   const x=s*w*.25;
   b(x,.976,-depth+1.024,w/(w>3?4:2)-.062,1.64,.068,0x5c8379);
   b(x-Math.sign(s)*.237,1.017,-depth+1.068,.064,.071,.044,brass)
  }
  b(0,.94,-depth+.49,.075,1.88,1.01,ivory);
  b(0,1.829,-depth+1.012,w,.06,.099,green);
  b(-w*.5+.217,.731,-1.685,.404,.121,1.084,porcelain);
  b(-w*.5+.386,.795,-1.685,.069,.124,1.081,porcelain);
  for(let z of [-1.986,-1.379]){
   rod(g,-w*.5+.03,1.131,z,-w*.5+.27,1.131,z,.025,metal);
   rod(g,-w*.5+.27,1.131,z,-w*.5+.27,1.031,z,.026,metal)
  }
  lamp(0,-depth*.45)
 }
 function toiletPair(X,Z,a,width,depth,order){
  for(let k=0;k<2;k++){
   const t=(k-.5)*width;
   wc(X+Math.cos(a)*t,Z-Math.sin(a)*t,a,depth,width,0,false,k===1);
   const man=k===order;frame(0,0,man?'男 厕 所':'女 厕 所',man?'#245874':'#864936',false);
   if(a===0)windowRow(-width*.49,width*.49,-depth,1.97,2.951,3,true)
  }
 }
 if(f<5){
 // The two V20 passage walls define the small office on all four upper floors.
 const {west:left,east:edge,north:rear}=classroom;
 const side=(a,b,returns=false)=>wall(a,b,1.083,1.245,false,returns);
 const laid=(l,r,n)=>floor(g,(l+r)*.5,.01,(n+1.24)*.5,r-l,1.24-n,hallStone());
 // The second-floor cut-in has its own terrazzo finish in buildRoom().
 laid(f===1?edge-.08:left,f?-.035:edge,rear);
 if(!f)laid(-8,-3,washBay.back);
 wall(left-.078,left+.078,rear-.08,1.235);
 // The exposed end wall beside the ground-floor passage owns both corners.
 const endPier=f?edge:edge-.156;
 wall(f?edge-.078:endPier,f?edge+.078:edge,rear-(f?.08:.083),f?1.235:1.245);
 // Both doors open into one uninterrupted teaching space.
 const [d1,d2]=classDoor;
 side(left,d1-.72);frame(d1,1.164,'后 门','#2f5d4f',true,-1);side(d1+.72,-19.59);
 for(const [a,z] of [[-19.59,-16.98],[-16.68,-14.26]])windowRow(a,z,1.164,.91,f?2.76:2.59,5);
 side(-16.98,-16.68);side(-14.26,d2-.72);
 frame(d2,1.164,'前 门','#2f5d4f',true,1);side(d2+.72,endPier,!f);
 const north=(l,r,returns=false)=>wall(l,r,rear-.083,rear+.083,false,returns);
 let pier=left;
 for(const [a,z] of northBays){
  north(pier,a);pier=z;
  windowRow(a,z,rear,.925,f?2.94:2.66,5);
  for(let i of [-1,1])joinery().curtain(g,i<0?a+.15:z-.15,f?2.97:2.51,rear+.181,.34,f?2.055:1.59,f+2,-i)
 }
 north(pier,endPier,!f);
 if(f!==1){
  // Rotate the whole teaching group. Lettering, benches and desk fronts face correctly.
  face(edge,0,pi);
  board(f?.173:.235,3.24);
  b(.74,.065,3.24,1.16,.11,4.48,joinery().boards);
  desks(edge-classroom.first,(classroom.count-1)*classroom.pitch,classroom.rows.map(z=>-z),classroom.count);
  g=root;
  b(left+.14,1.61,-3.24,.10,1.58,4.16,walnut);
  card(g,left+.193,1.61,-3.24,4.02,1.45,bulletinBoard(),pi/2);
  for(let X of [-20.0,-16.8,-13.6])for(let Z of classroom.rows)lamp(X,Z)
 }
 // The west end of the gallery opens directly onto the shared bridge and stair landing.
 laid(galleryStair.west,left,galleryStair.south);
 for(const x of [-27.05,-23.64])lamp(x,-1.48,false);
 label(g,-24.2,1.84,galleryStair.south+.012,1.27,.31,'←  西 梯','#275548','#fff8d2');
 if(f){
  const j=smallOfficeDoor;
  side(-12,j-.72);frame(j,1.164,'办 公 室','#754c35');side(j+.72,-10.04);
  windowRow(-10.04,-8.27,1.164,1.035,2.79,3);side(-8.27,-8);
  wall(-12,-11.74,-7.70,-7.535);windowRow(-11.74,-8.26,rear,.963,2.893,5);wall(-8.26,-8,-7.70,-7.535);
  for(let [idx,z] of [-1.58,-4.53].entries()){
   const x=-8.86;
   b(x,.771,z,.84,.063,1.73,plywood[idx]);
   for(const s of [-1,1])b(x,.37,z+s*.77,.753,.74,.092,walnut);
   b(x+.32,.56,z,.063,.346,1.46,walnut);
   b(x-.11,.814,z+.15,.41,.028,.3,0xe6d9b6);
   b(x-.674,.434,z,.423,.061,.47,plywood[1]);
   for(let s of [-1,1])for(let t of [-1,1])b(x-.674+.177*s,.211,z+.18*t,.053,.41,.056,walnut);
   b(x-.87,.721,z,.055,.563,.46,walnut);
   for(let i=0;i<5;i++)b(x,.832+i*.049,z-.55,.27,.043,.196,i%2?0x946245:0xe0d7c0);
   lamp(-10,z)
  }
  b(-11.61,.94,-6.22,.522,1.87,1.998,walnut);
  for(let s of [-1,1]){
   b(-11.342,.94,-6.22+s*.48,.04,1.79,.929,plywood[0]);
   b(-11.30,.94,-6.22+s*.075,.044,.173,.048,brass)
  }
 }
 const {center,width,front,back,door}=washBay,depth=front-back,offset=door-center;
 wc(center,front,0,depth,width,offset,true);
 frame(offset,0,'卫 生 间','#275a58',false);
 windowRow(-width/2,width/2,-depth,1.89,f?2.82:2.67,6,true);
 for(const x of [-1.218,1.218]){
  b(x,.957,.471-depth,.076,1.892,.982,ivory);
  b(x,.979,1.077-depth,.056,1.68,.076,green)
 }
 // The chase and the wash trough use the same coordinates at every level.
 b(-2.19,ceilH*.5,-depth+.202,.38,ceilH,.36,ivory);
 b(-2.19,.553,-depth+.39,.367,1.106,.018,0xabc6b7);
 b(-width/2+.083,1.613,-1.68,.032,.652,1.02,steelBlue);
 b(-width/2+.103,1.61,-1.68,.018,.564,.929,0xc2d2ce);
 lamp(.22,2.39-depth);
 g=root;
 if(!f)return;
 // Keep the upper inner sill line, without offsetting the plumbing into it.
 wall(-8.00,-7.866,-7.706,back,true);
 b(-5.48,.49,-7.63,4.91,.98,.158,ivory);
 b(-5.48,1.021,-7.63,4.96,.082,.196,sill);
 b(-5.48,1.207,-7.63,4.96,.05,.05,green);
 for(let i=0;i<6;i++)b(-7.875+.954*i,1.13,-7.63,.038,.192,.038,green);
 lamp(-5.44,-6.54,false);
 // Through gallery, open along the courtyard. Three office doorways face west.
 for(let j=0;j<3;j++){
  const top=[f===1?1.16:3.44,-7.75,-16.16][j],end=[-7.75,-16.16,rowZ-3.51][j],z=officeZ[j];
  face(.045,z,-pi/2);if(j===1)g.scale.z=.589;
  const l=end-z,r=top-z;
  wall(l,l+.327,-.082,.081);windowRow(l+.327,-1.033,0,1.064,2.744,4);
  wall(-1.033,-.72,-.082,.081);frame(0,0,'办 公 室','#754c35');
  wall(.72,1.072,-.082,.081);windowRow(1.072,r-.385,0,1.064,2.744,4);
  wall(r-.385,r,-.082,.081);
  if(j===1)windowRow(l,r,-4.931,.998,2.91,10);
  else if(j===0)wall(l,r,-4.99,-4.84);
  // Office 3 and classroom 3 share a single partition below.
  if(j===2){
   wall(r-.07,r+.07,-5.004,-2.939);
   // The last office faces the field gallery, with the entry on the middle corridor.
   g=root;
   wall(0,.38,-22.895,-22.74);windowRow(.38,4.64,-22.81,1.02,2.83,6);
   wall(4.64,4.99,-22.895,-22.74);
   face(.045,z,-pi/2)
  }else wall(l-.073,l+.073,-5.004,0);
  for(let s of [-1,1]){
   const t=s*(j===2?1.72:1.977);
   b(t,.769,-3.264,.84,.064,1.909,plywood[0]);
   for(let u of [-1,1])b(t,.37,-3.26+.856*u,.735,.74,.082,walnut);
   b(t,.604,-3.27,.079,.272,1.725,walnut);
   b(t,.826,-3.196,.41,.053,.32,0xe6d9b6);
   b(t+.57*s,.452,-3.015,.427,.049,.51,plywood[1]);
   b(t+.765*s,.552,-3.015,.053,1.07,.503,walnut);
   b(t+.522*s,.211,-3.015,.076,.42,.406,walnut);
   for(let i=0;i<6;i++)b(t,.856+i*.049,-3.874,.27,.045,.19,i%2?0x946245:0xe0d7c0);
   lamp(t,-2.65)
  }
  g=root;
  if(j===0)windowRow(.047,5.02,top-.016,.976,2.857,7);
  floor(g,j===1?1.496:2.531,.012,(top+end)/2,j===1?2.882:4.947,top-end,hallStone())
 }
 g=root;
 for(let z of [.021,-3.63,-7.46,-11.611,-15.9,-18.72,-21.35,-24.114])lamp(-1.398,z);
 for(let [z,name] of [[1.197,'操 场　↑'],[-16.3,'教 室　→']]){
  b(-1.465,3.243,z,3.012,.404,.213,lime);
  b(-1.465,3.181,z+.13,1.228,.324,.063,walnut);
  label(g,-1.465,3.181,z+.171,1.172,.308,name,'#325c52','#fff5cc')
 }
 // The second pair opens on the opposite side of the connecting passage.
 b(-5.155,-.119,-19.191,4.423,.23,6.996,ivory);
 wall(-7.31,-2.871,-17.09,-15.88,true);
 wall(-3.065,-2.884,-17.90,-17.09,true);
 wall(-3.563,-2.884,-23.14,-22.551,true);
 toiletPair(-2.944,-20.2,pi/2,2.34,4.366,1);
 g=root;
 // Complete the inner return at the field end.
 wall(-5.81,-5.617,-25.148,-22.591);
 wall(-5.8,-2.957,-22.94,-22.726);
 b(-4.357,.633,-25.158,2.884,1.109,.192,ivory);
 wall(4.885,5.075,-22.82,-16.17);
 }else{
  // The sixth floor of the north wing ends above the five-storey connecting corridor.
  wall(-5.79,.38,-22.97,-22.75);windowRow(.38,4.64,-22.81,1.02,2.83,6,true);
  wall(4.64,4.98,-22.97,-22.75);
  wall(4.94,5.075,-22.82,-16.17);
  wall(-5.79,4.98,-16.43,-16.22);
 }
 // Above the inner court the passage is open to the left.
 for(let i=0;i<3;i++){
  const pp=pitchParts[i],{x,z,a,len:L,left:u,right:v}=pp;
  face(x,z,-a);
  let A=i?u*(-3.51):10.82,B=i===2?farRise.left:L+v*3.51;
  const d=eastDoors[i],through=f===1&&i===1;
  if(through)B=northBay.left;
  // Turn the door and all its joinery towards the playing field.
  const h=g;g=group(h,d,0,-3.51,pi);
  frame(0,0,'教 室  '+(3+i),'#2e5b51');g=h;
  function glazing(l,r,z){
   const n=Math.ceil((r-l)/4.17),w=(r-l)/n;
   for(let k=0;k<n;k++){
    const X=l+k*w;
    wall(X,X+.16,z-.082,z+.082);windowRow(X+.16,X+w-.165,z,.983,2.891,4);
    wall(X+w-.165,X+w,z-.082,z+.082)
   }
  }
  if(d-A>1.87)glazing(A,d-.72,-3.51);else wall(A,d-.72,-3.59,-3.43);
  const rear=pp.back-.20;
  glazing(d+.72,B,-3.51);glazing(i?pp.lo(rear):10.82,through||i===2?B:pp.hi(rear),rear);
  if(through){
   wall(B-.12,B,-3.51,5.74);
   wall(northBay.right,northBay.right+.12,-3.51,5.74);
   wall(northBay.right,L+v*3.51,-3.59,-3.43);
   glazing(northBay.right,L-v*5.74,5.74);
   buildCrossing(h,f)
  }
  const X=i?0:10.82;
  if(i){
   const slope=pp.lo(1)-pp.lo(0);
   g=group(h,pp.lo(0),0,0,Math.atan(slope));
   wall(-.079,.079,-3.51*Math.hypot(1,slope),5.83*Math.hypot(1,slope));
   board(.169,1.05);g=h
  }else board(X+.168,-.20);
  const [start,span]=eastDesks(i,f);
  desks(start,span,deskRows(i),through?6:[6,9,4][i]);
  for(let n=0;n<(i?2:3);n++){
   const e=(n+.5)/(i?2:3);
   for(let z of i?[-.97,3.12]:[-1.71,1.26])lamp(A+(B-A)*e,z)
  }
  for(let n=0;n<(i?3:5);n++)lamp((i?1:4.3)+(i?L:L-4.3)*(n+.35)/(i?3:5),-4.587,false);
 }
}
