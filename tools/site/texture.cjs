// Decode every texture using the complete media stream and validate dimensions.
// Export only the area of the gate used by reliefLettering, without metadata.
const sharp=require('sharp'),path=require('node:path');
const root=path.resolve(__dirname,'../../assets');
(async()=>{
 const list={};
 for(const name of Object.keys(require('./inputs.json').assets)){
  if(name.endsWith('.bin'))continue;
  const img=sharp(path.join(root,name),{failOn:'error',limitInputPixels:16777216});
  const m=await img.metadata();
  if(m.format!==({jpg:'jpeg',webp:'webp',png:'png'})[name.split('.')[1]]||
     (m.exif&&name!=='07.jpg')||m.xmp||m.iptc||m.comments?.length)throw Error('纹理格式或元数据需要审查 '+name);
  await img.raw().toBuffer();
  list[name]=[m.width,m.height]
 }
 const pixels=await sharp(path.join(root,'00.jpg')).extract({left:690,top:140,width:390,height:435})
  .webp({lossless:true,effort:4}).toBuffer();
 list['00.jpg']=[390,435];
 process.stdout.write(JSON.stringify({dimensions:list,relief:pixels.toString('base64')}))
})().catch(e=>{console.error(e.message);process.exitCode=1});
