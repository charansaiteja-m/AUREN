import {test} from 'node:test';
import assert from 'node:assert/strict';
let seq=0;

async function setup(mode='success'){
 const store=new Map(),calls=[];
 globalThis.sessionStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const payload={access_token:'a',refresh_token:'r',expires_at:Math.floor(Date.now()/1000)+3600,user:{id:'u',email:'demo@example.com'}};
 globalThis.fetch=async(url,opt={})=>{
  calls.push({url,opt});
  if(url==='/config.json')return new Response(JSON.stringify({url:'https://example.supabase.co',key:'public'}));
  const status=mode==='invalid'?400:200;
  const body=mode==='invalid'?{error_code:'invalid_credentials',msg:'Invalid login credentials'}:mode==='no-session'?{id:'u'}:payload;
  return new Response(JSON.stringify(body),{status});
 };
 const db=await import('../public/db.js?test='+seq++);
 return {db,calls,store};
}

test('registration immediately stores a session without email redirects',async()=>{
 const {db,calls,store}=await setup();
 assert.equal(await db.login(' DEMO@example.com ','password123',{full_name:'Demo User',phone:'9999999999'}),true);
 assert.equal(calls[1].url,'https://example.supabase.co/auth/v1/signup');
 assert.deepEqual(JSON.parse(calls[1].opt.body),{email:'demo@example.com',password:'password123',data:{full_name:'Demo User',phone:'9999999999'}});
 assert.equal(db.userId(),'u');
 assert.ok([...store.values()].every(v=>!v.includes('password123')));
});

test('password sign-in uses the stored account',async()=>{
 const {db,calls}=await setup();
 assert.equal(await db.login('Demo@example.com','password123'),true);
 assert.equal(calls[1].url,'https://example.supabase.co/auth/v1/token?grant_type=password');
 assert.equal(db.userId(),'u');
});

test('incorrect credentials never create a session',async()=>{
 const {db}=await setup('invalid');
 await assert.rejects(db.login('demo@example.com','wrong'),e=>e.code==='invalid_credentials');
 assert.equal(db.userId(),undefined);
});

test('registration without a session fails without email workflow',async()=>{
 const {db}=await setup('no-session');
 await assert.rejects(db.login('demo@example.com','password123',{full_name:'Demo',phone:'9999999999'}),/Account could not be signed in/);
 assert.equal(db.userId(),undefined);
});
