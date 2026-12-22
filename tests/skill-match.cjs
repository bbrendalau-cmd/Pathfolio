const assert=require('node:assert/strict');
const matchSkills=require('../skill-match.js');
global.window={};
global.AvatarPrompt=require('../avatar-prompt.js');
require('../persona.js');
const P=window.Persona;
function match(label,description,skills=''){
 const persona={items:[{t:'icon',label}]};
 return matchSkills(persona,{description,skills}).items[0].match
}
const original=P.local({skills:'Python, JavaScript, Running, python',languages:'Malay',traits:'Creative'});
const copy=structuredClone(original);
const job={skills:'Python, Malay',description:'Debug web applications in JS. Share your work with the team.'};
const view=matchSkills(original,job);
assert.deepEqual(view.items.map(i=>i.match?.type),['direct','direct','transfer',undefined,'direct',undefined]);
assert.match(view.items[1].match.why,/Debug web applications in JS/);
assert.match(view.items[2].match.why,/determination.*bug/);
assert.equal(view.items[2].icon,'shoe');
assert.equal(P.itemIcon({label:'Marathon running',icon:'dumbbell'}),'shoe');
assert.equal(P.props({skills:'Jogging'})[0].key,'shoe');
assert.deepEqual(original,copy);
assert.doesNotMatch(P.html(original),/Direct match|Transferable skill/);
assert.equal((P.html(original,false,2).match(/ shine"/g)||[]).length,2);
assert.equal((P.html(view).match(/matched shine"/g)||[]).length,4);
assert.doesNotMatch(P.html(original),/ shine"/);
assert.match(P.html(view),/Running — Transferable skill/);
assert.equal(match('Running','Coach a running club.').type,'direct');
assert.equal(match('Running','Keep the web app running smoothly.'),null);
assert.equal(match('Running','Take editorial portraits.'),null);
assert.equal(match('Running','Meet project deadlines.').type,'transfer');
assert.equal(match('Crochet','Review reports for accuracy.').type,'transfer');
assert.match(match('Football','Work with a cross-functional team.').why,/teamwork/);
assert.match(match('Mentoring','Present to clients.').why,/communication/);
assert.equal(match('Problem solving','Problem-solving is important.').type,'direct');
assert.equal(match('Java','JavaScript and SQL'),null);
assert.equal(match('SQL','NoSQL'),null);
assert.equal(match('C','Use C++ or C#.'),null);
assert.equal(match('C++','Program in C++.').type,'direct');
assert.equal(match('Node.js','APIs built using NodeJS.').type,'direct');
assert.equal(match('Python','No previous Python experience required.'),null);
assert.equal(match('Python','Python is not required.'),null);
assert.equal(match('Running','Python is not required.'),null);
assert.equal(match('Running campaigns','Debug software.'),null);
assert.equal(match('','Python'),null);
assert.equal(match('Running',''),undefined);
assert.equal(matchSkills(null,job),null);
assert.equal(matchSkills(original,null),original);
assert.equal(matchSkills(original,{skills:'Optimistic'}).items.at(-1).match,null);
const escaped=P.html(matchSkills(original,{description:'Use Python <img src="oops">.'}));
assert.doesNotMatch(escaped,/<img/);
assert.match(escaped,/&lt;img/);
console.log('Direct matches, transferable skills, running props, escaping and isolation passed.');

const coverage=matchSkills.coverage;
const profile=P.local({skills:'PowerApps, ML, Running',languages:'Chinese'});
assert.deepEqual(coverage(profile,{skills:'PowerApps, Machine learning, Automation, ML'}),{
 total:3,matched:['PowerApps','Machine learning'],byDescription:false,percent:67
});
assert.equal(coverage(profile,{skills:'Python, Java'}).percent,0);
assert.equal(coverage(profile,{skills:'Chinese, ML'}).percent,100);
assert.equal(coverage(profile,{skills:'Determination',description:'Meet project deadlines.'}).percent,0);
assert.equal(coverage(profile,{description:'Use PowerApps and machine learning.'}).percent,50);
assert.equal(coverage(profile,{skills:'Optimistic'}).percent,0);
assert.equal(coverage(original,{skills:'JS, Python programming'}).percent,100);
assert.equal(coverage(null,{description:'Testing'}).percent,null);
console.log('Job coverage, aliases, duplicate tags, languages and description fallback passed.');
