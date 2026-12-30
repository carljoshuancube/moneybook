'use strict';
/* Terms and Conditions: link in Settings, and a one-time "please agree" sheet for members
   who registered before the terms existed (or before a new version). */
{ const base = setForm; setForm = function () {
  base();
  const f = sheet.querySelector('form');
  if (f) f.insertAdjacentHTML('beforeend', `<p class="hint tlink"><a href="terms.html" target="_blank" rel="noopener">Terms and Conditions</a> · version ${TERMS_V} · Money Book is still in development</p>`);
}; }
let termsAsked = false;
function askTerms() {
  termsAsked = true;
  open('Our Terms and Conditions', `<p class="hint" style="margin-top:0">Money Book now has Terms and Conditions. The main points:</p>
  <ul class="tsum"><li>Your data is <b>not shared with third parties</b>. It's only stored by the services that run the app.</li>
  <li><b>Don't share your login.</b> Use a Joint book to share records with your partner.</li>
  <li><b>Malicious use ends in account termination.</b></li>
  <li>The app is <b>still in development</b>, so keep a backup of important records.</li>
  <li>Calculators, tips and reports are not financial advice.</li></ul>
  <p><a class="btn g" style="width:100%" href="terms.html" target="_blank" rel="noopener">Read the full terms</a></p>`, () => {
    PROFILE.terms = TERMS_V;
    try { localStorage.setItem('mb-terms', JSON.stringify({email: (USER.email || '').toLowerCase(), v: TERMS_V})); } catch (e) {}
    db('profiles?user_id=eq.' + encodeURIComponent(USER.id), {method: 'PATCH', body: {terms_version: TERMS_V, terms_at: new Date().toISOString()}, prefer: 'return=minimal'}).catch(() => {});
    toast('Thank you');
  }, {ok: 'I agree'});
  const c = sheet.querySelector('.cta [data-close]'); if (c) { c.textContent = 'Sign out'; c.removeAttribute('data-close'); c.onclick = () => ACT.signOut(); }
  const x = sheet.querySelector('.sh [data-close]'); if (x) x.hidden = true;
}
let termsT = 0;
function maybeAskTerms() {
  clearTimeout(termsT);
  if (termsAsked || MODE !== 'real' || !PROFILE || PROFILE.terms === TERMS_V) return;
  if (ui.loading || $('#veil').classList.contains('on') || !$('#tour').hidden || !$('#welcome').hidden) { termsT = setTimeout(maybeAskTerms, 1500); return; }
  askTerms();
}
AFTER.push(() => { if (!termsAsked && MODE === 'real' && PROFILE && PROFILE.terms !== TERMS_V) { clearTimeout(termsT); termsT = setTimeout(maybeAskTerms, 900); } });
