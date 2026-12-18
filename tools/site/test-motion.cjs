// Run the same fixture against the production walk implementation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const body=fs.readFileSync(0,'utf8');
const motion=fs.readFileSync(path.join(__dirname,'../motion-test.js'),'utf8')
  .replace('jimao.tuning.jumpApex','walking.tuning.jumpApex')
  .replace('几猫原控制器','公开版控制器');
const script='const east=(u,v)=>pitchWorld(2,farRise.mid+u,v);const closeTo=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<tol,a+" ≠ "+b);\n'+motion;
require('../geometry.cjs')(body,script,{assert});
