const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
if(toggle&&nav){
  toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
}
const year=document.getElementById('year');if(year)year.textContent=new Date().getFullYear();
const revealItems=document.querySelectorAll('.panel,.section-head,.certificate-grid>a');
revealItems.forEach(el=>el.classList.add('reveal'));
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12});
 revealItems.forEach(el=>observer.observe(el));
}else revealItems.forEach(el=>el.classList.add('is-visible'));
const form=document.getElementById('contactForm');
if(form){
 const status=document.createElement('p');status.className='form-status';status.setAttribute('role','status');form.append(status);
 form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('button[type="submit"]');button.disabled=true;button.textContent='Sending…';status.textContent='';
  const data=Object.fromEntries(new FormData(form).entries());
  try{
   const response=await fetch(`${window.PORTFOLIO_API_URL||''}/api/contact`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
   const result=await response.json();if(!response.ok)throw new Error(result.error||'Unable to send your message.');
   form.reset();status.textContent='Thanks! Your message has been received.';
  }catch(error){status.textContent=`${error.message} You can also email riteshsingh20003@gmail.com directly.`;}
  finally{button.disabled=false;button.innerHTML='Send message <span>↗</span>';}
 });
}
