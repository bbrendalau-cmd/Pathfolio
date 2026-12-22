const assert=require('node:assert/strict');
const {createHeadTracker,pose}=require('../mp/head-gestures.js');
assert.equal(pose(null),null);
assert.ok(Math.abs(pose({data:{8:0,9:-.5,10:Math.sqrt(.75)}}).y-30)<.001);
function detect(frames,interval=50){
 const tracker=createHeadTracker(),actions=[];
 let time=0;
 for(const frame of [...Array(10).fill([0,0]),...frames]){
  const action=tracker.sample(frame&&{x:frame[0]+4,y:frame[1]-7},time);
  if(action)actions.push(action);
  time+=interval
 }
 return actions
}
const nod=[6,10,14,10,6,1].map(y=>[0,y]);
const shake=[7,13,9,4,0,-6,-12,-9,-4,0].map(x=>[x,0]);
for(const sign of [-1,1]){
 const circle=Array.from({length:25},(_,i)=>[14*Math.sin(i*Math.PI/12),sign*12*Math.cos(i*Math.PI/12)]);
 assert.deepEqual(detect(circle),['undo']);
 assert.deepEqual(detect(circle.slice(0,17)),[]);
 assert.deepEqual(detect(shake.map(([x])=>[x*sign,0])),['pass'])
}
assert.deepEqual(detect(nod.concat(nod)),['like']);
assert.deepEqual(detect(nod,90),['like']);
assert.deepEqual(detect([[0,12],[0,14],null,[0,0]]),[]);
assert.deepEqual(detect([[0,12],[0,14],[0,0]],350),[]);
assert.deepEqual(detect([[8,0],[15,1],[10,2],[0,0]]),[]);
assert.deepEqual(detect([[0,-12],[1,-13],[0,-8],[0,0]]),[]);
assert.deepEqual(detect(Array(50).fill([2,1])),[]);
console.log('Head gesture directions, incomplete movements and tracking resets passed');
