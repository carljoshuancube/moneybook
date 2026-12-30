'use strict';
/* Cash in the Wallet: cash accounts (kind 'cash') with their own currency, shown as banknotes.
   Each cash account has a currency (ccy) and, when that differs from the book's main currency, a rate
   (how much of the main currency one unit is worth). Balances are kept in the main currency like every
   other account, so totals stay right; the note shows the amount in its own currency (balance ÷ rate).
   "Count cash" writes the amount you have now and records the difference as a Cash count entry.
   The notes are an original Money Book design, not a copy of any real banknote. */

const CURS = [
  ['USD', 'US dollar', '$', '#2f6b3a'], ['ZWG', 'Zimbabwe Gold (ZiG)', 'ZiG', '#a2711c'], ['ZAR', 'South African rand', 'R', '#1f5f8b'],
  ['BWP', 'Botswana pula', 'P', '#21808f'], ['ZMW', 'Zambian kwacha', 'K', '#a3461f'], ['GBP', 'British pound', '£', '#6a2f6f'],
  ['EUR', 'Euro', '€', '#2c3e8f'], ['CNY', 'Chinese yuan', '¥', '#a8263a'], ['MZN', 'Mozambican metical', 'MT', '#5e6b1f'], ['NGN', 'Nigerian naira', '₦', '#2a7d5a'],
];
const curOf = c => CURS.find(x => x[0] === c) || [c || 'USD', c || 'US dollar', c || '$', '#3d4a36'];
const mainCur = () => S.set.cur || 'USD';
const cashes = () => S.accounts.filter(a => a.kind === 'cash');
const ccyOf = a => a.ccy || mainCur();
const rateOf = a => ccyOf(a) === mainCur() ? 1 : (+a.rate || 1);
const native = a => bal(a) / rateOf(a);
const fmtCcy = (v, c) => { const s = curOf(c)[2], n = (+v || 0).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2}); return (v < 0 ? '−' : '') + s + (s.length > 1 ? ' ' : '') + n.replace('-', ''); };
if (!INC.includes('Cash count')) INC.splice(INC.indexOf('Other income'), 0, 'Cash count');
if (!OUTC.includes('Cash count')) OUTC.splice(OUTC.indexOf('Other'), 0, 'Cash count');
ui.cSel = ui.cSel || null;

/* the banknote: an original design with guilloche lines, a rosette, corner marks and the amount */
function noteFace(a, big) {
  const [code, name, sym, col] = curOf(ccyOf(a)), amt = a._amt ?? native(a), id = 'n' + String(a.id).replace(/\W/g, '');
  return `<div class="note ${big ? 'nbig' : ''}" style="--nc:${col}">
   <svg class="nguil" viewBox="0 0 320 150" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="${id}p" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 7q3.5-7 7 0t7 0" fill="none" stroke="currentColor" stroke-width=".6"/></pattern></defs>
    <rect width="320" height="150" fill="url(#${id}p)" opacity=".35"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M0 ${30 + i * 18}C80 ${10 + i * 18} 160 ${50 + i * 18} 320 ${22 + i * 18}" fill="none" stroke="currentColor" stroke-width=".7" opacity=".35"/>`).join('')}
   </svg>
   <span class="nros" aria-hidden="true"><svg viewBox="0 0 100 100">${Array.from({length: 12}, (_, i) => `<ellipse cx="50" cy="50" rx="44" ry="15" transform="rotate(${i * 15} 50 50)" fill="none" stroke="currentColor" stroke-width="1.1"/>`).join('')}<circle cx="50" cy="50" r="13" fill="currentColor" opacity=".25"/><text x="50" y="56" text-anchor="middle" font-size="16" font-weight="800" fill="currentColor">${esc(sym)}</text></svg></span>
   <b class="ncorner tl">${esc(sym)}</b><b class="ncorner br">${esc(sym)}</b>
   <span class="ntop"><b>${esc(a.name)}</b><small>${esc(name)} · ${esc(code)}</small></span>
   <span class="namt"><small>Cash on hand</small><b class="num">${esc(fmtCcy(amt, code))}</b>${code !== mainCur() ? `<em>≈ ${money(amt * rateOf(a))}</em>` : ''}</span>
   <span class="nfoot"><span>${esc(ownShort(a.owner))}</span><span class="nmb">MONEY BOOK · CASH</span></span></div>`;
}

function cashSection() {
  const all = cashes().filter(a => ui.wBank === 'All' || true), sel = all.find(a => a.id === ui.cSel);
  const tot = sum(all, bal), byCur = [...new Set(all.map(ccyOf))].map(c => [c, sum(all.filter(a => ccyOf(a) === c), native)]);
  return `<section class="sec cashsec"><div class="sh"><h2>Cash</h2><button class="link" data-act="newCash">${ic('plus')}Add cash</button></div>
   ${all.length ? `<div class="cashsum"><div><small>Cash in ${esc(mainCur())}</small><b class="num">${money(tot)}</b></div><div class="cchips">${byCur.map(([c, v]) => `<span style="--nc:${curOf(c)[3]}"><i></i>${esc(fmtCcy(v, c))}</span>`).join('')}</div></div>` : ''}
   ${sel ? `<div class="nopen"><button class="nslot sel" data-csel="${sel.id}" aria-label="Put the note back">${noteFace(sel, true)}</button>
     <div class="wbtns"><button class="btn p" data-ccount="${sel.id}">${ic('edit')}Count cash</button><button class="btn g" data-cadd="${sel.id}">${ic('in')}Add</button><button class="btn g" data-cspend="${sel.id}">${ic('out')}Spend</button></div>
     <button class="link nedit" data-cedit="${sel.id}">Edit name, currency or rate</button></div>` : ''}
   ${all.length ? `<div class="nstack">${all.filter(a => a.id !== ui.cSel).map((a, i) => `<button class="nslot" data-csel="${a.id}" style="--r:${(i % 3 - 1) * 2.2}deg" aria-label="${esc(a.name)}, ${esc(fmtCcy(native(a), ccyOf(a)))}">${noteFace(a)}</button>`).join('')}</div>` :
     `<div class="wempty"><div class="note ghost" style="--nc:#2f6b3a"><span class="ntop"><b>Cash</b><small>Pick a currency</small></span><span class="namt"><b class="num">$0.00</b></span></div><b>Add your cash</b><small>Purse, safe or cash box, in any currency. Just write how much you have.</small><button class="btn p" data-act="newCash">${ic('plus')}Add cash</button></div>`}
  </section>`;
}

function cashForm(a) {
  const n = !a; a = a || {name: '', ccy: mainCur(), rate: '', owner: 'me', open: 0};
  const amt0 = n ? '' : +native(a).toFixed(2);
  open(n ? 'Add cash' : 'Edit cash', `
   <div class="nprev" id="nprev">${noteFace({...a, id: '_prev', name: a.name || 'My cash', open: 0}, true)}</div>
   <label>Name<input name="name" required maxlength="40" value="${esc(a.name)}" placeholder="e.g. Purse, Home safe, Event cash box"></label>
   <div class="two"><label>Currency<select name="ccy">${opt(CURS.map(c => [c[0], c[0] + ' · ' + c[1]]), ccyOf(a))}</select></label><label>Belongs to<select name="owner">${ownOpts(a.owner)}</select></label></div>
   <label id="crate"><span>1 <b id="crc">${esc(ccyOf(a))}</b> is worth this many ${esc(mainCur())}</span><input name="rate" type="number" step="0.000001" min="0" inputmode="decimal" value="${a.rate || ''}" placeholder="e.g. 0.037"></label>
   ${n ? `<label>How much cash is there now?<input name="amount" type="number" step="0.01" inputmode="decimal" value="" placeholder="0.00"></label>` : `<p class="hint">Cash now: ${esc(fmtCcy(amt0, ccyOf(a)))}. Use Count cash to change the amount.</p>`}
   <p class="hint">Totals across the app are in ${esc(mainCur())}. Cash in another currency is converted with your rate.</p>`, fd => {
    const ccy = fd.ccy, rate = ccy === mainCur() ? 1 : +fd.rate;
    if (ccy !== mainCur() && !(rate > 0)) { toast('Add the exchange rate for ' + ccy); return false; }
    const v = {name: fd.name.trim(), ccy, rate, owner: fd.owner, kind: 'cash'};
    if (n) { const amt = +fd.amount || 0, id = uid(); S.accounts.push({id, ...v, open: Math.round(amt * rate * 100) / 100}); ui.cSel = id; toast('Cash added to your wallet'); earn('tx'); }
    else {
      const before = native(a), oldRate = rateOf(a); Object.assign(a, v);
      if (Math.abs(oldRate - rateOf(a)) > 1e-9) { const diff = Math.round((before * rateOf(a) - bal(a)) * 100) / 100; if (Math.abs(diff) >= 0.01) S.tx.push({id: uid(), type: diff > 0 ? 'in' : 'out', amount: Math.abs(diff), date: td(), acc: a.id, cat: 'Cash count', note: 'New rate for ' + a.name + ': 1 ' + a.ccy + ' = ' + rateOf(a) + ' ' + mainCur()}); }
    }
    ui.view = 'wallet';
  }, {del: n ? null : () => { if (S.tx.some(t => t.acc === a.id || t.to === a.id)) { toast('Move or delete its transactions first'); return; } remove('accounts', a.id, 'Cash'); }, ok: n ? 'Add cash' : 'Save'});
  const f = sheet.querySelector('#frm'), prev = () => {
    const d = Object.fromEntries(new FormData(f)), r = d.ccy === mainCur() ? 1 : (+d.rate || 1);
    $('#crate').hidden = d.ccy === mainCur(); $('#crc').textContent = d.ccy;
    const amt = n ? (+d.amount || 0) : native(a);
    $('#nprev').innerHTML = noteFace({id: '_prev', name: d.name || 'My cash', ccy: d.ccy, rate: r, owner: d.owner, kind: 'cash', open: 0, _amt: amt}, true);
  };
  f.addEventListener('input', prev); f.addEventListener('change', prev); prev();
}

/* count, add or spend in the note's own currency; saved in the main currency */
function cashMove(a, kind) {
  const c = ccyOf(a), r = rateOf(a), now = native(a);
  const t = {count: 'Count cash', add: 'Add cash', spend: 'Spend cash'}[kind];
  open(t + ' · ' + a.name, `<p class="hint" style="margin-top:0">${kind === 'count' ? `Write how much ${esc(c)} is in ${esc(a.name)} right now. The app records the difference.` : `Amount in ${esc(c)}.`} Now: <b>${esc(fmtCcy(now, c))}</b></p>
   <input class="amtin" name="amount" type="number" inputmode="decimal" step="0.01" min="0" required placeholder="0.00" aria-label="Amount in ${esc(c)}">
   ${kind !== 'count' ? `<label>Category<select name="cat">${opt(kind === 'add' ? inCats() : outCats(), kind === 'add' ? 'Other income' : 'Groceries')}</select></label>${otherRow}<label>Note<input name="note" maxlength="80" placeholder="Optional"></label>` : ''}
   <label>Date<input type="date" name="date" value="${td()}" required></label>
   ${c !== mainCur() ? `<p class="hint">Saved in ${esc(mainCur())} at 1 ${esc(c)} = ${r} ${esc(mainCur())}.</p>` : ''}`, fd => {
    const v = +fd.amount; if (!(v >= 0)) return false;
    if (kind === 'count') {
      const diff = Math.round((v - now) * r * 100) / 100;
      if (Math.abs(diff) < 0.01) { toast('That matches what the app already has'); return; }
      S.tx.push({id: uid(), type: diff > 0 ? 'in' : 'out', amount: Math.abs(diff), date: fd.date, acc: a.id, cat: 'Cash count', note: `Cash count: ${fmtCcy(v, c)} in ${a.name}`});
      toast('Cash count saved: ' + fmtCcy(v, c));
    } else {
      const cat = pickCat(fd, kind === 'add' ? 'in' : 'out'); if (!cat) return false;
      if (!(v > 0)) return false;
      S.tx.push({id: uid(), type: kind === 'add' ? 'in' : 'out', amount: Math.round(v * r * 100) / 100, date: fd.date, acc: a.id, cat, note: (fd.note.trim() || a.name) + (c !== mainCur() ? ` (${fmtCcy(v, c)})` : '')});
      earn('tx'); toast((kind === 'add' ? 'Added ' : 'Spent ') + fmtCcy(v, c));
    }
    ui.view = 'wallet'; ui.cSel = a.id;
  }, {ok: kind === 'count' ? 'Save count' : t});
  wireOther();
}

ACT.newCash = () => cashForm();
CLICK.unshift((b, d) => {
  if (d.csel) { ui.cSel = ui.cSel === d.csel ? null : d.csel; render(); if (ui.cSel) setTimeout(() => document.querySelector('.nopen')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center'}), 60); return true; }
  const A = id => S.accounts.find(x => x.id === id);
  if (d.ccount) { cashMove(A(d.ccount), 'count'); return true; }
  if (d.cadd) { cashMove(A(d.cadd), 'add'); return true; }
  if (d.cspend) { cashMove(A(d.cspend), 'spend'); return true; }
  if (d.cedit) { cashForm(A(d.cedit)); return true; }
  if (d.editAcc) { const a = A(d.editAcc); if (a && a.kind === 'cash') { ui.view = 'wallet'; ui.cSel = a.id; render(); scrollTo(0, 0); setTimeout(() => document.querySelector('.nopen')?.scrollIntoView({block: 'center'}), 80); return true; } }
});

/* the Wallet page gets a Cash section under the cards; the dashboard shows cash as notes' colours */
{ const base = VIEWS.wallet; VIEWS.wallet = () => {
  let h = base();
  const i = h.indexOf('<section class="sec"><div class="sh"><h2>Bank colours</h2>');
  return i >= 0 ? h.slice(0, i) + cashSection() + h.slice(i) : h + cashSection();
}; }
{ const base = VIEWS.home; VIEWS.home = () => {
  let h = base();
  for (const a of cashes()) { const col = curOf(ccyOf(a))[3]; h = h.replace(`class="acc ${a.owner === 'biz' ? 'co' : ''}" data-edit-acc="${a.id}"`, `class="acc wacc cashacc" style="--wc:${col};--wi:#fff" data-edit-acc="${a.id}"`); }
  return h;
}; }
{ const base = fmDetail; fmDetail = function (k) { if (k !== 'wallet') return base(k); const c = cards(), m = cashes(); return (c.length ? c.length + ' card' + (c.length === 1 ? '' : 's') : 'No cards') + (m.length ? ' · ' + m.length + ' cash' : '') + ' · ' + money(sum(c.filter(x => x.ctype !== 'credit'), bal) + sum(m, bal)); }; }
