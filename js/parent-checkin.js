const messages={
  worked:['MashaAllah. Keep the next step small and consistent.'],
  'needed-help':['That is useful feedback. The next step can include discussion with a parent, teacher or alim rather than simply adding more content.'],
  'too-long':['Make it smaller. A shorter activity that is actually completed is better than an overwhelming plan.'],
  'not-interested':['Try changing the format or topic before increasing the amount of content. A video, story, audio or activity may fit better.']
};
const key='shia-resource-hub-parent-checkins';

document.addEventListener('DOMContentLoaded',()=>{
  const out=document.getElementById('checkinResult');
  const cards=document.querySelectorAll('.checkin-card');
  if(!out||!cards.length)return;

  cards.forEach(card=>{
    card.addEventListener('click',()=>{
      const value=card.dataset.value;
      const message=messages[value]?.[0]||'Choose a small next step and review how it works.';
      try{
        const data=JSON.parse(localStorage.getItem(key)||'{}');
        data[value]=(data[value]||0)+1;
        localStorage.setItem(key,JSON.stringify(data));
      }catch{}
      out.innerHTML='<p class="eyebrow">Next step</p><h2>'+message+'</h2><p>This check-in is guidance for your next decision; it is not a judgment about your child.</p>';
      out.hidden=false;
      cards.forEach(item=>{
        item.classList.toggle('is-selected',item===card);
        item.setAttribute('aria-pressed',String(item===card));
      });
    });
  });
});
