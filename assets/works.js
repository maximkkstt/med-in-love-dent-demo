(() => {
const gallery = document.querySelector('.works');
const track = gallery.querySelector('.works-track');
const cards = [...track.children];
const modal = gallery.querySelector('dialog');
const frame = modal.querySelector('.work-frame');
const motion = gallery.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const wrap = n => ((n % cards.length) + cards.length) % cards.length;
let pos = 0, target = 0, selected = 0, paused = reduced.matches, hover = false;
let drag = null, moved = false, visible = false, raf = 0, previous = 0;
function render(){
  const step = track.clientHeight * .49;
  const edge = track.clientWidth / 2 + step * .55;
  cards.forEach((card,i)=>{
    const d = wrap(i-pos+cards.length/2)-cards.length/2;
    const x = d * step * (1 - .045 * Math.min(4,Math.abs(d)));
    const depth = Math.min(1,Math.abs(x)/edge);
    card.hidden = Math.abs(x)>edge;
    card.tabIndex = Math.abs(d)<.5 ? 0 : -1;
    if(card.hidden) return;
    const y = Math.sin(d*2.25)*step*.105 + depth*step*.07;
    card.style.zIndex = Math.round(100-10*Math.abs(d));
    card.style.opacity = Math.min(1,(1-depth)*7);
    card.style.transform = 'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0) rotateY('+(-x/edge*38)+'deg) rotateZ('+Math.sin(d*1.6)*4+'deg) scale('+(1-depth*.21)+')';
  });
}
function start(){if(!raf && visible && !modal.open) raf=requestAnimationFrame(tick)}
function tick(now){
  raf=0;
  if(!visible || modal.open) return;
  const dt=Math.min(50,now-previous);
  previous=now;
  const auto=!paused && !hover && !drag && !track.querySelector(':focus-visible');
  if(auto) target+=dt/4400;
  pos+=reduced.matches ? target-pos : (target-pos)*(1-Math.exp(-dt/155));
  render();
  if(auto || Math.abs(target-pos)>.001) start();
}
function show(index){
  selected=wrap(index);
  const img=cards[selected].querySelector('img').cloneNode();
  img.loading='eager';
  frame.replaceChildren(img);
  modal.querySelector('output').textContent=(selected+1)+' / '+cards.length;
  if(!modal.open) modal.showModal();
}
function shift(n){
  if(modal.open) return show(selected+n);
  target=Math.round(target)+n;
  start();
}
cards.forEach((card,i)=>card.onclick=e=>{if(!moved || !e.detail) show(i)});
gallery.querySelectorAll('[data-shift]').forEach(b=>b.onclick=()=>shift(Number(b.dataset.shift)));
modal.querySelector('.dismiss').onclick=()=>modal.close();
modal.onclose=()=>{
  pos=target=selected+cards.length*Math.round((pos-selected)/cards.length);
  hover=false;
  render();start();
};
gallery.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();shift(e.key==='ArrowLeft'?-1:1)}
});
function label(){
  motion.textContent=paused?'▶':'Ⅱ';
  motion.setAttribute('aria-label',paused?'Запустить карусель':'Приостановить карусель');
}
motion.onclick=()=>{paused=!paused;label();start()};
track.onpointerenter=e=>{hover=e.pointerType==='mouse'};
track.onfocusout=()=>start();
for(const area of [track,frame]){
  area.onpointerdown=e=>{drag={x:e.clientX,base:pos};moved=false};
  area.onpointermove=e=>{
    if(!drag) return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>9){moved=true;area.setPointerCapture(e.pointerId)}
    if(moved && area===track){target=pos=drag.base-dx/(track.clientHeight*.44);render()}
  };
  function release(e){
    if(!drag)return;
    const dx=e.clientX-drag.x;
    drag=null;
    if(area===frame && e.type==='pointerup'){
      if(Math.abs(dx)>42) shift(dx<0?1:-1);
      else if(!moved && e.target===frame){
        const box=frame.firstChild.getBoundingClientRect();
        if(e.clientX<box.left || e.clientX>box.right) modal.close();
      }
    }else if(moved) target=Math.round(pos);
    start();
  }
  area.onpointerup=area.onpointercancel=release;
  area.onpointerleave=e=>{if(drag && !area.hasPointerCapture(e.pointerId)) release(e); if(area===track){hover=false;start()}};
}
gallery.hidden=false;
label();
new ResizeObserver(render).observe(track);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(track);
})();
