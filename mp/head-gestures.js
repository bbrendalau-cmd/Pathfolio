(()=>{
// The face transform's third column is the forward direction. Translation
// and distance from the camera don't affect these angles.
function pose(matrix){
 if(!matrix)return null;
 const m=matrix.data,deg=180/Math.PI;
 return {x:deg*Math.atan2(m[8],m[10]),y:deg*Math.atan2(-m[9],Math.hypot(m[8],m[10]))}
}

function createHeadTracker(){
 let center,last,move,armed;
 function reset(){center=last=move=null;armed=false}
 reset();
 function sample(p,time){
  if(!p||!Number.isFinite(p.x+p.y)){reset();return}
  if(time-last>300)reset();
  last=time;
  if(!armed){
   if(!center||Math.hypot(p.x-center.x,p.y-center.y)>4)center={...p,time};
   if(time-center.time>=300)armed=true;
   return
  }
  const x=p.x-center.x,y=p.y-center.y,r=Math.hypot(x,y);
  if(!move){
   if(r<6){
    center.x+=x*.06;center.y+=y*.06;
    return
   }
   move={start:time,left:0,right:0,up:0,down:0,turn:0,angle:null}
  }
  const g=move,elapsed=time-g.start;
  if(elapsed>2600){reset();return}
  g.left=Math.max(g.left,-x);g.right=Math.max(g.right,x);
  g.up=Math.max(g.up,-y);g.down=Math.max(g.down,y);
  // Only accumulate angles along the perimeter. Crossing the center
  // during a shake must never count as a half-turn.
  if(r>=5){
   const angle=Math.atan2(y,x);
   if(g.angle!==null){
    const delta=angle-g.angle;
    g.turn+=Math.atan2(Math.sin(delta),Math.cos(delta))
   }
   g.angle=angle;
   if(elapsed>=360&&Math.abs(g.turn)>=1.8*Math.PI&&Math.min(g.left,g.right,g.up,g.down)>=7){
    reset();return 'undo'
   }
  }else{
   g.angle=null;g.turn=0;
   if(elapsed>=100&&elapsed<=1350&&g.down>=10&&Math.max(g.left,g.right)<7){
    reset();return 'like'
   }
   if(elapsed>=180&&elapsed<=1700&&Math.min(g.left,g.right)>=10&&Math.max(g.up,g.down)<8){
    reset();return 'pass'
   }
   // Allow a shake to cross neutral before the opposite excursion.
   if(!g.crossed)g.crossed=time;
   if(time-g.crossed>200)move=null
  }
 }
 return {sample,reset,get armed(){return armed}}
}

async function loadFace(){
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304';
 const {FilesetResolver,FaceLandmarker}=await import(base+'/vision_bundle.mjs');
 return FaceLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'},
  runningMode:'VIDEO',numFaces:1,outputFacialTransformationMatrixes:true
 })
}

function connect({ready,like,pass,undo,toast}){
 const toggle=document.querySelector('#headToggle'),panel=document.querySelector('#headPanel');
 const video=panel.querySelector('video'),status=panel.querySelector('strong');
 const tracker=createHeadTracker();
 let session,hasCard,canUndo;
 function stop(){
  if(!session)return;
  const old=session;
  session=null;
  cancelAnimationFrame(old.frame);
  old.stream?.getTracks().forEach(track=>track.stop());
  video.srcObject=null;
  old.model?.close();
  tracker.reset();
  panel.hidden=true;
  toggle.setAttribute('aria-pressed','false');
  toggle.textContent='Head gestures'
 }
 function message(value){if(status.textContent!==value)status.textContent=value}
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia)return toast('Head gestures need HTTPS or localhost and a supported browser.');
  const current=session={};
  toggle.setAttribute('aria-pressed','true');
  toggle.textContent='Stop camera';
  panel.hidden=false;
  message('Allow camera access to start');
  let error='Camera unavailable. Check camera permissions and try again.';
  function fail(){
   if(session!==current)return;
   stop();toast(error)
  }
  try{
   const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:'user',width:{ideal:640},height:{ideal:480}}});
   if(session!==current){stream.getTracks().forEach(track=>track.stop());return}
   current.stream=stream;
   stream.getVideoTracks()[0].addEventListener('ended',fail);
   video.srcObject=stream;
   await video.play();
   if(session!==current)return;
   message('Loading face tracking…');
   error='Face tracking unavailable. Check your connection or use the buttons.';
   const model=await loadFace();
   if(session!==current){model.close();return}
   current.model=model;
   let previous=-Infinity,frameTime=-1;
   function frame(time){
    if(session!==current)return;
    current.frame=requestAnimationFrame(frame);
    if(!ready()){tracker.reset();return}
    if(time-previous<33||video.readyState<2||video.currentTime===frameTime)return;
    previous=time;frameTime=video.currentTime;
    try{
     const point=pose(model.detectForVideo(video,time).facialTransformationMatrixes[0]);
     const action=tracker.sample(point,time);
     message(!point?'Face the camera':!tracker.armed?'Look straight ahead':hasCard?'Ready for a gesture':'Circle to undo the last pass');
     if(action==='undo'){
      if(canUndo)undo();
      else toast('No pass to undo.')
     }
     if(hasCard&&action==='like'){stop();like()}
     if(hasCard&&action==='pass')pass()
    }catch{fail()}
   }
   current.frame=requestAnimationFrame(frame)
  }catch{fail()}
 }
 toggle.onclick=()=>session?stop():start();
 addEventListener('pagehide',stop);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 const view=document.querySelector('#v-discover');
 new MutationObserver(()=>{if(view.inert||view.hidden)stop()}).observe(view,{attributeFilter:['hidden','inert']});
 return {stop,reset(card,history){
  hasCard=card;canUndo=history;
  const available=card||history;
  tracker.reset();
  toggle.hidden=!available;
  if(!available)stop()
 }}
}

if(typeof module!=='undefined')module.exports={createHeadTracker,pose};
else window.HeadGestures={connect};
})();
