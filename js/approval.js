'use strict';
/* Admin approval: new members wait until an admin approves them (enforced in the database:
   is_approved() guards books, records, points and requests). Admins review them in Backstage. */
let PENDING = [], pendT = 0, pendSeen = null;
const pendOpen = () => PENDING.filter(p => !p.declined);
async function loadPending(quiet) {
  if (!ISADMIN || MODE !== 'real') return;
  try {
    PENDING = await rpc('pending_members') || [];
    const n = pendOpen().length;
    if (!quiet && n && (pendSeen === null || n > pendSeen)) toast(n === 1 ? '1 person is waiting for approval' : n + ' people are waiting for approval', 'Review', () => { ACT.admin(); BS.cat = 'approve'; paintBS(); });
    pendSeen = n; paintPendBadge(); if (!$('#bs').hidden && (BS.cat === 'approve' || BS.cat === 'dash')) paintBS();
  } catch (e) {}
  clearTimeout(pendT); pendT = setTimeout(() => loadPending(false), 60000);
}
function paintPendBadge() {
  const n = pendOpen().length, b = $('#modebar [data-mode=admin]');
  if (b) b.innerHTML = 'Admin dashboard' + (n ? ` <em class="pbadge">${n}</em>` : '');
}
AFTER.push(() => { if (ISADMIN && MODE === 'real') { if (pendSeen === null && !pendT) { pendT = 1; setTimeout(() => loadPending(false), 1500); } paintPendBadge(); } });

const ago = t => { const d = Math.round((Date.now() - new Date(t)) / 864e5); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
function pendRow(p) {
  return `<div class="prow"><span class="pav">${p.photo ? `<img src="${esc(p.photo)}" alt="">` : esc((p.name || p.email || '?')[0].toUpperCase())}</span>
  <span class="pinfo"><b>${esc(p.name || 'No name')}</b><small>${esc(p.email)}</small><small>Registered ${esc(ago(p.at))}${p.verified ? ' · email confirmed' : ' · email not confirmed yet'}${p.declined ? ' · declined' : ''}</small></span>
  <span class="pbtn"><button class="btn p sm2" data-appr="${esc(p.user_id)}">${ic('check')}Approve</button>${p.declined ? '' : `<button class="btn g sm2" data-decl="${esc(p.user_id)}">Decline</button>`}</span></div>`;
}
function approvalsHTML(full) {
  const open = pendOpen(), dec = PENDING.filter(p => p.declined);
  return `<div class="card pcard"><div class="sh"><h2>Waiting for approval ${open.length ? `<em class="pbadge">${open.length}</em>` : ''}</h2>${full ? '' : `<button class="link" data-bscat="approve">See all</button>`}</div>
  <p class="hint">New members can't use the app until you approve them. Only approve people you know.</p>
  ${open.map(pendRow).join('') || '<p class="empty">Nobody is waiting. New registrations show here.</p>'}</div>
  ${full && dec.length ? `<div class="card pcard" style="margin-top:12px"><div class="sh"><h2>Declined</h2></div>${dec.map(pendRow).join('')}</div>` : ''}`;
}
{ const base = paintBS; paintBS = function () {
  base();
  const nav = $('#bs .bsc'), dash = nav && nav.querySelector('[data-bscat=dash]');
  if (dash && !nav.querySelector('[data-bscat=approve]')) dash.insertAdjacentHTML('afterend', `<button data-bscat="approve" aria-current="${BS.cat === 'approve'}">Approvals<em>${pendOpen().length || ''}</em></button>`);
  const main = $('#bs .bsm.wide');
  if (BS.cat === 'approve' && main) { main.innerHTML = `<h2 class="bsh2">Approvals</h2>` + approvalsHTML(true); if (pendSeen === null) loadPending(true); }
  else if (BS.cat === 'dash' && main) { const p = main.querySelector('p.muted'); if (p) p.insertAdjacentHTML('afterend', approvalsHTML(false)); }
}; }
CLICK.unshift((b, d) => {
  if (!d.appr && !d.decl) return;
  const id = d.appr || d.decl, ok = !!d.appr, p = PENDING.find(x => x.user_id === id);
  b.disabled = true;
  rpc('set_approval', {p_user: id, p_ok: ok}).then(() => {
    toast((p ? (p.name || p.email) : 'Member') + (ok ? ' approved' : ' declined'));
    if (ok) PENDING = PENDING.filter(x => x.user_id !== id); else if (p) p.declined = true;
    pendSeen = pendOpen().length; BS.stats = null; paintPendBadge(); paintBS();
  }).catch(e => { b.disabled = false; toast(friendly(e)); });
  return true;
});
