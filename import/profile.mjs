// Keep extraction deterministic. Unknown sections should not become projects or jobs.
const sections = {
  skills: 'skills|top skills|technical skills|core competencies|skills & tools|skills and interests|hard skills|tools|key skills|technologies',
  languages: 'languages|spoken languages',
  traits: 'personality(?: traits)?|traits|strengths|soft skills',
  edu: 'education(?: & training)?|academic background|qualifications',
  roles: '(?:(?:professional|work|employment|relevant|internship) )?experience[s]?|employment history|work history|professional background|career history',
  projects: '(?:(?:personal|academic|selected|key|featured) )?projects?|project experience|portfolio',
  awards: 'awards?|honou?rs(?: & awards)?|achievements|certifications|awards & achievements',
  about: 'about(?: me)?|(?:professional )?summary|profile|objective',
  other: 'contact(?: information)?|references|interests|volunteering|publications|activities|additional information'
};
const headings = Object.entries(sections).map(([key, pattern]) =>
  [key, new RegExp('^(?:' + pattern + ')(?:$|\\s*:\\s*(.*)$)', 'i')]);
const years = /\b(?:19|20)\d{2}\b|\b(?:present|current|now)\b/gi;
const list = text => text.split(/[,;•|·\n]+/).map(s => s.trim()).filter(Boolean);
const key = text => text.trim().toLowerCase();
function unique(values) {
  const seen = new Set();
  return values.filter(v => v && !seen.has(key(v)) && seen.add(key(v)));
}
function dates(line) {
  const found = line.match(years) || [];
  return {from: /^\d/.test(found[0]) ? found[0] : '', to: found[1] ? (/^\d/.test(found[1]) ? found[1] : 'Present') : ''};
}
const stripDates = s => s
  .replace(/^(?:19|20)\d{2}\s*[-–—]\s*(?:\d{4}|present|current|now)\s*[|,:·–—-]?\s*/i, '')
  .replace(/[\s,|(·–—-]*(?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+)?\b(?:19|20)\d{2}\b.*$/i, '').trim();
const splitTitle = s => s.split(/\s*(?:[|·–—]|\s[-@]\s|\sat\s|,)\s*/i);
const schoolPattern = /\b(university|college|school|polytechnic|institute|academy|NUS|NTU|SMU|SUTD|SIT|ITE)\b/i;
export function schoolType(s) {
  if (/primary/i.test(s)) return 'primary';
  if (/secondary|high school/i.test(s)) return 'secondary';
  if (/junior college/i.test(s)) return 'jc';
  if (/polytechnic/i.test(s)) return 'poly';
  if (/\bITE\b/i.test(s)) return 'ite';
  return 'uni';
}
function timeline(lines, education, linkedIn) {
  // Group multiline entries around their date lines. LinkedIn lists company before title.
  const groups = [];
  let group = [], dated = false;
  for (const line of lines) {
    const date = dates(line).from;
    if (group.length && ((dated && date && stripDates(line)) ||
        (!education && !date && !dated && [line, group[0]].every(s => /\s+at\s+|[|]/i.test(s))) ||
        (education && schoolPattern.test(line) && group.some(v => schoolPattern.test(v))))) {
      groups.push(group);
      group = [];
      dated = false;
    }
    if (dated && date && !stripDates(line) && !education) {
      const tail = group.splice(Math.max(1, group.length - (linkedIn ? 2 : 1)));
      groups.push(group);
      group = tail;
    }
    group.push(line);
    dated ||= !!date;
  }
  if (group.length) groups.push(group);
  return groups.map(lines => {
    const range = dates(lines.join(' '));
    const parts = lines.map(stripDates).filter(Boolean);
    const heading = parts.shift() || '';
    const first = heading.includes('|') ? heading.split(/\s*\|\s*/) : splitTitle(heading);
    if (education) {
      const all = first.concat(parts);
      const school = all.splice(Math.max(0, all.findIndex(s => schoolPattern.test(s))), 1)[0];
      return {school, type:schoolType(school), course:all.join(', '), ...range};
    }
    let role = first.shift(), org = first.join(', ');
    if (!org && parts.length && !dates(lines[0]).from) {
      org = parts.shift();
      if (linkedIn) [role, org] = [org, role];
    }
    return {role, org, desc:parts.join(' '), castle:'work', ...range};
  }).filter(item => item.school || item.role);
}
function projects(lines) {
  const out = [];
  for (const line of lines) {
    if (out.length && /^(built|designed|created|developed|led|implemented|a |an |using |managed|launched|worked )/i.test(line)) {
      out.at(-1).summary = (out.at(-1).summary + ' ' + line).trim();
      continue;
    }
    const [title, ...detail] = line.split(/\s*(?:[:|–—]|\s-\s)\s*/);
    if (title) out.push({title, summary:detail.join(' · '), where:'', badge:'', img:''});
  }
  return out;
}

export function parse(text) {
  const lines = text.split(/\r?\n/).map(s => s.replace(/\s+/g,' ').replace(/^[•▪●*-]\s*/, '').trim())
    .filter(s => s && !/^page \d+ of \d+$/i.test(s));
  const data = {header:[]};
  let section = 'header';
  for (let line of lines) {
    for (const [id, pattern] of headings) {
      const match = line.match(pattern);
      if (!match) continue;
      section = id;
      line = match[1] || '';
      break;
    }
    if (/[\w.+-]@[\w-]|linkedin\.com\/in\//i.test(line) && !['header','about'].includes(section)) continue;
    if (line) (data[section] ||= []).push(line.slice(0,800));
  }
  const linkedin = text.match(/(?<![\w.])(?:www\.|[a-z]{2}\.)?linkedin\.com\/in\/[\p{L}\p{N}_-]{1,100}(?=\/|\s|[?#)]|$)/iu)?.[0];
  const email = text.match(/[\w.+-]{1,64}@[\w.-]{1,190}\.[a-z]{2,}/i)?.[0];
  const name = data.header.map(s => s.split(/[|•]|\s+[-–—]\s+/)[0].replace(/^name:\s*/i,'').trim()).find(s =>
    /^[\p{L}\p{M} .'’,-]{2,70}$/u.test(s) && !/^(resume|résumé|curriculum vitae|cv|linkedin|home|my network|jobs|messaging|notifications)$/i.test(s));
  const edu = timeline(data.edu || [], true).sort((a,b) => a.from.localeCompare(b.from));
  const roles = timeline(data.roles || [], false, /^Top Skills$/im.test(text) || (!!linkedin && /^Contact$/im.test(text)));
  const latest = edu.at(-1);
  const skills = list((data.skills || []).join('\n')).map(s => s.replace(/^[^:]+:\s*/, ''));
  if (!skills.length) skills.push(...text.match(/\b(?:Python|JavaScript|TypeScript|SQL|Java|React|Figma|Photoshop|Excel|Tableau|Power BI|UI\/UX|graphic design|project management|data analysis|public speaking|marketing|photography|writing|illustration)\b/gi) || []);
  const traits = list((data.traits || []).join('\n'));
  traits.push(...(data.about || []).join(' ').match(/\b(?:creative|curious|optimistic|analytical|empathetic|adaptable|collaborative|organised|organized|detail-oriented|proactive|patient|resourceful)\b/gi) || []);
  const languages = list((data.languages || []).join('\n')).map(s => s.replace(/\s*\(.+?\)$/, ''));
  const field = [
    ['Design', /design|figma|illustration/i], ['Sport', /sport|athlet/i],
    ['Tech', /computer|software|python|engineering|developer|javascript|sql/i],
    ['Science', /science|biology|chemistry|physics/i], ['Business', /business|marketing|finance|accounting/i]
  ].find(([,re]) => re.test([latest?.course,roles[0]?.role,...skills].join(' ')))?.[0];
  return {name,email,linkedin,course:latest?.course,level:latest?.school,field,edu,roles,
    skills:unique(skills).join('\n'), languages:unique(languages).join(', '), traits:unique(traits).join(', '),
    projects:projects(data.projects || []), awards:(data.awards || []).map(title => ({title,castle:'cover'}))};
}

const labels = {name:'Full name',course:'Course',level:'School',field:'Suggested field',
  skills:'Skills',languages:'Languages',traits:'Personality',edu:'Education',
  roles:'Experience',projects:'Project',awards:'Award',email:'Public email',linkedin:'Public LinkedIn link'};
const identity = {
  edu: e => [e.school,e.course,e.from],
  roles: r => [r.role,r.org,r.from],
  projects: j => [j.title],
  awards: a => [a.title]
};
export function suggestions(draft, data) {
  const rows = [];
  for (const [id,label] of Object.entries(labels)) {
    const value = data[id];
    if (!value) continue;
    if (identity[id]) {
      const signature = item => key(identity[id](item).join('|'));
      const seen = new Set(draft[id].map(signature));
      const limit = id==='edu' ? 14 : 30;
      for (const item of value) {
        if (seen.has(signature(item))) continue;
        seen.add(signature(item));
        const display = [item.school,item.course,item.role,item.org,item.title,
          [item.from,item.to].filter(Boolean).join(' – '),item.desc,item.summary].filter(Boolean).join(' · ');
        rows.push({id,label,value:item,display,checked:true,limit});
      }
    } else if (['skills','languages','traits'].includes(id)) {
      const old = new Set(list(draft[id]).map(key));
      const add = list(value).filter(v => !old.has(key(v)));
      if (add.length) rows.push({id,label,value:add,display:add.join(', '),checked:true});
    } else if (value !== draft[id]) {
      const contact = id==='linkedin' || id==='email';
      const previous = draft[id] && (id!=='field' || draft.field!=='Tech' || draft.name || draft.course);
      rows.push({id,label,value,display:value,checked:!previous && !contact,previous:previous ? draft[id] : ''});
    }
  }
  return rows;
}

export function merge(draft, selected) {
  const result = structuredClone(draft);
  const newRoles = [];
  for (const {id,value,limit} of selected) {
    if (identity[id]) {
      if (id==='edu') result.edu = result.edu.filter(e => e.school || e.course || e.from || e.to ||
        [...result.roles,...result.awards].some(r => r.castle?.endsWith(':'+e.cid)));
      if (id==='roles') result.roles = result.roles.filter(r => r.role || r.org || r.desc || r.from || r.to || r.castle!=='cover');
      if (result[id].length >= limit) throw Error('Too many entries. Select fewer rows for ' + labels[id] + '.');
      const item=id==='edu' ? {...value,cid:crypto.randomUUID()} : {...value};
      result[id].push(item);
      if(id==='roles') newRoles.push(item);
    } else if (Array.isArray(value)) {
      result[id] = [draft[id].trim(),...value].filter(Boolean).join(id==='skills' ? '\n' : ', ');
    } else result[id] = value;
  }
  for (const r of newRoles) {
    const schools=result.edu.filter(e=>e.school && +e.from && +e.to && +r.from>=+e.from && +r.to && +r.to<=+e.to);
    if (schools.length===1) r.castle='school:'+schools[0].cid;
  }
  if (selected.some(row => row.id==='edu')) result.edu.sort((a,b) => Number(a.from||0)-Number(b.from||0));
  return result;
}
