let activeTool='select', fill='#9b86d3', stroke='#272339', weight=0;
function drawShape(tool,start,end) {
  let points=[start,end];
  if(tool==='polygon') {
    const [x,y]=start,[a,b]=end;
    points=[[x+(a-x)/2,y],[a,b],[x,b]];
  }
  return shape(tool,points,fill,names[tool],stroke,tool==='line'?Math.max(1,weight):weight);
}
