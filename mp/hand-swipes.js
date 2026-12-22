(()=>{
// Coordinates are normalized to the mirrored preview. Require a fresh center
// hold after every decision, tracking gap or expired gesture.
function createSwipeTracker(){
 let origin,armed,last;
 function reset(){origin=armed=last=null}
 function sample(point,time){
  if(!point){reset();return}
  if(time-last>250)reset();
  last=time;
  const {x,y}=point;
  if(!armed){
   if(Math.abs(x-.5)>.18){reset();return}
   if(!origin||Math.hypot(x-origin.x,y-origin.y)>.055)origin={x,y,time};
   if(time-origin.time>=120)armed=time;
   return
  }
  const dx=x-origin.x,dy=y-origin.y;
  // Keep a stationary hand ready, but reject a slow drift across the frame.
  if(Math.hypot(dx,dy)<.045)armed=time;
  if(time-armed>850||Math.abs(dy)>.14){reset();return}
  if(Math.abs(dx)>=.18 && Math.abs(dx)>1.4*Math.abs(dy)){
   reset();
   return dx<0?'like':'pass'
  }
 }
 return {sample,reset,get armed(){return !!armed}}
}

async function loadHands(){
 const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304';
 const {FilesetResolver,HandLandmarker}=await import(base+'/vision_bundle.mjs');
 return HandLandmarker.createFromOptions(await FilesetResolver.forVisionTasks(base+'/wasm'),{
  baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},
  runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55
 })
}

function connect({ready,like,pass,toast}){
 const toggle=document.querySelector('#handToggle'),panel=document.querySelector('#handPanel');
 const video=panel.querySelector('video'),status=panel.querySelector('strong');
 const tracker=createSwipeTracker();
 let session;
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
  toggle.textContent='Hand swipes'
 }
 function message(value){if(status.textContent!==value)status.textContent=value}
 async function start(){
  if(!navigator.mediaDevices?.getUserMedia)return toast('Hand swipes need HTTPS or localhost and a supported browser.');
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
   message('Loading hand tracking…');
   error='Hand tracking unavailable. Check your connection or use the buttons.';
   const model=await loadHands();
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
     const hand=model.detectForVideo(video,time).landmarks[0];
     // Middle finger base follows the palm even when fingers bend.
     const palm=hand?.[9];
     const action=tracker.sample(palm&&{x:1-palm.x,y:palm.y},time);
     message(tracker.armed?'Swipe left or right now':'Hold one hand in the center');
     if(action==='like'){stop();like()}
     if(action==='pass')pass()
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
 return {stop,reset(available){
  tracker.reset();
  toggle.hidden=!available;
  if(!available)stop()
 }}
}

if(typeof module!=='undefined')module.exports={createSwipeTracker};
else window.HandSwipes={connect};
})();
