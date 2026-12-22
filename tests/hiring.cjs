const fs=require('node:fs'),assert=require('node:assert/strict');
process.env.PATHFOLIO_DATA=fs.mkdtempSync(require('node:path').join(require('node:os').tmpdir(),'pathfolio-test-'));
const board=require('../accounts.js');
const cookies={};
async function invoke(who,action,payload={},expected=200){
 let value;const res={setHeader(k,v){if(k==='Set-Cookie')cookies[who]=v.split(';')[0]},code:200,status(n){this.code=n;return this},json(d){value=d}};
 await board({body:{action,...payload},headers:{cookie:cookies[who]},socket:{remoteAddress:'127.0.0.1'}},res);assert.equal(res.code,expected,action+' '+JSON.stringify(value));return value
}
(async()=>{
const cred=(name,role='employer')=>({name,email:name+'@example.com',password:'qa-passphrase',role});
await invoke('one','register',cred('one'));
await invoke('two','register',cred('two'));
await invoke('seeker','register',cred('seeker','seeker'));
const {id}=await invoke('one','post',{title:'Analyst',company:'Fir',location:'Singapore',type:'Full-time',description:'Insights',skills:'Python'});
await invoke('seeker','post',{},403);
assert.equal((await invoke('seeker','jobs')).jobs[0].id,id);
await invoke('seeker','save',{id,state:'saved'});
assert.equal((await invoke('one','review',{id})).people.length,0);
await invoke('seeker','publish',{profile:{name:'Test Employee',linkedin:'sg.linkedin.com/in/alex-lee/?trk=test',
 persona:{items:[{t:'icon',icon:'code',label:'Python',match:{type:'transfer'}},{t:'icon',icon:'shoe',label:'Running'},{t:'icon',icon:'smile',label:'Optimistic',mood:1}]},
 hero:{kind:'img',src:'img/brenda-studio.png'},edu:[{cid:'tp',school:'Local School',decision:'Test alternatives',type:'poly'}],exp:[{role:'Tutor',lesson:'Get feedback',outcome:'  Faster reading  ',castle:'side:tp'}],awards:['Gold','Silver'],awardCastles:['school:tp','work'],projects:[{title:'Project'}]}});
assert.equal((await invoke('seeker','session')).castleAssignments,true);
const {profile}=await invoke('seeker','profile');
assert.equal(profile.exp[0].castle,'side:tp');
assert.equal(profile.edu[0].cid,'tp');
await invoke('seeker','apply',{id});await invoke('seeker','apply',{id},409);
await invoke('two','review',{id},403);
let {people,job}=await invoke('one','review',{id});assert.equal(people.length,1);
const reviewed=require('../skill-match.js')(people[0].persona,job);
assert.deepEqual(reviewed.items.map(i=>i.match?.type),['direct','transfer',undefined]);
assert.equal(reviewed.items[2].mood,1);
assert.ok(people[0].persona.items.every(item=>!('match' in item)));
assert.equal(people[0].exp[0].castle,'side:tp');
assert.equal(people[0].linkedin,'https://www.linkedin.com/in/alex-lee');
assert.equal(people[0].edu[0].cid,'tp');
assert.equal(people[0].edu[0].decision,'Test alternatives');
assert.equal(people[0].exp[0].lesson,'Get feedback');
assert.equal(people[0].exp[0].outcome,'Faster reading');
assert.deepEqual(people[0].awardCastles,['school:tp','work']);
await invoke('one','decide',{id,person:people[0].id,state:'liked'});
assert.equal((await invoke('one','mine')).jobs[0].liked,1);
await invoke('one','toggle',{id,active:false});assert.equal((await invoke('seeker','jobs')).jobs.length,0);
assert.equal((await invoke('seeker','jobs')).archived[0].id,id);
await invoke('one','logout');await invoke('one','mine',{},401);
await invoke('one','login',cred('one','seeker'),401);await invoke('one','login',cred('one'));
assert.equal((await invoke('one','mine')).jobs[0].total,1);
console.log('Account, role, post, save, apply, ownership, decision, close, logout and login checks passed.');
})().finally(()=>fs.rmSync(process.env.PATHFOLIO_DATA,{recursive:true,force:true}));
