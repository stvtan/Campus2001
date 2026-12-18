// Export the true courtyard triangles and requested surface charts to an offline bake.
const fs=require('node:fs'),geometry=require('./geometry.cjs');
const read=p=>fs.readFileSync(p,'utf8');
const source=read('src/order.txt').trim().split(/\s+/).map(f=>read('src/'+f)).join('');
let charts=[],vertices=[];
const region=(x,y,z)=>x>=-30&&x<=14&&y>=-.25&&y<=25&&z>=-1&&z<=14;
function capture(slots,key){
 for(const {a,b,c,d,n,round} of slots){
  const m=a.clone().add(b).add(c).add(d).multiplyScalar(.25);
  if(round||(!region(m.x,m.y,m.z)&&!(m.z<0&&n.y>.8&&Math.max(a.z,b.z,c.z,d.z)>2&&m.z>-6&&m.y<9&&m.x>=-30&&m.x<=14)))continue;
  const width=a.distanceTo(b),height=a.distanceTo(c);
  if(width*height<.034||width*height>660||Math.min(width,height)<.05)continue;
  const data=[a,b,c,d,n].flatMap(v=>v.toArray());
  charts.push({key:key(new Float32Array(data)),data,width,height})
 }
}
const campusMedia=[];campusMedia[36]=fs.readFileSync('assets/36.bin');
geometry(source,`
 buildGate(new T.Texture());buildGrounds();buildGym();buildNeighborhood();flora();raiseField();
 unwrapDaylight();
 scene.traverse(o=>{
  const m=o.material;if(!o.isMesh||!o.visible||o.userData.kid||m.transparent||m.userData?.plant||m.alphaTest||m.isMeshBasicMaterial)return;
  const g=o.geometry,A=g.attributes.position,I=g.index;
  const p=new T.Vector3(),tri=[];
  for(let i=0;i<(I?I.count:A.count);i+=3){
   let inBox=false;
   for(let j=0;j<3;j++){
    p.fromBufferAttribute(A,I?I.getX(i+j):i+j).applyMatrix4(o.matrixWorld);
    p.toArray(tri,3*j);
    if(p.x>-31&&p.x<15&&p.y>=-.35&&p.y<=26&&p.z>-2&&p.z<15)inBox=true;
   }
   if(inBox)window.triangles.push(...tri)
  }
 });
`,{window:{campusMedia,collectCourtAO:capture,triangles:vertices}});
const side=1536;
let bottom;
for(let density=30;density>0;density--){
 let x=1,y=1,tall=0;
 for(const r of charts){
  const v=r.data;
  const scale=v[1]<8.2&&v[0]>=-29&&v[0]<10&&v[2]<8.2?1.38:.76;
  r.w=1+Math.ceil(r.width*density*scale);r.h=1+Math.ceil(r.height*density*scale)
 }
 charts.sort((a,b)=>b.h-a.h||b.w-a.w);
 for(const r of charts){
  if(x+r.w+1>side){y+=tall+1;x=1;tall=0}
  r.x=x;r.y=y;tall=Math.max(tall,r.h);x+=r.w+1
 }
 bottom=y+tall+1;
 if(bottom<=side){console.log('samples per m',density);break}
}
if(!charts.length||bottom>side||charts.some(r=>r.x+r.w>=side)||!vertices.length)throw Error('Check front wing UV packing');
const out=[side,charts.length,vertices.length/9];
for(const r of charts)out.push(r.x,r.y,r.w,r.h,...r.data);
fs.writeFileSync('surface.f32',Buffer.from(new Float32Array(out.concat(vertices)).buffer));
fs.writeFileSync('charts.json',JSON.stringify(charts.map(({key,x,y,w,h})=>[key,x,y,w,h])));
console.log(charts.length,vertices.length/9,bottom)
