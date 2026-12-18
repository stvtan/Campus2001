// Local coordinates of the stair bay. U follows the facade north from the south gable, V runs east.
const groundGlaze=new T.MeshStandardMaterial({color:0x558dba,roughness:.32,opacity:.42,transparent:true,depthWrite:false,side:T.DoubleSide});
function doubleDoors(p,x,y,z,rot,half,text,wide=false){
 const q=group(p,x,y,z,rot),edge=0x374f50,paint=0x456961,cream=0xd9d8c8,bronze=0xc5b990;
 const h=2.49;
 for(let s of [-1,1]){
  box(q,s*(half+.062),1.45,0,.125,2.90,.165,edge);
  let G=group(q,s*half,0,.02,s*(s<0?1.27:1.32));
  let u=-s*(half-.025)/2,w=half-.033;
  box(G,u,.43,0,w,.82,.085,paint);
  box(G,u,.44,.047,w-.17,.62,.022,edge);
  box(G,u,.44,-.047,w-.17,.62,.022,edge);
  box(G,u,1.66,0,w-.08,1.57,.025,groundGlaze);
  for(let j of [-1,1])box(G,u+j*(w-.068)*.5,h*.5,0,.086,h,.104,paint);
  for(let k of [.87,1.91,2.435])box(G,u,k,0,w,.082,.108,paint);
  box(G,u,1.64,0,.036,1.58,.05,paint);
  for(let z of [-.098,.098])rod(G,-s*(w-.134),.99,z,-s*(w-.134),1.4,z,.027,bronze,10);
  for(let f of [.36,1.91])cyl(G,0,f,0,.04,.04,.17,bronze,10)
 }
 for(let k of [2.52,2.87])box(q,0,k,0,2*half+.2,.089,.169,edge);
 box(q,0,2.697,0,2*half,.285,.027,groundGlaze);
 for(let j of [-1,0,1])box(q,j*half*.5,2.69,0,.044,.29,.074,edge);
 if(text){box(q,0,3.114,wide?.443:.236,wide?1.36:1.56,.403,.095,cream);
 label(q,0,3.114,wide?.496:.289,wide?1.31:1.51,.356,text,'#225456','#fff2ce')}
 box(q,0,.012,0,half*2,.024,.16,0xc4b299)
}
// U runs north along the first wing. V increases toward the courtyard.
// The floor of the west wing is seven risers above the courtyard.
const wy=1.05, stairDoor=3.94,westStart=1.78,westEnd=-1.585,westScale=(12.655-5.45)/(12.655-3.94);
const westPorch={level:wy,edge:6.85,run:.32,count:7,
 get toe(){return this.edge+this.run*this.count}};
const westFlightSteps=11;
let westStorey=0,westPair=0,westFin=null;
function westSection(q,i,L,u,v,run){
 if(!i)brick('#b4b4ac','#818882',6,6,2.12,36);
 const saved=seed0;seed0=24084+i;
 if(!westFin){
  const stone=brick('#879698','#5f7176',7,14,3.24,44,true);
  stone.bumpMap=stone.map;stone.bumpScale=.008;
  const chalk=paint(1152,408,(c,W,T)=>{
   c.fillStyle='#24433e';c.fillRect(0,0,W,T);c.font='35px '+schoolType.kai;
   c.fillStyle='#fff3be';c.fillText('一次函数的图象',78,66);
   c.strokeStyle='#e8ddac';c.lineWidth=2;
   const l=(a,b,x,y)=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
   l(60,78,343,78);c.fillStyle='#f9f7e8';
   ['y = kx + b     ( k ≠ 0 )','例　画出下列函数的图象','①　y = 2x + 1','②　y = −x + 3'].forEach((s,j)=>c.fillText(s,75,143+69*j));
   l(549,32,549,378);l(799,351,799,33);l(792,46,799,33);l(806,46,799,33);
   l(618,292,1080,292);l(1067,285,1080,292);l(1067,299,1080,292);
   c.font='italic 24px serif';c.fillText('y',819,42);c.fillText('x',1075,320);c.fillText('O',773,317);
   for(let k=-3;k<=5;k++){l(799+48*k,292,799+48*k,285);if(k>0)l(799,292-48*k,806,292-48*k)}
   c.strokeStyle='#e9cb79';c.lineWidth=3;l(743,356,899,44);c.strokeStyle='#f1b5aa';l(689,38,1003,352);
   joinery().chalkDust(c,W,T);noise(c,W,T,18)
  });
  westFin={...joinery(),stone,board:mapped(chalk,{emissiveMap:chalk,emissive:0x383a35}),tube:new T.MeshBasicMaterial({color:0xfff8df}),tile:brick('#aca69d','#776f68',5,5,2.28,31)};
 }
 const {lime,mint,stone,curtain,iron,tube}=westFin;
 if(i===2){buildBridge(q,L,u,v,run);seed0=saved;return}
 const s=i?0:stairDoor, end=L-v*5.63, first=i?u*5.63:s;
 const count=i?Math.round((end-first)/4.25):2,w=(end-first)/count;
 const mull=0x979f99,edge=0x79736c,steel=0x47555a;
 run(.397,.846,-5.75,5.75,stone);
 run(.935,1.91,5.751,5.769,stone,s);
 for(let j=0;j<=6;j++){
  const y=wy+H*j;
  if(!i&&j&&j!==6){
   run(y-.115,.23,-5.75,-3.576,hallStone());
   run(y-.115,.23,westStart,5.75,hallStone());
   run(y-.115,.23,-3.576,westStart,hallStone(),stairDoor);
  }else run(y-.115,.23,-5.75,5.75,hallStone());
  if(j===6){
   run(y+.31,.62,-5.75,-5.54,ivory);run(y+.31,.62,5.53,5.75,ivory);
   run(y+.035,.07,-5.54,5.54,0x777876);run(y+.65,.08,5.48,5.79,0xcac6bc);
   if(!i)box(q,.05,y+.31,0,.21,.62,11.42,ivory);
   if(i===2)box(q,L-.04,12.03,0,.23,24.06,11.45,ivory);
   break
  }
  // No exterior deck on either side. Only the sill, the window guard and the rain lip project.
  run(y+.455,.92,5.49,5.75,j?ivory:stone,s);
  run(y+.435,.878,5.476,5.51,mint,s);
  run(y+.918,.073,5.41,5.81,0xb8b7ac,s);
  run(y+3.184,.553,5.48,5.75,ivory,s);
  run(y+3.402,.514,5.68,j?5.78:6.08,j?ivory:edge,s);
  if(!j){run(y+3.138,.042,5.91,6.02,0x4a4b48,s);run(y+2.93,.077,5.54,5.82,0xc3bdb0,s)}
  for(let k=0;k<count;k++){
   const a=first+k*w,m=a+w/2;
   box(q,a+.04,y+(j?1.8:2.206),5.64,k===0?.28:.38,j?3.6:2.75,.372,j&&k===0?ivory:edge);
   const glazed=i<2;
   if(glazed)card(q,m+.031,y+1.935,5.613,w-.25,2.00,groundGlaze).castShadow=false;
   else card(q,m+.031,y+1.935,5.613,w-.22,2.00,shadedGlass);
   for(let n=0;n<=6;n++){
    const x=a+.214+(w-.372)*n/6;
    box(q,x,y+1.936,5.616,n%3===0?.072:.046,2.005,.106,mull)
   }
   for(let h of [.963,2.345,2.893])box(q,m+.025,y+h,5.63,w-.303,.059,.109,mull);
   if(!i){
    rod(q,a+.1,y+2.382,5.39,a+w-.06,y+2.382,5.39,.02,iron);
    for(let r of [-1,1])curtain(q,m+.024+r*(w*.5-.14),y+2.353,5.363,j?.35+rand()*.42:w*.441+rand()*.039,1.438,1.7*k+j+r,-r)
   }
   if(j){
    for(let r of [0,1,2])box(q,m+.04,y+1.004+.124*r,5.746,w-.25,.034,.041,steel);
    for(let r=0;r<4;r++)box(q,a+.25+(w-.42)*r/3,y+1.09,5.745,.034,.428,.046,steel)
   }
  }
  if(!i||i===1){
   const x=end-.108;
   box(q,x,y+(j?1.809:2.207),5.65,.33,j?3.62:2.751,.36,edge);
   if(i===0){
    rod(q,x-.14,y+1.1,5.896,x-.14,y+3.59,5.896,.064,0xc7c8bd,10);
    rod(q,x-.14,y+1.1,5.896,x-.41,y+.866,5.896,.064,0xc7c8bd,10);
    rod(q,x-.41,y+.866,5.896,x-.41,y-.10,5.896,.064,0xc7c8bd,10);
    if(!j)rod(q,x-.41,y-.10,5.896,x-.41,.151,5.896,.064,0xc7c8bd,10)
   }
  }
  run(y+.509,1.018,-5.75,-5.51,ivory);run(y+3.186,.528,-5.75,-5.51,ivory);
  const l=-5.63*u,b=L+5.63*v,N=Math.round((b-l)/3.6),bw=(b-l)/N;
  for(let k=0;k<N;k++){
   const a=l+bw*k;
   box(q,a+.07,y+1.96,-5.625,.38,2.06,.25,ivory);
   card(q,a+bw/2+.052,y+1.96,-5.62,bw-.25,1.94,groundGlaze,pi).castShadow=false;
   for(let m=0;m<5;m++)box(q,a+.245+(bw-.351)*m/4,y+1.964,-5.62,.062,1.96,.094,mull);
   for(let h of [1.026,2.38,2.91])box(q,a+bw/2+.066,y+h,-5.62,bw-.17,.063,.103,mull)
  }
  if(i===1){
   const room=group(q,labShift,0,0);room.scale.x=labShrink;
   const filter=(y,h,l,r,m,a,b)=>run(y,h,l,r,m,a===0?0:labShift+labShrink*a,b===L?L:labShift+labShrink*b);
   experimental(room,j,filter,L,u,v)
  }else{
  const start=i?0:5.45;
  run(y+2.27,2.46,-3.664,-3.49,lime,start);
  run(y+.575,.93,-3.685,-3.476,mint,start);
  run(y+.055,.11,-3.691,-3.46,0x575f56,start);
  if(i){
   run(y+1.68,3.50,-3.45,5.46,ivory);
   const a0=-3.67*u,b0=L+3.67*v;
   for(let k=a0+1.66;k<b0-1;k+=7.86){
    const g=group(q,k,y,-3.723,pi);
    box(g,0,1.206,0,1.22,2.415,.101,0x364942);box(g,0,1.178,.062,1.06,2.31,.052,0x4c6c60);
    box(g,0,1.769,.106,.8,.79,.042,0x293e3e);box(g,0,1.81,.133,.8,.038,.044,mull);
    box(g,.42,.97,.128,.079,.14,.067,0xb19c74)
   }
  }else{
   const g=group(q,0,y,0);
   const room=group(g,5.45-3.94*westScale,0,0);room.scale.x=westScale;westClass(room,j);
   westWell(g,j)
  }
  }
  for(let t=2;t<L;t+=5.6){
   box(q,t,y+3.36,-4.51,1.31,.08,.182,0x8f928a);box(q,t,y+3.31,-4.51,1.23,.057,.127,tube)
  }
 }
 if(!i)buildWestPorch(q);
 seed0=saved
}
function buildWestPorch(q){
 const {tile}=westFin,{edge,run,count}=westPorch;
 // Side cheeks rise continuously above the seven cut-stone treads.
 const b=(...args)=>box(q,...args),c=0xb39c8b;
 const left=.135,right=3.806,cheek=.266,width=right-left-cheek,x0=(left+right)/2;
 b(x0,wy/2,6.28,width,wy,1.14,tile);
 for(let i=0;i<count;i++){
  const v=edge+(i+.5)*run,h=treadTop(westPorch,i);
  b(x0,h/2,v,width,h,run,tile);
  b(x0,h-.022,v+run/2+.008,width,.044,.016,0x7b736c);
  b(x0,h+.002,v+.102,width-.03,.006,.02,0x6d6b61)
 }
 for(let x of [left,right]){
  b(x,.945,6.282,cheek,1.89,1.173,c);
  b(x,1.914,6.282,.305,.057,1.177,0xdfd4bf);
  let geo=new T.BoxGeometry(cheek,1,2.25),A=geo.attributes.position;
  for(let i=0;i<A.count;i++)A.setY(i,A.getY(i)<0?0:1.89-(A.getZ(i)+1.125)*1.05/2.25);
  geo.computeVertexNormals();mesh(q,geo,c,x,0,7.976);
  const lip=b(x,1.391,7.976,.306,.059,2.515,0xe5dac5);lip.rotation.x=Math.atan2(1.05,2.25)
 }
 shade(q,1.99,.034,8.36,5.41,3.31);
}
function westWell(g,j){
 const {mint,lime,iron,walnut,tile,tube}=westFin,b=(...a)=>box(g,...a);
 const alloy=0x9fa69d,hand=0x784735;
 // Street-facing glass stairwell.
 for(let s of [-1,1]){
  b(.039,1.82,s*4.021,.238,3.71,3.46,ivory);
  b(-.085,1.82,s*2.32,.116,3.7,.125,0xd1cdc0)
 }
 card(g,.05,1.84,0,4.62,3.68,groundGlaze,-pi/2).castShadow=false;
 for(let n=-2;n<=2;n++)b(.05,1.84,n*1.138,.17,3.68,.079,0x607173);
 for(let n=0;n<2;n++)b(.05,.02+n*H/2,0,.171,.063,4.65,alloy);
 if(!j){
  for(let x of [.288,1.978,3.694]){
   b(x,2.456,5.483,.487,2.082,.612,ivory);
   b(x,.77675,5.483,.502,1.2765,.628,0xae9888);
   b(x,.069,5.483,.517,.139,.647,0x776c60)
  }
  b(1.965,3.083,5.479,3.93,.832,.616,ivory);
  for(let x of [1.13,2.84]){
   for(let s of [-1,1]){
    const k=x+s*.599;
    b(k,1.32,5.321,.062,2.64,.116,0x333d39);
    // Accordion gates gathered against the interior jamb.
    for(let n=0;n<3;n++){
     b(k-s*(.032*n+.019),1.296,5.26+n*.066,.032,2.571,.034,0x464b45);
     for(let t=0;t<6;t++)rod(g,k-s*.087,.42*t+.042,5.33,k+s*.01,.42*t+.44,5.41,.012,iron)
    }
   }
   b(x,2.627,5.32,1.26,.076,.133,0x3c4643);
   b(x,.013,5.32,1.24,.025,.107,0x746f63)
  }
  b(1.971,3.39,4.598,1.02,.091,.185,tube);
 }else{
  b(1.975,1.747,5.624,3.954,3.51,.255,ivory);
  b(1.975,.566,5.488,3.86,1.135,.042,mint);
  b(1.975,.063,5.48,3.87,.126,.07,0x54665b);
  b(1.975,1.764,5.425,1.86,.694,.084,walnut);
  label(g,1.975,1.764,5.376,1.777,.612,'轻声慢步　靠右行','#f7efd9','#903629',pi)
 }
 // A narrow passage around the stairwell keeps the rear corridor accessible at every level.
 const paintWall=(x,z,w,d)=>{
   b(x,1.737,z,w,3.474,d,lime);
   b(x,.548,z,w+.014,1.10,d+.014,mint);
   b(x,1.11,z,w+.021,.025,d+.022,0x557262);
   b(x,.057,z,w+.022,.115,d+.021,0x58665e)
 };
 paintWall(1.971,-3.571,3.915,.164);
 paintWall(3.943,-.887,.164,5.374);
 b(3.943,3.283,3.57,.176,.35,3.56,lime);
 b(4.715,3.352,-.355,.189,.092,1.23,tube);
 b(4.719,3.38,3.78,.164,.062,1.17,tube);
 b(1.834,3.393,3.42,1.406,.072,.201,tube);
 const metal=westFin.railing||(westFin.railing=new T.MeshStandardMaterial({color:0xc4c8bc,roughness:.36,metalness:.19,emissive:0x1c1c19}));
 const rail=(u,y,v,Y,V)=>{
  for(let h of [.263,.48,.695,.938])rod(g,u,y+h,v,u,Y+h,V,h>.9?.037:.018,metal,10);
  const count=Math.max(1,Math.round(Math.abs(V-v)/.73));
  for(let k=0;k<=count;k++){
   let t=k/count,a=y+(Y-y)*t,z=v+(V-v)*t;
   rod(g,u,a-.069,z,u,a+.938,z,.024,metal,8);
   cyl(g,u,a+.034,z,.044,.046,.075,metal,10)
  }
 };
 function flight(a,d,start,end,y,h,num){
  let len=(end-start)/num;
  for(let k=0;k<num;k++){
   let z=start+(k+.5)*len,t=y+(k+1)*h/num;
   b((a+d)*.5,t-.139,z,d-a,.278,Math.abs(len),tile);
   b((a+d)*.5,t+.001,z-len*.36,d-a-.027,.005,.026,0x676962);
   b((a+d)*.5,t-.019,z-len/2-Math.sign(len)*.004,d-a-.018,.038,.008,0xbab2a5)
  }
  const slab=b((a+d)*.5,y+h/2-.195,(start+end)*.5,d-a-.02,.17,Math.hypot(end-start,h),lime);
  slab.rotation.x=-Math.atan(h/(end-start));
  for(let u of [a+.084,d-.084])rail(u,y,start,y+h,end)
 }
 if(j<5){
  flight(.195,1.908,westStart,westEnd,0,H/2,westFlightSteps);
  flight(2.02,3.82,westEnd,westStart,H/2,H/2,westFlightSteps);
  b(2,H/2-.11,(westEnd-3.495)/2,3.75,.22,3.495+westEnd,hallStone());
  for(let h of [.263,.48,.695,.938]){
   rod(g,1.824,H/2+h,westEnd,2.104,H/2+h,westEnd,h>.9?.037:.018,metal,10);
   if(j)rod(g,1.824,h,westStart,2.104,h,westStart,h>.9?.037:.018,metal,10)
  }
  b(1.975,H/2+1.443,-3.414,1.606,.676,.077,walnut);
  label(g,1.975,H/2+1.443,-3.365,1.528,.604,'上 下 楼 梯　靠 右 行','#f3ebd7','#90362f');
  if(j<4)b(2.019,H/2+3.27,-2.668,1.352,.09,.17,tube)
 }
 // Close unused stair mouths at the bottom and top.
 if(!j||j===5){
  const a=j===5?1.032:2.95;
  paintWall(a,westStart-.06,1.804,.117);
  if(!j){
   b(a,1.848,westStart+.052,1.32,.808,.089,walnut);
   label(g,a,1.848,westStart+.108,1.259,.747,'勤 学 善 思','#f5ebd0','#96332b')
  }
 }
 b(.194,1.882,3.26,.071,.512,.459,0x345452);
 label(g,.237,1.882,3.26,.406,.438,(j+1)+' 楼','#345452','#f1e9ce',pi/2);
 b(3.936,1.632,1.879,.517,.382,.094,0x354f4c);
 label(g,3.936,1.632,1.936,.473,.338,(j+1)+' 楼','#345452','#f7f4e5')
}
function westClass(g,j){
 const {walnut,plywood,lime,mint,tube,board,brass,iron}=westFin, b=(...a)=>box(g,...a),
       at=4.25, green=0x42665e,base=0x536358;
 const l=at-.697,r=at+.697;
 for(let [x,a,d] of [[3.94,-3.52,l],[3.94,r,5.65],[12.655,-3.52,5.65]]){
  b(x,2.30625,(a+d)/2,.184,2.3635,d-a,lime);
  b(x,.61075,(a+d)/2,.196,.9695,d-a,mint);
  b(x,1.11,(a+d)/2,.201,.029,d-a,green);
  b(x,.063,(a+d)/2,.216,.126,d-a,base)
 }
 b(3.94,3.088,at,.185,.808,1.405,lime);
 for(let z of [l,r])b(3.94,1.334,z,.23,2.67,.085,green);
 for(let y of [2.294,2.645])b(3.94,y,at,.231,.085,1.41,green);
 card(g,3.94,2.48,at,1.305,.33,groundGlaze,-pi/2);
 b(3.94,2.46,at,.098,.292,.042,green);
 const dir=1,leaf=group(g,4.056,0,at+dir*.635);
 // The open door leaf rests against the classroom side of the jamb.
 box(leaf,.63,.613,0,1.271,1.183,.079,green);
 for(let s of [-1,1]){
  box(leaf,.63,.61,s*.044,1.033,.854,.025,0x527568);
  box(leaf,1.117,.943,s*.079,.073,.136,.073,brass)
 }
 for(let x of [.044,1.221])box(leaf,x,1.73,0,.087,1.09,.084,green);
 for(let y of [1.24,1.757,2.215])box(leaf,.633,y,0,1.258,.075,.087,green);
 box(leaf,.64,1.724,0,.046,.939,.069,green);
 card(leaf,.632,1.727,0,1.17,.971,groundGlaze);
 b(3.813,2.04,at-dir*1.089,.052,.265,.622,0x735330);
 label(g,3.78,2.04,at-dir*1.089,.589,.235,'教　室','#265551','#fff4dd',-pi/2);
 // Wood-framed blackboard and chalk tray.
 b(12.503,1.673,1.012,.14,1.679,4.626,walnut);
 card(g,12.425,1.675,1.012,4.48,1.55,board,-pi/2);
 b(12.36,.838,1.01,.228,.044,4.66,plywood[1]);b(12.357,.891,.124,.077,.056,.16,0x906847);
 b(11.56,.492,1.02,.536,.941,1.212,walnut);
 b(11.56,.991,1.02,.714,.084,1.372,plywood[1]);
 b(11.552,1.041,.926,.272,.034,.216,0x8e493a);
 b(11.552,1.062,.926,.269,.015,.213,0xe6ddbb);
 b(12.492,2.937,1.01,.058,.295,3.66,0xf5eddb);
 label(g,12.452,2.937,1.01,3.57,.28,'团 结    勤 奋    求 实    创 新','#fff5df','#aa3321',-pi/2);
 for(let x of [5.74,8.31,10.86])for(let z of [-1.33,3.22]){
  b(x,3.32,z,.206,.09,1.376,0x9d9f92);b(x,3.258,z,.16,.048,1.313,tube)
 }
 for(let k=0;k<5;k++)for(let n=0;n<3;n++){
  const x=6.216+k*1.014,z=-1.061+2.068*n,wood=plywood[(n+k)%3];
  b(x,.743,z,.469,.044,1.359,wood);b(x+.156,.5765,z,.078,.289,1.052,walnut);
  b(x-.405,.437,z,.243,.046,1.168,wood);
  for(let d of [-1,1]){
   b(x,.36,z+d*.568,.375,.716,.052,0x895a36);b(x-.407,.208,z+d*.476,.194,.419,.041,0x754c30)
  }
  if((n+k+j)%4===0){
   b(x,.777,z+.25,.25,.02,.195,0xdfd3b7);
   b(x,.792,z+.25,.251,.01,.198,[0x6b8d9d,0x965743,0x73887d][k%3])
  }
 }
}
// A point in each mitered segment is measured between the same inset walls as the geometry.
function westCorridor(x,z){
 for(const p of foot){
  if(!p.front)continue;
  const t=(x-p.x)*p.c+(z-p.z)*p.s,k=(z-p.z)*p.c-(x-p.x)*p.s;
  if(k< -5.278||k> -3.923)continue;
  if(t>=(p.first?.45:p.left*k-.015)&&t<=p.len-p.right*k+(p.last?-.58:.015))return true
 }
 return false
}
function westHeight(x,z){
 if(labAccess(x,z)===true)return wy;
 let u=29-z,v=x+44;
 if(u>.17&&u<3.8&&v>5.76&&v<westPorch.toe){
  const i=Math.max(0,Math.floor((v-westPorch.edge)/westPorch.run));
  return treadTop(westPorch,i)
 }
 if(u>.15&&u<12.68&&v> -5.6&&v<=5.76||westCorridor(x,z))return wy;
 return null
}
function westZone(x,z){
 const u=29-z,v=x+44,deck=mode==='wdeck',on=mode==='wstair';
 if(mode!=='walk'&&!deck&&!on)return null;
 const left=u>.526&&u<1.611,right=u>2.346&&u<3.469;
 if(on)return u>.496&&u<3.498&&v> -3.211&&v<westStart+.173&&(v<westEnd-.293||left||right);
 if(!deck&&v>=5.85&&v<westPorch.toe+.19&&u>-.207&&u<4.122){
  if(v>=westPorch.toe+.01&&u>.475&&u<3.454)return true;
  if(u<.485||u>3.454)return false;
  return v>=6.041||u<1.477&&u>.798||u>2.493&&u<3.198
 }
 const lab=labAccess(x,z);if(lab!==null)return lab;
 if(x< -27.68&&z> -9&&z<29.38&&westCorridor(x,z))return true;
 if(u>=-.33&&u<=12.764&&v>=-5.995&&v<5.85){
  if(u<.478||v< -5.245)return false;
  if(u<5.136){
   if(v>4.946&&(!deck||v>5.151))return !deck&&(u<1.477&&u>.798||u>2.493&&u<3.198);
   if(u>4.288)return true;
   if(v>westStart+.383)return true;
   if(u>=3.61)return false;
   return v>westStart-.122&&(left&&(!deck||westStorey<5)||right&&deck)
  }
  const door=4.25;
  if(u<5.789)return Math.abs(v-door)<.391;
  if(u>12.201||v>5.079||v< -3.223)return false;
  const a=3.94+(u-5.45)/westScale;
  if(a<5.59&&Math.abs(v-door-.635)<.277)return false;
  if(a>10.963&&a<12.15&&Math.abs(v-1.02)<.89)return false;
  if(a>5.387&&a<10.812&&[-1.061,1.007,3.075].some(z=>Math.abs(v-z)<.879))return false;
  return true
 }
 if(deck)return false;
 return null
}
function westStep(){
 const u=29-pos.z,v=pos.x+44,rt=u>2;
 if((mode==='walk'||mode==='wdeck')&&v<westStart&&v>westStart-.14&&u>.49&&u<3.50){
  westPair=(mode==='walk'?0:westStorey)-(rt?1:0);mode='wstair'
 }
 if(mode==='wstair'){
  if(v>=westStart){
   westStorey=westPair+(rt?1:0);mode=westStorey?'wdeck':'walk';
   msg(westStorey?'西楼 · '+(westStorey+1)+' 楼　教室在平台内侧':'西楼一层 · 从门外下台阶回前院')
  }else{
   const rise=H/(2*westFlightSteps),run=(westStart-westEnd)/westFlightSteps;
   const distance=rt?v-westEnd:westStart-v;
   const step=distance<=0?0:Math.min(westFlightSteps,1+Math.floor(distance/run));
   pos.y=1.68+wy+H*westPair+(rt?H/2:0)+step*rise
  }
 }
 if(mode==='wdeck')pos.y=1.68+wy+westStorey*H
}

