import {login} from './db.js';

const form=document.getElementById('account-form');
const message=document.getElementById('auth-message');
const register=form.dataset.mode==='register';

function explain(error){
 if(error.status===429)return 'Too many requests. Try again later.';
 if(error.code==='invalid_credentials'||/invalid login credentials/i.test(error.message))return 'Incorrect email or password.';
 if(error.code==='user_already_exists'||error.code==='email_exists')return 'An account already exists. Sign in instead.';
 if(error.code==='email_not_confirmed')return 'This account is not active. Contact the store administrator.';
 return error.message;
}

form.addEventListener('submit',async event=>{
 event.preventDefault();
 const button=form.querySelector('button');
 if(button.disabled)return;
 button.disabled=true;
 message.textContent='';
 try{
  const data=new FormData(form);
  const profile=register?{full_name:data.get('name').trim(),phone:data.get('phone').trim()}:undefined;
  if(register&&(!profile.full_name||!/^\+?[\d\s().-]+$/.test(profile.phone)||!/^\d{7,15}$/.test(profile.phone.replace(/\D/g,''))))throw Error('Enter your name and a valid phone number.');
  await login(data.get('email'),data.get('password'),profile);
  location.replace('/');
 }catch(error){
  message.textContent=explain(error);
 }finally{
  button.disabled=false;
 }
});
