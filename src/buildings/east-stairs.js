// One stair at the eastern end of the field gallery. All landings, steps,
// guard rails, sight lines and collisions are in pitchParts[2] coordinates.
function eastLanding(u,v,f){
 const r=farRise,x=u-r.mid;
 if(v< -3.94)return u<pitchParts[2].len-.45;
 if(Math.abs(x)>=r.half||v>=r.start)return false;
 if(v<r.start-.42)return true;
 return Math.abs(x)>r.gap&&(x>0?f<r.top:f>0)
}
function eastSteps(f){return f===0?9:11}
function eastTread(f,returning,t){
 const n=eastSteps(f),i=clamp(1+Math.floor(t*n/farRise.length),0,n);
 const a=eastFloor(f),b=eastFloor(f+1);
 return a+(b-a)*(returning?2*n-i:i)/(2*n)
}
function buildEastStair(q){
 const r=farRise,g=group(q,r.mid,0,0),stone=hallStone(),{walnut,iron,mint,lime}=joinery();
 const frame=0x436358,edge=0x827f78,light=new T.MeshBasicMaterial({color:0xfff9e3});
 const b=(...args)=>box(g,...args);
 const beam=(x,z,w,d,a,y,m)=>b(x,(a+y)/2,z,w,y-a,d,m);
 const run=r.length,end=r.end,back=5.74,depth=back-end,halfZ=(end+back)/2;
 // The front landing is part of the gallery. The return looks through the
 // end window at the half-storey instead of into another classroom wall.
 beam(0,(-3.76+r.start)/2,4.14,3.76+r.start,.14,eastFloor(0),stone);
 beam(-2.07,1.01,.16,9.62,.14,6*H,lime);
 beam(0,back,4.18,.22,.14,(eastFloor(0)+eastFloor(1))/2,ivory);
 for(let f=0;f<=r.top;f++){
  const y=eastFloor(f),ceiling=f===r.top?6*H-.073:eastFloor(f+1)-.22;
  const head=Math.min(y+2.65,ceiling-.27);
  beam(0,-3.52,4.16,.21,head,ceiling,lime);
  for(const s of [-1,1]){
   beam(1.898*s,-3.53,.23,.32,y,head,ivory);
   beam(1.976*s,-2.51,.035,2.05,y,y+1.02,mint);
   beam(1.976*s,-2.51,.04,2.05,y+1.02,y+1.067,frame)
  }
  const h=(ceiling+head)/2;
  label(g,0,h,-3.645,1.69,Math.min(.36,ceiling-head-.04),'东 梯   ·   '+(f+1)+' 楼','#26574e','#fff3ce',pi);
  b(0,ceiling-.062,-2.61,1.39,.083,.216,light);
  // Enclose only the unused half at the lowest and highest landings.
  if(!f||f===r.top){
   const x=f?1.014:-1.014;
   beam(x,r.start+.052,2.032,.111,y,ceiling,lime);
   beam(x,r.start-.016,2.032,.032,y,y+1.07,mint);
   label(g,x*.75,y+1.66,r.start-.022,1.16,.32,f?'六 楼  ·  下 楼':'一 楼  ·  上 楼','#31574d','#fff4dc',pi)
  }
  if(f===r.top)break;
  const Y=eastFloor(f+1),mid=(y+Y)/2,n=eastSteps(f),runStep=run/n;
  const next=f===r.top-1?6*H-.071:(Y+eastFloor(f+2))/2-.21;
  beam(0,halfZ-.055,4.126,depth-.11,mid-.208,mid,stone);
  b(0,next-.053,halfZ,1.47,.082,.216,light);
  const sill=mid+.94,lintel=mid+2.59;
  beam(0,back,4.18,.22,mid,sill,ivory);
  beam(0,back,4.18,.22,lintel,next+.24,ivory);
  for(const s of [-1,1])beam(s*1.762,back,.676,.22,sill,lintel,ivory);
  beam(0,back,2.86,.034,sill,lintel,groundGlaze);
  b(0,sill,back,3.08,.078,.40,edge);
  for(let i=-2;i<=2;i++)beam(i*.71,back,.061,.146,sill,lintel,frame);
  for(const h of [sill,lintel-.4,lintel])b(0,h,back,2.92,.054,.15,frame);
  for(const s of [1,-1]){
   const x=s*.996,low=s>0?y:Y;
   const rail=t=>low+.965+(mid-low)*t/run;
   for(let j=0;j<n;j++){
    const t=(j+.5)*runStep,z=r.start+t,top=eastTread(f,s<0,t);
    b(x,top-.144,z,1.872,.288,runStep,stone);
    b(x,top+.002,z-s*(runStep/2-.049),1.85,.005,.026,edge);
    rod(g,s*.109,top-.061,z,s*.109,rail(t),z,.019,iron,7)
   }
   b(x,(low+mid)/2-(s>0?.136:.265),r.start+run/2,1.874,.149,Math.hypot(run,mid-low),lime).rotation.x=-Math.atan2(mid-low,run);
   for(const X of [s*.109,s*1.862]){
    rod(g,X,rail(0),r.start,X,rail(run),end,.041,walnut);
    for(const t of [0,run])rod(g,X,rail(t)-.976,r.start+t,X,rail(t),r.start+t,.031,iron)
   }
   // A painted dado follows the stair angle and terminates at the landing.
   const geo=new T.BoxGeometry(.029,1.04,run),v=geo.attributes.position;
   for(let i=0;i<v.count;i++)v.setY(i,v.getY(i)+v.getZ(i)*(mid-low)/run);
   geo.computeVertexNormals();mesh(g,geo,mint,1.989*s,(low+mid)/2+.49,r.start+run/2);
   b(1.989*s,mid+.52,halfZ,.03,1.04,depth,mint);
   rod(g,s*1.98,low+1.038,r.start,s*1.98,mid+1.038,end,.023,frame)
  }
  rod(g,-.109,mid+.965,end,.109,mid+.965,end,.041,walnut);
  if(f)rod(g,-.109,y+.965,r.start,.109,y+.965,r.start,.041,walnut)
 }
}
function stepUpdate(){
 if(routeStep())return;
 westStep();
 if(mode==='hall')pos.y=frontSurface(1)+1.68+platformHeight(pos.x,pos.z)
}
