function refresh() {
  const s=selected();
  $('polygonOptions').hidden=activeTool!=='polygon';
  $('filename').textContent=scene.title;
  $('objectName').textContent=s?.name||'Артборд 01';
  $('objectType').textContent=s?names[s.type]:'Холст';
  const box=s?bounds(s):{x:0,y:0,w:WIDTH,h:HEIGHT};
  for(const [key,value] of Object.entries(box)) {
    const el=$('geom-'+key);el.value=+value.toFixed(2);el.disabled=!s;
  }
  for(const key of ['fill','stroke']) {
    $(key).value=s?s[key]:key==='fill'?fill:stroke;
    $(key+'Code').textContent=$(key).value.toUpperCase();
  }
  $('weight').value=s?s.weight:weight;
  $('undo').disabled=!edits.steps.length;$('remove').disabled=!s;
  document.querySelectorAll('.tool').forEach(b=>b.classList.toggle('active',b.dataset.tool===activeTool));
  $('count').textContent=scene.shapes.length;$('layers').replaceChildren();
  for(const layer of [...scene.shapes].reverse()) {
    const b=document.createElement('button');b.className='layer'+(layer===s?' active':'');
    b.innerHTML='<i>'+icon(layer.type)+'</i><span></span><span class="swatch"></span>';
    b.children[1].textContent=layer.name;b.lastChild.style.background=layer.type==='line'?layer.stroke:layer.fill;
    b.onclick=()=>{scene.selected=layer.id;selectTool('select');};$('layers').append(b);
  }
  canvas.style.cursor=activeTool==='select'?'default':'crosshair';paint();
}
