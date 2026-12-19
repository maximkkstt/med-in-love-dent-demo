(()=>{
 const choices=document.querySelector('.intent-options');
 const panels=document.querySelectorAll('.results');
 function select(index){
   panels.forEach((panel,i)=>{
     panel.hidden=i!==index;
     choices.children[i].setAttribute('aria-pressed',String(i===index));
   });
 }
 panels.forEach((panel,i)=>{
   panel.querySelector('h3').hidden=true;
   choices.children[i].onclick=()=>select(i);
 });
 select(0);
 choices.hidden=false;
})();
