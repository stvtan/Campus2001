// Read-only survey before batching. Counts geometric candidates, including hidden
// faces. A face pair alone does not prove a visible defect. Use the camera test too.
const fs=require('node:fs'),path=require('node:path');
// Default covers every static opaque building and the whole neighbourhood.
// --legacy reproduces V40's narrower bounds and primitive selection.
const args=process.argv.slice(2),legacy=args.includes('--legacy');
const root=path.resolve(args.find(a=>!a.startsWith('--'))||path.join(__dirname,'..'));
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const locations=[];
let code='',offset=0;
for(const file of read('src/order.txt').trim().split(/\s+/)){
 const src=read('src/'+file);
 const lines=src.split('\n');
 for(let i=0;i<lines.length;i++)locations[offset+i]=file+':'+(i+1);
 offset+=lines.length-1;
 code+=src
}
// Capture call sites without adding metadata to the release.
code=code.replace('let o=new T.Mesh(g,mat(m));',"$&if(window.full||['BoxGeometry','PlaneGeometry','ExtrudeGeometry'].includes(g.type))o.site=window.site(new Error().stack);");
const keyLine=stack=>{
 const lines=[...stack.matchAll(/evalmachine\.<anonymous>:(\d+):/g)].map(m=>locations[m[1]-1]).filter(p=>p&&!p.startsWith('engine/'));
 return lines.slice(0,2).join(' / ')
};
const groups=new Map();
let count=0,area=0;
const types={},excluded={};
function skip(reason){excluded[reason]=(excluded[reason]||0)+1}
function survey(scene,T){
 const pt=new T.Vector3(),v=new T.Vector3(),n=new T.Vector3();
 scene.updateMatrixWorld(true);
 scene.traverseVisible(o=>{
  if(!o.isMesh)return;
  const multi=Array.isArray(o.material),m=multi?o.material[0]:o.material;
  if(!m||multi&&legacy||m.transparent||m.alphaTest||!m.depthWrite)return skip('nonSolid');
  if(o.userData.kid||m.userData.plant||m.userData.flag)return skip('plantsAndMotion');
  const g=o.geometry,P=g.attributes.position;
  if(!o.site&&legacy)return;
  const site=o.site||g.type;
  types[g.type]=(types[g.type]||0)+1;
  pt.setFromMatrixPosition(o.matrixWorld);
  if(legacy&&(pt.x< -68||pt.x>68||pt.z< -157||pt.z>52))return;
  const faces=[];
  if(g.type!=='BoxGeometry'&&g.type!=='PlaneGeometry'){
   // Include the extruded stairs and track cutouts rebuilt by raiseField().
   const index=g.index;
   for(let i=0;i<(index?.count??P.count);i+=3)
    faces.push(index?[0,1,2].map(j=>index.getX(i+j)):[i,i+1,i+2])
  }else{
   const {widthSegments:w,heightSegments:h,depthSegments:d}=g.parameters;
   // Trimmed mitres retain their UV vertices. Count only drawn quads,
   // keeping the same unit of comparison as untrimmed boxes.
   const trimmed=g.type==='BoxGeometry'&&g.index.count!==12*(w*h+h*d+w*d);
   const used=trimmed?new Set(g.index.array):null;
   let start=0;
   for(const [cols,rows] of g.type==='BoxGeometry'?[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]]:[[w,h]]){
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
     const i=start+row*(cols+1)+col;
     if(!used||used.has(i))faces.push([i,i+cols+1,i+cols+2,i+1])
    }
    start+=(cols+1)*(rows+1)
   }
  }
  for(let f=0;f<faces.length;f++){
   const face=faces[f],offset=f*(face.length===3?3:6);
   const mat=multi?o.material[g.groups.find(p=>offset>=p.start&&offset<p.start+p.count)?.materialIndex]:m;
   if(!mat||mat.transparent||mat.alphaTest||!mat.depthWrite)continue;
   const vs=face.map(i=>new T.Vector3().fromBufferAttribute(P,i).applyMatrix4(o.matrixWorld));
   n.subVectors(vs[1],vs[0]).cross(v.subVectors(vs.at(-1),vs[0])).normalize();
   if(!n.lengthSq())continue;
   const d=n.dot(vs[0]);
   if(Math.abs(n.dot(vs[2])-d)>.00005)continue;
   const ax=Math.abs(n.y)>.65?'y':Math.abs(n.x)>Math.abs(n.z)?'x':'z';
   const poly=vs.map(p=>ax==='y'?[p.x,p.z]:ax==='z'?[p.x,p.y]:[p.z,p.y]);
   const A=signed(poly);
   if(Math.abs(A)<.0001)continue;
   if(A<0)poly.reverse();
   const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]);
   const key=[n.x,n.y,n.z,d].map(e=>Math.round(e*1000)).join('/');
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push({p:poly,lo:Math.min(...xs),hi:Math.max(...xs),bot:Math.min(...ys),top:Math.max(...ys),axis:ax,fac:Math.abs(n[ax]),
    id:o.id,mat:mat.id,s:site,N:n.clone(),d,pt:vs[0]});
   count++
  }
 });
}
function signed(p){
 let a=0;
 for(let i=0,j=p.length-1;i<p.length;j=i++)a+=p[j][0]*p[i][1]-p[j][1]*p[i][0];
 return a*.5
}
function overlap(a,b){
 for(let i=0;i<b.length&&a.length;i++){
  const [x,y]=b[i],[X,Y]=b[(i+1)%b.length],r=[];
  const dist=p=>(X-x)*(p[1]-y)-(Y-y)*(p[0]-x);
  let prev=a[a.length-1],h=dist(prev);
  for(const cur of a){
   const k=dist(cur);
   if((h<0)!==(k<0))r.push(cur.map((t,j)=>t+(prev[j]-t)*k/(k-h)));
   if(k>=0)r.push(cur);
   prev=cur;h=k
  }
  a=r
 }
 return Math.abs(signed(a))
}
require('./geometry.cjs')(code,`
 buildGate(new T.Texture());buildGrounds();buildGym();buildNeighborhood();flora();raiseField();
 window.survey(scene,T);
`,{window:{campusMedia:[],site:keyLine,survey,full:!legacy}});
const pairs=[];
for(const group of groups.values()){
 group.sort((a,b)=>a.lo-b.lo);
 for(let i=0;i<group.length;i++){
  const a=group[i];
  for(let j=i+1;j<group.length&&group[j].lo<a.hi-.00005;j++){
   const b=group[j];
   if(a.id===b.id||a.top<b.bot+.00005||b.top<a.bot+.00005||
      a.N.dot(b.N)<.99999999||Math.abs(a.N.dot(b.pt)-a.d)>.00004||Math.abs(b.N.dot(a.pt)-b.d)>.00004)continue;
   const size=overlap(a.p,b.p)/a.fac;
   if(size<.0001)continue;
   area+=size;
   pairs.push([a.s,b.s,a.axis,+size.toFixed(6),a.mat!==b.mat,...a.pt.toArray().map(x=>+x.toFixed(3))])
  }
 }
}
console.log(JSON.stringify({types,excluded,faces:count,pairs:pairs.length,sumArea:+area.toFixed(2),different:pairs.filter(p=>p[4]).length,details:pairs}))
