function projectText() {
  return JSON.stringify({version:1,title:scene.title,shapes:scene.shapes});
}
function readProject(text) {
  const data=JSON.parse(text);
  const color=value=>typeof value==='string' && /^#[\da-f]{6}$/i.test(value);
  const ids=new Set();
  if(data?.version!==1 || typeof data.title!=='string' || !Array.isArray(data.shapes)) throw Error();
  for(const s of data.shapes) {
    if(!s || !Object.hasOwn(names,s.type) || typeof s.id!=='string' || ids.has(s.id) || typeof s.name!=='string' ||
       !Number.isFinite(s.weight) || s.weight<0 || s.weight>100 || !color(s.fill) || !color(s.stroke) ||
       !Array.isArray(s.points) || (s.type==='polygon'?s.points.length<3:s.points.length!==2) ||
       !s.points.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=1e7))) throw Error();
    ids.add(s.id);
  }
  return {title:data.title,shapes:data.shapes,selected:null};
}
function svgText() {
  const elements=scene.shapes.map(s=>{
    const {x,y,w,h}=bounds(s);
    const style=' fill="'+(s.type==='line'?'none':s.fill)+'" stroke="'+s.stroke+'" stroke-width="'+s.weight+'"';
    let geometry;
    if(s.type==='rect') geometry='rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'"';
    if(s.type==='ellipse') geometry='ellipse cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" rx="'+w/2+'" ry="'+h/2+'"';
    if(s.type==='polygon'||s.type==='line') geometry=(s.type==='line'?'polyline':'polygon')+' points="'+s.points.map(p=>p.join(',')).join(' ')+'"';
    return '<'+geometry+style+'/>';
  });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="white"/>'+elements.join('')+'</svg>';
}
function download(text,ext,mime) {
  const url=URL.createObjectURL(new Blob([text],{type:mime}));
  const a=document.createElement('a');a.href=url;a.download=scene.title+ext;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
