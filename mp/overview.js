// The gallery only uses records the source page has already loaded.
window.Overview=(()=>{
 const page=document.getElementById('overview');
 const find=s=>page.querySelector(s);
 const pad=n=>String(n).padStart(2,'0');
 const poster=['#994138','#803959','#485b88','#975123','#8e465f','#7a6338','#7b463a','#496775','#326b50','#97432a'];
 const portraits=['#415560','#875264','#76564c','#4d525f','#875943','#3d6458','#605065','#665957'];
 // Columns alternate on the sheet. Each row is measured separately to preserve the toppings.
 const slices=[[55,286],[347,282],[633,292],[928,292],[1223,310]];
 const recipes=['chat','ocbc','kuok','dis','klar','next','team','rws','nvidia','trainer'];
 function recipe(job){
  const n=recipes.indexOf(job.art);
  if(n>=0)return n;
  let hash=0;
  for(const c of String(job.id))hash=(hash*31+c.charCodeAt(0))>>>0;
  return hash%poster.length
 }
 function dog(job){
  const n=recipe(job),[y,height]=slices[Math.floor(n/2)];
  return `<span class="ov-dog" aria-hidden="true" style="aspect-ratio:512/${height};background-position:${n%2*100}% ${100*y/(1536-height)}%"></span>`
 }
 const icons={
  back:'M20 12H4m7-7-7 7 7 7',search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0m-2.4 5.6L22 22',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  list:'M3 6h18M3 12h18M3 18h18',link:'M5 19 19 5M6 5h13v13',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7'
 };
 const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
 let last=null;
 function close(){
  if(!page.open)return;
  page.onscroll=null;
  page.close();page.oncancel=page.onclick=null;page.replaceChildren()
 }
 function show({entries,path,status,esc,faceHTML,hydrate,jobTitle,choose}){
  close();
  const jobs=path==='jobs',review=path.startsWith('review/');
  const title=jobs?'Jobs':review?'Applicants':'Candidates';
  const back=jobs?'Find jobs':review?'Review':'Discover';
  const category=p=>jobs?p.type:review?status(p):p.field;
  const groups=['All',...new Set(entries.map(category).filter(Boolean))];
  const text=p=>jobs?[p.title,p.company,p.description,p.skills,p.type,status(p)]:
   [p.name,p.field,p.course,p.level,p.skills,status(p),...(p.exp||p.roles||[]).flatMap(e=>[e.role,e.org]),...(p.projects||[]).map(v=>v.title)];
  const items=entries.map((p,i)=>({p,i,search:text(p).join(' ').toLowerCase()}));
  const state=last?.path===path?last:{path,term:'',group:'All',scroll:0,list:false};
  if(!groups.includes(state.group))state.group='All';
  const tint=(p,i)=>jobs?poster[recipe(p)]:portraits[p.id==='brenda'?1:i%portraits.length];
  const name=p=>jobs?p.title:p.name;
  const description=p=>jobs?p.company:[p.course,p.level].filter(Boolean).join(' · ')||p.exp?.[0]?.role||p.field;
  const count=p=>`${p.projects?.length||0} project${p.projects?.length===1?'':'s'}`;
  const auxiliary=jobs?'Try role demo':'Journey';
  const action=jobs?'demo':'journey';
  function art(p,featured=false){
   if(jobs)return dog(p);
   if(p.hero?.kind==='img'&&p.hero.src)return `<img class="ov-photo" src="${esc(p.hero.src)}" alt="" ${featured?'':'loading="lazy"'}>`;
   return p.hero?faceHTML(p):`<span class="ov-initial">${esc(p.name?.slice(0,1))}</span>`
  }
  function card({p,i}){
   const flag=status(p),match=p.coverage;
   const info=flag||(jobs?(match?match.percent+'% '+(match.sample?'sample ':'')+'match':p.type):count(p));
   return `<article class="ov-card ${jobs?'ov-tray':'ov-person'}" style="--tone:${tint(p,i)}">
    <button class="${jobs?'ov-course':'ov-profile'} ov-main" data-pick="${i}" aria-label="View ${esc(name(p))}${jobs?' at '+esc(p.company):''}">
     <span class="ov-art">${art(p)}</span>
     <span class="ov-copy"><small>${esc(jobs?p.type:p.field)}${p.sample&&!jobs?' · Sample':''}</small>
     <strong>${esc(name(p))}</strong><span class="ov-description">${esc(description(p))}</span></span>
    </button>
    <div class="ov-badges">
     <button class="ov-action" data-pick="${i}" data-action="${action}" aria-label="${auxiliary} · ${esc(name(p))}"><i aria-hidden="true">${jobs?'▶':'↗'}</i>${jobs?'Try demo':'Journey'}</button>
     <span>${esc(info)}</span>
    </div>
   </article>`
  }
  const ticker=(review?[jobTitle]:groups.slice(1)).filter(Boolean).map(t=>esc(t)).join(' &nbsp; ✦ &nbsp; ');
  page.className=jobs?'ov-jobs':'ov-people';
  page.innerHTML=`<div class="ov-bar">
   <nav aria-label="Overview controls">
    <button data-exit aria-label="Back to ${back}">${icon('back')}<span>${back}</span></button>
    <b>Pathfolio<em>✦</em></b>
    <div><button data-search aria-label="Search ${title}">${icon('search')}</button>
    <button data-layout></button></div>
   </nav>
   ${ticker?`<div class="ov-tape" aria-hidden="true"><div>${`${ticker} &nbsp; ✦ &nbsp; `.repeat(10)}</div></div>`:''}
   </div>
   <div class="ov-content">
    <section class="ov-feature" aria-label="Featured ${title}"></section>
    <div class="ov-tools">
     <h1 id="overview-title">${title}<span class="ov-count" role="status"></span></h1>
     <div class="ov-filters" role="group" aria-label="Filter by ${jobs?'employment type':review?'review status':'field'}">
      ${groups.map((v,i)=>`<button data-group="${i}">${esc(v)}</button>`).join('')}
     </div>
     <label>${icon('search')}<input type="search" aria-label="Search ${title}" placeholder="${jobs?'Job, company or skill':'Name, course or project'}" value="${esc(state.term)}"></label>
    </div>
    ${review?`<p class="ov-subtitle">${esc(jobTitle)}</p>`:''}
    <div class="ov-grid"></div>
   </div>`;
  const grid=find('.ov-grid'),feature=find('.ov-feature'),input=find('input');
  let rows=[];
  function spotlight(step=0){
   feature.hidden=!rows.length;
   if(!rows.length){feature.replaceChildren();return}
   let at=rows.findIndex(row=>row.p.id===state.featured);
   if(at<0)at=Math.max(0,rows.findIndex(({p})=>jobs?p.art==='trainer':p.id==='brenda'));
   at=(at+step+rows.length)%rows.length;
   const {p,i}=rows[at];
   state.featured=p.id;
   const heading=name(p)||'';
   const note=jobs?(p.summary||p.description):description(p);
   const meta=jobs?p.company:[p.field,count(p)].filter(Boolean).join(' · ');
   feature.style.setProperty('--tone',tint(p,i));
   feature.innerHTML=`<div class="ov-lead">
    <div class="ov-visual">${art(p,true)}</div>
    <div class="ov-bio" aria-live="polite">
     <small>${jobs?esc(p.type):review?esc(status(p)):p.sample?'Sample profile':'Featured profile'}</small>
     <h2 class="${heading.length>36?'long':heading.length>16?'medium':''}">${esc(heading)}</h2>
     <b>${esc(meta)}</b>
     <p>${esc(note)}</p>
     <div class="ov-buttons"><button data-pick="${i}">${jobs?'View details':'View profile'} ${icon('link')}</button>
     <button data-pick="${i}" data-action="${action}">${auxiliary} ${icon('link')}</button></div>
    </div>
    ${rows.length>1?`<div class="ov-pager"><button data-shift="-1" aria-label="Previous feature">${icon('prev')}</button>
    <span>${pad(at+1)} / ${pad(rows.length)}</span><button data-shift="1" aria-label="Next feature">${icon('next')}</button></div>`:''}
   </div>
   <button class="ov-poster" data-pick="${i}" data-action="${action}" aria-label="${auxiliary} · ${esc(heading)}">
    <strong>${jobs?'ROLE<br>PLAY':'CAREER<br>PATHS'}</strong>
    <img src="img/overview-star.webp" alt="">
    <span>${jobs?'Try a shift':'Explore the journey'} ${icon('link')}</span>
   </button>`;
   if(!jobs)hydrate(feature);
   if(step)find('[data-shift="'+step+'"]').focus({preventScroll:true})
  }
  function layout(){
   page.classList.toggle('ov-list',state.list);
   const toggle=find('[data-layout]');
   toggle.innerHTML=icon(state.list?'grid':'list');
   toggle.setAttribute('aria-label',state.list?'Grid view':'List view')
  }
  function render(){
   rows=items.filter(({p,search})=>(state.group==='All'||category(p)===state.group)&&search.includes(state.term.trim().toLowerCase()));
   page.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(groups[b.dataset.group]===state.group)));
   find('.ov-count').textContent=pad(rows.length);
   grid.innerHTML=rows.map(card).join('')||
    `<p class="ov-none">${!entries.length?'Nothing here yet.':'No matches. <button class="ov-action" data-clear>Clear filters</button>'}</p>`;
   if(!jobs)hydrate(grid);
   spotlight()
  }
  function leave(keep){
   last=keep?{...state,scroll:page.scrollTop}:null;
   close();history.replaceState(null,'','#'+path)
  }
  page.oncancel=e=>{e.preventDefault();leave(false)};
  page.onscroll=()=>page.classList.toggle('ov-scrolled',page.scrollTop>64);
  page.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if('exit' in d)return leave(false);
   if('search' in d){input.focus({preventScroll:true});input.scrollIntoView({block:'center'});return}
   if('layout' in d){state.list=!state.list;layout();find('.ov-tools').scrollIntoView({block:'start'});return}
   if('shift' in d)return spotlight(Number(d.shift));
   if('clear' in d){state.group='All';input.value=state.term='';render();input.focus()}
   if('group' in d){state.group=groups[d.group];render()}
   if('pick' in d){leave(true);choose(entries[d.pick],d.action)}
  };
  input.oninput=e=>{state.term=e.target.value;render()};
  layout();render();page.showModal();page.scrollTop=state.scroll
 }
 return {show,close}
})();
