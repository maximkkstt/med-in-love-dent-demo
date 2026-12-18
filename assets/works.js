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
// Stable positions keep each print on its own path for the entire circuit.
const layout = [
  [1,.015,-3,0],[.65,-.16,7,.04],[.84,.12,-6,-.08],[.56,-.09,4,-.18],
  [.96,-.03,5,-.23],[.7,.15,-8,-.19],[.81,-.13,3,-.22],
  [.59,.16,8,-.27],[1.02,-.01,-4,-.3],[.67,-.15,-8,-.24],
  [.88,.1,5,-.22],[.62,-.13,-5,-.21],[.91,-.045,-7,-.12],[.71,.14,6,-.05]
];
const spacing=()=>Math.max(track.clientHeight*(track.clientWidth<640?.33:.315),track.clientWidth/11);
function render(){
  const height=track.clientHeight, width=track.clientWidth;
  const step = spacing();
  const edge = width / 2 + step * .62;
  cards.forEach((card,i)=>{
    const d = wrap(i-pos+cards.length/2)-cards.length/2;
    const [size,level,tilt,offset]=layout[i%layout.length];
    const center=Math.exp(-d*d*1.65);
    const compact=width<640;
    const x = (d + offset*(1-center)*(compact?.28:1)) * step;
    const depth = Math.min(1,Math.abs(x)/edge);
    card.hidden = Math.abs(x)>edge;
    card.tabIndex = Math.abs(d)<.5 ? 0 : -1;
    if(card.hidden) return;
    const across=Math.exp(-Math.pow((x-height*.12)/(height*(compact?.39:.43)),4));
    const y = height*((level*1.35-.08+.025*Math.sin(i*3.7+d*1.3))*(1-across)+across*(.235+level*.15));
    const scale=(size*.81*(1-across)+across*(.52+.065*center))*(1-depth*.09);
    card.style.zIndex = Math.round(100*scale);
    card.style.opacity = Math.min(1,(1-depth)*9);
    card.style.transform = 'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0)';
    card.style.setProperty('--pose','rotateY('+(-x/edge*26)+'deg) rotateZ('+(tilt*(1-center*.8)+1.8*Math.sin(d+i))+'deg) scale('+scale+')');
    const limit=Math.max(0,width/2-height*.257);
    card.style.setProperty('--lift','translate('+ (Math.max(-limit,Math.min(limit,x))-x)+'px,'+(-y*.68)+'px) scale(1.13)');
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
function loadGallery(){
  if(track.classList.contains('ready')) return;
  track.classList.add('ready');
  for(const img of track.querySelectorAll('img[data-src]')) img.src=img.dataset.src;
}
function show(index){
  loadGallery();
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
cards.forEach(card=>{
  const paper=document.createElement('span');
  paper.append(card.querySelector('img'));
  card.append(paper);
  let timer;
  card.onpointerenter=e=>{
    if(e.pointerType!=='mouse'||drag)return;
    hover=true;target=pos;
    clearTimeout(timer);
    card.classList.remove('returning');
    card.classList.add('raised');
  };
  card.onpointerleave=()=>{
    if(!card.classList.contains('raised'))return;
    card.classList.replace('raised','returning');
    timer=setTimeout(()=>card.classList.remove('returning'),380);
    hover=false;start();
  };
});
track.onfocusout=()=>start();
for(const area of [track,frame]){
  area.onpointerdown=e=>{drag={x:e.clientX,base:pos};moved=false};
  area.onpointermove=e=>{
    if(!drag) return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>9){moved=true;area.setPointerCapture(e.pointerId)}
    if(moved && area===track){target=pos=drag.base-dx/spacing();render()}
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
// Prepare the photos shortly before the gallery scrolls into view.
new IntersectionObserver(([entry], observer)=>{
  if(!entry.isIntersecting) return;
  loadGallery();
  observer.disconnect();
},{rootMargin:'350px 0px'}).observe(track);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(track);
})();
