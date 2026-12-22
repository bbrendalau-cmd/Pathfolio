/* Pathfolio 3D avatars.
   convert(): photo -> person mask (MediaPipe selfie segmentation) + face mesh (MediaPipe face mesh)
              -> depth map (inflated body + face relief) + smoothed "render" colour texture.
   mount():   depth map -> displaced, lit Three.js mesh that turns toward the cursor.
   clay():    procedural clay busts for sample profiles. Everything runs in the browser. */
(function(){
const A={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Could not load the 3D engine. Check your connection and try again.'));document.head.appendChild(s)})}
/* The artifact host serves only web file types, so the engine's model files are packed into mp/vf-*.js
   and handed to the engine from memory when it asks for them. */
function vfShim(){
 if(window.__vfShim)return;window.__vfShim=1;window.__vf=window.__vf||{};
 const hit=u=>{u=String(u||'');for(const k in window.__vf)if(u.split('?')[0].endsWith(k))return window.__vf[k];return null};
 const F=window.fetch.bind(window);
 window.fetch=function(u,o){const b=hit(typeof u==='string'?u:u&&u.url);return b?Promise.resolve(new Response(b.slice(0),{status:200,headers:{'Content-Type':'application/octet-stream'}})):F(u,o)};
 const XO=XMLHttpRequest.prototype.open,XS=XMLHttpRequest.prototype.send;
 XMLHttpRequest.prototype.open=function(m,u){this.__b=hit(u);this.__u=String(u);if(this.__b)return;return XO.apply(this,arguments)};
 XMLHttpRequest.prototype.send=function(){if(!this.__b)return XS.apply(this,arguments);const x=this,b=x.__b,def=(k,v)=>Object.defineProperty(x,k,{value:v,configurable:true});
  setTimeout(()=>{def('readyState',4);def('status',200);def('statusText','OK');def('responseURL',x.__u);def('response',x.responseType==='arraybuffer'?b.slice(0):new Blob([b]));x.getResponseHeader=()=>null;
   const ev=new ProgressEvent('load',{lengthComputable:true,loaded:b.byteLength,total:b.byteLength});
   try{x.onprogress&&x.onprogress(ev)}catch(e){}try{x.onreadystatechange&&x.onreadystatechange()}catch(e){}try{x.onload&&x.onload(ev)}catch(e){}x.dispatchEvent(ev);x.dispatchEvent(new ProgressEvent('loadend'))},0)};
}
let eng=null;
function engines(onP){
 if(!eng)eng=(async()=>{
  onP&&onP(.05,'Loading the 3D engine (first time only)…');
  vfShim();
  await Promise.all([loadScript('mp/vf-ss.js'),loadScript('mp/vf-fm.js'),window.Delaunator?0:loadScript('mp/delaunator.min.js')]);
  onP&&onP(.1,'Loading the 3D engine (first time only)…');
  await Promise.all([loadScript('mp/ss/selfie_segmentation.js'),loadScript('mp/fm/face_mesh.js')]);
  const ss=new SelfieSegmentation({locateFile:f=>'mp/ss/'+f});ss.setOptions({modelSelection:0,selfieMode:false});
  const fm=new FaceMesh({locateFile:f=>'mp/fm/'+f});fm.setOptions({maxNumFaces:1,refineLandmarks:false,minDetectionConfidence:.35,minTrackingConfidence:.35,selfieMode:false});
  onP&&onP(.18,'Warming up the 3D engine…');
  await ss.initialize();await fm.initialize();return{ss,fm};
 })().catch(e=>{eng=null;throw e});
 return eng;
}
function run(sol,image){return new Promise((res,rej)=>{let done=false;sol.onResults(r=>{if(!done){done=true;res(r)}});sol.send({image}).then(()=>{if(!done){done=true;res(null)}}).catch(rej)})}

/* --- shared geometry helpers --- */
function chamfer(bin,W,H){ // distance (px) to outside, 3-4 chamfer
 const d=new Float32Array(W*H),INF=1e9;
 for(let i=0;i<W*H;i++)d[i]=bin[i]?INF:0;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!d[i])continue;let v=d[i];
  if(x>0)v=Math.min(v,d[i-1]+3);if(y>0){v=Math.min(v,d[i-W]+3);if(x>0)v=Math.min(v,d[i-W-1]+4);if(x<W-1)v=Math.min(v,d[i-W+1]+4)}
  if(x===0||y===0||x===W-1)v=Math.min(v,3);d[i]=v}
 for(let y=H-1;y>=0;y--)for(let x=W-1;x>=0;x--){const i=y*W+x;if(!d[i])continue;let v=d[i];
  if(x<W-1)v=Math.min(v,d[i+1]+3);if(y<H-1){v=Math.min(v,d[i+W]+3);if(x<W-1)v=Math.min(v,d[i+W+1]+4);if(x>0)v=Math.min(v,d[i+W-1]+4)}
  d[i]=v}
 for(let i=0;i<W*H;i++)d[i]/=3;return d;
}
function blur(a,W,H,r,passes){const t=new Float32Array(W*H);for(let p=0;p<passes;p++){
 for(let y=0;y<H;y++){let s=0,n=0;for(let x=-r;x<W;x++){if(x+r<W){s+=a[y*W+x+r];n++}if(x-r-1>=0){s-=a[y*W+x-r-1];n--}if(x>=0)t[y*W+x]=s/n}}
 for(let x=0;x<W;x++){let s=0,n=0;for(let y=-r;y<H;y++){if(y+r<H){s+=t[(y+r)*W+x];n++}if(y-r-1>=0){s-=t[(y-r-1)*W+x];n--}if(y>=0)a[y*W+x]=s/n}}}}
function inflate(mask,W,H){ // mask 0..1 -> rounded body depth 0..1
 const bin=new Uint8Array(W*H);for(let i=0;i<W*H;i++)bin[i]=mask[i]>.5?1:0;
 const d=chamfer(bin,W,H),R=W*.2,out=new Float32Array(W*H);
 for(let i=0;i<W*H;i++){const t=Math.min(d[i]/R,1);out[i]=bin[i]?Math.sqrt(t*(2-t)):0}
 return out;
}
function depthURL(dep,W,H){let mx=1e-6;for(const v of dep)mx=Math.max(mx,v);const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H);
 for(let i=0;i<W*H;i++){const v=Math.round(dep[i]/mx*255);im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}g.putImageData(im,0,0);return{url:c.toDataURL('image/png'),max:mx}}
const enc=c=>{const w=c.toDataURL('image/webp',.88);return w.startsWith('data:image/webp')?w:c.toDataURL('image/png')};

/* --- colour "render" look: edge-preserving smoothing + gentle grade --- */
function renderLook(g,W,H,amt){
 const im=g.getImageData(0,0,W,H),s=im.data,o=new Uint8ClampedArray(s),r=3,sc=22+amt*28,ss2=2*sc*sc,sp2=2*(r*.75)**2;
 if(amt>0){const wsp=[];for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)wsp.push(Math.exp(-(dx*dx+dy*dy)/sp2));
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(s[i+3]<8)continue;let R=0,G=0,B=0,Wt=0,k=0;
   for(let dy=-r;dy<=r;dy++){const yy=Math.min(H-1,Math.max(0,y+dy));for(let dx=-r;dx<=r;dx++,k++){const xx=Math.min(W-1,Math.max(0,x+dx)),j=(yy*W+xx)*4;if(s[j+3]<8)continue;
     const dr=s[j]-s[i],dg=s[j+1]-s[i+1],db=s[j+2]-s[i+2],w=wsp[k]*Math.exp(-(dr*dr+dg*dg+db*db)/ss2);R+=s[j]*w;G+=s[j+1]*w;B+=s[j+2]*w;Wt+=w}}
   const m=amt;o[i]=s[i]*(1-m)+R/Wt*m;o[i+1]=s[i+1]*(1-m)+G/Wt*m;o[i+2]=s[i+2]*(1-m)+B/Wt*m}}
 for(let i=0;i<o.length;i+=4){if(o[i+3]<8)continue;for(let c=0;c<3;c++){let v=o[i+c]/255;v=v+(v-v*v)*(.18*amt)-(.5-v)*(1-v)*v*.25*amt;o[i+c]=v*255}
  const l=.3*o[i]+.59*o[i+1]+.11*o[i+2],sat=1+.1*amt;o[i]=l+(o[i]-l)*sat+4*amt;o[i+1]=l+(o[i+1]-l)*sat+1*amt;o[i+2]=l+(o[i+2]-l)*sat-3*amt}
 im.data.set(o);g.putImageData(im,0,0);
}

/* --- photo -> 3D avatar data --- */
let last=null; // keeps the analysed photo so look/finish can be redone without re-running the models
A.convert=async function(img,opts,onP){
 opts=Object.assign({look:.7,finish:'photo'},opts||{});
 const k=Math.min(1,1000/img.height,800/img.width),W=Math.round(img.width*k),H=Math.round(img.height*k);
 const src=document.createElement('canvas');src.width=W;src.height=H;src.getContext('2d').drawImage(img,0,0,W,H);
 const{ss,fm}=await engines(onP);
 onP&&onP(.4,'Finding you in the photo…');
 const r1=await run(ss,src);if(!r1||!r1.segmentationMask)throw new Error('Could not find a person in this photo. Try a clearer, front-facing photo.');
 onP&&onP(.6,'Mapping your face in 3D…');
 const r2=await run(fm,src);const lm=r2&&r2.multiFaceLandmarks&&r2.multiFaceLandmarks[0];
 onP&&onP(.75,'Sculpting depth…');
 const Wd=Math.min(320,W),Hd=Math.round(H*Wd/W);
 const mc=document.createElement('canvas');mc.width=Wd;mc.height=Hd;const mg=mc.getContext('2d',{willReadFrequently:true});mg.drawImage(r1.segmentationMask,0,0,Wd,Hd);
 const md=mg.getImageData(0,0,Wd,Hd).data;let useA=false;for(let i=3;i<md.length;i+=4)if(md[i]<250){useA=true;break}
 const mask=new Float32Array(Wd*Hd);for(let i=0;i<Wd*Hd;i++)mask[i]=sstep(.3,.7,(useA?md[i*4+3]:md[i*4])/255);
 let cov=0;for(const v of mask)cov+=v;if(cov<Wd*Hd*.04)throw new Error('Could not find a person in this photo. Try a clearer, front-facing photo.');
 last={src,W,H,Wd,Hd,mask,lm};
 return A.build(opts,onP);
};
A.canRebuild=()=>!!last;
A.build=async function(opts,onP){
 const{src,W,H,Wd,Hd,mask,lm}=last;opts=Object.assign({look:.7,finish:'photo'},opts||{});
 const dep=inflate(mask,Wd,Hd);for(let i=0;i<dep.length;i++)dep[i]*=.55;
 let head={cx:.5,fy:.28,y1:.36,y0:.5};
 if(lm&&window.Delaunator){
  const pts=lm.map(p=>[p.x*Wd,p.y*Hd]),zs=lm.map(p=>p.z);let zmin=1e9,zmax=-1e9;for(const z of zs){zmin=Math.min(zmin,z);zmax=Math.max(zmax,z)}
  const D=Delaunator.from(pts),T=D.triangles,fw=Math.abs(lm[454].x-lm[234].x)*Wd,relief=.5*fw/Wd/.3;
  for(let t=0;t<T.length;t+=3){const a=pts[T[t]],b=pts[T[t+1]],c=pts[T[t+2]],za=(zmax-zs[T[t]])/(zmax-zmin),zb=(zmax-zs[T[t+1]])/(zmax-zmin),zc=(zmax-zs[T[t+2]])/(zmax-zmin);
   const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(Wd-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(Hd-1,Math.ceil(Math.max(a[1],b[1],c[1])));
   const den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-6)continue;
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const l1=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den,l2=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den,l3=1-l1-l2;if(l1<-.01||l2<-.01||l3<-.01)continue;
    const f=l1*za+l2*zb+l3*zc,i=y*Wd+x;dep[i]=dep[i]+f*f*.26*relief}}
  const chin=lm[152],top=lm[10],fh=(chin.y-top.y);
  head={cx:(lm[234].x+lm[454].x)/2,fy:(top.y+chin.y)/2,y1:chin.y,y0:Math.min(1,chin.y+fh*.45)};
 }
 blur(dep,Wd,Hd,3,3);for(let i=0;i<dep.length;i++)dep[i]*=mask[i]>.02?1:0;
 onP&&onP(.88,'Rendering the look…');await new Promise(r=>setTimeout(r,20));
 // colour texture with alpha
 const TH=Math.min(H,820),TW=Math.round(W*TH/H),c=document.createElement('canvas');c.width=TW;c.height=TH;const g=c.getContext('2d',{willReadFrequently:true});
 const am=document.createElement('canvas');am.width=Wd;am.height=Hd;const ag=am.getContext('2d'),ai=ag.createImageData(Wd,Hd);for(let i=0;i<Wd*Hd;i++){ai.data[i*4+3]=Math.round(mask[i]*255)}ag.putImageData(ai,0,0);
 if(opts.finish==='clay'){g.fillStyle='#E4D3C3';g.fillRect(0,0,TW,TH);g.globalAlpha=.18;g.filter='grayscale(1) contrast(1.4) blur(1px)';g.drawImage(src,0,0,TW,TH);g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='multiply';g.fillStyle='#EBDACB';g.fillRect(0,0,TW,TH);g.globalCompositeOperation='source-over'}
 else g.drawImage(src,0,0,TW,TH);
 g.globalCompositeOperation='destination-in';g.imageSmoothingQuality='high';g.filter='blur(1.2px)';g.drawImage(am,0,0,TW,TH);g.filter='none';g.globalCompositeOperation='source-over';
 if(opts.finish!=='clay')renderLook(g,TW,TH,opts.look);
 const fg=g.createLinearGradient(0,TH*.9,0,TH);fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(1,'rgba(0,0,0,0)');g.globalCompositeOperation='destination-in';g.fillStyle=fg;g.fillRect(0,0,TW,TH);g.globalCompositeOperation='source-over';
 const dd=depthURL(dep,Wd,Hd);
 onP&&onP(1,'Done.');
 return{kind:'3d',color:enc(c),depth:dd.url,dmax:dd.max,aspect:W/H,head,finish:opts.finish,look:opts.look,ds:opts.ds??1};
};

/* --- procedural clay busts for the sample deck --- */
const clayCache={};const shade2=h=>'#BFA593';
A.clay=function(style,tone){
 const key=style+(tone||'');if(clayCache[key])return clayCache[key];
 const W=300,H=400,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const hair=style==='hijab'?'#D7BDAE':'#A98B77',skin=tone||'#EBDCCF',cloth='#DCCDBF';
 const cx=150,cy=158,rx=56,ry=63;
 const cap=(ex,top,line)=>{g.beginPath();g.ellipse(cx,cy-4,rx+ex,ry+top,0,Math.PI,Math.PI*2);g.quadraticCurveTo(cx+rx*.6,cy-ry*line,cx,cy-ry*line-4);g.quadraticCurveTo(cx-rx*.7,cy-ry*line+2,cx-rx-ex,cy-4);g.fill()};
 g.fillStyle=hair;
 if(style==='long'){g.beginPath();g.roundRect(cx-rx-10,cy-30,2*rx+20,178,[64,64,24,24]);g.fill()}
 if(style==='bun'){g.beginPath();g.arc(cx,cy-ry-10,24,0,Math.PI*2);g.fill()}
 if(style==='curly'){g.beginPath();for(let a=170;a<=370;a+=16){const r=a*Math.PI/180,x=cx+(rx+6)*Math.cos(r),y=cy-8+(ry+4)*Math.sin(r);g.moveTo(x+17,y);g.arc(x,y,17,0,Math.PI*2)}g.fill()}
 if(style==='hijab'){g.beginPath();g.ellipse(cx,cy,rx+14,ry+16,0,0,Math.PI*2);g.fill();g.beginPath();g.moveTo(cx-rx-12,cy+20);g.quadraticCurveTo(cx-rx-16,cy+118,cx-36,cy+132);g.lineTo(cx+36,cy+132);g.quadraticCurveTo(cx+rx+16,cy+118,cx+rx+12,cy+20);g.fill()}
 g.fillStyle=cloth;g.beginPath();g.moveTo(18,H);g.bezierCurveTo(22,300,60,268,120,258);g.lineTo(180,258);g.bezierCurveTo(240,268,278,300,282,H);g.fill();
 g.fillStyle=skin;if(style!=='hijab')g.fillRect(cx-21,cy+40,42,70);
 g.beginPath();g.ellipse(cx,cy,style==='hijab'?rx-6:rx,style==='hijab'?ry-6:ry,0,0,Math.PI*2);g.fill();
 g.fillStyle=hair;
 if(style==='long'||style==='bun')cap(6,8,.42);
 if(style==='short')cap(5,10,.5);
 if(style==='buzz'){g.fillStyle=shade2(hair);cap(2,2,.58)}
 if(style==='curly')cap(6,8,.5);
 g.fillStyle='#5B463B';g.beginPath();g.ellipse(cx-19,cy+6,4.2,5.4,0,0,Math.PI*2);g.ellipse(cx+19,cy+6,4.2,5.4,0,0,Math.PI*2);g.fill();
 g.fillStyle='#fff';g.beginPath();g.arc(cx-17.5,cy+4,1.4,0,Math.PI*2);g.arc(cx+20.5,cy+4,1.4,0,Math.PI*2);g.fill();
 g.strokeStyle='#8E5E50';g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(cx-11,cy+30);g.quadraticCurveTo(cx,cy+39,cx+11,cy+30);g.stroke();
 g.fillStyle='rgba(232,140,130,.28)';g.beginPath();g.ellipse(cx-28,cy+24,8,5,0,0,Math.PI*2);g.ellipse(cx+28,cy+24,8,5,0,0,Math.PI*2);g.fill();
 const im=g.getImageData(0,0,W,H).data,Wd=150,Hd=200,mask=new Float32Array(Wd*Hd);
 for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++)mask[y*Wd+x]=im[((y*2)*W+x*2)*4+3]/255;
 const dep=inflate(mask,Wd,Hd);for(let i=0;i<dep.length;i++)dep[i]*=.55;
 // soft facial planes: brow, nose, chin
 const bump=(cx,cy,rx,ry,h)=>{for(let y=0;y<Hd;y++)for(let x=0;x<Wd;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry,q=dx*dx+dy*dy;if(q<1)dep[y*Wd+x]+=h*(1-q)*(1-q)}};
 bump(75,84,24,28,.07);bump(75,88,4,9,.03);
 blur(dep,Wd,Hd,2,3);
 const dd=depthURL(dep,Wd,Hd);
 return clayCache[key]={kind:'3d',color:c.toDataURL('image/png'),depth:dd.url,dmax:dd.max,aspect:W/H,head:{cx:.5,fy:.4,y1:.56,y0:.7},finish:'clay',ds:1};
};

/* --- renderer --- */
function loadImg(u){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=u})}
A.mount=function(el,h){
 const THREE=window.THREE;if(!THREE)return null;
 let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true})}catch(e){return null}
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.outputColorSpace=THREE.SRGBColorSpace;
 const cv=renderer.domElement;cv.className='gl';el.appendChild(cv);
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(26,1,.1,20);
 scene.add(new THREE.HemisphereLight(0xfffaf4,0xd9c9b9,1.55));
 const key=new THREE.DirectionalLight(0xfff4ea,1.25);key.position.set(-1.2,1.4,2.2);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffffff,1.6);rim.position.set(1.8,.8,-1.2);scene.add(rim);
 const rim2=new THREE.DirectionalLight(0xffe9dc,.9);rim2.position.set(-1.8,.4,-1);scene.add(rim2);
 const uni={uHead:{value:0},uPivot:{value:new THREE.Vector3()}};
 let mesh=null,dead=false,yaw=0,pitch=0;
 const ro=new ResizeObserver(()=>size());ro.observe(el);
 function size(){const w=el.clientWidth,hh=el.clientHeight;if(!w||!hh)return;renderer.setSize(w,hh,false);cv.style.width=w+'px';cv.style.height=hh+'px';cam.aspect=w/hh;
  const fit=1/(2*Math.tan(13*Math.PI/180));const need=Math.max(1.02,(h.aspect*1.02)/cam.aspect);cam.position.set(0,0,fit*need+.25);cam.lookAt(0,0,0);cam.updateProjectionMatrix();draw()}
 function draw(){if(!dead&&mesh)renderer.render(scene,cam)}
 (async()=>{
  const[ci,di]=await Promise.all([loadImg(h.color),loadImg(h.depth)]);if(dead)return;
  const dc=document.createElement('canvas');dc.width=di.width;dc.height=di.height;const dg=dc.getContext('2d');dg.drawImage(di,0,0);const dd=dg.getImageData(0,0,di.width,di.height).data;
  const tex=new THREE.Texture(ci);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
  const W=h.aspect,Hh=1,sy=Math.min(200,Math.round(di.height*.8)),sx=Math.max(20,Math.round(sy*W));
  const geo=new THREE.PlaneGeometry(W,Hh,sx,sy),pos=geo.attributes.position,uv=geo.attributes.uv,wt=new Float32Array(pos.count),ds=.36*(h.dmax||1)*(h.ds??1);
  const samp=(u,v)=>{const x=clamp(u*(di.width-1),0,di.width-1),y=clamp((1-v)*(di.height-1),0,di.height-1),x0=Math.floor(x),y0=Math.floor(y),x1=Math.min(di.width-1,x0+1),y1=Math.min(di.height-1,y0+1),fx=x-x0,fy=y-y0,p=(xx,yy)=>dd[(yy*di.width+xx)*4]/255;return p(x0,y0)*(1-fx)*(1-fy)+p(x1,y0)*fx*(1-fy)+p(x0,y1)*(1-fx)*fy+p(x1,y1)*fx*fy};
  for(let i=0;i<pos.count;i++){const u=uv.getX(i),v=uv.getY(i);pos.setZ(i,samp(u,v)*ds);const yImg=1-v;wt[i]=sstep(h.head.y0,h.head.y1,yImg)}
  geo.setAttribute('aW',new THREE.BufferAttribute(wt,1));geo.computeVertexNormals();
  uni.uPivot.value.set((h.head.cx-.5)*W,.5-h.head.y0,.05);
  const mat=new THREE.MeshStandardMaterial({map:tex,transparent:true,alphaTest:.45,roughness:.62,metalness:0,side:THREE.DoubleSide});
  mat.onBeforeCompile=sh=>{sh.uniforms.uHead=uni.uHead;sh.uniforms.uPivot=uni.uPivot;
   sh.vertexShader='attribute float aW;uniform float uHead;uniform vec3 uPivot;\nmat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}\n'+sh.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=rY(uHead*aW)*objectNormal;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=rY(uHead*aW)*(transformed-uPivot)+uPivot;')};
  mesh=new THREE.Mesh(geo,mat);mesh.position.y=0;scene.add(mesh);size();
 })().catch(()=>{});
 return{
  update(y,p){yaw=y;pitch=p;if(!mesh)return;mesh.rotation.y=y*.24;mesh.rotation.x=p*.07;uni.uHead.value=y*.2;draw()},
  alive(){return el.isConnected},
  dispose(){dead=true;ro.disconnect();try{mesh&&mesh.geometry.dispose();mesh&&mesh.material.map&&mesh.material.map.dispose();mesh&&mesh.material.dispose();renderer.dispose();renderer.forceContextLoss()}catch(e){}cv.remove()}
 };
};
window.Avatar3D=A;
})();
