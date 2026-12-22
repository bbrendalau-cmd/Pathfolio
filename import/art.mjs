// Render local raster assets so exports and account snapshots use the same images.
function surface(w,h) {
  const canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  return canvas.getContext('2d');
}
const palettes=[
  ['#142847','#306bce','#80ecdc'],['#461d45','#c14454','#ffcc82'],
  ['#123635','#047976','#e2f18c'],['#251956','#7550c5','#fdb8ed']
];
export function cover(project,index) {
  const g=surface(900,600);
  const [dark,mid,light]=palettes[index%4];
  const grad=g.createLinearGradient(200,600,680,0);
  grad.addColorStop(0,dark);grad.addColorStop(1,mid);
  g.fillStyle=grad;g.fillRect(0,0,900,600);
  g.translate(450,240);
  const seed=Array.from(project.title).reduce((n,c)=>n+c.codePointAt(0),0);
  g.rotate((seed%15-7)/45);
  g.lineWidth=2;
  for(let i=0;i<45;i++){
    const t=i/44;
    g.strokeStyle=light;g.globalAlpha=.24+t*.76;
    g.beginPath();
    switch(index%4){
      case 0:g.roundRect(-265+t*244,-158+t*85,275,240,38);break;
      case 1:g.ellipse(0,0,212,66,t*Math.PI,0,2*Math.PI);break;
      case 2:g.moveTo(-460,15+t*180);g.bezierCurveTo(-90,-470+t*370,45,450-t*200,460,-220+t*170);break;
      case 3:g.ellipse(-160+t*320,Math.sin(t*6.28)*75,72,110,t*2,0,Math.PI*2);break;
    }
    g.stroke();
  }
  return g.canvas.toDataURL('image/webp',.84);
}

export async function portrait(style,name) {
  const base=new Image();
  base.src=Avatar3D.clay(style).color;
  await base.decode();
  const g=surface(600,800);
  g.scale(2,2);
  g.drawImage(base,0,0);
  g.globalCompositeOperation='source-atop';
  const knit=g.createLinearGradient(35,265,248,375);
  knit.addColorStop(0,'#54848b');knit.addColorStop(1,'#15344e');
  g.fillStyle=knit;
  g.beginPath();g.moveTo(0,250);g.lineTo(112,250);
  g.bezierCurveTo(120,297,180,297,188,250);
  g.lineTo(300,250);g.lineTo(300,400);g.lineTo(0,400);g.fill();
  g.fillStyle='#fff3d3';g.font='bold 34px Georgia';g.textAlign='center';
  const parts=name.trim().split(/\s+/);
  g.fillText([parts[0],parts.length>1?parts.at(-1):''].map(s=>Array.from(s)[0]).join('').toUpperCase()||'✦',150,346);
  return g.canvas.toDataURL('image/png');
}
