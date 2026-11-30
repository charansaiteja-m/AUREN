const form=document.getElementById('account-form');
const message=document.getElementById('auth-message');
form.addEventListener('submit',async event=>{
 event.preventDefault();
 const button=form.querySelector('button');
 if(button.disabled)return;
 button.disabled=true;message.textContent='';
 try{
  const {login}=await import('./db.js');
  const data=new FormData(form), register=form.dataset.mode==='register';
  const profile=register?{full_name:data.get('name').trim(),phone:data.get('phone').trim()}:undefined;
  if(register&&(!profile.full_name||!/^\+?[\d\s().-]+$/.test(profile.phone)||!/^\d{7,15}$/.test(profile.phone.replace(/\D/g,''))))throw Error('Enter your name and a valid phone number.');
  const active=await login(data.get('email').trim(),data.get('password'),profile);
  if(active){location.assign('/');return}
  message.textContent='Check your inbox to confirm your email, then sign in.';
 }catch(e){message.textContent=e.status===429?'Account service is busy. You can continue shopping and try again later.':e.message}
 finally{button.disabled=false}
});