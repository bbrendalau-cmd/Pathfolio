// Each overview uses the same records as its source page. No additional profile fetches.
window.Overview=(()=>{
 const page=document.getElementById('overview');
 const find=s=>page.querySelector(s);
 let last=null;
 function close(){
  if(!page.open)return;
  page.close();page.oncancel=page.onclick=null;page.replaceChildren()
 }
 function show({entries,path,status,esc,faceHTML,hydrate,jobTitle,choose}){
  close();
  const jobs=path==='jobs',review=path.startsWith('review/');
  const title=jobs?'Job menu':review?'Applicants':'Candidates';
  const back=jobs?'Find jobs':review?'Review':'Discover';
  const category=p=>jobs?p.type:review?status(p):p.field;
  const groups=['All',...new Set(entries.map(category).filter(Boolean))];
  const text=p=>jobs?[p.title,p.company,p.description,p.skills,p.type,status(p)]:
   [p.name,p.field,p.course,p.level,p.skills,status(p),...(p.exp||p.roles||[]).flatMap(e=>[e.role,e.org]),...(p.projects||[]).map(v=>v.title)];
  const items=entries.map((p,i)=>({p,i,search:text(p).join(' ').toLowerCase()}));
  const state=last?.path===path?last:{path,term:'',group:'All',scroll:0};
  if(!groups.includes(state.group))state.group='All';
  const sauce=`<svg viewBox="0 0 320 40" preserveAspectRatio="none" aria-hidden="true">
    <path d="M7 24 Q17 2 33 18 T61 18 T89 18 T117 18 T145 18 T173 18 T201 18 T229 18 T257 18 T285 18 Q298 33 313 16"/>
    </svg>`;
  function role(j,i){
   const flag=status(j),match=j.coverage;
   return `<article class="ov-tray">
    <div class="ov-meta"><span>№ ${String(i+1).padStart(2,'0')} · ${esc(j.type)}</span>
     ${flag?`<b>${esc(flag)}</b>`:match?`<b>${match.percent}% ${match.sample?'sample ':''}match</b>`:''}</div>
    <button class="ov-course" data-pick="${i}" aria-label="View ${esc(j.title)} at ${esc(j.company)}">
     <span class="ov-dog"><span class="ov-sausage">${sauce}</span><strong>${esc(j.title)}</strong></span>
     <span class="ov-company">${esc(j.company)} ↗</span>
    </button>
    <button class="ov-action" data-pick="${i}" data-action="demo">▶ &nbsp;Try role demo</button>
   </article>`
  }
  function candidate(p,i){
   const flag=status(p),experience=(p.exp||p.roles||[])[0];
   const portrait=p.hero?.kind==='img'&&p.hero.src?`<img src="${esc(p.hero.src)}" alt="" loading="lazy">`:p.hero?faceHTML(p):`<span class="ov-initial">${esc(p.name?.slice(0,1))}</span>`;
   const summary=[p.course,p.level].filter(Boolean).join(' · ')||[experience?.role,experience?.org].filter(Boolean).join(' · ')||p.field;
   return `<article class="ov-person">
    <button class="ov-profile" data-pick="${i}">
     <span class="ov-portrait">${portrait}<span class="ov-tag">${esc(p.field||'Student')}</span>${flag?`<span class="ov-flag">${esc(flag)}</span>`:''}</span>
     <strong>${esc(p.name)} ↗</strong><span class="ov-description">${esc(summary)}</span>
    </button>
    <div class="ov-person-foot"><small>${p.sample?'Sample · ':''}${p.projects?.length||0} project${p.projects?.length===1?'':'s'}</small>
     <button class="ov-action" data-action="journey" data-pick="${i}">Journey ↗</button></div>
   </article>`
  }
  page.className=jobs?'ov-jobs':'ov-people';
  page.innerHTML=`<div class="ov-awning"></div>
   <div class="ov-content">
    <header><button class="ov-close" data-exit>← <span>${back}</span></button>
    <h1 id="overview-title">${title}</h1>
    <span class="ov-count" role="status"></span></header>
    ${review?`<p class="ov-subtitle">${esc(jobTitle)}</p>`:''}
    <div class="ov-tools"><div role="group" aria-label="Filter by ${jobs?'employment type':review?'review status':'field'}">
    ${groups.map((v,i)=>`<button data-group="${i}">${esc(v)}</button>`).join('')}</div>
    <input type="search" aria-label="Search ${title}" placeholder="${jobs?'Job, company or skill':'Name, course or project'}" value="${esc(state.term)}"></div>
    <div class="ov-grid"></div>
   </div>`;
  const grid=find('.ov-grid');
  function render(){
   const rows=items.filter(({p,search})=>(state.group==='All'||category(p)===state.group)&&search.includes(state.term.trim().toLowerCase()));
   page.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(groups[b.dataset.group]===state.group)));
   find('.ov-count').textContent=rows.length+' / '+entries.length;
   grid.innerHTML=rows.map(({p,i})=>jobs?role(p,i):candidate(p,i)).join('')||
    `<p class="ov-none">${!entries.length?'Nothing here yet.':'No matches. <button class="ov-action" data-clear>Clear filters</button>'}</p>`;
   if(!jobs)hydrate(grid)
  }
  function leave(keep){
   last=keep?{...state,scroll:page.scrollTop}:null;
   close();
   history.replaceState(null,'','#'+path)
  }
  page.oncancel=e=>{e.preventDefault();leave(false)};
  page.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if('exit' in d)return leave(false);
   if('clear' in d){state.group='All';find('input').value=state.term='';render();find('input').focus()}
   if('group' in d){state.group=groups[d.group];render()}
   if('pick' in d){leave(true);choose(entries[d.pick],d.action)}
  };
  find('input').oninput=e=>{state.term=e.target.value;render()};
  render();page.showModal();page.scrollTop=state.scroll
 }
 return {show,close}
})();
