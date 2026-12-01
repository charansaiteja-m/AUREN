import {login,finishAuthRedirect,takeAuthNotice,resendConfirmation,requestPasswordReset,hasRecovery,updateRecoveredPassword} from './db.js';
const form=document.getElementById('account-form');
const message=document.getElementById('auth-message');
const result=await finishAuthRedirect();
if(result==='signed-in'){location.replace('/');}
else {
 message.textContent=takeAuthNotice();
 const register=form.dataset.mode==='register';
 const recovery=!register&&hasRecovery();
 if(recovery){
  document.querySelector('h1').textContent='Set a new password';
  form.innerHTML='<label class="field">New password<input type="password" name="password" autocomplete="new-password" minlength="6" required></label><button class="primary">Update password</button>';
  message.textContent='Enter a new password for your verified account.';
 }
 const explain=e=>e.status===429?'Too many requests. Wait before trying again.':e.code==='email_not_confirmed'?'Your email is not verified yet. Open your confirmation email or request a new link.':e.code==='invalid_credentials'||/invalid login credentials/i.test(e.message)?'Email or password is incorrect, or confirmation is incomplete. Check your email, resend confirmation or reset your password.':e.message;
 if(!recovery){
  const help=document.createElement('div');
  help.innerHTML='<p><button type="button" class="secondary" data-action="resend">Resend confirmation email</button></p><p><button type="button" class="secondary" data-action="reset">Forgot password?</button></p>';
  form.after(help);
  help.addEventListener('click',async e=>{
   const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
   const email=form.elements.email;if(!email.reportValidity())return;
   b.disabled=true;
   try{if(b.dataset.action==='resend')await resendConfirmation(email.value);else await requestPasswordReset(email.value);
    message.textContent='If this address is eligible, an email has been sent. Open the newest link in the same browser. Keep the AUREN server running.';
   }catch(err){message.textContent=explain(err)}finally{b.disabled=false}
  });
 }
 form.addEventListener('submit',async event=>{
  event.preventDefault();const button=form.querySelector('button');if(button.disabled)return;
  button.disabled=true;message.textContent='';
  try{
   const data=new FormData(form);
   if(recovery){await updateRecoveredPassword(data.get('password'));location.replace('/');return;}
   const profile=register?{full_name:data.get('name').trim(),phone:data.get('phone').trim()}:undefined;
   if(register&&(!profile.full_name||!/^\+?[\d\s().-]+$/.test(profile.phone)||!/^\d{7,15}$/.test(profile.phone.replace(/\D/g,''))))throw Error('Enter your name and a valid phone number.');
   const active=await login(data.get('email'),data.get('password'),profile);
   if(active){location.replace('/');return;}
   message.textContent='Check your inbox for the confirmation email. Open the newest link in this browser. AUREN will sign you in when confirmation succeeds.';
  }catch(e){message.textContent=explain(e)}finally{button.disabled=false}
 });
}
