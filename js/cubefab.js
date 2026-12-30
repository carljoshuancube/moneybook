'use strict';
/* CUBE AI floating button: always hovering on screen. Tapping it asks whether you'd like to look
   around the demo account (on the welcome screen and inside the app), or, inside the demo, offers
   the tour and a way out. */
{
  const fab = document.createElement('button');
  fab.id = 'cubeFab'; fab.className = 'cubefab'; fab.setAttribute('aria-label', 'CUBE AI: view the demo account'); fab.setAttribute('aria-expanded', 'false');
  fab.innerHTML = `<span class="cfbody">${cubeBot(54)}</span><span class="cfhi" aria-hidden="true">Hi! 👋</span>`;
  const pop = document.createElement('div');
  pop.id = 'cubePop'; pop.className = 'cubepop'; pop.hidden = true; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-labelledby', 'cpq');
  document.body.append(pop, fab);

  const where = () => MODE === 'demo' ? 'demo' : MODE === 'real' ? 'app' : 'welcome';
  function paintPop() {
    const w = where();
    const txt = {
      welcome: ['Hi, I\'m CUBE AI 👋', 'Would you like to look around a demo account first? It\'s filled with a made-up family and business, so you can try every feature. Nothing you do there is saved.'],
      app: ['Want to see the demo account? 👀', 'It shows Money Book filled in by a made-up family, the Moyos. Your own money book stays safely saved. To come back, sign out of the demo and tap Continue.'],
      demo: ['You\'re in the demo 🎉', 'Every name and figure here is made up. Take the guided tour, or leave the demo to sign in or create your own account.'],
    }[w];
    pop.innerHTML = `<div class="cpbot">${cubeBot(44)}</div><b id="cpq">${esc(txt[0])}</b><p>${esc(txt[1])}</p>
     <div class="cpbtns">${w === 'demo'
        ? '<button type="button" class="btn g" data-cp="leave">Leave demo</button><button type="button" class="btn p" data-cp="tour">Take the tour</button>'
        : '<button type="button" class="btn g" data-cp="no">Not now</button><button type="button" class="btn p" data-cp="demo">Yes, show me the demo</button>'}</div>
     <button type="button" class="cpx" data-cp="no" aria-label="Close">${ic('x')}</button>`;
  }
  function openPop() { paintPop(); pop.hidden = false; fab.setAttribute('aria-expanded', 'true'); fab.classList.add('open'); setTimeout(() => pop.querySelector('.btn.p')?.focus(), 60); }
  function closePop() { pop.hidden = true; fab.setAttribute('aria-expanded', 'false'); fab.classList.remove('open'); }
  fab.addEventListener('click', e => { e.stopPropagation(); pop.hidden ? openPop() : closePop(); });
  pop.addEventListener('click', async e => {
    const b = e.target.closest('[data-cp]'); if (!b) return; e.stopPropagation();
    const a = b.dataset.cp; closePop();
    if (a === 'demo') {
      if (MODE === 'real') { toast('Saving your money book…'); try { await flush(); } catch (x) {} }
      startDemo();
    } else if (a === 'tour') startTour();
    else if (a === 'leave') location.reload();
  });
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== fab) closePop(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { closePop(); fab.focus(); } });

  /* keep out of the way: hide while a sheet, chat, tour, Backstage or the rating pop-up is open */
  const sync = () => {
    const busy = document.body.classList.contains('inchat') || $('#veil').classList.contains('on') || !$('#tour').hidden || !$('#bs').hidden || ($('#ratepop') && !$('#ratepop').hidden) || ['busy', 'verify', 'reset', 'photo', 'wait', 'declined'].includes(AUTH && AUTH.step) && !MODE;
    if (fab.hidden !== !!busy) fab.hidden = !!busy;
    if (busy && !pop.hidden) closePop();
    if (document.body.classList.contains('cf-welcome') !== !MODE) document.body.classList.toggle('cf-welcome', !MODE);
  };
  let q = 0; new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); }).observe(document.body, {attributes: true, subtree: true, attributeFilter: ['class', 'hidden']});
  AFTER.push(sync); sync();
  /* a little wave and "Hi!" now and then */
  setInterval(() => { if (!fab.hidden && pop.hidden && !document.hidden) { fab.classList.add('hi'); setTimeout(() => fab.classList.remove('hi'), 2600); } }, 14000);
  setTimeout(() => { fab.classList.add('hi'); setTimeout(() => fab.classList.remove('hi'), 2600); }, 2500);
}
