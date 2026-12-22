// The map uses one instanced mesh per primitive. All coordinates are in town units.
window.streetWorld=function(host,pins,choose){
 const T=window.THREE,V=T.Vector3,scene=new T.Scene(),cam=new T.OrthographicCamera(-25,25,15,-15,.1,300);
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
 const canvas=renderer.domElement;host.append(canvas);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
 renderer.setClearColor('#91c777');
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const sun=new T.DirectionalLight(0xfff0d3,2.03);
 sun.position.set(-24,47,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:140});sun.shadow.normalBias=.028;sun.shadow.bias=-.0003;
 scene.add(sun,new T.HemisphereLight(0xfffcf0,0xe4d5f5,1.86));
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,12,9),leaf=new T.DodecahedronGeometry(1,1),round=new T.CylinderGeometry(1,1,1,20),cone=new T.ConeGeometry(1,1,10),pyramid=new T.ConeGeometry(1,1,4);
 const batch=new Map(),matrix=new T.Matrix4(),rotation=new T.Quaternion(),material=new T.MeshStandardMaterial({roughness:.92}),moving=[],mats=new Map();
 const pi=Math.PI,cream='#fff1cd',milk='#fffaf0',stone='#e7c498',tan='#d08a50',wood='#925137',ink='#30425c',green='#409765',jade='#107d81',blue='#6ac9e3',peach='#fc6e50',gold='#ffbb32',violet='#9562bf';
 let seed=1809;
 const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)];
 let ox=0,oz=0;
 function add(g,x,y,z,w,h,d,col,ry=0,rx=0,rz=0){
  if(!batch.has(g))batch.set(g,[]);
  rotation.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  matrix.compose(new V(x+ox,y,z+oz),rotation,new V(w,h,d));
  batch.get(g).push([matrix.clone(),new T.Color(col)])
 }
 const box=(...v)=>add(cube,...v),ball=(...v)=>add(orb,...v),bush=(...v)=>add(leaf,...v);
 const cyl=(x,y,z,r,h,c,rx=0)=>add(round,x,y,z,r,h,r,c,0,rx);
 function mobile(g,x,y,z,w,h,d,col,parent=scene){
  if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial({color:col}));
  const mesh=new T.Mesh(g,mats.get(col));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=g!==orb;parent.add(mesh);return mesh
 }
 function tree(x,z,h=3,cherry=false){
  const col=cherry?pick(['#ff9fb1','#f997a8','#ffd0d4']):pick(['#589c38','#84b838','#409554','#79b540','#70ae3d']);
  const r=h*.32;
  cyl(x,h*.24,z,.14,h*.49,wood);
  if(!cherry&&rnd()<.27){
   for(let i=0;i<3;i++)add(cone,x,h*(.48+.19*i),z,r*(1-i*.18),h*.54,r*(1-i*.18),i===2?'#65ac54':'#328960')
  }else{
   bush(x,h*.72,z,r,r*1.28,r,col);
   bush(x-r*.54,h*.69,z+r*.25,r*.65,r*.77,r*.69,col);
   bush(x+r*.56,h*.67,z-r*.25,r*.64,r*.69,r*.64,col);
   if(!cherry&&rnd()<.35)for(let i=0;i<6;i++)ball(x+Math.sin(i)*r*.88,h*.74+r*rnd()*.5,z+Math.cos(i)*r*.88,.135,.15,.135,i%2?peach:gold);
  }
 }
 function garden(x,z,n,c){
  box(x,.17,z,n*.44+.22,.28,.68,wood);box(x,.32,z,n*.44+.32,.13,.79,tan);
  for(let i=0;i<n;i++){
   const a=x+(i-(n-1)/2)*.44;
   bush(a,.5,z,.32,.26,.35,pick(['#4b9942','#56a945']));
   ball(a,.72,z+.07,.12,.12,.12,c);ball(a+.13,.64,z+.26,.1,.11,.1,milk)
  }
 }
 function lamp(x,z){
  cyl(x,.3,z,.17,.6,ink);cyl(x,1.14,z,.063,1.75,ink);cyl(x,1.89,z,.22,.11,ink);
  ball(x,2.16,z,.245,.29,.245,'#fff79e');add(pyramid,x,2.48,z,.39,.29,.39,ink,pi/4);
  cyl(x,2.65,z,.052,.14,gold)
 }
 function fence(x,z,len,side=false){
  const bar=(u,y,w,h,d,c)=>side?box(x,y,z+u,d,h,w,c):box(x+u,y,z,w,h,d,c);
  for(let k=0;k<=len;k++){const u=k-len/2;bar(u,.55,.14,1,.14,green);bar(u,1.08,.2,.1,.2,gold)}
  for(let y of [.38,.88])bar(0,y,len,.09,.09,green)
 }
 function person(x,z,c,dir=0,base=.08,walk=false){
  const hair=pick(['#593927','#342935','#664538','#d18a40']),skin=pick(['#ffd19d','#bd7e54','#eeb68a','#955335']);
  const ca=Math.cos(dir),sa=Math.sin(dir);
  const group=walk?new T.Group():null;
  if(group){scene.add(group);group.position.set(x+ox,base,z+oz);group.rotation.y=dir}
  function part(g,a,y,b,w,h,d,color){
   if(group)return mobile(g,a,y,b,w,h,d,color,group);
   add(g,x+a*ca+b*sa,y+base,z+b*ca-a*sa,w,h,d,color,dir)
  }
  const leg=[];
  for(let s of [-1,1]){
   leg.push(part(cube,s*.115,.22,0,.17,.37,.2,ink));part(orb,s*.286,.64,0,.105,.23,.11,skin)
  }
  part(orb,0,.64,0,.32,.38,.25,c);part(orb,0,1.18,0,.392,.42,.39,skin);
  part(orb,0,1.36,-.06,.427,.314,.428,hair);
  part(orb,-.26,1.27,.19,.17,.17,.17,hair);
  if(rnd()<.3)part(orb,0,1.67,-.04,.222,.19,.22,hair);
  for(let s of [-1,1])part(orb,s*.139,1.12,.369,.041,.061,.032,'#302328');
  if(group){
   const phase=rnd()*6;
   moving.push(t=>{
    const q=phase+t*.48;group.position.z=z+Math.sin(q)*3.55;group.rotation.y=Math.cos(q)>0?0:pi;
    group.position.y=base+Math.abs(Math.sin(t*6+phase))*.048;
    leg.forEach((l,i)=>l.rotation.x=Math.sin(t*6+phase+i*pi)*.53)
   })
  }
 }
 const slice=new T.CylinderGeometry(.04,1.23,.62,3,1,false,0,2*pi/10);
 function parasol(x,z,c){
  cyl(x,1.12,z,.063,2.23,wood);cyl(x,.72,z,.83,.16,cream);
  for(let k=0;k<10;k++)add(slice,x,2.48,z,1,1,1,k%2?milk:c,2*pi*k/10);
  ball(x,2.87,z,.1,.13,.1,gold);
  for(let s of [-1,1]){cyl(x+s*1.14,.33,z,.12,.61,wood);cyl(x+s*1.14,.61,z,.32,.14,c)}
 }
 function fountain(x,z){
  cyl(x,.16,z,2,.3,stone);cyl(x,.35,z,1.85,.2,milk);cyl(x,.48,z,1.57,.12,blue);
  cyl(x,1,z,.32,1.12,cream);cyl(x,1.49,z,1.02,.3,milk);cyl(x,1.67,z,.9,.1,blue);
  for(let k=0;k<7;k++){
   const q=k*pi*2/7;
   cyl(x+.84*Math.cos(q),1,z+.84*Math.sin(q),.08,.94,blue)
  }
  cyl(x,2,z,.1,.77,blue);ball(x,2.44,z,.21,.26,.21,blue)
 }
 const space=11.5;
 box(0,-.42,0,132,.75,132,'#91c45e');
 // Pedestrian lanes and the two intersecting canals.
 for(let i=-4;i<4;i++){
  const x=(i+.5)*space;
  for(let flip of [false,true]){
   const strip=(u,y,v,w,h,d,col)=>flip?box(v,y,u,d,h,w,col):box(u,y,v,w,h,d,col);
   const wet=flip?i===-1:i===0;
   strip(x,0,0,3.64,.07,105,'#e7cea4');
   if(wet)continue;
   if(Math.abs(x)>30)continue;
   for(let n=-27;n<28;n++)for(let a of [-1,0,1])strip(x+a*1.18,.044,n*1.15,1.139,.04,1.11,pick(['#f4deb2','#edcf9e','#f8e3bc','#f3d5a9']))
  }
 }
 for(const flip of [false,true]){
  const strip=(u,y,v,w,h,d,col)=>flip?box(v,y,u,d,h,w,col):box(u,y,v,w,h,d,col);
  const x=flip?-5.75:5.75;
  strip(x,.08,0,3,.075,100,'#34bdca');strip(x,.122,0,2.5,.045,100,'#4fd6d4');
  for(let n=-36;n<=36;n++){
   if(Math.abs(n+x)<1.75)continue;
   for(const a of [-1,1])strip(x+a*1.53,.16,n,.34,.28,.96,cream);
   strip(x+rnd()*1.92-.96,.152,n,.38,.017,.072,'#acf2e8');
  }
  for(const n of [-17.25,-5.75,5.75,17.25]){
   if(n===-x)continue;
   for(let i=-8;i<=8;i++){
    const y=.23+.41*Math.cos(i*pi/16);
    strip(x+i*.26,y,n,.244,.16,2.1,i%2?tan:'#eaaa69');
    for(let a of [-1,1]){
     strip(x+i*.26,y+.64,n+a,.28,.102,.128,peach);
     if(i%4===0)strip(x+i*.26,y+.36,n+a,.139,.85,.14,wood)
    }
   }
  }
  for(let k=0;k<12;k++){
   let u=x+1.7*rnd()-.85,v=rnd()*45-22;
   const glint=mobile(cube,flip?v:u,.16,flip?u:v,.35,.015,.068,'#d3fff2');
   moving.push(t=>{glint.scale.x=.3+.25*Math.sin(t*2+v);glint.position.z=(flip?u:v)+.23*Math.sin(t+v)})
  }
 }
 const palette=[jade,'#e15342','#6863b8','#3286bc','#db7e22','#c65c83','#1e9e92','#5175c1','#e65f45'];
 // A station's front and right walls are open so its activity is visible.
 function pavilion(k,theme){
  const c=palette[k%palette.length],trim=k%2?'#ffcb64':cream;
  box(0,.15,0,6.37,.26,5.83,stone);box(0,.31,0,6.29,.16,5.73,milk);
  for(let i=-5;i<=5;i++)box(i*.55,.409,0,.54,.06,5.41,i%2?'#e6b77c':'#f1c88c');
  for(const a of [-1,1]){
   box(a*2.9,1.88,-2.59,.25,3.12,.26,wood);
   box(-2.9,1.88,a*2.59,.24,3.12,.24,wood);
   box(a*2.96,.67,2.72,.32,.68,.33,cream);
   box(a*2.96,1.89,2.72,.17,2.51,.17,wood);
  }
  box(0,1.86,-2.65,5.92,2.88,.23,trim);
  box(-2.86,1.95,0,.24,3.02,5.24,cream);
  box(-2.65,1.97,-.5,.2,1.98,3.05,wood);
  box(-2.51,1.98,-.5,.12,1.68,2.81,blue);
  for(let n=-1;n<=1;n++)box(-2.43,2,n*.79-.5,.08,1.76,.07,milk);
  box(-2.41,1.99,-.5,.08,.08,2.8,milk);
  for(const s of [-1,1])box(2.94,.66,s*1.78,.19,.42,1.7,c);
  const shop=/retail|café|garden|staff|delivery|event|mentor/i.test(theme);
  const talk=/workshop|training|assess|review|hall|planning/i.test(theme);
  // Tiled eaves and striped awnings.
  for(let i=-5;i<=5;i++){
   box(i*.605,3.56,-2.52,.594,.2,1.72,c,0,-.21);
   box(i*.605,3.67,-2.54,.084,.16,1.73,c,0,-.21);
   if(shop){
    box(i*.602,3.18,2.24,.603,.14,1.4,i%2?c:milk,0,.29);
    box(i*.602,2.94,2.92,.6,.29,.13,i%2?c:milk);
    ball(i*.602,2.8,2.92,.303,.17,.08,i%2?c:milk)
   }
  }
  box(-2.85,3.35,.32,.76,.22,5.43,c);
  if(!shop){
   box(0,3.16,2.71,6.17,.18,.22,c);
   for(let i=-2;i<=2;i++){cyl(i*1.07,2.92,2.7,.025,.39,wood);ball(i*1.07,2.71,2.7,.115,.135,.115,'#ffeb8f')}
  }
  box(.1,2.05,-2.47,4.16,2.17,.17,wood);
  box(.1,2.06,-2.345,3.92,1.97,.12,talk?'#2b6962':ink);
  for(let a=0;a<4;a++){
   box(-.92,2.56-a*.31,-2.26,1.32-(a%3)*.22,.084,.05,[cream,blue,peach,gold][a]);
   const h=.32+a*.26;
   box(.46+a*.34,1.38+h/2,-2.25,.209,h,.06,a%2?gold:'#5ddbc2')
  }
  if(shop){
   box(0,.91,1.46,4.83,1.07,1,c);box(0,1.48,1.46,5.05,.17,1.18,cream);
   for(let i=0;i<4;i++){
    const a=-1.72+i*.73;box(a,1.72,1.53,.6,.36,.56,wood);
    for(let m=0;m<3;m++)ball(a+.17*(m-1),1.99,1.54,.157,.15,.16,[peach,gold,green,violet][i])
   }
   person(.5,.12,c,0,.46);person(1.4,3.12,peach,pi)
  }else{
   for(let i of [-1,1]){
    box(i*1.35,.87,.92,1.88,.88,.85,tan);box(i*1.35,1.34,.92,2.09,.16,1,cream);
    box(i*1.35,1.67,.86,.88,.59,.08,ink,0,.16);
    box(i*1.35,1.67,.916,.75,.44,.06,blue,0,.16);
    person(i*1.35,1.96,i===1?peach:c,pi,.43);
   }
   person(.12,-.89,c,.25,.43);
   if(talk){box(.5,1.05,-.33,.93,1.17,.55,wood);box(.5,1.66,-.33,1.08,.16,.76,c)}
  }
  box(0,.15,3.01,2.04,.23,.51,cream);
  garden(-1.98,3.15,4,peach);garden(2.44,3.15,3,gold);
  tree(-3.29,-2.9,3.2,k%2===0);lamp(3.34,-2.4);
  for(let a of [-1,1])bush(3.51,.49,a*2,.45,.64,.54,'#62ab40')
 }
 const portrait=host.clientHeight>host.clientWidth*1.35;
 const trail=[[-2,-2],[-2,-1],[-1,-1],[0,-1],[0,0],[0,1],[1,1],[2,1],[2,2]];
 const lots=portrait?trail.slice(Math.floor((9-pins.length)/2)):pins.length===1?[[0,0]]:pins.length<=4?[[-1,0],[0,-1],[0,1],[1,0]]:
    [[-1,-1],[-1,0],[0,-1],[-1,1],[0,0],[1,-1],[0,1],[1,0],[1,1]];
 const centers=lots.slice(0,pins.length).map(([i,j])=>new V(i*space,0,j*space));
 for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
  ox=i*space;oz=j*space;
  const k=centers.findIndex(p=>p.x===ox&&p.z===oz);
  if(k>=0){pavilion(k,pins[k].title);continue}
  const inner=Math.abs(i)+Math.abs(j)<4;
  for(const x of [-2.8,2.7]){
   tree(x,-2.7,2.7+rnd()*1.6,rnd()<.27);
   tree(x,2.65,1.8+rnd()*1.2,rnd()<.25);
  }
  if(!inner){tree(0,0,4);continue}
  fence(-3.5,0,5,true);garden(0,3.05,7,pick([peach,gold,violet]));
  if((i+j)%2===0)fountain(0,0);
  else {parasol(-.7,-.7,pick(palette));person(1.2,.2,jade,-1.75);lamp(2.65,1)}
 }
 ox=oz=0;
 for(const x of [-17.25,-5.75,17.25])for(const z of [-11.5,0,11.5])person(x+.48*rnd(),z,pick(palette),0,.08,true);
 for(const [g,list] of batch){
  const mesh=new T.InstancedMesh(g,material,list.length);
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});
  mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 }
 batch.clear();
 const dir=new V(1,1.04,1).normalize(),right=new V(1,0,-1).normalize(),up=dir.clone().cross(right);
 const center=new V(),target=new V(),screen=new V(),flat=new V();
 let w,h,focus=-1,span=0,goal,frame,drag,last=0,scale=1,dx=0,dy=0,dirty=true;
 const panel=host.parentElement.querySelector('.st-panel');
 function aim(){
  if(focus<0){
   const wide=pins.length>5;
   const fit=Math.max(wide?44:29,(wide?27:17)*w/Math.max(200,h-166));
   const steps=pins.length-1;
   const tallFit=Math.max(steps<2?16:steps<4?23:27,(steps*4.82+10)*w/Math.max(220,h-180));
   goal=(portrait?tallFit:fit)*scale;
   target.set(0,1.7,0);
   if(portrait)target.addScaledVector(up,(centers[0].dot(up)+centers[centers.length-1].dot(up))/2);
   target.addScaledVector(right,dx).addScaledVector(up,dy);
   host.parentElement.classList.toggle('compact',w/goal<12);
  }else{
   const side=matchMedia('(min-width: 761px)').matches;
   const pw=side?panel.offsetWidth+32:0,ph=side?0:panel.offsetHeight+70;
   goal=Math.max(12*w/(w-pw),10*w/Math.max(170,h-ph));
   target.copy(centers[focus]).setY(1.4).addScaledVector(right,goal*.5*pw/w).addScaledVector(up,-goal*.5*(side?0:panel.offsetHeight-54)/w)
  }
  dirty=true
 }
 function resize(){
  w=host.clientWidth||1;h=host.clientHeight||1;
  renderer.setSize(w,h,false);aim()
 }
 function project(p,y){
  screen.copy(p).setY(y).project(cam);
  return flat.set((screen.x+1)*w/2,(1-screen.y)*h/2,0)
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  if(!dirty&&(reduce||now-last<33))return;
  const f=reduce||!span||drag?1:1-Math.exp(-(now-last)/105);last=now;
  if(dirty){
   center.lerp(target,f);span+=(goal-span)*f;
   if(center.distanceTo(target)+Math.abs(goal-span)<.006){dirty=false;center.copy(target);span=goal}
   cam.left=-span/2;cam.right=span/2;cam.top=span*h/(2*w);cam.bottom=-cam.top;
   cam.position.copy(center).addScaledVector(dir,110);cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   if(focus<0)pins.forEach((b,i)=>{
    const {x,y}=project(centers[i],4.5);
    const margin=portrait&&scale===1&&!dx?b.offsetWidth/2+6:0;
    const px=portrait&&scale===1&&!dx?Math.max(margin,Math.min(w-margin,x)):x;
    b.style.transform='translate('+Math.round(px)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'
   })
  }
  if(!reduce)moving.forEach(move=>move(now*.001));
  renderer.render(scene,cam)
 }
 canvas.onpointerdown=e=>{
  if(focus>=0||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,dx,dy}
 };
 canvas.onpointermove=e=>{
  if(!drag)return;
  dx=T.MathUtils.clamp(drag.dx-(e.clientX-drag.x)*span/w,-16,16);
  dy=T.MathUtils.clamp(drag.dy+(e.clientY-drag.y)*span/w,-11,11);aim()
 };
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{
  if(!drag)return;
  const click=Math.hypot(drag.x-e.clientX,drag.y-e.clientY)<7;drag=null;
  if(click){
   const k=centers.findIndex(p=>{
    const {x,y}=project(p,1.6);
    return Math.hypot(x-e.clientX,(y-e.clientY)*1.24)<4.1*w/span
   });
   if(k!==-1)choose(k)
  }
 };
 // Project the active exercise onto the classroom board.
 const display=document.createElement('canvas');display.width=768;display.height=380;
 const ctx=display.getContext('2d'),texture=new T.CanvasTexture(display);
 texture.colorSpace=T.SRGBColorSpace;
 const screenMat=new T.MeshBasicMaterial({map:texture});
 const board=new T.Mesh(new T.PlaneGeometry(3.99,2.02),screenMat);
 board.visible=false;scene.add(board);
 function teach(i,t,step,complete){
  board.visible=i>=0&&!/retail|café|garden|staff|delivery|event|mentor/i.test(t.name);
  if(!board.visible)return;
  board.position.copy(centers[i]).add(new V(.1,2.06,-2.19));
  ctx.fillStyle='#1d4744';ctx.fillRect(0,0,768,380);
  ctx.fillStyle='#ffc468';ctx.font='bold 44px sans-serif';
  ctx.fillText(complete?'★  Great work!':t.name,40,68,680);
  ctx.fillStyle='#fcf8e9';ctx.font='bold 34px sans-serif';
  const live=t.kind==='live';
  if(t.kind==='order'){
   t.steps.forEach((v,k)=>{
    ctx.fillStyle=k<step?'#a6f2cd':'#d1dfdc';
    ctx.fillText(k<step?'✓  '+v:(k+1)+'   · · ·',40,130+k*53,680)
   })
  }else{
   const speaker=live&&!complete?t.rounds[step][0]:'Practice session';
   ctx.fillText(speaker,40,150,690);
   const n=live?t.rounds.length:1;
   for(let k=0;k<n;k++){
    ctx.fillStyle=k<step?'#80e2b1':'#517874';ctx.fillRect(42+k*680/n,222,657/n,45)
   }
   ctx.fillStyle='#e6f6ec';ctx.fillText(complete?'Complete':live?'Live Q&A':'Your turn',40,332)
  }
  texture.needsUpdate=true;dirty=true
 }
 const observer=new ResizeObserver(resize);
 resize();tick(performance.now());observer.observe(host);observer.observe(panel);
 return {
  teach,focus(i){focus=i;if(i<0)board.visible=false;aim()},
  zoom(by){if(by===1){dx=dy=0;scale=1}else scale=T.MathUtils.clamp(scale*by,.48,1.16);aim()},
  dispose(){
   cancelAnimationFrame(frame);observer.disconnect();
   const geometries=new Set();
   scene.traverse(m=>{if(m.isInstancedMesh)m.dispose?.();if(m.geometry)geometries.add(m.geometry)});
   geometries.forEach(g=>g.dispose());material.dispose();mats.forEach(m=>m.dispose());
   screenMat.dispose();texture.dispose();sun.shadow.dispose?.();renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }
 }
};
