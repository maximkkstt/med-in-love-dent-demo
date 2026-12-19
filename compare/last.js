(()=>{
const booking = document.querySelector('#footer-booking');
const mainFields = booking.querySelector('.fields-wrap');
const choice = mainFields.querySelector('.footer-fields');
const contact = mainFields.querySelector('.contact-step');
const submit = booking.querySelector('button[type=submit]');
const dateField = choice.querySelector('input');
const nextStep = document.createElement('button');
nextStep.type = 'button';
nextStep.className = 'button';
nextStep.textContent = 'Далее  →';
submit.before(nextStep);
const edit = document.createElement('button');
edit.type = 'button';
edit.className = 'revise';
contact.prepend(edit);
const statusLine = document.createElement('p');
statusLine.setAttribute('aria-live','polite');
mainFields.prepend(statusLine);
function showContact(second) {
  choice.hidden = nextStep.hidden = second;
  contact.hidden = submit.hidden = !second;
  statusLine.textContent = second ? '02 / 02   Контакты' : '01 / 02   Услуга и дата';
  if (second) {
    edit.textContent = '←  '+choice.querySelector('select').value+(dateField.value ? ' · '+dateField.value.split('-').reverse().join('.') : '');
  }
}
showContact(false);
nextStep.onclick = () => {
  if (!dateField.reportValidity()) return;
  showContact(true);
  edit.focus();
};
edit.onclick = () => {
  showContact(false);
  choice.querySelector('select').focus();
};
booking.addEventListener('keydown',event=>{
  if(event.key==='Enter' && event.target===dateField){
    event.preventDefault();
    nextStep.click();
  }
});

})();
