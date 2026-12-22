const assert=require('node:assert/strict');
const {createSwipeTracker}=require('../mp/hand-swipes.js');
const tracker=createSwipeTracker();
const point=(time,x=.5,y=.5)=>tracker.sample({x,y},time);
function center(start){
 for(let t=0;t<=300;t+=100)assert.equal(point(start+t),undefined);
 assert.equal(tracker.armed,true)
}
assert.equal(point(0,.15),undefined);
center(100);
assert.equal(point(500,.2),'like');
assert.equal(point(600,.85),undefined); // return motion
center(700);
assert.equal(point(1100,.78),'pass');
center(1200);
assert.equal(point(1600,.8,.8),undefined); // diagonal
center(1700);
tracker.sample(null,2050);
assert.equal(point(2100,.1),undefined);
center(2200);
assert.equal(point(3000,.85),undefined); // frame gap
center(3100);
for(let t=3500;t<=5000;t+=100)point(t);
assert.equal(point(5100,.3),'like'); // a steady hand stays ready
point(5200,.36);
point(5320,.36);
assert.equal(tracker.armed,true);
assert.equal(point(5400,.55),'pass'); // short swipe from off center
center(5500);
for(let t=1;t<=10;t++)assert.equal(point(5800+t*100,.5+t*.015),undefined);
assert.equal(point(6900,.71),undefined); // slow drift
console.log('Hand swipe direction and reset checks passed');
