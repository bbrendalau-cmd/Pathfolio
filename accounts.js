const linkedInProfile=require('./profile-link');
// Local, single-server persistence. Only the posting owner can retrieve applications.
const {DatabaseSync}=require('node:sqlite');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const derive=require('node:util').promisify(crypto.scrypt);
const dir=process.env.PATHFOLIO_DATA||path.join(__dirname,'.data');
fs.mkdirSync(dir,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(dir,'pathfolio.sqlite'));
db.exec(`PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY, email TEXT UNIQUE, role TEXT, name TEXT, salt TEXT, hash TEXT, profile TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid TEXT REFERENCES users(id), expires INTEGER);
CREATE TABLE IF NOT EXISTS jobs(id TEXT PRIMARY KEY,owner TEXT REFERENCES users(id), info TEXT, active INTEGER DEFAULT 1);
CREATE TABLE IF NOT EXISTS saved(uid TEXT REFERENCES users(id), job TEXT, state TEXT, PRIMARY KEY(uid,job));
CREATE TABLE IF NOT EXISTS applications(id TEXT PRIMARY KEY, job TEXT REFERENCES jobs(id), uid TEXT REFERENCES users(id), snapshot TEXT, decision TEXT DEFAULT 'new', UNIQUE(job,uid));`);
const call=(op,query,...args)=>db.prepare(query)[op](...args);
const get=(...a)=>call('get',...a),rows=(...a)=>call('all',...a),run=(...a)=>call('run',...a);
const uuid=()=>crypto.randomUUID();
const digest=v=>crypto.createHash('sha256').update(v).digest('hex');
const kdf=(pwd,salt)=>derive(pwd,salt,64,{N:131072,r:8,p:1,maxmem:160*1024*1024});
const attempts=new Map();
const str=(v,len=150)=>typeof v==='string'?v.trim().slice(0,len):'';
const arr=(v,n=30)=>Array.isArray(v)?v.slice(0,n):[];
const year=v=>Number.isInteger(v)&&v>1899&&v<2200?v:null;
function asset(v){
 return typeof v==='string'&&(/^(?:img\/[a-z0-9-]+\.(?:webp|png)|data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+)$/i.test(v))?v:'';
}
function cleanProfile(p,uid){
 const fields=(a,ks)=>Object.fromEntries(ks.split(' ').map(k=>[k,str(a?.[k],800)]));
 const edu=arr(p.edu,14).map(a=>({...fields(a,'school course decision outcome lesson'),cid:str(a.cid,64),type:['primary','secondary','poly','jc','ite','uni'].includes(a.type)?a.type:'uni',from:year(a.from),to:year(a.to),awards:arr(a.awards).map(v=>str(v,400))}));
 const targets=new Set(['cover','work',...edu.filter(e=>e.cid).flatMap(e=>['school:'+e.cid,'side:'+e.cid])]);
 const placement=v=>targets.has(v)?v:'cover';
 const roles=arr(p.exp).map(a=>({...fields(a,'role org desc decision outcome lesson'),castle:a.castle?placement(a.castle):undefined,from:year(a.from),to:year(a.to)}));
 const hero=p.hero||{};
 let h={kind:'clay',style:'short'};
 if(hero.kind==='img'&&asset(hero.src))h={kind:'img',src:hero.src,ai:!!hero.ai};
 if(hero.kind==='3d'&&asset(hero.color))h={kind:'img',src:hero.color};
 if(hero.kind==='sprite'&&asset(hero.sprite))h={kind:'sprite',sprite:hero.sprite,...Object.fromEntries(['fw','fh','n','L','C','R','B'].map(k=>[k,Math.min(16000,Math.max(0,Number(hero[k])||0))]))};
 return {id:uid,linkedin:linkedInProfile(p.linkedin),...fields(p,'name email level course field'),hero:h,exp:roles,roles,
 awards:Array.isArray(p.awards)?arr(p.awards).map(v=>str(v,400)):undefined,
 edu,awardCastles:Array.isArray(p.awardCastles)?arr(p.awardCastles).map(placement):undefined,
 persona:{items:arr(p.persona?.items,12).filter(a=>a.t==='say'||/^[a-z]{1,15}$/.test(a.icon)&&!Object.hasOwn(Object.prototype,a.icon)).map(a=>({...fields(a,'t icon label note lang text'),mood:a.mood?1:0})),notes:arr(p.persona?.notes,10).map(a=>fields(a,'k v'))},
 projects:arr(p.projects).map(a=>({...fields(a,'title badge where summary cap'),img:asset(a.img),autoPath:!!a.autoPath,gallery:arr(a.gallery).map(g=>({src:asset(g.src),cap:str(g.cap,600)})),tags:arr(a.tags).map(t=>str(t)),body:arr(a.body).map(t=>str(t,3000)),meta:arr(a.meta).map(m=>[str(m[0]),str(m[1],500)])}))};
}
const jobData=j=>({id:j.id,active:!!j.active,...JSON.parse(j.info)});
module.exports=async function(req,res){
 const b=req.body||{},act=b.action,now=Date.now();
 res.setHeader('Cache-Control','no-store');
 const fail=(error,n=400)=>res.status(n).json({error}),ok=(v={ok:true})=>res.json(v);
 const token=(req.headers.cookie||'').match(/(?:^|; *)pathfolio=([\da-f]{64})(?:;|$)/)?.[1]||'';
 const cookie=(v,age)=>res.setHeader('Set-Cookie','pathfolio='+v+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(process.env.SECURE_COOKIES==='1'?'; Secure':''));
 const u=get('SELECT u.id,u.role,u.name,u.email FROM users u JOIN sessions s ON u.id=s.uid WHERE s.token=? AND s.expires>?',digest(token),now);
 if(act==='session')return ok({user:u||null,castleAssignments:true});
 if(act==='logout'){run('DELETE FROM sessions WHERE token=?',digest(token));cookie('',0);return ok()}
 if(act==='register'||act==='login'){
  const role=b.role,email=str(b.email,254).toLowerCase(),pw=b.password,name=str(b.name,100);
  if(!['seeker','employer'].includes(role)||!/^\S+@\S+\.\S+$/.test(email)||typeof pw!=='string'||pw.length<10||pw.length>200)return fail('Enter a valid email and a password of 10–200 characters.');
  const addr=req.socket.remoteAddress;let count=attempts.get(addr);
  if(!count||count.until<now){count={n:0,until:now+600000};attempts.set(addr,count)}
  if(++count.n>25)return fail('Too many attempts. Try again in 10 minutes.',429);
  let person=get('SELECT id,role,email,name,salt,hash FROM users WHERE email=?',email);
  if(act==='register'){
   if(!name)return fail('Enter your name or organisation.');
   const salt=crypto.randomBytes(16).toString('hex'),hash=(await kdf(pw,salt)).toString('hex');
   const id=uuid();
   if(!run('INSERT OR IGNORE INTO users(id,email,role,name,salt,hash) VALUES(?,?,?,?,?,?)',id,email,role,name,salt,hash).changes)return fail('This email is already registered. Log in instead.',409);
   person={id,role,name,email};
  }else{
   const hash=await kdf(pw,person?.salt||uuid());
   if(!person||!crypto.timingSafeEqual(hash,Buffer.from(person.hash,'hex'))||person.role!==role)return fail('Check your email, password and chosen role.',401);
  }
  const sid=crypto.randomBytes(32).toString('hex');
  run('DELETE FROM sessions WHERE expires<=? OR token=?',now,digest(token));
  run('INSERT INTO sessions VALUES(?,?,?)',digest(sid),person.id,now+604800000);
  cookie(sid,604800);return ok({user:{id:person.id,email,role,name:person.name}})
 }
 if(act==='jobs'){
  const jobs=rows('SELECT * FROM jobs WHERE active=1 ORDER BY rowid DESC').map(jobData);
  const states=u?rows('SELECT job,state FROM saved WHERE uid=?',u.id):[];
  const applied=u?rows('SELECT job FROM applications WHERE uid=?',u.id).map(a=>a.job):[];
  const archived=applied.length?rows('SELECT j.* FROM jobs j JOIN applications a ON j.id=a.job WHERE j.active=0 AND a.uid=?',u.id).map(jobData):[];
  return ok({jobs,states,applied,archived});
 }
 if(!u)return fail('Log in to continue.',401);
 if(u.role==='seeker'){
  if(act==='profile'){
   const profile=JSON.parse(get('SELECT profile FROM users WHERE id=?',u.id).profile||'null');
   return ok({profile})
  }
  if(act==='publish'){
   if(!str(b.profile?.name))return fail('Your profile needs a name.');
   const profile=cleanProfile(b.profile,u.id);
   run('UPDATE users SET profile=? WHERE id=?',JSON.stringify(profile),u.id);
   return ok()
  }
  if(act==='save'){
   if(!['saved','passed','new'].includes(b.state)||!str(b.id))return fail('Invalid job.');
   run('INSERT OR REPLACE INTO saved VALUES(?,?,?)',u.id,str(b.id),b.state);return ok()
  }
  if(act==='apply'){
   const j=get('SELECT * FROM jobs WHERE id=? AND active=1',str(b.id));
   if(!j)return fail('This position is no longer open.');
   const p=get('SELECT profile FROM users WHERE id=?',u.id).profile;
   if(!p)return fail('Publish your profile first.');
   if(!run('INSERT OR IGNORE INTO applications(id,job,uid,snapshot) VALUES(?,?,?,?)',uuid(),j.id,u.id,p).changes)return fail('You have already applied.',409);
   return ok()
  }
 }
 if(u.role!=='employer')return fail('Employer access required.',403);
 if(act==='post'){
  const info={title:str(b.title,100),company:str(b.company,100),location:str(b.location,100),type:str(b.type,40),pay:str(b.pay,60),skills:str(b.skills,350),description:str(b.description,3000)};
  if(!info.title||!info.company||!info.location||!info.description||!info.type)return fail('Fill in all required job details.');
  const id=uuid();run('INSERT INTO jobs(id,owner,info) VALUES(?,?,?)',id,u.id,JSON.stringify(info));return ok({id})
 }
 if(act==='mine')return ok({jobs:rows('SELECT j.*, (SELECT count(*) FROM applications WHERE job=j.id) AS total, (SELECT count(*) FROM applications WHERE job=j.id AND decision=?) AS liked FROM jobs j WHERE owner=? ORDER BY rowid DESC','liked',u.id).map(j=>({...jobData(j),total:j.total,liked:j.liked}))});
 const job=get('SELECT * FROM jobs WHERE id=? AND owner=?',str(b.id),u.id);
 if(!job)return fail('Job unavailable.',403);
 if(act==='toggle'){run('UPDATE jobs SET active=? WHERE id=?',b.active?1:0,job.id);return ok()}
 if(act==='review')return ok({job:jobData(job),people:rows('SELECT id,decision,snapshot FROM applications WHERE job=? ORDER BY rowid DESC',job.id).map(a=>({...JSON.parse(a.snapshot),id:a.id,decision:a.decision}))});
 if(act==='decide'&&['new','passed','liked'].includes(b.state)){
  if(!run('UPDATE applications SET decision=? WHERE id=? AND job=?',b.state,str(b.person),job.id).changes)return fail('Application unavailable.',404);
  return ok()
 }
 return fail('Action unavailable.',403)
};
