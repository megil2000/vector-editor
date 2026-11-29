let activeTool='select', fill='#9b86d3', stroke='#272339', weight=0;
function polygonPoints(start, end, sides) {
  const vertices = Array.from({length: sides}, (_, index) => {
    const angle = index * 2 * Math.PI / sides - Math.PI / 2;
    return [Math.cos(angle), Math.sin(angle)];
  });
  const box = bounds({points: vertices});
  return vertices.map(([x, y]) => [
    start[0] + (x - box.x) / box.w * (end[0] - start[0]),
    start[1] + (y - box.y) / box.h * (end[1] - start[1])
  ]);
}
function drawShape(tool,start,end) {
  let points=[start,end];
  if(tool==='polygon') {
    const sides = Number(document.getElementById('sides').value);
    points = polygonPoints(start, end, sides);
  }
  return shape(tool,points,fill,names[tool],stroke,tool==='line'?Math.max(1,weight):weight);
}
