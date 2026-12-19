(()=>{
 const track=document.querySelector('.dir-track');
 const controls=document.querySelector('.dir-controls');
 const [back,forward]=controls.querySelectorAll('button');
 controls.hidden=false;
 function refresh(){
   const end=track.scrollWidth-track.clientWidth;
   back.disabled=track.scrollLeft<=1;
   forward.disabled=track.scrollLeft>=end-1;
   controls.style.setProperty('--size',100*track.clientWidth/track.scrollWidth+'%');
   controls.style.setProperty('--pos',100*track.scrollLeft/track.clientWidth+'%');
 }
 function move(direction){
   const [a,b]=track.children;
   track.scrollBy({left:direction*(b.offsetLeft-a.offsetLeft),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
 }
 back.onclick=()=>move(-1);
 forward.onclick=()=>move(1);
 track.addEventListener('scroll',refresh);
 new ResizeObserver(refresh).observe(track);
 refresh();
})();
