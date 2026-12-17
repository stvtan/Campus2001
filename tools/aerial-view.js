async function capture(cam) {
 const view=new T.PerspectiveCamera(cam.fov,1899/1080,.8,900);
 const [a,b,c,d,e,f,g,h,i]=cam.rotation;
 view.setRotationFromMatrix(new T.Matrix4().set(a,b,c,0,d,e,f,0,g,h,i,0,0,0,0,1));
 view.position.fromArray(cam.position);
 view.setViewOffset(1899,1080,460,148,960,788);
 sky.position.copy(view.position);
 scene.fog.density=.00136;
 showActors(false);
 renderer.setDrawingBufferSize(960,788,2);
 renderer.render(scene,view);
 const jpeg=world.toDataURL('image/jpeg',.96);
 const link=document.createElement('a');
 link.href=jpeg;link.download='model-v32.jpg';link.click()
}
