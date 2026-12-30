'use strict';
/* Monthly targets for revenue, expenses, investments and savings (book-wide, shared with a
   joint book). Shown on the dashboard, in Insights (with a 6-month chart) and on Budgets & goals.
   How each actual is counted:
   - Revenue: deposits (money in), not transfers.
   - Expenses: money out, except the Savings and Investments categories.
   - Savings: transfers into a Savings account, money out marked Savings, and goal top-ups.
   - Investments: transfers into an Investment account and money out marked Investments. */

KIND.savings = 'Savings account'; KIND.invest = 'Investment account';
if (!OUTC.includes('Savings')) OUTC.splice(OUTC.indexOf('Other'), 0, 'Savings', 'Investments');
if (typeof SHARED !== 'undefined' && !SHARED.includes('targets')) SHARED.push('targets');

const TG = [
  {k: 'rev', name: 'Revenue', short: 'Revenue', up: true, hint: 'Money coming in'},
  {k: 'exp', name: 'Expenses', short: 'Expenses', up: false, hint: 'Spending, a limit to stay under'},
  {k: 'inv', name: 'Investments', short: 'Investing', up: true, hint: 'Put into investments'},
  {k: 'sav', name: 'Savings', short: 'Saving', up: true, hint: 'Put aside as savings'},
];
const tgt = () => S.set.targets || {};
const hasTargets = () => TG.some(m => +tgt()[m.k] > 0);
const accKind = id => (S.accounts.find(a => a.id === id) || {}).kind;

function actuals(a, b) {
  const r = {rev: 0, exp: 0, inv: 0, sav: 0};
  for (const t of S.tx) {
    if (t.date < a || t.date > b) continue;
    const v = +t.amount || 0;
    if (t.type === 'in') r.rev += v;
    else if (t.type === 'out') { if (t.cat === 'Savings') r.sav += v; else if (t.cat === 'Investments') r.inv += v; else r.exp += v; }
    else if (t.type === 'tr') { const k = accKind(t.to), f = accKind(t.acc); if (k === 'savings' && f !== 'savings') r.sav += v; else if (k === 'invest' && f !== 'invest') r.inv += v; }
  }
  for (const g of S.goals) for (const l of (g.log || [])) if (l.date >= a && l.date <= b) r.sav += +l.amount || 0;
  return r;
}
/* positive pct = above target */
const vsPct = (act, t) => t > 0 ? (act - t) / t * 100 : null;
const goodOf = (m, p) => p === null ? '' : Math.abs(p) < 0.5 || (m.up ? p >= 0 : p <= 0) ? 'good' : 'bad';
const pctTxt = p => p === null ? '' : Math.abs(p) < 0.5 ? 'On target' : `${Math.abs(Math.round(p))}% ${p > 0 ? 'above' : 'below'}`;
const pctShort = p => p === null ? '' : Math.abs(p) < 0.5 ? '0%' : `${p > 0 ? '+' : '−'}${Math.abs(Math.round(p))}%`;
const vsTxt = p => Math.abs(p) < 0.5 ? 'on target' : pctTxt(p) + ' target';

function monthSeries(k, n = 6, back = 0) {
  return Array.from({length: n}, (_, i) => { const off = back + n - 1 - i, [a, b, , s] = monthKey(off); return {s, v: actuals(a, b)[k], cur: off === 0}; });
}
/* little bar chart with a dashed target line and the % above/below over each bar */
function tgChart(m, back = 0, big = false) {
  const t = +tgt()[m.k] || 0, ser = monthSeries(m.k, 6, back), avg = sum(ser.filter(x => !x.cur), x => x.v) / Math.max(1, ser.filter(x => !x.cur).length);
  const max = Math.max(t, ...ser.map(x => x.v), 1) * 1.18;
  return `<div class="tgc ${big ? 'big' : ''}" role="img" aria-label="${esc(m.name)} for the last six months against the target">
   <div class="tgp">${t ? `<span class="tgl" style="bottom:${t / max * 100}%"><em>Target ${money(t)}</em></span>` : ''}${big && avg ? `<span class="tga" style="bottom:${avg / max * 100}%"><em>Avg ${money(avg)}</em></span>` : ''}
   ${ser.map(x => { const p = vsPct(x.v, t), g = goodOf(m, p); return `<div class="tgb"><b class="${g}">${big || x.cur ? esc(t ? pctShort(p) : '') : ''}</b><i class="${g} ${x.cur ? 'cur' : ''}" style="height:${x.v / max * 100}%"></i></div>`; }).join('')}</div>
   ${big ? `<div class="tgx">${ser.map(x => `<span>${esc(x.s)}${x.cur ? '*' : ''}</span>`).join('')}</div>` : ''}</div>`;
}
function tgTile(m, act, back) {
  const t = +tgt()[m.k] || 0, p = vsPct(act, t), g = goodOf(m, p);
  const cur = back === 0, now = new Date(), dim = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(), el = cur ? now.getDate() / dim : 1;
  const proj = cur ? act / el : act, pp = vsPct(proj, t), pg = goodOf(m, pp);
  return `<div class="tgt ${g}"><div class="tgh"><small>${esc(m.name)}</small>${t ? `<span class="tchip ${g}">${pctTxt(p)}</span>` : `<button class="link" data-act="setTargets">Set</button>`}</div>
   <b class="num">${money(act)}</b><em>${t ? `of ${money(t)} target` : esc(m.hint)}</em>
   ${t ? `<span class="tbar"><i class="${g}" style="width:${Math.min(100, act / t * 100)}%"></i>${cur ? `<u style="left:${el * 100}%" title="Where you should be today"></u>` : ''}</span>
   ${cur ? `<small class="tpace ${pg}">On pace for ${money(proj)} · ${vsTxt(pp)}</small>` : ''}` : ''}
   ${t ? tgChart(m, back) : ''}</div>`;
}
function targetsSection(back = 0, where = 'home') {
  const [a, b, label] = monthKey(back), act = actuals(a, b);
  if (!hasTargets()) return `<section class="sec"><div class="tgempty"><span>${ic('star')}</span><div><b>Set monthly targets</b><small>Revenue, expenses, investments and savings. See how far above or below you are each month.</small></div><button class="btn p sm2" data-act="setTargets">Set targets</button></div></section>`;
  return `<section class="sec"><div class="sh"><h2>${back ? esc(label) + ' targets' : 'Monthly targets'}</h2><button class="link" data-act="setTargets">Edit targets</button></div>
   ${where === 'home' && ui.own && ui.own !== 'All' ? '<p class="hint" style="margin:-6px 0 10px">Targets cover the whole book.</p>' : ''}
   <div class="tgg">${TG.map(m => tgTile(m, act[m.k], back)).join('')}</div></section>`;
}
function targetsChartSection() {
  if (!hasTargets()) return '';
  const k = ui.tgm || 'rev', m = TG.find(x => x.k === k), back = ui.im || 0;
  const ser = monthSeries(k, 6, back), t = +tgt()[k] || 0, done = ser.filter(x => !x.cur), avg = sum(done, x => x.v) / Math.max(1, done.length);
  const hits = done.filter(x => goodOf(m, vsPct(x.v, t)) === 'good').length;
  return `<section class="sec"><div class="sh"><h2>Against your targets</h2></div>
   <div class="seg">${TG.map(x => `<button data-tgm="${x.k}" aria-pressed="${x.k === k}">${x.short}</button>`).join('')}</div>
   <div class="card" style="padding:16px">${t ? tgChart(m, back, true) + `<p class="hint" style="margin:10px 0 0">${esc(m.name)} target ${money(t)} a month. ${done.length ? `Hit in ${hits} of the last ${done.length} full months. The average of those months is ${money(avg)}, ${vsTxt(vsPct(avg, t))}.` : ''} ${ser.some(x => x.cur) ? '* this month so far.' : ''}</p>` : `<p class="empty">No ${esc(m.name.toLowerCase())} target yet. <button class="link" data-act="setTargets">Set one</button></p>`}</div></section>`;
}

function targetsForm() {
  const t = tgt(), [a] = monthKey(1), [, , , ] = monthKey(1);
  const avg = k => { const s = [1, 2, 3].map(o => { const [x, y] = monthKey(o); return actuals(x, y)[k]; }); return sum(s, v => v) / 3; };
  open('Monthly targets', `<p class="hint" style="margin-top:0">Leave a box empty for no target. These are for the whole book, so a joint partner sees the same targets.</p>
   ${TG.map(m => `<label>${esc(m.name)} target a month<input name="${m.k}" type="number" inputmode="decimal" step="0.01" min="0" value="${+t[m.k] > 0 ? t[m.k] : ''}" placeholder="Last 3 months: ${money(avg(m.k))}"></label><p class="hint tgh2">${esc(m.hint)}${m.k === 'exp' ? '. Savings and Investments aren\'t counted as expenses.' : m.k === 'sav' ? ': transfers into a Savings account, expenses marked Savings, and goal top-ups.' : m.k === 'inv' ? ': transfers into an Investment account and expenses marked Investments.' : ': deposits, not transfers between your accounts.'}</p>`).join('')}`,
    fd => { const v = {}; TG.forEach(m => { const n = +fd[m.k]; if (n > 0) v[m.k] = Math.round(n * 100) / 100; }); S.set.targets = v; toast(Object.keys(v).length ? 'Targets saved' : 'Targets cleared'); }, {ok: 'Save targets'});
}
ACT.setTargets = targetsForm;

/* goal top-ups now keep a dated log so they count towards the savings target */
CLICK.unshift((b, d) => {
  if (d.tgm) { ui.tgm = d.tgm; render(); return true; }
  if (d.goalAdd) {
    const g = S.goals.find(x => x.id === d.goalAdd); if (!g) return true;
    open('Add to ' + g.name, `<input class="amtin" name="amount" type="number" step="0.01" required placeholder="0.00" aria-label="Amount"><p class="hint">Counts towards your monthly savings target.</p>`,
      fd => { const v = +fd.amount; g.saved = (+g.saved || 0) + v; (g.log = g.log || []).push({date: td(), amount: v}); toast('Goal updated'); }, {ok: 'Add'});
    return true;
  }
});

/* dashboard (after the balance card), Insights (with the chart) and Budgets & goals */
{ const base = VIEWS.home; VIEWS.home = () => { const h = base(), i = h.indexOf('<section class="hero"'), j = i >= 0 ? h.indexOf('</section>', i) : -1; return j >= 0 ? h.slice(0, j + 10) + targetsSection(0, 'home') + h.slice(j + 10) : targetsSection(0) + h; }; }
{ const base = VIEWS.insights; VIEWS.insights = () => { const h = base(), i = h.indexOf('<section class="sec"><div class="sh"><h2>Budget health'); const add = targetsSection(ui.im || 0, 'ins') + targetsChartSection(); return i >= 0 ? h.slice(0, i) + add + h.slice(i) : h + add; }; }
{ const base = VIEWS.plan; VIEWS.plan = () => { const h = base(), i = h.indexOf('</h1>'); return i >= 0 ? h.slice(0, i + 5) + targetsSection(0, 'plan') + h.slice(i + 5) : h; }; }
{ const base = repText; repText = function () {
  if (!hasTargets()) return base();
  const [a] = monthKey(0), act = actuals(a, td());
  return base() + '\n\n*Monthly targets (' + monthKey(0)[2] + ' so far)*\n' + TG.filter(m => +tgt()[m.k] > 0).map(m => `• ${m.name}: ${money(act[m.k])} of ${money(tgt()[m.k])} (${pctTxt(vsPct(act[m.k], +tgt()[m.k])).toLowerCase()})`).join('\n');
}; }
