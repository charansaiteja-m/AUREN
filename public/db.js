const config=await fetch('/config.json').then(r=>r.json());
if(!config.url||!config.key)throw Error('Add the Supabase project URL and publishable key to .env, then restart the store.');
const storage='auren-session:'+config.url;
let session=null;
try{session=JSON.parse(sessionStorage.getItem(storage)||'null')}catch{sessionStorage.removeItem(storage)}
let refreshing;
function save(value){session=value;if(value)sessionStorage.setItem(storage,JSON.stringify(value));else sessionStorage.removeItem(storage)}
async function send(path,options={},token){
 const response=await fetch(config.url+path,{...options,headers:{apikey:config.key,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...options.headers}});
 const raw=await response.text();let body;try{body=raw?JSON.parse(raw):null}catch{throw Error('Unexpected response from Supabase.')}
 if(!response.ok)throw Object.assign(Error(body?.message||body?.msg||body?.error_description||'Request failed.'),{status:response.status,code:body?.error_code||body?.code});
 return body;
}
export async function login(email,password,profile){
 email=email.trim().toLowerCase();
 const value=await send(profile?'/auth/v1/signup':'/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify(profile?{email,password,data:profile}:{email,password})});
 if(!value?.access_token||!value?.refresh_token||!value?.user?.id)throw Error(profile?'Account could not be signed in. Contact the store administrator if the problem persists.':'Unable to sign in.');
 save(value);
 return true;
}
async function token(){
 if(!session)throw Error('Sign in to shop.');
 if(session.expires_at*1000>Date.now()+45000)return session.access_token;
 if(!refreshing)refreshing=send('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:session.refresh_token})}).then(value=>{save(value);return value.access_token}).catch(e=>{if([400,401,403].includes(e.status)){save(null);location.reload()}throw e}).finally(()=>{refreshing=null});
 return refreshing;
}
export const userId=()=>session?.user?.id;
export async function logout(){try{await send('/auth/v1/logout',{method:'POST'},await token())}finally{save(null);location.reload()}}
export async function api(path,data){
 const auth=path==='shop'&&!session?undefined:await token();
 const rest=(endpoint,options)=>send('/rest/v1/'+endpoint,options,auth);
 const post=(endpoint,payload)=>rest(endpoint,{method:'POST',body:JSON.stringify(payload)});
 async function readPages(endpoint){
  const rows=[],batch=250;
  for(let offset=0;;offset+=batch){
   const page=await rest(endpoint+'&limit='+batch+'&offset='+offset);
   rows.push(...page);if(page.length<batch)return rows;
  }
 }
 if(path==='shop'){
 const [products,variants,admin]=await Promise.all([readPages('hm_products?select=*&order=id'),readPages('hm_variants?select=*&order=product,colour,id'),auth?post('rpc/hm_is_admin',{}):false]);return {products,variants,admin};
 }
 if(path==='orders'||path==='admin/orders'){
 const filter=path==='orders'?'&buyer=eq.'+encodeURIComponent(userId()):'';
 return rest('hm_orders?select=id,created,items,total,status&order=created.desc'+filter);
 }
 if(path==='checkout')return {id:await post('rpc/hm_checkout',{bag:data.items,retry_key:data.key})};
 if(path==='admin/product')return {id:await post('rpc/hm_add_product',{item:data})};
 const field=path==='admin/stock'?'stock':'status';
 const table=field==='stock'?'hm_variants':'hm_orders';
 const rows=await rest(table+'?select=id&id=eq.'+encodeURIComponent(data.id),{method:'PATCH',headers:{Prefer:'return=representation'},body:JSON.stringify({[field]:data[field]})});
 if(rows.length!==1)throw Error('Update was not applied. Check your admin access.');
 return {ok:true};
}
