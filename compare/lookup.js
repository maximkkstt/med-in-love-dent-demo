(()=>{
 const root=document.querySelector('.concept-6');
 const field=root.querySelector('input');
 const count=root.querySelector('.search-count span');
 const links=[...root.querySelectorAll('.search-list>a')];
 const aliases=['осмотр прием проверить снимок диагностика','чистка налет камень ультразвук airflow','отбелить осветлить','пломба пломбирование кариес','пульпит нерв эндодонтия периодонтит','скол восстановить зуб реставрация','коронка цирконий металлокерамика протезирование','винир керамика','имплант коронка протез'];
 const norm=s=>s.toLowerCase().replaceAll('ё','е').trim();
 const buttons=root.querySelectorAll('.samples button');
 function filter(){
   const query=norm(field.value);
   let total=0;
   links.forEach((link,i)=>{
     const words=norm(link.textContent+' зубы зубов '+aliases[i]);
     link.hidden=!query.split(/\s+/).every(word=>words.includes(word));
     if(!link.hidden)total++;
   });
   buttons.forEach(b=>b.setAttribute('aria-pressed',norm(b.textContent)===query));
   count.textContent=String(total).padStart(2,'0');
   root.querySelector('.search-list p').hidden=total>0;
 }
 field.parentElement.hidden=root.querySelector('.samples').hidden=false;
 field.addEventListener('input',filter);
 buttons.forEach(b=>b.onclick=()=>{
   field.value=norm(b.textContent)===norm(field.value)?'':b.textContent;
   filter();
 });
 filter();
})();
