// Browser tests are run from a separate process, never shipped in the viewer.
const {chromium}=require('playwright');
const inspect=require('./browser.js');
const compare=require('./compare.js');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const [url,version,kind]=process.argv.slice(2);
 const browser=await chromium.launch({channel:process.env.NOSTOVIA_BROWSER||'chrome'});
 try {
  const page=await browser.newPage();
  const results=[await inspect(page,{url,version,full:kind==='full'})];
  if(kind==='full'){
   results.push(await inspect(page,{url,version,mobile:true}));
   results.push(await inspect(page,{url,version,stills:true}));
  }
  if(kind==='full'&&url.startsWith('http://127.0.0.1:')&&process.argv.includes('--compare')){
   const check=await compare(page,pathToFileURL(resolve('dist/Campus2001.html')).href,url);
   results.push(check);
   if(!['yard','hall','room','stair'].every(k=>check.matches.includes(k))||check.batches.some(b=>b[2]))
    throw Error('同机位画面需要复核 '+JSON.stringify(check))
  }
  console.log(JSON.stringify(results,null,2))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
