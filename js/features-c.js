'use strict';
/* Loyalty card, feature tour, Backstage (admin). */

/* ---------- Loyalty card ---------- */
const TIERS=[{name:'Bronze',min:0,c:['#7a4a24','#c98a52']},{name:'Silver',min:250,c:['#5b6470','#c9d1da']},{name:'Gold',min:1000,c:['#7a5a10','#f5c542']},{name:'Platinum',min:3000,c:['#101418','#6b7d8f']}];
const tierOf=p=>[...TIERS].reverse().find(t=>p>=t.min)||TIERS[0];
const nextTier=p=>TIERS.find(t=>t.min>p);
function cardNo(){const s=String(USER?USER.id:'demo-member');let h=7;for(const ch of s)h=(h*31+ch.charCodeAt(0))>>>0;const d=String(h).padStart(10,'0')+String((h*7919)>>>0).padStart(10,'0');return 'MB '+d.slice(0,4)+' '+d.slice(4,8)+' '+d.slice(8,12)}
function vCard(){const t=tierOf(POINTS),n=nextTier(POINTS),p=n?(POINTS-t.min)/(n.min-t.min):1;const locked=dealsLive().filter(d=>+d.points>0).sort((a,b)=>a.points-b.points);
  return `<h1 class="vt">Loyalty card</h1>
  <div class="lwrap"><div class="lcard" id="lcard" style="--c1:${t.c[0]};--c2:${t.c[1]}"><div class="lshine"></div>
   <div class="lrow"><b class="lbrand">Money Book<br><span>Rewards</span></b><span class="ltier">${esc(t.name)}</span></div>
   <svg class="lchip" viewBox="0 0 46 34" aria-hidden="true"><rect x="1" y="1" width="44" height="32" rx="7" fill="#e9d38a" stroke="#b79a45"/><path d="M1 12h14M1 22h14M31 12h14M31 22h14M15 1v32M31 1v32" stroke="#b79a45" fill="none"/></svg>
   <div class="lpts"><small>Points</small><b class="num" data-points>${POINTS.toLocaleString('en-US')}</b></div>
   <div class="lrow lbot"><span><small>Member</small><b>${esc(PROFILE.name||'Member')}</b></span><span class="lno num">${esc(cardNo())}</span></div></div></div>
  <div class="card lprog"><div class="sh" style="margin:0 0 8px"><b>${n?`${(n.min-POINTS).toLocaleString('en-US')} points to ${n.name}`:'Top tier reached'}</b><span class="muted">${esc(t.name)}</span></div><span class="hb big"><i style="width:${Math.min(100,p*100)}%"></i></span>
   <div class="tsteps">${TIERS.map(x=>`<span class="${POINTS>=x.min?'on':''}"><i style="background:${x.c[1]}"></i>${x.name}<small>${x.min.toLocaleString('en-US')}</small></span>`).join('')}</div></div>
  <section class="sec"><div class="sh"><h2>How to earn</h2></div><div class="card scroll"><table class="tbl"><thead><tr><th>Do this</th><th class="r">Points</th></tr></thead><tbody>${Object.entries(RULES).map(([k,[v,l]])=>`<tr><td>${esc(l)}</td><td class="r num"><b>+${v}</b></td></tr>`).join('')}</tbody></table></div></section>
  ${locked.length?`<section class="sec"><div class="sh"><h2>Unlock with points</h2><button class="link" data-go="deals">All deals</button></div><div class="card">${locked.map(d=>`<button class="row" data-deal="${esc(d.id)}"><span class="ri" style="color:${POINTS>=d.points?'var(--in)':'var(--mute)'}">${ic(POINTS>=d.points?'check':'star')}</span><span class="rt"><b>${esc(d.title)}</b><small>${esc(d.supplier)}</small></span><span class="amt num">${(+d.points).toLocaleString('en-US')}<small>${POINTS>=d.points?'Unlocked':(d.points-POINTS)+' to go'}</small></span></button>`).join('')}</div></section>`:''}
  <section class="sec"><div class="sh"><h2>Recent points</h2></div><div class="card">${PHIST.slice(0,15).map(h=>`<div class="row" style="cursor:default"><span class="ri in">${ic('plus')}</span><span class="rt"><b>${esc((RULES[h.action]||[0,h.action])[1])}</b><small>${new Date(h.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</small></span><span class="amt in num">+${h.pts}</span></div>`).join('')||'<p class="empty">Use the app to start earning points.</p>'}</div></section>`}
VIEWS.card=vCard;
AFTER.push(()=>{const c=$('#lcard');if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',(x*14)+'deg');c.style.setProperty('--rx',(-y*12)+'deg');c.style.setProperty('--sx',(x*100+50)+'%')};
  c.onpointerleave=()=>{c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')}});
ACT.card=()=>{close();ui.view='card';render();scrollTo(0,0)};

/* ---------- Feature tour ---------- */
const TOUR=[
 {v:'home',s:'.hero',t:'Your balance',x:'All your accounts and cards add up here, with money in and out for the last 7 days.'},
 {v:'home',s:'.acts',t:'Quick actions',x:'Record a deposit or expense, or start a quotation or invoice, in one tap.'},
 {v:'home',s:'#fab',t:'Add anything',x:'The + button records a new expense from anywhere in the app.'},
 {v:'home',s:'.accs',t:'Accounts and cards',x:'Tap an account to set its opening balance, rename it or say who it belongs to.'},
 {v:'home',s:'#fmBtn',t:'The menu',x:'Everything lives here. Open it, then tap the arrow to see labels and live details.'},
 {v:'insights',s:'#insTop',t:'Insights',x:'See where the money goes this month, how each budget is doing, and how you compare to last month.'},
 {v:'calc',s:'#calcTop',t:'Calculators',x:'Work out a mortgage repayment or how an investment grows, then turn it into a savings goal.'},
 {v:'tips',s:'#feed',t:'Money tips',x:'Short reads with ideas to budget and save. Each one you read earns points.'},
 {v:'deals',s:'#dealsTop',t:'Deals',x:'Offers from partners. Some unlock when you have enough points.'},
 {v:'card',s:'#lcard',t:'Your loyalty card',x:'Points from using the app load onto your card. Move up from Bronze to Platinum.'},
 {v:'home',s:'#sendToday',t:"Today's report",x:'Send today\'s report to WhatsApp as text and a PDF.'},
 {v:'home',s:'#openSet',t:'Settings',x:'Add your picture, change colours, set your WhatsApp number and share your book with your partner.'}];
let TI=-1;
function startTour(){if(!MODE)return;TI=0;close();fmState('folded');$('#tour').hidden=false;tourStep()}
ACT.tour=startTour;
function tourStep(){const st=TOUR[TI];if(!st)return endTour(true);
  if(ui.view!==st.v){ui.view=st.v;render()}
  const el=document.querySelector(st.s);if(!el||!el.getClientRects().length){TI++;return tourStep()}
  el.scrollIntoView({block:'center',behavior:'instant'});
  requestAnimationFrame(()=>{const r=el.getBoundingClientRect(),pad=8,ring=$('#tring'),card=$('#tcard');
    Object.assign(ring.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:(r.width+pad*2)+'px',height:Math.min(r.height+pad*2,innerHeight*.6)+'px'});
    card.innerHTML=`<small>${TI+1} of ${TOUR.length}</small><h3>${esc(st.t)}</h3><p>${esc(st.x)}</p><div class="tbtns"><button class="wlink" data-tour="skip">Skip</button><span>${TI?`<button class="btn g" data-tour="back">Back</button>`:''}<button class="btn p" data-tour="next">${TI===TOUR.length-1?'Finish':'Next'}</button></span></div>`;
    const below=r.bottom+16+200<innerHeight;card.style.top=below?Math.min(innerHeight-220,r.top+Math.min(r.height,innerHeight*.6)+18)+'px':Math.max(12,r.top-218)+'px';
    card.querySelector('[data-tour=next]').focus()})}
function endTour(done){$('#tour').hidden=true;TI=-1;ui.view='home';render();scrollTo(0,0);
  if(done){earn('tour');toast('Tour complete. Enjoy Money Book!')}
  if(MODE==='real'&&!PROFILE.tour){PROFILE.tour=true;db('profiles?user_id=eq.'+encodeURIComponent(USER.id),{method:'PATCH',body:{tour_done:true},prefer:'return=minimal'}).catch(()=>{})}}
$('#tour').addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const a=b.dataset.tour;if(a==='skip')endTour(false);else{TI+=a==='next'?1:-1;tourStep()}});
document.addEventListener('keydown',e=>{if(TI>=0&&e.key==='Escape')endTour(false)});
addEventListener('resize',()=>{if(TI>=0)tourStep()});

/* ---------- Backstage ---------- */
const FLD={
 tip:[['title','Title','text'],['cat','Category','sel:Budgeting,Saving,Habits,Family,Business,Everyday'],['date','Date','date'],['mins','Minutes to read','number'],['summary','Summary','area'],['img','Banner image','image'],['body','Article (blank line between paragraphs, "## " for subheadings)','big']],
 deal:[['title','Title','text'],['supplier','Supplier','text'],['logo','Supplier logo','logo'],['cat','Category','sel:Food,Travel,Business,Learning,Shopping,Health,Services'],['figure','Big figure (e.g. 15% off)','text'],['until','Valid until','date'],['points','Points needed to unlock','number'],['code','Discount code','text'],['wa','Supplier WhatsApp number','text'],['img','Banner image (optional)','image'],['summary','Summary','area'],['offer','The offer','area'],['howto','How to redeem','area'],['terms','Terms','area'],['sample','Mark as sample','check']]};
let BS={cat:'dash',sel:null,q:'',del:0,stats:null};
const bsList=c=>c==='tip'?tipsLive():dealsLive();
const baseOf=(c,id)=>(c==='tip'?TIPS:DEALS).find(x=>x.id===id);
ACT.admin=async()=>{if(!ISADMIN){toast('Backstage is for admins only');return}close();fmState('folded');BS.stats=null;$('#bs').hidden=false;document.body.classList.add('lock');try{localStorage.setItem('mb-mode','admin')}catch(e){}paintBS();if(location.hash!=='#admin')history.replaceState(null,'','#admin')};
function closeBS(){$('#bs').hidden=true;document.body.classList.remove('lock');try{localStorage.setItem('mb-mode','user')}catch(e){}history.replaceState(null,'',location.pathname);render()}
const modeSwitch=a=>`<div class="modebar in" role="group" aria-label="Switch view"><button data-mode="user" aria-pressed="${!a}">User app</button><button data-mode="admin" aria-pressed="${a}">Admin dashboard</button></div>`;
AFTER.push(()=>{const m=$('#modebar');m.hidden=!(ISADMIN&&MODE==='real');m.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode==='user')))});
CLICK.unshift((b,d)=>{if(!d.mode)return;if(d.mode==='admin'){if($('#bs').hidden)ACT.admin()}else if(!$('#bs').hidden)closeBS();return true});
function paintBS(){const c=BS.cat,L=['tip','deal'].includes(c)?bsList(c).filter(x=>!BS.q||(x.title+' '+(x.supplier||'')).toLowerCase().includes(BS.q.toLowerCase())):[];
  const it=L.find(x=>x.id===BS.sel);
  $('#bs').innerHTML=`<header class="bsh"><b><span class="bsl">MB</span><span class="bsn">Backstage</span></b>${modeSwitch(true)}<span><button class="btn g sm2" data-bs="export">${ic('pdf')}Export</button><button class="btn g sm2" data-act="signOut">Sign out</button><button class="ib" data-bs="close" aria-label="Close">${ic('x')}</button></span></header>
  <div class="bsg"><nav class="bsc">${[['dash','Dashboard',''],['tip','Money tips',tipsLive().length],['deal','Deals',dealsLive().length],['admins','Admins','']].map(([k,l,n])=>`<button data-bscat="${k}" aria-current="${c===k}">${l}<em>${n}</em></button>`).join('')}<p class="hint">Changes save to the shared database and show for every member straight away.</p></nav>
  ${['tip','deal'].includes(c)?`<section class="bsm"><div class="bsq"><input class="search" id="bsq" placeholder="Search" value="${esc(BS.q)}"><button class="btn p" data-bs="add">${ic('plus')}Add</button></div>
   <div class="bsi">${L.map(x=>`<button data-bssel="${esc(x.id)}" aria-current="${x.id===BS.sel}"><span class="bst" style="${c==='deal'&&logoOf(x.logo)&&!x.img?'background:'+logoOf(x.logo).bg:artCSS(x.cat,x.img)}">${c==='deal'&&logoOf(x.logo)&&!x.img?`<img src="logos/${x.logo}.png" alt="">`:''}</span><span><b>${esc(x.title)}</b><small>${esc(c==='deal'?x.supplier:x.cat)}${x._edited?' · edited':x._new?' · added':''}</small></span></button>`).join('')||'<p class="empty">Nothing yet.</p>'}</div></section>
   <section class="bse" id="bse">${it||BS.sel==='__new'?editor(c,it||{id:'n'+uid(),_new:true,date:td(),cat:c==='tip'?'Budgeting':'Food'}):'<p class="empty">Choose an item to edit, or tap Add.</p>'}</section>`
  :c==='dash'?`<section class="bsm wide"><h2 class="bsh2">Hello, ${esc((PROFILE.name||'Admin').split(' ')[0])}</h2><p class="muted" style="margin-bottom:14px">How Money Book is doing. Use the switch above to go back to your own money book.</p>${BS.stats?`<div class="kpis k4"><div class="kpi"><small>Members</small><b>${BS.stats.users}</b></div><div class="kpi"><small>Verified</small><b>${BS.stats.verified}</b></div><div class="kpi"><small>Books</small><b>${BS.stats.books}</b></div><div class="kpi"><small>Points given</small><b>${(+BS.stats.points).toLocaleString('en-US')}</b></div></div>
     <div class="kpis k4" style="margin-top:10px"><div class="kpi"><small>Entries recorded</small><b>${(+BS.stats.entries).toLocaleString('en-US')}</b></div><div class="kpi"><small>Money tips live</small><b>${tipsLive().length}</b></div><div class="kpi"><small>Deals live</small><b>${dealsLive().length}</b><em>${dealsLive().filter(d=>d.sample).length} samples</em></div><div class="kpi"><small>Joint books</small><b>${BS.stats.joint??'—'}</b></div></div>
     <div class="cta"><button class="btn p" data-bsnew="tip">${ic('plus')}New money tip</button><button class="btn d" data-bsnew="deal">${ic('plus')}New deal</button></div>
     <div class="card" style="margin-top:14px"><table class="tbl"><thead><tr><th>Newest members</th><th>Email</th><th class="r">Joined</th></tr></thead><tbody>${(BS.stats.recent||[]).map(r=>`<tr><td>${esc(r.name)}</td><td>${esc(r.email)}</td><td class="r">${new Date(r.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</td></tr>`).join('')}</tbody></table></div>`:'<p class="empty">Loading…</p>'}</section>`
  :`<section class="bsm wide"><form class="f" id="addAdmin"><p>Admins can publish tips and deals. The person must register and confirm their email first.</p><label>Email of the new admin<input name="email" type="email" required></label><button class="btn p">Add admin</button></form></section>`}
  </div>`;
  if(c==='dash'&&!BS.stats)rpc('admin_stats').then(s=>{BS.stats=s;paintBS()}).catch(e=>toast(friendly(e)));
  const q=$('#bsq');if(q)q.oninput=()=>{BS.q=q.value;const p=q.selectionStart;paintBS();const n=$('#bsq');n.focus();n.setSelectionRange(p,p)};
  const aa=$('#addAdmin');if(aa)aa.onsubmit=e=>{e.preventDefault();rpc('add_admin',{p_email:aa.email.value.trim()}).then(()=>{toast('Admin added');aa.reset()}).catch(x=>toast(friendly(x)))};
  const f=$('#bsf');if(f)wireEditor(f);
}
function editor(c,it){const isBase=!!baseOf(c,it.id);
  return `<form class="f" id="bsf" data-id="${esc(it.id)}">${FLD[c].map(([k,l,kind])=>{const v=it[k]??'';
    if(kind==='area')return `<label>${l}<textarea name="${k}" rows="3">${esc(v)}</textarea></label>`;
    if(kind==='big')return `<label>${l}<textarea name="${k}" rows="12">${esc(v)}</textarea></label>`;
    if(kind==='check')return `<label class="chk"><input type="checkbox" name="${k}" ${v?'checked':''}> ${l}</label>`;
    if(kind==='image')return `<div class="imgf"><p class="lbl">${l}</p><div class="imgp" style="${v?`background-image:url('${esc(v)}')`:''}">${v?'':'No image'}</div><input type="hidden" name="${k}" value="${esc(v)}"><div class="two"><button type="button" class="btn g" data-up="${k}">${ic('plus')}Upload</button><button type="button" class="btn g" data-clr="${k}">Remove</button></div><label>or paste an image link<input data-url="${k}" placeholder="https://…" value="${String(v).startsWith('http')?esc(v):''}"></label></div>`;
    if(kind==='logo')return `<label>${l}<select name="${k}">${opt([['','None'],...LOGOS.map(x=>[x.id,x.name])],v)}</select></label>`;
    if(kind.startsWith('sel:'))return `<label>${l}<select name="${k}">${opt(kind.slice(4).split(','),v)}</select></label>`;
    return `<label>${l}<input name="${k}" type="${kind==='number'?'number':kind==='date'?'date':'text'}" value="${esc(v)}"></label>`}).join('')}
   <div class="bsa"><button class="btn p">${ic('check')}Save</button>${it._new&&BS.sel==='__new'?'':`<button type="button" class="btn g" data-bs="view">View in app</button><button type="button" class="btn g" style="color:var(--out)" data-bs="del">${BS.del?'Press again to delete':'Delete'}</button>${isBase&&it._edited?'<button type="button" class="btn g" data-bs="restore">Restore original</button>':''}`}</div></form>`}
function wireEditor(f){
  f.onsubmit=async e=>{e.preventDefault();const c=BS.cat,id=f.dataset.id,data={};
    FLD[c].forEach(([k,,kind])=>{const el=f.elements[k];data[k]=kind==='check'?el.checked:kind==='number'?(+el.value||0):el.value});
    if(!data.title){toast('Add a title');return}
    try{await db('cms?on_conflict=key',{method:'POST',body:{key:c+'--'+id,type:c,data,deleted:false},prefer:'resolution=merge-duplicates,return=minimal'});
      CMSO[c+'--'+id]={key:c+'--'+id,type:c,data,deleted:false};BS.sel=id;toast('Saved and live');paintBS()}catch(x){toast(friendly(x))}};
  f.querySelectorAll('[data-up]').forEach(b=>b.onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=async()=>{if(!i.files[0])return;const d=await shrink(i.files[0],1200,.82);setImg(f,b.dataset.up,d)};i.click()});
  f.querySelectorAll('[data-clr]').forEach(b=>b.onclick=()=>setImg(f,b.dataset.clr,''));
  f.querySelectorAll('[data-url]').forEach(i=>i.onchange=()=>{if(/^https:\/\//.test(i.value))setImg(f,i.dataset.url,i.value)});
}
function setImg(f,k,v){f.elements[k].value=v;const p=f.elements[k].previousElementSibling;p.style.backgroundImage=v?`url('${v}')`:'';p.textContent=v?'':'No image'}
CLICK.push((b,d)=>{if(!b.closest('#bs'))return;
  if(d.bscat){BS.cat=d.bscat;BS.sel=null;BS.del=0;paintBS();return true}
  if(d.bsnew){BS.cat=d.bsnew;BS.sel='__new';paintBS();return true}
  if(d.bssel){BS.sel=d.bssel;BS.del=0;paintBS();if(innerWidth<900)setTimeout(()=>$('#bse')?.scrollIntoView({behavior:'smooth'}),50);return true}
  const a=d.bs;if(!a)return;
  if(a==='close'){closeBS();return true}
  if(a==='add'){BS.sel='__new';paintBS();return true}
  if(a==='export'){const o={tips:tipsLive(),deals:dealsLive()};save(new Blob([JSON.stringify(o,null,1)],{type:'application/json'}),'money-book-content-'+td()+'.json');return true}
  const c=BS.cat,id=BS.sel,key=c+'--'+id;
  if(a==='view'){closeBS();if(c==='tip')openTip(id);else openDeal(id);return true}
  if(a==='del'){if(!BS.del){BS.del=1;paintBS();return true}BS.del=0;
    const req=baseOf(c,id)?db('cms?on_conflict=key',{method:'POST',body:{key,type:c,data:CMSO[key]?.data||{},deleted:true},prefer:'resolution=merge-duplicates,return=minimal'}).then(()=>{CMSO[key]={key,type:c,data:{},deleted:true}})
      :db('cms?key=eq.'+encodeURIComponent(key),{method:'DELETE'}).then(()=>{delete CMSO[key]});
    req.then(()=>{BS.sel=null;toast('Deleted');paintBS()}).catch(x=>toast(friendly(x)));return true}
  if(a==='restore'){db('cms?key=eq.'+encodeURIComponent(key),{method:'DELETE'}).then(()=>{delete CMSO[key];toast('Original restored');paintBS()}).catch(x=>toast(friendly(x)));return true}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#bs').hidden&&!veil.classList.contains('on'))closeBS()});
