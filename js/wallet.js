'use strict';
/* Wallet: bank cards shown as a stack of colour-coded cards. Each card is an account of kind
   'card' with bank, network, type, last 4 digits and expiry. Cards take their bank's colour, so
   every card from the same bank matches. "Load balance" tops a card up from another account,
   or from cash or someone else. Only the last 4 digits are kept: never a full number or CVV. */

const BANKS = ['CBZ Bank', 'Stanbic Bank', 'FBC Bank', 'Steward Bank', 'CABS', 'NMB Bank', 'ZB Bank', 'BancABC', 'First Capital Bank', 'Ecobank', 'Nedbank', 'POSB', 'Metbank', 'AFC Bank', 'InnBucks', 'EcoCash', 'OneMoney', 'Other'];
const NETS = ['Visa', 'Mastercard', 'ZimSwitch', 'American Express', 'UnionPay', 'Other'];
const CTYPES = [['debit', 'Debit card'], ['credit', 'Credit card'], ['prepaid', 'Prepaid card']];
const SWATCH = ['#c6f432', '#1f7a4d', '#0f5fb3', '#13284f', '#6a2fb8', '#c0174d', '#e2541b', '#f2b705', '#2a2f2a', '#8a6d3b', '#0f8b8d', '#b8bdb0'];
if (!INC.includes('Card load')) INC.splice(INC.indexOf('Other income'), 0, 'Card load');
if (typeof SHARED !== 'undefined' && !SHARED.includes('bankColors')) SHARED.push('bankColors');
ui.wBank = ui.wBank || 'All'; ui.wSel = ui.wSel || null;

const cards = () => S.accounts.filter(a => a.kind === 'card');
const bankOf = c => c.bank || 'My bank';
const bankColor = b => (S.set.bankColors || {})[b];
const cardColor = c => c.color || bankColor(bankOf(c)) || SWATCH[Math.abs([...bankOf(c)].reduce((h, ch) => h * 31 + ch.charCodeAt(0), 7)) % SWATCH.length];
function lum(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return (0.299 * r + 0.587 * g + 0.114 * b) / 255; }
const inkOn = hex => lum(hex) > 0.6 ? '#11160e' : '#ffffff';

function cardFace(c, big) {
  const col = cardColor(c), ink = inkOn(col), b = bal(c), lim = +c.limit || 0;
  return `<div class="wcard ${big ? 'wbig' : ''}" style="--wc:${col};--wi:${ink}">
   <div class="wtop"><b class="wbank">${esc(bankOf(c))}</b><span class="wtype">${esc((CTYPES.find(x => x[0] === c.ctype) || CTYPES[0])[1])}</span></div>
   <div class="wmid"><span class="wchip"></span><span class="wnfc"></span><span class="wbal"><small>${c.ctype === 'credit' ? 'Owing' : 'Balance'}</small><b class="num">${money(c.ctype === 'credit' ? Math.max(0, -b) : b)}</b>${c.ctype === 'credit' && lim ? `<small>Available ${money(lim + b)}</small>` : ''}</span></div>
   <div class="wbot"><span class="wnum">•••• ${esc(c.last4 || '0000')}</span><span class="wname">${esc(c.name)}<small>${esc(ownShort(c.owner))}${c.exp ? ' · ' + esc(c.exp) : ''}</small></span><b class="wnet">${esc(c.net || 'Visa')}</b></div></div>`;
}

function vWallet() {
  const all = cards(), banks = [...new Set(all.map(bankOf))].sort(), shown = all.filter(c => ui.wBank === 'All' || bankOf(c) === ui.wBank);
  if (ui.wSel && !shown.some(c => c.id === ui.wSel)) ui.wSel = null;
  const tot = sum(shown.filter(c => c.ctype !== 'credit'), bal), owe = sum(shown.filter(c => c.ctype === 'credit'), c => Math.max(0, -bal(c)));
  const sel = shown.find(c => c.id === ui.wSel);
  const rows = sel ? S.tx.filter(t => t.acc === sel.id || t.to === sel.id).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8) : [];
  return `<h1 class="vt">Wallet</h1>
  <section class="whero"><div><small>On your cards</small><b class="num">${money(tot)}</b>${owe ? `<em>Owing on credit cards ${money(owe)}</em>` : `<em>${shown.length} card${shown.length === 1 ? '' : 's'}${ui.wBank !== 'All' ? ' at ' + esc(ui.wBank) : ''}</em>`}</div>
   <div class="wacts"><button class="btn p sm2" data-act="newCard">${ic('plus')}Add card</button>${all.length ? `<button class="btn g sm2" data-act="loadCard">${ic('in')}Load balance</button>` : ''}</div></section>
  ${banks.length > 1 ? `<div class="chips">${['All', ...banks].map(b => `<button class="chip wbchip" data-wbank="${esc(b)}" aria-pressed="${ui.wBank === b}">${b === 'All' ? 'All banks' : `<i style="background:${esc(bankColor(b) || cardColor(all.find(c => bankOf(c) === b)))}"></i>${esc(b)}`}</button>`).join('')}</div>` : ''}
  ${sel ? `<div class="wopen"><button class="wslot sel" data-wcard="${sel.id}" aria-label="Put the card back" aria-expanded="true">${cardFace(sel, true)}</button></div>
   <section class="sec wdet"><div class="wbtns"><button class="btn p" data-loadcard="${sel.id}">${ic('in')}Load balance</button><button class="btn g" data-spendcard="${sel.id}">${ic('out')}Spend</button><button class="btn g" data-editcard="${sel.id}">${ic('edit')}Edit</button></div>
   <div class="sh"><h2>Recent on this card</h2></div><div class="card" style="padding:4px 16px">${rows.map(t => txRow(t)).join('') || '<p class="empty">Nothing on this card yet. Load a balance to start.</p>'}</div></section>
   ${shown.length > 1 ? `<section class="sec"><div class="sh"><h2>Other cards</h2><button class="link" data-wcard="${sel.id}">Close card</button></div><div class="wstack">${shown.filter(c => c.id !== sel.id).map(c => `<button class="wslot" data-wcard="${c.id}" aria-label="${esc(bankOf(c) + ' ' + c.name)}">${cardFace(c)}</button>`).join('')}</div></section>` : ''}`
  : shown.length ? `<div class="wstack">${shown.map(c => `<button class="wslot" data-wcard="${c.id}" aria-label="${esc(bankOf(c) + ' ' + c.name)}, balance ${esc(money(bal(c)))}" aria-expanded="false">${cardFace(c)}</button>`).join('')}</div>
   <p class="hint wtip">Tap a card to open it.</p>` :
   `<div class="wempty"><div class="wcard ghost" style="--wc:#c6f432;--wi:#11160e"><div class="wtop"><b class="wbank">Your bank</b></div><div class="wmid"><span class="wchip"></span></div><div class="wbot"><span class="wnum">•••• 0000</span></div></div><b>Add your first card</b><small>Pick the bank, the card type and its colour. Only the last 4 digits are saved.</small><button class="btn p" data-act="newCard">${ic('plus')}Add card</button></div>`}
  ${all.length ? `<section class="sec"><div class="sh"><h2>Bank colours</h2></div><div class="card wcols">${banks.map(b => `<div class="wcol"><span><i style="background:${esc(bankColor(b) || cardColor(all.find(c => bankOf(c) === b)))}"></i><b>${esc(b)}</b><small>${all.filter(c => bankOf(c) === b).length} card${all.filter(c => bankOf(c) === b).length === 1 ? '' : 's'}</small></span><span class="wsw">${SWATCH.map(s => `<button data-bcol="${esc(b)}|${s}" style="background:${s}" aria-label="${esc(b)} colour ${s}" aria-pressed="${(bankColor(b) || '') === s}"></button>`).join('')}</span></div>`).join('')}</div><p class="hint">Every card from the same bank uses its bank's colour.</p></section>` : ''}`;
}
VIEWS.wallet = vWallet;

function cardForm(c) {
  const n = !c; c = c || {name: '', bank: '', net: 'Visa', ctype: 'debit', last4: '', exp: '', owner: 'me', open: 0, limit: ''};
  const col0 = c.color || bankColor(c.bank) || '';
  open(n ? 'Add a card' : 'Edit card', `
   <div class="wprev" id="wprev">${cardFace({...c, id: '_', kind: 'card', bank: c.bank || 'Your bank', name: c.name || 'Card name', color: col0 || SWATCH[0]}, true)}</div>
   <label>Bank<input name="bank" list="wbanks" required maxlength="40" value="${esc(c.bank)}" placeholder="e.g. CBZ Bank" autocomplete="off"><datalist id="wbanks">${BANKS.map(b => `<option value="${esc(b)}">`).join('')}</datalist></label>
   <label>Name on the card or a nickname<input name="name" required maxlength="40" value="${esc(c.name)}" placeholder="e.g. Business Visa"></label>
   <div class="two"><label>Network<select name="net">${opt(NETS, c.net)}</select></label><label>Card type<select name="ctype">${opt(CTYPES, c.ctype)}</select></label></div>
   <div class="two"><label>Last 4 digits<input name="last4" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" required value="${esc(c.last4)}" placeholder="1234" autocomplete="off"></label><label>Expiry<input name="exp" maxlength="5" pattern="(0[1-9]|1[0-2])/[0-9]{2}" value="${esc(c.exp)}" placeholder="MM/YY" autocomplete="off"></label></div>
   <div class="two"><label>Belongs to<select name="owner">${ownOpts(c.owner)}</select></label><label>${n ? 'Balance now' : 'Opening balance'}<input name="open" type="number" step="0.01" inputmode="decimal" value="${c.open}"></label></div>
   <label id="wlim" ${c.ctype === 'credit' ? '' : 'hidden'}>Credit limit<input name="limit" type="number" step="0.01" inputmode="decimal" value="${c.limit || ''}" placeholder="Optional"></label>
   <p class="lbl">Colour</p><div class="wsw wswb">${SWATCH.map(s => `<button type="button" data-wcol="${s}" style="background:${s}" aria-label="Colour ${s}" aria-pressed="${col0 === s}"></button>`).join('')}</div>
   <input type="hidden" name="color" value="${esc(col0)}">
   <label class="chk"><input type="checkbox" name="allbank" checked> Use this colour for every ${esc(c.bank || 'bank')} card</label>
   <p class="hint">For your safety only the last 4 digits are saved. Never type a full card number, PIN or CVV into Money Book.${n ? '' : ` Current balance ${money(bal(c))}.`}</p>`, fd => {
    const last4 = (fd.last4 || '').replace(/\D/g, '');
    if (last4.length !== 4) { toast('Type only the last 4 digits'); return false; }
    const bank = fd.bank.trim(), color = fd.color || bankColor(bank) || '';
    const v = {name: fd.name.trim(), bank, net: fd.net, ctype: fd.ctype, last4, exp: fd.exp.trim(), owner: fd.owner, kind: 'card', open: +fd.open || 0, limit: fd.ctype === 'credit' ? (+fd.limit || 0) : 0};
    if (fd.allbank && color) { S.set.bankColors = {...(S.set.bankColors || {}), [bank]: color}; v.color = ''; } else v.color = color;
    if (n) { const id = uid(); S.accounts.push({id, ...v}); ui.wSel = id; toast('Card added to your wallet'); earn('tx'); } else Object.assign(c, v);
    ui.view = 'wallet';
  }, {del: n ? null : () => { if (S.tx.some(t => t.acc === c.id || t.to === c.id)) { toast('Move or delete its transactions first'); return; } remove('accounts', c.id, 'Card'); }, ok: n ? 'Add card' : 'Save'});
  const f = sheet.querySelector('#frm'), prev = () => {
    const d = Object.fromEntries(new FormData(f));
    $('#wprev').innerHTML = cardFace({id: '_', kind: 'card', open: +d.open || 0, name: d.name || 'Card name', bank: d.bank || 'Your bank', net: d.net, ctype: d.ctype, last4: (d.last4 || '').replace(/\D/g, '') || '0000', exp: d.exp, owner: d.owner, color: d.color || bankColor(d.bank) || SWATCH[0], limit: +d.limit || 0}, true);
    $('#wlim').hidden = d.ctype !== 'credit';
    const ab = f.querySelector('[name=allbank]'); if (ab) ab.parentElement.lastChild.textContent = ' Use this colour for every ' + (d.bank || 'bank') + ' card';
  };
  f.addEventListener('input', prev); f.addEventListener('change', prev);
  f.querySelectorAll('[data-wcol]').forEach(b => b.onclick = () => { f.color.value = b.dataset.wcol; f.querySelectorAll('[data-wcol]').forEach(x => x.setAttribute('aria-pressed', x === b)); prev(); });
  f.bank.addEventListener('change', () => { const bc = bankColor(f.bank.value.trim()); if (bc && !c.color) { f.color.value = bc; f.querySelectorAll('[data-wcol]').forEach(x => x.setAttribute('aria-pressed', x.dataset.wcol === bc)); prev(); } });
}

function loadForm(id) {
  const all = cards(); if (!all.length) return cardForm();
  const to = all.find(c => c.id === id) || all.find(c => c.id === ui.wSel) || all[0];
  const from = S.accounts.filter(a => a.id !== to.id);
  open('Load balance', `<input class="amtin" name="amount" type="number" inputmode="decimal" step="0.01" min="0.01" required placeholder="0.00" aria-label="Amount to load">
   <label>Card to load<select name="to">${opt(all.map(c => [c.id, bankOf(c) + ' · ' + c.name + ' •••• ' + (c.last4 || '')]), to.id)}</select></label>
   <label>Money comes from<select name="src">${opt([...from.map(a => [a.id, a.name + ' (' + money(bal(a)) + ')']), ['__ext', 'Cash or someone else']], from.find(a => a.kind === 'bank' && a.owner === to.owner)?.id || from[0]?.id || '__ext')}</select></label>
   <div class="two"><label>Date<input type="date" name="date" value="${td()}" required></label><label>Note<input name="note" maxlength="80" placeholder="Optional"></label></div>
   <p class="hint">Loading from one of your accounts is saved as a transfer. Loading from cash or someone else is saved as money in, marked Card load, and doesn't count as revenue.</p>`, fd => {
    const amt = +fd.amount, c = S.accounts.find(a => a.id === fd.to); if (!c || !(amt > 0)) return false;
    const note = fd.note.trim() || 'Card load: ' + bankOf(c) + ' •••• ' + c.last4;
    if (fd.src === '__ext') S.tx.push({id: uid(), type: 'in', amount: amt, date: fd.date, acc: c.id, cat: 'Card load', note});
    else S.tx.push({id: uid(), type: 'tr', amount: amt, date: fd.date, acc: fd.src, to: c.id, cat: 'Transfer', note});
    ui.view = 'wallet'; ui.wSel = c.id; toast(money(amt) + ' loaded onto ' + c.name); earn('tx');
  }, {ok: 'Load'});
}
ACT.newCard = () => cardForm();
ACT.loadCard = () => loadForm();
CLICK.unshift((b, d) => {
  if (d.wcard) { ui.wSel = ui.wSel === d.wcard ? null : d.wcard; render(); if (ui.wSel) setTimeout(() => document.querySelector('.wslot.sel')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'center'}), 60); return true; }
  if (d.wbank) { ui.wBank = d.wbank; ui.wSel = null; render(); return true; }
  if (d.loadcard) { loadForm(d.loadcard); return true; }
  if (d.editcard) { cardForm(S.accounts.find(a => a.id === d.editcard)); return true; }
  if (d.spendcard) { txForm(null, 'out'); const s = sheet.querySelector('[name=acc]'); if (s) s.value = d.spendcard; return true; }
  if (d.bcol) { const [bk, col] = d.bcol.split('|'); S.set.bankColors = {...(S.set.bankColors || {}), [bk]: col}; cards().filter(c => bankOf(c) === bk).forEach(c => c.color = ''); dirty = true; render(); return true; }
  if (d.editAcc) { const a = S.accounts.find(x => x.id === d.editAcc); if (a && a.kind === 'card') { cardForm(a); return true; } }
});

/* revenue targets leave card loads out */
if (typeof actuals === 'function') { const base = actuals; actuals = function (a, b) { const r = base(a, b); r.rev -= sum(S.tx.filter(t => t.type === 'in' && t.cat === 'Card load' && t.date >= a && t.date <= b), t => t.amount); return r; }; }

/* menu, home: cards on the dashboard show in their bank colour and a Wallet link */
MENU.splice(MENU.findIndex(m => m[0] === 'records') + 1, 0, ['wallet', 'Wallet', 'card']);
{ const base = fmDetail; fmDetail = function (k) { if (k !== 'wallet') return base(k); const c = cards(); return c.length ? c.length + ' card' + (c.length === 1 ? '' : 's') + ' · ' + money(sum(c.filter(x => x.ctype !== 'credit'), bal)) : 'Add your bank cards'; }; }
if (typeof PAGE_TITLES !== 'undefined') PAGE_TITLES.wallet = 'Wallet';
{ const base = VIEWS.home; VIEWS.home = () => {
  let h = base();
  h = h.replace('<h2>Accounts & cards</h2><button class="link" data-act="sendBal">Send balances</button>', '<h2>Accounts & cards</h2><span class="whl"><button class="link" data-go="wallet">Wallet</button><button class="link" data-act="sendBal">Share</button></span>');
  for (const c of cards()) { const col = cardColor(c); h = h.replace(`class="acc ${c.owner === 'biz' ? 'co' : ''}" data-edit-acc="${c.id}"`, `class="acc wacc" style="--wc:${col};--wi:${inkOn(col)}" data-edit-acc="${c.id}"`); }
  return h;
}; }
