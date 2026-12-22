// Convert LinkedIn's visible English sections into editable résumé lines.
export function linkedinText(text) {
  const lines = text.split('\n').map(s=>s.trim()).filter(Boolean);
  if (!lines.length) return '';
  const owner = lines.findIndex(s=>/^(Add section|Add profile section|Enhance profile)$/.test(s));
  const header = lines.slice(0,owner<0 ? 1 : owner);
  const name = header.find(s=>s.includes(' ')&&!/notifications|Skip |Business|My Network/i.test(s)) || header[0];
  const groups = {};
  let group;
  for (const line of lines.slice(Math.max(1,owner))) {
    const heading = line.replace(/\s*\(\d+\)$/,'').toLowerCase();
    if (heading==='profile language') break;
    if (group===groups['selected work'] && group && !/^[•*-]/.test(line)) group=null;
    if (/^(about|education|experience|projects|skills|technical stack|selected work|languages|honors & awards)$/.test(heading)) {
      group = groups[heading] ||= [];
    } else if (/^(activity|featured|connected apps|licenses & certifications|interests|recommendations|volunteering|services|publications|organizations|courses|causes|people you may know)$/.test(heading)) group=null;
    else if (!/^(show all|… more|present|hybrid|remote|on-site|\d+ endorsements?)$/i.test(line)) group?.push(line);
  }
  const out = [name,'About',...(groups.about||[])];
  const skills = [...(groups['technical stack']||[]),...(groups.skills||[]).filter(s=>s.length<70&&!/ at | endorsement| years? /i.test(s))];
  if (skills.length) out.push('Skills',...skills);
  const jobs = groups.experience || [];
  let company='';
  out.push('Experience');
  jobs.forEach((line,i)=>{
    if (/^(full-time|part-time|contract)\s*·/i.test(line)) company=jobs[i-1]||'';
    if (!/^(?:[a-z]{3,9} )?\d{4}\s*[-–—]/i.test(line)||i<2) return;
    const separate = / · (full-time|part-time|contract|internship|self-employed|freelance|temporary)/i.test(jobs[i-1]);
    if (separate) company='';
    const title = company ? jobs[i-1] : jobs[i-2];
    const org = company || jobs[i-1].split(' · ')[0];
    out.push([title,org,line.split(' · ')[0]].join(' | '));
  });
  const school = groups.education || [];
  out.push('Education');
  for (let i=0;i<school.length;i++) {
    if (/^(?:grade|activities and societies):/i.test(school[i])) continue;
    if (i===0 || /university|college|school|polytechnic|institute/i.test(school[i])) {
      out.push(school[i]);
      if (school[i+1]&&!/\d{4}/.test(school[i+1])) out.push(school[++i]);
    } else if (/\d{4}\s*[-–—]/.test(school[i])) out.push(school[i]);
  }
  out.push('Projects',...(groups.projects||[]).filter(s=>!/^([a-z]{3,9} )?\d{4}\s*[-–—]|^associated with/i.test(s)));
  for (const bullet of groups['selected work']||[]) {
    if (!/^[•*-]/.test(bullet)) continue;
    const summary=bullet.slice(1).trim();
    const title=summary.replace(/^(automated|developed|explored|contributed to|built|created|support)\s+(?:a |an )?/i,'')
      .split(/ (?:using|covering|exploring|with|for|proof of concept) |, /i)[0].split(' ').slice(0,8).join(' ');
    out.push(title.charAt(0).toUpperCase()+title.slice(1)+': '+summary);
  }
  for (const id of ['languages','honors & awards']) if (groups[id]) out.push(id,...groups[id]);
  return out.join('\n');
}
