import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,sep,extname} from 'node:path';
const root=fileURLToPath(new URL('./public/',import.meta.url));
const url=process.env.SUPABASE_URL?.replace(/\/$/,'');
const key=process.env.SUPABASE_PUBLISHABLE_KEY;
const port=Number(process.env.PORT||4176);
if(!url||!key||key.startsWith('sb_secret_'))throw Error('Set SUPABASE_URL and the public Supabase key in .env. See README.md.');
if(!key.startsWith('sb_publishable_')){let role;try{role=JSON.parse(Buffer.from(key.split('.')[1],'base64url')).role}catch{}if(role!=='anon')throw Error('Use a publishable key or the legacy anon key.')}
const server=createServer(async(req,res)=>{
 try{const path=new URL(req.url,'http://localhost').pathname;
 if(path==='/config.json'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({url,key}))}
 const file=resolve(root,'.'+(path==='/'?'/index.html':path));if(!file.startsWith(resolve(root)+sep))throw Error();
 const bytes=await readFile(file);res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.jpg':'image/jpeg','.svg':'image/svg+xml'})[extname(file)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end('Not found')}
});
server.on('error',err=>{if(err.code==='EADDRINUSE'){console.error('AUREN port '+port+' is already in use. If AUREN is open, use the existing browser tab; otherwise stop the process using this port. No other process was stopped.');process.exitCode=1;}else{console.error(err.message);process.exitCode=1;}});
server.listen(port,'127.0.0.1',()=>{const address='http://127.0.0.1:'+port;console.log('AUREN is ready: '+address);if(process.platform==='win32'&&process.env.AUREN_OPEN_BROWSER==='1'){const child=spawn('cmd.exe',['/d','/c','start','',address],{stdio:'ignore',windowsHide:true,detached:true});child.on('error',()=>console.log('Open '+address+' manually.'));child.unref();}});
