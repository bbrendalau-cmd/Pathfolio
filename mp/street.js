// The dialog sits over the job description. Practice never writes to the application.
window.RoleStreet=(()=>{
 const dialog=document.getElementById('street');
 const escape=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const by=s=>dialog.querySelector(s);
 let world=null,layout;
 function close(){
  if(!dialog.open)return;
  if(layout)layout.onchange=null;
  world?.dispose();world=null;
  dialog.close();dialog.replaceChildren();dialog.onclick=dialog.oncancel=null
 }
 function open(job,store,onBack){
  close();
  const tasks=StreetTasks.tasks(job),key='street-v1-'+job.id;
  const saved=store?.get(key,[]);
  const done=new Set(tasks.map((_,i)=>i).filter(i=>Array.isArray(saved)&&saved.includes(i)));
  let current=-1,round=0,deck=[],complete=false,listing=false;
  dialog.className='street';
  dialog.innerHTML=`<div class="st-stage" aria-hidden="true"></div>
    <div class="st-signs">${tasks.map((t,i)=>`<button data-station="${i}" title="${escape(t.name)}"><b>${i+1}</b><span>${escape(t.name)}</span></button>`).join('')}</div>
    <div class="st-head">
     <div class="st-id"><button data-act="back" aria-label="${store?'Back to jobs':'Back to job editor'}">←</button>
      <div><small>${store?'Role preview':'Employer preview'} · ${escape(job.company)}</small><h1 id="st-title">${escape(job.title)}</h1></div>
     </div>
     <div class="st-tools"><strong aria-live="polite"></strong><button data-act="details">${store?'Role details ↗':'Edit job ↗'}</button></div>
    </div>
    <div class="st-foot">
     <button data-act="list">☷ &nbsp; Stations</button>
     <div class="st-intro"><span>Pick a station to try the work</span><button class="st-go" data-act="start"></button></div>
     <div class="st-zoom"><button aria-label="Zoom out" data-act="out">−</button><button aria-label="Fit town" data-act="fit">⌖</button><button aria-label="Zoom in" data-act="in">+</button></div>
    </div>
    <section class="st-panel" aria-label="Activity" hidden></section>`;
  const panel=by('.st-panel'),pins=Array.from(dialog.querySelectorAll('[data-station]'));
  function next(){return tasks.findIndex((_,i)=>!done.has(i))}
  function progress(){
   pins.forEach((b,i)=>{
    b.classList.toggle('earned',done.has(i));b.firstElementChild.textContent=done.has(i)?'✓':i+1;
    b.setAttribute('aria-label',(i+1)+'. '+tasks[i].name+(done.has(i)?', complete':''))
   });
   by('.st-tools strong').innerHTML=`<span aria-hidden="true">★</span> ${done.size} / ${tasks.length}`;
   by('.st-go').textContent=next()<0?'All done · Replay ↻':done.size?'Continue shift →':'Start shift →'
  }
  function show(content){
   panel.hidden=false;
   dialog.classList.add('st-playing');
   panel.innerHTML=`<button class="st-return" data-act="map">← ${world?'Town map':listing?'Role details':'Stations'}</button>${content}
    <small class="st-privacy">Practice only · ${store?'Your answers stay on this device':'Sample candidate experience'}</small>`;
   panel.scrollTop=0;panel.querySelector('h2').focus({preventScroll:true})
  }
  function map(){
   if(!world)return listing?close():list();
   current=-1;listing=false;panel.hidden=true;dialog.classList.remove('st-playing');
   world.focus(-1);by('.st-go').focus({preventScroll:true})
  }
  function list(){
   current=-1;listing=true;
   show(`<h2 tabindex="-1">Stations</h2><div class="st-options">${tasks.map((t,i)=>`<button data-place="${i}">${done.has(i)?'✓':i+1+'.'} &nbsp;${escape(t.name)} →</button>`).join('')}</div>`);
   world?.focus(-1)
  }
  function shuffle(count){
   const a=Array.from({length:count},(_,i)=>i);
   for(let k=count-1;k>0;k--){
    const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]
   }
   return a
  }
  function start(i){
   current=i;round=0;complete=listing=false;
   const t=tasks[i];
   if(t.steps){
    deck=shuffle(t.steps.length);
    if(t.kind==='order'&&deck.every((a,i)=>a===i))deck.push(deck.shift())
   }
   play();world?.focus(i)
  }
  function play(){
   world?.teach(current,tasks[current],round,false);
   const t=tasks[current],live=t.kind==='live',order=t.kind==='order',r=t.rounds?.[round];
   const options=live?r.slice(2,4):t.steps;
   if(live)deck=shuffle(2);
   const context=live?`${round?`<p class="st-result">✓ ${escape(t.rounds[round-1][4])}</p>`:''}
      <div class="st-message"><b>${escape(r[0])}</b><p>${escape(r[1])}</p></div>`:
    `<h3>${escape(t.question)}</h3>${order?`<ol>${t.steps.slice(0,round).map(v=>`<li>${escape(v)}</li>`).join('')}</ol>`:''}`;
   const label=live?'Live · '+(round+1)+' / '+t.rounds.length:order?'Step '+(round+1)+' of '+options.length:'Choose your response';
   show(`<small>Station ${current+1} &nbsp; / &nbsp; ${label}</small>
    <h2 tabindex="-1">${escape(t.name)}</h2><p>${escape(t.brief)}</p>${context}
    <div class="st-options">${deck.filter(i=>!order||i>=round).map(i=>`<button data-reply="${i}">${escape(options[i])}</button>`).join('')}</div>
    <div role="status" class="st-hint"></div>`)
  }
  function practice(type){
   if(type==='email')return `<div class="st-practice"><h3>Test your lesson</h3>
    <p>Send a sample email through the simulated workflow.</p>
    <div class="st-options"><button data-sample="Returns">“My mug arrived broken.”</button>
    <button data-sample="Delivery">“Can I track my parcel?”</button>
    <button data-sample="Review">“Can someone help?”</button></div>
    <output aria-live="polite"></output></div>`;
   if(type==='stock')return `<div class="st-practice"><h3>Test the stock rule</h3>
    <label>Flag quantities below <b id="st-threshold">10</b>
     <input type="range" min="5" max="18" value="10" aria-label="Stock threshold"></label>
    <output aria-live="polite"></output></div>`;
   return ''
  }
  function reply(b){
   if(complete)return;
   const t=tasks[current],order=t.kind==='order',live=t.kind==='live';
   if(Number(b.dataset.reply)!==(order?round:0)){
    b.classList.add('st-wrong');
    const hint=by('.st-hint');
    hint.textContent=order?'One step comes before this. Try another action.':live?'Think about what this learner needs next. Try again.':'Take another look at the goal and try a different response.';
    hint.scrollIntoView({block:'nearest'});return
   }
   round++;
   if((order&&round<t.steps.length)||(live&&round<t.rounds.length))return play();
   complete=true;world?.teach(current,t,round,true);done.add(current);store?.set(key,[...done]);progress();
   show(`<div class="st-star">★</div><small>${next()<0?'Shift complete':'Station complete'}</small>
    <h2 tabindex="-1">${escape(t.name)}</h2>
    ${order?`<ol>${t.steps.map(v=>`<li>${escape(v)}</li>`).join('')}</ol>`:live?`<p class="st-result">${escape(t.rounds[round-1][4])}</p>`:''}
    ${practice(t.sandbox)||`<p>${escape(t.feedback)}</p>`}<button class="st-go" data-act="${next()<0?'details':'start'}">${next()<0?(store?'View role details':'Back to editor'):'Next · '+escape(tasks[next()].name)} →</button>`);
   const slider=by('.st-practice input');
   if(slider){
    slider.oninput=()=>{
     by('#st-threshold').textContent=slider.value;
     by('.st-practice output').textContent=[8,10,14].map(n=>n+' units · '+(n<Number(slider.value)?'Flag for restock':'In stock')).join('\n')
    };
    slider.oninput()
   }
   by('.st-practice')?.scrollIntoView({block:'nearest'})
  }
  dialog.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const d=b.dataset;
   if(d.station!=null||d.place!=null)return start(Number(d.station??d.place));
   if(d.reply!=null)return reply(b);
   if(d.sample){
    const sample={Returns:'Damaged item → Returns queue',Delivery:'Tracking request → Delivery queue',Review:'Unclear request → Human review'};
    panel.querySelectorAll('[data-sample]').forEach(v=>v.setAttribute('aria-pressed',String(v===b)));
    const result=by('.st-practice output');result.textContent=sample[d.sample];
    result.scrollIntoView({block:'nearest'});return
   }
   switch(d.act){
    case 'details':return close();
    case 'back':close();return onBack?.();
    case 'start':
     if(next()===-1){done.clear();store?.set(key,[]);progress()}
     return start(next());
    case 'list':return list();
    case 'map':return map();
    case 'in':case 'out':case 'fit':return world?.zoom({in:.8,out:1.25,fit:1}[d.act])
   }
  };
  dialog.oncancel=e=>{e.preventDefault();if(panel.hidden)close();else map()};
  progress();dialog.showModal();
  function mount(){
   world?.dispose();world=null;
   try{
    world=streetWorld(by('.st-stage'),pins,start);
    if(current>=0){world.focus(current);world.teach(current,tasks[current],round,complete)}
   }
  catch(e){console.warn('Using the station list',e);dialog.classList.add('st-flat');list()}
  }
  mount();
  layout=matchMedia('(max-aspect-ratio: 20/27)');
  if(world)layout.onchange=mount;
  if(world)by('.st-go').focus({preventScroll:true})
 }
 return {open,close}
})();

// Only an explicit Generate click sends text to the server.
RoleStreet.editor=function(form,api){
 const find=s=>form.querySelector(s);
 const note=find('#st-status'),upload=find('#st-file'),generate=find('#st-generate');
 const fields=()=>Object.fromEntries(new FormData(form));
 const getBrief=()=>{
  const {title,skills,description}=fields();
  return {title:title.trim(),skills:skills.trim(),description:description.trim()}
 };
 const ready=()=>{
  const b=getBrief();
  if(!b.title||!b.description){note.textContent='Enter a job title and description first.';return false}
  return true
 };
 function invalidate(){
  if(form.stations)note.textContent='The job changed. Preview the local version or regenerate the exercises.';
  else note.textContent='';
  form.stations=undefined
 }
 form.addEventListener('input',e=>{
  if(['title','description','skills'].includes(e.target.name))invalidate()
 });
 upload.onchange=async()=>{
  const file=upload.files[0];if(!file)return;
  upload.value='';
  if(!/\.(txt|md)$/i.test(file.name)||file.size>13000){
   note.textContent='Choose a .txt or .md file with up to 3,000 characters.';return
  }
  try{
   const value=(await file.text()).trim();
   if(!value||value.length>3000||value.includes('\0'))throw Error();
   const target=form.elements.description;
   if(target.value.trim()&&!confirm('Replace the current job description with this file?'))return;
   target.value=value;invalidate();note.textContent='Imported. Review the description above before generating.'
  }catch{note.textContent='Use a plain text description between 1 and 3,000 characters.'}
 };
 function preview(){
  if(!ready())return;
  RoleStreet.open({...fields(),...getBrief(),stations:form.stations})
 }
 find('#st-preview').onclick=preview;
 generate.onclick=async()=>{
  if(!ready()||form.generating)return;
  const brief=getBrief(),submit=find('.jobFoot .solid');
  form.generating=submit.disabled=generate.disabled=true;
  note.textContent='Designing practice stations…';
  try{
   if(!(await api('session')).street)throw Error('Restart Pathfolio.command once to enable AI exercises. Local previews are available now.');
   const {stations}=await api('designStreet',{...brief,code:find('#st-code')?.value});
   if(!form.isConnected)return;
   if(JSON.stringify(brief)!==JSON.stringify(getBrief()))throw Error('The brief changed. Generate again to use the new text.');
   form.stations=stations;
   note.textContent=stations.length+' AI stations ready. Review the activities before posting.';
   preview()
  }catch(e){note.textContent=e.message}
  finally{form.generating=submit.disabled=generate.disabled=false}
 }
};
