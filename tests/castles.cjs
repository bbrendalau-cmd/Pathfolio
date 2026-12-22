const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const html=read('index.html');
function section(a,b,text=html){
 const start=text.indexOf(a),end=text.indexOf(b,start);
 assert.ok(start>=0&&end>start,a);
 return text.slice(start,end);
}
const {BRENDA,brendaDraft,stagesOf,pathData,normalizePath,reconcilePath,journeyLayout}=new Function('AvatarPrompt',[
 section('const TYPES=', '\n'),section('const BRENDA=','const SEED='),
 section('function schoolIds','function openJourney'),section('const emptyDraft=', 'const blankDraft='),
 section('const toYear=', 'const asProfile='),section('function journeyLayout','window.makeWorld',read('castle.js')),
 'return {BRENDA,brendaDraft,stagesOf,pathData,normalizePath,reconcilePath,journeyLayout}'
].join('\n'))({DEF:{}});
const {highlightRows,storyHTML,interviewQuestion}=new Function(
 section('const esc=', '\n')+section('const storyFields=', 'function openJourney')+
 'return {highlightRows,storyHTML,interviewQuestion}')();
const story=brendaDraft();
story.roles[0].outcome='  <example>  ';
story.roles[1].castle='cover';
story.roles[1].lesson='Cover only';
const stages=stagesOf({...story,...pathData(story)});
const highlights=highlightRows(stages,story);
assert.doesNotMatch(highlights,/Cover only|<example>/);
assert.match(storyHTML(stages[2].jobs[0]),/&lt;example&gt;/);
assert.match(highlights,/data-go="2"/);
assert.match(interviewQuestion(stages[2],story),/Smart Card/);
assert.equal(storyHTML({}),'');
assert.equal(interviewQuestion(stages[0],story),'');
const draft=brendaDraft();
const preview=d=>stagesOf({...d,...pathData(d)});
function checkBrenda(st){
 assert.deepEqual(st.map(s=>s.type),['primary','secondary','poly','uni']);
 assert.equal(st[2].school,"Temasek Polytechnic");
 assert.equal(st[2].jobs.length,2);
 assert.equal(st[2].jobs[0].org,'GovTech Singapore');
 assert.match(st[2].jobs[1].role,/Tutor/);
 assert.equal(st[2].awards.length,1);
 assert.match(st[2].awards[0],/Silver Award/);
 assert.match(st[3].awards[0],/Finalist/);
 assert.ok(st[2].projects.includes(1)&&st[3].projects.includes(0));
 const {route}=journeyLayout(st);
 assert.deepEqual(route(2,3),[3]);
 assert.deepEqual(route(3,2),[2]);
}
checkBrenda(stagesOf(BRENDA));
checkBrenda(preview(draft));
const older=structuredClone(BRENDA);
older.exp.forEach(r=>r.castle='side:tp');
checkBrenda(stagesOf(older));
const saved=structuredClone(draft);
saved.roles.forEach(r=>r.castle='side:tp');
checkBrenda(preview(normalizePath(saved)));
assert.ok(saved.roles.every(r=>r.castle==='school:tp'));
assert.doesNotMatch(section('if(step===3)h=', 'if(step===4)h='),/<select/);
assert.doesNotMatch(html,/id="mainToggle"/);
const migrated=structuredClone(draft);
migrated.roles.forEach(r=>delete r.castle);
migrated.awards=BRENDA.awards.slice();
migrated.edu.forEach(e=>delete e.cid);
migrated.edu[2].awards=migrated.awards[0].replaceAll(' | ', ', ');
migrated.edu[3].awards=migrated.awards[1];
normalizePath(migrated);
assert.equal(migrated.awards.length,2);
checkBrenda(preview(migrated));
draft.roles[0].castle='school:nus';
draft.roles[1].castle='cover';
draft.awards[0].castle='side:nus';
draft.awards[1].castle='work';
draft.edu[3].school='New name';
draft.edu.shift();
draft.awards.unshift({title:' ',castle:'work'});
const changed=preview(draft);
assert.deepEqual(changed.map(s=>s.type),['secondary','poly','uni','side','work']);
assert.equal(changed[2].jobs.length,1);
assert.equal(changed[2].jobs[0].org,'GovTech Singapore');
assert.equal(changed[3].awards[0],BRENDA.awards[0]);
assert.equal(changed[4].awards[0],BRENDA.awards[1]);
assert.match(changed[3].course,/New name/);
draft.edu.pop();reconcilePath(draft);
assert.equal(draft.roles[0].castle,'cover');
assert.equal(draft.awards[1].castle,'cover');
assert.deepEqual(preview(draft).map(s=>s.type),['secondary','poly','work']);
// Branches on consecutive schools must never overlap or require walking on water.
const many=Array.from({length:14},(_,i)=>[{type:'poly'},{type:'side',parent:2*i}]).flat();
const {cells,parents,route}=journeyLayout(many);
assert.equal(new Set(cells.map(String)).size,cells.length);
for(const a of cells.keys())for(const b of cells.keys()){
 let last=a;
 for(const next of route(a,b)){
  assert.ok(parents[next]===last||parents[last]===next);
  assert.equal(Math.abs(cells[next][0]-cells[last][0])+Math.abs(cells[next][1]-cells[last][1]),1);
  last=next;
 }
 assert.equal(last,b)
}
console.log('Castle placement, legacy drafts, awards, projects and bridge routes passed.');
assert.doesNotMatch(html,/Edit Brenda.s profile|useBrenda/);
const auto=stagesOf({edu:[],exp:[{role:'Developer',castle:'work'}],projects:[{title:'Map',autoPath:true}]});
assert.deepEqual(auto[0].projects,[0]);

// A saved copy of the featured card supersedes the gallery copy.
const gallery=new Function('BRENDA','store',[
 section('const SEED=', 'const nowLine='),
 'return {all,DANIEL,setMine:items=>{mine=items}}'
].join('\n'))(BRENDA,{get:()=>[]});
const featured=gallery.DANIEL;
assert.equal(gallery.all().length,8);
assert.equal(gallery.all()[0].hero.src,'img/daniel-navy.webp');
for(const asset of [featured.hero.src,...featured.projects.map(p=>p.img)]){
 assert.ok(fs.existsSync(path.join(__dirname,'..',asset)),asset);
}
gallery.setMine([{...featured,id:'me-1'}]);
assert.equal(gallery.all().length,8);
assert.equal(gallery.all()[0].id,'me-1');
assert.equal(gallery.all()[1].id,'brenda');

for(const person of gallery.all()){
 const rows=highlightRows(stagesOf(person),person);
 assert.match(rows,/class="jHighlight"/,person.name);
 assert.doesNotMatch(rows,/My decision|undefined/);
}
assert.match(highlightRows(stagesOf(featured),featured),/HR report automation/);
assert.match(highlightRows(stagesOf(featured),featured),/Standard Chartered Bank/);
assert.equal(storyHTML({decision:'legacy'}),'');
