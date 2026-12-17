// Both new wells are served by the same arcade. The active pair disambiguates
// stacked runs without a position jump at either landing.
const routes9=[
 {name:'主楼',mid:-3.90,half:1.01,gap:.269,sign:1,start:3.70,length:2.70,bottom:-.296,turn:2.985,stop:3.32,top:6},
 {name:'连廊西端',mid:-5.86,half:1.343,gap:.344,sign:-1,start:-25.62,length:3.41,bottom:0,turn:3.79,stop:5.268,top:5,along:true}
];
let passageFloor=0, stairRun=null, stairBase=0;
function entryHeight(x,z){
 if(z>=-5.46&&z<1.25&&((x>=-24.65&&x< -12)||(x> -8&&x< -3.11)))return .60;
 if(x>5.12&&x<7.85&&z<.3&&z> -5.6)return .15+.24*clamp((z+.69)/.41,0,1);

 if(x> -28&&x< -24.63&&z>=-7.76&&z<1.26||x> -5.33&&x< -2.47&&z>3.625&&z<3.708)return .60;
 if(x< -8&&x> -12&&z>3.67&&z<5.05)return .60*clamp((5.02-z)/1.25,0,1);
 if(x>=-28&&x< -2.51&&z>=1.25&&z<=3.698)return .60;
 if(z<=-1.36&&z>=-5.46&&x>=-2.95&&x<=.86)return .60;
 if(z<=-5.46&&z>=-16.16&&x>=-2.94001&&x<=2.97){
  if(z<=-11.735||x>=-1.62)return .60;
  const base=z< -7.8?.045:.15;
  return Math.max(base,.60-.15*clamp((-1.88-x)/.33,0,4))
 }
 if(z< -16.16&&z>=-17.22&&x>=-2.58&&x<=.86)return .15+.45*clamp((z+17.18)/.998,0,1);
 if(x> -12&&x< -8&&z<1.25&&z>=-5.47)
  return .15+.45*clamp((z+5.30)/1.025,0,1);
 if(x>=.86&&x<=5.05&&z>=-5.40&&z< -1.5)return .60;
 if(x< -1.62&&x>=-2.51&&z>=1.24&&z<=3.70)return .39+.21*clamp((-1.6-x)/.59,0,1);
 if(x>=-1.62&&x<=.86&&z>=-1.36&&z<-.70)return .39+.21*clamp((-.70-z)/.61,0,1);
 if(x>=-1.62&&x<5.12&&z>=-1.50&&z<=3.70)return .39;
 if(x>=5.12&&x<10.84&&z>=.30&&z<=4.69)return .39;
 if(x>=6.965&&x<10.84&&z>4.69&&z<5.71)return .39*clamp((5.71-z)/1.02,0,1);
 if(x>=10.84&&x<=11.86&&z>=1.45&&z<=4.69)return .39*clamp((11.86-x)/1.02,0,1);
 if(z>=3.698&&z<8.16&&x> -2.49&&x<6.965&&(x<2.37&&z<7.78||z<=4.69||Math.hypot((x-2.33)/1.5,(z-4.69)/1.12)<3.09))return .39;
 if(z>=7.73&&z<=12.25&&Math.abs(x)<3.92)return .39*clamp((12.20-z)/.923,0,1);
 return null
}
function routeRoom(x,z){
 if(mode==='climb'){
  let r=stairRun,[u,t]=rUV(r,x,z);
  return Math.abs(u)<r.half&&t>-.19&&t<r.stop&&(t>=r.turn||Math.abs(u)>r.gap)
 }
 let junction=bridgeFree(x,z,seamFloor());if(junction!==null)return junction;
 if(mode!=='walk'&&mode!=='hall' &&mode!=='upper')return null;
 let f=mode==='hall'?1:mode==='walk'?0:passageFloor;
 // Real floor openings. The end well approaches north, the entrance well south.
 for(let r of routes9){
  const [u,t]=rUV(r,x,z);
  if(f>=(r.low||0)&&f<=r.top&&Math.abs(u)<r.half+.427&&t>=r.bottom&&t<r.stop+.421){
   if(Math.abs(u)>=r.half)return false;
   if(t<-.05&&r.sign<0&&t<-.33)return true;
   if(t>=.105)return false;
   return Math.abs(u)>r.gap&&(u>0?f<r.top:f>(r.low||0))
  }
 }
 if(f>0&&z>3.28&&x>-2.389&&x<2.57){
   if(x< -2.091||x>1.891||z>7.05||f<5&&x>-.36&&z<3.98)return false;
   return true
 }
 if(f>=5)return z>=1.794&&z<=3.464&&x>-4.99&&x<1.87;

 if(f>0){
  if(z<=-15.98)return rearFloor(x,z,f);
  if(z< -7.76)return (x> -2.246&&x<-.285)||(x>-.36&&x<5.12&&officeRoom(x,z,1));
  if(z<=1.604){
    if(x< -24.65)return false;
    if(z< -5.76&&z> -7.18&&x> -7.56&&x<-.29)return true;
    if(x< -2.98)return nearRooms(x,z,f);
    if(x<-.28)return x> -2.582;
    if(x<5.09)return officeRoom(x,z,0);
    if(f===1&&x<11.91&&z<-5.81&&z> -7.22)return !(x>7.52&&x<8.46&&z< -6.79);
    if(f===1&&x<11.91)return null;
    return false
  }
  if(x>=-.29&&z<3.32)return officeRoom(x,z,0)
 }
 if(!f&&x>=-25.62&&x< -19.78&&z< -3.48&&z>=-8.17)return false;
 if(!f&&z>=-5.74&&z<=1.604&&((x>=-24.65&&x< -12)||(x> -8&&x< -3.11)))return nearRooms(x,z,0);
 // Front gallery meeting both stair mouths.
 if(x>-28.28&&x<(f?-.29:-2.35)&&z>=1.24&&z<=3.697){
   if(x< -27.52||f&&x>-.366)return false;
   if(z<1.604&&x<-2.62&&!(x> -11.513&&x< -8.488))return false;
   if(x< -5.37&&z>3.247&&(f||x< -11.384||x> -8.616))return false;
   if(z>2.607&&x< -7.12&&Math.abs(x-4*Math.round(x/4))<.432)return false;
   if(x< -2.13&&x> -2.827&&z>3.208)return false;
   return true
 }
 if(x>-11.513&&x< -8.488&&z>=-5.921&&z<=1.60)return true;
 if(f===0){
  const office=frontOfficeCan(x,z);
  if(office!==null)return office;
  // Do not bypass the post or step straight off the rear landing.
  if(z< -5.46&&z>=-16.32&&x>=-3.31&&x<.63){
    if(z> -5.70&&x< -1.37)return false;
    if(Math.abs(z+11.97)<.487&&Math.abs(x+2.86)<.446)return false;
    if(z< -11.53&&x< -2.44)return false;
    if(z< -11.50&&z> -11.81&&x< -1.79)return false;
    if(z< -15.89&&x< -2.36)return false;
    return true
  }
  if(z>=-5.46&&z<=1.51&&x>=-3.11&&x<.63)return x> -1.37;
  if(x>5.27&&x<7.78&&z>=-5.8&&z<.56){
   if(z< -4.68)return x<7.54;
   if(z< -.47)return x<6.56;
   return x<7.60
  }
  if(x>=-2.49&&x<11.86&&z>=-1.50&&z<8.48){
   if(x>4.77&&z<.56||x>7.66&&x<10.87&&z<1.48)return false;
   if(x< -2.078&&z>3.23)return false;
   if(Math.abs(x-4.05)<.50&&Math.abs(z-2.74)<.50||Math.hypot(x-4.07,z-3.50)<.46)return false;
   if(x>2.11&&x<3.28&&z>4.21&&z<6.48||x>3.05&&x<4.02&&z>4.81&&z<5.89)return false;
   if(x>6.96&&z>4.39&&z<5.74)return x>7.16&&x<10.7;
   if(x>6.96&&z>=5.74)return null;
   if(x>2.337&&z>4.45){
    if(z<4.69)return x<6.43;
    const d=Math.hypot((x-2.33)/1.5,(z-4.69)/1.12);
    if(d>2.33&&d<3.34)return false;
    if(d>=3.34)return null;
   }
   if(Math.abs(x-2.436)<.32&&Math.abs(z-7.85)<.48)return false;
   return true
  }
  if(x>=7.78&&x<=11.12&&z<-.08)return null;
  if(x>=.63&&x<12.35&&z>=-5.46&&z<.56)return false;
  if(x>=-28&&x< -5.41&&z>3.693&&z<4.05)return x> -11.367&&x< -8.633;
  if(x< -8.33&&x> -11.71&&z>3.67&&z<5.03)return x> -11.39&&x< -8.61;
  if(z<1.25&&z> -5.85&&x>-24.15&&x< -2.92)return false;
 }
 if(mode==='upper'){
  if(z< -5.791&&z> -7.29&&x>-27.46&&x<11.35){
   if(z<-6.745&&Math.abs(x-4*Math.round(x/4))<.428)return false;
   if(x>5.13&&x<11.05)return z< -5.88;
   return true
  }
  return false
 }
 return null
}
function routeStep(){
 if(transferFloor())return true;
 const x=pos.x,z=pos.z;
 if(mode==='walk'||mode==='upper'||mode==='hall'){
  let f=mode==='hall'?1:mode==='walk'?0:passageFloor;
  for(let r of routes9){
   const [u,d]=rUV(r,x,z);
   if(f>=(r.low||0)&&d>0&&d<.127&&Math.abs(u)<r.half&&f<=r.top){
    stairRun=r;stairBase=f-(u<0?1:0);mode='climb';break
   }
  }
 }
 if(mode==='upper'){pos.y=frontSurface(passageFloor)+1.68;return true}
 if(mode!=='climb')return false;
 let r=stairRun,[u,d]=rUV(r,x,z),down=u<0;
 if(d<=0){
  passageFloor=stairBase+(down?1:0);stairRun=null;
  mode=passageFloor===0?'walk':passageFloor===1?'hall':'upper';
  pos.y=frontSurface(passageFloor)+1.68;
  msg(r.name+' · '+(passageFloor+1)+' 楼'+(r.along?'　沿过道到桥接楼教室':r.pitch?'　操场外廊':passageFloor===1?'　沿前院外廊可到教室':''));
  return true
 }
 const q=clamp(d/r.length,0,1),a=frontSurface(stairBase),B=frontSurface(stairBase+1);
 pos.y=1.68+a+(B-a)*(down?2-q:q)/2;return true
}

function seamFloor(){
 return mode==='wdeck'?westStorey:mode==='walk'?0:mode==='hall'?1:mode==='upper'?passageFloor:-1
}
function bridgeFree(x,z,f){
 if(f<0||f>5)return null;
 if(x>=-28.38&&x< -24.63&&z>=-8.0&&z<1.62){
  if(mode==='wdeck')return false;
  if(x< -27.63)return Math.abs(z+1.55)<.478;
  if(z< -7.18||f===5&&(z>-.56||x> -26.01&&z> -3.94))return false;
  if(z>=-3.57)return x< -25.04;
  if(x>=-25.62)return null;
  if(x>-25.99&&z> -4.514)return false;
  if(x>-25.99&&!(Math.abs(z+5.86)>.347&&(z> -5.86?f<5:f>0)))return false;
  return true
 }
 if(x>=-28.38&&x< -25.62&&z>=1.62&&z<3.7&&x< -27.6)return false;
 if(x> -28.38||x< -41||z< -9||z>10)return null;
 const [u,v]=bLocal(x,z),w=u-bm*v;
 if(w<-.14||v< -5.84||v>5.91)return null;
 if(v< -3.93)return v> -5.21;
 if(w<.404||v>5.09)return false;
 if(v< -3.122)return Math.abs(u-1.2)<.429;
 if(z< -1.93&&x> -29.82)return false;
 if(u<2.222&&v<-(f?1.42:2.36))return Math.abs(u-1.2)<.429;
 if(u<.76&&v<-.85)return false;
 if(u>3.48&&u<5.48&&v< -1.91)return false;
 if(f&&u>1.092&&u<6.36&&v>.899&&v<4.987)return false;
 return true
}
function passageY(x,z,f){
 if(f<0||f>5||x> -28||x< -41||z>10||z< -9)return null;
 let [u,v]=bLocal(x,z);
 if(u-bm*v<-.141||v>5.91||v< -5.84)return null;
 const a=frontSurface(f),d=wy+H*f-a;
 return a+d*clamp((-v-3.57)/(f?1.884:.942)+1,0,1)
}
function transferFloor(){
 const f=seamFloor(),h=passageY(pos.x,pos.z,f);
 if(h===null)return false;
 if(f){
  const [u,v]=bLocal(pos.x,pos.z);
  if(v< -3.58){mode='wdeck';westStorey=f}
  else {passageFloor=f;mode=f===1?'hall':'upper'}
 }
 pos.y=h+1.68;return true
}
function rUV(r,x,z){if(r.pitch){let [a,b]=pitchLocal(2,x,z);return [a-r.mid,b-r.start]}return r.along?[z-r.mid,x-r.start]:[x-r.mid,(z-r.start)*r.sign]}

routes9.push(farRise);

