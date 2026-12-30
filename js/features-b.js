'use strict';
/* Money tips (Spotlight Feed + reader) and Deals portal (Spotlight Cards + Profile + Share). */

/* ---------- starter content (Backstage overrides it) ---------- */
const TIPS=[
 {id:'t1',title:'The 50/30/20 rule for a two-currency household',cat:'Budgeting',date:'2026-12-20',mins:3,summary:'Split what comes in into needs, wants and savings, and keep each currency in its own lane.',body:`Most budgets fail because they are too detailed to keep up. The 50/30/20 rule is simple enough to use every month.\n\n## How it works\nHalf of what comes in pays for needs: rent, school fees, groceries, transport and utilities. Thirty per cent is for wants, such as eating out or new clothes. Twenty per cent goes to savings or paying off debt before you spend anything else.\n\n## Two currencies, two budgets\nIf you earn in US dollars and spend some ZWG, budget each currency on its own. Converting back and forth hides where money leaks out.\n\n## Make it real in Money Book\nOpen Budgets & goals and set a monthly limit for each needs category. Insights then shows you how close you are, every day.`},
 {id:'t2',title:'Build a three-month emergency fund',cat:'Saving',date:'2026-12-16',mins:4,summary:'One car repair or hospital visit should not become a debt. Here is how to build a cushion step by step.',body:`An emergency fund is money you never touch unless something goes wrong. The target is three months of your essential costs.\n\n## Find your number\nAdd up one month of needs: rent, food, school fees, transport and utilities. Multiply by three. That is your goal.\n\n## Start small\nSave a fixed amount on the day money comes in, even if it is only 5%. Raise it each time your income rises.\n\n## Keep it apart\nUse a separate account or mobile wallet, so it doesn't mix with everyday money.\n\n## Track it\nCreate a goal called Emergency fund and tap Add savings every time you put money aside. The ring fills up as you go.`},
 {id:'t3',title:'Track every dollar for 30 days',cat:'Habits',date:'2026-12-10',mins:2,summary:'You can only change what you can see. One month of honest records changes how you spend.',body:`For the next 30 days, record every deposit and every expense, even a $1 airtime top-up.\n\n## Why it works\nSmall daily costs add up quietly. Seeing them listed by category is often a surprise.\n\n## Make it quick\nTap the + button the moment you pay. It takes about ten seconds. Pick the category and the account, and add a short note.\n\n## Review on Sunday\nOpen Insights once a week. Look at your top three categories and choose one to trim next week.`},
 {id:'t4',title:'Plan school fees before term starts',cat:'Family',date:'2026-12-04',mins:3,summary:'Turn one big bill into twelve small ones with a sinking fund.',body:`School fees, uniforms and books arrive at the same time every term. A sinking fund spreads that cost over the months before.\n\n## Work out the monthly amount\nAdd up next year's fees and extras, then divide by the months left until each payment is due.\n\n## Automate it\nMove that amount to a separate account each month, or set a goal and add to it on payday.\n\n## Budget the extras\nTransport, trips and sports kits are easy to forget. Add a School extras budget so they don't come out of food money.`},
 {id:'t5',title:'Keep business and personal money apart',cat:'Business',date:'2026-11-28',mins:4,summary:'Mixing the two makes it impossible to know if the business really makes money.',body:`When business takings pay for groceries and personal cards pay for stock, nobody knows what the business really earns.\n\n## Separate accounts\nKeep at least one account or wallet only for the business. Mark it as Business in Money Book.\n\n## Pay yourself a salary\nMove a fixed amount from the business to your personal account each month, and record it as a transfer.\n\n## Quote and invoice properly\nUse Papers to send quotations and invoices with your logo. Record payments as they arrive, so you can see who still owes you.`},
 {id:'t6',title:'Cut your airtime and data bill',cat:'Everyday',date:'2026-11-20',mins:2,summary:'Airtime and data are often the most frequent expense in the month. Small changes add up.',body:`Airtime and data feel cheap because each top-up is small. Over a month, they can rival the electricity bill.\n\n## See the real total\nRecord every top-up under Airtime & data for a month, then check the total in Insights.\n\n## Buy bundles, not airtime\nMonthly bundles usually cost far less per gigabyte than daily ones. Use Wi-Fi at home and work for updates and video.\n\n## Set a limit\nGive Airtime & data its own monthly budget. You'll get an early warning when you're getting close.`}
];
const DEALS=[
 {id:'d1',title:'15% off weekly meal packs',supplier:'Yumi Chikafu Food Preps',logo:'yumi',cat:'Food',figure:'15% off',until:'2027-02-28',points:0,code:'MBYUMI15',wa:'263774280811',summary:'Ready-to-cook meal packs for busy weeks, delivered to your door.',offer:'Save 15% on any weekly meal pack order.',howto:'Message the supplier on WhatsApp, quote your code and your Money Book name.',terms:'One use per member. Delivery areas apply.',sample:true},
 {id:'d2',title:'Free delivery on your first order',supplier:'Chikafu',logo:'chikafu',cat:'Food',figure:'Free delivery',until:'2027-01-31',points:100,code:'MBCHIKAFU',wa:'263774280811',summary:'African food and recipes, delivered.',offer:'Free delivery on your first order of any size.',howto:'Quote the code when you order.',terms:'First order only.',sample:true},
 {id:'d3',title:'$50 off a Victoria Falls getaway',supplier:'365 Travel',logo:'365',cat:'Travel',figure:'$50 off',until:'2027-03-31',points:250,code:'MB365FALLS',wa:'263774280811',summary:'Activities, stays and transfers in Victoria Falls.',offer:'$50 off any package of $300 or more.',howto:'Book on WhatsApp and quote your code.',terms:'Packages of $300 or more. Subject to availability.',sample:true},
 {id:'d4',title:'Third night free',supplier:'Rural BnB',logo:'ruralbnb',cat:'Travel',figure:'3rd night free',until:'2027-04-30',points:500,code:'MBRURAL3',wa:'263774280811',summary:'Stay in the countryside with local hosts.',offer:'Book two nights and the third is free.',howto:'Quote your code when you book.',terms:'Same stay, same guests. Weekdays only.',sample:true},
 {id:'d5',title:'Free 30-minute business check-up',supplier:'Garnish Hospitality Consultants',logo:'garnish',cat:'Business',figure:'Free 30 min',until:'2027-02-15',points:0,code:'MBGARNISH',wa:'263774280811',summary:'Advice for restaurants, lodges and food businesses.',offer:'A free 30-minute call to review your costs and pricing.',howto:'Message on WhatsApp to book a time.',terms:'One call per business.',sample:true},
 {id:'d6',title:'10% off short courses',supplier:"Carl Joshua Ncube's Academy",logo:'academy',cat:'Learning',figure:'10% off',until:'2027-03-15',points:150,code:'MBACADEMY10',wa:'263774280811',summary:'Hospitality and cooking courses.',offer:'10% off any short course fee.',howto:'Quote your code when you enrol.',terms:'Not combined with other offers.',sample:true}
];
const CATC={Budgeting:['#1f6f43','#c6f432'],Saving:['#14425f','#4dd0e1'],Habits:['#4a2a6b','#b18cff'],Family:['#6b2a3a','#ff8fab'],Business:['#2b2f36','#f5c542'],Everyday:['#5b3b16','#ffb259'],Food:['#3b2a12','#ffb259'],Travel:['#0f3b4a','#4dd0e1'],Learning:['#203a7a','#8fb3ff']};
const cc=c=>CATC[c]||['#1d2a1b','#c6f432'];

/* ---------- base + Backstage overrides ---------- */
let CMSO={};
async function loadCMS(){try{const rows=await db('cms?select=key,type,data,deleted');CMSO={};rows.forEach(r=>CMSO[r.key]=r);render()}catch(e){}}
function merged(type,base){const out=base.map(b=>{const o=CMSO[type+'--'+b.id];return o?(o.deleted?null:{...b,...o.data,id:b.id,_edited:true}):b}).filter(Boolean);
  Object.values(CMSO).filter(o=>o.type===type&&!o.deleted&&!base.some(b=>type+'--'+b.id===o.key)).forEach(o=>out.push({...o.data,id:o.key.split('--')[1],_new:true}));return out}
const tipsLive=()=>merged('tip',TIPS).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
const dealsLive=()=>merged('deal',DEALS);

/* ---------- art panels (no photo needed) ---------- */
function artCSS(cat,img){const [a,b]=cc(cat);return img?`background:#111 url('${String(img).replace(/'/g,'%27')}') center/cover`:`background:radial-gradient(120% 80% at 85% 10%,${b}55,transparent 60%),radial-gradient(90% 70% at 10% 100%,${b}33,transparent 60%),linear-gradient(160deg,${a},#0b0d0a)`}
function artIcon(cat){return ({Budgeting:'pie',Saving:'plan',Habits:'list',Family:'home',Business:'chart',Everyday:'tip'})[cat]||'tip'}

/* ---------- Tips view: Spotlight Feed + list ---------- */
ui.slide=0;
function vTips(){const T=tipsLive();
  return `<h1 class="vt">Money tips</h1>
  <div class="feed" id="feed" aria-roledescription="carousel">${T.slice(0,5).map((t,i)=>`<article class="slide" style="${artCSS(t.cat,t.img)}" aria-label="${i+1} of ${Math.min(5,T.length)}"><span class="art">${ic(artIcon(t.cat))}</span><div class="sc"><span class="chipc">${esc(t.cat)}</span><h2>${esc(t.title)}</h2><p>${esc(t.summary)}</p><button class="btn p" data-tip="${esc(t.id)}">Read more ${ic('arrowr')}</button></div></article>`).join('')}</div>
  <div class="dots" id="dots">${T.slice(0,5).map((t,i)=>`<button data-dot="${i}" aria-label="Go to slide ${i+1}" aria-current="${i===0}"></button>`).join('')}</div>
  <section class="sec"><div class="sh"><h2>All tips</h2><span class="muted">${T.length}</span></div><div class="tlist">${T.map(t=>`<button class="trow" data-tip="${esc(t.id)}"><span class="tart" style="${artCSS(t.cat,t.img)}">${t.img?'':ic(artIcon(t.cat))}</span><span><small>${esc(t.cat)} · ${t.mins||2} min read</small><b>${esc(t.title)}</b><em>${esc(t.summary)}</em></span></button>`).join('')||'<p class="empty">No tips yet.</p>'}</div></section>`}
VIEWS.tips=vTips;
let feedT=0;
AFTER.push(()=>{clearInterval(feedT);const f=$('#feed');if(!f)return;const n=f.children.length;if(!n)return;
  const go=i=>{ui.slide=(i+n)%n;f.children[ui.slide].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'nearest',inline:'start'})};
  f.onscroll=()=>{const i=Math.round(f.scrollLeft/f.clientWidth);document.querySelectorAll('#dots button').forEach((d,k)=>d.setAttribute('aria-current',k===i));ui.slide=i};
  let paused=false;f.onpointerdown=f.onmouseenter=()=>paused=true;f.onmouseleave=()=>paused=false;
  feedT=setInterval(()=>{if(!paused&&ui.view==='tips'&&!document.hidden)go(ui.slide+1)},6500);
  $('#dots').onclick=e=>{const d=e.target.closest('[data-dot]');if(d){paused=true;go(+d.dataset.dot)}};
});

/* ---------- Reader ---------- */
function bodyHTML(t){return String(t||'').split(/\n\s*\n/).map(p=>p.startsWith('## ')?`<h3>${esc(p.slice(3))}</h3>`:`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('')}
function openTip(id){const T=tipsLive(),i=T.findIndex(t=>t.id===id);if(i<0)return;const t=T[i],nx=T[(i+1)%T.length];
  const r=$('#reader');r.innerHTML=`<div class="rban" style="${artCSS(t.cat,t.img)}">${t.img?'':`<span class="art">${ic(artIcon(t.cat))}</span>`}</div>
   <article class="rbody"><small class="chipc">${esc(t.cat)}</small><p class="rmeta">${t.date?nice(t.date):''} · ${t.mins||2} min read · From the Money Book team</p><h1>${esc(t.title)}</h1><p class="lead">${esc(t.summary)}</p>${bodyHTML(t.body)}
   ${nx&&nx.id!==t.id?`<button class="nextc" data-tip="${esc(nx.id)}"><span class="tart" style="${artCSS(nx.cat,nx.img)}">${nx.img?'':ic(artIcon(nx.cat))}</span><span><small>Next article</small><b>${esc(nx.title)}</b></span></button>`:''}</article>
   <div class="rbar"><button class="btn g" data-rclose>${ic('arrowl')}Back</button><button class="btn g" data-tshare="${esc(t.id)}">${ic('share')}Save image</button>${nx&&nx.id!==t.id?`<button class="btn p" data-tip="${esc(nx.id)}">Next ${ic('arrowr')}</button>`:''}</div>`;
  r.hidden=false;r.scrollTop=0;document.body.classList.add('lock');history.replaceState(null,'','#tip-'+t.id);earn('tip');
  r.querySelector('[data-rclose]').focus()}
function closeReader(){const r=$('#reader');if(r.hidden)return;r.hidden=true;document.body.classList.remove('lock');history.replaceState(null,'',location.pathname)}

/* ---------- Deals: Spotlight Cards ---------- */
const daysLeft=d=>Math.ceil((pd(d)-pd(td()))/864e5);
function dealStatus(d){if(!d.until)return'Open';const n=daysLeft(d.until);return n<0?'Ended':n<=7?'Closing soon':'Until '+nice(d.until,{day:'numeric',month:'short'})}
function dealCard(d,i){const l=logoOf(d.logo);
  return `<button class="spc" data-deal="${esc(d.id)}" aria-label="${esc(d.title)} from ${esc(d.supplier)}"><span class="spb" style="${d.img?artCSS(d.cat,d.img):`background:${l?l.bg:cc(d.cat)[0]}`}">${l&&!d.img?`<img src="logos/${l.id}.png" alt="">`:''}<b class="fig2">${esc(d.figure||'')}</b><span class="chipc st2">${esc(dealStatus(d))}</span>${d.sample?'<span class="chipc smp">Sample</span>':''}</span>
   <span class="spt"><b>${esc(d.title)}</b><small>${esc(d.supplier)}</small><em>${esc(d.summary)}</em><span class="tags"><i>${esc(d.cat)}</i><i>${d.points?d.points+' pts to unlock':'Open to all'}</i></span></span></button>`}
function rail(title,desc,items,all){return `<section class="sec rail"><div class="sh"><div><h2>${esc(title)}</h2><p class="muted">${esc(desc)}</p></div>${all?`<button class="link" data-go="${all}">See all ${items.length}</button>`:''}</div><div class="rl"><button class="ib rarr l" data-rail="-1" aria-label="Scroll left">${ic('arrowl')}</button><div class="rs">${items.join('')}</div><button class="ib rarr r" data-rail="1" aria-label="Scroll right">${ic('arrowr')}</button></div></section>`}
function vDeals(){const D=dealsLive(),cats=[...new Set(D.map(d=>d.cat))];
  return `<div id="dealsTop"><h1 class="vt">Deals</h1><div class="dhero"><div><small>Your points</small><b class="num" data-points>${POINTS.toLocaleString('en-US')}</b><p>Use the app to earn points. Some deals unlock when you reach their points level.</p></div><button class="btn p" data-go="card">${ic('card')}My card</button></div></div>
  ${D.some(d=>d.sample)?'<p class="notice"><span>Deals marked Sample are examples. The admin replaces them with real offers in Backstage.</span></p>':''}
  ${cats.map(c=>rail(c,c==='Food'?'Groceries, meals and treats':c==='Travel'?'Stays and trips':c==='Business'?'Help for your business':'Offers from partners',D.filter(d=>d.cat===c).map(dealCard))).join('')||'<p class="empty">No deals yet. Check back soon.</p>'}`}
VIEWS.deals=vDeals;
CLICK.push((b,d)=>{if(d.rail){const s=b.parentElement.querySelector('.rs');s.scrollBy({left:+d.rail*s.clientWidth*.85,behavior:'smooth'});return true}});

/* ---------- Spotlight Profile ---------- */
let SP={list:[],i:0,tab:0};
function dealProfile(d){const l=logoOf(d.logo),ok=POINTS>=(+d.points||0),wa=String(d.wa||'').replace(/\D/g,'');
  return {title:d.title,meta:`${d.cat} · ${d.supplier} · ${dealStatus(d)}`,body:d.summary,hero:d.img?artCSS(d.cat,d.img):`background:${l?l.bg:cc(d.cat)[0]}`,logo:l&&!d.img?l.id:null,figure:d.figure,
   actions:[ok?`<button class="pill p" data-reveal="${esc(d.id)}">${ic('tag')}${MODE==='real'||MODE==='demo'?'Show my code':'Sign in for code'}</button>`:`<span class="pill lock">${ic('star')}${(+d.points-POINTS).toLocaleString('en-US')} more points to unlock</span>`,
     wa?`<a class="pill wa" href="https://wa.me/${wa}?text=${encodeURIComponent(`Hello ${d.supplier}, I'd like the Money Book deal: ${d.title}.`)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>`:'',`<button class="pill" data-dshare="${esc(d.id)}">${ic('share')}Share</button>`],
   tabs:[['Offer','tag',`<p class="big2">${esc(d.figure||'')}</p><p>${esc(d.offer||d.summary)}</p><div class="kv"><span>Valid until</span><b>${d.until?nice(d.until):'Open'}</b><span>Points needed</span><b>${d.points?(+d.points).toLocaleString('en-US'):'None'}</b></div>${d.sample?'<p class="notice"><span>This is a sample deal.</span></p>':''}`],
     ['Redeem','check',`<p>${esc(d.howto||'Quote your code to the supplier.')}</p><div class="code ${ok?'':'locked'}" id="code-${esc(d.id)}">${ok?'Tap "Show my code" above':'Locked'}</div>`],
     ['Supplier','home',`<div class="kv"><span>Name</span><b>${esc(d.supplier)}</b><span>WhatsApp</span><b>${wa?`<a href="https://wa.me/${wa}" target="_blank" rel="noopener">+${esc(wa)}</a>`:'—'}</b><span>Category</span><b>${esc(d.cat)}</b></div>`],
     ['Terms','doc',`<p>${esc(d.terms||'Standard terms apply.')}</p>`]]}}
function openDeal(id){SP.list=dealsLive();SP.i=Math.max(0,SP.list.findIndex(d=>d.id===id));SP.tab=0;paintSP(0);const o=$('#sp');o.hidden=false;document.body.classList.add('lock');o.querySelector('[data-spclose]').focus()}
function paintSP(dir){const d=SP.list[SP.i];if(!d)return;const P=dealProfile(d),o=$('#sp');history.replaceState(null,'','#deal-'+d.id);
  o.innerHTML=`<div class="sph" style="${P.hero}">${P.logo?`<img src="logos/${P.logo}.png" alt="">`:''}<span class="spfade"></span>
   <div class="spbar"><button class="ib dk" data-spclose aria-label="Back">${ic('arrowl')}</button><span class="spnav"><button class="ib dk" data-spgo="-1" aria-label="Previous">${ic('arrowl')}</button><b>${SP.i+1} / ${SP.list.length}</b><button class="ib dk" data-spgo="1" aria-label="Next">${ic('arrowr')}</button></span><button class="ib dk" data-dshare="${esc(d.id)}" aria-label="Share">${ic('share')}</button></div></div>
   <div class="spm ${dir>0?'inr':dir<0?'inl':''}"><h1>${esc(P.title)}</h1><p class="spmeta">${esc(P.meta)}</p><p>${esc(P.body)}</p><p class="muted sm">Swipe left or right for the next deal</p>
   <div class="pills">${P.actions.join('')}</div>
   <div class="sptabs" role="tablist">${P.tabs.map(([l,i],k)=>`<button role="tab" data-sptab="${k}" aria-selected="${k===SP.tab}">${ic(i)}${l}</button>`).join('')}</div>
   <div class="sptab" id="spTab">${P.tabs[SP.tab][2]}</div></div>`;
  let x0=null;o.ontouchstart=e=>{if(e.target.closest('.sptab'))return;x0=e.touches[0].clientX};o.ontouchend=e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>60)spGo(dx<0?1:-1)};o.scrollTop=0}
function spGo(n){SP.i=(SP.i+n+SP.list.length)%SP.list.length;SP.tab=0;paintSP(n)}
function closeSP(){const o=$('#sp');if(o.hidden)return;o.hidden=true;document.body.classList.remove('lock');history.replaceState(null,'',location.pathname);const c=document.querySelector(`[data-deal="${SP.list[SP.i]?.id}"]`);if(c)c.focus()}
document.addEventListener('keydown',e=>{if(!$('#sp').hidden){if(e.key==='ArrowRight')spGo(1);if(e.key==='ArrowLeft')spGo(-1);if(e.key==='Escape')closeSP()}if(!$('#reader').hidden&&e.key==='Escape')closeReader()});
function openDeep(h){if(h.startsWith('deal-'))openDeal(h.slice(5));else if(h.startsWith('tip-'))openTip(h.slice(4))}
addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(!h){closeSP();closeReader()}else if(MODE)openDeep(h)});

/* ---------- Spotlight Share (JPEG) ---------- */
function loadImg(src){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src})}
function wrap(x,t,X,Y,maxW,lh,maxL){const w=String(t).split(' ');let line='',n=0;for(const word of w){const tst=line?line+' '+word:word;if(x.measureText(tst).width>maxW&&line){x.fillText(line,X,Y);Y+=lh;line=word;if(++n>=maxL-1){break}}else line=tst}if(line&&n<maxL)x.fillText(line,X,Y);return Y+lh}
function brandMark(x,W,y){x.textAlign='center';x.fillStyle='#c6f432';x.beginPath();x.roundRect(W/2-34,y-34,68,68,18);x.fill();x.fillStyle='#11160e';x.font='800 30px Manrope';x.fillText('MB',W/2,y+11);
  x.fillStyle='#fff';x.font='800 34px Manrope';x.fillText('Ncube Money Book',W/2,y+82);x.fillStyle='rgba(255,255,255,.65)';x.font='500 24px Manrope';x.fillText('Record · Plan · Save',W/2,y+118);x.textAlign='left'}
async function artFill(x,cat,img,w,h){if(img){try{const im=await loadImg(img),r=Math.max(w/im.width,h/im.height);x.drawImage(im,(w-im.width*r)/2,(h-im.height*r)/2,im.width*r,im.height*r);return}catch(e){}}
  const [a,b]=cc(cat);let g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,a);g.addColorStop(1,'#0b0d0a');x.fillStyle=g;x.fillRect(0,0,w,h);
  g=x.createRadialGradient(w*.85,h*.1,0,w*.85,h*.1,w*.8);g.addColorStop(0,b+'88');g.addColorStop(1,b+'00');x.fillStyle=g;x.fillRect(0,0,w,h)}
async function shareTip(id){const t=tipsLive().find(z=>z.id===id);if(!t)return;await document.fonts.ready;const W=1080,H=1350,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  await artFill(x,t.cat,t.img,W,H);const g=x.createLinearGradient(0,H*.25,0,H);g.addColorStop(0,'rgba(0,0,0,.1)');g.addColorStop(1,'rgba(0,0,0,.88)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle=cc(t.cat)[1];x.beginPath();x.roundRect(80,520,x.measureText(t.cat).width+200,56,28);x.fill();x.fillStyle='#11160e';x.font='800 28px Manrope';x.fillText(t.cat.toUpperCase(),110,558);
  x.fillStyle='#fff';x.font='800 72px Manrope';let y=wrap(x,t.title,80,680,W-160,82,4);x.fillStyle='rgba(255,255,255,.82)';x.font='500 34px Manrope';wrap(x,t.summary,80,y+20,W-160,46,3);
  brandMark(x,W,H-210);sharePreview(c,'money-book-tip-'+t.id+'.jpg',location.origin+'/#tip-'+t.id,t.title)}
async function shareDeal(id){const d=dealsLive().find(z=>z.id===id);if(!d)return;await document.fonts.ready;const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');const l=logoOf(d.logo);
  x.fillStyle='#0b0d0a';x.fillRect(0,0,W,H);x.save();x.beginPath();x.rect(0,0,W,H*.5);x.clip();
  if(d.img)await artFill(x,d.cat,d.img,W,H*.5);else{x.fillStyle=l?l.bg:cc(d.cat)[0];x.fillRect(0,0,W,H*.5);if(l){try{const im=await loadImg('logos/'+l.id+'.png'),r=Math.min(620/im.width,480/im.height);x.drawImage(im,(W-im.width*r)/2,(H*.5-im.height*r)/2-40,im.width*r,im.height*r)}catch(e){}}}
  const g=x.createLinearGradient(0,H*.2,0,H*.5);g.addColorStop(0,'rgba(11,13,10,0)');g.addColorStop(1,'rgba(11,13,10,1)');x.fillStyle=g;x.fillRect(0,0,W,H*.5);x.restore();
  x.fillStyle='#c6f432';x.font='800 120px Manrope';x.fillText(d.figure||'',80,H*.5+110);x.fillStyle='#fff';x.font='800 64px Manrope';let y=wrap(x,d.title,80,H*.5+220,W-160,76,3);
  x.fillStyle='rgba(255,255,255,.7)';x.font='600 34px Manrope';x.fillText(d.supplier,80,y+10);
  const rows=[['Valid until',d.until?nice(d.until):'Open'],['Points needed',d.points?String(d.points):'None'],['How',d.howto||'Quote your code']];
  x.font='500 30px Manrope';rows.forEach(([a,b],i)=>{const yy=y+90+i*64;x.fillStyle='rgba(255,255,255,.55)';x.fillText(a,80,yy);x.fillStyle='#fff';x.fillText(String(b).slice(0,42),400,yy)});
  brandMark(x,W,H-230);sharePreview(c,'money-book-deal-'+d.id+'.jpg',location.origin+'/#deal-'+d.id,d.title)}
function sharePreview(c,name,link,title){c.toBlob(async blob=>{const url=URL.createObjectURL(blob);
  open('Share image',`<img class="shimg" src="${url}" alt="Share image preview"><div class="cta"><button type="button" class="btn p" id="shSave">${ic('pdf')}Save JPEG</button><a class="btn wa" href="https://wa.me/?text=${encodeURIComponent(title+' '+link)}" target="_blank" rel="noopener">${ic('wa')}WhatsApp link</a></div>${navigator.canShare?`<button type="button" class="btn d" style="width:100%;margin-top:10px" id="shShare">${ic('share')}Share picture</button>`:''}<p class="hint">On a phone you can also press and hold the picture to save it.</p>`,null);
  $('#shSave').onclick=()=>save(blob,name);const sh=$('#shShare');if(sh)sh.onclick=async()=>{try{const f=new File([blob],name,{type:'image/jpeg'});await navigator.share({files:[f],text:title+' '+link})}catch(e){}}},'image/jpeg',.92)}

/* ---------- clicks ---------- */
CLICK.push((b,d)=>{
  if(d.tip){closeSP();openTip(d.tip);return true}
  if(b.hasAttribute('data-rclose')){closeReader();return true}
  if(d.tshare){shareTip(d.tshare);return true}
  if(d.deal){openDeal(d.deal);return true}
  if(b.hasAttribute('data-spclose')){closeSP();return true}
  if(d.spgo){spGo(+d.spgo);return true}
  if(d.sptab){SP.tab=+d.sptab;const P=dealProfile(SP.list[SP.i]);$('#spTab').innerHTML=P.tabs[SP.tab][2];$('#spTab').className='sptab inr';document.querySelectorAll('[data-sptab]').forEach(x=>x.setAttribute('aria-selected',x===b));return true}
  if(d.dshare){shareDeal(d.dshare);return true}
  if(d.reveal){const dl=dealsLive().find(z=>z.id===d.reveal);SP.tab=1;paintSP(0);const el=$('#code-'+d.reveal);if(el&&dl){el.textContent=dl.code||'Ask the supplier';el.classList.add('on')}return true}
});

/* ---------- Home additions ---------- */
VIEWS.home=()=>vHome()+`<section class="sec ptile"><button class="pt" data-go="card"><span class="ptc">${ic('card')}</span><span><small>Loyalty points</small><b class="num" data-points>${POINTS.toLocaleString('en-US')}</b></span><em>${esc(tierOf(POINTS).name)} member ${ic('arrowr')}</em></button><button class="pt" data-go="insights"><span class="ptc">${ic('pie')}</span><span><small>This month</small><b class="num">${money(sum(S.tx.filter(t=>t.type==='out'&&t.date>=monthStart()),t=>t.amount))}</b></span><em>Spent so far ${ic('arrowr')}</em></button></section>`+
  rail('Money tips','Short reads to help you budget and save',tipsLive().slice(0,6).map(t=>`<button class="spc tipc" data-tip="${esc(t.id)}"><span class="spb" style="${artCSS(t.cat,t.img)}">${t.img?'':`<span class="art sm">${ic(artIcon(t.cat))}</span>`}<span class="chipc st2">${esc(t.cat)}</span></span><span class="spt"><b>${esc(t.title)}</b><small>${t.mins||2} min read</small><em>${esc(t.summary)}</em></span></button>`),'tips')+
  rail('Deals for you','Offers from partners for Money Book members',dealsLive().slice(0,6).map(dealCard),'deals');
