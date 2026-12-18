// Both new wells are served by the same arcade. The active pair disambiguates
// stacked runs without a position jump at either landing.
const routes9=[
 {name:'主楼',mid:-3.90,half:1.01,gap:.269,sign:1,start:3.70,length:2.70,bottom:-.296,turn:2.985,stop:3.32,top:6},
 {name:'连廊西端',mid:galleryStair.mid,half:1.343,gap:.344,sign:1,start:galleryStair.start,length:galleryStair.length,bottom:0,turn:galleryStair.length+.33,stop:classroom.west-galleryStair.start-.46,top:5,along:true}
];
let passageFloor=0, stairRun=null, stairBase=0;
function entryHeight(x,z){
 const {level:high,edge,run,count,inner,innerCount}=forecourt;
 const lobby=portal.level;
 if(x>=classroom.west&&x<classroom.east&&z>=classroom.north&&z<1.25)
  return high+platformHeight(x,z);
 if(z>=-5.46&&z<1.25&&x> -8&&x< -3.11)return high;
 if(x>5.12&&x<7.85&&z<.3&&z> -5.6)return z<-.69?.15:z<-.37?.30:lobby;
 if(x>=galleryStair.west-.38&&x<classroom.west&&z>=galleryStair.north&&z<1.26)return high;
 if(x> -5.33&&x< -2.47&&z>3.625&&z<3.708)return high;
 if(x> -12&&x< -8&&z>=edge&&z<=edge+count*run)
  return treadTop(forecourt,Math.floor((z-edge)/run));
 if(x>=-28&&x< -1.62&&z>=1.25&&z<=edge)return high;
 if(z<=-1.36&&z>=-5.46&&x>=-2.95&&x<=.86)return .60;
 if(z<=-5.46&&z>=-16.16&&x>=-2.94001&&x<=2.97){
  const {edge:start,run:depth,sections}=officeSteps;
  if(x<start)for(const [n,s,count,base] of sections){
   if(z<=n||z>s)continue;
   const i=Math.floor((start-x)/depth);
   if(i<count)return officeTread(i);
   return base
  }
  return high
 }
 if(z< -16.16&&z>=-17.22&&x>=-2.58&&x<=.86)return .60-.15*clamp(Math.floor((-16.16-z)/.338),0,3);
 if(x> -2.42&&x<2.42&&z< -16.16&&z>=rowEdge)return .15;
 if(x> -12&&x< -8&&z<1.25&&z>=-5.47)
  return high-(high-.15)*clamp(Math.floor((inner-z)/run),0,innerCount)/innerCount;
 if(x>=.86&&x<=5.05&&z>=-5.40&&z< -1.5)return .60;
 if(x>=-1.62&&x<=.86&&z>=-1.36&&z<-.70)return z< -1.03?.60:(lobby+.60)/2;
 if(x>=-1.62&&x<5.12&&z>=-1.50&&z<=3.70)return lobby;
 if(x>=5.12&&x<10.84&&z>=.30&&z<=4.69)return lobby;
 if(x>=6.965&&x<10.84&&z>4.69&&z<5.71)return treadTop(portal,Math.floor((z-4.69)/.34));
 if(x>=10.84&&x<11.86&&z>=1.45&&z<=4.69)return treadTop(portal,Math.floor((x-10.84)/.34));
 if(z>=3.698&&z<8.16&&x> -2.49&&x<6.965&&(x<2.37&&z<7.78||z<=4.69||Math.hypot((x-2.33)/1.5,(z-4.69)/1.12)<3.09))return lobby;
 if(z>=7.76&&z<=portal.edge+portal.count*portal.run){
  const i=Math.max(0,Math.floor((z-portal.edge)/portal.run));
  if(Math.abs(x)<=3.62+.14*i)return treadTop(portal,i)
 }
 return null
}
function platformHeight(x,z){
 return x> -13.32&&x< -12&&Math.abs(z+3.24)<2.23?.13:0
}
function linkFree(x,z,f){
 if(f!==1||x<-.52||x>link2.end||z<.72||z>link2.south+link2.half+.5||x<2.57&&z>3.28)return null;
 if(x<5.09&&z<=1.604&&x>=-.28)return false;
 if(x<-.28)return z>1.604&&z<3.28?true:null;
 if(x<5.09)return z>1.604&&z<3.24&&(x<4.64||z>2.54);
 const {half,bend,z:first,south,door}=link2,d=half-.32;
 if(x<5.74&&z>3.24)return false;
 if(x>=door-1.28)return Math.abs(z-south)<.55;
 return x<=bend+d&&Math.abs(z-first)<=d||
        Math.abs(x-bend)<=d&&z>=first&&z<=south||
        x>=bend-d&&Math.abs(z-south)<=d
}
function routeRoom(x,z){
 if(mode==='climb'){
  let r=stairRun,[u,t]=rUV(r,x,z);
  return Math.abs(u)<r.half&&t>-.19&&t<r.stop&&(t>=r.turn||Math.abs(u)>r.gap)
 }
 let junction=bridgeFree(x,z,seamFloor());if(junction!==null)return junction;
 if(mode!=='walk'&&mode!=='hall' &&mode!=='upper')return null;
 let f=mode==='hall'?1:mode==='walk'?0:passageFloor;
 // Claim all three stair mouths before the surrounding room or porch.
 for(const r of routes9){
  const [u,t]=rUV(r,x,z);
  if(f>r.top||Math.abs(u)>=r.half+.427||t<r.bottom||t>=r.stop+.421)continue;
  if(Math.abs(u)>=r.half||t>=.105)return false;
  return Math.abs(u)>r.gap&&(u>0?f<r.top:f>0)
 }
 const north=northWalk(x,z,f);if(north!==null)return north;
 const link=linkFree(x,z,f);if(link!==null)return link;
 if(f===5&&z< -15.98)return rearFloor(x,z,f);
 if(f>0&&z>3.28&&x>-2.389&&x<2.57){
   if(x< -2.091||x>1.891||z>7.05||f<5&&x>-.36&&z<3.98)return false;
   return true
 }
 if(f>=5)return z>=1.794&&z<=3.464&&x>-4.99&&x<1.87;

 if(f>0){
  if(z<=-15.98)return rearFloor(x,z,f);
  if(z< -7.76)return (x> -2.246&&x<-.285)||(x>-.36&&x<5.12&&officeRoom(x,z,1));
  if(z<=1.604){
    if(x<classroom.west)return false;
    if(z< -5.76&&z> -7.18&&x> -7.56&&x<-.29)return true;
    if(x< -2.98)return nearRooms(x,z,f);
    if(x<-.28)return x> -2.582;
    if(x<5.09)return officeRoom(x,z,0);
    // The office has no door into a second stair or the east service bay.
    return false
  }
  if(x>=-.29&&z<3.32)return officeRoom(x,z,0);
  if(f===1&&x>=5.09&&z>1.6)return false
 }
 if(!f&&z<=1.604&&((x>=classroom.west&&x< -12&&z>=-7.91)||(x> -8&&x< -3.11&&z>=-5.74)))return nearRooms(x,z,0);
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
  if(x>=7.54&&x<=12.29&&z>=-5.8&&z<.56)return false;
  if(x>=.63&&x<12.35&&z>=-5.46&&z<.56)return false;
  if(x>=-28&&x< -5.41&&z>3.693&&z<4.05)return x> -11.30&&x< -8.70;
  if(x< -8.02&&x> -11.98&&z>3.67&&z<forecourt.edge+forecourt.run*forecourt.count+.15)
   return x> -11.30&&x< -8.70;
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
   if(d>0&&d<.106&&Math.abs(u)<r.half&&f<=r.top&&(u>0?f<r.top:f>0)){
    stairRun=r;stairBase=f-(u<0?1:0);mode='climb';break
   }
  }
  if(mode!=='climb'&&lectureStep(f))return true
 }
 if(mode==='upper'){pos.y=(passageFloor===5&&z< -15.98?eastFloor(5):frontSurface(passageFloor))+1.68+platformHeight(x,z);return true}
 if(mode!=='climb')return false;
 let r=stairRun,[u,d]=rUV(r,x,z),down=u<0;
 if(d<=0){
  passageFloor=stairBase+(down?1:0);stairRun=null;
  mode=passageFloor===0?'walk':passageFloor===1?'hall':'upper';
  pos.y=(r.pitch?eastFloor(passageFloor):frontSurface(passageFloor))+1.68;
  if(r.pitch)eastFloorButtons(passageFloor);
  msg(r.name+' · '+(passageFloor+1)+' 楼'+(r.along?'　沿过道到桥接楼教室':r.pitch?'　操场外廊':passageFloor===1?'　沿前院外廊可到教室':''));
  return true
 }
 if(r.pitch)pos.y=1.68+eastTread(stairBase,down,d);
 else{
  const n=r.along?11:10,j=clamp(Math.floor(d*n/r.length),0,n);
  const a=frontSurface(stairBase),B=frontSurface(stairBase+1);
  const k=down?2*n-Math.min(n,j+(r.along?0:1)):Math.min(n,j+1);
  pos.y=1.68+a+(B-a)*k/(2*n)
 }
 return true
}

function seamFloor(){
 return mode==='wdeck'?westStorey:mode==='walk'?0:mode==='hall'?1:mode==='upper'?passageFloor:-1
}
function galleryStairAccess(x,z,f){
 const {west,north,south,mid,start}=galleryStair;
 if(x<west-.38||x>=classroom.west||z<north-.30||z>=1.62)return null;
 if(mode==='wdeck'||x>=classroom.west-.4||z<mid-1.34||f===5&&z>-.56)return false;
 if(x<west+.37)return Math.abs(z+1.55)<.478;
 if(z>south+.34)return true;
 if(x<start-.35)return true;
 if(z>mid+1.34||Math.abs(z-mid)<.344)return false;
 // Let the paired-flight logic take over at the first riser.
 if(x>=start)return null;
 return z>mid?f<5:f>0
}
function bridgeFree(x,z,f){
 if(f<0||f>5)return null;
 const approach=galleryStairAccess(x,z,f);if(approach!==null)return approach;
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
 const n=bridgeSteps(f);
 return a+d*clamp(n-Math.floor((v+3.57)/.314),0,n)/n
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

