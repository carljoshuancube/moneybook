'use strict';
/* Fold Menu, Insights (budget analytics), Calculators (mortgage, investment). */

/* ---------- Fold Menu ---------- */
const MENU=[['home','Home','home'],['records','Records','list'],['docs','Papers','doc'],['plan','Budgets & goals','plan'],['insights','Insights','pie'],['calc','Calculators','calc'],['tips','Money tips','tip'],['deals','Deals','tag'],['card','Loyalty card','card'],['reports','Reports','chart']];
function fmState(s){const r=document.documentElement;r.classList.remove('fm-folded','fm-rail','fm-drawer');r.classList.add('fm-'+s);try{localStorage.setItem('mb-fm',s==='drawer'&&innerWidth<900?'rail':s)}catch(e){}
  $('#fmIcon').setAttribute('aria-expanded',s!=='folded');$('#fmBtn').setAttribute('aria-expanded',s!=='folded');}
function fmOpen(){const ic=$('#fmIcon').getBoundingClientRect(),hb=$('#fmBtn').getBoundingClientRect(),src=ic.width&&getComputedStyle($('#fmIcon')).visibility!=='hidden'&&ic.top>0?ic:hb;
  const fm=$('#fm');fmState('rail');fm.classList.add('opening');[...fm.children].forEach((c,i)=>c.style.animationDelay=i*40+'ms');setTimeout(()=>fm.classList.remove('opening'),1200);const r=fm.getBoundingClientRect();fm.style.setProperty('--cx',(src.left+src.width/2-r.left)+'px');fm.style.setProperty('--cy',(src.top+src.height/2-r.top)+'px')}
function fmDetail(k){try{
  const today=S.tx.filter(t=>t.date===td()).length,unpaid=S.docs.filter(d=>d.kind==='invoice'&&d.status!=='Paid').length,over=S.budgets.filter(b=>spent(b)>b.limit).length;
  const cats={};S.tx.filter(t=>t.type==='out'&&t.date>=monthStart()).forEach(t=>cats[t.cat]=(cats[t.cat]||0)+t.amount);const top=Object.entries(cats).sort((a,b)=>b[1]-a[1])[0];
  return {home:'Balance '+money(sum(S.accounts,bal)),records:today?today+' today':'Nothing today yet',docs:unpaid?unpaid+' invoice'+(unpaid>1?'s':'')+' unpaid':'All paid up',plan:over?over+' over budget':'All on track',insights:top?'Top: '+top[0]:'Spending this month',calc:'Mortgage and investment',tips:tipsLive().length+' tips to read',deals:dealsLive().length+' offers',card:POINTS.toLocaleString('en-US')+' points · '+tierOf(POINTS).name,reports:"Send today's report",partners:pendingIn().length?pendingIn().length+' request'+(pendingIn().length>1?'s':'')+' waiting':(PEOPLE.length>1?'Shared with '+PEOPLE.filter(p=>p.email!==PROFILE.email).map(p=>p.name.split(' ')[0]).join(', '):'Invite your partner')}[k]}catch(e){return ''}}
function renderMenu(){const fm=$('#fm');if(!fm)return;const nm=PROFILE.name||'Guest';
  const item=([k,l,i])=>`<button class="fmi" data-go="${k}" ${ui.view===k?'aria-current="page"':''} aria-label="${l}"><span class="fic">${ic(i)}${k==='partners'&&pendingIn().length?'<em class="fbadge">'+pendingIn().length+'</em>':''}</span><span class="fl"><b>${l}</b><small>${esc(fmDetail(k)||'')}</small></span></button>`;
  fm.innerHTML=`<button class="fmi fx" data-fm="fold" aria-label="Fold the menu"><span class="fic">${ic('x')}</span><span class="fl"><b>Fold menu</b></span></button>
  <button class="fmi fchev" data-fm="widen" aria-label="Show labels"><span class="fic">${ic('arrowr')}</span><span class="fl"><b>Collapse</b></span></button>
  <button class="fmi fprof" data-act="settings" aria-label="Profile and settings"><span class="fic fav">${PROFILE.photo?`<img src="${esc(PROFILE.photo)}" alt="">`:esc((nm[0]||'?').toUpperCase())}</span><span class="fl"><b>${esc(nm)}</b><small>${PROFILE.photo?esc(PROFILE.email||'Your profile'):'Set your picture'}</small></span></button>
  <hr>${MENU.map(item).join('')}<span class="fsp"></span><hr>
  <button class="fmi" data-act="settings" aria-label="Settings"><span class="fic">${ic('gear')}</span><span class="fl"><b>Settings</b><small>Theme, colours, sharing</small></span></button>
  <button class="fmi" data-act="tour" aria-label="Feature tour"><span class="fic">${ic('star')}</span><span class="fl"><b>Feature tour</b><small>${PROFILE.tour?'Take it again':'Earn 25 points'}</small></span></button>
  ${ISADMIN?`<button class="fmi" data-act="admin" aria-label="Backstage"><span class="fic">${ic('edit')}</span><span class="fl"><b>Backstage</b><small>Tips, deals, members</small></span></button>`:''}
  <button class="fmi fout" data-act="signOut" aria-label="Log out"><span class="fic">${ic('out2')}</span><span class="fl"><b>Log out</b><small>${MODE==='demo'?'Leave the demo':'See you soon'}</small></span></button>`;
}
AFTER.push(renderMenu);
ACT.settings=()=>{if(innerWidth<900)fmState('folded');setForm()};
CLICK.push((b,d)=>{
  if(d.fm==='fold'){fmState('folded');$('#fmBtn').focus();return true}
  if(d.fm==='widen'){fmState(document.documentElement.classList.contains('fm-drawer')?'rail':'drawer');return true}
  if(d.go&&b.closest('#fm')&&innerWidth<900)setTimeout(()=>fmState('folded'),50);
});
$('#fmIcon').onclick=fmOpen;$('#fmBtn').onclick=()=>{document.documentElement.classList.contains('fm-folded')?fmOpen():fmState('folded')};
$('#fmBack').onclick=()=>fmState('folded');
$('#fm').addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();fmState('folded');$('#fmBtn').focus()}});
{let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY,r=document.documentElement;if(innerWidth<900){r.classList.toggle('fm-hide',y>ly&&y>120);r.classList.toggle('fm-past',y>90)}ly=y},{passive:true})}

/* ---------- small chart helpers ---------- */
const PAL=['var(--acc)','#3fb6a8','#f08a5d','#6c8cff','#e85d8f','#f5c542','#8bc34a','#9c7bff','#4dd0e1','#ff9f43','#a1887f','#78909c','#c0ca33'];
function donut(el,parts,label){if(!el)return;const W=el.clientWidth,H=el.clientHeight;if(!W)return;const R=Math.min(W,H)/2-6,r=R*.62,cx=W/2,cy=H/2,tot=sum(parts,p=>p.v)||1;let a=-Math.PI/2,s='';
  if(parts.length===1)s=`<circle cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" stroke="${parts[0].c||PAL[0]}" stroke-width="${R-r}"><title>${esc(parts[0].l)}</title></circle>`;
  else parts.forEach((p,i)=>{const da=p.v/tot*Math.PI*2,gap=parts.length>1?.025:0,a0=a+gap/2,a1=a+da-gap/2;a+=da;if(a1<=a0)return;const lg=a1-a0>Math.PI?1:0,P=(rr,t)=>[cx+rr*Math.cos(t),cy+rr*Math.sin(t)];
    const [x0,y0]=P(R,a0),[x1,y1]=P(R,a1),[x2,y2]=P(r,a1),[x3,y3]=P(r,a0);
    s+=`<path d="M${x0} ${y0}A${R} ${R} 0 ${lg} 1 ${x1} ${y1}L${x2} ${y2}A${r} ${r} 0 ${lg} 0 ${x3} ${y3}Z" fill="${p.c||PAL[i%PAL.length]}"><title>${esc(p.l)}: ${money(p.v)}</title></path>`});
  if(!parts.length)s=`<circle cx="${cx}" cy="${cy}" r="${(R+r)/2}" fill="none" stroke="var(--card2)" stroke-width="${R-r}"/>`;
  s+=`<text x="${cx}" y="${cy-4}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--mute)">${esc(label[0])}</text><text x="${cx}" y="${cy+20}" text-anchor="middle" font-size="${R>80?22:17}" font-weight="800" fill="var(--ink)">${esc(label[1])}</text>`;
  el.innerHTML=s}
function areaChart(el,series,xl,opts={}){if(!el)return;const W=el.clientWidth,H=el.clientHeight;if(!W)return;const pl=opts.money===false?30:54,pr=10,pt=14,pb=26,n=xl.length;
  const stacked=opts.stack;const tops=xl.map((_,i)=>stacked?sum(series,s=>s.v[i]):Math.max(...series.map(s=>s.v[i])));const mx=Math.max(1,...tops)*1.08;
  const X=i=>pl+(n<2?0:i*(W-pl-pr)/(n-1)),Y=v=>pt+(H-pt-pb)*(1-v/mx);let s='',base=xl.map(()=>0);
  const tick=v=>opts.money===false?Math.round(v):v>=1e6?(v/1e6).toFixed(1)+'m':v>=1e3?Math.round(v/1e3)+'k':Math.round(v);
  for(let g=0;g<=3;g++){const v=mx*g/3,y=Y(v);s+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="var(--line)"/>${W>420?`<text x="${pl-8}" y="${y+4}" text-anchor="end" font-size="11" fill="var(--mute)">${tick(v)}</text>`:''}`}
  series.forEach((se,k)=>{const lo=base.slice(),hi=se.v.map((v,i)=>stacked?lo[i]+v:v);const id='g'+Math.random().toString(36).slice(2,7);
    s+=`<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${se.c}" stop-opacity=".55"/><stop offset="1" stop-color="${se.c}" stop-opacity=".04"/></linearGradient></defs>`;
    const top=hi.map((v,i)=>`${X(i)},${Y(v)}`).join(' '),bot=lo.map((v,i)=>`${X(i)},${Y(stacked?v:0)}`).reverse().join(' ');
    if(se.fill!==false)s+=`<polygon points="${top} ${bot}" fill="url(#${id})"/>`;s+=`<polyline points="${top}" fill="none" stroke="${se.c}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
    if(stacked)base=hi});
  const every=Math.ceil(n/(W<420?5:9));xl.forEach((l,i)=>{if(i%every===0||i===n-1)s+=`<text x="${X(i)}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${esc(l)}</text>`});
  el.innerHTML=s}
function spark(v,c){const n=v.length,mx=Math.max(1,...v),W=84,H=26,p=v.map((x,i)=>`${(i*(W-4)/Math.max(1,n-1)+2).toFixed(1)},${(H-3-(H-6)*x/mx).toFixed(1)}`).join(' ');
  return `<svg class="spk" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polyline points="${p}" fill="none" stroke="${c||'var(--acc)'}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>`}
new ResizeObserver(()=>{AFTER.forEach(f=>{if(f!==renderMenu)try{f()}catch(e){}})}).observe(document.body);

/* ---------- Insights ---------- */
ui.im=0; // months back from now
const monthKey=(back)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-back);return [ds(d),ds(new Date(d.getFullYear(),d.getMonth()+1,0)),d.toLocaleDateString('en-GB',{month:'long',year:'numeric'}),d.toLocaleDateString('en-GB',{month:'short'})]};
function catSpend(a,b){const c={};S.tx.filter(t=>t.type==='out'&&t.date>=a&&t.date<=b).forEach(t=>c[t.cat]=(c[t.cat]||0)+t.amount);return c}
function vInsights(){
  const [a,b,label]=monthKey(ui.im),[pa,pb]=monthKey(ui.im+1);const end=b>td()?td():b;
  const cur=catSpend(a,end),prev=catSpend(pa,pb);const tot=sum(Object.values(cur),x=>x),ptot=sum(Object.values(prev),x=>x);
  const inc=sum(S.tx.filter(t=>t.type==='in'&&t.date>=a&&t.date<=end),t=>t.amount);
  const days=Math.max(1,pd(end).getDate()),dim=pd(b).getDate(),avg=tot/days,proj=ui.im?tot:avg*dim;
  const bud=sum(S.budgets,x=>x.limit),used=bud?tot/bud:0;const ch=ptot?(tot-ptot)/ptot:0;
  const cats=Object.entries(cur).sort((x,y)=>y[1]-x[1]);
  const hist=c=>[5,4,3,2,1,0].map(k=>{const [x,y]=monthKey(ui.im+k);return sum(S.tx.filter(t=>t.type==='out'&&t.cat===c&&t.date>=x&&t.date<=y),t=>t.amount)});
  const bcats=[...new Set([...S.budgets.map(x=>x.cat),...cats.slice(0,6).map(x=>x[0])])];
  const rows=bcats.map(c=>{const bu=S.budgets.find(x=>x.cat===c),sp=cur[c]||0,lim=bu?bu.limit:0,p=lim?sp/lim:0,pace=lim&&!ui.im?(sp/days*dim)/lim:p;
    const st=!lim?['No budget','']:p>1?['Over','bad']:pace>1?['Watch','warn']:['On track','ok'];return {c,sp,lim,p,st,h:hist(c),pv:prev[c]||0}});
  const movers=Object.keys({...cur,...prev}).map(c=>[c,(cur[c]||0)-(prev[c]||0)]).filter(x=>Math.abs(x[1])>0.5).sort((x,y)=>Math.abs(y[1])-Math.abs(x[1])).slice(0,4);
  const notes=[];if(ptot)notes.push(`Spending is ${ch>=0?'up':'down'} ${Math.abs(Math.round(ch*100))}% on ${monthKey(ui.im+1)[2].split(' ')[0]}.`);
  if(bud&&!ui.im)notes.push(proj>bud?`At this pace you'll spend ${money(proj)}, ${money(proj-bud)} over your budgets.`:`At this pace you'll finish ${money(bud-proj)} under your budgets.`);
  const ov=rows.filter(r=>r.st[1]==='bad');if(ov.length)notes.push(`${ov.map(r=>r.c).join(', ')} ${ov.length>1?'are':'is'} over budget.`);
  if(inc)notes.push(`You kept ${Math.round((inc-tot)/inc*100)}% of the money that came in.`);
  return `<div id="insTop"><h1 class="vt">Insights</h1>
  <div class="mnav"><button class="ib" data-im="1" aria-label="Previous month">${ic('arrowl')}</button><b>${esc(label)}</b><button class="ib" data-im="-1" aria-label="Next month" ${ui.im?'':'disabled'}>${ic('arrowr')}</button></div>
  <section class="ihero"><div class="fig dn"><svg id="donut" role="img" aria-label="Spending by category"></svg></div>
   <div class="ilist">${cats.slice(0,6).map(([c,v],i)=>`<div><i style="background:${PAL[i%PAL.length]}"></i><span>${esc(c)}</span><b class="num">${Math.round(v/tot*100)}%</b></div>`).join('')||'<p class="empty">No spending this month yet.</p>'}</div></section>
  <div class="kpis k4"><div class="kpi"><small>Spent</small><b class="num">${money(tot)}</b><em class="${ch>0?'up':'dn'}">${ptot?(ch>=0?'▲ ':'▼ ')+Math.abs(Math.round(ch*100))+'%':'—'}</em></div><div class="kpi"><small>Daily average</small><b class="num">${money(avg)}</b><em>${days} days</em></div><div class="kpi"><small>${ui.im?'Month total':'Month-end pace'}</small><b class="num">${money(proj)}</b><em>${bud?Math.round(proj/bud*100)+'% of budgets':'Set budgets'}</em></div><div class="kpi"><small>Budgets used</small><b class="num">${bud?Math.round(used*100)+'%':'—'}</b><em>${money(bud)} set</em></div></div>
  ${notes.length?`<div class="inote">${ic('tip')}<ul>${notes.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}</div>
  <section class="sec"><div class="sh"><h2>Budget health</h2><button class="link" data-act="newBudget">+ Budget</button></div>
   <div class="card scroll"><table class="tbl htbl"><thead><tr><th>Category</th><th class="r">Spent</th><th class="r">Budget</th><th>Used</th><th>6 months</th></tr></thead><tbody>
   ${rows.map(r=>`<tr><td><b>${esc(r.c)}</b><br><span class="st ${r.st[1]}">${r.st[0]}</span></td><td class="r num">${money(r.sp)}</td><td class="r num">${r.lim?money(r.lim):'—'}</td><td><span class="hb"><i class="${r.st[1]}" style="width:${Math.min(100,r.p*100)}%"></i></span><small class="num">${r.lim?Math.round(r.p*100)+'%':''}</small></td><td>${spark(r.h,r.st[1]==='bad'?'var(--out)':undefined)}</td></tr>`).join('')||'<tr><td colspan="5" class="empty">Add expenses and budgets to see their health.</td></tr>'}
   </tbody></table></div></section>
  <section class="sec"><div class="sh"><h2>Six-month trend</h2><span class="lg2"><i style="background:var(--in)"></i>In <i style="background:var(--out)"></i>Out</span></div><div class="card"><div class="fig" style="min-height:230px"><svg id="trend" role="img" aria-label="Money in and out over six months"></svg></div></div></section>
  <section class="sec"><div class="sh"><h2>Biggest changes</h2></div><div class="card movers">${movers.map(([c,d])=>`<div><span>${esc(c)}</span><b class="num ${d>0?'up':'dn'}">${d>0?'+':'−'}${money(Math.abs(d))}</b></div>`).join('')||'<p class="empty">No changes against last month yet.</p>'}</div></section>`;
}
VIEWS.insights=vInsights;
AFTER.push(()=>{if(ui.view!=='insights')return;const [a,b]=monthKey(ui.im);const end=b>td()?td():b;const cur=Object.entries(catSpend(a,end)).sort((x,y)=>y[1]-x[1]);
  const top=cur.slice(0,6),rest=sum(cur.slice(6),x=>x[1]);const parts=top.map(([l,v],i)=>({l,v,c:PAL[i%PAL.length]}));if(rest)parts.push({l:'Other',v:rest,c:'var(--line)'});
  donut($('#donut'),parts,['Spent',money(sum(cur,x=>x[1]))]);
  const ms=[5,4,3,2,1,0].map(k=>monthKey(ui.im+k));
  areaChart($('#trend'),[{c:'var(--in)',v:ms.map(([x,y])=>sum(S.tx.filter(t=>t.type==='in'&&t.date>=x&&t.date<=y),t=>t.amount))},{c:'var(--out)',v:ms.map(([x,y])=>sum(S.tx.filter(t=>t.type==='out'&&t.date>=x&&t.date<=y),t=>t.amount))}],ms.map(m=>m[3]))});
CLICK.push((b,d)=>{if(d.im){ui.im=Math.max(0,ui.im+ +d.im);render();return true}});

/* ---------- Calculators ---------- */
ui.calc='mort';const CIN={mort:{price:85000,dep:20,rate:12,years:20,extra:0},inv:{start:1000,monthly:150,ret:9,years:15,grow:3,infl:4}};
function mortgage(i){const loan=Math.max(0,i.price*(1-i.dep/100)),r=i.rate/1200,n=Math.round(i.years*12);const pay=r?loan*r/(1-Math.pow(1+r,-n)):loan/n;
  let b=loan,m=0,ti=0;const yr=[];let yi=0,yp=0;const base=pay*n-loan;
  while(b>0.005&&m<n){const int=b*r,pr=Math.min(b,pay+(+i.extra||0)-int);b-=pr;ti+=int;yi+=int;yp+=pr;m++;if(m%12===0||b<=0.005){yr.push({y:Math.ceil(m/12),i:yi,p:yp,b:Math.max(0,b)});yi=0;yp=0}}
  return {loan,pay,n,months:m,ti,total:loan+ti,yr,saved:Math.max(0,base-ti)}}
function invest(i){let v=+i.start||0,c=v,mon=+i.monthly||0;const r=i.ret/1200,yr=[];
  for(let y=1;y<=i.years;y++){for(let k=0;k<12;k++){v=v*(1+r)+mon;c+=mon}yr.push({y,v,c,real:v/Math.pow(1+i.infl/100,y)});mon*=1+(i.grow||0)/100}
  const last=yr[yr.length-1]||{v,c,real:v};return {fv:last.v,contrib:last.c,growth:last.v-last.c,real:last.real,yr}}
function field(k,label,v,step,suf){return `<label class="cf"><span>${label}</span><span class="cin"><input data-cin="${k}" type="number" inputmode="decimal" step="${step}" value="${v}">${suf?`<em>${suf}</em>`:''}</span></label>`}
function vCalc(){const t=ui.calc,I=CIN[t];
  let body;
  if(t==='mort'){const m=mortgage(I);const end=new Date();end.setMonth(end.getMonth()+m.months);
    body=`<div class="cgrid"><div class="card cform">${field('price','Property price',I.price,1000,S.set.cur)}${field('dep','Deposit',I.dep,1,'%')}${field('rate','Interest rate',I.rate,.1,'% a year')}${field('years','Term',I.years,1,'years')}${field('extra','Extra each month',I.extra,10,S.set.cur)}</div>
    <div class="cres"><small>Monthly repayment</small><div class="big num" id="cBig">${money(m.pay+(+I.extra||0))}</div><div class="cr2"><div><small>Loan</small><b class="num">${money(m.loan)}</b></div><div><small>Total interest</small><b class="num">${money(m.ti)}</b></div><div><small>Total repaid</small><b class="num">${money(m.total)}</b></div><div><small>Paid off</small><b>${end.toLocaleDateString('en-GB',{month:'short',year:'numeric'})}</b></div></div>
    ${+I.extra?`<p class="cnote">Paying ${money(+I.extra)} extra saves ${money(m.saved)} in interest and ${Math.max(0,m.n-m.months)} months.</p>`:`<p class="cnote">Interest is ${Math.round(m.ti/m.loan*100)}% of what you borrow. Try an extra monthly payment.</p>`}</div></div>
    <section class="sec"><div class="sh"><h2>Balance and interest</h2><span class="lg2"><i style="background:var(--acc)"></i>Balance <i style="background:var(--out)"></i>Interest paid</span></div><div class="card"><div class="fig" style="min-height:240px"><svg id="cChart" role="img" aria-label="Loan balance by year"></svg></div></div></section>
    <section class="sec"><div class="sh"><h2>Year by year</h2></div><div class="card scroll"><table class="tbl"><thead><tr><th>Year</th><th class="r">Principal</th><th class="r">Interest</th><th class="r">Balance</th></tr></thead><tbody>${m.yr.map(r=>`<tr><td>${r.y}</td><td class="r num">${money(r.p)}</td><td class="r num">${money(r.i)}</td><td class="r num">${money(r.b)}</td></tr>`).join('')}</tbody></table></div></section>`}
  else{const v=invest(I);
    body=`<div class="cgrid"><div class="card cform">${field('start','Starting amount',I.start,100,S.set.cur)}${field('monthly','Added each month',I.monthly,10,S.set.cur)}${field('ret','Expected return',I.ret,.1,'% a year')}${field('years','Years',I.years,1,'years')}${field('grow','Raise monthly amount',I.grow,.5,'% a year')}${field('infl','Inflation',I.infl,.5,'% a year')}</div>
    <div class="cres"><small>Value after ${I.years} years</small><div class="big num">${money(v.fv)}</div><div class="cr2"><div><small>You put in</small><b class="num">${money(v.contrib)}</b></div><div><small>Growth</small><b class="num">${money(v.growth)}</b></div><div><small>In today's money</small><b class="num">${money(v.real)}</b></div><div><small>Growth share</small><b class="num">${v.fv?Math.round(v.growth/v.fv*100):0}%</b></div></div>
    <button class="btn d" style="width:100%;margin-top:12px" data-act="calcGoal">${ic('plan')}Make this a savings goal</button><p class="cnote">Returns are not guaranteed. This is an estimate, not financial advice.</p></div></div>
    <section class="sec"><div class="sh"><h2>How it grows</h2><span class="lg2"><i style="background:#6c8cff"></i>You put in <i style="background:var(--acc)"></i>Growth</span></div><div class="card"><div class="fig" style="min-height:240px"><svg id="cChart" role="img" aria-label="Investment value by year"></svg></div></div></section>
    <section class="sec"><div class="sh"><h2>Year by year</h2></div><div class="card scroll"><table class="tbl"><thead><tr><th>Year</th><th class="r">Put in</th><th class="r">Value</th><th class="r">Today's money</th></tr></thead><tbody>${v.yr.map(r=>`<tr><td>${r.y}</td><td class="r num">${money(r.c)}</td><td class="r num">${money(r.v)}</td><td class="r num">${money(r.real)}</td></tr>`).join('')}</tbody></table></div></section>`}
  return `<div id="calcTop"><h1 class="vt">Calculators</h1><div class="seg">${[['mort','Mortgage'],['inv','Investment']].map(([k,l])=>`<button data-ctab="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div></div>${body}`}
VIEWS.calc=vCalc;
AFTER.push(()=>{if(ui.view!=='calc')return;const el=$('#cChart');const I=CIN[ui.calc];
  if(ui.calc==='mort'){const m=mortgage(I);let ci=0;areaChart(el,[{c:'var(--acc)',v:[m.loan,...m.yr.map(r=>r.b)]},{c:'var(--out)',v:[0,...m.yr.map(r=>ci+=r.i)]}],['0',...m.yr.map(r=>String(r.y))])}
  else{const v=invest(I);areaChart(el,[{c:'#6c8cff',v:[+I.start||0,...v.yr.map(r=>r.c)]},{c:'var(--acc)',v:[0,...v.yr.map(r=>r.v-r.c)]}],['0',...v.yr.map(r=>String(r.y))],{stack:true})}});
CLICK.push((b,d)=>{if(d.ctab){ui.calc=d.ctab;render();return true}});
let calcT=0;document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.cin;if(!k)return;CIN[ui.calc][k]=e.target.value===''?0:+e.target.value;
  clearTimeout(calcT);calcT=setTimeout(()=>{const id=document.activeElement&&document.activeElement.dataset.cin,pos=document.activeElement&&document.activeElement.selectionStart;render();if(id){const n=document.querySelector(`[data-cin="${id}"]`);if(n){n.focus();try{n.setSelectionRange(pos,pos)}catch(x){}}}earn('calc')},450)});
ACT.calcGoal=()=>{const I=CIN.inv,v=invest(I);const due=new Date();due.setFullYear(due.getFullYear()+(+I.years||1));
  goalForm();const f=$('#frm').elements;f['name'].value='Investment in '+I.years+' years';f['target'].value=Math.round(v.fv);f['saved'].value=+I.start||0;f['due'].value=ds(due)};
