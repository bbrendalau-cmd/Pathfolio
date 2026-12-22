// Build offline HTML copies. Only the selected public profile enters the downloaded file.
const fs=require('node:fs'),path=require('node:path');
process.chdir(__dirname);
const read=f=>fs.readFileSync(f,'utf8');
const url=(f,m)=>'data:'+m+';base64,'+fs.readFileSync(f).toString('base64');
let html=read('index.html'),source=html.match(/const BRENDA=([\s\S]*?);\nconst SEED/)[1];
function swap(a,b,v){
 const i=html.indexOf(a),j=html.indexOf(b,i);
 if(i<0||j<0)throw new Error('Template changed at '+a);
 html=html.slice(0,i)+v+html.slice(j);
}
swap('<!-- ============ CREATE','<dialog id="notes"','');
swap('<nav class="menu"','</header>','<nav class="menu"><button id="visit">Explore journey ↗</button></nav>');
swap('<div class="drow">','<div class="deck"','');
swap('<div class="actions"','<section class="projects"','');
swap('const BRENDA=', 'const roleLines=',`
const BRENDA=/*PROFILE_DATA*/null;
const deck=[BRENDA],idx=0;
const asProfile=()=>BRENDA;
BRENDA.name=BRENDA.name||'Portfolio';
document.title=BRENDA.name+' · Pathfolio';
`);
swap('/* ---------------- discover','let J=null;', 'function renderDeck(){};\n');
swap('function copyText','</script>','HTML_END');
html=html.replace('HTML_END',`
document.querySelector('#deck').innerHTML=cardHTML(BRENDA,false,1);
hydrate(document.querySelector('#deck'));
renderProjects(BRENDA);
document.querySelector('#visit').onclick=()=>openJourney(BRENDA);
document.querySelector('.card').style.cursor='default';
}
`).replace("$('#v-create').inert=",'').replaceAll("$('#v-create').inert=",'')
.replace("if(profile&&p.id!=='preview')","if(false)").replace("if(!$('#v-discover').hidden){if(e.key==='ArrowLeft')like();else if(e.key==='ArrowRight')pass()}","if(e.key==='ArrowLeft')openJourney(BRENDA)")
.replace("const brenda=p.hero?.src==='img/brenda-studio.png';","const brenda=p.hero?.isBrenda;")
.replace("nm===BRENDA.name","nm==='Brenda Lau Zhuo Min'").replace("p.id==='brenda'||p.name===BRENDA.name","p.name==='Brenda Lau Zhuo Min'")
.replace('<script src="skill-match.js"></script>','')
.replace(/<script defer src="portfolio-template.js"><\/script>/,'')
.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>')
.replace(/<link [^>]*href="([^"]+\.css)"[^>]*>/g,(_,file)=>'<style>'+read(file).replace(/url\(([a-z0-9]+.ttf)\)/g,(_,f)=>'url('+url('fonts/'+f,'font/ttf')+')')+'</style>')
.replaceAll('img/star.svg',url('img/star.svg','image/svg+xml'))
.replace('</head>','<style>.deck{height:clamp(510px,72vh,770px)}@media(max-width:960px){.deck{height:auto}}.projects{margin-top:25px}.menu{width:auto}.top{border-bottom:1px solid var(--line);padding-bottom:15px}</style></head>');
html=html.replace('const projectImage=j=>','const projectImage=j=>j.preview?j.preview:');
const images={};for(const file of fs.readdirSync('img'))if(file.endsWith('webp')||file==='brenda-studio.png')images['img/'+file]=url('img/'+file,file.endsWith('png')?'image/png':'image/webp');
html=html.replace('const deck=[BRENDA]',()=>`
if(BRENDA.hero?.src==='img/brenda-studio.png')BRENDA.hero.isBrenda=true;
const bundled=/*BUNDLED*/{};
if(BRENDA.hero&&bundled[BRENDA.hero.src])BRENDA.hero.src=bundled[BRENDA.hero.src];
for(const project of BRENDA.projects){
 if(project.img==='img/smartcard-cover.webp'&&bundled['img/smartcard-cards.webp'])project.preview=bundled['img/smartcard-cards.webp'];
 if(bundled[project.img])project.img=bundled[project.img];
 for(const item of project.gallery||[])if(bundled[item.src])item.src=bundled[item.src];
}
const deck=[BRENDA]`);
const licenses=fs.readdirSync('fonts').filter(f=>f.endsWith('.txt')).map(f=>read('fonts/'+f)).join('\n');
html=html.replace('</head>','<!--'+licenses+'-->\n</head>');
fs.writeFileSync('portfolio-template.js','window.portableAssets='+JSON.stringify(images)+';window.portableTemplate='+JSON.stringify(html)+';\n');
if(process.argv[2])fs.writeFileSync(process.argv[2],html.replace('/*PROFILE_DATA*/null',()=>source).replace('/*BUNDLED*/{}',()=>JSON.stringify(images)));
