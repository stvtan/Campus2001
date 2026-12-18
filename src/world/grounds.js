// Seating tiers are twice as deep and twice as high as the aisle steps.
const stand={x:-44,z:-88,first:-51,last:51.5,aisles:[-45,-23,23,45],
 run:.35,rise:.17,steps:24,back:-9.36};
function standY(x,z){
 const s=stand,t=z-s.z;
 if(x>s.x||t<s.first||t>s.last)return 0;
 const step=s.aisles.some(a=>Math.abs(a-t)<1)?1:2;
 return Math.min(s.steps,step*(1+Math.floor((s.x-x)/(step*s.run))))*s.rise
}
// Keep the north bend and the football markings on their survey anchors.
const trackBends={north:36.68,south:35.58,radius:17.52,lane:1.135};
function buildGrounds() {
  const root=group(scene,-16.55,fieldRise,-88.9), TAU=Math.PI*2, pi=Math.PI;
  const chalk=0xe6e6db, rail=0x70a6b9, trim=0x88a5a2, metal=0xb3b9b9, grout=0x65746e;
  let state=12162001;
  function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})}
  function pigment(ctx,options={},repeat=false){
    const tex=new T.CanvasTexture(ctx.canvas);
    if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping;
    tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
    return new T.MeshStandardMaterial({map:tex,roughness:.96,...options})
  }
  // Layer broad patches of faded paint with fine aggregate, at a fixed seed.
  function grain(ctx,scale,alpha){
    const w=ctx.canvas.width,h=ctx.canvas.height,n=canvas(Math.ceil(w/scale),Math.ceil(h/scale));
    const data=n.createImageData(n.canvas.width,n.canvas.height),a=data.data;
    for(let i=0;i<a.length;i+=4){
      const f=(rand()+rand())*127.5;
      a[i]=a[i+1]=a[i+2]=f;a[i+3]=255;
    }
    n.putImageData(data,0,0);ctx.save();ctx.resetTransform();ctx.globalAlpha=alpha;
    ctx.globalCompositeOperation='overlay';ctx.drawImage(n.canvas,0,0,w,h);ctx.restore()
  }
  function lanePaint(){
    const c=canvas(1400,3360);
    c.scale(28,28);c.translate(26.45,60);
    c.fillStyle='#788864';c.fillRect(-26.45,-60,50,120);
    const {north,south,radius:r,lane:d}=trackBends,edge=r+d*4;
    function oval(q){
      c.beginPath();
      c.arc(0,-north,q,pi,TAU);c.lineTo(q,south);
      c.arc(0,south,q,0,pi);c.closePath()
    }
    function line(x,z,s,t,w,col){
      c.beginPath();c.moveTo(x,z);c.lineTo(s,t);
      c.lineWidth=w;c.strokeStyle=col;c.stroke()
    }
    function dot(x,z,r,col){c.fillStyle=col;c.beginPath();c.arc(x,z,r,0,TAU);c.fill()}
    function circle(x,z,r,start=0,end=TAU){c.beginPath();c.arc(x,z,r,start,end);c.stroke()}
    oval(edge+.25);c.fillStyle='#99554b';c.fill();
    for(let i=0;i<4;i++){
      const m=r+d*(i+.5);
      oval(m);c.strokeStyle=['#99544a','#9e5148','#a3564a','#a1564b'][i];c.lineWidth=d;c.stroke();
      oval(m);c.strokeStyle='rgba(255,219,190,.06)';c.lineWidth=d*.48;c.stroke()
    }
    // In addition to the oval, six sprint lanes extend beyond both bends on the west.
    c.fillStyle='#9e5348';c.fillRect(-25.45,-54.26,7.99,108.52);
    // The worn green infield is inferred from later photos. The 2001 surfacing is uncertain.
    c.save();c.beginPath();c.rect(-17.43,-33.82,34.86,67.64);c.clip();
    c.fillStyle='#607454';c.fillRect(-17.43,-33.82,34.86,67.64);
    // Fine joins in the fabric, burnished through the middle and in front of the goals.
    for(let i=-32;i<=32;i+=4){
      c.fillStyle=(i%8)?'rgba(47,59,47,.045)':'rgba(220,213,169,.037)';c.fillRect(-17.43,i,34.86,4);
      line(-17.43,i,17.43,i,.032,'rgba(40,61,49,.19)')
    }
    for(let [x,z,w,h,a] of [[0,31.42,6,3.3,.47],[0,-31.42,5.6,3.6,.43],[0,.16,6,6,.28],[.44,-2,9,26,.1],[-15.9,3,1.45,26,.11]]){
      c.save();c.translate(x,z);c.scale(w,h);
      const f=c.createRadialGradient(0,0,0,0,0,1);
      f.addColorStop(0,'rgba(174,160,119,'+a+')');f.addColorStop(1,'rgba(145,135,102,0)');
      c.fillStyle=f;c.fillRect(-1,-1,2,2);c.restore()
    }
    c.restore();
    for(let i=0;i<1200;i++){
      let x=rand()*50-26.45,z=rand()*120-60;
      c.lineCap='round';
      line(x,z,x+(rand()-.5)*.36,z+(rand()-.5)*.49,rand()*.055,
           rand()>.55?'rgba(68,52,34,.14)':'rgba(243,212,157,.14)')
    }
    // Restrained, partly worn football markings.
    const faded='rgba(233,232,213,.58)';
    c.strokeStyle=faded;c.lineWidth=.088;c.strokeRect(-16.1,-32.55,32.2,65.1);
    line(-16.1,0,16.1,0,.088,faded);circle(0,0,5.1);dot(0,0,.14,faded);
    for(let k of [-1,1]){
      c.save();c.scale(1,k);c.strokeRect(-10.15,-32.55,20.3,9.05);c.strokeRect(-5.36,-32.55,10.72,3.55);
      dot(0,-25.5,.14,faded);circle(0,-25.5,4.55,.455,pi-.455);
      circle(-16.1,-32.55,.82,0,pi/2);circle(16.1,-32.55,.82,pi/2,pi);c.restore()
    }
    const white='rgba(246,237,217,.82)';
    c.lineWidth=.075;c.strokeStyle=white;
    for(let i=0;i<=4;i++){oval(r+i*d);c.stroke()}
    for(let side of [1]){
      c.save();c.scale(side,side);
      line(r,south-2,edge,south-2,.095,white);
      c.textAlign='center';c.textBaseline='middle';c.font='bold 0.78px sans-serif';
      c.fillStyle=white;
      for(let i=0;i<4;i++){
        let x=r+d*i;
        c.save();c.translate(x+d*.5,south-1.28);c.scale(.008,.008);c.font='bold 99px sans-serif';
        c.fillText(String(i+1),0,0);c.restore();
        for(let z=-35;z<34;z+=5){line(x,z,x+.18,z,.07,white)}
        line(x,-north+.8+i*d*pi,x+d,-north+.8+i*d*pi,.083,white)
      }
      for(let j=0;j<4;j++){
        let angle=-(j+.2)*pi*.034;
        c.save();c.translate(0,-north);c.rotate(angle);
        line(r+j*d,.01,r+(j+1)*d,.01,.083,white);c.restore()
      }
      c.restore()
    }
    for(let i=0;i<=6;i++){
      const x=-r-i*d;
      if(i>4)line(x,-54.2,x,54.2,.078,white);
      else {line(x,-54.2,x,-north,.078,white);line(x,south,x,54.2,.078,white)}
      if(i<6){
        c.save();c.translate(x-d*.5,-53.1);c.rotate(pi);c.scale(.008,.008);
        c.textAlign='center';c.textBaseline='middle';c.font='bold 99px sans-serif';c.fillStyle=white;
        c.fillText(String(i+1),0,0);c.restore();
        for(let z=-42.5;z<48;z+=10)line(x,z,x-.18,z,.07,white)
      }
    }
    for(const z of [-52.35,7.65,47.65])line(-r,z,-r-6*d,z,.10,white);
    // Linear drainage channels and their rectangular grates.
    for(const x of [-25.98,22.95]){
      line(x,-52,x,52,.26,'#b4afa1');line(x,-52,x,52,.19,'#5f6257');
      for(let i=-51.95;i<52;i+=.12)line(x-.105,i,x+.105,i,.043,'#9a9b8f')
    }
    let g=c.createLinearGradient(-26,0,-23,0);g.addColorStop(0,'rgba(46,45,34,.19)');g.addColorStop(1,'rgba(40,44,36,0)');
    c.fillStyle=g;c.fillRect(-26.45,-51.5,3.45,103);
    grain(c,94,.089);grain(c,25,.079);grain(c,5,.088);grain(c,1,.26);
    return pigment(c)
  }
  const plane=new T.PlaneGeometry(50,120);plane.rotateX(-Math.PI/2);
  const surface=mesh(root,plane,lanePaint(),-1.45,.016,0);
  surface.castShadow=false;surface.receiveShadow=true;

  // A gently sagging fine mesh is modelled independently of the metal goal frame.
  const nc=canvas(64,64);
  nc.fillStyle='#000000';nc.fillRect(0,0,64,64);
  nc.strokeStyle='#b8b8b8';nc.lineWidth=3.6;
  nc.beginPath();nc.moveTo(32,0);nc.lineTo(32,64);nc.moveTo(0,32);nc.lineTo(64,32);nc.stroke();
  const netMask=new T.CanvasTexture(nc.canvas);
  netMask.wrapS=netMask.wrapT=T.RepeatWrapping;netMask.anisotropy=4;
  const net=new T.MeshStandardMaterial({color:chalk,alphaMap:netMask,side:T.DoubleSide,transparent:true,depthWrite:false});
  function cloth(parent,n,m,s,t,material,point){
    const v=[],uv=[],idx=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const a=i/n,b=j/m;v.push(...point(a,b));uv.push(a*s,(1-b)*t);
      if(i<n&&j<m){const k=j*(n+1)+i;idx.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(idx);geo.computeVertexNormals();const o=mesh(parent,geo,material);
    if(material===net)o.castShadow=false;
    return o
  }
  // Narrow blue-painted uprights and a pale crossbar in field08. Keep the original goal line.
  const post=0x6596a5,brace=0x879c9c;
  net.opacity=.52;net.forceSinglePass=true;
  for(const sign of [1,-1]){
    const frame=group(root,0,.018,32.55*sign,sign===1?0:pi);
    rod(frame,-2.54,2.11,0,2.54,2.11,0,.038,chalk,10);
    rod(frame,-2.5,.027,1.23,2.5,.027,1.23,.017,brace);
    rod(frame,-2.5,2.045,.46,2.5,2.045,.46,.012,brace);
    for(const k of [-1,1]){
      const x=k*2.5;
      rod(frame,x,.006,0,x,2.11,0,.04,post,10);
      cyl(frame,x,.048,0,.049,.059,.096,0x597982,10);
      rod(frame,x,.022,0,x,.022,1.23,.021,brace);
      rod(frame,x,2.11,0,x,2.045,.46,.017,brace);
      rod(frame,x,2.045,.46,x,.022,1.23,.016,brace);
      rod(frame,x,.022,.31,x,.55,0,.012,metal);
      cloth(frame,4,8,8,18,net,(u,v)=>[x+.04*k*Math.sin(pi*u)*Math.sin(pi*v),.025+(1-v)*2.02,u*(.46+.77*v)])
    }
    cloth(frame,14,8,44,19,net,(u,v)=>[(u-.5)*5,.025+(1-v)*2.02,.46+.77*v+.18*Math.sin(pi*u)*Math.sin(pi*v)]);
    cloth(frame,14,2,44,4,net,(u,v)=>[(u-.5)*5,2.10-v*.055-.055*Math.sin(pi*u)*Math.sin(pi*v),v*.46])
  }

  // One continuous screen on the field side of the rail, including the old landing.
  const screen=group(scene,0,fieldRise,0),green=0x34745f;
  const grid=new T.MeshStandardMaterial({color:0x285d49,alphaMap:netMask,side:T.DoubleSide,transparent:true,depthWrite:false});
  grid.forceSinglePass=true;
  const right=southApron.x-.11,screenZ=returnZ-.11;
  const panels=[[bendSteps.x,screenZ],[right,screenZ],[right,southApron.top]];
  for(let j=1;j<panels.length;j++){
    const [x,z]=panels[j-1],[X,Z]=panels[j];
    const L=Math.hypot(X-x,Z-z),n=Math.ceil(L/2.25),p=group(screen,x,0,z,-Math.atan2(Z-z,X-x));
    for(let i=j===1?0:1;i<=n;i++)cyl(p,L*i/n,1,0,.033,.033,2,green,8);
    // Terminate inside the upright so perpendicular rails do not overlap.
    for(let h of [.12,1.03,1.97])rod(p,.025,h,0,L-.025,h,0,.024,green);
    cloth(p,1,1,Math.round(L/.075),25,grid,(a,b)=>[L*a,.12+1.85*b,0]).castShadow=false
  }

  // Low moulded seats along the south terrace. One shared closed shell, curled front and back.
  const shell=new T.BufferGeometry(),pos=[],faces=[];
  const profile=[[-.229,.394],[-.206,.438],[-.13,.447],[.079,.417],[.15,.442],[.183,.537],[.213,.755],[.231,.786],
                 [.249,.77],[.238,.75],[.21,.53],[.176,.418],[.09,.381],[-.126,.407],[-.192,.403],[-.211,.383]];
  const N=profile.length;
  for(let i=0;i<5;i++){
    const t=(i-2)/2,k=t*t;
    for(let j=0;j<N;j++){
      const [z,h]=profile[j],b=Math.min(j,N-1-j),back=b>=5;
      pos.push(t*(b===0||b===7?.193:.222),h+k*(b===7?-.026:back?0:.026),z+k*(back?-.041:b<2?.027:0));
      if(i<4){
        const a=i*N+j,c=i*N+(j+1)%N;
        faces.push(a,c,a+N,c,c+N,a+N)
      }
    }
    if(i===0||i===4)for(let j=0;j<N/2-1;j++){
      const a=i*N+j,c=i*N+N-1-j;
      if(i===0)faces.push(a,c,a+1,a+1,c,c-1);
      else faces.push(a,a+1,c,a+1,c-1,c)
    }
  }
  shell.setAttribute('position',new T.Float32BufferAttribute(pos,3));shell.setIndex(faces);shell.computeVertexNormals();
  for(const [x,z] of southSeats){
    const p=group(screen,x,0,z);
    box(p,0,.36,0,5.39,.079,.11,0x596f70);
    for(const i of [-2.25,-.75,.75,2.25]){
      box(p,i,.177,0,.068,.347,.077,0x697e7d);
      box(p,i,.031,0,.101,.053,.386,0x677e7e)
    }
    for(let i=-5;i<=5;i++)mesh(p,shell,[0x4796b7,0x559db8,0x4893af][Math.abs(i+x*2)%3],i*.5,0,0);
    shade(p,0,z<returnZ?.023:.013,0,6.35,1.23)
  }

  // Worn pale concrete tiers. The variation and edge darkening are built into world-scale UVs.
  const tc=canvas(768,128);
  const wash=tc.createLinearGradient(0,0,0,128);
  for(const [at,color] of [[0,'#f2ebd9'],[.06,'#d2d5ca'],[.6,'#c1c9c1'],[.88,'#bdc5bb'],[1,'#999e96']])wash.addColorStop(at,color);
  tc.fillStyle=wash;tc.fillRect(0,0,768,128);
  for(let k=0;k<47;k++){
    tc.fillStyle='rgba(87,102,96,.074)';tc.fillRect(rand()*768,0,rand()*4+1,rand()*128)
  }
  for(let k=0;k<768;k+=192){tc.fillStyle='#878f86';tc.fillRect(k,0,1,128)}
  grain(tc,32,.095);grain(tc,4,.076);grain(tc,1,.16);
  const concrete=pigment(tc,{},true),stands=group(scene,stand.x,fieldRise,stand.z);
  function terrace(x,y,z,w,h,l){
    const a=new T.BoxGeometry(w,h,l),pos=a.attributes.position,uv=a.attributes.uv;
    const offset=rand();
    for(let i=0;i<pos.count;i++){
      const px=pos.getX(i),py=pos.getY(i),pz=pos.getZ(i),face=i>>2;
      let u=face>=4?(x+px)/6+offset:(z+pz)/6+offset;
      let v=face===2||face===3?px/w+.5:py/h+.5;
      uv.setXY(i,u,v)
    }
    mesh(stands,a,concrete,x,y,z)
  }
  const {first,last,back,run,rise,steps,aisles}=stand,mid=(first+last)*.5,span=last-first;
  terrace(.5,-.025,mid,1,.08,span);
  const sections=[[first,-46],[-44,-24],[-22,-9.1],[9.1,22],[24,44],[46,last]];
  for(const [a,b] of sections){
    let z=(a+b)/2,l=b-a;
    for(let i=0;i<steps/2;i++){
      let front=-i*run*2,y=(i+1)*rise*2;
      terrace((front+back)/2,y-rise,z,front-back,rise*2,l);
      box(stands,front+.0075,y-.041,z,.015,.07,l,trim);
      box(stands,front-.578,y+.003,z,.095,.008,l,grout)
    }
  }
  for(let z of aisles){
    const l=2;
    for(let i=0;i<steps;i++){
      let front=-i*run,y=(i+1)*rise;
      terrace((front+back)/2,y-rise/2,z,front-back,rise,l);
      box(stands,front-.035,y+.008,z,.047,.011,l,chalk)
    }
  }
  // Painted steel rails at aisles, closed end walls, and rear safety parapet.
  for(let z of sections.flat()){if(Math.abs(z)===9.1)continue;
    for(let i=0;i<=7;i++){
      const x=-.19-i*1.17,base=.34+i*.568;
      rod(stands,x,base-.33,z,x,base+.91,z,.035,rail,8);
      cyl(stands,x,base-.035,z,.061,.068,.08,metal,8)
    }
    for(let y of [1.25,.78]){
      rod(stands,-.19,y,z,-8.38,y+3.976,z,.041,rail,8);
      rod(stands,-8.38,y+3.976,z,-9.38,y+3.976,z,.041,rail,8)
    }
    rod(stands,-9.38,4.06,z,-9.38,5.226,z,.035,rail);
    if(z===first||z===last)for(let i=0;i<12;i++)
      terrace(-(i+.5)*.7,(i+1)*.17,z,.7,(i+1)*.34,.15)
  }
  terrace(-9.41,4.36,mid,.18,.57,span);
  box(stands,-9.41,4.65,mid,.212,.047,span+.04,chalk);
  for(let z=first;z<=last;z+=2)rod(stands,-9.41,4.67,z,-9.41,5.15,z,.034,rail);
  rod(stands,-9.41,5.15,first,-9.41,5.15,last,.04,rail,8);
  terrace(back-.07,2.04,mid,.14,4.08,span);
  for(let i=first+1;i<last;i+=3)box(stands,-9.53,2.03,i,.13,4.06,.21,trim);

  rostrum(stands,terrace);noticeWalk();
  // The flag has a 3:2 fly and the four small stars point towards the large one.
  const z=-5,x=.65;
  terrace(x,.095,z,1.06,.19,1.54);box(stands,x,.28,z,.78,.19,1.26,chalk);
  cyl(stands,x,.47,z,.17,.23,.22,metal);cyl(stands,x,5.95,z,.05,.095,11.05,metal);
  cyl(stands,x,11.46,z,.081,.081,.065,metal);
  mesh(stands,new T.SphereGeometry(.107,12,8),metal,x,11.56,z);
  rod(stands,x+.093,.95,z,x+.08,11.45,z,.009,chalk,4);
  const fc=canvas(768,512);fc.fillStyle='#c53732';fc.fillRect(0,0,768,512);
  // Narrow turned hems and reinforced hoist, baked into the same canvas.
  fc.fillStyle='#860e1042';fc.fillRect(0,0,12,512);
  fc.strokeStyle='#8c121349';fc.lineWidth=2;fc.strokeRect(10,5,752,502);
  fc.strokeStyle='#ffbe942b';fc.lineWidth=1;fc.strokeRect(12,7,748,498);
  fc.scale(25.6,25.6);
  for(let [sx,sy] of [[5,5],[10,2],[12,4],[12,7],[10,9]]){
    const dir=sx===5?-pi/2:Math.atan2(5-sy,5-sx);
    fc.beginPath();
    for(let j=0;j<5;j++){
      const ang=dir+TAU*j*2/5,R=sx===5?3:1;
      fc.lineTo(sx+R*Math.cos(ang),sy+R*Math.sin(ang))
    }
    fc.closePath();fc.fillStyle='#edc160';fc.fill('nonzero')
  }
  // Dye variation is fixed to the cloth UVs. It must travel with the fabric.
  const savedState=state;
  grain(fc,32,.085);grain(fc,3,.047);state=savedState;
  const flag=pigment(fc,{side:T.DoubleSide});
  flag.map.anisotropy=2;
  flag.userData.flag=true;
  // The sun shadow atlas is static. Only the fixed mast casts into it.
  cloth(stands,48,24,1,1,flag,(u,v)=>[x+.078,11.34-v*1.78,z-u*2.67]).castShadow=false;
}

