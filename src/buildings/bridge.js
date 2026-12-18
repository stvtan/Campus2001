// Coordinates of the final angled bay. The miter at the open gallery is x=-28.
const bx=36.8033984,bz=4.2203511,ba=Math.atan2(-bz-2.05,bx-28),bc=Math.cos(ba),bs=Math.sin(ba),bm=Math.tan((ba-labAngle)/2),bl=Math.hypot(bx-28,bz+2.05);
function bLocal(x,z){return [(x+bx)*bc+(z-bz)*bs,-(x+bx)*bs+(z-bz)*bc]}
function bWorld(u,v){return [-bx+bc*u-bs*v,bz+bs*u+bc*v]}
function bridgeSteps(f){return Math.max(1,Math.ceil((wy+f*H-frontSurface(f)-.0001)/.15))}
function buildBridge(q,L,u,v,run){
 const {mint,lime,stone,tube,walnut,plywood,iron,brass}=westFin;
 const ink=0x395b53,trim=0x8b928e,grey=0x898984,sill=0xcac6ba;
 // Meet the two slabs at their actual undersides. Close the exposed riser.
 const base=frontSurface(0)-.232;
 run(base/2,base,-3.57,5.75,stone);
 run((wy-.232)/2,wy-.232,-5.75,-3.57,stone);
 const beam=0xa3a19a,thin=0x5e6767;
 for(let f=0;f<=6;f++){
  const y=f===6?22.24:frontSurface(f),Y=wy+f*H;
  const g=group(q,0,y,0),b=(...a)=>box(g,...a);
  run(y-.116,.232,-3.57,5.75,hallStone());
  run(Y-.116,.232,-5.75,-3.57,hallStone());
  if(f===6){
   run(y+.326,.67,5.53,5.75,ivory);run(y+.68,.078,5.43,5.84,trim);
   run(Y+.32,.64,-5.75,-5.51,ivory);run((y+Y)/2,Y-y,-3.57,-3.46,ivory);break
  }
  const h=(f===5?22.24:frontSurface(f+1))-y-.23;
  // Tiled frame and a single wide strip of metal sash windows between the piers.
  const A=u*5.62,B=L-v*5.62,m=(A+B)/2,w=B-A;
  run(y+.474,.958,5.46,5.75,f?ivory:stone);
  run(y+.45,.90,5.442,5.476,mint);
  run(y+.945,.066,5.38,5.84,sill);
  run(y+h-.237,.485,5.46,5.75,ivory);
  run(y+h-.028,.492,5.58,6.04,beam);
  if(f>0){for(let x of [A+.165,B-.23])b(x,h*.5,5.75,.56,h,.668,ivory)}
  run(y+h-.29,.048,5.68,6.03,thin);
  for(let x of [A+.158,B-.22])b(x,h/2,5.53,.58,h,.58,ivory);
  card(g,m,(h+.5)/2,5.61,w-.44,h-1.41,groundGlaze).castShadow=false;
  for(let i=0;i<=12;i++)b(A+.214+(w-.428)*i/12,(h+.5)/2,5.62,i%4?.039:.075,h-1.39,.079,trim);
  for(let a of [.978,h-.955,h-.481])b(m,a,5.622,w-.385,.057,.107,trim);
  if(f){for(let a of [1.05,1.182,1.315])b(m,a,5.747,w-.446,.025,.036,thin);
   for(let j=0;j<=4;j++)b(A+.255+j*(w-.51)/4,1.138,5.746,.033,.394,.034,thin)}
  // Back windows and floor on the west-wing datum.
  run(Y+.5,1,-5.75,-5.51,ivory);run(Y+3.18625,.5235,-5.75,-5.51,ivory);
  const a=-u*5.62,d=L+v*5.62;
  card(q,(a+d)/2,Y+1.96,-5.609,d-a,1.94,groundGlaze,pi).castShadow=false;
  for(let i=0;i<=12;i++)box(q,a+(d-a)*i/12,Y+1.968,-5.62,i%4?.056:.23,1.977,.104,trim);
  for(let y0 of [1.036,2.414,2.894])box(q,(a+d)/2,Y+y0,-5.627,d-a,.058,.115,trim);
  // Fill the miter between the classroom and the neighboring lab.
  let side=group(g,0,0,0,Math.atan(u)),s=(a,z,W,D,C)=>box(side,0,a,z,.15,W,D,C);
  s(h/2,1.06,h,9.58,lime);
  box(side,.084,.56425,1.06,.026,.9005,9.53,mint);
  box(side,.09,.057,1.06,.037,.114,9.53,thin);
  box(side,0,h+.2,1,.152,1.77,9.55,lime);
  // The datum difference is taken up at the rear, leaving the main classroom door level.
  const delta=Y-y,N=bridgeSteps(f);
  for(const [l,r] of [[0,.42],[1.98,L]]){
   run(y+(h+delta+1.036)/2,h+delta-1.036,-3.663,-3.486,lime,l,r);
   run(y+.579,.914,-3.671,-3.473,mint,l,r);
   run(y+.061,.122,-3.682,-3.465,thin,l,r)
  }
  b(1.2,delta+2.819,-3.573,1.56,.86,.182,lime);
  b(1.2,delta+2.398,-3.573,1.56,.096,.20,ink);
  for(let x of [.46,1.94])b(x,delta+1.22,-3.57,.092,2.44,.22,ink);
  for(let j=0;j<N;j++){
   let a=delta*(N-j)/N,z=-3.57+.314*(j+.5);
   b(1.2,a/2,z,1.48,a,.314,hallStone());b(1.2,a+.003,z+.102,1.462,.007,.026,thin)
  }
  for(let x of [.467,1.935]){
   for(let v of [0,N*.314-.07])rod(g,x,0,-3.56+v,x,delta*(1-v/(N*.314))+.84,-3.56+v,.022,ink);
   rod(g,x,delta+.84,-3.56,x,.84,-3.56+N*.314,.037,walnut)
  }
  // Blackboard faces the court, with a clear transverse aisle by the entry.
  b(4.805,1.817,-3.396,4.39,1.585,.112,walnut);
  card(g,4.805,1.817,-3.33,4.254,1.451,westFin.board);
  b(4.805,1.059,-3.262,4.29,.046,.156,plywood[0]);
  b(4.464,.437,-2.509,1.33,.874,.57,walnut);
  b(4.464,.903,-2.509,1.443,.061,.643,plywood[2]);
  for(let x of [2.35,4.72,6.54])for(let z of [-1.44,1.53,4.172]){
   b(x,h-.053,z,.217,.099,1.38,trim);b(x,h-.129,z,.134,.054,1.215,tube)
  }
  if(f)for(let j=0;j<4;j++)for(let k=0;k<3;k++){
   const x=2.024+k*1.76,z=1.39+.932*j;
   b(x,.738,z,1.386,.055,.431,plywood[(j+k)%3]);
   b(x,.568,z-.178,1.317,.329,.04,walnut);
   b(x,.423,z+.41,1.172,.037,.232,plywood[1]);
   for(let l of [-1,1]){
    b(x+l*.632,.357,z,.054,.714,.353,walnut);
    b(x+l*.53,.211,z+.41,.048,.422,.198,walnut)
   }
  }
  // Straight wall on the landing line, normal to the east-west stair flights.
  const G=group(q,L,0,0,ba), wall=(...a)=>box(G,...a);
  for(let [a,t] of [[-5.75/bc,-.29],[1.29,5.75/bc]]){
   wall(0,y+(h+1.06)/2,(a+t)/2,.184,h-1.06,t-a,lime);
   wall(0,y+.588,(a+t)/2,.201,.944,t-a,mint);
   wall(0,y+.058,(a+t)/2,.219,.116,t-a,thin)
  }
  wall(0,y+(2.627+h)/2,.5,.181,h-2.627,1.58,lime);
  for(let a of [-.246,1.246])wall(0,y+1.322,a,.224,2.644,.093,ink);
  for(let h0 of [2.261,2.61])wall(0,y+h0,.50,.217,.091,1.543,ink);
  card(G,0,y+2.435,.50,1.405,.296,groundGlaze,pi/2);
  wall(.124,y+2.043,1.818,.044,.336,.832,0x734f33);
  label(G,.151,y+2.043,1.818,.794,.30,'教　室','#245246','#fff5dc',pi/2);
  wall(-.818,y+.571,-.20,1.394,1.142,.088,ink);
  wall(-.818,y+.588,-.15,1.174,.931,.026,0x4d7167);
  for(let x of [-.148,-1.478])wall(x,y+1.664,-.2,.088,1.081,.1,ink);
  for(let h0 of [1.14,1.763,2.174])wall(-.818,y+h0,-.2,1.401,.082,.098,ink);
  wall(-1.359,y+.952,-.12,.139,.053,.08,brass);
  card(G,-.819,y+1.678,-.197,1.285,.979,groundGlaze);
  // Both ground-floor slabs already extend to this joint at x = -28.
  wall(.115,y+h/2,6.376,.095,h+.23,1.51,ivory);
  wall(.10,y+h/2,-6.375,.106,h+.23,1.51,ivory);
  if(f===5)wall(.118,y+h/2,4.422,.106,h+.23,2.48,ivory);
 }
}

