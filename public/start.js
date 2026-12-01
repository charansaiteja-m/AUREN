import {userId,logout,finishAuthRedirect,takeAuthNotice} from './db.js';
const authResult=await finishAuthRedirect();
if(authResult==='error'||authResult==='recovery')location.replace('/signin.html');
else {
 const signedIn=Boolean(userId());
 document.getElementById('signin').hidden=signedIn;
 document.getElementById('orders').hidden=!signedIn;
 document.getElementById('logout').hidden=!signedIn;
 document.getElementById('logout').onclick=logout;
 await import('./shop.js');
 const notice=takeAuthNotice();if(notice)document.getElementById('notice').textContent=notice;
}
