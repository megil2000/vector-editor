const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function pathFor(s) {
  const path = new Path2D(), {x,y,w,h} = bounds(s);
  if (s.type === 'rect') path.rect(x,y,w,h);
  else if (s.type === 'ellipse') path.ellipse(x+w/2,y+h/2,w/2,h/2,0,0,Math.PI*2);
  else {
    s.points.forEach(([a,b],i) => i ? path.lineTo(a,b) : path.moveTo(a,b));
    if (s.type === 'polygon') path.closePath();
  }
  return path;
}
function paint() {
  const ratio = canvas.clientWidth / WIDTH * devicePixelRatio;
  canvas.width = Math.max(1,Math.round(WIDTH*ratio));
  canvas.height = Math.max(1,Math.round(HEIGHT*ratio));
  ctx.setTransform(canvas.width/WIDTH,0,0,canvas.height/HEIGHT,0,0);
  ctx.fillStyle='#fff'; ctx.fillRect(0,0,WIDTH,HEIGHT);
  for(const s of scene.shapes) {
    const p=pathFor(s);
    ctx.fillStyle=s.fill; ctx.strokeStyle=s.stroke;
    if(s.type!=='line') ctx.fill(p);
    if(s.weight) {ctx.lineWidth=s.weight; ctx.stroke(p);}
  }
  const selected=scene.shapes.find(s=>s.id===scene.selected);
  if(selected) {
    const {x,y,w,h}=bounds(selected);
    ctx.strokeStyle='#9280ff';ctx.lineWidth=1.5;ctx.strokeRect(x,y,w,h);
    ctx.fillStyle='#fff';
    for(const [a,b] of [[x,y],[x+w,y],[x,y+h],[x+w,y+h]]) {
      ctx.fillRect(a-4,b-4,8,8);ctx.strokeRect(a-4,b-4,8,8);
    }
  }
}
