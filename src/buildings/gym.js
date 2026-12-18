function buildGym(){
  const sports=group(scene,0,fieldRise,0);
  const shell=group(sports,35,0,-115),p=group(shell,-44.5,0,56);
  shell.scale.set(22/21,1,38/32);
  const west=group(p,34,0,-56,-pi/2),south=group(p,44.5,0,-40);
  south.scale.z=1.11;
  const chrome=0x969e9a, gray=0x646e69, bronze=0x423e38, concrete=0xbab8a8,
        ox=0x975039, painted=0x356d5a, tint=0x27383b, white=0xece9d8;
  let seed=20010603;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  box(west,0,7.05,-10.5,32,12.86,21,ivory);
  box(west,0,.31,-10.5,32.09,.62,21.09,slate);
  box(west,0,13.5,-10.5,31.95,.08,20.95,ash);
  for(let sign of [-1,1]){
    box(west,0,13.72,-10.5+sign*10.4,32,.6,.2,ivory);
    box(west,0,14.035,-10.5+sign*10.4,32.12,.068,.265,concrete);
    box(west,sign*15.9,13.72,-10.5,.2,.6,20.7,ivory);
    box(west,sign*15.9,14.035,-10.5,.26,.068,20.72,concrete)
  }
  // Rain streaks beneath the parapets, fading to the small ceramic wall tiles.
  const patina=paint(1024,128,(c,w,h)=>{
    let f=c.createLinearGradient(0,0,0,h);f.addColorStop(0,'rgba(73,61,42,.18)');f.addColorStop(.55,'rgba(111,100,77,.04)');f.addColorStop(1,'rgba(93,77,66,0)');
    c.fillStyle=f;c.fillRect(0,0,w,h);
    for(let i=0;i<72;i++){
      let x=rng()*w,y=rng()**2*117+3;
      let g=c.createLinearGradient(0,0,0,y);g.addColorStop(0,'rgba(54,51,42,.36)');g.addColorStop(1,'rgba(100,81,59,0)');
      c.fillStyle=g;c.fillRect(x,0,.8+rng()*4,y);c.fillRect(x-2,0,rng()*10+3,y*.28)
    }
  });
  const stain=new T.MeshBasicMaterial({map:patina,transparent:true,depthWrite:false,opacity:.64});
  function drip(g,x,y,z,w,h){let o=card(g,x,y-h/2,z,w,h,stain);o.castShadow=false;o.receiveShadow=false}
  drip(south,0,13.99,.018,20.96,2.81);drip(west,0,13.99,.018,31.96,2.56);
  // Tinted horizontal glazing with tall projecting piers, from the older field-side photographs.
  function lattice(g,cx,cy,z,w,h,n,m,frame,edge){
    box(g,cx,cy,z,w+.09,h+.09,.135,edge);
    for(let i=0;i<n;i++){
      let x=cx+(i+.5-n/2)*w/n;
      const lower=frame===bronze?[0x343e40,0x3e4749,0x3d4343,0x364145]:[0x727f84,0x7c8b8e,0x889595,0x718185];
      box(g,x,cy,z+.079,w/n-.03,h-.012,.031,lower[i%4])
    }
    for(let i=0;i<=n;i++)box(g,cx+(i-n/2)*w/n,cy,z+.11,.05,h+.065,.065,frame);
    for(let i=0;i<=m;i++)box(g,cx,cy+(i-m/2)*h/m,z+.119,w+.06,.048,.069,frame);
    box(g,cx,cy-h*.5-.07,z+.076,w+.14,.115,.31,concrete)
  }
  lattice(west,0,8.08,.095,29.9,2.61,42,3,bronze,tint);
  for(let a of [-10.65,-5.24,5.24,10.65]){
    const h=Math.abs(a)>8?6.64:5.85;
    lattice(west,a,9.78-h/2,.263,1.64,h,2,6,bronze,tint);
    box(west,a,10.46,.196,.72,1.21,.35,redtile);
    const s=new T.Shape();
    s.moveTo(0,10.66);s.lineTo(.875,12.66);s.lineTo(-.875,12.66);s.closePath();
    mesh(west,new T.ExtrudeGeometry(s,{depth:.19,bevelEnabled:false}),ox,a,0,.147);
    box(west,a,9.81,.265,1.86,.12,.61,chrome)
  }
  lattice(west,0,6.97,.306,5.02,8.33,6,8,bronze,tint);
  lattice(west,0,13.11,.11,2.15,1.8,3,2,bronze,tint);
  box(west,0,13.9,.12,6.24,.424,.13,bronze);
  for(const k of [-1,1]){
    box(west,k*1.23,13.16,.29,.354,3.19,.48,redtile);
    box(west,k*2.0,13.68,.19,1.52,.47,.24,bronze);
    for(const x of [7.95,13.31])lattice(west,x*k,2.11,.014,1.29,1.21,3,2,bronze,tint);
    const dx=k*15.69;
    cyl(west,dx,6.92,.087,.067,.067,13.75,0x948c7d,8);
    for(let i=0;i<5;i++)cyl(west,dx,i*2.8+1.45,.087,.085,.085,.09,0x736f64,8)
  }
  box(west,0,14.58,.29,2.83,.34,.48,redtile);
  box(west,0,11.72,.22,3.36,.93,.37,gray);
  // The west entrance has a shallow canopy with two pyramidal skylights.
  for(let k=0;k<3;k++)box(west,0,.078+k*.15,1.08-.195*k,10.6,.149,2.16-.39*k,slate);
  box(west,0,1.975,.22,9.5,3.05,.44,0x2a3032);
  for(let j=-3;j<=3;j++){
    const x=j*1.29;
    box(west,x,1.88,.47,1.225,2.79,.12,0x505c58);
    box(west,x,2.097,.549,1.1,2.06,.04,0x344649);
    box(west,x,1.23,.58,1.165,.112,.052,chrome);
    box(west,x+.44,1.5,.61,.052,.515,.04,chrome);
    box(west,x,2.75,.58,1.15,.047,.076,chrome)
  }
  for(let x of [-4.87,-.02,4.87]){
    box(west,x,1.94,1.72,.262,3.17,.26,redtile);
    box(west,x,.62,1.72,.355,.41,.35,gray)
  }
  box(west,0,3.51,1.08,10.5,.234,2.28,ivory);
  box(west,0,3.62,1.1,10.64,.074,2.34,bronze);
  for(let x of [-2.48,2.48]){
    let roof=new T.ConeGeometry(1,1,4);roof.rotateY(pi/4);roof.scale(2.88,1.2,1.394);
    mesh(west,roof,0x53635f,x,4.26,1.1);
    for(let a of [-1,1])for(let b of [-1,1])rod(west,x,4.89,1.1,x+a*2.04,3.66,1.1+b*.99,.038,bronze)
  }
  shade(west,0,.013,1.32,15,5.4);

  // South elevation facing the open-air basketball court.
  for(let x of [-6.5,0,6.5])lattice(south,x,9.6,.04,5.91,2.81,12,6,0xb4bbb6,gray);
  for(let x of [-.68,4.28])lattice(south,x,4.71,.05,4.52,1.31,9,3,chrome,gray);
  box(south,-7.42,3.97,1.09,6.02,7.94,2.18,ivory);
  box(south,-7.42,7.98,1.09,6.106,.093,2.27,concrete);
  for(let i=0;i<2;i++){
    const q=group(south,-7.42,2.1+i*2.78,2.197);
    const slit=new T.Shape();
    slit.moveTo(-1.73,.39);slit.lineTo(1.73,-1.31);slit.lineTo(1.73,-.39);slit.lineTo(-1.73,1.31);slit.closePath();
    mesh(q,new T.ShapeGeometry(slit),0x1b272a);
    for(let j=-1;j<=1;j++)box(q,.855*j,-.42*j,.023,.031,.91,.051,bronze);
    rod(q,-1.77,.37,.026,1.77,-1.345,.026,.046,concrete)
  }
  for(let i=0;i<5;i++)box(south,-2.49,.077+.15*i,1.17-.185*i,3.45,.152,2.34-.37*i,slate);
  box(south,-2.5,2.07,.107,3.23,2.81,.21,bronze);
  for(let d of [-1,1]){
    box(south,-2.5+d*.748,2.131,.23,1.43,2.693,.082,0x47635d);
    box(south,-2.5+d*.748,2.568,.295,1.278,1.45,.056,tint);
    box(south,-2.5+d*.09,1.751,.31,.045,.47,.044,chrome)
  }
  box(south,-2.49,3.65,.694,3.78,.14,1.44,ivory);
  for(let a of [-1,1]){
    const x=-2.49+a*1.59;
    rod(south,x,.98,2.202,x,1.61,.611,.043,painted,8);
    rod(south,x,.162,2.202,x,.98,2.202,.036,painted,8);
    rod(south,x,.59,.611,x,1.61,.611,.036,painted,8)
  }
  box(south,3.11,2.79,.79,7.44,5.58,1.58,ivory);
  box(south,3.11,5.6,.79,7.51,.097,1.65,concrete);
  box(south,3.11,.245,1.636,7.45,.49,.18,slate);
  drip(south,3.11,5.56,1.61,7.41,2.02);
  box(south,8.58,1.49,.26,3.21,2.98,.5,gray);
  for(let j=0;j<22;j++)box(south,8.58,.112+j*.128,.537,3.01,.112,.079,chrome);
  box(south,8.58,3.04,.33,3.41,.187,.746,ivory);
  // Small, weathered terracotta sports reliefs on the low southern wall.
  const figurines=[
    [[-.09,.66],[0,.46],[.11,.03],[-.26,.26],[-.52,.65],[.29,.26],[.53,.46],[-.11,-.28],[-.48,-.28],[.27,-.24],[.49,-.64]],
    [[.09,.68],[.04,.47],[-.12,.05],[-.17,.68],[-.05,.98],[.23,.68],[.27,1.02],[-.02,-.25],[-.18,-.65],[-.37,-.17],[-.6,.01]],
    [[.03,.65],[0,.47],[-.09,.04],[-.34,.21],[-.51,.33],[.31,.55],[.48,.79],[-.15,-.34],[-.21,-.65],[.23,-.05],[.58,.21]],
    [[-.11,.67],[-.05,.47],[.06,.065],[-.34,.42],[-.41,.68],[.18,.22],[.47,.37],[-.22,-.19],[-.32,-.63],[.36,-.18],[.48,-.48]]
  ];
  const relief=0xb4886f;
  figurines.forEach((pts,i)=>{
    const q=group(south,.48+1.76*i,3.5,1.61);
    const [x,y]=pts[0];mesh(q,new T.SphereGeometry(.124,8,6),relief,x,y,0);
    for(const [a,b,w] of [[0,1,.037],[1,2,.123],[1,3,.056],[3,4,.044],[1,5,.056],[5,6,.044],[2,7,.073],[7,8,.055],[2,9,.073],[9,10,.053]]){
      const [x,y]=pts[a],[u,v]=pts[b];rod(q,x,y,0,u,v,0,w,relief)
    }
    if(i===1)mesh(q,new T.SphereGeometry(.148,8,6),relief,.14,1.22,0);
    if(i===2)mesh(q,new T.SphereGeometry(.132,8,6),relief,.66,.45,0)
  });
  // The less visible sides have simple metal windows and drains.
  for(let i=-2;i<=2;i++)for(let y of [2.47,9.47])windowAt(p,55.06,y,-56+6*i,4.12,2.16,pi/2,3);
  for(let i=-1;i<=1;i++)for(let y of [2.16,8.99])windowAt(p,44.5+6.25*i,y,-72.06,4.73,2.36,pi,3);
  shade(p,44.3,.015,-39.15,28,6.1);

  // The hall has a shallow pitched sheet-metal roof and a low attached northern block.
  const roof=group(sports,35,13.7,-115);
  for(const a of [-1,1]){
    const half=group(roof,a*5.38,.437,0);
    half.rotation.z=-a*.079;
    box(half,0,0,0,10.82,.156,37.54,0xb2b5af);
    for(let i=-18.4;i<=18.5;i+=.92)
      box(half,0,.092,i,10.8,.044,.056,0xc1c4bc);
  }
  box(roof,0,.923,0,.33,.11,37.74,chrome);
  const annex=group(sports,35,0,-140);
  box(annex,0,2.53,0,21.91,3.66,12.04,ivory);
  box(annex,0,.35,0,21.99,.7,12.09,slate);
  box(annex,0,4.39,0,22.15,.22,12.28,concrete);
  box(annex,0,4.56,0,21.83,.133,11.94,ash);
  for(const a of [-1,1]){
    box(annex,a*10.91,4.74,0,.17,.5,12.04,ivory);
    box(annex,0,4.74,a*5.93,21.75,.5,.16,ivory);
    for(const z of [-2.72,2.72])windowAt(annex,a*11.01,2.4,z,3.85,1.9,a*pi/2,3)
  }
  for(let i=-2;i<=2;i++)windowAt(annex,4.18*i,2.38,-6.1,3.13,1.86,pi,3);
  box(annex,1.12,5.01,-2.77,16.12,.32,4.54,redtile);
  shade(annex,-10.2,.012,0,5.4,14);
  // Painted outdoor court. Lane shape and three-point distance use the pre-2010 FIBA layout.
  const tile=paint(1488,960,(c,w,h)=>{
    c.scale(48,960/15.8);c.translate(15.5,7.9);
    const red='#a25c51',green='#758a77',line='#eee6cf';
    c.fillStyle=red;c.fillRect(-15.5,-10,31,20);
    c.fillStyle=green;c.fillRect(-14,-7.5,28,15);
    c.lineWidth=.067;c.strokeStyle=line;c.fillStyle=red;
    const circle=(x,z,r,s,e,fill=false)=>{c.beginPath();c.arc(x,z,r,s,e);if(fill)c.fill();c.stroke()};
    const seg=(x,z,u,v)=>{c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()};
    circle(0,0,1.8,0,tw,true);seg(0,-7.68,0,7.68);
    for(let k of [1,-1]){
      c.save();c.scale(k,k);c.beginPath();c.moveTo(14,-3);c.lineTo(8.2,-1.8);c.lineTo(8.2,1.8);c.lineTo(14,3);c.closePath();c.fill();c.stroke();
      circle(8.2,0,1.8,pi/2,3*pi/2);c.setLineDash([.33,.29]);circle(8.2,0,1.8,-pi/2,pi/2);c.setLineDash([]);
      circle(12.425,0,6.25,pi/2,3*pi/2);
      for(let s of [1,-1]){
        seg(12.425,s*6.25,14,s*6.25);
        for(let a of [1.75,2.64,3.55,4.45]){
          let y=s*(3-a*1.2/5.8);seg(14-a,y,14-a,y+s*.154)
        }
      }c.restore()
    }
    c.strokeRect(-14,-7.5,28,15);
    for(let j=0;j<1150;j++){
      let x=rng()*31-15.5,y=rng()*20-10;c.fillStyle=rng()>.42?'rgba(247,225,205,.116)':'rgba(75,62,54,.11)';
      c.beginPath();c.ellipse(x,y,.01+rng()*.081,.007+rng()*.016,rng()*pi,0,tw);c.fill()
    }
    for(let i=-3;i<=3;i++){
      c.strokeStyle='rgba(51,48,38,.24)';c.lineWidth=.022;seg(i*4,-10,i*4,10);seg(-15.5,i*4,15.5,i*4)
    }
    for(let i=0;i<140;i++){
      let x=rng()*31-15.5,y=rng()*20-10,r=.25+rng()*2.06;let g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,i%2?'rgba(227,213,170,.108)':'rgba(27,31,30,.098)');g.addColorStop(1,'rgba(141,135,128,0)');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
    let d=c.getImageData(0,0,w,h),a=d.data;
    for(let i=0;i<a.length;i+=4){let v=(rng()-.5)*28;a[i]+=v;a[i+1]+=v;a[i+2]+=v}c.putImageData(d,0,0)
  });
  const courtPaint=mapped(tile),board=new T.MeshStandardMaterial({color:0xc8dbcf,transparent:true,opacity:.42,roughness:.27,depthWrite:false,side:T.DoubleSide});
  const walk=group(sports,31.6,0,-65.4);
  floor(walk,0,.023,-17.63,32.6,4.26,0xa45c51);
  floor(walk,0,.023,0,1,31,pathTile);
  for(const cx of [23.2,40]){
    const court=group(sports,cx,.025,-65.4,-pi/2);
    floor(court,0,0,0,31,15.8,courtPaint);
    const z=cx<30?7.76:-7.76;
    box(court,0,.006,z,30.8,.014,.21,gray);
    for(let x=-15;x<=15;x+=.21)box(court,x,.014,z,.034,.014,.24,chrome);
  for(let s of [1,-1]){
    // A deep green steel cantilever, worn enamelled edges, a steel rim at 3.05 m.
    const g=group(court,14.85*s,0,0,-s*pi/2);
    box(g,0,.086,0,.68,.17,.71,slate);
    box(g,0,.185,0,.435,.056,.439,gray);
    for(let a of [-.156,.156])for(let b of [-.156,.156])cyl(g,a,.225,b,.031,.031,.049,chrome,6);
    shade(g,0,.017,0,2.13,1.85);
    box(g,0,2.216,0,.2,4.12,.21,painted);box(g,0,4.303,.13,.245,.081,.493,painted);
    box(g,0,3.06,1.008,.146,.163,2.212,painted);
    box(g,0,2.883,.156,.206,.317,.211,painted);
    rod(g,0,4.33,.26,0,4.13,.58,.042,painted);
    rod(g,0,4.13,.58,0,3.118,1.05,.042,painted);
    rod(g,0,3.88,0,0,3.15,1.05,.027,painted);
    for(let a of [-1,1]){
      rod(g,0,3.12,1,a*.79,3.9,1.926,.031,painted);
      rod(g,a*.79,3.9,1.926,a*.79,3.9,2.038,.031,painted);
      box(g,a*.894,3.418,2.058,.051,1.102,.071,painted);
      box(g,0,3.418+a*.525,2.058,1.804,.051,.071,painted);
      box(g,a*.296,3.276,2.094,.044,.484,.024,white);
      box(g,0,3.276+a*.226,2.094,.625,.044,.024,white);
    }
    let glass=card(g,0,3.418,2.054,1.801,1.046,board);glass.castShadow=false;
    box(g,0,3.012,2.112,.21,.19,.091,ox);
    box(g,0,3.034,2.189,.139,.041,.18,ox);
    const ring=mesh(g,new T.TorusGeometry(.232,.016,6,36),0xa44328,0,3.05,2.424);
    ring.rotation.x=pi/2;
    for(let a of [-1,1])rod(g,.073*a,2.944,2.15,.165*a,3.036,2.269,.012,ox);
    if(s<0){
      for(let j=0;j<12;j++){
        let a=j*tw/12,b=a+pi/12,d=a+pi/6;
        rod(g,.227*Math.cos(a),3.043,2.424+.227*Math.sin(a),.152*Math.cos(b),2.86,2.424+.152*Math.sin(b),.005,white,4);
        rod(g,.227*Math.cos(d),3.043,2.424+.227*Math.sin(d),.152*Math.cos(b),2.86,2.424+.152*Math.sin(b),.005,white,4);
        rod(g,.152*Math.cos(b),2.86,2.424+.152*Math.sin(b),.133*Math.cos(a),2.655,2.424+.133*Math.sin(a),.005,white,4);
        rod(g,.152*Math.cos(b),2.86,2.424+.152*Math.sin(b),.133*Math.cos(d),2.655,2.424+.133*Math.sin(d),.005,white,4)
      }
    }
  }
  }
}

