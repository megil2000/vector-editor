let zoom=1;
function sizeBoard() {
  const stage=document.querySelector('#stage');
  const padding=parseFloat(getComputedStyle(stage).paddingLeft)*2;
  const width=Math.max(80,Math.min(WIDTH,stage.clientWidth-padding,(stage.clientHeight-90)*WIDTH/HEIGHT));
  document.querySelector('#board').style.width=width*zoom+'px';
  document.querySelector('#zoom').textContent=Math.round(zoom*100)+'%';
  document.querySelector('#minus').disabled=zoom<=0.25;
  document.querySelector('#plus').disabled=zoom>=3;
  paint();
}
function changeZoom(step) {zoom=Math.min(3,Math.max(0.25,zoom+step));sizeBoard();}
document.querySelector('#plus').onclick=()=>changeZoom(.25);
document.querySelector('#minus').onclick=()=>changeZoom(-.25);
new ResizeObserver(sizeBoard).observe(document.querySelector('#stage'));
