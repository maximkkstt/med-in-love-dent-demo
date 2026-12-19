(()=>{
 const root=document.querySelector('.directions');
 const questions=root.querySelectorAll('button');
 const answers=root.querySelectorAll('.answer');
 questions.forEach((button,i)=>button.onclick=()=>{
   questions.forEach((q,j)=>{
     q.setAttribute('aria-pressed',String(i===j));
     answers[j].hidden=i!==j;
   });
   if(root.querySelector('.ask') && matchMedia('(max-width:760px)').matches){
     button.after(root.querySelector('.paper'));
     button.scrollIntoView({block:'nearest'});
   }
 });
 const ask=root.querySelector('.ask');
 if(ask){
   const phone=matchMedia('(max-width:760px)');
   const layout=()=>{
     const sheet=root.querySelector('.paper');
     if(phone.matches)ask.querySelector('[aria-pressed=true]').after(sheet);
     else root.append(sheet);
   };
   layout();
   phone.addEventListener('change',layout);
 }
 const slider=root.querySelector('input');
 if(slider){
   const draw=()=>slider.parentElement.style.setProperty('--cut',slider.value+'%');
   slider.addEventListener('input',draw);
   draw();
 }
})();
