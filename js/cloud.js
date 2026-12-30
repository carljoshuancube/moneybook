'use strict';
/* Ncube Money Book: accounts (Neon Auth), saving (Neon Data API), profile photo, loyalty points.
   /auth/* and /db/* are rewritten by vercel.json to Neon, so cookies stay first-party. */

let USER=null, JWT='', JEXP=0, ISADMIN=false, POINTS=0, BOOK=null, BOOKS=[];
let live=false, synced={}, setSynced='', flushT=0, flushing=false, saveErr=0, pollT=0;
const TERMS_V='1.0';
function termsPending(){try{const t=JSON.parse(localStorage.getItem('mb-terms')||'null');return !!(t&&t.v===TERMS_V&&USER&&t.email===(USER.email||'').toLowerCase())}catch(e){return false}}
const COLS=['accounts','tx','docs','recv','budgets','goals','payables'];
const SHARED=['cur','company','phone','logo','email','address','pay','signer','wa','names','xcats'];
const clone=v=>JSON.parse(JSON.stringify(v));
const sharedSet=()=>{const o={};SHARED.forEach(k=>o[k]=S.set[k]??'');return o};
const RULES={register:[100,'Joining Money Book'],tour:[25,'Taking the feature tour'],photo:[20,'Adding your picture'],daily:[5,'Opening the app (once a day)'],tx:[2,'Each deposit or expense (15 a day)'],doc:[5,'Each quote or invoice (6 a day)'],report:[3,'Sending a report (3 a day)'],tip:[2,'Reading a money tip (5 a day)'],budget:[5,'Setting a budget (3 a day)'],goal:[5,'Setting a goal (3 a day)'],calc:[1,'Using a calculator (5 a day)'],share:[10,'Sharing your book with a partner']};

/* ---------- auth API ---------- */
async function authApi(path,body,method){
  const r=await fetch('/auth/'+path,{method:method||(body?'POST':'GET'),credentials:'include',headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined});
  let j=null;try{j=await r.json()}catch(e){}
  if(!r.ok){const e=new Error(j&&(j.message||j.error?.message)||('Error '+r.status));e.code=j&&(j.code||j.error?.code);e.status=r.status;throw e}
  return {data:j,res:r};
}
function jwtExp(t){try{return JSON.parse(atob(t.split('.')[1].replace(/-/g,'+').replace(/_/g,'/'))).exp*1000}catch(e){return Date.now()+5*60e3}}
async function session(){
  const {data,res}=await authApi('get-session');
  const t=res.headers.get('set-auth-jwt');if(t){JWT=t;JEXP=jwtExp(t)}
  return data&&data.user?data:null;
}
async function jwt(force){
  if(!force&&JWT&&Date.now()<JEXP-60e3)return JWT;
  const s=await session();
  if(!s)throw Object.assign(new Error('Your session has ended. Please sign in again.'),{status:401});
  if(!JWT||Date.now()>=JEXP-60e3){try{const {data}=await authApi('token');if(data&&data.token){JWT=data.token;JEXP=jwtExp(JWT)}}catch(e){}}
  return JWT;
}
async function db(path,{method='GET',body,prefer}={},retry){
  const t=await jwt(retry);const h={Authorization:'Bearer '+t};
  if(body!==undefined)h['Content-Type']='application/json';if(prefer)h.Prefer=prefer;
  const r=await fetch('/db/'+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)});
  if(r.status===401&&!retry)return db(path,{method,body,prefer},true);
  const tx=await r.text();
  if(!r.ok){let m=tx;try{m=JSON.parse(tx).message||tx}catch(e){}throw new Error(m||('Error '+r.status))}
  return tx?JSON.parse(tx):null;
}
const rpc=(fn,args={})=>db('rpc/'+fn,{method:'POST',body:args});

/* ---------- welcome screen and auth steps ---------- */
function lastUser(){try{return JSON.parse(localStorage.getItem('mb-last')||'null')}catch(e){return null}}
function rememberUser(){try{localStorage.setItem('mb-last',JSON.stringify({name:PROFILE.name,photo:PROFILE.photo||'',email:PROFILE.email}))}catch(e){}}
function paintWelcome(){
  const L=lastUser();
  if(L&&L.photo)$('#wimg').src=L.photo;
  $('#wtitle').textContent=L&&L.name?'Welcome back, '+L.name.split(' ')[0]:'Welcome';
}
let AUTH={step:'start',email:'',name:'',pw:'',known:null};
function authStep(step,msg){
  AUTH.step=step;const f=$('#auth'),E=v=>esc(v||'');
  const pw=(n,l,auto)=>`<label>${l}<span class="pw"><input name="${n}" type="password" minlength="8" autocomplete="${auto}" required><button type="button" data-showpw>Show</button></span></label>`;
  const back=`<button type="button" class="wlink" data-step="start">Back</button>`;
  const H={
   wait:()=>`<div class="wwait"><span class="wav">${PROFILE&&PROFILE.photo?`<img src="${E(PROFILE.photo)}" alt="">`:E(((PROFILE&&PROFILE.name)||'?')[0].toUpperCase())}</span><b>Thanks, ${E(((PROFILE&&PROFILE.name)||'').split(' ')[0]||'there')}. Your account is waiting for approval.</b>
     <p class="wfine" style="font-size:15px">Carl knows everyone who uses Money Book, so each new account is approved by hand. Send him a WhatsApp to let him know it's you. This page opens your money book as soon as you're approved.</p></div>
     <a class="wbtn wwa" href="${waApprove()}" target="_blank" rel="noopener">${ic('wa')}WhatsApp Carl: +263 77 428 0811</a>
     <div class="wrow"><button type="button" class="wlink" data-recheck>Check again</button><button type="button" class="wlink" data-wout>Sign out</button></div>`,
   declined:()=>`<div class="wwait"><b>Your account wasn't approved.</b><p class="wfine" style="font-size:15px">If you think this is a mistake, send Carl a WhatsApp on +263 77 428 0811.</p></div>
     <a class="wbtn wwa" href="${waApprove(true)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp Carl</a><div class="wrow"><button type="button" class="wlink" data-wout>Sign out</button></div>`,
   start:()=>`${AUTH.known?`<button type="button" class="wbtn" data-cont>${AUTH.known.photo?`<img alt="" src="${E(AUTH.known.photo)}">`:''}<b>Continue as ${E(AUTH.known.name.split(' ')[0])}</b></button>`:''}
     <button type="button" class="${AUTH.known?'wghost':'wbtn'}" data-step="signin">Sign in ${ic('out')}</button>
     <button type="button" class="wghost" data-step="signup">Create a free account</button>
     <div class="or">or</div><button type="button" class="wlink" data-demo>Explore the demo with made-up data</button>`,
   signin:()=>`<label>Email<input name="email" type="email" autocomplete="email" required value="${E(AUTH.email)}"></label>${pw('pw','Password','current-password')}
     <button class="wbtn">Sign in ${ic('out')}</button><div class="wrow"><button type="button" class="wlink" data-step="forgot">Forgot password?</button><button type="button" class="wlink" data-step="signup">Create account</button></div>${back}`,
   signup:()=>`<label>Your name<input name="name" autocomplete="name" required value="${E(AUTH.name)}"></label><label>Email<input name="email" type="email" autocomplete="email" required value="${E(AUTH.email)}"></label>${pw('pw','Password (8 or more characters)','new-password')}
     <label class="wagree"><input type="checkbox" name="terms" required> <span>I agree to the <a href="terms.html" target="_blank" rel="noopener">Terms and Conditions</a>, including keeping my login private. My data is not shared with third parties.</span></label>
     <button class="wbtn">Create account ${ic('out')}</button><p class="wfine">We'll email you a 6-digit code to confirm it's you. Money Book is still in development.</p><div class="wrow"><button type="button" class="wlink" data-step="signin">I already have an account</button>${back}</div>`,
   verify:()=>`<p class="wfine" style="font-size:15px">Enter the 6-digit code we sent to <b>${E(AUTH.email)}</b>. Check spam if it isn't there.</p><label>Code<input name="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="8" required class="otp"></label>
     <button class="wbtn">Confirm ${ic('check')}</button><div class="wrow"><button type="button" class="wlink" data-resend>Send a new code</button>${back}</div>`,
   forgot:()=>`<p class="wfine" style="font-size:15px">We'll email you a code to set a new password.</p><label>Email<input name="email" type="email" required value="${E(AUTH.email)}"></label><button class="wbtn">Send code</button>${back}`,
   reset:()=>`<p class="wfine" style="font-size:15px">Code sent to <b>${E(AUTH.email)}</b>.</p><label>Code<input name="otp" inputmode="numeric" maxlength="8" required class="otp"></label>${pw('pw','New password','new-password')}<button class="wbtn">Set password</button>${back}`,
   photo:()=>`<p class="wfine" style="font-size:15px">Add your picture. It will greet you every time the app opens.</p><button type="button" class="wphoto" data-pick>${PROFILE.photo?`<img src="${E(PROFILE.photo)}" alt="">`:`<span>${ic('plus')}Choose a photo</span>`}</button>
     <button type="button" class="wbtn" data-done>${PROFILE.photo?'Continue':'Skip for now'} ${ic('out')}</button>`,
   busy:()=>`<div class="wbusy"><span class="spin"></span><b>${E(msg||'Opening your money book…')}</b></div>`
  };
  f.innerHTML=H[step]()+(msg&&step!=='busy'?`<p class="${/^(Create your account|A new code|Password changed|Email confirmed)/.test(msg)?'wnote':'err'}" role="alert">${E(msg)}</p>`:'');
  $('#wsub').hidden=step!=='start';
  const first=f.querySelector('input');if(first&&step!=='start')setTimeout(()=>first.focus(),60);
}
$('#auth').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.step){authStep(b.dataset.step)}
  else if(b.hasAttribute('data-showpw')){const i=b.previousElementSibling,v=i.type==='password';i.type=v?'text':'password';b.textContent=v?'Hide':'Show'}
  else if(b.hasAttribute('data-demo'))startDemo();
  else if(b.hasAttribute('data-cont')||b.hasAttribute('data-recheck'))bootCloud();
  else if(b.hasAttribute('data-wout'))ACT.signOut();
  else if(b.hasAttribute('data-resend')){try{await authApi('email-otp/send-verification-otp',{email:AUTH.email,type:'email-verification'});authStep('verify','A new code is on its way.')}catch(x){authStep('verify',x.message)}}
  else if(b.hasAttribute('data-pick'))pickPhoto(()=>authStep('photo'));
  else if(b.hasAttribute('data-done'))finishEnter();
});
$('#auth').addEventListener('submit',async e=>{e.preventDefault();const fd=Object.fromEntries(new FormData(e.target));const st=AUTH.step;
  if(fd.email)AUTH.email=fd.email.trim().toLowerCase();if(fd.name)AUTH.name=fd.name.trim();
  try{
    if(st==='signin'){authStep('busy','Signing in…');
      try{await authApi('sign-in/email',{email:AUTH.email,password:fd.pw})}
      catch(x){if(x.status===403||/verif/i.test(x.message)){authStep('verify','Please confirm your email first. We sent you a code.');return}throw Object.assign(x,{back:'signin'})}
      return bootCloud();}
    if(st==='signup'){if(!fd.terms){toast('Please agree to the Terms and Conditions');return}try{localStorage.setItem('mb-terms',JSON.stringify({email:(AUTH.email||'').toLowerCase(),v:TERMS_V}))}catch(e){}authStep('busy','Creating your account…');
      try{const {data}=await authApi('sign-up/email',{name:AUTH.name,email:AUTH.email,password:fd.pw});
        if(data&&data.user&&data.user.emailVerified)return bootCloud(true);authStep('verify');}
      catch(x){throw Object.assign(x,{back:'signup'})}return}
    if(st==='verify'){authStep('busy','Checking your code…');
      try{await authApi('email-otp/verify-email',{email:AUTH.email,otp:fd.otp.trim()})}catch(x){throw Object.assign(x,{back:'verify'})}
      const s=await session().catch(()=>null);if(!s){authStep('signin','Email confirmed. Please sign in.');return}
      return bootCloud(true);}
    if(st==='forgot'){authStep('busy','Sending code…');
      try{await authApi('email-otp/send-verification-otp',{email:AUTH.email,type:'forget-password'})}catch(x){throw Object.assign(x,{back:'forgot'})}
      authStep('reset');return}
    if(st==='reset'){authStep('busy','Saving your new password…');
      try{await authApi('email-otp/reset-password',{email:AUTH.email,otp:fd.otp.trim(),password:fd.pw})}catch(x){throw Object.assign(x,{back:'reset'})}
      authStep('signin','Password changed. Sign in with your new password.');return}
  }catch(x){authStep(x.back||st,friendly(x))}
});
function friendly(x){const m=String(x.message||x);
  if(/invalid email or password/i.test(m))return 'That email or password is not right.';
  if(/already exists/i.test(m))return 'There is already an account with that email. Sign in instead.';
  if(/invalid otp|invalid code|otp/i.test(m)&&/invalid|expired/i.test(m))return 'That code is not right or has expired. Send a new one.';
  if(/origin/i.test(m))return 'This web address is not yet allowed to sign in. Please tell the app owner.';
  if(/failed to fetch|network/i.test(m))return 'No connection. Check your internet and try again.';
  return m;}

/* ---------- photo ---------- */
function shrink(file,max=720,q=.8){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const r=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*r);c.height=Math.round(im.height*r);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',q))};im.onerror=()=>no(new Error('That file is not a picture'));im.src=u})}
function pickPhoto(after){const i=document.createElement('input');i.type='file';i.accept='image/*';
  i.onchange=async()=>{const f=i.files[0];if(!f)return;try{const d=await shrink(f);PROFILE.photo=d;
    if(MODE==='real'){await db('profiles?user_id=eq.'+encodeURIComponent(USER.id),{method:'PATCH',body:{photo:d},prefer:'return=minimal'});earn('photo')}
    rememberUser();toast('Picture saved');if(after)after();else{close();render();setForm()}}catch(e){toast(e.message)}};i.click()}

/* ---------- boot ---------- */
async function bootCloud(isNew){
  authStep('busy','Opening your money book…');
  try{
    const s=await session();if(!s){authStep('signin','Please sign in.');return}
    USER=s.user;await jwt();
    let p=(await db('profiles?select=name,photo,tour_done,terms_version'))[0];
    const tk=termsPending();
    if(!p){try{localStorage.setItem('mb-new-'+USER.id,'1')}catch(e){}await db('profiles',{method:'POST',body:{name:USER.name||'',...(tk?{terms_version:TERMS_V,terms_at:new Date().toISOString()}:{})},prefer:'return=minimal'});p={name:USER.name||'',photo:'',tour_done:false,terms_version:tk?TERMS_V:null};isNew=true}
    else if(tk&&p.terms_version!==TERMS_V){p.terms_version=TERMS_V;db('profiles?user_id=eq.'+encodeURIComponent(USER.id),{method:'PATCH',body:{terms_version:TERMS_V,terms_at:new Date().toISOString()},prefer:'return=minimal'}).catch(()=>{})}
    PROFILE={name:p.name||USER.name||'',photo:p.photo||'',email:USER.email,tour:p.tour_done,terms:p.terms_version||''};
    ISADMIN=!!(await rpc('claim_admin').catch(()=>false));
    const ap=ISADMIN?'approved':await rpc('my_approval').catch(()=>'pending');
    if(ap!=='approved'){rememberUser();showWaiting(ap);return}
    try{if(localStorage.getItem('mb-new-'+USER.id)){localStorage.removeItem('mb-new-'+USER.id);isNew=true}}catch(e){}
    BOOKS=await rpc('my_books');
    const want=localStorage.getItem('mb-book');BOOK=BOOKS.find(b=>b.id===want)||BOOKS[0];
    MODE='real';await loadBook();
    rpc('claim_admin').then(a=>{ISADMIN=!!a;render();if(ISADMIN&&localStorage.getItem('mb-mode')==='admin'&&ACT.admin)setTimeout(()=>ACT.admin(),400)}).catch(()=>{});
    rpc('claim_invites').catch(()=>0).finally(()=>loadRequests());loadPeople();loadHundred();
    if(isNew)earn('register');earn('daily');loadPoints();loadCMS();
    rememberUser();
    if(isNew&&!PROFILE.photo){authStep('photo');return}
    finishEnter();
  }catch(e){console.error(e);authStep('start',friendly(e))}
}
const ADMIN_WA='263774280811';
function waApprove(again){const n=(PROFILE&&PROFILE.name)||(USER&&USER.name)||'',em=(USER&&USER.email)||'';
  return 'https://wa.me/'+ADMIN_WA+'?text='+encodeURIComponent(again?`Hi Carl, this is ${n} (${em}). My Ncube Money Book account wasn't approved. Could you have another look?`:`Hi Carl, this is ${n}. I've just registered on Ncube Money Book with ${em}. Please approve my account.`)}
let waitT=0;
function showWaiting(st){MODE='';clearTimeout(waitT);authStep(st==='declined'?'declined':'wait');
  if(st!=='declined')waitT=setTimeout(async function poll(){if(AUTH.step!=='wait')return;try{const a=await rpc('my_approval');if(a==='approved'){toast('You are approved. Welcome!');return bootCloud()}if(a==='declined')return showWaiting('declined')}catch(e){}waitT=setTimeout(poll,20000)},20000)}
function finishEnter(){enterApp();if(MODE==='real'&&!PROFILE.tour)setTimeout(()=>startTour(),700)}
async function loadBook(){
  const rows=await db(`items?book_id=eq.${BOOK.id}&select=col,id,data`);
  const look0=look();S=freshState(PROFILE.name);S.set={...S.set,...look0};
  const by={};rows.forEach(r=>(by[r.col]=by[r.col]||[]).push(r));
  const m=(by.meta||[]).find(r=>r.id==='settings');if(m)SHARED.forEach(k=>{if(k in m.data)S.set[k]=m.data[k]});
  synced={};
  COLS.forEach(c=>{if(by[c]){S[c]=by[c].map(r=>({...r.data,id:r.id}))}if(!S[c])S[c]=[];synced[c]={};if(by[c])S[c].forEach(x=>synced[c][x.id]=JSON.stringify(x))});
  setSynced=m?JSON.stringify(sharedSet()):'';
  live=true;localStorage.setItem('mb-book',BOOK.id);
  clearInterval(pollT);pollT=setInterval(()=>{if(!document.hidden&&!veil.classList.contains('on')&&!flushing)pull().catch(()=>{})},30000);
}
async function pull(){
  const rows=await db(`items?book_id=eq.${BOOK.id}&select=col,id,data`);const by={};rows.forEach(r=>(by[r.col]=by[r.col]||[]).push(r));
  const m=(by.meta||[]).find(r=>r.id==='settings');
  if(m&&JSON.stringify(sharedSet())===setSynced){SHARED.forEach(k=>{if(k in m.data)S.set[k]=m.data[k]});setSynced=JSON.stringify(sharedSet())}
  let changed=false;
  COLS.forEach(c=>{const remote=new Map((by[c]||[]).map(r=>[r.id,{...r.data,id:r.id}])),prev=synced[c]||{},seen=new Set(),out=[],ns={};
    S[c]=S[c]||[];for(const x of S[c]){seen.add(x.id);const j=JSON.stringify(x);
      if(prev[x.id]!==j){out.push(x);if(prev[x.id]!==undefined)ns[x.id]=prev[x.id];continue}
      const r=remote.get(x.id);if(!r){changed=true;continue}
      const rj=JSON.stringify(r);if(rj!==j){for(const k of Object.keys(x))delete x[k];Object.assign(x,r);changed=true}
      out.push(x);ns[x.id]=JSON.stringify(x)}
    for(const [id,r] of remote)if(!seen.has(id)&&!(id in prev)){out.push(r);ns[id]=JSON.stringify(r);changed=true}
    S[c]=out;synced[c]=ns});
  if(changed)render();
}
function sync(){if(MODE!=='real'||!live)return;clearTimeout(flushT);flushT=setTimeout(flush,600)}
async function flush(){
  if(flushing){flushT=setTimeout(flush,500);return}flushing=true;setSave('saving');
  try{const ups=[],dels=[],next={};
    COLS.forEach(c=>{const prev=synced[c]||{},now={};(S[c]=S[c]||[]).forEach(x=>{const j=JSON.stringify(x);now[x.id]=j;if(prev[x.id]!==j)ups.push({book_id:BOOK.id,col:c,id:x.id,data:JSON.parse(j)})});
      Object.keys(prev).forEach(id=>{if(!(id in now))dels.push([c,id])});next[c]=now});
    const st=JSON.stringify(sharedSet());if(st!==setSynced)ups.push({book_id:BOOK.id,col:'meta',id:'settings',data:sharedSet()});
    if(!ups.length&&!dels.length){setSave('saved');return}
    if(ups.length)await db('items?on_conflict=book_id,col,id',{method:'POST',body:ups,prefer:'resolution=merge-duplicates,return=minimal'});
    for(const [c,id] of dels)await db(`items?book_id=eq.${BOOK.id}&col=eq.${c}&id=eq.${encodeURIComponent(id)}`,{method:'DELETE'});
    synced=next;setSynced=st;saveErr=0;setSave('saved');dirty=false;
  }catch(e){console.error(e);saveErr++;setSave('error');if(saveErr===1)toast('Not saved yet: '+friendly(e)+' Retrying…');flushT=setTimeout(flush,8000)}
  finally{flushing=false}
}
function setSave(s){const el=$('#saveDot');if(!el)return;el.dataset.s=s;el.title=s==='error'?'Not saved yet':s==='saving'?'Saving…':'All changes saved'}
function saveNote(){if(MODE==='real'&&saveErr>1)return `<div class="notice"><span>Some changes are not saved yet. Keep the app open while we retry.</span></div>`;return ''}

/* ---------- points ---------- */
let PHIST=[];
function earn(a){
  if(MODE==='demo'){if(RULES[a]){POINTS+=RULES[a][0];PHIST.unshift({action:a,pts:RULES[a][0],at:new Date().toISOString()});paintPoints()}return}
  if(MODE!=='real')return;
  rpc('earn',{p_action:a}).then(n=>{const gained=n-POINTS;POINTS=n;if(gained>0){PHIST.unshift({action:a,pts:gained,at:new Date().toISOString()});pointsPop(gained)}paintPoints()}).catch(()=>{});
}
async function loadPoints(){try{POINTS=await rpc('my_points');PHIST=await db('points?select=action,pts,at&order=at.desc&limit=40')}catch(e){}paintPoints()}
function pointsPop(n){const el=document.createElement('div');el.className='ppop';el.textContent='+'+n+' points';document.body.append(el);setTimeout(()=>el.remove(),1800)}
function paintPoints(){document.querySelectorAll('[data-points]').forEach(e=>e.textContent=POINTS.toLocaleString('en-US'));if(ui.view==='card')render()}

/* ---------- demo and sign-out ---------- */
function startDemo(){MODE='demo';S=sampleState();S.sample=false;S.set={...S.set,...look()};PROFILE={name:'Rudo Moyo',photo:'',email:''};POINTS=340;
  PHIST=[['register',100],['tour',25],['daily',5],['tx',2],['doc',5],['report',3]].map(([a,p],i)=>({action:a,pts:p,at:new Date(Date.now()-i*36e5*20).toISOString()}));enterApp()}
ACT.signOut=async()=>{if(MODE==='real'){try{await flush()}catch(e){}try{await authApi('sign-out',{})}catch(e){}}location.reload()};

/* ---------- start ---------- */
function enterApp(){ui.view=location.hash==='#admin'?'home':'home';ui.own='All';render();const w=$('#welcome');w.classList.add('gone');setTimeout(()=>w.hidden=true,600);scrollTo(0,0);
  if(location.hash==='#admin'&&ACT.admin)setTimeout(()=>ACT.admin(),300);
  const id=location.hash.slice(1);if(id&&typeof openDeep==='function')setTimeout(()=>openDeep(id),300)}
(async()=>{paintWelcome();authStep('start');
  const su=new URLSearchParams(location.search).get('signup');if(su){AUTH.email=su.trim().toLowerCase();history.replaceState(null,'',location.pathname);authStep('signup','Create your account with this email to see the request waiting for you.')}
  try{const s=await session();if(s){AUTH.known={name:s.user.name||lastUser()?.name||'you',photo:lastUser()?.photo||''};if(AUTH.step==='start')authStep('start');
    let back=false;try{back=sessionStorage.getItem('mb-back')==='1';sessionStorage.removeItem('mb-back')}catch(e){}if(back)bootCloud()}}catch(e){}
})();
