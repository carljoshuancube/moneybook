'use strict';
/* Joint book for couples: send a request to join, accept or decline, switch between books. */
let REQS=[],PEOPLE=[];
const pendingIn=()=>REQS.filter(r=>r.direction==='in'&&r.status==='pending');
async function loadRequests(){if(MODE!=='real')return;try{const before=REQS;REQS=await rpc('my_requests');
  const newlyAccepted=REQS.filter(r=>r.direction==='out'&&r.status==='accepted'&&before.some(b=>b.id===r.id&&b.status==='pending'));
  if(newlyAccepted.length){BOOKS=await rpc('my_books');newlyAccepted.forEach(r=>toast(r.name.split(' ')[0]+' accepted your request',r.kind==='join'?'Open book':'',()=>{const nb=BOOKS.find(b=>!b.mine);if(nb)switchBook(nb.id)}))}
  paintBadge();if(['home','partners'].includes(ui.view)&&!veil.classList.contains('on'))render()}catch(e){}}
async function loadPeople(){if(MODE!=='real'||!BOOK)return;try{PEOPLE=await rpc('book_people',{p_book:BOOK.id})}catch(e){}}
function paintBadge(){const n=pendingIn().length,b=$('#fmBtn');let s=b.querySelector('.badge');if(!n){if(s)s.remove();return}if(!s){s=document.createElement('span');s.className='badge';b.append(s)}s.textContent=n}
setInterval(()=>{if(!document.hidden&&MODE==='real')loadRequests()},30000);

MENU.splice(MENU.findIndex(m=>m[0]==='cards'||m[0]==='card'),0,['partners','Joint book','tr']);
ACT.shareBook=()=>{close();ui.view='partners';render();scrollTo(0,0)};

function reqCard(r){const inn=r.direction==='in';const what=r.kind==='invite'?(inn?'invites you to share their money book':'You invited them to share your book'):(inn?'asks to join your money book':'You asked to join their book');
  if(r.status==='invited')return `<div class="req"><span class="rav">${esc((r.email||'?')[0])}</span><div><b>${esc(r.email)}</b><small>Invited on ${new Date(r.created_at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small><p>Waiting for them to open a Money Book account</p><div class="mini"><button data-reinv="${esc(r.email)}" data-kind="${r.kind}">${ic('wa')}Send WhatsApp invite</button><button data-rcan="${r.id}">Cancel</button></div></div></div>`;
  return `<div class="req ${inn&&r.status==='pending'?'hot':''}"><span class="rav">${esc((r.name||'?')[0])}</span><div><b>${esc(r.name)}</b><small>${esc(r.email)}</small><p>${esc(what)}${r.message?` · “${esc(r.message)}”`:''}</p>
   ${r.status==='pending'?(inn?`<div class="mini"><button class="acc2" data-racc="${r.id}">${ic('check')}Accept</button><button data-rdec="${r.id}">${ic('x')}Decline</button></div>`:`<div class="mini"><span class="st">Waiting</span><button data-rcan="${r.id}">Cancel request</button></div>`):`<span class="st ${r.status==='accepted'?'ok':'bad'}">${esc(r.status[0].toUpperCase()+r.status.slice(1))}</span>`}</div></div>`}
function vPartners(){
  const inc=pendingIn(),out=REQS.filter(r=>r.direction==='out'&&(r.status==='pending'||r.status==='invited')),hist=REQS.filter(r=>r.status!=='pending'&&r.status!=='invited');
  const cur=BOOKS.find(b=>b.id===BOOK.id)||{};
  return `<h1 class="vt">Joint book</h1>
  ${inc.length?`<section class="sec" style="margin-top:0"><div class="sh"><h2>Requests for you</h2><span class="badge2">${inc.length}</span></div>${inc.map(reqCard).join('')}</section>`:''}
  <section class="jhero"><div class="jpeople">${(PEOPLE.length?PEOPLE:[{name:PROFILE.name}]).map(p=>`<span class="rav big">${esc((p.name||'?')[0])}</span>`).join('')}</div>
   <div><small>Open now</small><b>${esc(PEOPLE.length>1?'Joint money book':cur.mine?'My money book':'Joint book')}</b><p>${PEOPLE.length>1?'Shared by '+PEOPLE.map(p=>esc(p.name.split(' ')[0])).join(' and '):'Only you can see this book'}</p></div></section>
  ${BOOKS.length>1?`<section class="sec"><div class="sh"><h2>Your books</h2></div><div class="card">${BOOKS.map(b=>`<button class="row" data-book="${b.id}"><span class="ri ${b.id===BOOK.id?'in':''}">${ic(b.id===BOOK.id?'check':'list')}</span><span class="rt"><b>${b.mine?'My money book':'Joint book'}</b><small>${b.id===BOOK.id?'Open now':'Tap to switch'}${b.mine?'':' · shared with you'}</small></span>${!b.mine?`<span class="mini" style="margin:0"><button data-leave="${b.id}">Leave</button></span>`:''}</button>`).join('')}</div></section>`:''}
  <section class="sec"><div class="sh"><h2>Add your partner</h2></div><form class="card f" id="jform">
   <p class="hint" style="margin:0">Your partner needs a Money Book account first. Then send a request; they accept from their own dashboard.</p>
   <label>Partner's email<input name="email" type="email" required placeholder="name@gmail.com"></label>
   <div class="jopt"><label><input type="radio" name="kind" value="invite" checked><span><b>Invite them into my book</b><small>They see and edit your records</small></span></label><label><input type="radio" name="kind" value="join"><span><b>Ask to join their book</b><small>You see and edit their records</small></span></label></div>
   <label>Message (optional)<input name="message" maxlength="200" placeholder="Let's run our money together"></label>
   <label>Their WhatsApp number (optional)<input name="wa" inputmode="tel" placeholder="e.g. 263771234567"></label>
   <p class="hint" style="margin:-4px 0 0">Not on Money Book yet? Send anyway: we'll give you a WhatsApp message with a link to open an account, and your request will be waiting for them.</p>
   <button class="btn p">${ic('wa')}Send request</button></form></section>
  ${out.length?`<section class="sec"><div class="sh"><h2>Waiting for an answer</h2></div>${out.map(reqCard).join('')}</section>`:''}
  ${PEOPLE.length>1?`<section class="sec"><div class="sh"><h2>People in this book</h2></div><div class="card">${PEOPLE.map(p=>`<div class="row" style="cursor:default"><span class="rav">${esc((p.name||'?')[0])}</span><span class="rt"><b>${esc(p.name)}</b><small>${esc(p.email)} · ${p.role==='owner'?'Owner':'Partner'}</small></span></div>`).join('')}</div></section>`:''}
  <p class="notice"><span>Tip: mark a shared bank account or card as <b>Joint</b> when you add it, so it shows under Joint on the dashboard.</span></p>
  ${hist.length?`<section class="sec"><div class="sh"><h2>Recent</h2></div>${hist.slice(0,6).map(reqCard).join('')}</section>`:''}`}
VIEWS.partners=vPartners;
AFTER.push(()=>{const f=$('#jform');if(!f)return;f.onsubmit=async e=>{e.preventDefault();if(MODE==='demo'){toast('In the demo nothing is sent. Register to invite your partner.');return}const fd=Object.fromEntries(new FormData(f));const btn=f.querySelector('.btn');btn.disabled=true;
  try{const em=fd.email.trim().toLowerCase(),nm=await rpc('send_join_request',{p_email:em,p_kind:fd.kind,p_message:fd.message||null});earn('share');await loadRequests();render();
    if(String(nm).startsWith('invited:'))inviteSheet(em,fd.wa,fd.kind,true);else{toast('Request sent to '+(nm||em));if(fd.wa)inviteSheet(em,fd.wa,fd.kind,false,nm)}}catch(x){toast(friendly(x))}btn.disabled=false}});
const signupLink=em=>location.origin+'/?signup='+encodeURIComponent(em);
function inviteText(em,kind,isNew){const me=(PROFILE.name||'Your partner').split(' ')[0];
  return isNew?`Hi! ${me} ${kind==='invite'?'invited you to share a joint money book':'wants to join your money book'} on Ncube Money Book.\n\nOpen your free account with this email (${em}) and the request will be waiting for you:\n${signupLink(em)}`
   :`Hi! ${me} sent you a Money Book request. Open the app to accept it:\n${location.origin}`}
function inviteSheet(em,wa,kind,isNew,nm){const t=inviteText(em,kind,isNew),url='https://wa.me/'+String(wa||'').replace(/\D/g,'')+'?text='+encodeURIComponent(t);
  open(isNew?'Invite them to Money Book':'Let '+esc((nm||'them').split(' ')[0])+' know',`${isNew?`<p style="margin:0">${esc(em)} doesn't have a Money Book account yet. Your request is saved and will be waiting for them when they register with this email.</p>`:''}<pre class="prev">${esc(t)}</pre>
   <div class="cta"><a class="btn wa" href="${url}" target="_blank" rel="noopener">${ic('wa')}Send on WhatsApp</a><button type="button" class="btn g" id="cpyInv">${ic('copy')}Copy link</button></div>${wa?'':'<p class="hint">No number given, so WhatsApp will ask which chat to send to.</p>'}`,null);
  $('#cpyInv').onclick=async()=>{try{await navigator.clipboard.writeText(isNew?signupLink(em):location.origin);toast('Link copied')}catch(e){toast('Copy blocked: press and hold the text above')}}}

async function switchBook(id){const nb=BOOKS.find(x=>x.id===id);if(!nb)return;try{await flush()}catch(e){}BOOK=nb;ui.loading=true;render();try{await loadBook();await loadPeople()}catch(e){toast(friendly(e))}ui.loading=false;ui.view='home';render();toast('Opened '+(nb.mine?'your own book':'the joint book'))}
CLICK.unshift((b,d)=>{
  if(d.book){close();if(d.book!==BOOK.id)switchBook(d.book);return true}
  if(d.racc||d.rdec){const id=d.racc||d.rdec,acc=!!d.racc;b.disabled=true;rpc('respond_join_request',{p_id:id,p_accept:acc}).then(async()=>{const r=REQS.find(x=>x.id===id);await loadRequests();BOOKS=await rpc('my_books');
    if(acc&&r){toast(r.kind==='invite'?'You joined '+r.name.split(' ')[0]+"'s book":r.name.split(' ')[0]+' can now see your book');if(r.kind==='invite'){const nb=BOOKS.find(x=>!x.mine);if(nb)return switchBook(nb.id)}await loadPeople()}else toast('Request declined');render()}).catch(x=>{toast(friendly(x));b.disabled=false});return true}
  if(d.reinv){inviteSheet(d.reinv,'',d.kind,true);return true}
  if(d.rcan){rpc('cancel_join_request',{p_id:d.rcan}).then(()=>{toast('Request cancelled');return loadRequests()}).then(render).catch(x=>toast(friendly(x)));return true}
  if(d.leave){if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='Tap again to leave';return true}rpc('leave_book',{p_book:d.leave}).then(async()=>{BOOKS=await rpc('my_books');if(BOOK.id===d.leave)await switchBook(BOOKS[0].id);toast('You left the joint book');render()}).catch(x=>toast(friendly(x)));return true}
});

/* Home: show requests waiting for you at the top */
{const base=VIEWS.home;VIEWS.home=()=>{const inc=pendingIn();return (inc.length?`<section class="reqhome">${inc.map(r=>`<div class="rh"><span class="rav">${esc((r.name||'?')[0])}</span><div><b>${esc(r.name.split(' ')[0])} ${r.kind==='invite'?'invited you to a joint money book':'wants to join your money book'}</b><div class="mini"><button class="acc2" data-racc="${r.id}">${ic('check')}Accept</button><button data-rdec="${r.id}">Decline</button><button data-go="partners">Details</button></div></div></div>`).join('')}</section>`:'')+base()}}
