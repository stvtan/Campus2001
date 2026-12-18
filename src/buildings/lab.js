const labAngle=Math.atan2(-13.65,9.65),lc=Math.cos(labAngle),ls=Math.sin(labAngle);
const labShift=.53,labShrink=.717;
function labXZ(u,v){u=u<1.65?u:labShift+labShrink*u;return [-44+u*lc-v*ls,14.4+u*ls+v*lc]}
function labPose(u,v,U,V,f,pitch,F,base=wy+H*f){
 let [x,z]=labXZ(u,v),[X,Z]=labXZ(U,V);
 return [x,base+1.68,z,X,wy+H*f+pitch,Z,F]
}
function labAccess(x,z){
 let u=(x+44)*lc+(z-14.4)*ls,v=-(x+44)*ls+(z-14.4)*lc;
 u=(u-labShift)/labShrink;
 if(u<1.7||u>15.02||v< -3.94||v>5.93)return null;
 if(v< -3.12)return Math.abs(u-2.99)<.43||Math.abs(u-13.92)<.43;
 if(v>5.12||u<2.39||u>14.51)return false;
 if((u<2.67||u>14.25)&&v< -1.86)return false;
 let j=mode==='wdeck'?westStorey:0;
 if(j<3)return true;
 if(u<4.19&&v>-.88&&v<2.86)return false;
 if(j===5)return !([5.44,6.79,8.14,9.49,10.84,12.19].some(t=>Math.abs(t-u)<.56)&&[-1.25,1.01,3.27].some(t=>Math.abs(v-t)<.98));
 return !([5.45,7.62,9.79,11.96].some(t=>u>t-.64&&u<t+1.01)&&[-1.13,1.04,3.21].some(t=>Math.abs(v-t)<1.03))
}
function experimental(q,j,run,L,u,v){
 const {mint,lime,walnut,plywood,tube,brass,iron,curtain}=westFin;
 const y=wy+j*H,g=group(q,0,y,0),b=(...args)=>box(g,...args);
 const ink=0x345951,skirt=0x59605d,edge=0xb6b5aa;
 const name=['','','','化学实验室','微机室','活动室'][j];
 // The two doors are cut through the corridor partition at the ends of this bay.
 for(let [a,t] of [[0,2.29],[3.69,13.22],[14.62,L]]){
   run(y+2.303,2.405,-3.664,-3.49,lime,a,t);
   run(y+.613,.974,-3.683,-3.472,mint,a,t);
   run(y+.063,.126,-3.692,-3.46,skirt,a,t)
 }
 for(let [x,s] of [[1.98,1],[14.93,-1]]){
   b(x,2.296,.985,.17,2.408,8.99,lime);b(x,.621,.985,.19,.942,8.99,mint);
   b(x,.075,.985,.21,.15,8.99,skirt);
   const t=x+s*1.01;
   b(t,3.05,-3.57,1.406,.926,.178,lime);
   for(let k of [-1,1])b(t+k*.659,1.29,-3.568,.085,2.58,.218,ink);
   for(let h of [2.252,2.588])b(t,h,-3.568,1.37,.088,.208,ink);
   card(g,t,2.42,-3.58,1.26,.27,groundGlaze,pi);
   const d=t-s*.606;
   b(d,.60,-2.848,.084,1.2,1.267,ink);b(d,1.704,-2.848,.042,1.0,1.19,groundGlaze);
   for(let k of [-1,1])b(d,1.697,-2.848+k*.589,.093,1.035,.086,ink);
   for(let h of [1.747,2.18])b(d,h,-2.848,.086,.077,1.253,ink);
   b(d+s*.065,1.025,-2.365,.088,.063,.17,brass);
   if(name){
    b(t+s*1.466,2.056,-3.702,1.233,.42,.102,0xe2ddc9);
    label(g,t+s*1.466,2.056,-3.76,1.169,.356,name,'#204f45','#fff9dd',pi)
   }
 }
 for(let x of [3.8,7.95,12.1]){
  b(x,3.416,.992,.243,.113,8.94,0xc8ccc3);
  for(let z of [-1.46,1.03,3.48]){
    b(x,3.323,z,.218,.084,1.39,edge);
    for(let s of [-.055,.055])b(x+s,3.271,z,.043,.049,1.277,tube)
  }
 }
 if(j===0||j>2){
  rod(g,2.09,2.694,5.305,14.85,2.694,5.305,.018,iron);
  for(let k=0;k<4;k++)for(let s of [-1,1]){
   let x=3.655+3.202*k+1.53*s;
   curtain(g,x,2.676,5.303,j?.325+.13*rand():1.53,1.77,k+s+j,-s)
  }
 }
 if(j<3)return;
 const black=0x234941;
 b(2.12,1.937,1.015,.1,1.665,5.13,walnut);
 b(2.184,1.942,1.015,.034,1.531,4.985,black);
 b(2.24,1.135,1.015,.18,.064,5.136,edge);
 label(g,2.194,3.026,1.015,3.36,.392,'好好学习　天天向上','#f6edd9','#a23624',pi/2);
 let blackTx=paint(1050,320,(c,w,h)=>{
  c.fillStyle='#21463e';c.fillRect(0,0,w,h);c.textAlign='center';
  c.fillStyle='#fcf9da';c.font='42px '+schoolType.kai;
  c.fillText(['化学实验基本操作','计算机基础　　键盘练习','欢 迎 同 学 们'][j-3],w/2,78);
  c.fillStyle='#e8e8d7';c.font='32px '+schoolType.kai;
  c.fillText(['一　认识常用仪器　　　　　二　记录实验现象','左手基本键　　　　右手基本键','校园读书交流会'][j-3],w/2,171);
  if(j===4)c.fillText('A   S   D   F　　　　　J   K   L   ；',w/2,248);
  if(j===3)c.fillText('日期　　　实验名称　　　观察记录　　　结论',w/2,250);
  westFin.chalkDust(c,w,h);noise(c,w,h,22)
 });
 card(g,2.204,1.942,1.015,4.982,1.527,mapped(blackTx,{emissive:0x0d0e0b}),pi/2);
 b(3.46,.46,1,.785,.927,3.03,walnut);b(3.46,.939,1,.851,.066,3.135,j===3?0x343638:plywood);
 b(3.875,.47,1,.063,.689,2.7,plywood);
 for(let z of [-.28,1.85])b(3.488,.989,z,.34,.049,.24,0x4f6f70);
 function seat(t,z,back){
  b(t,.441,z,.411,.047,.445,plywood);
  for(let s of [-1,1])for(let f of [-1,1])b(t+s*.16,.213,z+f*.17,.038,.433,.038,iron);
  if(back){for(let s of [-1,1])b(t+.187,.665,z+s*.176,.029,.471,.036,iron);b(t+.197,.816,z,.048,.224,.459,plywood)}
 }
 if(j===5){
  for(let t of [5.44,6.79,8.14,9.49,10.84,12.19])for(let z of [-1.25,1.01,3.27])for(let s of [-.6,0,.6])seat(t,z+s,true)
 }else{
  const body=0xcac7b5,plastic=0xe0ddc9;
  for(let t of [5.45,7.62,9.79,11.96])for(let z of [-1.13,1.04,3.21]){
   b(t,.782,z,.863,.076,1.581,j===3?0x363d3a:plywood);
   for(let s of [-1,1])b(t,.364,z+s*.716,.768,.74,.083,j===3?0x8ca39a:walnut);
   b(t-.303,.524,z,.073,.475,1.449,j===3?0x6d9187:plywood);
   for(let s of [-1,1]){
    let a=z+s*.389;
    seat(t+.569,a,j===4);
    if(j===4){
     b(t-.12,.875,a,.365,.115,.432,body);
     b(t-.162,1.109,a,.355,.346,.41,plastic);
     b(t-.298,1.116,a,.246,.25,.31,body);
     b(t+.021,1.124,a,.022,.281,.342,0xaaa999);
     b(t+.038,1.128,a,.019,.245,.308,0x243336);
     b(t+.05,.865,a-.086,.015,.018,.156,0x615f55);
     b(t+.253,.841,a,.169,.038,.409,body);
     for(let k=0;k<5;k++)b(t+.189+.031*k,.867,a,.023,.013,.377,k===4?body:0xf3efdd);
     b(t+.273,.853,a-.277,.093,.055,.068,body)
    }
   }
   if(j===3){
    b(t,.826,z,.506,.022,.351,0xc3c8bb);b(t,.844,z,.422,.018,.29,0x525b57);
    rod(g,t-.317,.81,z,t-.317,1.19,z,.024,edge);rod(g,t-.317,1.19,z,t-.086,1.19,z,.023,edge);
    rod(g,t-.086,1.19,z,t-.086,1.113,z,.021,edge);
    for(let s of [-.594,.55]){
     cyl(g,t-.162,.915,z+s,.059,.063,.186,0x80441e,10);cyl(g,t-.162,1.03,z+s,.034,.034,.053,0x483d32,10);
     cyl(g,t-.162,.922,z+s,.061,.064,.057,0xece1c9,10);
     b(t+.18,.831,z+s,.253,.02,.185,0xeeeade)
    }
   }
  }
 }
}

