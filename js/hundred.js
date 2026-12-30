'use strict';
/* 0-100: a personal list of up to 100 desires in three groups.
   YOU things have dates, times and reminders. MONEY things carry prices and costs. GOD things are prayer notes.
   Saved per person (not per shared book) in public.personal_items, col 'hundred'. */

let H100=[];                         // [{id,cat,title,done,doneAt,created,...}]
const HCAT={you:{l:'You',c:'#c6f432',on:'#11160e',i:'home',sub:'Personal dates, plans and experiences'},money:{l:'Money',c:'#f5c542',on:'#1a1204',i:'tag',sub:'Things to buy or pay for, with real costs'},god:{l:'God',c:'#9c8cff',on:'#11102a',i:'star',sub:'Prayer notes'}};
const REM=[['','No reminder'],['0','At the time'],['15','15 minutes before'],['60','1 hour before'],['1440','1 day before'],['10080','1 week before']];
ui.hcat='all';ui.hf='open';
RULES.wish=[2,'Adding to your 0-100 list (10 a day)'];RULES.wishdone=[10,'Ticking off a 0-100 item (5 a day)'];

/* ---------- storage ---------- */
async function loadHundred(){if(MODE!=='real')return;try{const rows=await db('personal_items?col=eq.hundred&select=id,data');H100=rows.map(r=>({...r.data,id:r.id}))}catch(e){}if(ui.view==='hundred')render()}
async function saveH(it){if(MODE!=='real')return;try{await db('personal_items?on_conflict=user_id,col,id',{method:'POST',body:{col:'hundred',id:it.id,data:it},prefer:'resolution=merge-duplicates,return=minimal'})}catch(e){toast('Not saved yet: '+friendly(e))}}
async function delH(id){if(MODE!=='real')return;try{await db('personal_items?col=eq.hundred&id=eq.'+encodeURIComponent(id),{method:'DELETE'})}catch(e){toast(friendly(e))}}

/* ---------- maths ---------- */
const hCost=m=>(+m.price||0)*(+m.qty||1)+(+m.fees||0);
const hNum=it=>[...H100].sort((a,b)=>(a.created||'').localeCompare(b.created||'')).findIndex(x=>x.id===it.id)+1;
const hWhen=it=>it.date?new Date(it.date+'T'+(it.time||'09:00')):null;
function hMonths(by){if(!by)return 0;const d=pd(by),n=new Date();return Math.max(1,(d.getFullYear()-n.getFullYear())*12+d.getMonth()-n.getMonth())}
const ageDays=s=>s?Math.floor((pd(td())-pd(s))/864e5):999;
function relDay(it){const w=hWhen(it);if(!w)return '';const n=Math.round((pd(it.date)-pd(td()))/864e5);
  return (n===0?'Today':n===1?'Tomorrow':n===-1?'Yesterday':n<0?Math.abs(n)+' days ago':n<7?pd(it.date).toLocaleDateString('en-GB',{weekday:'long'}):nice(it.date,{day:'numeric',month:'short',year:'numeric'}))+(it.time?' · '+it.time:'')}

/* ---------- view ---------- */
function ringSet(){const r=[['you',44],['money',33],['god',22]];let s='';r.forEach(([k,rad])=>{const L=H100.filter(x=>x.cat===k),p=L.length?L.filter(x=>x.done).length/L.length:0,c=2*Math.PI*rad;
  s+=`<circle cx="56" cy="56" r="${rad}" fill="none" stroke="${HCAT[k].c}" stroke-opacity=".18" stroke-width="9"/><circle cx="56" cy="56" r="${rad}" fill="none" stroke="${HCAT[k].c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c*p} ${c}" transform="rotate(-90 56 56)"/>`});
  return `<svg class="hrings" viewBox="0 0 112 112" aria-label="Done in each group">${s}</svg>`}
function hRow(it){const C=HCAT[it.cat];let meta='',right='';
  if(it.cat==='you'){const w=hWhen(it),late=w&&!it.done&&w<new Date();meta=`${it.date?`<span class="${late?'late':''}">${ic('plan')}${esc(relDay(it))}</span>`:'<span>No date yet</span>'}${it.remind!==''&&it.remind!=null&&it.date?`<span>${ic('bell')}${esc((REM.find(r=>r[0]===String(it.remind))||[])[1]||'')}</span>`:''}${it.place?`<span>${esc(it.place)}</span>`:''}`}
  if(it.cat==='money'){const t=hCost(it),sv=+it.saved||0,p=t?Math.min(1,sv/t):0;meta=`<span>${money(t)}${(+it.qty||1)>1?` · ${+it.qty} × ${money(it.price)}`:''}${+it.fees?` + ${money(it.fees)} costs`:''}</span>${ageDays(it.checked)>90&&!it.done?`<span class="late">${ic('bell')}Check the price again</span>`:''}`;right=`<span class="hbar"><i style="width:${p*100}%"></i></span><small class="num">${Math.round(p*100)}% saved</small>`}
  if(it.cat==='god'){meta=`${it.scripture?`<span>${esc(it.scripture)}</span>`:''}<span>${it.done?'Answered'+(it.doneAt?' '+nice(it.doneAt.slice(0,10),{day:'numeric',month:'short'}):''):'Praying since '+(it.started?nice(it.started,{day:'numeric',month:'short',year:'numeric'}):'—')}</span>`}
  return `<div class="hrow ${it.done?'done':''}" style="--hc:${C.c}"><button class="hchk" data-hdone="${it.id}" aria-pressed="${!!it.done}" aria-label="${it.done?'Mark not done':'Tick off'}: ${esc(it.title)}">${ic('check')}</button>
   <button class="hbody" data-hedit="${it.id}"><span class="hnum">${hNum(it)}</span><span class="htx"><b>${esc(it.title)}</b><span class="hmeta">${meta}</span>${it.cat==='god'&&it.prayer?`<em>${esc(it.prayer)}</em>`:''}</span>${right?`<span class="hright">${right}</span>`:''}</button></div>`}
function vHundred(){const L=H100,done=L.filter(x=>x.done).length,cats=['you','money','god'];
  const shown=L.filter(x=>(ui.hcat==='all'||x.cat===ui.hcat)&&(ui.hf==='all'||(ui.hf==='done'?x.done:!x.done))).sort((a,b)=>{
    if(a.cat==='you'&&b.cat==='you'){const A=hWhen(a),B=hWhen(b);if(A&&B)return A-B;if(A)return -1;if(B)return 1}return (a.created||'').localeCompare(b.created||'')});
  const M=L.filter(x=>x.cat==='money'),mOpen=M.filter(x=>!x.done),tot=sum(mOpen,hCost),sav=sum(mOpen,x=>+x.saved||0),need=Math.max(0,tot-sav),perM=sum(mOpen,x=>Math.max(0,hCost(x)-(+x.saved||0))/hMonths(x.by||add(td(),365)));
  const up=L.filter(x=>x.cat==='you'&&!x.done&&hWhen(x)&&hWhen(x)>=new Date(Date.now()-864e5)).sort((a,b)=>hWhen(a)-hWhen(b)).slice(0,3);
  return `<h1 class="vt">0–100</h1>
  <section class="hhero"><div><small>Your hundred desires</small><b class="num">${L.length}<span>/100</span></b><p>${done} done · ${L.length-done} still to go${L.length<100?` · ${100-L.length} spaces left`:''}</p>
   <div class="hleg">${cats.map(k=>{const n=L.filter(x=>x.cat===k),d=n.filter(x=>x.done).length;return `<span><i style="background:${HCAT[k].c}"></i>${HCAT[k].l} ${d}/${n.length}</span>`}).join('')}</div></div>${ringSet()}</section>
  <div class="htiles">${cats.map(k=>`<button class="htile" data-hadd="${k}" style="--hc:${HCAT[k].c};--ho:${HCAT[k].on}" ${L.length>=100?'disabled':''}><span class="hic">${ic(HCAT[k].i)}</span><b>${HCAT[k].l} things</b><small>${HCAT[k].sub}</small><em>${ic('plus')}Add</em></button>`).join('')}</div>
  ${up.length&&(ui.hcat==='all'||ui.hcat==='you')?`<section class="sec"><div class="sh"><h2>Coming up</h2><button class="link" data-hnotify>${ic('bell')}Reminders</button></div><div class="hup">${up.map(it=>`<button data-hedit="${it.id}"><b>${esc(pd(it.date).getDate())}</b><small>${pd(it.date).toLocaleDateString('en-GB',{month:'short'})}</small><span><strong>${esc(it.title)}</strong><em>${esc(relDay(it))}</em></span></button>`).join('')}</div></section>`:''}
  ${M.length&&(ui.hcat==='all'||ui.hcat==='money')?`<section class="sec"><div class="sh"><h2>Money things</h2><span class="muted">${mOpen.length} open</span></div><div class="kpis k4"><div class="kpi"><small>Total cost</small><b class="num">${money(tot)}</b></div><div class="kpi"><small>Saved</small><b class="num" style="color:var(--in)">${money(sav)}</b></div><div class="kpi"><small>Still needed</small><b class="num">${money(need)}</b></div><div class="kpi"><small>Save each month</small><b class="num">${money(perM)}</b><em>to meet your dates</em></div></div></section>`:''}
  <section class="sec"><div class="seg">${[['all','All'],...cats.map(k=>[k,HCAT[k].l])].map(([k,l])=>`<button data-hcat="${k}" aria-pressed="${ui.hcat===k}">${l}</button>`).join('')}</div>
   <div class="chips">${[['open','Still to do'],['done','Done'],['all','Everything']].map(([k,l])=>`<button class="chip" data-hf="${k}" aria-pressed="${ui.hf===k}">${l}</button>`).join('')}</div>
   <div class="hlist">${shown.map(hRow).join('')||`<p class="empty">${L.length?'Nothing here. Try another filter.':'Start your list: tap You, Money or God above to add your first desire.'}</p>`}</div></section>`}
VIEWS.hundred=vHundred;
MENU.splice(MENU.findIndex(m=>m[0]==='insights'),0,['hundred','0–100','star']);

/* ---------- forms ---------- */
function hForm(it,cat){const n=!it;it=it||{cat,title:'',done:false,created:new Date().toISOString(),date:'',time:'',remind:'60',place:'',notes:'',price:'',qty:1,fees:0,saved:0,by:'',link:'',checked:td(),prayer:'',scripture:'',started:td()};
  const C=HCAT[it.cat];let body='';
  if(it.cat==='you')body=`<div class="two"><label>Date<input type="date" name="date" value="${esc(it.date)}"></label><label>Time<input type="time" name="time" value="${esc(it.time)}"></label></div>
   <label>Reminder<select name="remind">${opt(REM,String(it.remind??''))}</select></label><label>Where<input name="place" value="${esc(it.place)}" placeholder="Place or link"></label><label>Notes<textarea name="notes" rows="2">${esc(it.notes)}</textarea></label>`;
  if(it.cat==='money')body=`<div class="two"><label>Price each (${esc(S.set.cur)})<input name="price" type="number" step="0.01" inputmode="decimal" required value="${esc(it.price)}"></label><label>How many<input name="qty" type="number" step="1" min="1" value="${esc(it.qty||1)}"></label></div>
   <div class="two"><label>Extra costs<input name="fees" type="number" step="0.01" inputmode="decimal" value="${esc(it.fees||0)}" placeholder="Delivery, duty, fees"></label><label>Saved so far<input name="saved" type="number" step="0.01" inputmode="decimal" value="${esc(it.saved||0)}"></label></div>
   <div class="tot"><span>Total cost</span><span class="num" id="hTot"></span></div>
   <div class="two"><label>Want it by<input type="date" name="by" value="${esc(it.by)}"></label><label>Price checked on<input type="date" name="checked" value="${esc(it.checked||td())}"></label></div>
   <label>Where the price is from<input name="link" value="${esc(it.link)}" placeholder="Shop, quote or web link"></label><label>Notes<textarea name="notes" rows="2">${esc(it.notes)}</textarea></label>`;
  if(it.cat==='god')body=`<label>Prayer<textarea name="prayer" rows="4" placeholder="Write your prayer">${esc(it.prayer)}</textarea></label><div class="two"><label>Scripture<input name="scripture" value="${esc(it.scripture)}" placeholder="e.g. Philippians 4:6"></label><label>Praying since<input type="date" name="started" value="${esc(it.started||td())}"></label></div>
   ${it.done?`<label>How it was answered<textarea name="testimony" rows="3">${esc(it.testimony||'')}</textarea></label>`:''}`;
  open((n?'New ':'Edit ')+C.l.toLowerCase()+' thing',`<p class="hcap" style="--hc:${C.c};--ho:${C.on}">${ic(C.i)}${C.l} · #${n?H100.length+1:hNum(it)} of 100</p><label>${it.cat==='god'?'Prayer for':'What you want'}<input name="title" required value="${esc(it.title)}" placeholder="${it.cat==='you'?'e.g. Weekend away in Nyanga':it.cat==='money'?'e.g. Solar backup system':'e.g. Healing for Mum'}"></label>${body}
   ${!n&&it.cat==='you'&&it.date?`<a class="btn g" style="width:100%" href="${gcal(it)}" target="_blank" rel="noopener">${ic('plan')}Add to Google Calendar</a><button type="button" class="btn g" style="width:100%" data-hics="${it.id}">${ic('pdf')}Save to phone calendar</button>`:''}`,
   fd=>{const v={...it,title:fd.title.trim()};
    if(it.cat==='you')Object.assign(v,{date:fd.date,time:fd.time,remind:fd.remind,place:fd.place.trim(),notes:fd.notes.trim()});
    if(it.cat==='money')Object.assign(v,{price:+fd.price||0,qty:Math.max(1,+fd.qty||1),fees:+fd.fees||0,saved:+fd.saved||0,by:fd.by,checked:fd.checked,link:fd.link.trim(),notes:fd.notes.trim()});
    if(it.cat==='god')Object.assign(v,{prayer:fd.prayer.trim(),scripture:fd.scripture.trim(),started:fd.started,testimony:(fd.testimony||it.testimony||'').trim()});
    if(n){if(H100.length>=100){toast('Your list is full: 100 of 100');return false}v.id='h'+uid();H100.push(v);earn('wish')}else Object.assign(it,v);
    saveH(n?v:it);toast('Saved');ui.view='hundred'},{del:n?null:()=>{const i=H100.indexOf(it);H100.splice(i,1);delH(it.id);render();toast('Removed','Undo',()=>{H100.splice(i,0,it);saveH(it);render()})},noFocus:!n});
  if(it.cat==='money'){const f=$('#frm'),c=()=>{$('#hTot').textContent=money((+f.elements.price.value||0)*Math.max(1,+f.elements.qty.value||1)+(+f.elements.fees.value||0))};f.addEventListener('input',c);c()}}

/* ---------- calendar ---------- */
const icsDate=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
function gcal(it){const s=hWhen(it),e=new Date(s.getTime()+60*60e3);return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(it.title)+'&dates='+icsDate(s)+'/'+icsDate(e)+'&details='+encodeURIComponent((it.notes||'')+'\n\nFrom my 0-100 list in Ncube Money Book')+(it.place?'&location='+encodeURIComponent(it.place):'')}
function icsFor(it){const s=hWhen(it),e=new Date(s.getTime()+60*60e3),esc2=t=>String(t||'').replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ncube Money Book//0-100//EN','BEGIN:VEVENT','UID:'+it.id+'@moneybook','DTSTAMP:'+icsDate(new Date()),'DTSTART:'+icsDate(s),'DTEND:'+icsDate(e),'SUMMARY:'+esc2(it.title),it.place?'LOCATION:'+esc2(it.place):'','DESCRIPTION:'+esc2(it.notes),
   ...(it.remind!==''&&it.remind!=null?['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2(it.title),'TRIGGER:-PT'+(+it.remind||0)+'M','END:VALARM']:[]),'END:VEVENT','END:VCALENDAR'].filter(Boolean).join('\r\n')}

/* ---------- reminders while the app is open ---------- */
function remKey(){return 'mb-rem-'+(USER?USER.id:'demo')}
function checkReminders(){if(!MODE)return;let seen={};try{seen=JSON.parse(localStorage.getItem(remKey())||'{}')}catch(e){}const now=Date.now();
  H100.filter(x=>x.cat==='you'&&!x.done&&x.date&&x.remind!==''&&x.remind!=null).forEach(it=>{const at=hWhen(it).getTime()-(+it.remind||0)*60e3,key=it.id+'@'+at;
    if(now>=at&&now<at+6*36e5&&!seen[key]){seen[key]=1;const msg=it.title+' · '+relDay(it);toast('Reminder: '+msg,'Open',()=>{ui.view='hundred';render()});
      try{if('Notification'in window&&Notification.permission==='granted')new Notification('0-100 reminder',{body:msg,icon:'icon-192.png',tag:key})}catch(e){}}});
  try{localStorage.setItem(remKey(),JSON.stringify(seen))}catch(e){}}
setInterval(checkReminders,30000);

/* ---------- clicks ---------- */
CLICK.unshift((b,d)=>{
  if(d.hcat){ui.hcat=d.hcat;render();return true}
  if(d.hf){ui.hf=d.hf;render();return true}
  if(d.hadd){if(H100.length>=100){toast('Your list is full: 100 of 100');return true}hForm(null,d.hadd);return true}
  if(d.hedit){hForm(H100.find(x=>x.id===d.hedit));return true}
  if(d.hdone){const it=H100.find(x=>x.id===d.hdone);if(!it)return true;it.done=!it.done;it.doneAt=it.done?new Date().toISOString():'';saveH(it);if(it.done){earn('wishdone');toast(it.cat==='god'?'Prayer marked answered':'Ticked off: '+it.title,it.cat==='god'?'Add testimony':'',it.cat==='god'?()=>hForm(it):null)}render();return true}
  if(d.hics){const it=H100.find(x=>x.id===d.hics);save(new Blob([icsFor(it)],{type:'text/calendar'}),it.title.replace(/[^\w ]+/g,'').trim().replace(/ +/g,'-')+'.ics');return true}
  if(b.hasAttribute('data-hnotify')){if(!('Notification'in window)){toast('This browser cannot show reminders. Use "Save to phone calendar" on each item.');return true}
    Notification.requestPermission().then(p=>toast(p==='granted'?'Reminders are on while Money Book is open. For reminders when it is closed, save items to your calendar.':'Reminders are blocked in this browser\'s settings.'));return true}
});
TOUR.splice(TOUR.findIndex(t=>t.v==='tips'),0,{v:'hundred',s:'.hhero',t:'0–100',x:'Your list of 100 desires: You things with dates and reminders, Money things with real costs, and God things for prayer. Tick them off as they happen.'});
