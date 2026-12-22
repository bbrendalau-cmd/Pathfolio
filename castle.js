// A school stays on the main staircase. Its optional companion gets the free
// edge at the same turn, so no bridge leads directly from it to the next school.
function journeyLayout(st){
 const cells=[],parents=[];
 let main=-1;
 st.forEach((s,i)=>{
  const side=s.type==='side',parent=side?s.parent:main;
  parents.push(parent);
  const [x,z]=cells[parent]||[0,0];
  const along=(x+z===0)!==side;
  cells.push(parent<0?[0,0]:along?[x+1,z]:[x,z-1]);
  if(!side)main=i;
 });
 function route(from,to){
  const path=[],tail=[];
  while(from!==to){
   if(from>to){from=parents[from];path.push(from)}
   else{tail.push(to);to=parents[to]}
  }
  return path.concat(tail.reverse())
 }
 return {cells,parents,route}
}
// A small orthographic world. All dimensions are in map units. The surface is y=0.
window.makeWorld=function(host,st,activate,walkTo,brenda,pinHouses,selectHouse){
 const T=window.THREE, V=T.Vector3,scene=new T.Scene(),cam=new T.OrthographicCamera(-12,12,9,-9,.1,3000);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const canvas=renderer.domElement;host.replaceChildren(canvas);renderer.setPixelRatio(Math.min(1.8,devicePixelRatio));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const {cells,parents,route}=journeyLayout(st);
 const lots=st.map(s=>s.type==='work'||s.type==='side'?[]:[[-3.8,4.45],[5.65,-3.3],[4.75,4.15]].slice(0,s.jobs.length));
 const radius=lots.map(row=>row.length?7.8:6);
 const centers=cells.map(([x,z])=>new V(x*17,0,z*17));
 const dir=new V(1,1.06,1).normalize(),right=new V(1,0,-1).normalize(),up=dir.clone().cross(right);
 const across=centers.map(v=>v.dot(right)),depth=centers.map(v=>v.dot(up));
 const width=Math.max(...across)-Math.min(...across),rise=Math.max(...depth)-Math.min(...depth);
 const mid=right.clone().multiplyScalar(width/2).addScaledVector(new V(1,0,1),(Math.max(...depth)+Math.min(...depth))/(4*up.x));
 const sun=new T.DirectionalLight(0xfff2da,2.05);
 sun.position.copy(mid).add(new V(-23,41,21));sun.target.position.copy(mid);sun.castShadow=true;
 const extent=12+centers.length*6;
 Object.assign(sun.shadow.camera,{left:-extent,right:extent,bottom:-extent,top:extent,near:.1,far:130+extent});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00026;sun.shadow.normalBias=.035;
 scene.add(new T.HemisphereLight(0xfff9f4,0xd0c0b0,1.91),sun,sun.target);
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,12),round=new T.CylinderGeometry(1,1,1,24),cone=new T.CylinderGeometry(.035,1,1,16),pyramid=new T.CylinderGeometry(.01,1,1,4),leaf=new T.DodecahedronGeometry(1,1);
 const stone='#ffe5bd',base='#cfaa85',white='#fff5dc',blue='#344960',glass='#40647a',gold='#ffaa37',red='#ed5c4f',wood='#93563b';
 const matrix=new T.Matrix4(),quat=new T.Quaternion(),batch=new Map(),mat=new T.MeshStandardMaterial({roughness:.89}),motion=[],textureList=[];
 let seed=9991;function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
 let origin=new V();
 function add(geo,x,y,z,w,h,d,color,ry=0,rz=0,rx=0){
  const list=batch.get(geo)||[];batch.set(geo,list);
  quat.setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
  matrix.compose(new V(x+origin.x,y,z+origin.z),quat,new V(w,h,d));
  list.push([matrix.clone(),new T.Color(color)]);
 }
 const box=(...args)=>add(cube,...args),oval=(...args)=>add(ball,...args),cyl=(...args)=>add(round,...args);
 function tree(x,z,h,color,pine){
  oval(x,.043,z,h*.37,.017,h*.33,'#779758');
  cyl(x,h*.3,z,h*.054,h*.58,h*.054,wood);
  if(pine){for(let i=0;i<3;i++)add(cone,x,h*(.47+i*.21),z,h*(.32-i*.055),h*.52,h*(.32-i*.055),color)}
  else{for(let j=0;j<3;j++){let k=j?j===1?1:-1:0,r=h*(j?.24:.31);oval(x+k*h*.145,(j?.63:.84)*h,z+k*.12,r,r*1.04,r,color)}}
 }
 function flag(x,y,z){
  cyl(x,y+.51,z,.033,1.16,.033,wood);oval(x,y+1.1,z,.08,.08,.08,gold);
  for(let i=0;i<9;i++)box(x+.05+i*.09,y+.83,z+.08*Math.sin(i*.8),.108,.43-i*.02,.065,red);
 }
 function arch(x,y,z,r,height,color,side=false){
  const a=side?Math.PI/2:0;
  box(x,y+height*.5,z,2*r,height,.06,color,a);
  cyl(x,y+height,z,r,.059,r,color,a,0,Math.PI/2)
 }
 function tower(x,z,h,r,tint,flagged=false){
  cyl(x,h/2,z,r,h,r,stone);
  for(const [y,k] of [[.18,1.12],[.42,1.05],[h-.34,1.06],[h-.16,1.14]])cyl(x,y,z,k*r,.19,k*r,y<.3?base:white);
  for(let k=0;k<8;k++){let a=k*Math.PI/4;
   box(x+Math.sin(a)*r*.997,h-.95,z+Math.cos(a)*r*.997,.28,.7,.055,blue,a);
   box(x+Math.sin(a)*r,h-1.3,z+Math.cos(a)*r,.38,.08,.16,base,a);
  }
  add(cone,x,h+r*.97,z,r*1.32,2.05*r,r*1.32,tint);
  for(let j=0;j<3;j++){let R=r*(1.34-.32*j);cyl(x,h+j*.49*r,z,R,.079,R,j===0?blue:tint)}
  oval(x,h+2*r,z,.12,.15,.12,gold);
  if(flagged)flag(x,h+2*r,z);
 }
 function castle(i,s,tint){
  const uni=s.type==='uni',tiny=s.type==='primary',work=s.type==='work',h=work?5:tiny?2.55:uni?4.6:3.7,z=-1.36;
  box(0,.15,z,7.65,.3,4.9,base);box(0,.32,z,7.48,.16,4.76,white);
  box(0,h/2+.3,z,5.82,h,3.4,stone);
  for(let k=0;k<3;k++)box(0,h+.35+k*.37,z,6.4-k*.65,.41,4.1-k*.63,k===0?blue:tint);
  for(let k=0;k<3;k++)box(0,.58+k*.2,z,6.12-k*.14,.16,3.65-k*.09,k===1?base:white);
  if(work){
   for(let j=0;j<5;j++)for(const side of [true,false])box(side?2.94:0,1.4+j*.82,side?z:.37,side?3.26:5.7,.56,.07,glass,side?Math.PI/2:0);
   for(let j=-4;j<=4;j++)box(j*.58,3,.41,.12,4.85,.11,white)
  }else{
   for(let k=-2;k<=2;k++)for(let j=0;j<(tiny?1:2);j++){let x=k*1.09,y=1.19+j*1.24;
    arch(x,y,.37,.26,.56,glass);box(x,y+.32,.42,.045,.65,.04,gold);box(x,y,.45,.69,.1,.26,white);
    arch(2.93,y,z+k*.6,.175,.57,glass,true);
   }
  }
  for(const sign of [-1,1]){
   tower(sign*2.98,z-1.44,h+1.04,.74,tint,true);
   tower(sign*3.12,z+1.87,h-.15,.83,tint);
   box(sign*1.87,1.21,1.03,2.1,1.85,.6,stone);
   for(let j=0;j<4;j++)box(sign*(1.2+j*.47),2.25,1.04,.27,.29,.6,white);
  }
  box(0,1.68,1,2.24,2.78,1.25,stone);
  box(0,3.05,1,2.54,.21,1.6,white);
  for(let k=-2;k<=2;k++)box(k*.51,3.29,1.65,.28,.31,.26,stone);
  arch(0,.4,1.64,.84,1.01,base);arch(0,.4,1.68,.66,.98,wood);
  for(let k=-3;k<=3;k++)box(k*.178,1.09,1.71,.035,1.21,.04,'#774b36');
  for(const i of [-1,1])oval(i*.13,1.07,1.77,.069,.069,.069,gold);
  for(let k=0;k<3;k++)box(0,.08+k*.12,2.44-k*.28,2.38-k*.12,.16,.4,white);
  if(work){
   for(let k=0;k<3;k++){
    const w=3.2-k*.65,y=h+1.7+k*.59;
    box(.22,y,z,w,.55,w*.79,glass);
    box(.22,y+.28,z,w+.12,.09,w*.79+.12,white);
   }
   cyl(.22,h+3.7,z,.055,1.64,.055,blue);oval(.22,h+4.5,z,.11,.11,.11,red);
   return;
  }
  if(uni){
   cyl(0,h+1.75,z,1.55,1,1.55,white);
   for(let j=0;j<14;j++){
    const a=j/14*Math.PI*2;
    box(Math.sin(a)*1.55,h+1.76,z+Math.cos(a)*1.55,.28,.69,.04,glass,a)
   }
   oval(0,h+2.16,z,1.66,1.53,1.66,tint);
   cyl(0,h+2.23,z,1.75,.12,1.75,gold);oval(0,h+3.72,z,.18,.24,.18,gold);
   flag(0,h+3.8,z)
  }
  const peak=h+2.13;
  if(!uni){
  box(0,peak-.7,z,2,1.8,2,stone);
  box(0,peak+.2,z,2.23,.18,2.23,white);
  if(s.type==='secondary'){
   add(cone,0,peak+1.52,z,1.55,2.78,1.55,tint);flag(0,peak+2.92,z)
  }else if(s.type==='poly'||s.type==='jc'){
   box(0,peak+.28,z,2.37,.22,2.37,tint);
   for(let k=-2;k<=2;k++)for(let a of [-1,1]){
    box(k*.46,peak+.61,z+a*1,.27,.46,.32,stone);
    if(Math.abs(k)<2)box(a*1,peak+.61,z+k*.46,.32,.46,.27,stone);
   }
   flag(0,peak+.59,z)
  }else{
  add(pyramid,0,peak+1.07,z,1.86,1.68,1.86,tint,Math.PI/4);
  flag(0,peak+1.91,z);}
  for(let a of [0,Math.PI/2]){
   let x=Math.sin(a),f=Math.cos(a);
   cyl(x*1.02,peak-.57,z+f*1.02,.57,.08,.57,gold,a,0,Math.PI/2);
   cyl(x*1.075,peak-.57,z+f*1.075,.45,.047,.45,white,a,0,Math.PI/2);
   box(x*1.105,peak-.45,z+f*1.105,.048,.31,.056,blue,a);
   box(x*1.11+f*.098,peak-.63,z+f*1.11-x*.098,.28,.05,.04,blue,a,-.55);
  }
  }
  if(uni)for(let j=-1;j<=1;j++)if(j)for(let k=0;k<2;k++)cyl(j*(1.55+k*.56),2.9,.85,.16,3,.16,white);
 }
 function sign(label){
  const c=document.createElement('canvas');c.width=1024;c.height=176;const g=c.getContext('2d');
  g.fillStyle='#70452f';g.fillRect(0,0,1024,176);g.strokeStyle='#dfac66';g.lineWidth=7;g.strokeRect(11,11,1002,154);
  g.fillStyle='#fff0be';g.font='bold 86px Arial';g.textAlign='center';g.fillText(label.toUpperCase(),512,119,941);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textureList.push(t);
  const plaque=new T.Mesh(new T.PlaneGeometry(4.9,.85),new T.MeshBasicMaterial({map:t}));
  plaque.position.set(origin.x-1.33,.91,origin.z+5.53);scene.add(plaque);
  box(-1.33,.91,5.42,4.98,.92,.19,wood);
  for(let x of [-3.32,.68])box(x,.72,5.4,.16,1.44,.16,wood);
 }
 function bridge(along,start,end){
  const b=(x,y,z,w,h,d,c)=>along?box(x,y,z,w,h,d,c):box(z,y,-x,d,h,w,c);
  const count=Math.ceil((17-start-end+.16)/.258);
  for(let j=0;j<=count;j++){
   const x=start-.08+j*(17-start-end+.16)/count,y=.24*Math.sin(j*Math.PI/count);
   b(x,y-.21,0,.25,.46,2.48,j%2?'#efd1a5':'#f8dfb8');
   for(let side of [-1,1]){
    b(x,y+.43,side*1.14,.28,.095,.12,white);
    if(j%3===1)b(x,y+.21,side*1.14,.13,.52,.15,base);
   }
  }
 }
 function lamp(x,z){
  cyl(x,.78,z,.046,1.55,.046,blue);cyl(x,.15,z,.13,.3,.13,blue);
  cyl(x,1.6,z,.17,.4,.17,'#ffe093');add(cone,x,1.92,z,.27,.29,.27,blue);
 }
 // Small buildings occupy the two wings of the school courtyard.
 function house(x,z,n,job){
  const tutor=/tutor|teach|educat/i.test(job.role);
  const roof=tutor?'#bc6637':n===2?'#896797':'#207778';
  const wall=tutor?'#ffd99e':'#ffefda';
  const y=2.42;
  box(x,.13,z,3.65,.26,3.09,base);box(x,.27,z,3.59,.12,3.02,white);
  box(x,1.32,z,3.27,2.12,2.74,wall);
  for(const side of [-1,1]){
   box(x+side*1.57,1.32,z+1.39,.17,2.12,.13,white);
   box(x+1.65,1.32,z+side*1.22,.13,2.12,.17,white);
   const wx=x+side*1.08;
   box(wx,1.37,z+1.41,.66,.95,.07,glass);
   box(wx,1.37,z+1.47,.055,.97,.05,white);
   box(wx,1.47,z+1.47,.67,.055,.06,white);
   box(wx,.87,z+1.47,.85,.12,.21,roof);
   box(x+1.66,1.37,z+side*.58,.07,.96,.8,glass);
   box(x+1.71,1.37,z+side*.58,.03,.98,.06,white);
   box(x+1.71,1.47,z+side*.58,.03,.06,.84,white);
   box(x+1.72,.86,z+side*.58,.22,.12,.9,roof);
  }
  box(x,1.01,z+1.41,.84,1.45,.13,wood);
  box(x,1.22,z+1.5,.49,.54,.05,'#ffe699');
  oval(x+.27,.85,z+1.53,.066,.066,.066,gold);
  box(x,1.86,z+1.52,1.2,.14,.55,roof);
  box(x,.14,z+1.76,1.3,.22,.5,white);
  box(x,y,z,3.84,.23,3.43,white);
  for(let k=0;k<7;k++)box(x,y+.19+k*.15,z,3.96-k*.46,.19,3.55-k*.45,k%2?roof:(tutor?'#a74c30':n===2?'#715187':'#196369'));
  if(tutor){
   box(x,y+1.34,z,.78,.6,.78,white);
   arch(x,y+1.1,z+.41,.21,.2,wood);
   oval(x,y+1.3,z+.45,.125,.135,.1,gold);
   add(pyramid,x,y+1.96,z,.81,.78,.81,roof,Math.PI/4);
   oval(x,y+2.4,z,.085,.085,.085,gold)
  }else{
   for(let k=-1;k<=1;k++)box(x+k*.75,2.68,z+.98,.65,.08,.74,'#2a5366',0,0,-.48);
   cyl(x+.8,3.58,z-.2,.05,1.5,.05,blue);
   oval(x+.8,4.34,z-.2,.12,.12,.12,red)
  }
  for(let k=0;k<4;k++)oval(x-1.44+k*.21,.43,z+1.62,.25,.3,.25,'#64904f');
 }
 st.forEach((s,i)=>{
  origin=centers[i];let tint=({primary:'#ce573e',secondary:'#327c85',uni:'#465ba4',work:'#375469',side:'#82569e',poly:'#b5424b',jc:'#815899'})[s.type]||'#438594';
  const edge=radius[i],wide=edge>6;
  box(0,-.58,0,edge*2,1.02,edge*2,base);box(0,-.1,0,edge*2-.15,.2,edge*2-.15,'#a5c76c');
  for(let j=0;j<Math.round(edge/.3);j++)for(let a of [-1,1]){
   let pos=.3-edge+j*.6;
   box(pos,-.3,(edge-.2)*a,.577,.64,.44,j%2?stone:'#f1d4aa');box((edge-.2)*a,-.3,pos,.44,.64,.58,j%2?stone:'#f1d4aa');
   if(j%2===0){box(pos,-.72,(edge-.16)*a,1.17,.3,.41,base);box((edge-.16)*a,-.72,pos,.41,.3,1.17,base)}
  }
  const size=wide?12:9;
  for(let a=-size;a<=size;a++)for(let k=-size;k<=size;k++){
   if(Math.abs(a)<=1||Math.abs(k)<=1||k===5||Math.abs(a)===7||(wide&&((k===10&&a<8)||(a===10&&k>=-3))))box(a*.59,.008,k*.59,.578,.045,.58,rand()>.26?'#eddbb9':'#f7e8c9');
  }
  castle(i,s,tint);
  if(wide){
   lots[i].forEach(([x,z],n)=>house(x,z,n,s.jobs[n]));
   for(let k=0;k<6;k++)tree(-6.72,-6.2+k*1.44,1.8+rand(),k%2?'#518349':'#e8ad52',k%2);
   for(let k=0;k<6;k++)if(k!==3)tree(-4.6+k*1.62,-6.65,1.4+rand(),'#518349',k%2);
   if(lots[i].length<3)for(let k=0;k<3;k++)tree(6.4-k*1.32,5.7+.5*(k%2),1.7+rand(),k%2?'#f2b244':'#518349',true);
   for(let a of [-1,1]){
    lamp(a*1.55,3.14);lamp(a*6.8,1.5);
    for(let j=0;j<8;j++)oval(a*(2.5+j*.52),.22,7.25,.33,.34,.34,j%2?'#768f3f':'#548149')
   }
   origin=centers[i].clone().add(new V(1.2,0,1.72))
  }else
  for(let side of [-1,1]){
   for(let k=0;k<5;k++)tree(side*(4.48+rand()*.76),-4.57+k*1.05,1.24+rand()*1.67,['#769943','#39765a','#8bad4d','#368465','#e7a246'][k],k%2);
   for(let k=0;k<2;k++)tree(side*(4.94-k*.86),4.41-k*.42,1.86+k*.51,k?(i%2?'#ffaa99':'#f2b244'):'#518349',!k);
   lamp(side*1.44,2.56);lamp(side*4.94,1.64);
   for(let j=0;j<24;j++){
    let x=side*(1.47+rand()*2.28),z=3.49+rand()*1.49;
    add(leaf,x,.13,z,.25,.22,.25,rand()<.5?'#5d993f':'#84b43f');
    if(j%2===0)oval(x,.32,z,.088,.082,.088,['#fff3da','#fd856d','#ffd245'][j%3]);
   }
   for(let j=0;j<4;j++)box(side*2.92,.46,2.31+j*.14,1.51,.09,.132,wood);
   for(let j=0;j<2;j++)box(side*2.92,.62+j*.18,2.28,1.51,.15,.075,wood);
   for(let j of [-1,1])box(side*2.92+j*.6,.26,2.54,.09,.52,.45,blue);
  }
  sign(s.label);
  if(parents[i]>=0){
   origin=centers[parents[i]];
   bridge(centers[i].x!==origin.x,radius[parents[i]],edge)
  }
 });
 origin=new V();
 const sea=new T.Mesh(new T.PlaneGeometry(1800,1800),new T.ShaderMaterial({
 uniforms:{time:{value:0}},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;uniform float time;
 float hash(vec2 v){return fract(sin(dot(v,vec2(27.21,65.39)))*1025.3);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec2 q=p.xz;float n=noise(q*.31)+noise(q*1.3+time*.11)*.28+noise(q*4.-time*.22)*.09;
 vec3 col=mix(vec3(.255,.572,.598),vec3(.53,.76,.747),n*.68);
 vec2 grid=floor((q+8.5)/17.);
 float edge=6.${cells.map(([x,z],i)=>lots[i].length?'+1.8*step(length(grid-vec2('+x+'.0,'+z+'.0)),.1)':'').join('')};
 vec2 d=abs(mod(q+8.5,17.)-8.5)-edge;float l=length(max(d,0.))+min(0.,max(d.x,d.y));
 vec2 cell=floor((q+8.5)/17.);float island=${cells.map(([x,z])=>'step(length(cell-vec2('+x+'.0,'+z+'.0)),.1)').join('+')};
 col+=island*vec3(.11,.095,.057)*exp(-abs(l)*1.9);
 col+=island*vec3(.17)*(1.-smoothstep(0.,.041,abs(l-.23-.06*sin(time+q.x+q.y)-.13*n)));
 gl_FragColor=vec4(col,1.);}`
 }));sea.rotation.x=-Math.PI/2;sea.position.y=-.83;scene.add(sea);
 for(let i=0;i<st.length*100;i++)box(mid.x+(rand()-.5)*(extent*2.5),-.814,mid.z+(rand()-.5)*(extent*2.5),rand()*.6+.08,.013,.028,'#afe6df',.785);
 const make=(parent,geo,c,x,y,z,w,h,d)=>{
  let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:c}));m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m;
 };
 centers.forEach((p,i)=>{
  const boat=new T.Group();scene.add(boat);boat.position.copy(p).add(new V(i%2?-2:-8.4,-.68,i%2?-8.8:3));
  make(boat,ball,wood,0,0,0,1.11,.24,.48);
  make(boat,round,white,0,.91,0,.034,1.8,.034);
  for(let side of [-1,1]){const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute([0,.26,0,side*.87,.26,0,0,side>0?1.62:1.16,0],3));geom.computeVertexNormals();let sail=make(boat,geom,side>0?white:red,side*.06,0,0,1,1,1);sail.material.side=T.DoubleSide}
  motion.push(t=>{boat.rotation.z=.052*Math.cos(2*t+i);boat.position.y=-.64+.06*Math.sin(t*2+i);boat.rotation.y=-.46+.12*Math.sin(t*.32+i)});
 });
 for(const [geometry,instances] of batch){
  const mesh=new T.InstancedMesh(geometry,mat,instances.length);mesh.castShadow=mesh.receiveShadow=true;
  instances.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)});scene.add(mesh)
 }
 renderer.shadowMap.needsUpdate=true;
 const human=new T.Group();scene.add(human);
 const skin='#ffc797',hair='#532e23';
 make(human,ball,white,0,.72,0,.23,.35,.15);make(human,ball,skin,0,1.24,0,.32,.35,.31);
 make(human,ball,hair,0,1.37,-.044,.35,.32,.331);
 if(brenda)make(human,ball,hair,0,1.36,-.38,.16,.39,.18);
 const limbs=[];
 for(let a of [-1,1]){
  make(human,ball,'#392921',a*.12,1.225,.286,.032,.048,.029);
  make(human,ball,skin,a*.267,.69,0,.066,.23,.075);
  let l=make(human,ball,blue,a*.101,.31,0,.094,.31,.098);limbs.push(l);
  make(human,ball,wood,a*.101,.104,.035,.106,.083,.145);
 }
 make(human,ball,'#ce604c',0,1.105,.286,.06,.018,.019);
 const player=i=>centers[i].clone().add(new V(.3,.06,3.16));
 let current=0,w=0,h=0,center=centers[0].clone(),span=29,zoom=1,target,frame,last=0,walk=[],running=true;
 human.position.copy(player(0));human.rotation.y=.65;
 const setView=()=>{
  w=host.clientWidth;h=host.clientHeight;renderer.setSize(w,h);
  const small=w<=800,all=current<0;
  const vw=all?w-55:small?w-14:w-Math.min(w*.33,392)-68,vh=all?h-170:small?h-320:h-158;
  const expanded=!all&&lots[current].length;
  const scale=all?Math.max((width+23)*w/Math.max(vw,160),(rise+17)*w/Math.max(vh,150)):Math.max((expanded?23:18.1)*w/Math.max(vw,170),(expanded?16.6:14.8)*w/Math.max(vh,170))/zoom;
  const pos=all?mid.clone():centers[current].clone();pos.y=all?1:1.47;
  if(!all)pos.addScaledVector(small?up:right,small?-scale*100/w:scale*(w-vw-48)/w*.5);
  target={pos,scale};
 };
 function go(i,instant=false){
  if(i>=0){
   let at=centers.reduce((best,v,j)=>human.position.distanceTo(v)<human.position.distanceTo(centers[best])?j:best,0);walk=[];
   for(const b of route(at,i)){
    const v=centers[b].clone().sub(centers[at]).normalize();
    const out=v.x?new V(4.13*Math.sign(v.x),.05,3):new V(4.13,.05,3);
    const entry=v.x?new V(-4.13*Math.sign(v.x),.05,3):new V(4.13,.05,3);
    walk.push(centers[at].clone().add(out),centers[at].clone().add(v.clone().multiplyScalar(5.4)),centers[b].clone().add(v.clone().multiplyScalar(-5.4)),centers[b].clone().add(entry));
    at=b;
   }
   walk.push(player(i));if(instant||reduce){human.position.copy(player(i));walk=[]}
  }
  current=i;zoom=1;setView();if(instant){center.copy(target.pos);span=target.scale*1.28}
 }
 function tick(now){
  if(!running)return;
  frame=requestAnimationFrame(tick);
  if(now-last<24)return;
  const dt=Math.min(.08,(now-last)/1000);last=now;
  const mix=reduce?1:1-Math.exp(-dt*5.8);center.lerp(target.pos,mix);span+=(target.scale-span)*mix;
  Object.assign(cam,{left:-span/2,right:span/2,top:span*h/(2*w),bottom:-span*h/(2*w)});
  cam.position.copy(center).addScaledVector(dir,550);cam.lookAt(center);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  const t=reduce?0:now*.001;sea.material.uniforms.time.value=t;motion.forEach(fn=>fn(t));
  if(walk.length){
   let v=walk[0].clone().sub(human.position);v.y=0;let l=v.length();
   const step=dt*Math.min(55,walk.length>1?18+walk.length:6);
   human.rotation.y=Math.atan2(v.x,v.z);human.position.addScaledVector(v.normalize(),Math.min(step,l));human.position.y=.1+.11*Math.abs(Math.sin(t*13));
   limbs.forEach((leg,i)=>leg.rotation.x=Math.sin(t*13+i*Math.PI)*.53);
   if(l<=step){walk.shift();if(!walk.length){human.rotation.y=.72;limbs.forEach(l=>l.rotation.x=0)}}
  }else human.position.y=.04+.018*Math.sin(3*t);
  walkTo(centers.map(p=>{let v=p.clone().add(new V(2.82,3.55,2.2)).project(cam);return [(v.x+1)*w*.5,(1-v.y)*h*.5]}));
  if(current>=0&&lots[current].length)pinHouses(lots[current].map(([x,z])=>{
   const v=centers[current].clone().add(new V(x,4.6,z)).project(cam);
   return [(v.x+1)*w*.5,(1-v.y)*h*.5]
  }));
  renderer.render(scene,cam);
 }
 function resize(){setView()}
 let down=null;
 canvas.onpointerdown=e=>{down=[e.clientX,e.clientY,target.pos.clone()];canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(!down)return;let dx=e.clientX-down[0],dy=e.clientY-down[1];target.pos.copy(down[2]).addScaledVector(right,-dx*span/w).addScaledVector(up,dy*span/w)};
 canvas.onpointercancel=()=>down=null;
 canvas.onpointerup=e=>{
  if(!down)return;let dist=Math.hypot(e.clientX-down[0],e.clientY-down[1]);down=null;if(dist>6)return;
  const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX/w*2-1,1-e.clientY/h*2),cam);
  if(current>=0){
   const n=lots[current].findIndex(([x,z])=>{
    const c=centers[current].clone().add(new V(x,0,z));
    return ray.ray.intersectsBox(new T.Box3(c.clone().add(new V(-1.84,0,-1.52)),c.clone().add(new V(1.84,3.3,1.52))))
   });
   if(n>=0)return selectHouse(n)
  }
  const p=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V());
  const near=centers.findIndex((c,k)=>Math.abs(p.x-c.x)<radius[k]+.4&&Math.abs(p.z-c.z)<radius[k]+.4);
  if(near<0)return;
  if(near!==current)activate(near);else if(!reduce){
   const c=centers[near],x=p.x-c.x,z=p.z-c.z;
   if(Math.abs(x)<3.9&&z<2.7)p.z=c.z+3;
   walk=[p]
  }
 };
 function scale(r){if(current<0)return activate(0);zoom=Math.min(2.25,Math.max(.57,zoom*r));setView()}
 canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-Math.sign(e.deltaY)*.055))};
 addEventListener('resize',resize);go(0,true);tick(performance.now());
 function visit(n){
  const [x,z]=lots[current][n],c=centers[current],door=c.clone().add(new V(x,.04,z+2.23));
  walk=[player(current),c.clone().add(new V(n===1?x:0,.04,n===1?3:z+2.23)),door];
  if(reduce){human.position.copy(door);walk=[]}
 }
 return {go,scale,visit,houseCount:i=>lots[i].length,dispose(){running=false;cancelAnimationFrame(frame);removeEventListener('resize',resize);scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()});textureList.forEach(t=>t.dispose());sun.shadow.dispose();renderer.dispose();renderer.forceContextLoss();host.replaceChildren()}};
}
