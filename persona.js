/* Pathfolio persona: turns a student's skills, languages and personality into things floating around
   their avatar (props, greetings, a mood badge) plus short notes for employers.
   generate() calls the server; local() is the offline fallback. */
(function(){
const P={};
const ic=(body,bg)=>`<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="${bg}"/>${body}</svg>`;
const S='stroke="#2B2523" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';
P.ICONS={
 scissors:{label:'Scissors',bg:'#F6DCD6',svg:`<circle cx="17" cy="31" r="5" fill="#fff" ${S}/><circle cx="31" cy="31" r="5" fill="#fff" ${S}/><path d="M20 27L33 11M28 27L15 11" fill="none" ${S}/><circle cx="24" cy="20" r="1.6" fill="#2B2523"/>`},
 yarn:{label:'Crochet',bg:'#E7DFF3',svg:`<circle cx="21" cy="27" r="10" fill="#C9B6E8" ${S}/><path d="M13 22c6 1 12 6 15 13M12 29c7-1 13 1 17-3M17 18c2 6 2 13-1 18" fill="none" stroke="#2B2523" stroke-width="1.6" stroke-linecap="round"/><path d="M30 10l7 26" ${S}/><path d="M37 36c1.5 2-1 3.5-2 2" fill="none" ${S}/>`},
 brain:{label:'Creative mind',bg:'#FBE3EA',svg:`<path d="M24 13c-3-4-10-3-10 3-4 1-5 7-2 9-2 4 1 9 6 8 1 4 6 4 6 0V13zM24 13c3-4 10-3 10 3 4 1 5 7 2 9 2 4-1 9-6 8-1 4-6 4-6 0" fill="#F4B6C6" ${S}/><path d="M18 20c2 0 3 2 3 4M30 20c-2 0-3 2-3 4M17 29c2-1 4 0 5 2M31 29c-2-1-4 0-5 2" fill="none" stroke="#2B2523" stroke-width="1.6" stroke-linecap="round"/>`},
 bulb:{label:'Ideas',bg:'#FFF1C9',svg:`<path d="M24 10a10 10 0 0 0-6 18c1 1 2 3 2 5h8c0-2 1-4 2-5a10 10 0 0 0-6-18z" fill="#FFD866" ${S}/><path d="M20 37h8M21 40h6" ${S}/>`},
 smile:{label:'Optimistic',bg:'#FFF1C9',svg:`<circle cx="24" cy="24" r="12" fill="#FFD866" ${S}/><circle cx="19.5" cy="21.5" r="1.6" fill="#2B2523"/><circle cx="28.5" cy="21.5" r="1.6" fill="#2B2523"/><path d="M18.5 27c3 4 8 4 11 0" fill="none" ${S}/>`},
 sun:{label:'Positive energy',bg:'#FFF1C9',svg:`<circle cx="24" cy="24" r="7" fill="#FFD866" ${S}/><path d="M24 9v4M24 35v4M9 24h4M35 24h4M13 13l3 3M32 32l3 3M35 13l-3 3M16 32l-3 3" ${S}/>`},
 heart:{label:'Caring',bg:'#FBE3EA',svg:`<path d="M24 36s-11-6.5-11-14a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 7.5-11 14-11 14z" fill="#F08FA6" ${S}/>`},
 laptop:{label:'Tech',bg:'#E3ECF1',svg:`<rect x="12" y="13" width="24" height="16" rx="2" fill="#fff" ${S}/><path d="M9 33h30l-2 3H11z" fill="#C8D3DA" ${S}/>`},
 code:{label:'Coding',bg:'#E3ECF1',svg:`<path d="M18 17l-7 7 7 7M30 17l7 7-7 7M27 13l-6 22" fill="none" ${S}/>`},
 chart:{label:'Analytics',bg:'#E1EFE6',svg:`<path d="M12 36h24" ${S}/><rect x="14" y="24" width="5" height="12" rx="1" fill="#9FD0B0" ${S}/><rect x="21.5" y="17" width="5" height="19" rx="1" fill="#9FD0B0" ${S}/><rect x="29" y="12" width="5" height="24" rx="1" fill="#9FD0B0" ${S}/>`},
 palette:{label:'Art',bg:'#FBE6D6',svg:`<path d="M24 11c-8 0-13 6-13 12 0 7 6 12 12 12 3 0 3-2 2-4s0-4 3-4h4c3 0 5-2 5-5 0-6-6-11-13-11z" fill="#fff" ${S}/><circle cx="18" cy="22" r="2" fill="#E8735E"/><circle cx="23" cy="17" r="2" fill="#F2C14E"/><circle cx="29" cy="18" r="2" fill="#5E9EB5"/><circle cx="17" cy="28" r="2" fill="#8DB07A"/>`},
 camera:{label:'Photography',bg:'#ECE6DF',svg:`<rect x="10" y="16" width="28" height="18" rx="3" fill="#fff" ${S}/><path d="M18 16l2-4h8l2 4" fill="none" ${S}/><circle cx="24" cy="25" r="5" fill="#C8D3DA" ${S}/>`},
 mic:{label:'Public speaking',bg:'#ECE6DF',svg:`<rect x="19" y="9" width="10" height="17" rx="5" fill="#C9C2BB" ${S}/><path d="M15 23a9 9 0 0 0 18 0M24 32v6M19 38h10" fill="none" ${S}/>`},
 music:{label:'Music',bg:'#E7DFF3',svg:`<path d="M20 33V15l15-4v18" fill="none" ${S}/><circle cx="16" cy="33" r="4" fill="#C9B6E8" ${S}/><circle cx="31" cy="29" r="4" fill="#C9B6E8" ${S}/>`},
 book:{label:'Reading',bg:'#E1EFE6',svg:`<path d="M24 15c-4-3-9-3-12-2v21c3-1 8-1 12 2 4-3 9-3 12-2V13c-3-1-8-1-12 2zM24 15v21" fill="#fff" ${S}/>`},
 pen:{label:'Writing',bg:'#ECE6DF',svg:`<path d="M30 11l7 7-17 17-8 1 1-8z" fill="#F2C14E" ${S}/><path d="M27 14l7 7" ${S}/>`},
 whisk:{label:'Cooking',bg:'#FBE6D6',svg:`<path d="M24 26v12" ${S}/><path d="M24 26c-6-4-6-14 0-16 6 2 6 12 0 16zM24 26c-2-5-2-12 0-16M24 26c2-5 2-12 0-16" fill="#fff" ${S}/>`},
 ball:{label:'Sport',bg:'#E1EFE6',svg:`<circle cx="24" cy="24" r="12" fill="#fff" ${S}/><path d="M24 18l5 3.5-2 6h-6l-2-6z" fill="#2B2523"/><path d="M24 12v6M29 21.5l6-2M27 27.5l3 5M21 27.5l-3 5M19 21.5l-6-2" stroke="#2B2523" stroke-width="1.6"/>`},
 shoe:{label:'Running',bg:'#DDF1EA',svg:`<g ${S}><path d="M9 26l3-11c4 0 5 6 10 3l2-4 8 9c2 2 8 1 8 7v2H14c-5 0-6-2-5-6Z" fill="#75D2AD"/><path d="M9 26h8c4 0 6 3 12 3l11-1v3c0 2-2 3-5 3H13c-4 0-5-3-4-8Z" fill="#fff"/><path d="m25 18-4 3m7 0-4 3" fill="none" stroke-width="1.8"/></g>`},
 dumbbell:{label:'Fitness',bg:'#E3ECF1',svg:`<path d="M17 24h14" ${S}/><rect x="11" y="17" width="6" height="14" rx="2" fill="#C8D3DA" ${S}/><rect x="31" y="17" width="6" height="14" rx="2" fill="#C8D3DA" ${S}/>`},
 plant:{label:'Growth',bg:'#E1EFE6',svg:`<path d="M17 30h14l-2 8H19z" fill="#E8B48A" ${S}/><path d="M24 30V19M24 22c-6 0-9-4-9-8 5 0 9 3 9 8zM24 19c0-5 4-8 9-8 0 4-3 8-9 8" fill="#9FD0B0" ${S}/>`},
 game:{label:'Gaming',bg:'#E7DFF3',svg:`<rect x="9" y="17" width="30" height="16" rx="8" fill="#fff" ${S}/><path d="M16 22v6M13 25h6" ${S}/><circle cx="30" cy="23" r="1.6" fill="#2B2523"/><circle cx="33" cy="27" r="1.6" fill="#2B2523"/>`},
 wrench:{label:'Fixing things',bg:'#ECE6DF',svg:`<path d="M30 12a7 7 0 0 0-8 9L12 31a3 3 0 0 0 4 4l10-10a7 7 0 0 0 9-8l-4 4-4-1-1-4z" fill="#C9C2BB" ${S}/>`},
 flask:{label:'Science',bg:'#E1EFE6',svg:`<path d="M20 11h8M21 11v9l-8 14a2 2 0 0 0 2 3h18a2 2 0 0 0 2-3l-8-14v-9" fill="#fff" ${S}/><path d="M16 30h16l2.5 4.5a1 1 0 0 1-1 1.5h-19a1 1 0 0 1-1-1.5z" fill="#9FD0B0"/>`},
 globe:{label:'Global mindset',bg:'#E3ECF1',svg:`<circle cx="24" cy="24" r="12" fill="#fff" ${S}/><path d="M12 24h24M24 12c4 4 4 20 0 24M24 12c-4 4-4 20 0 24" fill="none" ${S}/>`},
 people:{label:'Teamwork',bg:'#FBE6D6',svg:`<circle cx="18" cy="19" r="4" fill="#fff" ${S}/><circle cx="30" cy="19" r="4" fill="#fff" ${S}/><path d="M10 34c0-5 4-8 8-8s8 3 8 8M22 34c0-5 4-8 8-8s8 3 8 8" fill="#fff" ${S}/>`},
 teach:{label:'Teaching',bg:'#E1EFE6',svg:`<rect x="10" y="12" width="28" height="18" rx="2" fill="#5E8C74" ${S}/><path d="M15 18h10M15 23h14" stroke="#fff" stroke-width="2" stroke-linecap="round"/><path d="M20 30l-3 7M28 30l3 7" ${S}/>`},
 film:{label:'Video',bg:'#ECE6DF',svg:`<rect x="10" y="14" width="22" height="20" rx="3" fill="#fff" ${S}/><path d="M32 21l7-4v14l-7-4z" fill="#C8D3DA" ${S}/>`}
};
const KEYS=Object.keys(P.ICONS);
P.icon=k=>{const i=P.ICONS[k]||P.ICONS.bulb;return ic(i.svg,i.bg)};
// The props preview shows the physical object, while the profile keeps its trait badge.
const drawings={
 lens:'<circle cx="21" cy="21" r="10" fill="#caf2ff"/><path d="M28 28l9 9M16 21q0-4 4-5"/>',
 bowl:'<path d="M10 20h28q-1 12-14 14-13-2-14-14Z" fill="#eab098"/><ellipse cx="24" cy="20" rx="14" ry="4" fill="#fff"/><path d="M19 35h10"/>',
 crane:'<path d="M8 17l8-4 5 11 7-15 1 12 11-5-13 17-10-4-2-12Z" fill="#fff"/><path d="M21 24l6 9 2-12"/>',
 basketball:'<circle cx="24" cy="24" r="13" fill="#ffac70"/><path d="M11 24h26M24 11v26M15 15q11 9 0 18M33 15q-11 9 0 18"/>',
 racket:'<ellipse cx="27" cy="20" rx="9" ry="12" transform="rotate(36 27 20)" fill="#fff"/><path d="M11 38l10-10M21 17l9 8M24 14l9 8M21 23l8-10M24 26l8-10" stroke-width="1.5"/>',
 guitar:'<path d="M14 23c0-7 8-9 12-3s5 12-2 12c-6 13-24-2-10-9Z" fill="#f3c59a"/><path d="M23 22l11-12 3 3-12 12Z" fill="#fff"/><circle cx="21" cy="25" r="3"/>',
 keys:'<rect x="9" y="15" width="30" height="18" rx="2" fill="#fff"/><path d="M15 15v18m6-18v18m6-18v18m6-18v18"/><path d="M15 16v8m6-8v8m12-8v8" stroke-width="4"/>',
 planner:'<rect x="13" y="12" width="22" height="25" rx="3" fill="#fff"/><path d="M14 20h20M19 10v5m10-5v5M19 27l4 4 6-7"/>',
 chess:'<path d="M13 36h22M16 32c1-7 8-7 8-13l-8 4-3-4 8-8v-3l5 4c8 2 7 15 7 20Z" fill="#fff"/><path d="M21 15h1"/>',
 compass:'<circle cx="24" cy="24" r="14" fill="#fff"/><path d="M17 32l4-11 11-5-5 11Z" fill="#ffa693"/><path d="M21 21l6 6"/>',
 sun:'<path d="M24 24v14m0-3q2-7 9-7-1 6-9 7" fill="#9dcc9f"/><path d="M20 12q4-8 8 0 10-1 6 7 6 8-4 8-6 8-12 0-10 0-4-8-4-8 6-7Z" fill="#fdd769"/><circle cx="24" cy="20" r="5" fill="#bc8155"/>',
 music:'<path d="M11 27v-4a13 13 0 0126 0v4"/><rect x="10" y="23" width="8" height="13" rx="3" fill="#fff"/><rect x="30" y="23" width="8" height="13" rx="3" fill="#fff"/>'
};
P.propIcon=function(key){
 const k=({code:'laptop',smile:'sun',brain:'bulb'})[key]||key;
 return drawings[k]?ic('<g fill="none" '+S+'>'+drawings[k]+'</g>','#fae9db'):P.icon(k);
};

/* ---- offline fallback ---- */
const KW=[[/\bhair|barber|salon|stylist/i,'scissors'],[/crochet|knit|yarn|sew|embroider|craft/i,'yarn'],[/creativ|imaginat|design think/i,'brain'],[/idea|innovat|invent/i,'bulb'],[/optimis|cheer|positive|happy/i,'smile'],[/energ|sunny|outgoing/i,'sun'],[/care|empath|kind|volunteer/i,'heart'],[/code|program|python|java|software|develop/i,'code'],[/data|analy|excel|sql|business analyst|chart/i,'chart'],[/\bai\b|machine learn|tech|computer/i,'laptop'],[/paint|draw|\bart\b|illustrat|design/i,'palette'],[/photo/i,'camera'],[/speak|present|pitch|host|debate|mc\b/i,'mic'],[/music|\bsing\b|piano|guitar|violin|band/i,'music'],[/read|book|literat/i,'book'],[/writ|journal|blog|poem/i,'pen'],[/cook|bak|chef|food/i,'whisk'],[/football|soccer|basketball|sport|badminton|netball/i,'ball'],[/gym|fitness|lift/i,'dumbbell'],[/garden|plant|grow/i,'plant'],[/game|gaming/i,'game'],[/fix|repair|mechan|build/i,'wrench'],[/\blab|science|chemis|biolog/i,'flask'],[/team|lead|collab/i,'people'],[/teach|tutor|coach|mentor/i,'teach'],[/video|film|edit/i,'film'],[/travel|global|culture/i,'globe']];
const HELLO={chinese:['你好！','Chinese'],mandarin:['你好！','Mandarin'],indonesian:['Selamat datang!','Indonesian'],malay:['Selamat datang!','Malay'],hokkien:['Lí hó!','Hokkien'],cantonese:['你好！','Cantonese'],teochew:['Lṳ̄ hó!','Teochew'],tamil:['வணக்கம்!','Tamil'],hindi:['नमस्ते!','Hindi'],japanese:['こんにちは！','Japanese'],korean:['안녕하세요!','Korean'],french:['Bonjour !','French'],spanish:['¡Hola!','Spanish'],german:['Hallo!','German'],thai:['สวัสดี!','Thai'],vietnamese:['Xin chào!','Vietnamese'],tagalog:['Kumusta!','Tagalog'],filipino:['Kumusta!','Filipino'],english:['Hello!','English'],arabic:['مرحبا!','Arabic'],burmese:['မင်္ဂလာပါ!','Burmese']};
const HANDS=new Set(['scissors','yarn','palette','whisk','wrench','camera','pen']);
const MOOD={warm:['smile','Optimistic','I stay positive when things get hard.'],laugh:['sun','Upbeat','I bring energy and laughter to a team.'],calm:['plant','Calm','I stay steady under pressure.'],confident:['mic','Confident','I speak up and take the lead.'],focused:['bulb','Focused','I go deep on problems until they are solved.']};
const split=s=>String(s||'').split(/[\n,;、，]+|\s+(?:and|&)\s+/i).map(x=>x.trim()).filter(Boolean);
// Connect each proposed object to a typed skill or trait, never to the default
// facial expression or a greeting. Language bubbles remain on the profile.
const running=/\b(running(?!\s+(?:a|an|the|tests?|campaigns?|operations|events?|meetings?)\b)|runner|jogging|jogs|marathons?|trail runs?|distance runs?)\b/i;
const specific=[
 [running,'shoe','shoe'],
 [/pottery|ceramic|sculpt|clay/i,'bowl','palette'],
 [/origami|paper fold/i,'crane','palette'],
 [/basketball/i,'basketball','ball'],[/badminton|tennis/i,'racket','ball'],
 [/guitar/i,'guitar','music'],[/piano|keyboard/i,'keys','music'],
 [/singing|vocal|podcast/i,'mic','mic'],
 [/detail|meticulous|curio|investigat|research|inquisitive|observant/i,'lens','bulb'],
 [/organi[sz]|planning|methodical|reliable|disciplin/i,'planner','pen'],
 [/puzzl|problem.solv|logical|strateg|chess/i,'chess','brain'],
 [/empat|compassion|kind|caring|supportive/i,'heart','heart'],
 [/optimis|positive|cheer|friendly|sunny|joyful/i,'sun','sun'],
 [/adventur|explor|adaptab|resilien|independen/i,'compass','globe'],
 [/calm|patient|mindful|nurtur|nature/i,'plant','plant'],
 [/creativ|imagin|innovat|invent|original/i,'bulb','brain'],
 [/confiden|outgoing|communicat/i,'mic','mic'],
 [/cod(e|ing)|program|software|javascript|python|web dev/i,'laptop','code'],
 [/analyt|analys|sql|spreadsheet|finance/i,'chart','chart'],
 [/photograph|filming/i,'camera','camera'],
 [/crochet|knit|钩针|编织/i,'yarn','yarn'],
 [/haircut|cutting hair|剪发|理发/i,'scissors','scissors']
];
function identify(source){
 const match=specific.find(([pattern])=>pattern.test(source));
 if(match)return {key:match[1],icon:match[2]};
 const icon=KW.find(([r])=>r.test(source))?.[1];
 return icon?{key:icon,icon}:null
}
P.props=function(d){
 const out=[],objects=new Set(),items=d.persona?.items||[];
 const norm=s=>String(s||'').trim().toLowerCase();
 const inputs=[...split(d.skills),...split(d.traits)];
 // Published portfolios from another device can have icons but no raw draft.
 if(!inputs.length&&!d.persona?.by)inputs.push(...items.filter(i=>i.t==='icon'&&!i.mood).map(i=>i.label));
 for(const source of inputs){
  const hit=identify(source);
  const ai=d.persona?.by==='ai' && items.find(i=>i.t==='icon'&&!i.mood&&
   (norm(i.source)===norm(source)||norm(i.label)===norm(source)));
  const key=hit?.key||ai?.prop||ai?.icon;
  if(!Object.hasOwn(AvatarPrompt.HOLD,key))continue;
  const object=AvatarPrompt.HOLD[key];
  if(objects.has(object))continue;
  objects.add(object);
  out.push({key,icon:hit?.icon||ai.icon,source,object});
  if(out.length===2)break
 }
 return out
};
P.local=function(inp){
 // Distinct skills can share an icon (e.g. Python and JavaScript).
 const items=[],labels=new Set();
 function unique(label){
  const key=label.toLowerCase();
  if(labels.has(key))return false;
  labels.add(key);return true
 }
 split(inp.skills).filter(unique).forEach(sk=>{const k=identify(sk)?.icon||'bulb';items.push({t:'icon',icon:k,label:sk[0].toUpperCase()+sk.slice(1),note:k==='scissors'?'I use steady hands and check small details as I cut.':k==='yarn'?'I can follow a pattern, spot a missed stitch and fix it.':HANDS.has(k)?"This skill takes patience and precise hand movements." :`${sk[0].toUpperCase()+sk.slice(1)} is one of my strengths.`})});
 split(inp.traits).filter(unique).forEach(tr=>{const k=identify(tr)?.icon||'heart';items.push({t:'icon',icon:k,label:tr[0].toUpperCase()+tr.slice(1),note:k==='brain'?'I enjoy finding new ways to solve problems.':`People describe me as ${tr.toLowerCase()}.`})});
 const langs=[];split(inp.languages).forEach(l=>{const h=HELLO[l.toLowerCase()];if(h&&l.toLowerCase()!=='english'){items.push({t:'say',text:h[0],lang:h[1],note:`I speak ${h[1]}.`});langs.push(h[1])}});
 const md=MOOD[inp.expr||'warm']||MOOD.warm;if(!items.some(i=>i.icon===md[0]))items.push({t:'icon',icon:md[0],label:md[1],note:md[2],mood:1});
 const hands=items.filter(i=>i.t==='icon'&&HANDS.has(i.icon)).map(i=>i.label.toLowerCase());
 const notes=[];
 if(hands.length)notes.push({k:hands.map(h=>h[0].toUpperCase()+h.slice(1)).join(' & '),v:`I’ve developed patience and fine motor control through ${hands.length>1?'these skills':'this skill'}.`});
 if(langs.length)notes.push({k:'Greetings',v:`I speak ${langs.length>1?langs.slice(0,-1).join(', ')+' and '+langs.slice(-1):langs[0]}, so I connect with more people.`});
 items.filter(i=>i.t==='icon'&&!HANDS.has(i.icon)).slice(0,2).forEach(i=>notes.push({k:i.label,v:i.note}));
 return{items,notes:notes.slice(0,4),by:'local'};
};

P.generate=async function(inp){
 if(location.protocol!=='file:'){
 try{const r=await fetch('/api/persona',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(inp)});
 if(r.ok){const c=P.clean(await r.json());if(c)return{...c,by:'ai'}}}catch(e){}
 }
 return P.local(inp);
};
P.clean=function(v){
 if(!v||!Array.isArray(v.items))return null;
 const items=v.items.filter(i=>i&&(i.t==='say'?typeof i.text==='string':KEYS.includes(i.icon))).slice(0,12).map(i=>i.t==='say'?{t:'say',text:String(i.text).slice(0,24),lang:String(i.lang||'').slice(0,20),note:String(i.note||'').slice(0,120)}:{t:'icon',icon:i.icon,label:String(i.label||P.ICONS[i.icon].label).slice(0,28),note:String(i.note||'').slice(0,120),mood:i.mood?1:0,source:String(i.source||'').slice(0,120),prop:Object.hasOwn(AvatarPrompt.HOLD,i.prop)?i.prop:''});
 const notes=(Array.isArray(v.notes)?v.notes:[]).slice(0,4).map(n=>({k:String(n.k||'').slice(0,40),v:String(n.v||'').slice(0,140)}));
 return items.length?{items,notes}:null;
};
/* ---- layout around the avatar ---- */
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Older applications represented running with a dumbbell.
P.itemIcon=it=>running.test(it.label)?'shoe':it.icon;
const labels={direct:'Direct match',transfer:'Transferable skill'};
function mark(type){
 const path=type==='direct'?'<path d="m4.5 10 3.6 3.6L15.7 6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>':
  '<path d="M10 1C11.4 7.2 12.8 8.6 19 10C12.8 11.4 11.4 12.8 10 19C8.6 12.8 7.2 11.4 1 10C7.2 8.6 8.6 7.2 10 1Z" fill="currentColor"/>';
 return `<svg class="matchMark" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">${path}</svg>`
}
P.matchLabel=type=>`<span class="matchLabel">${mark(type)}${labels[type]}</span>`;
P.html=function(per,brenda,featureCount=0){
 if(!per?.items?.length)return '';
 let s=0,k=0;
 const matched=per.items.some(it=>it.match);
 const greetings=per.items.filter(it=>it.t==='say').length;
 const rows=per.items.length-greetings-Number(per.items.some(it=>it.icon==='brain'))>6?4:3;
 const start=greetings>2?47:36;
 const say=matched?[[19,16,-8],[81,16,7],[19,29,-6],[81,29,6]]:[[20,15,-8],[80,16,7],[10,37,-6],[88,36,6]];
 const icons=[[92,46],[6,57],[91,68],[12,81],[85,84],[28,90],[69,91],[50,94]];
 // Use separate lanes for larger matches. Keep space for the language bubbles above.
 if(matched){
  icons.length=0;
  for(let row=0;row<rows;row++){
   const y=start+(88-start)*row/(rows-1);
   icons.push([89,y],[11,y]);
  }
 }
 const hits=brenda?{smile:[41,44],scissors:[12,62],yarn:[90,68]}:{};
 hits.brain=[matched?50:49,matched?10:7];
 if(matched&&brenda){
  // Leave the two physical prop hotspots free of floating badges.
  for(const key of ['scissors','yarn']){
   if(!per.items.some(it=>it.icon===key))continue;
   const [x,y]=hits[key];
   const closest=icons.reduce((best,pos)=>Math.hypot(pos[0]-x,pos[1]-y)<Math.hypot(best[0]-x,best[1]-y)?pos:best);
   icons.splice(icons.indexOf(closest),1);
  }
 }
 // Reserve each physical hotspot once. If the card is crowded, show
 // matching icons first. Flip me keeps the complete list in profile order.
 const crowded=per.items.filter(it=>it.t!=='say').length>icons.length;
 const order=it=>(it.t==='say'?0:2)+(crowded&&!it.match?1:0);
 return '<div class="persona'+(matched?' spaced'+(rows===4?' dense':''):'')+'">'+[...per.items].sort((a,b)=>order(a)-order(b)).map((it,n)=>{
 const speech=it.t==='say',icon=speech?null:P.itemIcon(it),fixed=hits[icon];
 const hot=fixed&&icon!=='brain';
 if(fixed)delete hits[icon];
 const pos=fixed||(speech&&s<say.length?say[s++]:icons[k++]);
 if(!pos)return '';
 const [x,y,r]=pos,title=esc(it.lang||it.label),match=it.match;
 const featured=!speech&&!it.mood&&featureCount>0;
 if(featured)featureCount--;
 const visual=hot?'<span class="plus">+</span>':speech?'<span class="bub">'+esc(it.text)+'</span>':'<span class="ico">'+P.icon(icon)+'</span>';
 const label=match?labels[match.type]+' · '+esc(match.why):esc(it.note);
 const tip=match?`<b>${title}</b>${P.matchLabel(match.type)}<span class="matchWhy">${esc(match.why)}</span>`:`<b>${title}</b>${esc(it.note)}`;
 return `<button class="pi ${hot?'hot '+(icon==='smile'?'mouth':''):''} ${x>65?'east':x<35?'west':''} ${y<25?'high':''} ${match?'matched':''} ${match||featured?'shine':''}" style="left:${x}%;top:${y}%;--anchor:${x}cqw;--level:${y}cqh;--r:${r||0}deg;animation-delay:${-n*.65}s" aria-label="${title} — ${label}">${visual}${match?mark(match.type):''}<span class="tip">${tip}</span></button>`
 }).join('')+'</div>';
};
P.notes=function(per){if(!per||!per.notes||!per.notes.length)return'';return `<ul class="pnotes">${per.notes.map(n=>`<li><b>${esc(n.k)}</b> ${esc(n.v)}</li>`).join('')}</ul>`};
window.Persona=P;
})();
