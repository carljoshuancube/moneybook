'use strict';
/* Ncube Money Book: core app (records, papers, plan, reports, PDFs, WhatsApp). */
let MODE='';                       // '' before sign-in, 'real' signed in, 'demo'
const OWNK=['biz','me','partner','joint'];
const ownName=k=>k==='All'?'Everyone':(S.set.names&&S.set.names[k])||({biz:'Business',me:'Me',partner:'Partner',joint:'Joint'})[k]||k;
const ownShort=k=>ownName(k).split(' ')[0];
const VIEWS={},ACT={},CLICK=[],AFTER=[];
const ACC={lime:['#c6f432','#11160e'],emerald:['#19c37d','#03150c'],ocean:['#2f8fff','#ffffff'],gold:['#f5b82e','#1a1204'],coral:['#ff6b57','#ffffff'],rose:['#ff4f8b','#ffffff'],violet:['#8a6cff','#ffffff'],mist:['#dfe6dc','#11160e']};
const OUTC=['Groceries','Fuel & transport','Utilities','Rent','School fees','Salaries & wages','Stock & supplies','Airtime & data','Medical','Dining out','Bank charges','Household','Other'];
const INC=['Sales','Client payment','Salary','Interest','Refund','Other income'];
/* categories the family added through "Other" (shared with the book) */
const xc=k=>(S.set.xcats&&S.set.xcats[k])||[];
const outCats=()=>[...OUTC.filter(c=>c!=='Other'),...xc('out'),'Other'];
const inCats=()=>[...INC.filter(c=>c!=='Other income'),...xc('in'),'Other income'];
const isOther=c=>c==='Other'||c==='Other income';
const otherRow=`<label id="lOther" hidden>What is the other?<input name="other" maxlength="40" placeholder="e.g. Car wash, Church pledge" autocomplete="off"></label>`;
function wireOther(){const sel=sheet.querySelector('[name=cat]'),lab=sheet.querySelector('#lOther');if(!sel||!lab)return;const inp=lab.querySelector('input');
  const upd=()=>{const on=isOther(sel.value)&&!sel.closest('[hidden]');lab.hidden=!on;inp.required=on;if(on&&document.activeElement===sel)setTimeout(()=>inp.focus(),50)};sel.addEventListener('change',upd);upd()}
function pickCat(fd,kind){if(!isOther(fd.cat))return fd.cat;const v=(fd.other||'').trim().replace(/\s+/g,' ');
  if(!v){toast('Say what the other is');sheet.querySelector('[name=other]')?.focus();return null}
  const name=v[0].toUpperCase()+v.slice(1),all=kind==='in'?inCats():outCats(),hit=all.find(c=>c.toLowerCase()===name.toLowerCase());
  if(hit)return hit;S.set.xcats=S.set.xcats||{out:[],in:[]};(S.set.xcats[kind]=S.set.xcats[kind]||[]).push(name);toast('Added "'+name+'" to your categories');return name}
const LOGOS=[{"id":"leapfrog","name":"Leapfrog Intelligent Realities","bg":"#ffffff","w":428,"h":257},{"id":"chikafu","name":"Chikafu","bg":"#ffffff","w":560,"h":189},{"id":"nyami","name":"Nyami Festival","bg":"#ffffff","w":410,"h":560},{"id":"yumi","name":"Yumi Chikafu Food Preps","bg":"#ffffff","w":500,"h":500},{"id":"ruralbnb","name":"Rural BnB","bg":"#ffffff","w":365,"h":560},{"id":"365","name":"365 Travel","bg":"#ffd69e","w":560,"h":452},{"id":"comedyinc","name":"Comedy Inc","bg":"#1d1d1d","w":560,"h":445},{"id":"garnish","name":"Garnish Hospitality Consultants","bg":"#f5f4f0","w":560,"h":255},{"id":"fundd","name":"Fundd","bg":"#ffffff","w":560,"h":247},{"id":"thecapital","name":"The Capital","bg":"#1d1d1d","w":529,"h":560},{"id":"academy","name":"Carl Joshua Ncube's Academy","bg":"#ffffff","w":560,"h":230}];
const logoOf=id=>LOGOS.find(l=>l.id===id);
const tile=(id,cls='')=>{const l=logoOf(id);return l?`<span class="tile ${cls}" style="background:${l.bg}"><img src="logos/${l.id}.png" alt="${esc(l.name)}"></span>`:`<span class="tile none ${cls}">None</span>`};
const logoData={};
async function logoURL(id){if(logoData[id])return logoData[id];const b=await (await fetch('logos/'+id+'.png')).blob();return logoData[id]=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(b)})}
const KIND={bank:'Bank account',card:'Card',mobile:'Mobile wallet',cash:'Cash'};
const I={home:'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',doc:'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M9 13h6M9 17h6',plan:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 12h.01',chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',in:'M17 7L7 17M16 17H7V8',out:'M7 17L17 7M8 7h9v9',tr:'M7 7h13l-3-3M17 17H4l3 3',wa:'M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z',pdf:'M12 3v12M7 10l5 5 5-5M5 21h14',edit:'M4 20h4L19 9l-4-4L4 16z',x:'M6 6l12 12M18 6L6 18',copy:'M9 9h11v11H9zM5 15H4V4h11v1',quote:'M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8zM14 3v5h5M12 11v6M9 14h6',inv:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',check:'M5 12l5 5L20 7',plus:'M12 5v14M5 12h14',card:'M3 6h18v12H3zM3 10h18M7 15h4',calc:'M6 3h12v18H6zM9 7h6M9 11h.01M12 11h.01M15 11h.01M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h6',tip:'M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',tag:'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',pie:'M12 3v9h9M12 3a9 9 0 1 0 9 9',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',bell:'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4',out2:'M15 12H3M10 7l-5 5 5 5M15 3h5v18h-5',gear:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',share:'M4 12v8h16v-8M12 3v13M7 8l5-5 5 5',arrowl:'M15 6l-6 6 6 6',arrowr:'M9 6l6 6-6 6',search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-5-5'};
const ic=(n,c='')=>`<svg viewBox="0 0 24 24" class="${c}"><path d="${I[n]}"/></svg>`;
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const td=()=>ds(new Date());
const add=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const nice=(s,o={day:'numeric',month:'short',year:'numeric'})=>pd(s).toLocaleDateString('en-GB',o);
const money=v=>{try{return new Intl.NumberFormat('en-US',{style:'currency',currency:S.set.cur}).format(v||0).replace(/ /g,' ')}catch(e){return S.set.cur+' '+(+v||0).toFixed(2)}};
const sum=(a,f)=>a.reduce((t,x)=>t+(+f(x)||0),0);

/* ---------- sample state (lives only in this open page) ---------- */
const T=td();
const sampleState=()=>({sample:true,set:{theme:'auto',accent:'lime',cur:'USD',company:'Moyo Demo Trading',phone:'+263 77 000 0000',logo:'garnish',email:'hello@demo.example',address:'Harare, Zimbabwe',pay:'Account name: Moyo Demo Trading\nBank: Demo Bank\nAccount no: 0000 0000 0000',signer:'Tendai Moyo',wa:'',names:{biz:'Moyo Trading',me:'Rudo Moyo',partner:'Tendai Moyo'}},
accounts:[
 {id:'a1',name:'Business Main Account',owner:'biz',kind:'bank',open:8200},
 {id:'a2',name:'Business Visa Card',owner:'biz',kind:'card',open:1500},
 {id:'a3',name:'Rudo Personal Account',owner:'me',kind:'bank',open:2300},
 {id:'a4',name:'Rudo Mobile Wallet',owner:'me',kind:'mobile',open:180},
 {id:'a5',name:'Tendai Personal Account',owner:'partner',kind:'bank',open:3100},
 {id:'a6',name:'Tendai Mastercard',owner:'partner',kind:'card',open:900}],
tx:[
 {id:uid(),date:T,type:'out',amount:46.5,acc:'a3',cat:'Groceries',note:'Weekly shop'},
 {id:uid(),date:T,type:'in',amount:1250,acc:'a1',cat:'Client payment',note:'Invoice INV-0001 part payment'},
 {id:uid(),date:T,type:'out',amount:60,acc:'a2',cat:'Fuel & transport',note:'Delivery van fuel'},
 {id:uid(),date:add(T,-1),type:'out',amount:24,acc:'a4',cat:'Airtime & data',note:'Data bundle'},
 {id:uid(),date:add(T,-1),type:'out',amount:380,acc:'a1',cat:'Stock & supplies',note:'Packaging'},
 {id:uid(),date:add(T,-2),type:'in',amount:640,acc:'a1',cat:'Sales',note:'Market day sales'},
 {id:uid(),date:add(T,-2),type:'out',amount:85,acc:'a6',cat:'Dining out',note:'Client lunch'},
 {id:uid(),date:add(T,-3),type:'tr',amount:300,acc:'a5',to:'a3',cat:'Transfer',note:'Household top-up'},
 {id:uid(),date:add(T,-4),type:'out',amount:120,acc:'a3',cat:'Utilities',note:'Electricity tokens'},
 {id:uid(),date:add(T,-5),type:'in',amount:900,acc:'a1',cat:'Sales',note:'Online orders'},
 {id:uid(),date:add(T,-5),type:'out',amount:210,acc:'a5',cat:'School fees',note:'Term activity fees'},
 {id:uid(),date:add(T,-6),type:'out',amount:55,acc:'a4',cat:'Household',note:'Cleaning supplies'}],
docs:[
 {id:uid(),kind:'quote',logo:'garnish',from:'Garnish Hospitality Consultants',no:'Q-0001',client:'Demo Client Ltd',contact:'accounts@client.example',date:add(T,-2),due:add(T,12),tax:0,status:'Sent',notes:'Prices valid for 14 days.',items:[{d:'Event catering, 40 guests',q:40,p:28},{d:'Service staff (per person)',q:4,p:45}]},
 {id:uid(),kind:'invoice',logo:'chikafu',from:'Chikafu',no:'INV-0001',client:'Demo Client Ltd',contact:'accounts@client.example',date:add(T,-6),due:add(T,8),tax:0,status:'Unpaid',paid:1250,notes:'Bank transfer to the company main account.',items:[{d:'Consulting and planning',q:1,p:2400}]}],
recv:[
 {id:uid(),supplier:'Demo Supplier (Pvt) Ltd',desc:'Packaging boxes x 500',amount:640,date:add(T,-1),valid:add(T,13),status:'Pending',owner:'biz'},
 {id:uid(),supplier:'Demo Hardware',desc:'Shelving for storeroom',amount:410,date:add(T,-4),valid:add(T,3),status:'Accepted',owner:'biz'}],
budgets:[
 {id:uid(),cat:'Groceries',limit:600,owner:'All'},{id:uid(),cat:'Fuel & transport',limit:300,owner:'All'},
 {id:uid(),cat:'Utilities',limit:250,owner:'All'},{id:uid(),cat:'Stock & supplies',limit:1500,owner:'biz'}],
goals:[
 {id:uid(),name:'Emergency fund',target:10000,saved:3200,due:add(T,300),owner:'All'},
 {id:uid(),name:'New delivery vehicle',target:25000,saved:6000,due:add(T,540),owner:'biz'}]});
const freshState=(name)=>{const b=sampleState();return{sample:false,set:{...b.set,company:'',phone:'',email:'',address:'',pay:'',signer:name||'',wa:'',logo:'none',names:{biz:'Business',me:name||'Me',partner:'Partner'}},
 accounts:[{id:uid(),name:'Business account',owner:'biz',kind:'bank',open:0},{id:uid(),name:'Personal account',owner:'me',kind:'bank',open:0},{id:uid(),name:'My card',owner:'me',kind:'card',open:0},{id:uid(),name:'Mobile wallet',owner:'me',kind:'mobile',open:0}],tx:[],docs:[],recv:[],budgets:[],goals:[],payables:[]}};
let S=sampleState();
let PROFILE={name:'',photo:'',email:''};
const ui={view:'home',own:'All',rType:'all',q:'',dTab:'quote',per:'day',from:T,to:T,rOwn:'All'};
let undo=null,dirty=false;

/* ---------- maths ---------- */
const accOf=id=>S.accounts.find(a=>a.id===id);
const bal=a=>a.open+sum(S.tx,t=>t.type==='in'&&t.acc===a.id?t.amount:t.type==='out'&&t.acc===a.id?-t.amount:t.type==='tr'?(t.acc===a.id?-t.amount:t.to===a.id?t.amount:0):0);
const ownOk=(t,o)=>o==='All'||accOf(t.acc)?.owner===o||(t.type==='tr'&&accOf(t.to)?.owner===o);
const docTotal=d=>{const s=sum(d.items,i=>i.q*i.p);return s+s*(+d.tax||0)/100};
const range=()=>{if(ui.per==='day')return[ui.from,ui.from];if(ui.per==='week')return[add(ui.from,-6),ui.from];if(ui.per==='month'){const d=pd(ui.from);return[ds(new Date(d.getFullYear(),d.getMonth(),1)),ui.from]}return[ui.from,ui.to]};
const inR=(t,[a,b])=>t.date>=a&&t.date<=b;
const monthStart=()=>{const d=new Date();return ds(new Date(d.getFullYear(),d.getMonth(),1))};
const spent=b=>sum(S.tx.filter(t=>t.type==='out'&&t.cat===b.cat&&t.date>=monthStart()&&t.date<=td()&&ownOk(t,b.owner)),t=>t.amount);

/* ---------- theme ---------- */
function look(){try{return JSON.parse(localStorage.getItem('mb-look')||'{}')}catch(e){return{}}}
function keepLook(){try{localStorage.setItem('mb-look',JSON.stringify({theme:S.set.theme,accent:S.set.accent}))}catch(e){}}
function theme(){const r=document.documentElement;if(S.set.theme==='auto')delete r.dataset.theme;else r.dataset.theme=S.set.theme;const[a,o]=ACC[S.set.accent]||ACC.lime;r.style.setProperty('--acc',a);r.style.setProperty('--on',o)}

/* ---------- views ---------- */
function render(){
 theme();
 const nm=PROFILE.name||ownName('me');const av=$('#ava');
 if(PROFILE.photo){av.innerHTML='';const im=new Image();im.src=PROFILE.photo;im.alt='';av.append(im)}else av.textContent=nm.split(' ').filter(Boolean).map(w=>w[0]).slice(0,2).join('').toUpperCase()||'MB';
 $('#hello').textContent='Hello, '+(nm.split(' ')[0]||'there');
 $('#today').textContent=new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
 $('#view').innerHTML=ui.loading?`<div class="loadbk"><span class="spin"></span><b>Opening your money book…</b><small>Fetching saved records</small></div>`:saveNote()+(VIEWS[ui.view]||vHome)();
 draw();AFTER.forEach(f=>{try{f()}catch(e){console.error(e)}});sync();
}
const ownChips=(k)=>`<div class="chips">${['All',...OWNK].map(o=>`<button class="chip" data-own="${k}:${o}" aria-pressed="${ui[k]===o}">${o==='All'?'All accounts':esc(ownShort(o))}</button>`).join('')}</div>`;
const sampleNote=()=>MODE==='demo'?`<div class="notice"><span>Demo mode: every name and figure here is made up.</span>${(()=>{try{return sessionStorage.getItem('mb-from-real')==='1'}catch(e){return false}})()?'<button data-act="backReal">Back to my money book</button>':'<button data-act="signOut">Sign out</button>'}</div>`:'';
function txRow(t){const a=accOf(t.acc),b=accOf(t.to);const cls=t.type==='tr'?'':t.type;
 return `<button class="row" data-edit-tx="${t.id}"><span class="ri ${cls}">${ic(t.type==='tr'?'tr':t.type)}</span><span class="rt"><b>${esc(t.type==='tr'?'Transfer':t.cat)}</b><small>${esc(t.note||'')}${t.note?' · ':''}${esc(a?a.name:'?')}${b?' → '+esc(b.name):''}</small></span><span class="amt num ${cls}">${t.type==='in'?'+':t.type==='out'?'−':''}${money(t.amount)}<small>${nice(t.date,{day:'numeric',month:'short'})}</small></span></button>`}
function vHome(){
 const accs=S.accounts.filter(a=>ui.own==='All'||a.owner===ui.own);
 const tot=sum(accs,bal);const tx=S.tx.filter(t=>ownOk(t,ui.own));
 const tin=sum(tx.filter(t=>t.type==='in'&&t.date===td()),t=>t.amount),tout=sum(tx.filter(t=>t.type==='out'&&t.date===td()),t=>t.amount);
 const [w,c]=money(tot).split('.');
 return sampleNote()+ownChips('own')+`
 <section class="hero"><small>${ui.own==='All'?'Total balance, all accounts':esc(ownName(ui.own))+' balance'}</small>
 <div class="big num">${esc(w)}${c?`<span>.${esc(c)}</span>`:''}</div>
 <span class="pill num">Today in ${money(tin)} · out ${money(tout)}</span>
 <div class="hfig"><svg id="heroChart" role="img" aria-label="Money in and out over the last 7 days"></svg></div>
 <div class="acts">
  <button class="act" data-act="newIn"><i>${ic('in')}</i>Deposit</button>
  <button class="act" data-act="newOut"><i>${ic('out')}</i>Expense</button>
  <button class="act" data-act="newQuote"><i>${ic('quote')}</i>Quote</button>
  <button class="act" data-act="newInv"><i>${ic('inv')}</i>Invoice</button></div></section>
 <section class="sec"><div class="sh"><h2>Accounts & cards</h2><button class="link" data-act="sendBal">Send balances</button></div>
 <div class="accs">${accs.map(a=>`<button class="acc ${a.owner==='biz'?'co':''}" data-edit-acc="${a.id}"><span class="k"><span>${esc(KIND[a.kind])}</span><span>${esc(ownShort(a.owner))}</span></span><span><em>${esc(a.name)}</em><b class="num" style="display:block">${money(bal(a))}</b></span></button>`).join('')}<button class="acc add" data-act="newAcc">+ Add account</button></div></section>
 <section class="sec"><div class="sh"><h2>Recent</h2><button class="link" data-go="records">See all</button></div>
 <div class="card" style="padding:4px 12px">${tx.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,6).map(txRow).join('')||'<p class="empty">No transactions yet. Tap + to add one.</p>'}</div></section>`}
function vRecords(){
 const q=ui.q.toLowerCase();
 const list=S.tx.filter(t=>ownOk(t,ui.own)&&(ui.rType==='all'||t.type===ui.rType)&&(!q||(t.cat+' '+t.note+' '+(accOf(t.acc)?.name||'')).toLowerCase().includes(q))).sort((a,b)=>b.date.localeCompare(a.date));
 const g={};list.forEach(t=>(g[t.date]=g[t.date]||[]).push(t));
 return `<h1 style="font-size:32px;margin-bottom:14px">Records</h1><input class="search" id="q" placeholder="Search notes, categories, accounts" value="${esc(ui.q)}">`+ownChips('own')+
 `<div class="seg">${[['all','All'],['in','Deposits'],['out','Expenses'],['tr','Transfers']].map(([k,l])=>`<button data-rtype="${k}" aria-pressed="${ui.rType===k}">${l}</button>`).join('')}</div>`+
 (Object.keys(g).map(d=>`<div class="sh" style="margin:16px 4px 8px"><h3 style="font-size:15px;color:var(--mute)">${nice(d,{weekday:'long',day:'numeric',month:'short'})}</h3><span class="num" style="font-size:13px;color:var(--mute)">${money(sum(g[d],t=>t.type==='in'?t.amount:t.type==='out'?-t.amount:0))}</span></div><div class="card" style="padding:4px 12px">${g[d].map(txRow).join('')}</div>`).join('')||'<p class="empty">Nothing matches.</p>')}
function vDocs(){
 const t=ui.dTab;let body;
 if(t==='recv'){body=S.recv.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div class="doc"><div class="h"><span><b>${esc(r.supplier)}</b><small>${esc(r.desc)}</small><small>Received ${nice(r.date)} · valid to ${nice(r.valid)} · for ${esc(ownName(r.owner))}</small></span><span style="text-align:right"><b class="num">${money(r.amount)}</b><br><span class="st ${r.status==='Accepted'?'ok':r.status==='Declined'?'bad':''}">${esc(r.status)}</span></span></div>
 <div class="mini">${r.status==='Pending'?`<button data-recv-acc="${r.id}">${ic('check')}Accept</button><button data-recv-dec="${r.id}">${ic('x')}Decline</button>`:''}${r.status==='Accepted'?(r.bill?`<button data-go="payables">${ic('inv')}In accounts payable</button>`:`<button data-recv-bill="${r.id}">${ic('inv')}Add to bills to pay</button><button data-recv-pay="${r.id}">${ic('out')}Record payment</button>`):''}<button data-edit-recv="${r.id}">${ic('edit')}Edit</button></div></div>`).join('')||'<p class="empty">No quotations received yet.</p>'}
 else{body=S.docs.filter(d=>d.kind===t).slice().sort((a,b)=>b.date.localeCompare(a.date)).map(d=>{const tot=docTotal(d),bal2=tot-(+d.paid||0);return `<div class="doc"><div class="h"><span style="display:flex;gap:12px;align-items:flex-start">${tile(d.logo||S.set.logo,'sm')}<span><b>${esc(d.no)} · ${esc(d.client)}</b><small>${nice(d.date)} · ${t==='quote'?'valid to':'due'} ${nice(d.due)}</small>${t==='invoice'&&d.paid?`<small>Paid ${money(d.paid)} · owing ${money(bal2)}</small>`:''}</span></span><span style="text-align:right"><b class="num">${money(tot)}</b><br><span class="st ${/Paid|Accepted/.test(d.status)?'ok':/Overdue|Declined/.test(d.status)?'bad':''}">${esc(d.status)}</span></span></div>
 <div class="mini"><button data-doc-pdf="${d.id}">${ic('pdf')}PDF</button><button data-doc-wa="${d.id}">${ic('wa')}WhatsApp</button>${t==='quote'?`<button data-doc-conv="${d.id}">${ic('inv')}Make invoice</button>`:`${bal2>0.005?`<button data-doc-pay="${d.id}">${ic('in')}Record payment</button>`:''}`}<button data-edit-doc="${d.id}">${ic('edit')}Edit</button></div></div>`}).join('')||`<p class="empty">No ${t==='quote'?'quotations':'invoices'} yet.</p>`}
 const lbl={quote:'New quotation',invoice:'New invoice',recv:'Log received quote'};
 return `<h1 style="font-size:32px;margin-bottom:14px">Papers</h1><div class="seg">${[['quote','Quotations'],['invoice','Invoices'],['recv','Received']].map(([k,l])=>`<button data-dtab="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>
 <button class="btn p" style="width:100%;margin-bottom:12px" data-act="${t==='recv'?'newRecv':t==='quote'?'newQuote':'newInv'}">${ic('plus')}${lbl[t]}</button>${t==='recv'?`<button class="btn g" style="width:100%;margin-bottom:12px" data-act="sendRecv">${ic('wa')}Send list of received quotes</button>`:''}<div class="card" style="padding:4px 16px">${body}</div>`}
function ring(p){const r=26,c=2*Math.PI*r,v=Math.min(1,p);return `<svg class="ring" viewBox="0 0 62 62"><circle cx="31" cy="31" r="${r}" stroke="var(--card2)"/><circle cx="31" cy="31" r="${r}" stroke="var(--acc)" stroke-linecap="round" stroke-dasharray="${c*v} ${c}" transform="rotate(-90 31 31)"/><text x="31" y="36" text-anchor="middle">${Math.round(p*100)}%</text></svg>`}
function vPlan(){
 const mo=new Date().toLocaleDateString('en-GB',{month:'long'});
 return `<h1 style="font-size:32px;margin-bottom:14px">Budgets & goals</h1>
 <section><div class="sh"><h2>${mo} budgets</h2><button class="link" data-act="newBudget">+ Budget</button></div><div class="card"><div class="bars">${S.budgets.map(b=>{const s=spent(b),p=s/b.limit;return `<button class="bar" data-edit-bud="${b.id}" style="border:0;background:none;text-align:left;padding:0"><span class="l"><span>${esc(b.cat)} <small style="color:var(--mute)">· ${esc(b.owner==='All'?'everyone':ownShort(b.owner))}</small></span><span class="num">${money(s)} / ${money(b.limit)}</span></span><span class="t"><i class="${p>1?'over':''}" style="width:${Math.min(100,p*100)}%"></i></span><small style="color:${p>1?'var(--out)':'var(--mute)'};font-size:12px">${p>1?'Over by '+money(s-b.limit):money(b.limit-s)+' left'}</small></button>`}).join('')||'<p class="empty">No budgets yet.</p>'}</div></div></section>
 <section class="sec"><div class="sh"><h2>Financial goals</h2><button class="link" data-act="newGoal">+ Goal</button></div><div class="card" style="padding:4px 16px">${S.goals.map(g=>`<div class="goal">${ring(g.saved/g.target)}<div><b style="font-size:16px">${esc(g.name)}</b><small style="display:block;color:var(--mute);font-size:13px"><span class="num">${money(g.saved)}</span> of <span class="num">${money(g.target)}</span> · by ${nice(g.due)}</small><div class="mini"><button data-goal-add="${g.id}">${ic('plus')}Add savings</button><button data-edit-goal="${g.id}">${ic('edit')}Edit</button></div></div></div>`).join('')||'<p class="empty">Set a goal to start tracking.</p>'}</div></section>`}
function rep(){const R=range(),o=ui.rOwn;const tx=S.tx.filter(t=>inR(t,R)&&ownOk(t,o)).sort((a,b)=>a.date.localeCompare(b.date));
 const tin=sum(tx.filter(t=>t.type==='in'),t=>t.amount),tout=sum(tx.filter(t=>t.type==='out'),t=>t.amount);
 const cats={};tx.filter(t=>t.type==='out').forEach(t=>cats[t.cat]=(cats[t.cat]||0)+t.amount);
 const cl=Object.entries(cats).sort((a,b)=>b[1]-a[1]);const accs=S.accounts.filter(a=>o==='All'||a.owner===o);
 const label=R[0]===R[1]?nice(R[0],{weekday:'short',day:'numeric',month:'short',year:'numeric'}):nice(R[0])+' to '+nice(R[1]);
 return {R,o,tx,tin,tout,cl,accs,label,who:o==='All'?'All accounts':ownName(o)}}
function vReports(){const r=rep();const mx=Math.max(1,...r.cl.map(c=>c[1]));
 return `<h1 style="font-size:32px;margin-bottom:14px">Reports</h1>
 <div class="seg">${[['day','Day'],['week','7 days'],['month','Month'],['custom','Range']].map(([k,l])=>`<button data-per="${k}" aria-pressed="${ui.per===k}">${l}</button>`).join('')}</div>
 <div class="dates"><label class="f"><span style="font-size:13px;font-weight:700;color:var(--mute)">${ui.per==='custom'?'From':'Up to'}</span><input type="date" id="rFrom" value="${ui.from}"></label>${ui.per==='custom'?`<label class="f"><span style="font-size:13px;font-weight:700;color:var(--mute)">To</span><input type="date" id="rTo" value="${ui.to}"></label>`:'<span></span>'}</div>
 ${ownChips('rOwn')}
 <p style="margin:0 0 10px;font-weight:700">${esc(r.label)} · ${esc(r.who)}</p>
 <div class="kpis"><div class="kpi"><small>Money in</small><b class="num" style="color:var(--in)">${money(r.tin)}</b></div><div class="kpi"><small>Money out</small><b class="num" style="color:var(--out)">${money(r.tout)}</b></div><div class="kpi"><small>Net</small><b class="num">${money(r.tin-r.tout)}</b></div></div>
 <div class="cta"><button class="btn d" data-act="repPdf">${ic('pdf')}PDF report</button><button class="btn wa" data-act="repWa">${ic('wa')}WhatsApp text</button></div>
 <section class="sec"><div class="sh"><h2>In and out by day</h2></div><div class="card"><div class="fig" style="min-height:220px"><svg id="repChart" role="img" aria-label="Money in and out by day"></svg></div></div></section>
 <section class="sec"><div class="sh"><h2>Expenses by category</h2></div><div class="card"><div class="bars">${r.cl.map(([c,v])=>`<div class="bar"><span class="l"><span>${esc(c)}</span><span class="num">${money(v)} · ${Math.round(v/r.tout*100)}%</span></span><span class="t"><i style="width:${v/mx*100}%"></i></span></div>`).join('')||'<p class="empty">No expenses in this period.</p>'}</div></div></section>
 <section class="sec"><div class="sh"><h2>Balances now</h2></div><div class="card scroll"><table class="tbl"><thead><tr><th>Account</th><th>Owner</th><th class="r">Balance</th></tr></thead><tbody>${r.accs.map(a=>`<tr><td>${esc(a.name)}</td><td>${esc(ownShort(a.owner))}</td><td class="r num">${money(bal(a))}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td class="r num"><b>${money(sum(r.accs,bal))}</b></td></tr></tbody></table></div></section>
 <section class="sec"><div class="sh"><h2>Transactions</h2><span style="color:var(--mute);font-size:14px">${r.tx.length}</span></div><div class="card" style="padding:4px 12px">${r.tx.slice().reverse().map(txRow).join('')||'<p class="empty">No transactions in this period.</p>'}</div></section>`}

Object.assign(VIEWS,{home:vHome,records:vRecords,docs:vDocs,plan:vPlan,reports:vReports});

/* ---------- charts ---------- */
function bars(svg,data,onAcc){if(!svg)return;const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;const mx=Math.max(1,...data.flatMap(d=>[d.i,d.o]));const pad=onAcc?4:8,bh=H-22,n=data.length,gw=(W-pad*2)/n,bw=Math.max(3,Math.min(16,gw*.28));
 const ink=onAcc?'var(--on)':'var(--ink)';let s='';
 data.forEach((d,k)=>{const x=pad+gw*k+gw/2;const hi=d.i/mx*(bh-6),ho=d.o/mx*(bh-6);
  s+=`<rect x="${x-bw-2}" y="${bh-hi}" width="${bw}" height="${Math.max(hi,2)}" rx="${bw/2}" fill="${onAcc?'var(--on)':'var(--in)'}"/><rect x="${x+2}" y="${bh-ho}" width="${bw}" height="${Math.max(ho,2)}" rx="${bw/2}" fill="${onAcc?'var(--on)':'var(--out)'}" opacity="${onAcc?.38:1}"/>`;
  if(n<=10||k%Math.ceil(n/8)===0)s+=`<text x="${x}" y="${H-4}" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}" opacity=".7">${esc(d.l)}</text>`});
 if(!onAcc)s+=`<g font-size="12" font-weight="700"><rect x="${W-130}" y="2" width="10" height="10" rx="5" fill="var(--in)"/><text x="${W-116}" y="11" fill="var(--ink)">In</text><rect x="${W-80}" y="2" width="10" height="10" rx="5" fill="var(--out)"/><text x="${W-66}" y="11" fill="var(--ink)">Out</text></g>`;
 svg.innerHTML=s}
function daySeries(a,b,o){const out=[];for(let d=a;d<=b;d=add(d,1)){const t=S.tx.filter(x=>x.date===d&&ownOk(x,o));out.push({l:pd(d).toLocaleDateString('en-GB',{weekday:'short'}).slice(0,2)+' '+pd(d).getDate(),i:sum(t.filter(x=>x.type==='in'),x=>x.amount),o:sum(t.filter(x=>x.type==='out'),x=>x.amount)})}return out}
function draw(){const h=$('#heroChart');if(h)bars(h,daySeries(add(td(),-6),td(),ui.own).map(d=>({...d,l:d.l.split(' ')[0]})),true);
 const r=$('#repChart');if(r){let[a,b]=range();if(a===b)a=add(b,-6);bars(r,daySeries(a,b,ui.rOwn),false)}}
const ro=new ResizeObserver(()=>draw());ro.observe(document.body);

/* ---------- sheet ---------- */
const veil=$('#veil'),sheet=$('#sheet');let onSave=null;
function open(title,html,save,opts={}){onSave=save;sheet.innerHTML=`<div class="grab"></div><div class="sh"><h2>${esc(title)}</h2><button class="ib" data-close aria-label="Close">${ic('x')}</button></div><form class="f" id="frm">${html}${save?`<div class="cta">${opts.del?`<button type="button" class="btn g" data-del style="color:var(--out)">Delete</button>`:'<button type="button" class="btn g" data-close>Cancel</button>'}<button class="btn p">${esc(opts.ok||'Save')}</button></div>`:''}</form>`;veil.classList.add('on');if(opts.del)sheet.querySelector('[data-del]').onclick=()=>{opts.del();close()};
 setTimeout(()=>{const f=sheet.querySelector('input:not([type=hidden]):not([type=radio]),select');if(f&&!opts.noFocus)f.focus()},60)}
function close(){veil.classList.remove('on');onSave=null}
veil.addEventListener('click',e=>{if(e.target===veil||e.target.closest('[data-close]'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
sheet.addEventListener('submit',e=>{e.preventDefault();if(!onSave)return;const fd=Object.fromEntries(new FormData(e.target));if(onSave(fd,e.target)!==false){close();dirty=true;render()}});
const opt=(arr,v)=>arr.map(x=>Array.isArray(x)?`<option value="${esc(x[0])}" ${x[0]===v?'selected':''}>${esc(x[1])}</option>`:`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('');
const accOpts=v=>opt(S.accounts.map(a=>[a.id,a.name]),v);
const ownOpts=(v,all)=>opt([...(all?[['All','Everyone']]:[]),...OWNK.map(k=>[k,ownName(k)])],v);
function toast(m,b,fn){$('#tmsg').textContent=m;const t=$('#toast'),bt=$('#tbtn');bt.textContent=b||'';bt.style.display=b?'':'none';bt.onclick=()=>{fn&&fn();t.classList.remove('on')};t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),5000)}
function remove(list,id,what){const i=S[list].findIndex(x=>x.id===id);if(i<0)return;const [x]=S[list].splice(i,1);undo={list,i,x};render();toast(what+' deleted','Undo',()=>{S[undo.list].splice(undo.i,0,undo.x);render()})}

/* ---------- forms ---------- */
function txForm(t,type){const n=!t;t=t||{type:type||'out',amount:'',date:td(),acc:S.accounts[0]?.id,to:S.accounts[1]?.id,cat:'',note:''};
 open(n?'New '+(t.type==='in'?'deposit':t.type==='tr'?'transfer':'expense'):'Edit transaction',`
 <div class="seg" style="margin:0">${[['in','Deposit'],['out','Expense'],['tr','Transfer']].map(([k,l])=>`<button type="button" data-ttype="${k}" aria-pressed="${t.type===k}">${l}</button>`).join('')}</div>
 <input type="hidden" name="type" value="${t.type}">
 <input class="amtin" name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required placeholder="0.00" value="${t.amount}" aria-label="Amount">
 <div class="two"><label>Date<input type="date" name="date" value="${t.date}" required></label><label id="lCat">Category<select name="cat">${opt(t.type==='in'?inCats():outCats(),t.cat)}</select></label></div>
 ${otherRow}
 <label><span id="lAcc">${t.type==='in'?'Into account':'From account'}</span><select name="acc">${accOpts(t.acc)}</select></label>
 <label id="lTo" ${t.type==='tr'?'':'hidden'}>To account<select name="to">${accOpts(t.to)}</select></label>
 <label>Note<input name="note" value="${esc(t.note)}" placeholder="What was it for?"></label>`,fd=>{
  const cat=fd.type==='tr'?'Transfer':pickCat(fd,fd.type);if(!cat)return false;
  const v={type:fd.type,amount:+fd.amount,date:fd.date,acc:fd.acc,to:fd.type==='tr'?fd.to:undefined,cat,note:fd.note.trim()};
  if(v.type==='tr'&&v.to===v.acc){toast('Pick two different accounts');return false}
  if(n){S.tx.push({id:uid(),...v});toast('Saved');earn('tx')}else Object.assign(t,v)},{del:n?null:()=>remove('tx',t.id,'Transaction'),noFocus:!n});
 sheet.querySelectorAll('[data-ttype]').forEach(b=>b.onclick=()=>{const k=b.dataset.ttype;sheet.querySelectorAll('[data-ttype]').forEach(x=>x.setAttribute('aria-pressed',x===b));sheet.querySelector('[name=type]').value=k;
  $('#lTo').hidden=k!=='tr';$('#lCat').hidden=k==='tr';$('#lAcc').textContent=k==='in'?'Into account':'From account';sheet.querySelector('[name=cat]').innerHTML=opt(k==='in'?inCats():outCats(),'');sheet.querySelector('[name=cat]').dispatchEvent(new Event('change'))});
 wireOther();
 if(t.type==='tr')$('#lCat').hidden=true}
function accForm(a){const n=!a;a=a||{name:'',owner:'biz',kind:'bank',open:0};
 open(n?'New account':'Edit account',`<label>Name<input name="name" required value="${esc(a.name)}" placeholder="e.g. CBZ USD Account"></label>
 <div class="two"><label>Belongs to<select name="owner">${ownOpts(a.owner)}</select></label><label>Type<select name="kind">${opt(Object.entries(KIND),a.kind)}</select></label></div>
 <label>Opening balance<input name="open" type="number" step="0.01" inputmode="decimal" value="${a.open}"></label>${n?'':`<p class="hint">Current balance ${money(bal(a))}. Adjust the opening balance to match your statement.</p>`}`,fd=>{
  const v={name:fd.name.trim(),owner:fd.owner,kind:fd.kind,open:+fd.open||0};if(n)S.accounts.push({id:uid(),...v});else Object.assign(a,v)},{del:n?null:()=>{if(S.tx.some(t=>t.acc===a.id||t.to===a.id)){toast('Move or delete its transactions first');return}remove('accounts',a.id,'Account')}})}
function nextNo(k){const p=k==='quote'?'Q-':'INV-';const m=Math.max(0,...S.docs.filter(d=>d.kind===k).map(d=>+d.no.replace(/\D/g,'')||0));return p+String(m+1).padStart(4,'0')}
function itemRow(i){return `<div class="it"><input name="d" placeholder="Item or service" value="${esc(i.d)}" aria-label="Description"><input name="q" type="number" step="any" inputmode="decimal" value="${i.q}" aria-label="Quantity"><input name="p" type="number" step="0.01" inputmode="decimal" value="${i.p}" aria-label="Unit price"><button type="button" data-rm aria-label="Remove item">${ic('x','ico')}</button></div>`}
function docForm(d,kind){const n=!d;d=d||{kind,logo:S.set.logo,from:logoOf(S.set.logo)?.name||S.set.company,no:nextNo(kind),client:'',contact:'',date:td(),due:add(td(),kind==='quote'?14:7),tax:0,status:kind==='quote'?'Draft':'Unpaid',notes:'',items:[{d:'',q:1,p:''}],paid:0};
 const sts=d.kind==='quote'?['Draft','Sent','Accepted','Declined']:['Unpaid','Part paid','Paid','Overdue'];
 const cur=d.logo||S.set.logo;
 open((n?'New ':'Edit ')+(d.kind==='quote'?'quotation':'invoice'),`<div><p style="margin:0 0 6px;font-size:13px;font-weight:700;color:var(--mute)">Logo on this ${d.kind==='quote'?'quotation':'invoice'}</p><div class="logos" id="lgs">${[...LOGOS.map(l=>l.id),'none'].map(id=>`<label class="lg"><input type="radio" name="logo" value="${id}" ${id===cur?'checked':''}>${tile(id)}<span>${esc(logoOf(id)?.name.split(' ').slice(0,2).join(' ')||'No logo')}</span></label>`).join('')}</div></div>
 <label>From (business name)<input name="from" required value="${esc(d.from||logoOf(cur)?.name||S.set.company)}"></label><div class="two"><label>Number<input name="no" value="${esc(d.no)}" required></label><label>Status<select name="status">${opt(sts,d.status)}</select></label></div>
 <label>Client<input name="client" required value="${esc(d.client)}" placeholder="Client or company name"></label><label>Client phone or email<input name="contact" value="${esc(d.contact)}"></label>
 <div class="two"><label>Date<input type="date" name="date" value="${d.date}"></label><label>${d.kind==='quote'?'Valid until':'Due date'}<input type="date" name="due" value="${d.due}"></label></div>
 <div style="display:grid;grid-template-columns:minmax(0,1fr) 64px 96px 36px;gap:6px;font-size:12px;font-weight:700;color:var(--mute)"><span>Item</span><span>Qty</span><span>Price</span></div>
 <div class="items" id="items">${d.items.map(itemRow).join('')}</div><button type="button" class="btn g" id="addIt">${ic('plus')}Add item</button>
 <div class="two"><label>Tax / VAT %<input name="tax" type="number" step="0.01" value="${d.tax}"></label>${d.kind==='invoice'?`<label>Amount paid<input name="paid" type="number" step="0.01" value="${d.paid||0}"></label>`:'<span></span>'}</div>
 <div class="tot"><span>Total</span><span class="num" id="dTot"></span></div><label>Notes / terms<textarea name="notes" rows="2">${esc(d.notes)}</textarea></label>`,(fd,f)=>{
  const items=[...f.querySelectorAll('.it')].map(r=>({d:r.querySelector('[name=d]').value.trim(),q:+r.querySelector('[name=q]').value||0,p:+r.querySelector('[name=p]').value||0})).filter(i=>i.d);
  if(!items.length){toast('Add at least one item');return false}
  const v={logo:fd.logo,from:fd.from.trim(),no:fd.no,status:fd.status,client:fd.client.trim(),contact:fd.contact.trim(),date:fd.date,due:fd.due,tax:+fd.tax||0,notes:fd.notes.trim(),items};if(d.kind==='invoice')v.paid=+fd.paid||0;
  if(n){S.docs.push({id:uid(),kind:d.kind,...v});ui.view='docs';ui.dTab=d.kind;earn('doc')}else Object.assign(d,v);toast('Saved','Send',()=>sendDoc(n?S.docs[S.docs.length-1]:d))},{del:n?null:()=>remove('docs',d.id,d.kind==='quote'?'Quotation':'Invoice'),noFocus:!n});
 let prevName=logoOf(cur)?.name||'';$('#lgs').addEventListener('change',e=>{const fi=sheet.querySelector('[name=from]'),nn=logoOf(e.target.value)?.name;if(nn&&(fi.value===prevName||!fi.value))fi.value=nn;prevName=nn||''});
 const it=$('#items'),calc=()=>{const s=sum([...it.querySelectorAll('.it')],r=>(+r.querySelector('[name=q]').value||0)*(+r.querySelector('[name=p]').value||0));$('#dTot').textContent=money(s*(1+(+sheet.querySelector('[name=tax]').value||0)/100))};
 $('#addIt').onclick=()=>{it.insertAdjacentHTML('beforeend',itemRow({d:'',q:1,p:''}));it.lastElementChild.querySelector('input').focus()};
 it.addEventListener('click',e=>{if(e.target.closest('[data-rm]')&&it.children.length>1){e.target.closest('.it').remove();calc()}});$('#frm').addEventListener('input',calc);calc()}
function recvForm(r){const n=!r;r=r||{supplier:'',desc:'',amount:'',date:td(),valid:add(td(),14),status:'Pending',owner:'biz'};
 open(n?'Log received quotation':'Edit received quotation',`<label>Supplier<input name="supplier" required value="${esc(r.supplier)}"></label><label>What it's for<input name="desc" value="${esc(r.desc)}"></label>
 <div class="two"><label>Amount<input name="amount" type="number" step="0.01" inputmode="decimal" required value="${r.amount}"></label><label>For<select name="owner">${ownOpts(r.owner)}</select></label></div>
 <div class="two"><label>Received<input type="date" name="date" value="${r.date}"></label><label>Valid until<input type="date" name="valid" value="${r.valid}"></label></div>
 <label>Status<select name="status">${opt(['Pending','Accepted','Declined','Paid'],r.status)}</select></label>`,fd=>{const v={...fd,amount:+fd.amount};if(n)S.recv.push({id:uid(),...v});else Object.assign(r,v)},{del:n?null:()=>remove('recv',r.id,'Received quote'),noFocus:!n})}
function budForm(b){const n=!b;b=b||{cat:'Groceries',limit:'',owner:'All'};
 open(n?'New monthly budget':'Edit budget',`<label>Category<select name="cat">${opt(outCats(),b.cat)}</select></label>${otherRow}<div class="two"><label>Monthly limit<input name="limit" type="number" step="0.01" required value="${b.limit}"></label><label>Covers<select name="owner">${ownOpts(b.owner,true)}</select></label></div>`,fd=>{const cat=pickCat(fd,'out');if(!cat)return false;const v={cat,limit:+fd.limit,owner:fd.owner};if(n){S.budgets.push({id:uid(),...v});earn('budget')}else Object.assign(b,v)},{del:n?null:()=>remove('budgets',b.id,'Budget')});wireOther()}
function goalForm(g){const n=!g;g=g||{name:'',target:'',saved:0,due:add(td(),365),owner:'All'};
 open(n?'New financial goal':'Edit goal',`<label>Goal<input name="name" required value="${esc(g.name)}" placeholder="e.g. School fees 2027"></label><div class="two"><label>Target<input name="target" type="number" step="0.01" required value="${g.target}"></label><label>Saved so far<input name="saved" type="number" step="0.01" value="${g.saved}"></label></div><div class="two"><label>Target date<input type="date" name="due" value="${g.due}"></label><label>For<select name="owner">${ownOpts(g.owner,true)}</select></label></div>`,fd=>{const v={name:fd.name.trim(),target:+fd.target,saved:+fd.saved||0,due:fd.due,owner:fd.owner};if(n){S.goals.push({id:uid(),...v});earn('goal')}else Object.assign(g,v)},{del:n?null:()=>remove('goals',g.id,'Goal')})}
function payForm(title,amount,cat,note,after,type='in'){open(title,`<input class="amtin" name="amount" type="number" step="0.01" required value="${(+amount).toFixed(2)}" aria-label="Amount"><div class="two"><label>Date<input type="date" name="date" value="${td()}"></label><label>${type==='in'?'Into':'From'} account<select name="acc">${accOpts(S.accounts[0]?.id)}</select></label></div><p class="hint">This also records a ${type==='in'?'deposit':'expense'} in Records.</p>`,fd=>{S.tx.push({id:uid(),type,amount:+fd.amount,date:fd.date,acc:fd.acc,cat,note});after(+fd.amount);toast('Recorded')},{ok:'Record'})}
function setForm(){const s=S.set;const nm=s.names||{};
 open('Settings',`<div class="prof"><button type="button" class="pav" id="pPhoto" aria-label="Change your picture">${PROFILE.photo?`<img src="${esc(PROFILE.photo)}" alt="">`:`<span>${esc((PROFILE.name||'?')[0]||'?')}</span>`}<i>${ic('edit')}</i></button><div><b>${esc(PROFILE.name||ownName('me'))}</b><small>${esc(PROFILE.email||(MODE==='demo'?'Demo mode':''))}</small><small>Your picture greets you when the app opens.</small></div></div>
 <div><p class="lbl">Appearance</p><div class="seg" style="margin:0">${[['auto','Auto'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button type="button" data-th="${k}" aria-pressed="${s.theme===k}">${l}</button>`).join('')}</div></div>
 <div><p class="lbl">Colour</p><div class="sw">${Object.entries(ACC).map(([k,[c]])=>`<button type="button" data-ac="${k}" aria-label="${k}" aria-pressed="${s.accent===k}" style="background:${c}"></button>`).join('')}</div></div>
 <p class="lbl" style="margin-top:6px">Who the accounts belong to</p>
 <div class="two"><label>Business name<input name="n_biz" value="${esc(nm.biz||'Business')}"></label><label>Your name<input name="n_me" value="${esc(nm.me||PROFILE.name||'')}"></label></div>
 <label>Partner or spouse<input name="n_partner" value="${esc(nm.partner||'Partner')}"></label>
 <div class="two"><label>Currency<select name="cur">${opt(['USD','ZWG','ZAR','ZMW','BWP','GBP','EUR'],s.cur)}</select></label><label>WhatsApp for reports<input name="wa" inputmode="tel" placeholder="e.g. 263774280811" value="${esc(s.wa||'')}"></label></div>
 <div class="two"><label>Company name (reports)<input name="company" value="${esc(s.company)}"></label><label>Company phone<input name="phone" value="${esc(s.phone)}"></label></div>
 <div><p class="lbl">Default logo for new quotes and invoices</p><div class="logos">${[...LOGOS.map(l=>l.id),'none'].map(id=>`<label class="lg"><input type="radio" name="logo" value="${id}" ${id===s.logo?'checked':''}>${tile(id)}<span>${esc(logoOf(id)?.name.split(' ').slice(0,2).join(' ')||'No logo')}</span></label>`).join('')}</div></div>
 <div class="two"><label>Email on papers<input name="email" type="email" value="${esc(s.email)}"></label><label>Signed by<input name="signer" value="${esc(s.signer)}"></label></div>
 <label>Address on papers<input name="address" value="${esc(s.address)}"></label>
 <label>Payment info on invoices<textarea name="pay" rows="3">${esc(s.pay)}</textarea></label>
 ${MODE==='real'?`<button type="button" class="btn g" style="width:100%" data-act="shareBook">${ic('tr')}Joint book with your partner</button>`:''}
 <div class="cta" style="margin-top:4px"><button type="button" class="btn g" data-act="tour">${ic('plan')}Feature tour</button>${ISADMIN?`<button type="button" class="btn g" data-act="admin">${ic('edit')}Backstage</button>`:`<button type="button" class="btn g" data-act="card">${ic('card')}Loyalty card</button>`}</div>
 <div class="cta" style="margin-top:0"><button type="button" class="btn g" id="saveSess">${ic('pdf')}Export backup</button><button type="button" class="btn g" style="color:var(--out)" data-act="signOut">Sign out</button></div>
 <p class="hint">${MODE==='real'?'Your records save to your account automatically, so you can sign in on any phone.':'Demo mode: nothing you change here is saved.'}</p>`,fd=>{
  Object.assign(S.set,{cur:fd.cur,phone:fd.phone,company:fd.company,logo:fd.logo||S.set.logo,email:fd.email,address:fd.address,pay:fd.pay,signer:fd.signer,wa:fd.wa.replace(/\D/g,''),names:{biz:fd.n_biz.trim()||'Business',me:fd.n_me.trim()||'Me',partner:fd.n_partner.trim()||'Partner'}})},{ok:'Done',noFocus:true});
 sheet.querySelectorAll('[data-th]').forEach(b=>b.onclick=()=>{S.set.theme=b.dataset.th;theme();keepLook();sheet.querySelectorAll('[data-th]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 sheet.querySelectorAll('[data-ac]').forEach(b=>b.onclick=()=>{S.set.accent=b.dataset.ac;theme();keepLook();sheet.querySelectorAll('[data-ac]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('#pPhoto').onclick=()=>pickPhoto();
 $('#saveSess').onclick=()=>save(new Blob([JSON.stringify(S,null,1)],{type:'application/json'}),'money-book-backup-'+td()+'.json')}

/* ---------- WhatsApp + PDF ---------- */
async function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);toast('Saved '+name);return true}
function send(title,text,mkPdf,fname){earn('report');const WAN=(S.set.wa||'').replace(/\D/g,'');const url='https://wa.me/'+WAN+'?text='+encodeURIComponent(text);
 open(title,`<pre class="prev">${esc(text)}</pre><div class="cta"><a class="btn wa" href="${url}" target="_blank" rel="noopener">${ic('wa')}Open WhatsApp</a><button type="button" class="btn g" id="cpy">${ic('copy')}Copy text</button></div>${mkPdf?`<button type="button" class="btn d" style="width:100%;margin-top:10px" id="dpdf">${ic('pdf')}Download PDF</button>`:''}<p class="hint">${WAN?'Sends to +'+esc(WAN)+'.':'WhatsApp will ask which chat to send to. Set a default number in Settings.'} To share the PDF, download it, then attach it in the WhatsApp chat with the paperclip.</p>`,null);
 $('#cpy').onclick=async()=>{try{await navigator.clipboard.writeText(text);toast('Copied')}catch(e){toast('Copy blocked: select the text above')}};
 if(mkPdf&&navigator.canShare){const sb=document.createElement('button');sb.type='button';sb.className='btn wa';sb.style.cssText='width:100%;margin-top:10px';sb.innerHTML=ic('wa')+'Share PDF to WhatsApp';$('#dpdf').after(sb);
  sb.onclick=async()=>{if(!window.jspdf)return toast('PDF tools are still loading');try{const p=await mkPdf();const f=new File([p.output('blob')],fname,{type:'application/pdf'});if(!navigator.canShare({files:[f]}))return toast('This phone cannot share files from the browser. Use Download PDF.');await navigator.share({files:[f],text:text.slice(0,500)})}catch(e){if(e&&e.name!=='AbortError')toast('Sharing did not work. Use Download PDF.')}}}
 if(mkPdf)$('#dpdf').onclick=()=>{if(!window.jspdf){toast('PDF tools are still loading, try again');return}Promise.resolve(mkPdf()).then(p=>save(p.output('blob'),fname)).catch(()=>toast('Could not build the PDF'))}}
function hexRgb(h){const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]}
function pdfBase(title,sub){const{jsPDF}=window.jspdf;const p=new jsPDF({unit:'pt',format:'a4'});const W=p.internal.pageSize.getWidth();const[a,o]=ACC[S.set.accent]||ACC.lime;
 p.setFillColor(...hexRgb(a));p.rect(0,0,W,96,'F');p.setTextColor(...hexRgb(o));p.setFont('helvetica','bold');p.setFontSize(20);p.text(S.set.company||'Money Book',40,44);
 p.setFont('helvetica','normal');p.setFontSize(10);p.text(S.set.phone||'',40,64);p.setFont('helvetica','bold');p.setFontSize(22);p.text(title,W-40,44,{align:'right'});p.setFont('helvetica','normal');p.setFontSize(10);p.text(sub,W-40,64,{align:'right'});
 p.setTextColor(20,24,18);return p}
const ts=()=>({theme:'grid',styles:{font:'helvetica',fontSize:9.5,cellPadding:6,lineColor:[225,229,219],textColor:[20,24,18]},headStyles:{fillColor:[20,24,18],textColor:255,fontStyle:'bold'},margin:{left:40,right:40}});
const yAfter=p=>p.lastAutoTable.finalY;
function footer(p){const n=p.getNumberOfPages();for(let i=1;i<=n;i++){p.setPage(i);p.setFontSize(8);p.setTextColor(120);p.text('Generated '+new Date().toLocaleString('en-GB')+' · page '+i+' of '+n,40,p.internal.pageSize.getHeight()-24)}}
async function docPdf(d){const isQ=d.kind==='quote';const{jsPDF}=window.jspdf;const p=new jsPDF({unit:'pt',format:'a4'});
 const W=p.internal.pageSize.getWidth(),H=p.internal.pageSize.getHeight(),M=40,K=[18,18,18],G=[214,214,212];
 const ground=()=>{p.setFillColor(...G);p.rect(0,0,W,H,'F')};ground();
 const from=d.from||S.set.company||'';const lg=logoOf(d.logo||S.set.logo);
 p.setFont('helvetica','normal');p.setFontSize(9);p.setTextColor(...K);p.text(from,M,44);
 if(lg){const T=70,x=W-M-T,y=26;p.setFillColor(178,178,176);p.roundedRect(x+1,y+4,T,T,18,18,'F');
  p.setFillColor(...hexRgb(lg.bg));p.setDrawColor(150);p.setLineWidth(.6);p.roundedRect(x,y,T,T,18,18,'FD');
  try{const src=await logoURL(lg.id);const pad=11,box=T-pad*2,r=Math.min(box/lg.w,box/lg.h),iw=lg.w*r,ih=lg.h*r;p.addImage(src,'PNG',x+(T-iw)/2,y+(T-ih)/2,iw,ih)}catch(e){}}
 else{p.text(S.set.phone||'',W-M,44,{align:'right'})}
 const word=isQ?'Quotation':'Invoice';p.setFont('times','bold');p.setFontSize(isQ?70:84);p.text(word,M-3,160);
 const ax=M+p.getTextWidth(word)+16,ay=154,as=isQ?40:48;p.setDrawColor(...K);p.setLineWidth(isQ?8:9.5);p.setLineCap('butt');p.setLineJoin('miter');
 p.line(ax,ay,ax+as,ay-as);p.lines([[as*.72,0],[0,as*.72]],ax+as*.28,ay-as,[1,1],'S',false);
 // boxes
 const by=184,bh=96,lw=262;p.setDrawColor(...K);p.setLineWidth(1);p.roundedRect(M,by,lw,bh,16,16,'S');
 p.setFont('helvetica','normal');p.setFontSize(9.5);p.text(isQ?'Quotation From':'Invoice From',M+18,by+22);
 p.setFont('times','bold');p.setFontSize(15);p.text(p.splitTextToSize(from,lw-36)[0],M+18,by+42);
 p.setFont('helvetica','normal');p.setFontSize(9);[S.set.address,S.set.phone,S.set.email].filter(Boolean).slice(0,3).forEach((t,i)=>p.text(p.splitTextToSize(t,lw-36)[0],M+18,by+60+i*12));
 const rx=M+lw+16,rw=W-M-rx;p.setFillColor(...K);p.roundedRect(rx,by,rw,bh,16,16,'F');p.setTextColor(255);
 p.setFont('times','bold');p.setFontSize(15);p.text(isQ?'Quotation Info':'Invoice Info',rx+rw-18,by+30,{align:'right'});
 p.setFont('helvetica','normal');p.setFontSize(9.5);[['No.',d.no],['Issue date',nice(d.date)],[isQ?'Valid until':'Due date',nice(d.due)],['Status',d.status]].forEach(([a,b],i)=>p.text(a+'.  '+b,rx+rw-18,by+48+i*12.5,{align:'right'}));
 // table
 p.setTextColor(...K);const tx=M,tw=318,c={n:tx,d:tx+34,q:tx+190,pr:tx+250,t:tx+tw};let y=318;
 p.setFont('times','bold');p.setFontSize(9.5);p.text('NO.',c.n,y);p.text('ITEM DESCRIPTION',c.d,y);p.text('QTY',c.q,y,{align:'right'});p.text('PRICE',c.pr+12,y,{align:'right'});p.text('TOTAL',c.t,y,{align:'right'});
 y+=12;p.setLineWidth(.8);p.line(tx,y,tx+tw,y);y+=22;p.setFont('helvetica','normal');p.setFontSize(9.5);
 d.items.forEach((it,i)=>{const lines=p.splitTextToSize(it.d,150);if(y+lines.length*12>H-180){p.addPage();ground();y=60}
  p.text(String(i+1).padStart(2,'0')+'.',c.n,y);p.text(lines,c.d,y);p.text(String(it.q),c.q,y,{align:'right'});p.text(money(it.p),c.pr+12,y,{align:'right'});p.text(money(it.q*it.p),c.t,y,{align:'right'});y+=Math.max(26,lines.length*12+14)});
 const sub=sum(d.items,i=>i.q*i.p),tax=sub*(+d.tax||0)/100,tot=sub+tax;
 y-=6;p.line(tx,y,tx+tw,y);y+=20;const row=(a,b,big)=>{p.setFont('times','bold');p.setFontSize(big?13:11);p.text(a,tx,y);p.text(':',tx+70,y);p.text(b,c.t,y,{align:'right'});y+=big?20:16};
 row('Subtotal',money(sub));if(d.tax)row('Tax '+d.tax+'%',money(tax));y+=2;p.line(tx,y,tx+tw,y);y+=22;row('Total',money(tot),true);
 if(!isQ&&d.paid){row('Paid',money(d.paid));row('Balance due',money(tot-d.paid),true)}
 // right column
 const R=W-M;let ry=330;const head=t=>{p.setFont('times','bold');p.setFontSize(16);p.setTextColor(...K);p.text(t,R,ry,{align:'right'});ry+=18;p.setFont('helvetica','normal');p.setFontSize(9.5)};
 const para=t=>{p.splitTextToSize(t,170).forEach(l=>{p.text(l,R,ry,{align:'right'});ry+=12.5});ry+=22};
 head(isQ?'Prepared For':'Bill To');p.setFont('helvetica','bold');p.text(p.splitTextToSize(d.client,170)[0],R,ry,{align:'right'});ry+=12.5;p.setFont('helvetica','normal');if(d.contact)para(d.contact);else ry+=22;
 if(!isQ&&S.set.pay){head('Payment Info');para(S.set.pay)}
 if(isQ){head('Validity');para('This quotation is valid until '+nice(d.due)+'.')}
 // bottom band
 let fy=Math.max(y+30,ry+10,H-190);if(fy+150>H-24){p.addPage();ground();fy=60}
 p.setFillColor(...K);p.roundedRect(M,fy,W-M*2,150,20,20,'F');p.setTextColor(255);
 p.setFont('times','bold');p.setFontSize(16);p.text('Terms & Conditions.',M+24,fy+36);
 p.setFont('helvetica','normal');p.setFontSize(9);p.text(p.splitTextToSize(d.notes||(isQ?'Prices are quoted in '+S.set.cur+'.':'Payment is due by '+nice(d.due)+'. Thank you for your business.'),230).slice(0,7),M+24,fy+56);
 const sx=W-M-24;p.setFont('times','bold');p.setFontSize(16);p.text(S.set.signer||from,sx,fy+36,{align:'right'});
 p.setDrawColor(255);p.setLineWidth(1.2);p.line(sx-190,fy+104,sx,fy+104);p.setFont('helvetica','normal');p.setFontSize(8.5);p.text('Authorized Sign',sx-95,fy+120,{align:'center'});
 return p}
function docText(d){const sub=sum(d.items,i=>i.q*i.p),tot=docTotal(d);const isQ=d.kind==='quote';
 return `*${isQ?'QUOTATION':'INVOICE'} ${d.no}*\n${d.from||S.set.company}\n\nTo: *${d.client}*\nDate: ${nice(d.date)}\n${isQ?'Valid until':'Due'}: ${nice(d.due)}\n\n`+d.items.map(i=>`• ${i.d} — ${i.q} × ${money(i.p)} = ${money(i.q*i.p)}`).join('\n')+
 `\n\nSubtotal: ${money(sub)}${d.tax?`\nTax ${d.tax}%: ${money(tot-sub)}`:''}\n*Total: ${money(tot)}*${!isQ&&d.paid?`\nPaid: ${money(d.paid)}\n*Balance due: ${money(tot-d.paid)}*`:''}\nStatus: ${d.status}${d.notes?`\n\n_${d.notes}_`:''}`}
function sendDoc(d){send((d.kind==='quote'?'Send quotation ':'Send invoice ')+d.no,docText(d),()=>docPdf(d),d.no+'.pdf')}
function repPdf(){const r=rep();const p=pdfBase(r.R[0]===r.R[1]?'DAILY REPORT':'REPORT',r.label);const W=p.internal.pageSize.getWidth();
 p.setFontSize(11);p.setTextColor(90);p.text(r.who,40,124);
 const k=[['Money in',r.tin,[19,138,69]],['Money out',r.tout,[209,52,58]],['Net',r.tin-r.tout,[20,24,18]]];
 k.forEach(([l,v,c],i)=>{const x=40+i*175;p.setDrawColor(225,229,219);p.roundedRect(x,136,165,58,8,8,'S');p.setFontSize(9);p.setTextColor(110);p.text(l,x+12,154);p.setFont('helvetica','bold');p.setFontSize(16);p.setTextColor(...c);p.text(money(v),x+12,180);p.setFont('helvetica','normal')});
 let y=222;p.setTextColor(20);p.setFont('helvetica','bold');p.setFontSize(13);p.text('Expenses by category',40,y);p.setFont('helvetica','normal');y+=14;
 const mx=Math.max(1,...r.cl.map(c=>c[1]));const[a]=ACC[S.set.accent]||ACC.lime;
 if(!r.cl.length){p.setFontSize(10);p.text('No expenses in this period.',40,y+10);y+=24}
 r.cl.forEach(([c,v])=>{p.setFontSize(9.5);p.setTextColor(20);p.text(c,40,y+10);p.setFillColor(238,241,234);p.roundedRect(170,y+2,270,10,5,5,'F');p.setFillColor(...hexRgb(a==='#dfe6dc'?'#5b6555':a));p.roundedRect(170,y+2,Math.max(6,270*v/mx),10,5,5,'F');p.text(money(v),W-40,y+10,{align:'right'});y+=18});
 p.autoTable({...ts(),startY:y+14,head:[['Account','Owner','Type','Balance now']],body:[...r.accs.map(x=>[x.name,ownName(x.owner),KIND[x.kind],money(bal(x))]),[{content:'Total',colSpan:3,styles:{fontStyle:'bold'}},{content:money(sum(r.accs,bal)),styles:{fontStyle:'bold'}}]],columnStyles:{3:{halign:'right'}}});
 p.autoTable({...ts(),startY:yAfter(p)+18,head:[['Date','Type','Category','Account','Note','Amount']],body:r.tx.map(t=>[nice(t.date,{day:'numeric',month:'short'}),t.type==='in'?'In':t.type==='out'?'Out':'Transfer',t.cat,accOf(t.acc)?.name+(t.to?' > '+accOf(t.to)?.name:''),t.note||'',(t.type==='out'?'-':'')+money(t.amount)]),columnStyles:{5:{halign:'right'}},didParseCell:c=>{if(c.section==='body'&&c.column.index===5){const ty=c.row.raw[1];c.cell.styles.textColor=ty==='In'?[19,138,69]:ty==='Out'?[209,52,58]:[20,24,18]}}});
 const bs=S.budgets.filter(b=>r.o==='All'||b.owner===r.o||b.owner==='All');
 if(bs.length)p.autoTable({...ts(),startY:yAfter(p)+18,head:[['Budget (this month)','Limit','Spent','Left']],body:bs.map(b=>{const s=spent(b);return[b.cat,money(b.limit),money(s),money(b.limit-s)]}),columnStyles:{1:{halign:'right'},2:{halign:'right'},3:{halign:'right'}}});
 if(S.goals.length)p.autoTable({...ts(),startY:yAfter(p)+18,head:[['Goal','Target','Saved','Progress']],body:S.goals.map(g=>[g.name,money(g.target),money(g.saved),Math.round(g.saved/g.target*100)+'%']),columnStyles:{1:{halign:'right'},2:{halign:'right'},3:{halign:'right'}}});
 footer(p);return p}
function repText(){const r=rep();
 return `*${S.set.company} — ${r.R[0]===r.R[1]?'Daily report':'Report'}*\n_${r.label} · ${r.who}_\n\n⬆️ In: *${money(r.tin)}*\n⬇️ Out: *${money(r.tout)}*\n= Net: *${money(r.tin-r.tout)}*\n\n*Expenses by category*\n`+(r.cl.map(([c,v])=>`• ${c}: ${money(v)}`).join('\n')||'• None')+
 `\n\n*Transactions (${r.tx.length})*\n`+(r.tx.map(t=>`• ${nice(t.date,{day:'numeric',month:'short'})} ${t.type==='in'?'+':t.type==='out'?'−':'↔'}${money(t.amount)} ${t.cat}${t.note?' – '+t.note:''} (${accOf(t.acc)?.name}${t.to?' → '+accOf(t.to)?.name:''})`).join('\n')||'• None')+'\n\n'+balText(r.accs)}
function balText(accs){return `*Balances now*\n`+accs.map(a=>`• ${a.name}: ${money(bal(a))}`).join('\n')+`\n*Total: ${money(sum(accs,bal))}*`}
function balPdf(accs){const p=pdfBase('BALANCES',nice(td()));p.autoTable({...ts(),startY:124,head:[['Account','Owner','Type','Balance']],body:[...accs.map(x=>[x.name,ownName(x.owner),KIND[x.kind],money(bal(x))]),[{content:'Total',colSpan:3,styles:{fontStyle:'bold'}},{content:money(sum(accs,bal)),styles:{fontStyle:'bold'}}]],columnStyles:{3:{halign:'right'}}});footer(p);return p}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.closest('#sheet form')&&!b.dataset.close&&b.type!=='button')return;const d=b.dataset;
 for(const h of CLICK)if(h(b,d)===true)return;
 if(d.go){ui.view=d.go;close();render();scrollTo(0,0);return}
 if(d.own){const[k,o]=d.own.split(':');ui[k]=o;render();return}
 if(d.rtype){ui.rType=d.rtype;render();return}
 if(d.dtab){ui.dTab=d.dtab;render();return}
 if(d.per){ui.per=d.per;if(d.per==='custom'&&ui.to<ui.from)ui.to=ui.from;render();return}
 const find=(l,id)=>S[l].find(x=>x.id===id);
 if(d.editTx)return txForm(find('tx',d.editTx));
 if(d.editAcc)return accForm(find('accounts',d.editAcc));
 if(d.editDoc)return docForm(find('docs',d.editDoc));
 if(d.editRecv)return recvForm(find('recv',d.editRecv));
 if(d.editBud)return budForm(find('budgets',d.editBud));
 if(d.editGoal)return goalForm(find('goals',d.editGoal));
 if(d.docPdf){const x=find('docs',d.docPdf);if(!window.jspdf)return toast('PDF tools are still loading');docPdf(x).then(p=>save(p.output('blob'),x.no+'.pdf')).catch(()=>toast('Could not build the PDF'));return}
 if(d.docWa)return sendDoc(find('docs',d.docWa));
 if(d.docConv){const q=find('docs',d.docConv);q.status='Accepted';const n={...JSON.parse(JSON.stringify(q)),id:uid(),kind:'invoice',no:nextNo('invoice'),date:td(),due:add(td(),7),status:'Unpaid',paid:0,notes:'Based on quotation '+q.no+'.'};S.docs.push(n);ui.dTab='invoice';render();return toast('Invoice '+n.no+' created','Send',()=>sendDoc(n))}
 if(d.docPay){const v=find('docs',d.docPay);return payForm('Payment for '+v.no,docTotal(v)-(+v.paid||0),'Client payment','Invoice '+v.no+' · '+v.client,a=>{v.paid=(+v.paid||0)+a;v.status=v.paid>=docTotal(v)-0.005?'Paid':'Part paid'})}
 if(d.recvAcc){find('recv',d.recvAcc).status='Accepted';return render()}
 if(d.recvDec){find('recv',d.recvDec).status='Declined';return render()}
 if(d.recvPay){const r=find('recv',d.recvPay);return payForm('Pay '+r.supplier,r.amount,'Stock & supplies',r.desc+' · '+r.supplier,()=>{r.status='Paid'},'out')}
 if(d.goalAdd){const g=find('goals',d.goalAdd);return open('Add to '+g.name,`<input class="amtin" name="amount" type="number" step="0.01" required placeholder="0.00" aria-label="Amount">`,fd=>{g.saved+=+fd.amount;toast('Goal updated')},{ok:'Add'})}
 const A={newIn:()=>txForm(null,'in'),newOut:()=>txForm(null,'out'),newQuote:()=>docForm(null,'quote'),newInv:()=>docForm(null,'invoice'),newRecv:()=>recvForm(),newAcc:()=>accForm(),newBudget:()=>budForm(),newGoal:()=>goalForm(),
  sendBal:()=>{const accs=S.accounts.filter(a=>ui.own==='All'||a.owner===ui.own);send('Send balances',`*${S.set.company} — balances*\n_${nice(td())}_\n\n`+balText(accs),()=>balPdf(accs),'balances-'+td()+'.pdf')},
  repPdf:()=>{if(!window.jspdf)return toast('PDF tools are still loading');save(repPdf().output('blob'),'report-'+range().join('_')+'.pdf')},
  repWa:()=>send('Send report',repText(),repPdf,'report-'+range().join('_')+'.pdf'),
  sendRecv:()=>send('Send received quotes',`*Quotations received*\n_${nice(td())}_\n\n`+(S.recv.map(r=>`• ${r.supplier}: ${money(r.amount)} — ${r.desc} [${r.status}, valid to ${nice(r.valid)}]`).join('\n')||'• None'),null)};
 const fn=A[d.act]||ACT[d.act];if(fn)fn(b)});
$('#fab').onclick=()=>txForm(null,'out');
$('#openSet').onclick=()=>setForm();
$('#sendToday').onclick=()=>{if(!MODE)return;ui.per='day';ui.from=td();ui.rOwn='All';send("Send today's report",repText(),repPdf,'daily-report-'+td()+'.pdf')};
document.addEventListener('input',e=>{if(e.target.id==='q'){ui.q=e.target.value;const p=e.target.selectionStart;render();const q=$('#q');q.focus();q.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{if(e.target.id==='rFrom'){ui.from=e.target.value||td();render()}if(e.target.id==='rTo'){ui.to=e.target.value||td();render()}});
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
