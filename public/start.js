import {userId,logout} from './db.js';

// Ignore obsolete email links without accepting credentials from URLs.
const fragment=new URLSearchParams(location.hash.slice(1));
const query=new URLSearchParams(location.search);
const obsolete=['access_token','refresh_token','token_hash','error_code','error_description'];
if(obsolete.some(k=>fragment.has(k)||query.has(k)))history.replaceState(null,'',location.pathname);

const signedIn=Boolean(userId());
document.getElementById('signin').hidden=signedIn;
document.getElementById('orders').hidden=!signedIn;
document.getElementById('logout').hidden=!signedIn;
document.getElementById('logout').onclick=logout;
await import('./shop.js');
