(() => {
 const cal=document.querySelector('.calendar'), input=document.querySelector('#footer-date');
 const [prev,next]=cal.querySelectorAll('.month button');
 const days=cal.querySelector('.days');
 const date=s=>new Date(s+'T12:00:00');
 const format=(d,options)=>d.toLocaleDateString('ru-RU',options);
 let cursor;
 function render(){
   const y=cursor.getFullYear(), m=cursor.getMonth();
   prev.disabled=cursor<=date(input.min);
   cal.querySelector('strong').textContent=format(cursor,{month:'long'})+' '+y;
   days.replaceChildren();
   for(let n=1;n<=new Date(y,m+1,0).getDate();n++){
     const d=new Date(y,m,n);
     const iso=d.toLocaleDateString('sv-SE');
     const b=document.createElement('button');
     b.type='button';b.textContent=n;
     b.disabled=iso<input.min;
     b.setAttribute('aria-label',format(d,{day:'numeric',month:'long',year:'numeric'}));
     b.setAttribute('aria-pressed',iso===input.value);
     if(n===1)b.style.gridColumnStart=(d.getDay()+6)%7+1;
     b.onclick=()=>{input.value=input.value===iso?'':iso;input.dispatchEvent(new Event('input',{bubbles:true}));days.children[n-1].focus({preventScroll:true})};
     days.append(b);
   }
 }
 function sync(){
   if(!input.value && cursor){render();return}
   const picked=date(input.value||input.min);
   cursor=new Date(picked.getFullYear(),picked.getMonth(),1);
   render();
 }
 prev.onclick=()=>{cursor.setMonth(cursor.getMonth()-1);render()};
 next.onclick=()=>{cursor.setMonth(cursor.getMonth()+1);render()};
 input.addEventListener('input',sync);
 window.addEventListener('pageshow',sync);
 sync();cal.hidden=false;
})();

