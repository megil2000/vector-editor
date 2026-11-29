const $=id=>document.getElementById(id);
const selected=()=>scene.shapes.find(s=>s.id===scene.selected);
const shortcuts={select:'V',rect:'R',ellipse:'E',line:'L',polygon:'P'};
let gesture=null;
function selectTool(tool) {
  activeTool=tool;
  if(tool!=='select') scene.selected=null;
  $('hint').textContent=tool==='select'?'Готово к работе':'Протяните по холсту, чтобы добавить фигуру';
  refresh();
}
for(const [tool,key] of Object.entries(shortcuts)) {
  const b=document.createElement('button');b.className='tool';b.dataset.tool=tool;
  const label=names[tool]||'Выделение';
  b.title=label+' ('+key+')';b.setAttribute('aria-label',label);
  b.innerHTML='<i>'+icon(tool)+'</i><span>'+label+'</span><kbd>'+key+'</kbd>';
  b.onclick=()=>selectTool(tool);$('tools').append(b);
}
function change(edit) {
  if(gesture) return;
  const before=edits.snapshot();edit();edits.commit(before);refresh();
}
function transform(s,original,box) {
  const old=bounds(original);
  s.points=original.points.map(([x,y],i)=>[
    box.x+(old.w?(x-old.x)/old.w:i/(original.points.length-1))*box.w,
    box.y+(old.h?(y-old.y)/old.h:i/(original.points.length-1))*box.h
  ]);
}
for(const [key,label] of Object.entries({x:'X',y:'Y',w:'Ш',h:'В'})) {
  const field=document.createElement('div');field.className='field';
  field.innerHTML='<span>'+label+'</span><input type="number" aria-label="'+({x:'Координата X',y:'Координата Y',w:'Ширина',h:'Высота'}[key])+'" id="geom-'+key+'">';
  $('geometry').append(field);
  field.lastChild.onchange=e=>change(()=>{
    const s=selected(),n=e.target.valueAsNumber;
    if(s&&Number.isFinite(n)&&Math.abs(n)<=1e6) transform(s,s,{...bounds(s),[key]:key==='w'||key==='h'?Math.max(0,n):n});
  });
}
function setStyle(key,value) {
  if(key==='fill') fill=value;
  if(key==='stroke') stroke=value;
  if(key==='weight') weight=value;
  change(()=>{if(selected()) selected()[key]=value;});
}
for(const key of ['fill','stroke','weight']) $(key).onchange=e=>{
  const value=key==='weight'?Math.min(100,Math.max(0,e.target.valueAsNumber||0)):e.target.value;
  setStyle(key,value);
};
for(const color of ['#201c43','#524778','#8174b7','#a99bd7','#ffb579','#ded5fd']) {
  const b=document.createElement('button');b.style.background=color;b.title='Заливка '+color;
  b.onclick=()=>setStyle('fill',color);$('palette').append(b);
}
function pointer(e) {
  const r=canvas.getBoundingClientRect();
  return [(e.clientX-r.left)*WIDTH/r.width,(e.clientY-r.top)*HEIGHT/r.height];
}
function hit(point) {
  ctx.save();ctx.resetTransform();
  const result=[...scene.shapes].reverse().find(s=>{
    const path=pathFor(s);ctx.lineWidth=Math.max(8,s.weight);
    return (s.type!=='line'&&ctx.isPointInPath(path,...point))||ctx.isPointInStroke(path,...point);
  });
  ctx.restore();return result;
}
canvas.onpointerdown=e=>{
  if(e.button!==0||gesture) return;
  const start=pointer(e),before=edits.snapshot();
  let mode='move',s=selected(),anchor;
  if(activeTool!=='select') {
    mode='draw';s=drawShape(activeTool,start,start);scene.shapes.push(s);
  } else {
    if(s) {
      const {x,y,w,h}=bounds(s),tol=8*WIDTH/canvas.clientWidth;
      for(const a of [x,x+w]) for(const b of [y,y+h]) {
        if(Math.abs(start[0]-a)<tol&&Math.abs(start[1]-b)<tol) {mode='resize';anchor=[2*x+w-a,2*y+h-b];}
      }
    }
    if(mode==='move') s=hit(start);
  }
  scene.selected=s?.id||null;
  if(s) {
    gesture={mode,start,before,anchor,s,original:structuredClone(s),pointerId:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
  }
  refresh();
};
function updateGesture(e) {
  if(!gesture||gesture.pointerId!==e.pointerId) return;
  const {mode,start,s,original,anchor}=gesture, end=pointer(e);
  if(mode==='draw') s.points=drawShape(activeTool,start,end).points;
  if(mode==='move') s.points=original.points.map(([x,y])=>[x+end[0]-start[0],y+end[1]-start[1]]);
  if(mode==='resize') transform(s,original,{x:Math.min(anchor[0],end[0]),y:Math.min(anchor[1],end[1]),w:Math.abs(anchor[0]-end[0]),h:Math.abs(anchor[1]-end[1])});
  paint();
}
canvas.onpointermove=updateGesture;
canvas.onpointerup=e=>{
  if(!gesture||gesture.pointerId!==e.pointerId) return;
  updateGesture(e);
  const {mode,s,start,original,before}=gesture;
  if(mode==='draw'&&Math.hypot(...pointer(e).map((n,i)=>n-start[i]))<2)
    s.points=drawShape(activeTool,start,[start[0]+80,start[1]+60]).points;
  if(mode==='draw'||JSON.stringify(s.points)!==JSON.stringify(original.points)) edits.commit(before);
  gesture=null;selectTool('select');
};
function cancelGesture() {
  if(gesture) {Object.assign(scene,JSON.parse(gesture.before));gesture=null;refresh();}
}
canvas.onpointercancel=cancelGesture;
$('remove').onclick=()=>change(()=>{scene.shapes=scene.shapes.filter(s=>s.id!==scene.selected);scene.selected=null;});
$('undo').onclick=()=>{cancelGesture();edits.undo();refresh();};
$('new').onclick=()=>{
  change(()=>Object.assign(scene,{title:'Без названия',shapes:[],selected:null}));
  selectTool('select');
};
$('save').onclick=()=>download(projectText(),'.kontur','application/json');
$('export').onclick=()=>download(svgText(),'.svg','image/svg+xml');
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];if(!file) return;
  try {const data=readProject(await file.text());change(()=>Object.assign(scene,data));selectTool('select');}
  catch {$('hint').textContent='Не удалось открыть проект. Выберите файл .kontur';}
  e.target.value='';
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') {cancelGesture();selectTool('select');return;}
  if(e.target instanceof HTMLInputElement||gesture) return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z') {e.preventDefault();$('undo').click();return;}
  if(e.ctrlKey||e.metaKey||e.altKey) return;
  if(e.key==='Delete'||e.key==='Backspace') {e.preventDefault();$('remove').click();}
  const tool=Object.keys(shortcuts).find(k=>shortcuts[k]===e.key.toUpperCase());
  if(tool) selectTool(tool);
});
refresh();sizeBoard();
