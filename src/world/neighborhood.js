// Housing backing on to the school, shopfronts facing the entrance, and wooded hills.
function buildNeighborhood(){
  let key=1201129;
  const rnd=()=>((key=(Math.imul(key,1664525)+1013904223)>>>0)/4294967296),
    pick=a=>a[Math.floor(rnd()*a.length)], pi=Math.PI,
    neighborhood=group(scene);
  neighborhood.name='宅吉小区';
  // The atlas contains independent sets of window bays, enclosed and open balconies,
  // blank weathered stucco, and a strip of small late-1990s shopfronts.
  const a=document.createElement('canvas'); a.width=2048;a.height=2048;
  const c=a.getContext('2d'), fill=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)},
    fade=(x,y,w,h,t1,t2,across=false)=>{
      let gd=c.createLinearGradient(x,y,across?x+w:x,across?y:y+h);gd.addColorStop(0,t1);gd.addColorStop(1,t2);fill(x,y,w,h,gd);
    },
    cloth=['#6a8892','#254866','#756e66','#825754','#713b39','#d1cdc0','#244052','#678183','#9e8259','#c3beb0','#8b9b94','#334557'];
  function weather(x,y,w,h,s){
    for(let j=0;j<s;j++){
      const u=x+rnd()*w,l=h*rnd(),k=1+rnd()*4;
      fade(u,y,k,l,'rgba(50,47,33,'+(rnd()*.145)+')','rgba(70,54,49,0)');
    }
  }
  function dry(x,y,w,h) {
    fill(x-3,y,w+6,1.5,'#484949');
    for(let i=0;i<w-12;i+=17+rnd()*9){
      const color=pick(cloth),u=x+i,sz=h*(.48+rnd()*.48),blouse=rnd()<.6;
      fill(u+1,y-2,1.8,5,'#d0b099');
      fill(u+11,y-2,1.8,5,'#d0b099');
      fill(u,y+1,13,sz,color);
      if(blouse){fill(u-3,y+2,19,8,color);fill(u+4,y+1,5,2,'#29383a')}
      else fill(u+6,y+7,1.6,sz-6,'#303435');
      fade(u,y+1,13,sz,'#ffffff20','#1017283a',true);
      fill(u+9,y+3,1,sz-6,'#f8f6ca2a');
    }
  }
  function panes(x,y,w,h,n,rail) {
    const frame=pick(['#666562','#b4b3a7','#a8afb0','#6e7474','#f0e8dc','#578181','#8a8a85']),
      curtain=pick(cloth);
    fill(x-3,y-3,w+6,h+8,'#847e72');
    fill(x-1,y-1,w+3,h+4,frame);
    const sw=w/n,ld=rnd()<.36;
    for(let i=0;i<n;i++){
      const u=x+i*sw+1;
      fill(u,y+1,sw-2,h-2,pick(['#303b40','#3b454b','#293737','#233639','#475b63','#35424b','#252c2c','#262d2d']));
      if(rnd()<.32){
        let d=sw*(.23+rnd()*.7);
        fill(u,y+2,d,h-4,curtain);
        for(let k=1;k<d;k+=3.7)fill(u+k,y+3,1,h-6,'#2a282532');
      }
      if(ld)fill(u,y+h*.28,sw,1.6,frame);
      if(rnd()<.34)fill(u+1,y+1,sw*.47,h-3,'#90b1c231');
      if(rnd()<.32)fill(u,y+h-8,sw*.7,7,pick(cloth));
    }
    fade(x,y,w,h*.43,'#00000055','#1d212100');
    fade(x,y+h*.5,w,h*.5,'#bdc6bd00','#b8cfd132');
    fill(x-3,y+h,w+7,2.7,'#cbc8b9');
    fade(x-2,y+h+3,w+7,8,'#322d2648','#20191100');
    if(rail){
      for(let j=x-2;j<=x+w+3;j+=5)fill(j,y-1,1,h+5,'#494840ab');
      for(let j=y-2;j<=y+h+4;j+=15)fill(x-3,j,w+6,1.6,'#52544f');
    }
  }
  fill(0,0,2048,2048,'#cdc8bc');
  for(let r=0;r<16;r++)for(let col=0;col<16;col++){
    c.save();c.translate(col*128,r*128);c.beginPath();c.rect(0,0,128,128);c.clip();
    fill(0,0,128,128,pick(['#cac6bc','#cfcac0','#cec9bc','#cecabf','#c9c5b9']));
    weather(0,0,128,124,22);
    if(r<8&&col<8){
      let w=pick([55,63,67,74,78]),x=(128-w)/2;
      panes(x,20,w,67,w<65?3:4,rnd()<.4);weather(x-2,91,w+4,45,17);
      if(rnd()<.15){
        let u=x+w-4;
        fill(u-1,81,27,21,'#555651');
        fill(u,80,25,18,'#d8d5c9');fill(u+1,82,15,14,'#96988f');
        for(let k=0;k<6;k++)fill(u+1,83+k*2.2,15,1,'#dcdcd3');
        fill(u+20,82,3,4,'#b8796b');
      }
      if(rnd()<.19)dry(x+4,55,w-9,32);
      fill(0,124,128,1,'#665e5126');
    }else if(r<8&&col>=8){
      fill(0,0,128,128,pick(['#b5b1a7','#bbb7ad','#cec7b8','#b9b9b1','#ccc9bc']));
      if(rnd()<.47){
        fill(0,0,128,91,'#333535');panes(9,10,105,66,5,false);
        fill(0,0,128,90,'#06150e68');
        for(let j=0;j<6;j++){let s=rnd()*15;fill(rnd()*116,87-s,7+rnd()*10,s,pick(cloth))}
        if(rnd()<.72)dry(8,26,110,55);
        if(rnd()<.6){
          fill(1,72,126,4,'#5c605f');
          for(let i=1;i<128;i+=6)fill(i,73,1.6,17,'#676864');
        }
        fill(0,88,128,3,'#dbd2be');
        fill(0,91,128,2.1,'#88857b');
        weather(0,92,128,36,27);
      }else{
        panes(2,4,124,82,6,rnd()<.35);
        weather(0,90,128,38,31);
        if(rnd()<.24)dry(4,63,118,42);
      }
      fade(0,0,128,21,'#14141869','#16181b00');
      fill(0,124,128,4,'#838076');
      fill(0,122,128,2,'#ccc7b9');
    }else{
      if(col%3===0)fade(0,0,128,95,'#60594714','#99999000');
      weather(0,0,127,118,18);
      fill(0,125,128,1.6,'#5d51481c');
    }
    c.restore();
  }
  let shops=['文 具 店','小 卖 部','复印   打字','粉 面 馆','书    店','理 发 店','日用百货','副 食 店'];
  for(let j=0;j<8;j++){
    c.save();c.translate(j*256,1792);
    fill(0,0,256,256,'#a7a495');
    fill(11,52,234,204,'#433f37'); fill(17,53,222,194,'#202726');
    if(j===5||j===6){
      fill(17,58,222,185,'#8a958c');
      for(let i=58;i<240;i+=5)fill(17,i,222,1.4,'#535c58');
      fill(17,232,222,8,'#57665e');
    }else{
      for(let k=0;k<4;k++){
        let top=80+k*34;fill(26,top+27,200,4,'#7b7058');
        for(let i=26;i<221;i+=8){
          const h=8+rnd()*16;fill(i,top+27-h,7,h,pick(['#8a4132','#ceb894','#a69060','#425747','#7a8072','#a46448']));
          fill(i,top+30-h,7,3,'#f6ebbe60');
        }
      }
      fill(135,79,65,166,'#12191a9e');
      fill(18,155,110,80,'#63746d');fill(20,161,105,44,'#334743');
      for(let k=0;k<11;k++)fill(23+k*9,177,7,24,pick(cloth));
      fill(19,157,109,48,'#85b1ae4c');fill(67,159,3,44,'#d0cdbb');
      if(j===1||j===7){
        fill(150,90,68,147,'#dfded0');fill(154,95,60,18,'#a43a2a');
        fill(156,116,56,113,'#334648');
        for(let yy=141;yy<228;yy+=28){
          fill(157,yy,54,3,'#d2ccc1');
          for(let xx=159;xx<208;xx+=10){
            fill(xx,yy-17,7,17,xx%4===1?'#ad382b':'#bda26d');fill(xx+1,yy-21,5,5,'#cec9bc');
          }
        }
        fill(156,116,56,113,'#aecad21f');
        fill(25,126,47,26,'#987952');fill(81,130,24,22,'#7a3b2b');
      }
      if(j===2){
        fill(17,55,222,188,'#4d5457');fill(29,81,176,112,'#8a8a84');
        fill(35,105,83,38,'#43473d');fill(38,106,41,47,'#d0c8b4');
        fill(80,85,32,56,'#a2957e');fill(29,148,124,94,'#777365');
        fill(133,104,83,132,'#a7a799');fill(140,100,66,5,'#444546');
        fill(142,117,65,19,'#55544e');fill(170,108,34,5,'#30413c');
        for(let k=0;k<4;k++)fill(143,158+17*k,61,3,'#817e73');
        fill(40,113,51,44,'#b6b3a9');fill(45,117,41,30,'#42474a');fill(57,157,21,6,'#9e9b8e');
        fill(25,159,107,9,'#563e2f');
      }
      if(j===3){
        fill(17,55,222,188,'#353432');fill(135,86,87,109,'#686254');fill(147,100,62,64,'#979279');
        fill(167,102,12,58,'#b79b73');fill(153,117,59,6,'#8f4429');
        fill(151,176,65,8,'#7b412a');fill(154,184,5,50,'#60392d');fill(208,184,5,50,'#60392d');
        fill(22,152,95,80,'#969084');fill(22,101,95,51,'#6b7d74');fill(22,99,95,4,'#a29e93');
        for(let u=23;u<110;u+=18)fill(u,130+u%7,15,14,u%4===3?'#945937':'#637547');
        fill(24,104,91,47,'#b2ced22c');fill(22,151,95,7,'#61523f');
        for(let u=151;u<200;u+=29){
          fill(u,201,22,5,'#a4563e');fill(u+1,206,4,28,'#7e3924');fill(u+17,206,4,28,'#7e3924');
        }
      }
      fill(17,152,116,5,'#bbb8a4');
      fill(17,61,6,184,'#a9ac9e');fill(230,61,6,184,'#878b7f');
      fill(128,58,5,181,'#a6a595');
      fade(10,55,236,56,'#171911b0','#13191900');
    }
    if(j!==6){
      fill(2,4,252,49,pick(['#774338','#a93b2b','#324e59','#285655','#9d3a2c']));
      c.fillStyle='#fff4d2';c.font='bold 35px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';
      c.fillText(shops[j],128,29);weather(0,4,252,45,65);
    }
    c.restore();
  }
  // Small, fixed grain on the paint stops long blank walls looking perfectly flat.
  let pixels=c.getImageData(0,0,a.width,a.height),d=pixels.data;
  for(let i=0;i<d.length;i+=4){let k=(rnd()-.5)*18;d[i]+=k;d[i+1]+=k;d[i+2]+=k}
  c.putImageData(pixels,0,0);
  const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  const stucco=[0xf2eee8,0xdcd9d2,0xd0cecf,0xfefcf5,0xe4ded4].map(color=>new T.MeshStandardMaterial({color,map:tex,roughness:1})),
    concrete=0xa7a397, terracotta=0x925947, soot=0x726f67, dark=0x565759, muted=0x87928f;
  const blank=(w=1,h=1)=>[Math.floor(rnd()*(16-w)),8+Math.floor(rnd()*(6-h)),w,h];
  function block(p,x,y,z,w,h,b,material,facade,back,flank){
    let g=new T.BoxGeometry(w,h,b),uv=g.getAttribute('uv');
    let faces=[flank||blank(),flank||blank(),blank(),blank(),facade||blank(),back||blank()];
    for(let f=0;f<6;f++){
      let [u,v,tw,th]=faces[f];
      for(let k=f*4;k<f*4+4;k++)uv.setXY(k,(u+.023+(tw-.046)*uv.getX(k))/16,1-(v+.023+(th-.046)*(1-uv.getY(k)))/16);
    }
    return mesh(p,g,material,x,y,z);
  }
  const N=pi,E=pi/2,W=-pi/2,slope=Math.atan(.35);
  const mutedBlue=0x617886, tileRed=0x7c493e;
  // House coordinates follow the outer edge of the south-facing balconies.
  // The end walls by the bleachers have a single narrow strip of iron cages.
  function house(x,z,ry,n,f,tone,near=0,stores=null,w=3.75*n,b=10.8,pitched=false,end=0){
    const fl=2.94,h=f*fl,dx=w/n,depth=b+1.2,
      local=group(neighborhood,x-Math.sin(ry)*(b/2+1.2),0,z-Math.cos(ry)*(b/2+1.2),ry),
      facade=stucco[tone],cap=pitched?tileRed:pick([terracotta,soot,0x77716a,soot]),
      face=()=>[Math.floor(rnd()*(9-n)),Math.floor(rnd()*(9-f)),n,f],
      balcony=()=>[8+Math.floor(rnd()*8),Math.floor(rnd()*(9-f)),1,f];
    block(local,0,h/2,0,w,h,b,facade,face(),face(),blank(4,5));
    box(local,0,h+.11,0,w+.23,.36,b+.36,cap);
    const roof=pick([0x90908a,0x87847c,0xa5a296,0x9e9f9a]);
    box(local,0,h+.31,0,w+.11,.135,b+.23,roof);
    if(pitched){
      const peak=z>-19&&x<105?0x86453e:pick([0x515854,0x606866,0x6a6861,0x756e63]),dz=(b+1.17)*.5,tip=1.55;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([-w/2,0,-dz,-w/2,0,dz,-w/2,tip,0,w/2,0,dz,w/2,0,-dz,w/2,tip,0],3));
      g.computeVertexNormals();mesh(local,g,concrete,0,h+.32,.12);
      for(let s of [-1,1]){
        let q=box(local,0,h+.33+tip/2,.12+dz*.5*s,w+.76,.17,Math.hypot(dz,tip)+.3,peak);
        q.rotation.x=s*Math.atan(tip/dz);
      }
      box(local,0,h+.39+tip,.12,w+.87,.19,.26,peak);
      if(near){
        for(let s of [-1,1]){
          box(local,s*w*.242,h+1.61,1.4,.61,1.62,.6,concrete);
          box(local,s*w*.242,h+2.46,1.4,.72,.13,.71,soot);
          box(local,s*w*.242,h+2.21,1.728,.37,.24,.043,dark);
        }
        box(local,-.17*w,h+2.92,-1,.041,2.93,.043,dark);
        box(local,-.17*w,h+4.31,-1,1.43,.04,.038,dark);
      }
    }else{
      for(let k=n>=7?1:0;k>=0;k--){
        let u=n>=7?(k?1:-1)*w*.245:w*.05;
        block(local,u,h+1.57,-1.85,3.69,2.45,4.1,facade,[2,2,1,1],[5,2,1,1]);
        box(local,u,h+2.85,-1.85,4.15,.21,4.68,pick([cap,cap,mutedBlue]));
        if(near){
          box(local,u+1.27,h+3.7,-1.65,.044,2,.044,dark);
          box(local,u+1.27,h+4.54,-1.65,.98,.03,.031,dark);
          box(local,u+1.27,h+4.25,-1.65,.69,.03,.033,dark);
          if(rnd()<.58){
            box(local,u-1.5,h+1.17,1.82,3.08,1.57,3.3,concrete);
            box(local,u-1.5,h+2.09,1.82,3.3,.18,3.49,pick([mutedBlue,soot,muted]));
          }
        }
      }
      if(near)for(const s of [-1,1]){
        box(local,0,h+.53,s*b*.5,w,.37,.14,concrete);
        box(local,s*(w*.5-.08),h+.53,0,.16,.37,b,concrete);
      }
    }
    const projections=n===3?[0,2]:n<=5?[1,n-2]:n===6?[0,2,3,5]:n===7?[0,2,4,6]:[0,2,5,7];
    const base=stores?1:0;
    for(let i=0;i<n;i++){
      const u=dx*(i+.5-n/2);
      if(projections.includes(i)){
        const uv=balcony();uv[3]-=base;
        const pw=dx-.06,pd=1.13;
        block(local,u,(h+base*fl)/2,b/2+.54,pw,h-base*fl,pd,facade,uv,null,[3,8,1,4]);
        box(local,u,h+.09,b/2+.54,pw+.09,.23,1.35,cap);
        if(near){
          for(let k=base+1;k<f;k++){
            box(local,u,k*fl+.025,b/2+.57,pw+.04,.116,1.18,concrete);
            if(rnd()<.15){
              let awning=box(local,u,k*fl-.14,b/2+1.33,pw,.06,.68,pick([muted,terracotta,soot]));awning.rotation.x=.22;
            }
          }
        }
      }else if(near){
        for(let k=base;k<f;k++){
          if(rnd()<.4)continue;
          box(local,u,k*fl+.85,b/2+.12,dx*.64,.094,.30,concrete);
          if(rnd()<.33){
            box(local,u,k*fl+2.59,b/2+.14,dx*.65,.078,.34,soot);
            box(local,u,k*fl+1.33,b/2+.283,dx*.64,.044,.044,dark);
          }
        }
      }
      if(near&&i%2===0)box(local,u-.48*dx,h*.5,b/2+(projections.includes(i)?1.15:.04),.079,h,.08,soot);
      if(stores){
        let index=stores[i];
        block(local,u,1.47,b/2+.49,dx-.007,2.94,1,stucco[3],[index*2,14,2,2]);
        if(index!==6&&index!==5&&index!==2){
          let awning=box(local,u,2.14,b/2+1.55,dx-.13,.086,1.35,index%2?terracotta:muted);
          awning.rotation.x=.26;
          box(local,u,1.93,b/2+2.2,dx-.13,.23,.04,index%2?terracotta:muted);
        }
        box(local,u+dx*.48,1.43,b/2+1,.15,2.86,.22,concrete);
        box(local,u,.063,b/2+1.16,dx,.125,.53,concrete);
      }
    }
    if(end){
      let g=group(local,end*w/2,0,end>0?b*.29:b*(.12+.098*(f%3)),E*end), bw=3.44;
      block(g,0,h/2,.19,bw,h,.42,facade,[Math.floor(rnd()*7),0,1,f]);
      box(g,0,h+.073,.34,bw+.21,.24,.8,cap);
      box(g,-1.82,h*.5,.16,.118,h,.105,soot);
      for(let k=0;k<f;k++){
        const y=k*fl+.82;
        box(g,0,y,.67,2.44,.118,.55,concrete);
        if(rnd()<.82){
          box(g,0,y+1.81,.65,2.48,.11,.66,k%4===1?muted:soot);
          for(let j=-3;j<4;j++)box(g,j*.378,y+.93,.89,.024,1.78,.029,dark);
          box(g,0,y+.61,.89,2.43,.032,.046,dark);
        }
        if((Math.floor(z)+k*3)%5===0){
          box(g,2.26,y+.14,.18,.92,.61,.38,0xb6b2a8);
          box(g,2.13,y+.14,.39,.52,.44,.042,muted);
          for(let j=-1;j<=1;j++)box(g,2.13,y+.14+.115*j,.422,.54,.033,.028,0xe5dfcc);
        }
      }
      for(let k=1;k<f;k++)box(local,end*(w/2+.01),k*fl,-.05,.066,.087,b+.16,concrete);
    }
    shade(local,0,-.036,.22,w*1.72,depth*2.33);
  }
  // Trace the five short L-shaped blocks alongside the west boundary. Coordinates
  // in this table are pixels of the north-up 2017 reference, at 0.267 m per pixel.
  const X=u=>(u-432)*.267,Z=v=>(v-672)*.267;
  const rows=[[74,223,225,253,7,2],[63,223,337,367,7,1],[61,223,447,479,7,4],
              [55,222,560,592,7,1],[54,223,674,711,7,0]];
  for(let [l,r,y,t,f,color] of rows){
    let x=X(r)-.52,z=Z(y),width=(r-l-40)*.267,angle=.028,
        wb=10.67,wing=(t-y)*.267,mainDepth=13.86;
    house(x-width*.5,z+width*.5*angle,angle,8,f,color,1,null,width,mainDepth,false,1);
    house(x-width-wb*.5+.018,z+(width+wb*.5)*angle+wing,angle,3,f,color,0,null,wb,mainDepth+wing);
  }
  // Coarse lanes and planted verges use the same materials as the campus.
  function strip(x,z,X,Z,width,m=ash,y=-.081){
    const tile=floor(neighborhood,(x+X)/2,y,(z+Z)/2,Math.hypot(X-x,Z-z),width,m);
    tile.rotation.order='YXZ';tile.rotation.y=-Math.atan2(Z-z,X-x);
  }
  const court=0x9b9c8b,grass=0x708055;
  function pad(x,z,w,d,col=court,y=-.108){floor(neighborhood,x,y,z,w,d,col)}
  pad(-104,-94,97,241);pad(-4,-181,133,58);pad(113,-64,109,183);
  pad(71,86,179,83);pad(-35,105,97,57);pad(-118,132,82,53);
  strip(-104,-215,-104,60,4.9,street);
  strip(-55.94,-155,-55.94,41,1.51,ash,-.086);
  strip(-149,-148,-61,-148,6.8,street);
  strip(-61,-148,-54,-154,6.8,street,-.078);
  strip(-55,-154,48,-157,5.8,street);
  for(let z of [-111,-81,-51,-21]){
    strip(-148,z+1,-56.5,z,3.1,ash,-.072);
    strip(-82,z-4,-57,z-4.8,2.12,grass,-.085);
  }
  strip(-148,8,-95,7,3.35,ash,-.071);
  strip(-62,-151,-67,-211,4.2,street,-.075);
  strip(-144,-181,50,-184,4.6,street);
  strip(46,-214,47,-154,4.1,street,-.071);
  strip(-139,-223,110,-227,9,street);
  strip(-149,-212,-159,81,7.4,street);
  strip(59,-145,65,27,3.8,ash);
  strip(108,-210,108,26,5.4,street);
  for(let z of [-102,-77,-49,-28,-1,24])strip(57.7,z,136,z-.8,3.4,ash,-.073);
  strip(-90,14,-78,50,4,ash);
  strip(-4,46.54,-131,90.99,9.6,slate,-.079);
  strip(-4,46.54,132,46.54,9.7,slate,-.077);
  strip(-68,87,-61,116,4.8,street);
  strip(-39,76,23,54,4.48,street);
  strip(22,54,22,107,3.1,ash,-.076);
  strip(54,43,54,139,5.8,street);
  strip(119,42,116,143,5.5,street);
  strip(33,70,147,69,3.5,ash,-.069);
  strip(-42,100,141,96,4.6,street,-.07);
  // The long north row is slightly staggered. Grey walls, flush stair cores and
  // red coping can be seen in the photographs taken from the playing field.
  for(const [l,r,y,f,k] of [[-10,77,109,6,4],[78,166,107,6,1],[186,278,85,7,2],[279,365,86,7,1],[369,470,73,7,1],[471,577,71,7,0]]){
    house(X((l+r)/2),Z(y),.023,7,f,k,l>180,null,(r-l)*.267,14.88);
  }
  for(let i=0;i<5;i++){
    const x=-117-i*1.07,z=-121+i*29.52;
    house(x,z,.027,8,i===4?5:7,i%3,0,null,29.8,11.71);
    if(i<4)house(x-19.65,z+5,.027,3,7,i%3,0,null,9.55,16.55);
  }
  for(let x of [-129,-96,-49,-14,19])house(x,-191-x*.023,.023,8,6,1,0,null,28.62,11.7);
  for(let [x,z,n,f,col,w,b,pitch,side] of [
    [81,-157,8,5,0,36,11,1,-1],[83,-112,8,5,1,39,11,1,-1],
    [82,-83,7,6,3,31,12,1,-1],[83,-56,8,6,2,32,13,1,-1],
    [84,-30,8,6,0,34,13,1,-1],[83,-6,8,5,3,35,13,1,-1],[84,20,8,5,0,34,13,1,-1]
  ])house(x,z,.022,n,f,col,1,null,w,b,pitch,side);
  for(let j=0;j<7;j++)house(131,-146+j*27.6,.014,8,j===0?4:6,j%3,0,null,33,12.61,true);
  house(81,-177,.012,8,5,4,0,null,37,11.9);
  house(129,-177,.012,8,6,3,0,null,35,11.9);
  // The low covered market at the southwest corner follows the bend in Jincang Rd.
  const shed=group(neighborhood,-74.9,0,28.6,slope);
  block(shed,0,3.19,0,28.48,6.38,28.53,stucco[2],[0,0,8,2],[0,0,8,2],[0,3,8,2]);
  for(let i=0;i<8;i++){
    let id=[7,6,4,5,3,0,6,1][i];
    block(shed,3.55*(i-3.5),1.5,14.75,3.53,3,1.08,stucco[1],[id*2,14,2,2]);
  }
  box(shed,0,3.16,15.25,28.65,.21,2.61,mutedBlue);
  for(let s of [-1,1]){
    const q=box(shed,0,7.41,7.3*s,29.16,.27,14.86,0x808787);q.rotation.x=s*.143;
    for(let j=-7;j<=7;j++)box(shed,j*2.016,7.61,7.3*s,.144,.09,14.89,0x69706d).rotation.x=s*.143;
  }
  box(shed,0,8.58,0,29.35,.26,.53,0x70797a);
  house(-111,48,slope,7,4,4,0,null,32,12.12,true);
  house(-131,69,slope,5,3,1,0,null,19.4,11.2,true);
  // Corner shops are generic period reconstructions. The street bends away to
  // the southwest. At the gate line there are several clear metres of pavement.
  house(-24.2,58.78,N+slope,7,6,4,1,[3,6,5,7,6,1,4],27.43,12.31);
  house(2.26,49.54,N+slope,7,6,0,1,[7,6,3,4,0,1,2],28.4,12.31);
  house(39.3,48.08,N,6,6,1,1,[4,5,6,7,6,3],21.5,11.22);
  house(72.91,46.4,N,7,6,0,0,[1,4,5,6,3,0,2],29.18,10.2);
  house(101.25,46.4,N,7,6,0,0,[2,6,0,5,6,7,4],27.15,10.2);
  house(-62,73.3,N+slope,7,5,2,0,null,29.71,12.04);
  house(-104,88.8,N+slope,8,6,1,0,null,34.21,11.8,true);
  for(let [x,z,n,f] of [[-37,95,8,6],[0,88,7,4],[39,86,5,5],[76,88,8,6],[101,88,5,6],[-81,117,7,5],[-25,122,8,5],[12,119,8,5],[84,115,8,4]])house(x,z,.04,n,f,Math.floor(rnd()*4));
  // Small trees are lower-detail instances of the same leaf clusters used on
  // campus, so that the foliage continues through the city without billboards.
  const leaf=new T.PlaneGeometry(1,1);
  function sapling(x,z,h=5+rnd()*4){
    const w=h*(.34+rnd()*.17),j=Math.floor(rnd()*4);
    box(neighborhood,x,h*.26,z,.185,h*.55,.184,0x5d5542);
    for(let k=0;k<4;k++){
      let crown=mesh(neighborhood,leaf,leaves(j),x+.215*w*Math.sin(z+k*3),h*(.62+.05*k),z+.15*w*Math.cos(x+k));
      crown.scale.set(2.41*w,2.27*w,1);crown.rotation.order='YXZ';
      crown.rotation.y=k*1.88+x;crown.rotation.x=[-.64,-.16,-.25,-1.27][k];crown.rotation.z=rnd()-.5;
    }
    shade(neighborhood,x,-.042,z,w*3.5,w*3.24);
  }
  for(let z of [-112,-82,-52,-22]){
    for(let x=-79;x<-57;x+=6.8)sapling(x,z-3.8+rnd(),4.6+rnd()*3.5);
    for(let x=-135;x<-111;x+=9.1)sapling(x,z-2.2,4.9+rnd()*3.1);
  }
  for(let z=-143;z<25;z+=6.73)sapling(59+rnd()*1.4,z,5.3+rnd()*3.7);
  for(let z of [-102,-77,-49,-27,-1,24])for(let x=68;x<106;x+=8.2)sapling(x,z-2.24,4.9+rnd()*3);
  for(let x=-133;x<43;x+=5.9)sapling(x,-151.87-rnd()*.5,4.5+rnd()*2.1);
  for(let x=-129;x<45;x+=8.27)sapling(x,-185.8,5.5+rnd()*2.7);
  for(let z=-190;z<68;z+=6.2){
    sapling(-145.2+4*rnd(),z,8+rnd()*4);
    sapling(-158-5*rnd(),z,7+rnd()*7);
    if(z<0)sapling(154+5*rnd(),z,8+rnd()*5);
  }
  for(let x=-143;x<136;x+=7.12){
    if(x<-70||x>97)sapling(x,34+Math.max(0,-x-4)*.35-7.6);
    if(x>21)sapling(x,66.3,4.6+rnd()*3.78);
    sapling(x,99 + rnd()*2.7,6.1+rnd()*3.6);
  }
  for(let p of [[25,47],[49,46],[19,51],[-39,66],[-101,28],[-99,35],[-96,44],[-47,86],[115,-138],[104,-90],[87,24],[16,84]])sapling(...p);
  // Fractured ridges, not a flat mountain billboard. At ground level the near belt
  // leaves gaps through which the paler second belt can be seen.
  const foliage=document.createElement('canvas');foliage.width=foliage.height=256;
  const brush=foliage.getContext('2d');brush.fillStyle='#e1e1e1';brush.fillRect(0,0,256,256);
  for(let i=0;i<4500;i++){
    const rad=1+rnd()*2.2,x=rnd()*256,y=rnd()*256,b=Math.floor(169+rnd()*85);
    brush.fillStyle='rgba('+b+','+b+','+b+',0.75)';
    brush.beginPath();brush.ellipse(x,y,rad*.8,rad,0,0,2*pi);brush.fill();
  }
  const woodland=new T.CanvasTexture(foliage);woodland.colorSpace=T.SRGBColorSpace;
  woodland.wrapS=woodland.wrapT=T.RepeatWrapping;woodland.repeat.set(14,2.1);
  const hillMat=new T.MeshStandardMaterial({vertexColors:true,map:woodland,roughness:1,side:T.DoubleSide});
  hillMat.userData.ridge=true;
  function hills(r0,count,rings,amplitude,seed){
    const v=[],colors=[],uv=[],indices=[],s=Math.sin,
      base=new T.Color(seed===0?0x627b66:0x637675),bright=new T.Color(0x87936d),rock=new T.Color(0x9a9a88);
    function crest(t){
      t+=seed*4.16;
      const h0=.44+.22*s(7*t+.85)+.13*s(13*t+1.82)+.22*s(4*t)+.09*s(18*t-1.4)+.034*s(34*t+3);
      return 9+amplitude*Math.pow(Math.max(.01,h0),1.15);
    }
    for(let j=0;j<=rings;j++)for(let i=0;i<count;i++){
      const u=j/rings,t=2*pi*(i+(rnd()-.5)*.5)/count,
        b=.54+.097*s(8*t+seed)+.04*s(16*t-1.4*seed),
        r=r0+u*94+9*s(11*t+seed)+6*s(6*t)+rnd()*2,
        peak=crest(t+.05*s(u*4.1+t*8)),
        factor=Math.exp(-Math.pow((u-b)*4,2)),
        y=-4+peak*factor+(rnd()-.5)*3.7,
        shade=base.clone().lerp(bright,rnd()*.35).multiplyScalar(.76+.22*factor+rnd()*.26);
      if(peak>amplitude*.58&&factor>.37&&factor<.82)shade.lerp(rock,.37+rnd()*.3);
      v.push(Math.sin(t)*r,y,-51+Math.cos(t)*r);
      uv.push(i/count,u);colors.push(shade.r,shade.g,shade.b);
      if(j<rings){
        let k=j*count+i,l=j*count+(i+1)%count;indices.push(k,k+count,l,l,k+count,l+count);
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setIndex(indices);geom.computeVertexNormals();
    const mountain=mesh(neighborhood,geom,hillMat);
    mountain.castShadow=false;mountain.receiveShadow=false;
  }
  hills(194,240,16,57,0);
  hills(258,216,13,89,1);
}

