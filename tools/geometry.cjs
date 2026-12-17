// Exercise the actual Three.js builders in Node. Textures need a canvas-shaped
// object and the same pixel counts for seeded noise. No WebGL context is used.
const vm=require('node:vm');
const noop=()=>{};
function canvas(){
 const element={};
 const gradient=()=>({addColorStop:noop});
 const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
 const ctx=new Proxy({canvas:element,measureText:()=>({width:25}),
  getImageData:(x,y,w,h)=>pixels(w,h),createImageData:pixels,
  createLinearGradient:gradient,createRadialGradient:gradient},
  {get:(obj,k)=>obj[k]??noop});
 element.getContext=()=>ctx;
 return element
}
function element(tag){
 if(tag==='canvas')return canvas();
 return {style:{removeProperty:noop},classList:{toggle:noop,remove:noop,add:noop,contains:()=>false},
  querySelector:element,addEventListener:noop,setAttribute:noop,append:noop,
  replaceChildren:noop,lastChild:{}}
}
module.exports=function geometry(body,script,extra={}){
 const document={querySelector:()=>null,querySelectorAll:()=>[],addEventListener:noop,body:element(),
  getElementById:element,createElement:element};
 const context={MutationObserver:class{observe(){}},console,document,
  matchMedia:()=>({matches:false}),window:{campusMedia:[]},
  Path2D:class{constructor(){return new Proxy({},{get:()=>noop})}},
  addEventListener:noop,clearTimeout:noop,setTimeout:noop,
  innerWidth:1200,innerHeight:800,...extra};
 return vm.runInNewContext(body+'\nland();school();buildRoom();scene.updateMatrixWorld(true);\n'+script,context)
};
