'use strict';
/* Accounts payable: supplier invoices received but not yet paid, and expenses
   that are owed but not yet paid. Stored in S.payables (synced like the other lists).
   Paying one records an expense in Records and moves it towards Paid. */

ui.pOwn = ui.pOwn || 'All'; ui.pTab = ui.pTab || 'owing';
const pfind = (l, id) => (S[l] || []).find(x => x.id === id);
const PK = {bill: 'Supplier invoice', expense: 'Pending expense'};
const pays = () => S.payables || (S.payables = []);
const owing = p => Math.max(0, (+p.amount || 0) - (+p.paid || 0));
const daysTo = d => Math.round((new Date(d + 'T00:00') - new Date(td() + 'T00:00')) / 864e5);
function pStatus(p) {
  if (owing(p) < 0.005) return ['Paid', 'ok'];
  const n = daysTo(p.due);
  if (n < 0) return ['Overdue', 'bad'];
  if (+p.paid > 0) return ['Part paid', ''];
  if (n <= 7) return ['Due soon', 'soon'];
  return ['Unpaid', ''];
}
function dueLine(p) {
  if (owing(p) < 0.005) { const l = (p.pays || []).slice(-1)[0]; return 'Paid' + (l ? ' ' + nice(l.date, {day: 'numeric', month: 'short'}) : ''); }
  const n = daysTo(p.due);
  return n < 0 ? `${-n} day${n === -1 ? '' : 's'} overdue` : n === 0 ? 'Due today' : n === 1 ? 'Due tomorrow' : `Due in ${n} days · ${nice(p.due, {day: 'numeric', month: 'short'})}`;
}
const openP = (o = 'All') => pays().filter(p => owing(p) > 0.005 && (o === 'All' || p.owner === o));
function ageing(list) {
  const b = [['Not yet due', 0], ['1–30 days late', 0], ['31–60 days late', 0], ['Over 60 days late', 0]];
  list.forEach(p => { const n = -daysTo(p.due), v = owing(p); b[n <= 0 ? 0 : n <= 30 ? 1 : n <= 60 ? 2 : 3][1] += v; });
  return b;
}

function pCard(p) {
  const [st, cls] = pStatus(p), o = owing(p);
  return `<div class="doc pay"><div class="h"><span><b>${esc(p.supplier)}</b><small>${esc(p.desc || '')}</small>
  <small>${esc(PK[p.kind] || PK.bill)}${p.ref ? ' · ' + esc(p.ref) : ''} · ${esc(p.cat || '')} · for ${esc(ownName(p.owner))}</small>
  <small class="pdue ${cls}">${esc(dueLine(p))}</small></span>
  <span style="text-align:right"><b class="num">${money(o > 0.005 ? o : p.amount)}</b>${+p.paid > 0 && o > 0.005 ? `<small class="pof">of ${money(p.amount)}</small>` : ''}<br><span class="st ${cls}">${st}</span></span></div>
  <div class="mini">${o > 0.005 ? `<button data-pay-pay="${p.id}">${ic('out')}Record payment</button>` : ''}<button data-pay-wa="${p.id}">${ic('wa')}WhatsApp</button><button data-pay-edit="${p.id}">${ic('edit')}Edit</button></div></div>`;
}

function vPayables() {
  const o = ui.pOwn, all = pays().filter(p => o === 'All' || p.owner === o), open = all.filter(p => owing(p) > 0.005);
  const total = sum(open, owing), late = open.filter(p => daysTo(p.due) < 0), soon = open.filter(p => { const n = daysTo(p.due); return n >= 0 && n <= 7; });
  const paidMonth = sum(all.flatMap(p => p.pays || []).filter(x => x.date >= monthStart()), x => +x.amount);
  const ag = ageing(open), agMax = Math.max(1, ...ag.map(a => a[1]));
  const tab = ui.pTab;
  let list = tab === 'owing' ? open : tab === 'late' ? late : tab === 'paid' ? all.filter(p => owing(p) < 0.005) : all;
  list = list.slice().sort((a, b) => tab === 'paid' ? (b.due || '').localeCompare(a.due || '') : (a.due || '').localeCompare(b.due || ''));
  return `<h1 style="font-size:32px;margin-bottom:4px">Accounts payable</h1><p class="hint" style="margin:0 0 14px">Bills you owe: supplier invoices you've received and expenses not yet paid.</p>
  ${ownChips('pOwn')}
  <section class="phero"><small>Total owing</small><b class="num">${money(total)}</b>
   <span>${open.length} bill${open.length === 1 ? '' : 's'} to pay</span>
   <div class="pk"><div><small>Overdue</small><b class="num ${late.length ? 'bad' : ''}">${money(sum(late, owing))}</b><em>${late.length} bill${late.length === 1 ? '' : 's'}</em></div>
   <div><small>Due in 7 days</small><b class="num">${money(sum(soon, owing))}</b><em>${soon.length} bill${soon.length === 1 ? '' : 's'}</em></div>
   <div><small>Paid this month</small><b class="num">${money(paidMonth)}</b><em>${nice(monthStart(), {month: 'long'})}</em></div></div></section>
  <section class="sec"><div class="sh"><h2>How late is what you owe</h2></div><div class="card pag">${ag.map(([l, v], i) => `<div class="pa"><span>${l}</span><span class="pt2"><i class="a${i}" style="width:${v ? Math.max(3, v / agMax * 100) : 0}%"></i></span><b class="num">${money(v)}</b></div>`).join('')}</div></section>
  <div class="cta2"><button class="btn p" data-act="newPayable">${ic('plus')}Add a bill to pay</button><button class="btn g" data-act="sendPayables">${ic('wa')}Send list</button></div>
  <div class="seg">${[['owing', 'To pay'], ['late', 'Overdue'], ['paid', 'Paid'], ['all', 'All']].map(([k, l]) => `<button data-ptab="${k}" aria-pressed="${tab === k}">${l}</button>`).join('')}</div>
  <div class="card" style="padding:4px 16px">${list.map(pCard).join('') || `<p class="empty">${tab === 'paid' ? 'Nothing paid yet.' : tab === 'late' ? 'Nothing overdue. Well done.' : 'Nothing owing. Add a bill when one comes in.'}</p>`}</div>`;
}
VIEWS.payables = vPayables;

function payableForm(p) {
  const n = !p;
  p = p || {kind: 'bill', supplier: '', ref: '', desc: '', cat: 'Stock & supplies', amount: '', date: td(), due: add(td(), 14), owner: 'biz', notes: '', paid: 0, pays: []};
  open(n ? 'New bill to pay' : 'Edit bill', `
  <div class="seg" style="margin:0">${Object.entries(PK).map(([k, l]) => `<button type="button" data-pkind="${k}" aria-pressed="${p.kind === k}">${l}</button>`).join('')}</div>
  <input type="hidden" name="kind" value="${p.kind}">
  <input class="amtin" name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required placeholder="0.00" value="${p.amount}" aria-label="Amount owed">
  <label><span id="lSup">${p.kind === 'expense' ? 'Who you owe' : 'Supplier'}</span><input name="supplier" required maxlength="60" value="${esc(p.supplier)}" placeholder="e.g. Bon Marche Wholesale"></label>
  <label>What it's for<input name="desc" maxlength="120" value="${esc(p.desc)}" placeholder="e.g. Meat for the Saturday wedding"></label>
  <div class="two"><label id="lRef">Their invoice no.<input name="ref" maxlength="30" value="${esc(p.ref)}" placeholder="Optional"></label><label>Category<select name="cat">${opt(outCats(), p.cat)}</select></label></div>
  ${otherRow}
  <div class="two"><label>Received<input type="date" name="date" value="${p.date}" required></label><label>Due by<input type="date" name="due" value="${p.due}" required></label></div>
  <label>Who pays<select name="owner">${ownOpts(p.owner)}</select></label>
  ${n ? '' : `<p class="hint">Paid so far ${money(p.paid)} · still owing ${money(owing(p))}</p>`}
  <label>Notes<input name="notes" maxlength="200" value="${esc(p.notes)}" placeholder="Optional"></label>`, fd => {
    const cat = pickCat(fd, 'out'); if (!cat) return false;
    const v = {kind: fd.kind, supplier: fd.supplier.trim(), ref: fd.ref.trim(), desc: fd.desc.trim(), cat, amount: +fd.amount, date: fd.date, due: fd.due, owner: fd.owner, notes: fd.notes.trim()};
    if (v.due < v.date) { toast('The due date is before the date received'); return false; }
    if (n) { pays().push({id: uid(), paid: 0, pays: [], ...v}); toast('Added to accounts payable'); earn('tx'); }
    else Object.assign(p, v);
  }, {del: n ? null : () => remove('payables', p.id, 'Bill'), noFocus: !n});
  sheet.querySelectorAll('[data-pkind]').forEach(b => b.onclick = () => {
    const k = b.dataset.pkind; sheet.querySelectorAll('[data-pkind]').forEach(x => x.setAttribute('aria-pressed', x === b));
    sheet.querySelector('[name=kind]').value = k; $('#lSup').textContent = k === 'expense' ? 'Who you owe' : 'Supplier';
  });
  wireOther();
}

function payBill(p) {
  payForm('Pay ' + p.supplier, owing(p), p.cat || 'Other', (p.desc ? p.desc + ' · ' : '') + p.supplier + (p.ref ? ' ' + p.ref : ''), amt => {
    const t = S.tx[S.tx.length - 1];
    p.paid = Math.round(((+p.paid || 0) + amt) * 100) / 100;
    (p.pays = p.pays || []).push({date: t?.date || td(), amount: amt, acc: t?.acc, tx: t?.id});
    if (p.from) { const r = S.recv.find(x => x.id === p.from); if (r && owing(p) < 0.005) r.status = 'Paid'; }
  }, 'out');
}

function payText(p) {
  return `*Bill to pay: ${p.supplier}*\n${p.desc || ''}${p.ref ? '\nRef: ' + p.ref : ''}\nAmount: ${money(p.amount)}${+p.paid ? '\nPaid so far: ' + money(p.paid) : ''}\n*Owing: ${money(owing(p))}*\nDue: ${nice(p.due)} (${dueLine(p)})\nFor: ${ownName(p.owner)}`;
}
function payablesText(list) {
  const late = list.filter(p => daysTo(p.due) < 0);
  return `*${S.set.company || 'Money Book'} — Accounts payable*\n_${nice(td())}_\n\n*Total owing: ${money(sum(list, owing))}*\nOverdue: ${money(sum(late, owing))} (${late.length})\n\n` +
    (list.map(p => `• ${p.supplier}${p.ref ? ' ' + p.ref : ''}: *${money(owing(p))}* · ${dueLine(p)}${p.desc ? ' – ' + p.desc : ''}`).join('\n') || '• Nothing owing');
}
function payablesPdf(list) {
  const p = pdfBase('ACCOUNTS PAYABLE', nice(td()));
  p.autoTable({...ts(), startY: 124, head: [['Supplier', 'For', 'Due', 'Status', 'Owing']],
    body: [...list.map(x => [x.supplier + (x.ref ? '\n' + x.ref : ''), (x.desc || '') + '\n' + ownName(x.owner), nice(x.due), pStatus(x)[0], money(owing(x))]),
      [{content: 'Total owing', colSpan: 4, styles: {fontStyle: 'bold'}}, {content: money(sum(list, owing)), styles: {fontStyle: 'bold'}}]],
    columnStyles: {4: {halign: 'right'}}});
  footer(p); return p;
}

ACT.newPayable = () => payableForm();
ACT.sendPayables = () => { const l = openP(ui.pOwn).sort((a, b) => a.due.localeCompare(b.due)); send('Send accounts payable', payablesText(l), () => payablesPdf(l), 'accounts-payable-' + td() + '.pdf'); };
CLICK.unshift((b, d) => {
  if (d.ptab) { ui.pTab = d.ptab; render(); return true; }
  if (d.payPay) { const p = pfind('payables', d.payPay); if (p) payBill(p); return true; }
  if (d.payEdit) { const p = pfind('payables', d.payEdit); if (p) payableForm(p); return true; }
  if (d.payWa) { const p = pfind('payables', d.payWa); if (p) send('Send bill', payText(p), null, ''); return true; }
  if (d.recvBill) {
    const r = pfind('recv', d.recvBill); if (!r) return true;
    const p = {id: uid(), kind: 'bill', supplier: r.supplier, ref: '', desc: r.desc, cat: 'Stock & supplies', amount: +r.amount, date: td(), due: add(td(), 14), owner: r.owner, notes: 'From the quotation received ' + nice(r.date), paid: 0, pays: [], from: r.id};
    pays().push(p); r.bill = p.id; dirty = true; render(); toast('Added to accounts payable'); payableForm(p); return true;
  }
});

/* menu, menu detail line, home card and the daily report */
MENU.splice(MENU.findIndex(m => m[0] === 'docs') + 1, 0, ['payables', 'Accounts payable', 'inv']);
{ const base = fmDetail; fmDetail = function (k) {
  if (k !== 'payables') return base(k);
  const l = openP(), late = l.filter(p => daysTo(p.due) < 0).length;
  return l.length ? money(sum(l, owing)) + ' owing' + (late ? ' · ' + late + ' overdue' : '') : 'Nothing owing';
}; }
{ const base = VIEWS.home; VIEWS.home = () => {
  const h = base(), l = openP(ui.own || 'All').sort((a, b) => a.due.localeCompare(b.due));
  if (!pays().length) return h;
  const late = l.filter(p => daysTo(p.due) < 0), next = l[0];
  const card = `<section class="sec"><button class="phome" data-go="payables"><span class="pcl"><small>Accounts payable</small><b class="num">${money(sum(l, owing))}</b><em>${l.length} bill${l.length === 1 ? '' : 's'} to pay${late.length ? ` · <i>${late.length} overdue</i>` : ''}</em></span>
   ${next ? `<span class="pnx"><small>Next</small><b>${esc(next.supplier)}</b><em>${money(owing(next))} · ${esc(dueLine(next))}</em></span>` : '<span class="pnx"><b>All paid up</b></span>'}${ic('arrowr')}</button></section>`;
  const at = h.indexOf('<section class="sec ptile"');
  return at >= 0 ? h.slice(0, at) + card + h.slice(at) : h + card;
}; }
{ const base = repText; repText = function () {
  const l = openP(ui.rOwn || 'All');
  return base() + (l.length ? `\n\n*Accounts payable*\nOwing: *${money(sum(l, owing))}* across ${l.length} bill${l.length === 1 ? '' : 's'}` + (l.filter(p => daysTo(p.due) < 0).length ? `\nOverdue: ${money(sum(l.filter(p => daysTo(p.due) < 0), owing))}` : '') : '');
}; }
if (typeof PAGE_TITLES !== 'undefined') PAGE_TITLES.payables = 'Accounts payable';
