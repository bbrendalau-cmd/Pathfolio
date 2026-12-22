// Costumes share the portrait's coordinate system and move with its tilt.
window.initChristmas=heroes=>{
 const key='pathfolio.christmas';
 const html=document.documentElement;
 const buttons=['.preferences','.intro-bar nav'].map(selector=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='christmasToggle';
  button.title='Christmas mode';
  button.setAttribute('aria-label',button.title);
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 5 11h3l-5 6h7v4h4v-4h7l-5-6h3Z"/><circle cx="12" cy="3" r="2" fill="#efb444"/></svg><span>Christmas</span>';
  document.querySelector(selector).prepend(button);
  button.onclick=()=>{const on=!html.classList.contains('christmas');apply(on);try{localStorage.setItem(key,String(on))}catch{}};
  return button
 });

 // Hat centre, brim height, width, tilt, scarf centre and neckline in a 200 × 250 portrait.
 const fits={
  'brenda-studio.png':[100,32,89,18,90,111],
  'chloe-studio.webp':[100,23,79,12,94,106],
  'arjun-studio.webp':[92,26,82,-9,100,96],
  'nurul-studio.webp':[95,23,84,-8,109,130],
  'marcus-studio.webp':[97,17,67,-7,104,90],
  'wei-ling-studio.webp':[99,36,82,-5,100,112],
  'daniel-studio.webp':[95,29,87,-5,101,102],
  'daniel-navy.webp':[96,31,82,-10,102,80]
 };

 function costume(target,hero){
  const parent=target.parentElement;
  if(!parent||parent.querySelector('.costume')||!html.classList.contains('christmas'))return;
  const photo=target instanceof HTMLImageElement;
  if(!photo&&!hero)return;
  const aspect=photo?target.naturalWidth/target.naturalHeight:hero.aspect||hero.fw/hero.fh;
  if(!Number.isFinite(aspect)||aspect<=0)return;
  const width=250*aspect;
  const face=hero?.head||hero?.face||{cx:.5,fy:.27};
  const cx=width*Number(face.cx),cy=250*Number(face.fy);
  const radius=hero?.head?(hero.head.y1-face.fy)*250:Math.min(39,width*.19,cy*.65);
  if(![cx,cy,radius].every(Number.isFinite)||radius<=0)return;
  const src=photo?target.getAttribute('src')||'':'';
  const fit=src.startsWith('img/')&&fits[src.split('/').pop()];
  const [x,y,w,angle,neck,line]=fit||[cx,cy-radius,2.1*radius,0,cx,cy+radius+4];
  const scale=w/80;
  const align=hero?.kind==='3d'?'xMidYMid':'xMidYMax';
  const overview=target.classList.contains('ov-photo');
  parent.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" class="costume${overview?' ov-photo':''}" viewBox="0 0 ${width} 250" preserveAspectRatio="${align}">
   <g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    <path fill="url(#santaRed)" d="M-38 0Q-29-45 8-44Q34-44 54-8L43-4 31-13 38 0Z"/>
    <path fill="#7a1225" opacity=".5" d="M31-13Q25-24 12-28Q28-17 22-6L36-3Z"/>
    <rect x="-42" y="-8" width="84" height="16" rx="8" fill="url(#santaFur)" transform="rotate(-3)"/>
    <circle cx="50" cy="-6" r="10" fill="url(#santaFur)"/>
   </g>
   <g transform="translate(${neck} ${line}) scale(${scale})">
    <path fill="url(#pineWool)" d="M11 10Q24 29 15 57L32 61Q42 34 26 5Z"/>
    <path stroke="#ffdc87" stroke-width="3" d="M18 48l17 4m-16-10 17 4"/>
    <path fill="url(#pineWool)" d="M-28-2Q-42 5-29 18Q0 32 30 17Q41 7 28-3Q3 15-28-2Z"/>
    <path fill="none" stroke="#ffffff55" stroke-width="1.5" d="M-32 5Q0 23 32 4"/>
    <circle cx="21" cy="12" r="7" fill="#b41d32" stroke="#fbd087" stroke-width="2"/>
    <path fill="#ffdf90" d="M21 7l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z"/>
   </g></svg>`)
 }
 function dress(root){
  if(!html.classList.contains('christmas'))return;
  for(const el of root.querySelectorAll('[data-img],img.ov-photo,[data-g3],[data-spr]')){
   const hero=heroes[el.dataset.img||el.dataset.g3||el.dataset.spr];
   if(el instanceof HTMLImageElement&&!el.complete)el.addEventListener('load',()=>costume(el,hero),{once:true});
   else costume(el,hero)
  }
 }
 function apply(on){
  html.classList.toggle('christmas',on);
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(on)));
  if(on)dress(document);
  else document.querySelectorAll('.costume').forEach(el=>el.remove())
 }
 let enabled=false;
 try{enabled=localStorage.getItem(key)==='true'}catch{}
 apply(enabled);
 return dress
};
