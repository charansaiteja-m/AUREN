import {userId,logout} from './db.js';
const signedIn=Boolean(userId());
document.getElementById('signin').hidden=signedIn;
document.getElementById('orders').hidden=!signedIn;
document.getElementById('logout').hidden=!signedIn;
document.getElementById('logout').onclick=logout;
await import('./shop.js');