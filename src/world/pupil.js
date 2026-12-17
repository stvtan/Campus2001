// Skin texture is projected onto the facial mesh in millimetres.
// Reuse the atlases and per-vertex textile material across the entire campus.
const pupilFaces=[],pupilCloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
function pupilFace(k){
 if(pupilFaces[k])return pupilFaces[k];
 let tex=paint(256,256,(c,w,h)=>{
 c.translate(128,242); c.scale(1.29,-1.05);
 let base=['#deaa86','#d8a482','#eab591','#edbf9e','#e5ae88','#ce9875'][k];
 let girl=!(k%2),sl=k%3, smile=[1,.5,2,2,1,0][k],eyeH=girl?5.1:4.3;
 c.fillStyle=base;c.fillRect(-110,-12,220,250);
 function wash(x,y,s,t,col,a){c.save();c.translate(x,y);c.scale(s,t);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()}
 function path(points,col,stroke=0){
 c.beginPath();for(let p of points)c[p.length===6?'bezierCurveTo':p.length===4?'quadraticCurveTo':'lineTo'](...p);
 if(stroke){c.lineWidth=stroke;c.strokeStyle=col;c.stroke()}else{c.fillStyle=col;c.fill()}
 }
 wash(0,9,71,18,'#763919',.32);wash(0,165,86,60,'#4d2519',.49);
 wash(0,99,7,30,'#fff4cc',.5);wash(0,66,15,5,'#7a3323',.6);wash(0,74,9,5,'#ffe1c9',.56);
 wash(0,39,15,4,'#7f402a',.25);wash(0,22,16,8,'#fff4cc',.42);
 for(let s of [-1,1]){
 c.save();c.scale(s,1);
 wash(62,72,16,76,'#9c5935',.35);wash(42,76,26,20,'#de6c55',.26);
 wash(10,87,8,24,'#9d573c',.38);wash(8,67,5,2.6,'#57281f',.85);
 wash(32,108,27,12,'#663121',.46);wash(33,91,18,7,'#995438',.4);wash(31,85,17,8,'#fae2cc',.32);
 let brow=121+sl;
 path([[12,brow-3],[14,brow+2],[26,brow+2,40,brow+9,52,brow-3],[39,brow+4,25,brow-2,12,brow-3]],girl?'#51352b':'#3b2722');
 c.translate(31.5,100);
 c.rotate((girl?.091:.039)+s*.003);
 c.save();path([[-14,-1],[-3,eyeH*1.72,7,eyeH,14,1],[5,-eyeH*1.3,-3,-eyeH,-14,-1]],'#d6c6b5');c.clip();
 c.fillStyle='#372420';c.beginPath();c.arc(-.6,.81,5.8,0,tw);c.fill();
 c.fillStyle='#171311';c.beginPath();c.arc(-.6,.8,3.75,0,tw);c.fill();
 c.fillStyle='#f1e6cc';c.beginPath();c.arc(-.6+s*1.92,1.65,.92,0,tw);c.fill();c.restore();
 path([[-14,-1],[-3,eyeH*1.68,7,eyeH,14,1],[16,1.6]],'#482b22',1.55);
 path([[-12,2],[1,eyeH+5,10,eyeH+1.5,15,2.5]],'#a9664c',.8);
 c.restore();
 }
 let W=19+k%3;
 path([[-W,49+smile],[-8,51, -6,55,0,52.7],[5,55,8,51,W,49+smile],[6,47,-7,48,-W,49+smile]],'#a35949');
 path([[-W,49+smile],[0,39,W,49+smile],[0,47,-W,49+smile]],'#c77e6a');
 path([[-W,49+smile],[0,46,-0,46,W,49+smile]],'#713932',1.16);
 wash(0,46,10,1.25,'#ffe1c1',.68);
 });
 return pupilFaces[k]=mapped(tex,{roughness:.89});
}
function student(parent,x,y,z,ry,pose='walk',seed=1){
 const root=group(parent,x,y,z,ry), V=T.Vector3, M=T.Matrix4, TAU=2*Math.PI;
 const walk=pose==='walk', sit=pose==='sit', run=pose==='run', ball=pose==='ball', girl=!(seed%2), polo=false, pony=seed%4===0;
 const rng=n=>{let u=Math.sin(234.3*seed+29*n)*7856.2;return u-Math.floor(u)}, sg=rng(3)>.5?1:-1;
 if(!sit)root.scale.setScalar(.959+.084*rng(1)-(girl?.043:0));
 const skin=[0xdeaa86,0xd8a482,0xeab591,0xedbf9e,0xe5ae88,0xce9875][seed%6], ink=0x211d1e,
 navy=0x172f55, blue=[0x2d669e,0x306195,0x275f99][seed%3], white=0xe9ede9,
 sole=0xb6b4a7, bag=[0x344941,0x293041,0x67394b,0x303b50,0x514746][seed%5],
 tee=polo?seed%3===1?0x983d36:0xe6e2d8:white,pants=blue;
 const I=new M(),parts=new Map();
 function frame(m,x,y,z,ax=0,ay=0,az=0){
 return new M().multiplyMatrices(m,new M().makeRotationFromEuler(new T.Euler(ax,ay,az,'YXZ')).setPosition(x,y,z));
 }
 let cols=new Map();
 function tri(c,a,b,d){
   let key=c?.isMaterial?c:pupilCloth;
   let p=parts.get(key);
   if(!p){p={idx:[],xyz:[],normal:[],uv:[],rgb:[]};parts.set(key,p);}
   if(!cols.has(c))cols.set(c,new T.Color(c?.isMaterial?0xffffff:c));
   let cc=cols.get(c);
   for(let q of [a,b,d]){
     let i=q.idc===c?q.vi:undefined;
     if(i===undefined){i=p.xyz.length/3;q.vi=i;q.idc=c;p.xyz.push(q.x,q.y,q.z);p.normal.push(q.N.x,q.N.y,q.N.z);
      let s=q.light||1;p.rgb.push(cc.r*s,cc.g*s,cc.b*s);p.uv.push(q.u||0,q.v||0);}
     p.idx.push(i);
   }
 }
 function shell(verts,col,F,cap=true){
 const last=verts.length-1,n=verts[0].length;
    const color=(i,j)=>typeof col==='function'?col(i,j):col;
    for(let i=0;i<=last;i++)for(let j=0;j<n;j++){
      const tangent=new V().subVectors(verts[i][(j+1)%n],verts[i][(j+n-1)%n]);
      verts[i][j].N=tangent.cross(new V().subVectors(verts[Math.min(last,i+1)][j],verts[Math.max(0,i-1)][j])).normalize();
    }
    for(let i=0;i<last;i++)for(let j=0;j<n;j++){
      const k=(j+1)%n,a=verts[i][j],b=verts[i][k],c=verts[i+1][j],d=verts[i+1][k],m=color(i,j);
      tri(m,a,b,d);tri(m,a,d,c);
    }
    if(cap)for(const end of [0,last]){
      let N=new V(0,end?1:-1,0).transformDirection(F),ring=verts[end].map(q=>{let v=q.clone();v.N=N;return v});
      if(!end)ring.reverse();
      for(let j=1;j<n-1;j++)tri(color(end?last-1:0,0),ring[0],ring[j],ring[j+1]);
    }
  }
  function oval(F,c,x,y,z,w,h,d,n=6){
    loft(frame(F,x,y,z),c,n,[[-h,w*.4,d*.4],[0,w,d],[h,w*.4,d*.4]]);
  }
  // Limb sections are measured from proximal to distal, along the local -y axis.
  function limb(F,a,b,col,rows,n=8,warp){
    const v=new V().fromArray(b).sub(new V().fromArray(a)),L=v.length();
    const Q=new T.Quaternion().setFromUnitVectors(new V(0,-1,0),v.normalize()),
      B=new M().multiplyMatrices(F,new M().makeRotationFromQuaternion(Q).setPosition(...a));
    loft(B,col,n,rows.map(([f,r,d=r])=>[-L*f,r,d]).reverse(),warp);
  }
  function loft(F,col,n,rows,warp,cap=true){
    const verts=rows.map(([h,w,d,o=0,r=0],i)=>{
      let ring=[];
      for(let j=0;j<n;j++){
        const t=j*TAU/n,q=new V(r+w*Math.sin(t),h,o+d*Math.cos(t));
        if(warp)warp(q,i,j,t);
        ring.push(q.applyMatrix4(F));
      }
      return ring;
    });
    shell(verts,col,F,cap);
  }
  function chain(m,path,c,r,n=5){
    for(let j=1;j<path.length;j++)limb(m,path[j-1],path[j],c,[[-.06,r],[1.06,r]],n);
  }
  const hip=sit?.427:run?.773:walk?.802:.827;
  const torso=frame(I,0,hip,0,sit?.167:run?.285:walk?.067:.009,run?-.20*sg:walk?-.117*sg:.21*(rng(5)-.5),.041*(rng(8)-.5));
  // A continuous surface through the elbow and knee keeps the stripe and folds intact in flexion.
  function suit(M,a,b,c,col,s,rows,arm){
    let A=new V(...a),B=new V(...b),C=new V(...c),U=B.clone().sub(A).normalize(),D=C.clone().sub(B).normalize();
    let verts=[],n=14;
    let rot1=new T.Quaternion().setFromUnitVectors(new V(0,-1,0),U),rot2=new T.Quaternion().setFromUnitVectors(U,D).multiply(rot1);
    for(let i=0;i<rows.length;i++){
      let [t,w,d=w,fold=1]=rows[i],p=t<=1?A.clone().lerp(B,t):B.clone().lerp(C,t-1),ring=[];
      if(!arm&&!sit&&t<.26){
        w*=i===0?.72:.86;d*=i===0?.78:i===1?.82:.92
      }
      let R=rot1.clone().slerp(rot2,clamp((t-.73)/.54,0,1));
      for(let j=0;j<n;j++){
        let theta=j*tw/n;
        if([3,4,10,11].includes(j))theta=(j<6?.5:1.5)*pi+(j===3||j===10?-1:1)*.104;
        let ripple=Math.sin(i*1.75+theta*3+s)+.48*Math.sin(i*1.427+theta*5)+.61*Math.sin(theta*4.1+1.7*s+i*.26);
        let bump=1+ripple*fold*.038;
        let q=new V(w*Math.sin(theta)*bump,fold*.009*Math.sin(theta+s*1.22+i*.92),d*Math.cos(theta)*bump).applyQuaternion(R).add(p);
        q.light=(1+.078*fold*ripple)*(t<.09?.67:1)*(i>=rows.length-4?.85:1.);
        if(arm&&Math.sin(theta)*s<-.5)q.light*=.62;
        else if(!arm&&Math.sin(theta)*s<-.5&&t<.58)q.light*=.65+.55*t;
        ring.push(q.applyMatrix4(M))
      }
      verts.unshift(ring)
    }
    shell(verts,(i,j)=>col(rows.length-2-i,j, j===(s>0?3:10)),M);
  }
  if(!sit)loft(torso,blue,14,[[-.105,.038,.051],[-.08,.088,.084],[-.048,.124,.091],[.012,.14,.092]],(p,i)=>{p.light=.66+.08*i});
  for(let s of [-1,1]){
    const lead=sg===s, hx=.084*s;
    let A=[hx,hip,0],B,C,tilt=0;
    if(sit){B=[s*.121,.431,.363];C=[s*.127,0,.307];}
    else if(run){
      if(lead){B=[s*.09,.415,.14];C=[s*.095,0,.017];}
      else if(seed%3===0){B=[s*.135,.541,.309];C=[s*.139,.338,.605];tilt=-.18}
      else{B=[s*.124,.412,-.143];C=[s*.124,.332,-.51];tilt=1.13;}
    }else if(walk){
      tilt=lead?-.076:.33+.17*rng(11);
      B=lead?[s*.086,.462,.16]:[s*.082,.425,-.079];
      C=[s*.071,0,(lead?.209:-.237)*(.65+.44*rng(1))];
    }else{
      C=[s*(.087+.062*rng(2)),0,(lead?1:-1)*(.019+.104*rng(4))];
      B=[s*.098,.454,C[2]*.54+.032];
    }
    if(!C[1])C[1]=.081*Math.cos(tilt)+(tilt>0?.155:-.064)*Math.sin(tilt);
    suit(I,A,B,C,(i,j,edge)=>edge?white:i===17?navy:pants,s,[
      [-.03,.082,.085,0],[.102,.091,.095,.28],[.232,.086,.089,.33],[.53,.08,.089,.45],[.72,.073,.08],[.82,.079,.082],[.921,.076,.074],[1,.074,.084,.6],[1.085,.072,.071],[1.154,.078,.077],[1.27,.069,.069],[1.39,.071,.073,.6],[1.61,.069,.073,.46],[1.741,.069,.067],[1.824,.073,.078,1.3],[1.89,.061,.063],[1.93,.066,.065],[1.974,.056,.058,.4],[2.021,.054,.056,0]
    ],false);
    const foot=frame(I,...C,tilt,s*(.08+.135*rng(s+4)),0);
    let shoe=seed%4===1?0xe7e5dc:seed%4===2?0xf0ece1:seed%4===3?0x314460:0xdddcd3;
    loft(foot,i=>i===0?sole:i===1?white:i===2?navy:shoe,12,[[-.081,.046,.105,.045],[-.074,.05,.112,.046],[-.062,.051,.113,.046],[-.058,.051,.113,.046],[-.043,.051,.112,.046],[-.022,.048,.098,.038],[.009,.041,.063,.003],[.036,.041,.05,-.006]],(p,i,j,t)=>{if(i>3&&i<7)p.y-=Math.max(0,Math.cos(t))*.009});
    for(let k=0;k<4;k++)limb(foot,[-.023,-.025+k*.006,.103-k*.011],[.023,-.025+k*.006,.103-k*.011],0xe3e0d6,[[0,.0017],[1,.0017]],4);
    for(let k=0;k<2;k++)limb(foot,[s*.05,-.055,.03+.016*k],[s*.046,-.022,.057+.016*k],shoe===0x314460?white:0x993e30,[[0,.004],[1,.004]],4)
  }
  loft(torso,(i,j)=>i===0?navy:((j<4||j>=14)&&(i===8||i===10||i===11||i===12))?white:blue,18,[
    [-.044,.178,.12],[-.017,.18,.12],[.014,.181,.124],[.044,.182,.119],[.076,.175,.114],[.108,.175,.119],[.143,.17,.103],[.186,.157,.101],[.25,.161,.108],[.312,.166,.109],[.32,.168,.112],[.36,.176,.111],[.368,.178,.113],[.405,.183,.107],[.438,.184,.099],[.464,.167,.09],[.492,.10,.069,.007],[.501,.064,.061,.012]
  ],(p,i,j,t)=>{
    let folds=Math.sin(i*1.33+Math.sin(t*3+seed)*3)+.66*Math.sin(t*8.0+i*.45+seed)+Math.cos(t*5.0-i*.23+seed);
    let k=i<=2?0:i<8?.005:.0025;
    p.z+=k*folds*Math.cos(t);p.x+=k*folds*Math.sin(t);if(i<4&&Math.sin(t)*sg>0)p.z+=(walk?.011:run?.016:0)*Math.cos(t);p.y+=k*1.31*Math.sin(t*3+seed+i*.84);
    p.light=(1+.043*folds)*(i<2?.76:i==16?.68:Math.abs(Math.sin(t))>.86?.73:1);
    if(i>=7&&i<=14&&Math.cos(t)>0){
      const v=[.155,.19,.217,.246,.279,.312,.349,.414][i-7];
      p.y+=v-[.186,.25,.312,.32,.36,.368,.405,.438][i-7]+Math.min(.177,.435-v)*Math.abs(Math.sin(t))*.99;
    }
    if(i===15)p.y-=.014*Math.abs(Math.sin(t));
  });
  loft(torso,skin,10,[[.464,.053,.058,.021],[.527,.046,.051,.026],[.584,.048,.053,.033]],p=>{p.light=.72});
  if(!polo){
    loft(torso,i=>i===2?blue:navy,14,[[.48,.079,.07,.009],[.498,.076,.074,.009],[.53,.07,.069,.012],[.535,.069,.068,.012]],(p,i,j,t)=>{p.y-=.031*Math.pow(Math.max(0,Math.cos(t)),5)});
    chain(torso,[[0,-.017,.122],[0,.043,.124],[0,.112,.122],[0,.186,.108],[0,.32,.116],[0,.41,.112],[0,.477,.088],[0,.502,.079]],white,.0033);
    oval(torso,0x858582,.004,.455,.102,.004,.012,.004);
    oval(torso,navy,-.078,.4,.101,.015,.015,.006,10);
    oval(torso,0xe4d2b4,-.078,.4,.105,.009,.01,.004);
  }else{loft(torso,navy,12,[[.49,.078,.074,.01],[.504,.07,.066,.01]])}
  const head=frame(torso,0,.541,.057,(sit?-.016:run?-.144:walk?-.017:.023)+.119*(rng(9)-.5),.87*(rng(6)-.5),.138*(rng(7)-.5)).scale(new V(1+.086*(rng(31)-.5),1+.056*(rng(33)-.5),1));
  const skinTex=pupilFace(seed%6);
  loft(head,skinTex,32,[
    [0,.021,.024,.052],[.008,.036,.041,.04],[.021,.047,.056,.025],[.036,.056,.061,.022],[.046,.061,.065,.022],[.052,.063,.065,.022],[.059,.065,.069,.017],[.066,.067,.074,.013],[.073,.07,.076,.012],[.084,.072,.078,.01],[.098,.073,.079,.007],[.112,.073,.083,.006],[.122,.074,.085,.005],[.15,.074,.088,.001],[.171,.07,.08],[.192,.057,.066],[.204,.031,.04]
  ],(p,i,j,t)=>{
    let x=p.x*1000,sy=p.y*1000,d=Math.abs(x),z=p.z;
    if(z>.024){
     let curve=.088-.00041*Math.pow(Math.max(0,45-sy),1.55)/10+.0015*Math.exp(-Math.pow((sy-100)/45,2));
     let mix=clamp((z-.024)/.03,0,1)*clamp((155-sy)/26,0,1)*clamp(sy/22,0,1);
     p.z+=(curve-.0000052*x*x-p.z)*mix;

     const G=(a,b)=>Math.exp(-Math.pow(a/b,2));
     p.z+=.002*G(d-39,20)*G(sy-81,23)-.002*G(d-28,13)*G(sy-100,9);
     p.z+=.011*G(d,7)*G(sy-74,14)+.005*G(d,6)*G(sy-94,24)+.004*G(d-7,6.5)*G(sy-71,4.6)+.003*G(d,13)*G(sy-50,7);
    }
    p.u=.5+x*1.29/256;p.v=1-(242-sy*1.05)/256;
    if(z<0)p.v=.78;
  });
  for(let s of [-1,1]){
    oval(head,skin,s*.073,.087,-.006,.011,.019,.014,7);oval(head,0xb97659,s*.082,.089,-.006,.003,.011,.009);
  }
  const bob=girl&&!pony,cut=seed%3;
  function hairline(t){
     let c=Math.cos(t),front=clamp((c-.25)*1.7,0,1);
     let side=!bob?.058*Math.exp(-Math.pow((c-.14)*3.5,2)):0;
     let h=bob?-.031+.022*c:.04+side;
     return h+front*((pony?.161:cut===1?.147:cut===0?.16:.135)+Math.sin(t*4+seed)*.009-h)
  }
  loft(head,ink,28,[[0,.075,.098,-.005],[.07,.08,.104,-.006],[.127,.083,.103,-.007],[.169,.081,.097,-.006],[.19,.073,.084,-.005],[.205,.058,.07,-.003],[.216,.039,.047],[.222,.017,.021]],(p,i,j,t)=>{
    let c=Math.cos(t),h=hairline(t),r=rng(j+2);
    if(i<4){p.y=h+([0,.24,.58,.83][i])*(.18-h);if(i===0)p.y-=.008*r;}
    if(bob&&c<.5&&i<3){p.x*=1.15;p.z*=.96}
    if(!bob&&c<.20&&i<2){p.x*=.91;p.z*=i===0?.77:.88}
    p.x+=.006*(i/7)*sg; p.light=.66+.53*r;
  });
  // Tapered locks follow the curve of the forehead and blend into the cap.
  for(let j=-16;j<=16;j++){
    if(pony&&j%3===1)continue;
    let t=j*.062,r=rng(13+j),c=Math.cos(t);
    if(bob&&c<.5)continue;
    let lock=[];
    const swing=(pony?.035:cut===1?.26:.125)*sg;
    for(let k=0;k<5;k++){
      let fraction=k/4,theta=t-swing*Math.pow(fraction,1.2);
      let y=hairline(t)+(k===0?-.018*r:0),rad=.0018*r+.0008*Math.cos(4*t);
      let row=[];
      for(let q=-1;q<=1;q++){
         let a=theta+q*[.003,.037,.057,.059,.034][k];
         let bump=rad-.0023*Math.abs(q);
         let p=new V(([.079,.08,.081,.08,.07][k]+bump)*Math.sin(a),y+(.196-y)*fraction,([.094,.099,.1,.093,.071][k]+bump)*Math.cos(a)-.003);
         p.light=(q===0?.96:.69)+.22*r;p.applyMatrix4(head);row.push(p)
      }
      lock.push(row);
    }
    let col=r<.35?0x2b2525:ink;
    for(let k=0;k<5;k++)for(let q=0;q<3;q++){
      let tangent=lock[k][Math.min(2,q+1)].clone().sub(lock[k][Math.max(0,q-1)]);
      lock[k][q].N=tangent.cross(lock[Math.min(k+1,4)][q].clone().sub(lock[Math.max(0,k-1)][q])).normalize()
    }
    for(let k=0;k<4;k++)for(let q=0;q<2;q++){
      let a=lock[k][q],b=lock[k][q+1],c=lock[k+1][q],d=lock[k+1][q+1];
      tri(col,a,b,d);tri(col,a,d,c)
    }
  }
  if(seed===2||seed===9||seed===11){
   for(let side of [-1,1]){
    let loop=Array.from({length:17},(_,j)=>{
       let t=tw*j/16,u=Math.cos(t),v=Math.sin(t);
       return [side*(.032+.027*Math.sign(u)*Math.pow(Math.abs(u),.7)),.099+.016*Math.sign(v)*Math.pow(Math.abs(v),.78),.099-.007*u]
    });
    chain(head,loop,0x48443d,.00108,4);
    chain(head,[[side*.059,.103,.091],[side*.073,.105,.079],[side*.077,.109,-.006]],0x36342e,.00145,4);
   }
   chain(head,[[-.005,.102,.105],[.005,.102,.105]],0x48443d,.0012,4);
  }
  if(pony){
    oval(head,ink,0,.147,-.108,.039,.037,.046);
    loft(head,ink,10,[[-.11,.019,.024,-.169,.045*sg],[-.068,.033,.04,-.175,.033*sg],[.067,.043,.04,-.167,.011*sg],[.147,.03,.04,-.13]],(p,i,j)=>{p.light=rng(j)+.5});
    oval(head,bag,0,.139,-.136,.036,.015,.04);
  }
  for(let s of [-1,1]){
    let P=[s*.157,.41,0],Q=[s*.208,.158,-.023],R=[s*.199,-.066,.054];
    const fw=s!==sg;
    if(walk){
      Q=[s*.207,.163,fw?.054:-.102];R=[s*.199,fw?-.035:-.051,fw?.175:-.136];
      if(fw&&(seed===1||seed===6)){Q=[s*.18,.156,.069];R=[s*.116,.26,.109];}
    }else if(sit){Q=[s*.209,.169,.069];R=[s*.12,.144,.257];}
    else if(run){Q=[s*.226,fw?.191:.234,fw?.116:-.172];R=[s*.152,fw?.348:.067,fw?.302:-.045];}
    else if(ball&&s===1){Q=[.357,.23,.035];R=[.334,.132,.217];}
    else if(!ball&&s===sg&&seed%3!==0){Q=[s*.206,.159,.021];R=[s*.142,.214,.226];}
    if(polo){
      suit(torso,P,Q,R,()=>skin,s,[[.3,.046],[.55,.043],[.9,.033],[1,.034],[1.21,.038],[1.7,.029],[2,.023]].map(([x,r])=>[x,r,r,0]),true);
      limb(torso,P,Q,tee,[[-.165,.035],[.017,.064,.071],[.3,.068,.069],[.58,.063],[.65,.065],[.68,.065]],12);
    }else suit(torso,P,Q,R,(i,j,edge)=>i>=16?navy:edge||i===3?white:blue,s,[
      [-.139,.025,.052,0],[-.071,.051,.06,.26],[.02,.065,.071,.23],[.18,.067,.069,.32],[.42,.063,.069,.4],[.61,.063,.065],[.73,.067,.065],[.84,.061,.063],[.913,.065,.07],[1,.059,.06,.4],[1.121,.062,.064],[1.24,.064,.068],[1.38,.058,.06],[1.67,.052,.055],[1.77,.055,.053],[1.85,.044,.046],[1.89,.036,.039,0],[2.012,.034,.035,0]
    ],true);
    const v=new V(...R).sub(new V(...Q)).normalize();
    const hand=frame(torso,...R).multiply(new M().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,-1,0),v))).multiply(new M().makeRotationY(s*(fw?.73:.37)));
    loft(hand,skin,9,[[-.083,.015,.028,0,-s*.003],[-.061,.019,.036],[-.027,.02,.032],[.011,.021,.024]]);
    for(let i=0;i<4;i++){
      let grip=run||walk&&fw&&(seed===1||seed===6),L=(grip?.094:.121)+[.002,.006,0,-.013][i],z=(1.5-i)*.016;
      limb(hand,[0,-.065,z],[-s*(grip?.022:.016),-L,z*.96],skin,[[0,.009],[.56,.009],[1,grip?.008:.006]],6);
      if(grip)limb(hand,[-s*.022,-L,z],[-s*.036,-L+.022,z],skin,[[0,.008],[1,.007]],5)
    }
    limb(hand,[0,-.025,.022],[-s*.016,-.077,.042],skin,[[0,.014],[.48,.012],[1,.009]],6);
  }
  if(walk){
    loft(torso,i=>i===0?ink:i===3?0x555053:bag,14,[[.039,.098,.052,-.179],[.063,.14,.081,-.174],[.083,.15,.088,-.17],[.293,.15,.087,-.165],[.302,.15,.087,-.165],[.358,.145,.081,-.152],[.40,.124,.077,-.144],[.432,.081,.061,-.133]]);
    loft(torso,i=>i===2?ink:bag,12,[[.096,.096,.04,-.24],[.123,.122,.047,-.248],[.242,.129,.045,-.243],[.252,.131,.044,-.242],[.27,.102,.033,-.232]]);
    for(let s of [-1,1]){
      const path=[[.13,.136,-.168],[.166,.155,-.047],[.16,.17,.04],[.135,.213,.072],[.111,.294,.091],[.105,.36,.102],[.101,.412,.093],[.1,.451,.075],[.099,.47,.056],[.098,.486,.026],[.096,.492,0],[.095,.475,-.043],[.092,.445,-.079],[.086,.406,-.112]];
      let strap=path.map(([x,y,z],i)=>{
         let P=new V(x*s,y,z),D=new V(...path[Math.min(i+1,path.length-1)]).sub(new V(...path[Math.max(0,i-1)])).normalize();
         D.x*=s;
         let Z=new V(1,0,0).cross(D).normalize(),X=D.clone().cross(Z).normalize(),r=[];
         for(let j=0;j<8;j++){
           let t=j*tw/8;
           let q=P.clone().addScaledVector(X,.019*Math.sin(t)).addScaledVector(Z,.009*Math.cos(t));q.light=j%4===2?.65:.97;r.push(q.applyMatrix4(torso))
         }
         return r
      });
      shell(strap,(k,j)=>k===3?0x211f23:bag,torso,false);
    }
    oval(torso,sole,0,.34,-.247,.018,.012,.005,7);
    chain(torso,[[-.042,.417,-.125],[-.04,.455,-.124],[-.027,.466,-.124],[.026,.466,-.124],[.04,.455,-.125],[.041,.417,-.125]],ink,.007);
    for(let s of [-1,1]){
     loft(frame(torso,s*.13,.105,-.164),i=>i===2?ink:bag,8,[[0,.02,.046],[.036,.036,.051],[.125,.031,.05],[.136,.033,.052]]);
     chain(torso,[[s*.085,.105,-.271],[s*.074,.15,-.287],[s*.06,.243,-.285]],0x533e39,.0034);
    }
  }
  if(ball){
    const sphere=frame(torso,.256,.147,.109,.37,.51,.23),c=0xa5552f;
    const N=14,r=.118;
    loft(sphere,c,N,Array.from({length:10},(_,i)=>{const t=Math.PI*((i+.5)/10-.5);return [r*Math.sin(t),r*Math.cos(t),r*Math.cos(t)]}));
    for(let j=0;j<4;j++){
      let ring=[];
      for(let i=0;i<32;i++){
        let t=TAU*i/32, s=Math.sin(t),d=Math.cos(t),k=j<2?0:(j===2?1:-1)*(.69-.18*Math.cos(2*t));
        let a=j===0?new V(s,0,d):j===1?new V(s,d,0):new V(Math.cos(k)*s,d*Math.cos(k),Math.sin(k));
        const p=a.clone().applyMatrix4(new M().extractRotation(sphere));
        ring.push({normal:p,point:a.multiplyScalar(.1184).applyMatrix4(sphere)});
      }
      let band=ring.map(({normal,point},i)=>{
        let across=ring[(i+1)%32].point.clone().sub(ring[(i+31)%32].point).cross(normal).normalize();
        return [-1,1].map(t=>{let q=point.clone().addScaledVector(across,t*.0021);q.N=normal;return q});
      });
      for(let i=0;i<32;i++){const [a,b]=band[i],[d,c]=band[(i+1)%32];tri(ink,a,b,c);tri(ink,a,c,d);}
    }
  }
  for(const [material,p] of parts){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p.xyz,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(p.normal,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));
    if(material.vertexColors)g.setAttribute('color',new T.Float32BufferAttribute(p.rgb,3));
    g.setIndex(p.idx);mesh(root,g,material);
  }
  return root;
}

