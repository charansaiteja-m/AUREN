import {test} from 'node:test';
import assert from 'node:assert/strict';
let seq=0;
async function setup(hash='',search=''){
 const store=new Map(), calls=[];
 globalThis.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 globalThis.location={hash,search,pathname:'/',origin:'http://127.0.0.1:4176'};
 globalThis.history={replaceState:()=>{location.hash='';location.search='';}};
 let failUser=false;
 const payload={access_token:'a',refresh_token:'r',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'u',email:'demo@example.com'}};
 globalThis.fetch=async(url,opt={})=>{
  calls.push({url,opt});
  const body=url==='/config.json'?{url:'https://example.supabase.co',key:'public'}:url.endsWith('/auth/v1/user')?failUser?{message:'Invalid JWT'}:payload.user:url.includes('/token?')?payload:{};
  return new Response(JSON.stringify(body),{status:failUser&&url.endsWith('/auth/v1/user')?401:200});
 };
 const db=await import('../public/db.js?test='+seq++);
 return {db,calls,store,fail:()=>{failUser=true}};
}
const link='#access_token=a&refresh_token=r&expires_in=3600&type=signup';
test('confirmation validates user and stores session, strips URL',async()=>{const {db,calls}=await setup(link);assert.equal(await db.finishAuthRedirect(),'signed-in');assert.equal(db.userId(),'u');assert.equal(location.hash,'');assert.equal(calls[1].opt.headers.Authorization,'Bearer a');assert.match(db.takeAuthNotice(),/verified/);assert.equal(db.takeAuthNotice(),'');});
test('ordinary product hash survives',async()=>{const {db}=await setup('#product/abc');assert.equal(await db.finishAuthRedirect(),null);assert.equal(location.hash,'#product/abc');});
test('expired link shows actionable error',async()=>{const {db}=await setup('#error=access_denied&error_code=otp_expired');assert.equal(await db.finishAuthRedirect(),'error');assert.match(db.takeAuthNotice(),/expired/);assert.equal(db.userId(),undefined);});
test('invalid access token cannot sign in',async()=>{const {db,fail}=await setup(link);fail();assert.equal(await db.finishAuthRedirect(),'error');assert.equal(db.userId(),undefined);});
test('recovery uses separate token and signs in after password update',async()=>{const {db,calls}=await setup(link.replace('signup','recovery'));assert.equal(await db.finishAuthRedirect(),'recovery');assert.equal(db.userId(),undefined);assert.equal(db.hasRecovery(),true);await db.updateRecoveredPassword('newpassword');assert.equal(db.hasRecovery(),false);assert.equal(db.userId(),'u');assert.ok(calls.some(c=>c.opt.method==='PUT'));});
test('resend and reset use same storefront origin',async()=>{const {db,calls}=await setup();await db.resendConfirmation(' DEMO@EXAMPLE.COM ');await db.requestPasswordReset('demo@example.com');assert.match(calls[1].url,/resend\?redirect_to=http%3A%2F%2F127.0.0.1%3A4176/);assert.equal(JSON.parse(calls[1].opt.body).email,'demo@example.com');assert.match(calls[2].url,/recover\?redirect_to=/);});
test('password login remains supported',async()=>{const {db,calls}=await setup();assert.equal(await db.login('Demo@example.com','pass'),true);assert.equal(db.userId(),'u');assert.equal(JSON.parse(calls[1].opt.body).email,'demo@example.com');});
