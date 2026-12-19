(() => {
 const rail=document.querySelector('.treatments');
 const cards=[...rail.children];
 const select=document.querySelector('#footer-service');
 const [prev,next]=document.querySelectorAll('.arrows button');
 function update(){
   prev.disabled=rail.scrollLeft<1;
   next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-1;
 }
 function sync(){
   cards.forEach((b,i)=>b.setAttribute('aria-pressed',i===select.selectedIndex));
   const active=cards[select.selectedIndex];
   const container=rail.getBoundingClientRect(), box=active.getBoundingClientRect();
   if(box.left<container.left||box.right>container.right)
     rail.scrollTo({left:rail.scrollLeft+box.left-container.left-4});
 }
 cards.forEach((b,i)=>b.onclick=()=>{
   select.selectedIndex=i;
   select.dispatchEvent(new Event('change',{bubbles:true}));
 });
 prev.onclick=()=>rail.scrollBy({left:-(cards[1].offsetLeft-cards[0].offsetLeft)});
 next.onclick=()=>rail.scrollBy({left:cards[1].offsetLeft-cards[0].offsetLeft});
 select.addEventListener('change',sync);
 rail.addEventListener('scroll',update,{passive:true});
 new ResizeObserver(update).observe(rail);
 window.addEventListener('pageshow',sync);
 update();sync();
})();

