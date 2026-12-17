// Use the actual imported weapon and FX factories in the existing Node VM.
(async()=>{
 const eye=new T.Vector3(1200,0,0),dir=new T.Vector3(0,0,-1);
 const plane=z=>new T.Mesh(new T.PlaneGeometry(3,3).translate(1200,0,z),new T.MeshBasicMaterial());
 const person=plane(-1),infill=plane(-2),wall=plane(-3);
 person.userData.kid=true;infill.visible=false;
 scene.add(person,infill,wall);
 const trace=practiceSurfaces();
 assert.equal(trace(eye,dir).point.z,-3);
 infill.visible=true;assert.equal(trace(eye,dir).point.z,-2);
 assert.equal(trace(eye,dir,1),null);
 scene.remove(person,infill,wall);
 mode='walk';clearMove();pos.set(-3.3,fieldRise+routeEye,-54);yaw=0;pitch=0;
 // Keep the production input, movement, combat and event plumbing in this test.
 const save=renderer;renderer={shadowMap:{}};
 const actors=haveActors;
 await practice.equip(true);
 assert.ok(practice.active&&!haveActors);
 const gun=game.weapon;
 assert.equal(gun.name,'几猫九式突击步枪');
 assert.equal(gun.magSize,30);assert.equal(gun.rpm,720);
 assert.ok(gun.info.tris>50000&&gun.info.meshes===13);
 const update=n=>{for(let j=0;j<n;j++)advanceWalk(1/60)};
 movementInput.ads=true;keys.KeyW=keys.ShiftLeft=true;update(32);
 closeTo(gun.ads,1);closeTo(walker.speed,2.4);
 assert.equal(walker.sprinting,false);
 delete keys.KeyW;delete keys.ShiftLeft;
 // Half-open interval. V1 fires immediately, including the endpoint at 1.0 s.
 movementInput.fire=true;update(59);
 assert.equal(gun.ammo,18);assert.ok(game.fx.stats().tracers>0);
 movementInput.fire=movementInput.ads=false;
 assert.equal(gun.reloadNow(),true);update(60);
 assert.equal(gun.state,'reloading');assert.equal(gun.ammo,18);
 update(75);assert.equal(gun.ammo,30);assert.equal(gun.reserve,138);
 movementInput.fire=true;update(180);
 assert.equal(gun.ammo,0);assert.equal(gun.state,'reloading');
 movementInput.fire=false;update(168);assert.equal(gun.ammo,30);assert.equal(gun.reserve,108);
 movementInput.fire=true;update(1);pauseInput();
 assert.ok(!movementInput.ads&&!movementInput.fire);
 const ammo=gun.ammo;update(15);assert.equal(gun.ammo,ammo);
 await practice.equip(false);assert.equal(haveActors,actors);assert.equal(game.weapon,null);
 for(const name of ['rifle_shot','reload_magout','reload_magin','reload_bolt','land','jump','shell_bounce','step_concrete','rifle_dry']){
  const wave=jimao.sample(name).ch[0];
  assert.ok(wave.length>1000&&wave.every(Number.isFinite)&&wave.some(x=>x>.001))
 }
 renderer=save;
 console.log('通过 · 几猫原枪模与双手、特效、开镜速度、连发、换弹、停火、命中遮挡、人物隔离与音效采样');
})();
