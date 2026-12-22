// Employer review explanations and job-seeker skill comparisons.
// No saved profile, ranking or decision changes.
(function(){
const aliases=[
 ['javascript','js'],['typescript','ts'],['node.js','nodejs','node js'],['react','react.js','reactjs'],
 ['user experience','ux'],['user interface','ui'],['artificial intelligence','ai'],['machine learning','ml'],
 ['microsoft excel','excel','ms excel'],['photo editing','photo retouching'],
 ['programming','coding'],['data analysis','data analytics'],['project management','managing projects'],
 ['creative','creativity'],['analytical','analytical thinking'],['adaptable','adaptability'],
 ['teamwork','team player','collaboration','collaborative'],['communicating','communication'],
 ['detail oriented','attention to detail','eye for detail'],['problem solving','problem solver'],
 ['organised','organized','organisational skills','organizational skills'],
 ['determination','determined','perseverance','persistence'],['public speaking','presentation skills']
];
// Keep language names like C++, C# and .NET distinct, even at sentence endings.
function normalise(value){
 return String(value||'').normalize('NFKC').toLowerCase()
  .replace(/\.(?![\p{L}\p{N}])/gu,' ').replace(/[^\p{L}\p{N}.+#]+/gu,' ').trim()
}
function mentions(text,phrase){
 if(!phrase)return false;
 // Running an application or a meeting isn't a reference to the sport.
 if(phrase==='running')text=text.replace(/\brunning (?=(?:a|an|the|our|daily|tests?|apps?|applications?|programs?|campaigns?|reports?|meetings?|events?|operations|experiments?|smoothly|on)\b)/g,'');
 // Don't highlight "no Python experience required" as a requirement.
 const parts=(' '+text+' ').split(' '+phrase+' ');
 return parts.slice(1).some((after,i)=>!/(?:^| )(?:no|without|not|no prior|no previous|no experience (?:with|in)|not require)$/.test(parts[i])&&
  !/^(?:(?:skills|experience|knowledge) )?(?:(?:is|are) )?not (?:needed|required|necessary)\b/.test(after))
}

// A hobby is a conversation starter. Pair it with a concrete task in the
// opening, and describe the connection as a possibility, never a score.
const connections=[
 {
  activity:/\b(running|runner|jogging|jogs|marathons?|trail runs?|distance runs?|cycling|swimming|triathlon|weightlifting|fitness|hiking|resilient|persistent|determined|disciplined|hard working|hardworking|self starter)\b/,
  strength:'determination',
  tasks:[
   [/\b(debug\w*|bugs?|troubleshoot\w*|testing|test cases|software|coding|programming|python|javascript|typescript|reactjs|developers?|web applications?|web development)\b/,'debugging takes several attempts'],
   [/\b(sales|prospecting|outreach|fundraising)\b/,'a lead takes several follow-ups'],
   [/\b(research|experiments?|analysis|analytics|datasets?|sql)\b/,'an answer takes several rounds of analysis'],
   [/\b(design|prototyp\w*|iterat\w*|feedback|revisions?)\b/,'a design needs several rounds of revisions'],
   [/\b(deadlines?|milestones?|deliverables?|projects?|targets?|long hours|pressure|demanding|fast paced|problem solving|solve problems|goals?|persistence|resilien\w*|persever\w*|determination|disciplined?|consisten\w*|long term|challeng\w*)\b/,'a setback puts a deadline at risk']
  ]
 },
 {
  activity:/\b(crochet\w*|knit\w*|sewing|cutting hair|haircutting|origami|baking|photograph\w*|drawing|illustration|meticulous|observant)\b/,
  strength:'attention to detail',
  tasks:[
   [/\b(testing|quality|inspection|qa|debug\w*|bugs?|code review)\b/,'checking work for small errors'],
   [/\b(data|analysis|analytics|reports?|finance|accounting|excel|sql|records?|research)\b/,'checking figures for inconsistencies'],
   [/\b(design|layouts?|ui|ux|visuals?|editing|proofread\w*|content)\b/,'reviewing work before publication'],
   [/\b(precision|accuracy|accurate|attention to detail|detail oriented|meticulous|careful\w*)\b/,'checking work before a handoff']
  ]
 },
 {
  activity:/\b(football|soccer|basketball|volleyball|netball|hockey|rugby|team sports?|choir|orchestra|band|collaborative)\b/,
  strength:'teamwork',
  tasks:[[/\b(teams?|teamwork|collaborat\w*|coordinat\w*|cross functional|partners?|work together)\b/,'coordinating shared tasks']]
 },
 {
  activity:/\b(coach\w*|teach\w*|tutor\w*|mentor\w*|public speaking|debat\w*|writing|blogging|storytelling|theatre|podcast\w*|outgoing)\b/,
  strength:'clear communication',
  tasks:[
   [/\b(clients?|customers?|users?|service|support)\b/,'explaining a solution to a customer'],
   [/\b(communicat\w*|present\w*|explain\w*|stakeholders?|training|document\w*|teams?)\b/,'explaining complex ideas to others']
  ]
 },
 {
  activity:/\b(chess|puzzles?|gaming|strategy games|fixing|problem solver|analytical|curious|resourceful)\b/,
  strength:'problem solving',
  tasks:[[/\b(problem solving|solv\w*|analys\w*|analyz\w*|analytics|research|engineering|debug\w*|troubleshoot\w*|strategy)\b/,'breaking a complex problem into smaller steps']]
 },
 {
  activity:/\b(creative|creativity|art|paint\w*|illustration|photography|music|video editing|imaginative)\b/,
  strength:'creative thinking',
  tasks:[[/\b(design|ideas?|innovat\w*|brainstorm\w*|marketing|campaigns?|content|creative|creativity)\b/,'coming up with fresh ideas for a brief']]
 },
 {
  activity:/\b(empathetic|empathy|caring|volunteering|mentoring|patient|tutoring|coaching)\b/,
  strength:'empathy',
  tasks:[[/\b(customers?|clients?|user research|interviews?|patients?|students?|support)\b/,'listening to someone describe a problem']]
 },
 {
  activity:/\b(learning|reading|curious|self taught|adaptable|flexible|travel\w*)\b/,
  strength:'adaptability',
  tasks:[[/\b(learn\w*|fast paced|changing|adapt\w*|new tools|new technologies)\b/,'getting up to speed with new tools or methods']]
 },
 {
  activity:/\b(leadership|leader|captain|coaching|mentoring|teaching|organising|organizing)\b/,
  strength:'leadership',
  tasks:[[/\b(lead|leading|managing|supervis\w*|mentor\w*|guid\w*|delegat\w*)\b/,'guiding others towards a shared goal']]
 },
 {
  activity:/\b(event planning|organis\w*|organiz\w*|planning|cooking|time management|methodical)\b/,
  strength:'time management',
  tasks:[[/\b(deadlines?|schedul\w*|prioriti\w*|projects?|events?|multitask\w*)\b/,'several deadlines overlap']]
 }
];

function matchSkills(persona,job){
 if(!persona?.items?.length||!job)return persona;
 const prepare=s=>({original:s.trim(),text:normalise(s)});
 const skills=String(job.skills||'').split(/[,;\n]/).map(prepare);
 const lines=String(job.description||'').split(/(?<=[.!?])\s+|[\n•]+/).map(prepare);
 const context=[...skills,...lines]
  .filter(({text})=>!/(?:^no .* required$|\bnot (?:needed|required|necessary)\b)/.test(text))
  .map(entry=>entry.text).join(' ').trim();
 if(!skills.some(s=>s.text)&&!lines.some(s=>s.text))return persona;
 function explain(item){
  if(item.mood)return null;
  const label=normalise(item.t==='say'?item.lang:item.label);
  if(!label)return null;
  // Some generated labels add a qualifier to a programming language.
  const name=skillKey(label);
  const terms=aliases.find(group=>group.includes(name))||[name];
  const matches=entry=>terms.some(term=>mentions(entry.text,term));
  const skill=skills.find(matches)?.original;
  if(skill)return {type:'direct',why:skill.length<=48?'The opening lists “'+skill+'” as a skill.':'Listed in the skills for this opening.'};
  const line=lines.find(matches)?.original;
  if(line)return {type:'direct',why:line.length<=105?'“'+line+'”':'Mentioned in the job description.'};
  if(item.t!=='icon'||/^running (?:a|an|the|tests?|campaigns?|operations|events?|meetings?)\b/.test(label))return null;
  for(const {activity,strength,tasks} of connections){
   if(!activity.test(label))continue;
   const task=tasks.find(([pattern])=>pattern.test(context));
   if(task){
    const subject=label==='running'?'Running can build ':'This may reflect ';
    return {type:'transfer',why:subject+strength+', which helps when '+task[1]+'.'}
   }
  }
  return null
 }
 return {...persona,items:persona.items.map(item=>({...item,match:explain(item)}))}
}
// Job-seeker comparison only. A possible transferable strength is not a
// confirmed skill. Count each distinct requirement once, including aliases.
function skillKey(value){
 const label=normalise(value).replace(/^(python|java|javascript|typescript|sql|c\+\+|c#) (?:programming|development|coding|queries)$/,'$1');
 return aliases.find(group=>group.includes(label))?.[0]||label
}
matchSkills.skillKey=skillKey;
matchSkills.coverage=function(persona,job){
 const items=(persona?.items||[]).filter(it=>!it.mood);
 const known=new Map();
 for(const item of items){
  const key=skillKey(item.t==='say'?item.lang:item.label);
  if(key)known.set(key,item)
 }
 const listed=new Map();
 for(const label of String(job.skills||'').split(/[,;\n]/)){
  const key=skillKey(label);
  if(key&&!listed.has(key))listed.set(key,label.trim())
 }
 const byDescription=!listed.size;
 const total=listed.size||known.size;
 let matched;
 if(byDescription){
  const view=matchSkills({items:[...known.values()]},job);
  matched=view.items.filter(it=>it.match?.type==='direct').map(it=>it.lang||it.label)
 }else{
  matched=[...listed].filter(([key])=>known.has(key)).map(([,label])=>label)
 }
 return {total,matched,byDescription,percent:total?Math.round(100*matched.length/total):null}
};
if(typeof module!=='undefined')module.exports=matchSkills;
else window.matchSkills=matchSkills;
})();
