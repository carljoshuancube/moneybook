'use strict';
/* App use and ratings.
   - While a member uses the app, a heartbeat tells the admin back end they're online (profiles.last_seen).
   - The admin asks everyone to rate the app from Backstage → Ratings; CUBE AI then pops up for each
     member who is using the app and hasn't answered, asking for 1–5 stars and an optional comment.
   - Backstage → Ratings shows the current average, the spread of stars, who is online now and each review. */

let RATE = {sum: null, prompt: null, shown: null, stars: 0};
const starRow = (n, big) => `<span class="stars ${big ? 'big' : ''}" aria-label="${n} out of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${n >= i ? 'on' : n >= i - 0.5 ? 'half' : ''}">★</i>`).join('')}</span>`;
const RLBL = ['', 'Poor', 'Could be better', 'Good', 'Very good', 'Excellent'];

/* ---------- member side ---------- */
let hbT = 0, rpT = 0;
function heartbeat() { if (MODE === 'real' && !document.hidden) rpc('heartbeat').catch(() => {}); clearTimeout(hbT); hbT = setTimeout(heartbeat, 60000); }
async function checkRatingPrompt() {
  clearTimeout(rpT); rpT = setTimeout(checkRatingPrompt, 60000);
  if (MODE !== 'real' || document.hidden) return;
  try {
    const p = await rpc('my_rating_prompt');
    if (!p || !p.id) return;
    let snooze = {}; try { snooze = JSON.parse(sessionStorage.getItem('mb-rate-later') || '{}'); } catch (e) {}
    if (snooze[p.id]) return;
    if (RATE.shown === p.id || $('#veil').classList.contains('on') || !$('#tour').hidden || !$('#bs').hidden) return;
    RATE.prompt = p; showRatePop(p);
  } catch (e) {}
}
function showRatePop(p) {
  RATE.shown = p.id; RATE.stars = 0;
  let el = $('#ratepop'); if (!el) { el = document.createElement('div'); el.id = 'ratepop'; el.className = 'ratepop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'rpq'); document.body.append(el); }
  const first = (PROFILE.name || '').split(' ')[0];
  el.innerHTML = `<div class="rpcard"><div class="rpbot">${cubeBot(96, 'wave')}</div>
   <small class="rpfrom">CUBE AI</small>
   <h2 id="rpq">${esc(p.question || `Hi${first ? ' ' + first : ''}! How is Money Book working for you so far?`)}</h2>
   <p class="rpsub">Tap the stars to rate your experience out of 5.</p>
   <div class="rpstars" role="radiogroup" aria-label="Rating out of 5">${[1, 2, 3, 4, 5].map(i => `<button type="button" role="radio" aria-checked="false" data-rstar="${i}" aria-label="${i} star${i > 1 ? 's' : ''}">★</button>`).join('')}</div>
   <b class="rplbl" id="rplbl">&nbsp;</b>
   <textarea id="rpcom" maxlength="1000" rows="3" placeholder="Anything you'd like to tell us? (optional)"></textarea>
   <div class="rpbtns"><button type="button" class="btn g" data-rlater>Not now</button><button type="button" class="btn p" data-rsend disabled>Send rating</button></div></div>`;
  el.hidden = false; document.body.classList.add('lock');
  setTimeout(() => el.querySelector('[data-rstar="5"]')?.focus(), 80);
}
function closeRatePop() { const el = $('#ratepop'); if (el) el.hidden = true; document.body.classList.remove('lock'); }
function paintStars(n) {
  document.querySelectorAll('#ratepop [data-rstar]').forEach(b => { const on = +b.dataset.rstar <= n; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(+b.dataset.rstar === n)); });
  const l = $('#rplbl'); if (l) l.textContent = n ? RLBL[n] : '\u00a0';
  const s = $('#ratepop [data-rsend]'); if (s) s.disabled = !n;
}
async function sendRating() {
  const n = RATE.stars; if (!n) return;
  const b = $('#ratepop [data-rsend]'); b.disabled = true;
  const req = RATE.prompt ? RATE.prompt.id : 'general', comment = ($('#rpcom')?.value || '').trim();
  try {
    if (MODE === 'real') await db('ratings?on_conflict=user_id,req', {method: 'POST', body: {req, stars: n, comment}, prefer: 'resolution=merge-duplicates,return=minimal'});
    const card = $('#ratepop .rpcard');
    card.innerHTML = `<div class="rpbot happy">${cubeBot(110)}</div><h2>Thank you${PROFILE.name ? ', ' + esc(PROFILE.name.split(' ')[0]) : ''}! 🎉</h2>${starRow(n, true)}<p class="rpsub">${n >= 4 ? "We're so glad you like it." : "Thanks for being honest. We'll use this to make Money Book better."}</p><button type="button" class="btn p" data-rclose>Close</button>`;
    card.querySelector('[data-rclose]').focus();
    RATE.prompt = null; setTimeout(closeRatePop, 4000);
  } catch (e) { b.disabled = false; toast(friendly(e)); }
}
document.addEventListener('click', e => {
  const b = e.target.closest('#ratepop button'); if (!b) return;
  if (b.dataset.rstar) { RATE.stars = +b.dataset.rstar; paintStars(RATE.stars); }
  else if ('rlater' in b.dataset) { try { const s = JSON.parse(sessionStorage.getItem('mb-rate-later') || '{}'); if (RATE.prompt) s[RATE.prompt.id] = 1; sessionStorage.setItem('mb-rate-later', JSON.stringify(s)); } catch (x) {} closeRatePop(); }
  else if ('rsend' in b.dataset) sendRating();
  else if ('rclose' in b.dataset) closeRatePop();
});
document.addEventListener('keydown', e => {
  const el = $('#ratepop'); if (!el || el.hidden) return;
  if (e.key === 'Escape') { closeRatePop(); return; }
  if (/^[1-5]$/.test(e.key) && document.activeElement?.id !== 'rpcom') { RATE.stars = +e.key; paintStars(RATE.stars); }
});
ACT.rateApp = () => { close(); showRatePop(RATE.prompt || {id: 'general', question: ''}); };
document.addEventListener('visibilitychange', () => { if (!document.hidden && MODE === 'real') heartbeat(); });

/* ---------- admin side: Backstage → Ratings ---------- */
async function loadRatings(paint) {
  try { RATE.sum = await rpc('rating_summary'); } catch (e) { toast(friendly(e)); }
  if (paint && !$('#bs').hidden) paintBS();
}
function ratingsHTML() {
  const s = RATE.sum;
  if (!s) { loadRatings(true); return '<p class="empty">Loading…</p>'; }
  const avg = +s.avg || 0, cnt = +s.count || 0, dist = s.dist || {}, mx = Math.max(1, ...[1, 2, 3, 4, 5].map(i => +dist[i] || 0)), r = s.request;
  const ago = t => { const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 1 ? 'now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' days ago'; };
  return `<div class="rgrid">
   <div class="card rbig"><small>Current app rating</small><b class="num">${cnt ? avg.toFixed(1) : '—'}<span>/5</span></b>${starRow(avg, true)}<em>${cnt ? `From ${cnt} member${cnt === 1 ? '' : 's'}` : 'No ratings yet'}</em>
    <div class="rdist">${[5, 4, 3, 2, 1].map(i => `<div><span>${i}★</span><span class="rbar"><i style="width:${(+dist[i] || 0) / mx * 100}%"></i></span><b>${+dist[i] || 0}</b></div>`).join('')}</div></div>
   <div class="card ronline"><div class="sh"><h2><i class="live"></i>Using the app now</h2><button class="link" data-rrefresh>Refresh</button></div>
    ${(s.online || []).map(o => `<div class="ron"><span class="pav">${o.photo ? `<img src="${esc(o.photo)}" alt="">` : esc((o.name || '?')[0])}</span><span><b>${esc(o.name || o.email)}</b><small>${esc(o.email || '')} · active ${esc(ago(o.seen))}</small></span></div>`).join('') || '<p class="empty">Nobody is in the app right now.</p>'}
    <div class="rkpi"><div><b>${+s.today || 0}</b><small>used it today</small></div><div><b>${+s.week || 0}</b><small>this week</small></div><div><b>${+s.members || 0}</b><small>members</small></div></div></div>
  </div>
  <div class="card rask"><div class="rbotl">${cubeBot(64, 'wave')}</div><div class="raskf">
   <b>Ask everyone to rate the app</b><small>CUBE AI pops up with 5 stars for every member while they're using Money Book, until they answer.${r ? ` Current request: ${+r.answers || 0} of ${+s.members || 0} members answered, sent ${esc(ago(r.at))}.` : ''}</small>
   <input id="rq" maxlength="200" placeholder="Question (optional), e.g. How is Money Book working for you so far?">
   <label class="chk"><input type="checkbox" id="rpush" checked> Also send a push notification</label>
   <div class="cta" style="margin:4px 0 0"><button class="btn p" data-rask>${ic('star')}${r ? 'Ask again' : 'Ask for ratings'}</button>${r ? '<button class="btn g" data-rstop>Stop asking</button>' : ''}</div></div></div>
  <div class="card rlist"><div class="sh"><h2>What members say</h2></div>
   ${(s.recent || []).map(x => `<div class="rrev"><div><b>${esc(x.name || x.email || 'Member')}</b>${starRow(+x.stars)}<small>${esc(new Date(x.at).toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}))}</small></div>${x.comment ? `<p>${esc(x.comment)}</p>` : ''}</div>`).join('') || '<p class="empty">Ratings will show here.</p>'}</div>`;
}
async function askRatings() {
  const q = ($('#rq')?.value || '').trim(), push = $('#rpush')?.checked;
  try {
    const old = RATE.sum && RATE.sum.request;
    if (old) await db('rating_requests?id=eq.' + old.id, {method: 'PATCH', body: {active: false}, prefer: 'return=minimal'});
    const [row] = await db('rating_requests', {method: 'POST', body: {question: q}, prefer: 'return=representation'});
    toast('CUBE AI will ask every member for a rating');
    if (push) {
      await jwt();
      const r = await fetch('/api/push', {method: 'POST', headers: {'content-type': 'application/json', authorization: 'Bearer ' + JWT}, body: JSON.stringify({title: 'CUBE AI · Rate Money Book ⭐', body: q || 'How is Money Book working for you so far? Open the app to rate it out of 5.', id: 'rate-' + row.id})});
      const j = await r.json().catch(() => ({})); if (r.ok) toast(`Asked everyone · push sent to ${j.sent} of ${j.total} device${j.total === 1 ? '' : 's'}`);
    }
    loadRatings(true);
  } catch (e) { toast(friendly(e)); }
}
async function stopAsking() { const r = RATE.sum && RATE.sum.request; if (!r) return; try { await db('rating_requests?id=eq.' + r.id, {method: 'PATCH', body: {active: false}, prefer: 'return=minimal'}); toast('Stopped asking'); loadRatings(true); } catch (e) { toast(friendly(e)); } }
CLICK.unshift((b, d) => {
  if ('rask' in d) { askRatings(); return true; }
  if ('rstop' in d) { stopAsking(); return true; }
  if ('rrefresh' in d) { loadRatings(true); return true; }
});
{ const base = paintBS; paintBS = function () {
    base();
    const nav = $('#bs .bsc'), ap = nav && (nav.querySelector('[data-bscat=approve]') || nav.querySelector('[data-bscat=dash]'));
    if (ap && !nav.querySelector('[data-bscat=ratings]')) ap.insertAdjacentHTML('afterend', `<button data-bscat="ratings" aria-current="${BS.cat === 'ratings'}">Ratings<em>${RATE.sum && RATE.sum.count ? (+RATE.sum.avg).toFixed(1) + '★' : ''}</em></button>`);
    const main = $('#bs .bsm.wide');
    if (BS.cat === 'ratings' && main) main.innerHTML = `<h2 class="bsh2">Ratings and app use</h2>` + ratingsHTML();
    else if (BS.cat === 'dash' && main && RATE.sum) {
      const k = main.querySelector('.kpis'); const s = RATE.sum;
      if (k && !main.querySelector('.rdash')) k.insertAdjacentHTML('beforebegin', `<button class="card rdash" data-bscat="ratings"><span><small>App rating</small><b class="num">${s.count ? (+s.avg).toFixed(1) : '—'}<span>/5</span></b>${starRow(+s.avg || 0)}</span><span><small>Using the app now</small><b class="num"><i class="live"></i>${(s.online || []).length}</b><em>${+s.today || 0} today</em></span>${ic('arrowr')}</button>`);
    }
    if (BS.cat === 'dash' && !RATE.sum && ISADMIN) loadRatings(true);
  }; }
/* refresh the admin view every 30 s while it's open */
setInterval(() => { if (ISADMIN && !$('#bs').hidden && ['ratings', 'dash'].includes(BS.cat) && !document.hidden) loadRatings(true); }, 30000);

/* menu: anyone can rate the app at any time */
{ const base = renderMenu; const neo = function () {
    base(); const fm = $('#fm'), tour = fm && fm.querySelector('[data-act=tour]');
    if (tour && MODE === 'real' && !fm.querySelector('[data-act=rateApp]')) tour.insertAdjacentHTML('afterend', `<button class="fmi" data-act="rateApp" aria-label="Rate Money Book"><span class="fic">${ic('star')}</span><span class="fl"><b>Rate Money Book</b><small>Out of 5 stars</small></span></button>`);
  };
  const i = AFTER.indexOf(base); if (i >= 0) AFTER[i] = neo; renderMenu = neo; }

/* start once the member is in the app */
let rateBooted = false;
AFTER.push(() => { if (MODE === 'real' && !rateBooted) { rateBooted = true; heartbeat(); setTimeout(checkRatingPrompt, 20000); } });
