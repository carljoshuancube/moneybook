'use strict';
/* Inbox: chat between members of a joint book, and CUBE AI news from the admin
   (with push notifications to members who turn them on). */

const PUSH_PUB = 'BMMARbgO5fe6yFfty3b0-GKoC8U4T5jZ0VbQQav11QIi-A0FsYAKxY2AaJHzI-v5LauarXktN2L6oukoGTnf-P0';
const EMOJI = '😀 😂 😊 😍 🥰 😎 🤔 😅 😢 😮 🙏 👍 👏 🙌 💪 🤝 ❤️ 🔥 ✨ 🎉 🎁 💰 💵 💳 🪙 📈 📉 🧾 📅 ⏰ ✅ ❌ 🏠 🚗 🛒 🍲 ☕ 🍰 ⛽ 💡 📱 🎓 ⛪ 🌍'.split(' ');

/* CUBE AI, the friendly robot: green, black and white, gently animated */
function cubeBot(size = 44, cls = '') {
  return `<svg class="cubebot ${cls}" width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="CUBE AI robot">
  <g class="cb-all">
   <line x1="32" y1="11" x2="32" y2="5" stroke="#11160e" stroke-width="2.6" stroke-linecap="round"/>
   <circle class="cb-bulb" cx="32" cy="5" r="3.4" fill="#c6f432" stroke="#11160e" stroke-width="2"/>
   <rect x="5.5" y="22" width="6" height="12" rx="3" fill="#11160e"/><rect x="52.5" y="22" width="6" height="12" rx="3" fill="#11160e"/>
   <rect x="9" y="10.5" width="46" height="35" rx="13" fill="#c6f432" stroke="#11160e" stroke-width="2.6"/>
   <rect x="15" y="17" width="34" height="21" rx="9" fill="#11160e"/>
   <g class="cb-eyes"><ellipse cx="25" cy="26.5" rx="3.6" ry="4.4" fill="#fff"/><ellipse cx="39" cy="26.5" rx="3.6" ry="4.4" fill="#fff"/>
   <circle cx="26" cy="25.4" r="1.2" fill="#11160e"/><circle cx="40" cy="25.4" r="1.2" fill="#11160e"/></g>
   <path d="M27.5 32.2q4.5 3.6 9 0" fill="none" stroke="#c6f432" stroke-width="2.2" stroke-linecap="round"/>
   <circle cx="19.5" cy="33" r="1.8" fill="#c6f432" opacity=".55"/><circle cx="44.5" cy="33" r="1.8" fill="#c6f432" opacity=".55"/>
   <rect x="19" y="46" width="26" height="13" rx="6" fill="#fff" stroke="#11160e" stroke-width="2.6"/>
   <circle class="cb-heart" cx="32" cy="52.5" r="2.6" fill="#c6f432" stroke="#11160e" stroke-width="1.4"/>
   <g class="cb-arm"><path d="M45 50l6-5" stroke="#11160e" stroke-width="2.6" stroke-linecap="round"/><circle cx="52" cy="44" r="2.6" fill="#fff" stroke="#11160e" stroke-width="2"/></g>
  </g></svg>`;
}

let ANN = [], MSGS = [], inboxT = 0, inboxOn = false, pushState = 'unknown', emojiOpen = false;
ui.thread = ui.thread || null;
const seenKey = () => 'mb-seen-' + (MODE === 'demo' ? 'demo' : (USER && USER.id) || 'x');
const seenAll = () => { try { return JSON.parse(localStorage.getItem(seenKey()) || '{}'); } catch (e) { return {}; } };
const markSeen = (k, t) => { try { const s = seenAll(); if (!s[k] || s[k] < t) { s[k] = t; localStorage.setItem(seenKey(), JSON.stringify(s)); } } catch (e) {} };
const meId = () => MODE === 'demo' ? 'demo-rudo' : (USER && USER.id);

/* threads: CUBE AI first, then each joint book */
function threads() {
  const s = seenAll(), out = [];
  const lastA = ANN[0];
  out.push({id: 'cube', name: 'CUBE AI', sub: 'News about Money Book', last: lastA ? (lastA.title ? lastA.title + ': ' : '') + lastA.body : 'Updates about the app will show here.', at: lastA ? lastA.created_at : '',
    unread: ANN.filter(a => a.created_at > (s.cube || '')).length});
  const books = MODE === 'demo' ? [{id: 'demo-joint', name: 'Moyo household'}] : BOOKS.filter(b => !b.mine || (BOOK && b.id === BOOK.id && PEOPLE.length > 1) || MSGS.some(m => m.book_id === b.id));
  for (const b of books) {
    const ms = MSGS.filter(m => m.book_id === b.id), l = ms[ms.length - 1];
    const others = b.id === (BOOK && BOOK.id) || MODE === 'demo' ? PEOPLE.filter(p => (p.email || '').toLowerCase() !== (PROFILE.email || '').toLowerCase()).map(p => p.name) : [];
    out.push({id: b.id, name: others.length ? others.join(', ') : (b.name || 'Joint book'), sub: b.name && others.length ? b.name : 'Joint book chat',
      last: l ? (l.sender === meId() ? 'You: ' : '') + l.body : 'Say hello 👋', at: l ? l.created_at : '', unread: ms.filter(m => m.sender !== meId() && m.created_at > (s[b.id] || '')).length});
  }
  return out;
}
const unreadAll = () => threads().reduce((n, t) => n + t.unread, 0);
const tShort = t => { if (!t) return ''; const d = new Date(t), n = new Date(); return d.toDateString() === n.toDateString() ? d.toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}) : d.toLocaleDateString('en-GB', {day: 'numeric', month: 'short'}); };
const dayLbl = t => { const d = new Date(t), n = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === n.toDateString() ? 'Today' : d.toDateString() === y.toDateString() ? 'Yesterday' : d.toLocaleDateString('en-GB', {weekday: 'short', day: 'numeric', month: 'short'}); };
const linkify = s => esc(s).replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/\n/g, '<br>');
const initials = n => esc(((n || '?').trim()[0] || '?').toUpperCase());

/* ---------- data ---------- */
async function loadInbox() {
  if (MODE === 'demo') { if (!ANN.length) demoInbox(); return paintInboxBadge(); }
  if (MODE !== 'real') return;
  try {
    const [a, m] = await Promise.all([
      db('announcements?select=id,title,body,created_at&order=created_at.desc&limit=60'),
      BOOKS.length ? db('messages?select=id,book_id,sender,sender_name,body,created_at&book_id=in.(' + BOOKS.map(b => b.id).join(',') + ')&order=created_at.desc&limit=400') : []]);
    const newA = a.filter(x => !ANN.some(y => y.id === x.id)), newM = m.filter(x => !MSGS.some(y => y.id === x.id) && x.sender !== meId());
    const first = !inboxOn; inboxOn = true;
    ANN = a; MSGS = m.slice().reverse();
    if (!first) {
      const n = newA[0] || newM[0];
      if (n && !(ui.view === 'inbox' && ui.thread === (newA[0] ? 'cube' : n.book_id) && !document.hidden)) {
        const who = newA[0] ? 'CUBE AI' : n.sender_name, txt = newA[0] ? (n.title || n.body) : n.body;
        toast(who + ': ' + txt.slice(0, 60), 'Open', () => openThread(newA[0] ? 'cube' : n.book_id));
        if (document.hidden && 'Notification' in window && Notification.permission === 'granted' && newM[0]) navigator.serviceWorker?.ready.then(r => r.showNotification(who, {body: txt.slice(0, 120), icon: '/cube-ai-192.png', tag: 'chat-' + n.book_id, data: {url: '/#inbox'}})).catch(() => {});
      }
    }
    paintInboxBadge();
    if (ui.view === 'inbox') paintThread();
  } catch (e) {}
}
function scheduleInbox() { clearTimeout(inboxT); inboxT = setTimeout(async () => { if (!document.hidden) await loadInbox(); scheduleInbox(); }, ui.view === 'inbox' ? 8000 : 40000); }
function demoInbox() {
  const now = Date.now(), at = h => new Date(now - h * 36e5).toISOString();
  ANN = [
    {id: 'a3', title: 'Monthly targets are here 🎯', body: 'Set targets for revenue, expenses, investments and savings, and see how far above or below you are on the dashboard and in Insights.', created_at: at(2)},
    {id: 'a2', title: 'Accounts payable 🧾', body: 'Keep track of bills you still have to pay. Record part payments and see what is overdue at a glance.', created_at: at(26)},
    {id: 'a1', title: 'Welcome to Money Book 👋', body: "Hi, I'm CUBE AI. I'll let you know when there's something new in the app. Money Book is still in development, so tell us what you'd like to see!", created_at: at(120)}];
  MSGS = [
    {id: 'm1', book_id: 'demo-joint', sender: 'demo-tendai', sender_name: 'Tendai Moyo', body: 'Morning! Did the school fees invoice come through? 🎓', created_at: at(20)},
    {id: 'm2', book_id: 'demo-joint', sender: 'demo-rudo', sender_name: 'Rudo Moyo', body: "Yes, it's in Accounts payable. Due on the 17th.", created_at: at(19.8)},
    {id: 'm3', book_id: 'demo-joint', sender: 'demo-tendai', sender_name: 'Tendai Moyo', body: "Great. I'll pay half from my salary on the 25th 💪", created_at: at(19.6)},
    {id: 'm4', book_id: 'demo-joint', sender: 'demo-rudo', sender_name: 'Rudo Moyo', body: 'Perfect 🙏 I put the groceries in, $149 at OK Mart.', created_at: at(5)},
    {id: 'm5', book_id: 'demo-joint', sender: 'demo-tendai', sender_name: 'Tendai Moyo', body: "We're under the groceries budget this month 🎉 Pizza Friday?", created_at: at(1.2)}];
}

/* ---------- views ---------- */
function vInbox() {
  if (ui.thread) return `<div id="chatHost"></div>`;
  const ts = threads(), canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  return `<h1 class="vt">Inbox</h1>
  ${MODE === 'real' ? (pushState === 'on' ? `<div class="pushok">${ic('check')}Notifications are on for this device</div>` :
    `<div class="pushcard">${cubeBot(52, 'wave')}<div><b>Hear from CUBE AI</b><small>${canPush ? 'Turn on notifications to get news about Money Book on this device, even when the app is closed.' : "This browser can't show notifications. On an iPhone, add Money Book to your Home Screen (Share → Add to Home Screen), open it from there, then come back here."}</small></div>${canPush ? '<button class="btn p sm2" data-act="pushOn">Turn on</button>' : ''}</div>`) : ''}
  <div class="card threads">${ts.map(t => `<button class="thr" data-thread="${esc(t.id)}"><span class="tav ${t.id === 'cube' ? 'bot' : ''}">${t.id === 'cube' ? cubeBot(46) : initials(t.name)}</span>
   <span class="tmid"><b>${esc(t.name)}${t.id === 'cube' ? ' <em class="aitag">AI</em>' : ''}</b><small>${esc(t.last).slice(0, 90)}</small></span>
   <span class="tend"><small>${esc(tShort(t.at))}</small>${t.unread ? `<em class="pbadge">${t.unread}</em>` : ''}</span></button>`).join('')}</div>
  ${ts.length < 2 ? `<div class="pushcard plain"><span class="tav">${ic('tr')}</span><div><b>Chat with your partner</b><small>Chat opens for joint books. Invite your partner, or ask to join their book.</small></div><button class="btn g sm2" data-go="partners">Joint book</button></div>` : ''}`;
}
VIEWS.inbox = vInbox;

function threadMsgs(id) {
  if (id === 'cube') return ANN.slice().reverse().map(a => ({id: a.id, mine: false, name: 'CUBE AI', body: a.body, title: a.title, at: a.created_at, bot: true}));
  return MSGS.filter(m => m.book_id === id).map(m => ({id: m.id, mine: m.sender === meId(), name: m.sender_name, body: m.body, at: m.created_at}));
}
function paintThread() {
  const host = $('#chatHost'); if (!host || !ui.thread) return;
  const t = threads().find(x => x.id === ui.thread); if (!t) { ui.thread = null; render(); return; }
  const ms = threadMsgs(t.id), cube = t.id === 'cube', admin = cube && ISADMIN && MODE === 'real';
  let lastDay = '', prevName = '';
  const list = ms.map(m => {
    const d = dayLbl(m.at), head = d !== lastDay ? `<div class="cday"><span>${esc(d)}</span></div>` : ''; if (d !== lastDay) prevName = '';
    lastDay = d; const first = prevName !== (m.mine ? '__me' : m.name); prevName = m.mine ? '__me' : m.name;
    return head + `<div class="cm ${m.mine ? 'me' : 'them'} ${first ? 'first' : ''}">${!m.mine && first ? `<span class="cav ${m.bot ? 'bot' : ''}">${m.bot ? cubeBot(40) : initials(m.name)}</span>` : ''}
     <div class="cb">${!m.mine && first && !m.bot && !cube ? `<small class="cn">${esc(m.name)}</small>` : ''}${m.title ? `<b class="ct">${esc(m.title)}</b>` : ''}<span class="ctx">${linkify(m.body)}</span><small class="cts">${esc(new Date(m.at).toLocaleTimeString('en-GB', {hour: '2-digit', minute: '2-digit'}))}</small></div></div>`;
  }).join('');
  const welcome = !ms.length ? `<div class="cm them first"><span class="cav ${cube ? 'bot' : ''}">${cube ? cubeBot(40) : initials(t.name)}</span><div class="cb"><span class="ctx">${cube ? "Hello 👋<br>I'm CUBE AI. News about Money Book will show here." : 'Hello 👋<br>Start the conversation about your money book.'}</span></div></div>` : '';
  const composer = cube && !admin
    ? `<div class="cnote">${cubeBot(30)}<span>CUBE AI shares news about the app. Questions? <a href="https://wa.me/263774280811" target="_blank" rel="noopener">WhatsApp +263 77 428 0811</a></span></div>`
    : `<form class="ccomp" id="ccomp">${admin ? `<input class="ctitle" name="title" maxlength="120" placeholder="Title (optional), e.g. New feature 🎉" autocomplete="off">` : ''}
       <div class="cpill"><button type="button" class="cemo" data-emo aria-label="Add an emoji" aria-expanded="${emojiOpen}">😊</button>
       <textarea name="body" rows="1" maxlength="${admin ? 4000 : 2000}" placeholder="${admin ? 'Message to everyone' : 'Text message'}" aria-label="Message" required></textarea>
       <button class="csend" aria-label="Send">${ic('arrowr')}</button></div>
       ${admin ? `<label class="cpush"><input type="checkbox" name="push" checked> Also send as a push notification to everyone</label>` : ''}
       <div class="etray" ${emojiOpen ? '' : 'hidden'}>${EMOJI.map(e => `<button type="button" data-e="${e}">${e}</button>`).join('')}</div></form>`;
  const keep = host.querySelector('textarea'), draft = keep ? keep.value : '', ttl = host.querySelector('.ctitle'), tdraft = ttl ? ttl.value : '';
  const sc = host.querySelector('.cscroll'), atBottom = !sc || sc.scrollHeight - sc.scrollTop - sc.clientHeight < 80;
  host.innerHTML = `<section class="chat"><header class="chd"><button class="ib" data-thread="" aria-label="Back to inbox">${ic('arrowl')}</button>
   <span class="cav ${cube ? 'bot' : ''}">${cube ? cubeBot(40) : initials(t.name)}</span><span class="chn"><b>${esc(t.name)}</b><small>${esc(cube ? (admin ? 'You send as CUBE AI to every member' : 'Official news from Money Book') : t.sub)}</small></span></header>
   <div class="cscroll" id="cscroll"><i class="dot d1"></i><i class="dot d2"></i><i class="dot d3"></i><i class="dot d4"></i>${welcome}${list}</div>${composer}</section>`;
  const ta = host.querySelector('textarea');
  if (ta) { ta.value = draft; const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; }; ta.oninput = grow; grow();
    ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && innerWidth >= 700) { e.preventDefault(); host.querySelector('#ccomp').requestSubmit(); } }; }
  const t2 = host.querySelector('.ctitle'); if (t2) t2.value = tdraft;
  const f = host.querySelector('#ccomp'); if (f) f.onsubmit = e => { e.preventDefault(); sendMsg(f); };
  fitChat();
  const s2 = host.querySelector('#cscroll'); if (atBottom) s2.scrollTop = s2.scrollHeight; else if (sc) s2.scrollTop = sc.scrollTop;
  const lastAt = ms.length ? ms[ms.length - 1].at : ''; if (lastAt) markSeen(t.id, lastAt);
  paintInboxBadge();
}
/* the chat fills the screen below the header (and the admin switch), and shrinks when the keyboard opens */
function fitChat() {
  const c = document.querySelector('#chatHost .chat'); if (!c) return;
  const vh = window.visualViewport ? visualViewport.height : innerHeight, top = c.getBoundingClientRect().top;
  c.style.height = Math.max(360, Math.round(vh - Math.max(0, top) - 10)) + 'px';
}
window.visualViewport?.addEventListener('resize', () => { if (ui.view === 'inbox' && ui.thread) { fitChat(); const s = $('#cscroll'); if (s) s.scrollTop = s.scrollHeight; } });
addEventListener('resize', () => { if (ui.view === 'inbox' && ui.thread) fitChat(); });
function openThread(id) { ui.view = 'inbox'; ui.thread = id || null; emojiOpen = false; render(); scrollTo(0, 0); if (id) setTimeout(() => $('#chatHost textarea')?.focus({preventScroll: true}), 120); scheduleInbox(); }

async function sendMsg(f) {
  const body = f.body.value.trim(); if (!body) return;
  emojiOpen = false;
  const btn = f.querySelector('.csend'); btn.disabled = true;
  try {
    if (ui.thread === 'cube') {
      const title = (f.title?.value || '').trim(), push = f.push?.checked;
      const [row] = await db('announcements', {method: 'POST', body: {title, body}, prefer: 'return=representation'});
      ANN.unshift(row); f.body.value = ''; if (f.title) f.title.value = '';
      paintThread(); toast('Sent to everyone');
      if (push) {
        await jwt();
        const r = await fetch('/api/push', {method: 'POST', headers: {'content-type': 'application/json', authorization: 'Bearer ' + JWT}, body: JSON.stringify({title: title ? 'CUBE AI · ' + title : 'CUBE AI', body, id: row.id})});
        const j = await r.json().catch(() => ({}));
        toast(r.ok ? `Push sent to ${j.sent} of ${j.total} device${j.total === 1 ? '' : 's'}` : (j.message || 'Push could not be sent'));
      }
    } else if (MODE === 'demo') {
      MSGS.push({id: 'd' + Date.now(), book_id: ui.thread, sender: 'demo-rudo', sender_name: 'Rudo Moyo', body, created_at: new Date().toISOString()});
      f.body.value = ''; paintThread();
    } else {
      const [row] = await db('messages', {method: 'POST', body: {book_id: ui.thread, body}, prefer: 'return=representation'});
      MSGS.push(row); f.body.value = ''; paintThread();
    }
  } catch (e) { toast(friendly(e)); }
  btn.disabled = false; $('#chatHost textarea')?.focus({preventScroll: true});
}

/* ---------- push ---------- */
const u8 = b => { const s = atob(b.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b.length + 3) % 4)); return Uint8Array.from(s, c => c.charCodeAt(0)); };
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let swReg = null;
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('/sw.js').then(r => { swReg = r; checkPush(); }).catch(() => {});
navigator.serviceWorker?.addEventListener('message', e => { if (e.data && e.data.open === 'inbox') openThread('cube'); });
async function checkPush() { try { const s = swReg && await swReg.pushManager.getSubscription(); pushState = s && Notification.permission === 'granted' ? 'on' : 'off'; if (s && MODE === 'real') saveSub(s); } catch (e) { pushState = 'off'; } }
async function saveSub(s) { const j = s.toJSON(); await db('push_subs?on_conflict=endpoint', {method: 'POST', body: {endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth}, prefer: 'resolution=merge-duplicates,return=minimal'}).catch(() => {}); }
ACT.pushOn = async () => {
  try {
    if (!swReg) swReg = await navigator.serviceWorker.register('/sw.js');
    const p = await Notification.requestPermission();
    if (p !== 'granted') { toast('Notifications are blocked. Allow them in your browser settings.'); return; }
    const s = await swReg.pushManager.getSubscription() || await swReg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: u8(PUSH_PUB)});
    await saveSub(s); pushState = 'on'; toast('Notifications are on'); render();
  } catch (e) { toast("Couldn't turn on notifications on this device"); }
};

/* ---------- header button, menu, badges, clicks ---------- */
{ const h = $('header.top'), at = $('#sendToday');
  if (h && at && !$('#inboxBtn')) at.insertAdjacentHTML('beforebegin', `<button class="ib" id="inboxBtn" aria-label="Inbox"><svg viewBox="0 0 24 24"><path d="${I.bell}"/></svg></button>`);
  $('#inboxBtn').onclick = () => { if (MODE) openThread(null); }; }
function paintInboxBadge() {
  const n = unreadAll(), b = $('#inboxBtn'); if (!b) return;
  let s = b.querySelector('.badge'); if (!n) { if (s) s.remove(); return; }
  if (!s) { s = document.createElement('span'); s.className = 'badge'; b.append(s); } s.textContent = n > 9 ? '9+' : n;
}
MENU.splice(1, 0, ['inbox', 'Inbox', 'bell']);
{ const base = fmDetail; fmDetail = function (k) { if (k !== 'inbox') return base(k); const n = unreadAll(); return n ? n + ' unread' : 'Chat and CUBE AI news'; }; }
if (typeof PAGE_TITLES !== 'undefined') PAGE_TITLES.inbox = 'Inbox';
CLICK.unshift((b, d) => {
  if ('thread' in d) { openThread(d.thread || null); return true; }
  if (d.go === 'inbox') { openThread(null); return true; }
  if ('emo' in d) { emojiOpen = !emojiOpen; const t = $('#chatHost .etray'); if (t) t.hidden = !emojiOpen; b.setAttribute('aria-expanded', emojiOpen); return true; }
  if (d.e) { const ta = $('#chatHost textarea'); if (ta) { const p = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, p) + d.e + ta.value.slice(ta.selectionEnd ?? p); ta.focus(); ta.selectionStart = ta.selectionEnd = p + d.e.length; ta.dispatchEvent(new Event('input')); } return true; }
});
let inboxBooted = false;
AFTER.push(() => {
  document.body.classList.toggle('inchat', ui.view === 'inbox' && !!ui.thread);
  if (ui.view === 'inbox' && ui.thread) paintThread();
  if (!MODE) return;
  if (!inboxBooted) { inboxBooted = true; loadInbox().then(() => { if (location.hash === '#inbox') { history.replaceState(null, '', location.pathname); openThread('cube'); } }); scheduleInbox(); }
  paintInboxBadge();
});
if (typeof TOUR !== 'undefined') { const i = TOUR.findIndex(t => t.s === '#sendToday'); TOUR.splice(i < 0 ? TOUR.length : i, 0, {v: 'home', s: '#inboxBtn', t: 'Inbox', x: 'Chat with your partner in a joint book, and get news about the app from CUBE AI.'}); }

/* admin shortcuts to the CUBE AI composer: Fold Menu, Backstage menu and Backstage dashboard */
function openCubeNews() { if (!$('#bs').hidden) closeBS(); if (innerWidth < 900) fmState('folded'); openThread('cube'); setTimeout(() => $('#chatHost .ctitle')?.focus({preventScroll: true}), 150); }
ACT.cubeNews = openCubeNews;
{ const base = renderMenu; const neo = function () {
    base(); const fm = $('#fm'), bs = fm && fm.querySelector('[data-act=admin]');
    if (bs && ISADMIN && !fm.querySelector('[data-act=cubeNews]')) bs.insertAdjacentHTML('afterend', `<button class="fmi" data-act="cubeNews" aria-label="Send CUBE AI news"><span class="fic">${cubeBot(24)}</span><span class="fl"><b>Send CUBE AI news</b><small>Message and push to all members</small></span></button>`);
  };
  const i = AFTER.indexOf(base); if (i >= 0) AFTER[i] = neo; renderMenu = neo; }
{ const base = paintBS; paintBS = function () {
    base(); const nav = $('#bs .bsc'), first = nav && nav.querySelector('[data-bscat]');
    if (first && !nav.querySelector('[data-act=cubeNews]')) first.insertAdjacentHTML('afterend', `<button data-act="cubeNews" class="bscube">${cubeBot(22)}Send CUBE AI news<em></em></button>`);
    const cta = BS.cat === 'dash' && $('#bs .bsm.wide .cta');
    if (cta && !cta.querySelector('[data-act=cubeNews]')) cta.insertAdjacentHTML('afterbegin', `<button class="btn p" data-act="cubeNews">${cubeBot(22)}Send CUBE AI news</button>`);
  }; }
