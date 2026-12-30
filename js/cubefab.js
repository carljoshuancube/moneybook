'use strict';
/* CUBE AI floating button: always hovering on screen.
   - Tapping it opens a small menu: new money tips, unread messages, the demo account (or, inside the
     demo, the tour and a way out) and a mute switch.
   - Now and then it pops up a money tip from the articles section, with a Read button.
   - Muted, it never pops up: it only shows the number of new notifications on its badge. */
{
  const fab = document.createElement('button');
  fab.id = 'cubeFab'; fab.className = 'cubefab'; fab.setAttribute('aria-label', 'CUBE AI'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = `<span class="cfbody">${cubeBot(54)}</span><span class="cfhi" aria-hidden="true">Hi! 👋</span><em class="cfbadge" hidden></em><span class="cfmute" hidden aria-hidden="true">🔕</span>`;
  const pop = document.createElement('div');
  pop.id = 'cubePop'; pop.className = 'cubepop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-labelledby', 'cpq');
  const bub = document.createElement('div');
  bub.id = 'cubeTip'; bub.className = 'cubetip'; bub.hidden = true; bub.setAttribute('role', 'status');
  document.body.append(pop, bub, fab);

  /* state kept on this device */
  const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } };
  let muted = !!LS('mb-cube-mute');
  const seenTips = () => LS('mb-cube-tips') || [];
  const markTip = id => { const s = seenTips(); if (!s.includes(id)) { s.push(id); LS('mb-cube-tips', s.slice(-200)); } };
  const newTips = () => (typeof tipsLive === 'function' && MODE ? tipsLive() : []).filter(t => !seenTips().includes(t.id));
  const unreadMsgs = () => (typeof unreadAll === 'function' && MODE ? unreadAll() : 0);
  const count = () => MODE ? newTips().length + unreadMsgs() : 0;

  const fromReal = () => { try { return sessionStorage.getItem('mb-from-real') === '1'; } catch (e) { return false; } };
  ACT.backReal = () => { try { if (fromReal()) sessionStorage.setItem('mb-back', '1'); sessionStorage.removeItem('mb-from-real'); } catch (e) {} location.reload(); };
  const where = () => MODE === 'demo' ? 'demo' : MODE === 'real' ? 'app' : 'welcome';
  function paintPop() {
    const w = where(), tips = newTips().slice(0, 3), un = unreadMsgs();
    const head = {
      welcome: ['Hi, I\'m CUBE AI 👋', 'Would you like to look around a demo account first? It\'s filled with a made-up family and business, so you can try every feature. Nothing you do there is saved.'],
      app: ['Hi' + (PROFILE && PROFILE.name ? ' ' + PROFILE.name.split(' ')[0] : '') + ' 👋', (tips.length || un) ? 'Here\'s what\'s new for you.' : 'You\'re all caught up. Want to look around the demo account? Your own money book stays safely saved.'],
      demo: ['You\'re in the demo 🎉', fromReal() ? 'Every name and figure here is made up. Your own money book is saved. Tap Back to my money book to return to it.' : 'Every name and figure here is made up. Take the guided tour, or leave the demo to sign in or create your own account.'],
    }[w];
    const items = w === 'welcome' ? '' : [
      un ? `<button type="button" class="cpi" data-cp="inbox"><span>💬</span><span><b>${un} unread message${un === 1 ? '' : 's'}</b><small>Open your Inbox</small></span></button>` : '',
      ...tips.map(t => `<button type="button" class="cpi" data-cp="tip" data-id="${esc(t.id)}"><span>💡</span><span><b>${esc(t.title)}</b><small>${esc(t.cat || 'Money tip')} · ${+t.mins || 2} min read</small></span></button>`),
    ].join('');
    const btns = w === 'demo'
      ? (fromReal() ? '<button type="button" class="btn g" data-cp="tour">Take the tour</button><button type="button" class="btn p" data-cp="back">Back to my money book</button>' : '<button type="button" class="btn g" data-cp="leave">Leave demo</button><button type="button" class="btn p" data-cp="tour">Take the tour</button>')
      : w === 'welcome' ? '<button type="button" class="btn g" data-cp="no">Not now</button><button type="button" class="btn p" data-cp="demo">Yes, show me the demo</button>'
      : `<button type="button" class="btn g" data-cp="demo">View the demo</button><button type="button" class="btn p" data-cp="tips">All money tips</button>`;
    pop.innerHTML = `<div class="cpbot">${cubeBot(44)}</div><b id="cpq">${esc(head[0])}</b><p>${esc(head[1])}</p>
     ${items ? `<div class="cpis">${items}</div>` : ''}
     <div class="cpbtns">${btns}</div>
     ${w !== 'welcome' ? `<button type="button" class="cpmute" data-cp="mute" aria-pressed="${muted}">${muted ? '🔔 Turn pop-ups back on' : '🔕 Mute CUBE AI: show numbers only'}</button>${muted ? '<small class="cpnote">Muted: CUBE AI won\'t pop up. New tips and messages show as a number on the robot.</small>' : ''}` : ''}
     <button type="button" class="cpx" data-cp="no" aria-label="Close">${ic('x')}</button>`;
  }
  function openPop() { hideTip(); paintPop(); pop.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.classList.add('open'); setTimeout(() => pop.querySelector('.cpi, .btn.p')?.focus(), 60); }
  function closePop() { pop.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('open'); }
  function readTip(id) { markTip(id); paintBadge(); closePop(); hideTip(); if (typeof openTip === 'function') openTip(id); }

  fab.addEventListener('click', e => { e.stopPropagation(); pop.hidden ? openPop() : closePop(); });
  pop.addEventListener('click', async e => {
    const b = e.target.closest('[data-cp]'); if (!b) return; e.stopPropagation();
    const a = b.dataset.cp;
    if (a === 'mute') { muted = !muted; LS('mb-cube-mute', muted); if (muted) hideTip(); paintBadge(); paintPop(); toast(muted ? 'CUBE AI muted: numbers only' : 'CUBE AI pop-ups are back on'); return; }
    closePop();
    if (a === 'demo') { if (MODE === 'real') { toast('Saving your money book…'); try { await flush(); } catch (x) {} try { sessionStorage.setItem('mb-from-real', '1'); } catch (x) {} } startDemo(); }
    else if (a === 'tour') startTour();
    else if (a === 'leave' || a === 'back') ACT.backReal();
    else if (a === 'tip') readTip(b.dataset.id);
    else if (a === 'inbox' && typeof openThread === 'function') openThread(null);
    else if (a === 'tips') { ui.view = 'tips'; render(); scrollTo(0, 0); }
  });
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && !fab.contains(e.target)) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!pop.hidden) { closePop(); fab.focus(); } hideTip(); } });

  /* badge: new tips + unread messages */
  function paintBadge() {
    const n = count(), b = fab.querySelector('.cfbadge');
    b.hidden = !n; b.textContent = n > 9 ? '9+' : n;
    fab.querySelector('.cfmute').hidden = !muted || !MODE;
    fab.classList.toggle('muted', muted && !!MODE);
    fab.setAttribute('aria-label', 'CUBE AI' + (n ? `, ${n} new` : '') + (muted && MODE ? ', muted' : ''));
  }

  /* occasional pop-up from the articles section */
  let tipT = 0, lastTipAt = Date.now();
  function hideTip() { bub.hidden = true; fab.classList.remove('talking'); }
  function showTip() {
    if (muted || !MODE || fab.hidden || !pop.hidden || document.hidden || !bub.hidden) return;
    const pool = newTips(), all = typeof tipsLive === 'function' ? tipsLive() : [];
    const t = pool[0] || all[Math.floor(Math.random() * all.length)]; if (!t) return;
    bub.innerHTML = `<button type="button" class="ctclose" data-ct="close" aria-label="Close">${ic('x')}</button>
     <small>💡 ${esc(t.cat || 'Money tip')} · from Money tips</small><b>${esc(t.title)}</b><p>${esc(t.summary || '')}</p>
     <div class="ctb"><button type="button" class="btn p sm2" data-ct="read" data-id="${esc(t.id)}">Read it</button><button type="button" class="btn g sm2" data-ct="mute">Mute tips</button></div>`;
    bub.hidden = false; fab.classList.add('talking'); lastTipAt = Date.now();
    clearTimeout(bub.t); bub.t = setTimeout(hideTip, 15000);
  }
  window.cubeTipNow = showTip;
  bub.addEventListener('click', e => {
    const b = e.target.closest('[data-ct]'); if (!b) return; e.stopPropagation();
    if (b.dataset.ct === 'read') readTip(b.dataset.id);
    else if (b.dataset.ct === 'mute') { muted = true; LS('mb-cube-mute', true); hideTip(); paintBadge(); toast('CUBE AI muted: numbers only. Tap the robot to turn pop-ups back on.'); }
    else hideTip();
  });
  /* first tip about 40 seconds in, then about every 4 minutes while the app is open */
  setInterval(() => { if (MODE && Date.now() - lastTipAt > (tipT ? 240000 : 40000)) { tipT = 1; showTip(); } }, 5000);

  /* keep out of the way: hide while a sheet, chat, tour, Backstage, reader or the rating pop-up is open */
  const sync = () => {
    const busy = document.body.classList.contains('inchat') || $('#veil').classList.contains('on') || !$('#tour').hidden || !$('#bs').hidden || ($('#reader') && !$('#reader').hidden) || ($('#sp') && !$('#sp').hidden) || ($('#ratepop') && !$('#ratepop').hidden) || (!MODE && ['busy', 'verify', 'reset', 'photo', 'wait', 'declined'].includes(AUTH && AUTH.step));
    if (fab.hidden !== !!busy) fab.hidden = !!busy;
    if (busy) { if (!pop.hidden) closePop(); if (!bub.hidden) hideTip(); }
    if (document.body.classList.contains('cf-welcome') !== !MODE) document.body.classList.toggle('cf-welcome', !MODE);
  };
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }).observe(document.body, {attributes: true, subtree: true, attributeFilter: ['class', 'hidden']});
  AFTER.push(() => { sync(); paintBadge(); }); sync(); paintBadge();
  setInterval(paintBadge, 10000);
  /* when a tip is opened anywhere in the app, it no longer counts as new */
  CLICK.unshift((b, d) => { if (d.tip) { markTip(d.tip); setTimeout(paintBadge, 50); } });
  /* a little "Hi!" now and then (not when muted) */
  setInterval(() => { if (!muted && !fab.hidden && pop.hidden && bub.hidden && !document.hidden) { fab.classList.add('hi'); setTimeout(() => fab.classList.remove('hi'), 2600); } }, 20000);
  setTimeout(() => { if (!muted || !MODE) { fab.classList.add('hi'); setTimeout(() => fab.classList.remove('hi'), 2600); } }, 2500);
}
