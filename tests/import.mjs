import assert from 'node:assert/strict';
import {merge, parse, suggestions, reviewDuplicates} from '../import/profile.mjs';
import {readFile} from '../import/reader.mjs';
import linkedInProfile from '../profile-link.js';

const text = [
  'Alex Lee', 'alex@example.org', 'linkedin.com/in/alex-lee',
  'Skills: Figma, Python, FIGMA', 'Languages: English, Malay',
  'Personality: Creative, Curious', 'Education',
  'Temasek Polytechnic | Design | 2019 – 2022',
  'Experience', 'Designer at Studio A | 2023 – Present',
  'Designed, tested and shipped a map.', 'Intern | Studio B | 2022 - 2023',
  'Projects', 'Campus map: Indoor navigation', 'Awards', 'First Prize'
].join('\n');
const data = parse(await readFile(new File([text],'Resume.TXT')));
assert.equal(data.name,'Alex Lee');
assert.equal(data.field,'Design');
assert.equal(data.course,'Design');
assert.equal(data.edu[0].type,'poly');
assert.equal(data.roles[0].to,'Present');
assert.equal(data.roles[0].desc,'Designed, tested and shipped a map.');
assert.equal(data.roles[1].org,'Studio B');
assert.equal(data.projects[0].summary,'Indoor navigation');
assert.equal(data.awards[0].title,'First Prize');
assert.equal(data.traits,'Creative, Curious');
assert.equal(data.languages,'English, Malay');
assert.equal(data.skills,'Figma\nPython');
data.linkedin = linkedInProfile(data.linkedin);
assert.equal(data.linkedin,'https://www.linkedin.com/in/alex-lee');
for (const bad of ['https://evil.linkedin.com/in/alex','javascript:alert(1)','linkedin.com.evil/in/me','https://linkedin.com/in/me/../bad','https://linkedin.com/company/example']) {
  assert.equal(linkedInProfile(bad),'');
}
const draft = {name:'Existing',skills:'SQL\npython',email:'',linkedin:'',languages:'',traits:'',
  edu:[{school:'',cid:'first'}],roles:[{role:'',org:'',castle:'cover'}],
  awards:[],projects:[{title:'Campus map',img:'cover'}]};
const rows = suggestions(draft,data);
assert.deepEqual(rows.filter(r=>!r.checked).map(r=>r.id),['name','email','linkedin']);
const result = merge(draft,rows.filter(r=>r.checked));
assert.equal(result.name,'Existing');
assert.equal(result.email,'');
assert.equal(result.linkedin,'');
assert.equal(result.skills,'SQL\npython\nFigma');
assert.equal(result.edu.length,1);
assert.ok(result.edu[0].cid && result.edu[0].cid!=='first');
assert.equal(result.roles.length,2);
assert.equal(result.roles[0].castle,'work');
assert.deepEqual(result.projects,draft.projects);
assert.equal(draft.skills,'SQL\npython');
assert.deepEqual(suggestions(result,data).filter(r=>r.checked),[]);
const linked = parse([
  'Sam Tan','Summary','A collaborative developer','Experience',
  'Acme','Software Engineer','July 2023 - Present (3 years)','Singapore',
  'Studio','Intern','September 2021 - June 2023','Education',
  'National University of Singapore','Computer Science · (2019 - 2023)',
  'Contact','www.linkedin.com/in/sam (LinkedIn)','Top Skills','Java','SQL',
  'Languages','Mandarin (Native or Bilingual)'
].join('\n'));
assert.equal(linked.roles[0].role,'Software Engineer');
assert.equal(linked.roles[1].org,'Studio');
assert.equal(linked.roles[1].from,'2021');
assert.equal(linked.skills,'Java\nSQL');
assert.equal(linked.languages,'Mandarin');
assert.equal(linked.traits,'collaborative');
assert.equal(linked.course,'Computer Science');
assert.equal(linked.field,'Tech');
assert.deepEqual(suggestions(draft,parse('')),[]);
await assert.rejects(readFile(new File(['abc'],'x.exe')),/PDF/);
await assert.rejects(readFile(new File([' '],'x.txt')),/readable/);
await assert.rejects(readFile(new File(['x'.repeat(80001)],'x.txt')),/80,000/);
await assert.rejects(readFile({size:6*1024*1024}),/5 MB/);
console.log('Profile extraction, draft merging, LinkedIn URLs and file validation passed.');

const {linkedinText}=await import('../import/linkedin.mjs');
const copy=linkedinText([
  'Sam Tan','Add section','About','Creative engineer','TECHNICAL STACK',
  '• Automation: Python, SQL','SELECTED WORK','• Developed a reporting dashboard using SQL',
  'Activity','Ignore this post','Experience','Example Ltd','Full-time · 4 yrs','Singapore',
  'Engineer, Data','Sep 2023 - Present · 3 yrs','Intern','Jan 2021 - Dec 2022',
  'Education','City University','Computer Science','2019 – 2022','Profile language','Ignore suggestions'
].join('\n'));
assert.doesNotMatch(copy,/Ignore/);
const imported=parse(copy);
assert.equal(imported.roles[0].role,'Engineer, Data');
assert.equal(imported.roles[1].org,'Example Ltd');
assert.equal(imported.projects.length,1);
assert.equal(imported.skills,'Python\nSQL');
const built=merge(draft,suggestions(draft,imported).filter(r=>r.checked));
assert.equal(built.roles[0].castle,'work');
assert.equal(built.roles[1].castle,'school:'+built.edu[0].cid);
assert.equal(imported.roles[1].castle,'work');
console.log('LinkedIn grouped roles and journey placement passed.');

const role={role:'Lead / Platform / Tools',org:'Studio',from:'2021',to:'2023',castle:'work',desc:''};
const project={title:'Travel app',summary:'Created a trip planner that compares train and bus departures.',autoPath:true,img:'original'};
const duplicate={...project,title:'Trip planning',img:'other'};
const legacy={...draft,roles:[role,{...role,role:'Lead, Platform - Tools'}],
  projects:[project,duplicate,{title:'Help travellers compare tickets.',summary:'',autoPath:true},
    {title:'Enable travellers to book seats.',summary:'',autoPath:true}]};
const repair=reviewDuplicates(legacy);
assert.equal(repair.changes.length,4);
assert.equal(repair.result.roles.length,1);
assert.equal(repair.result.projects.length,1);
assert.equal(repair.result.projects[0].img,'original');
assert.match(repair.result.projects[0].summary,/tickets\. Enable travellers/);
assert.equal(legacy.projects.length,4);
assert.deepEqual(reviewDuplicates(repair.result).changes,[]);
assert.deepEqual(suggestions(legacy,{roles:[{...role,role:'Lead - Platform, Tools'}],projects:[{...project,title:'Other title'}]}),[]);
assert.equal(suggestions(legacy,{roles:[{...role,from:'2024'}]}).length,1);
const multi=parse('Projects\nTravel app\nLaunched an app.\nHelp travellers compare tickets.\nEnable travellers to book seats.\nLibrary app');
assert.equal(multi.projects.length,2);
assert.match(multi.projects[0].summary,/book seats/);
console.log('Repeated imports and draft repair preview passed.');
