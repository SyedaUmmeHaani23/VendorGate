import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { z } from 'zod';
import { page, landing, DEMO_EMAIL, DEMO_PASS } from './ui.js';

const BASE = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3000}`;
const DBP = process.env.DB_PATH || 'data.db';
try { fs.mkdirSync(path.dirname(DBP), { recursive: true }); } catch {}
const db = new DatabaseSync(DBP);
db.exec(`create table if not exists ws(token text primary key, business text);
create table if not exists v(id text primary key, token text, name text, email text, gstin text, pan text, acct text,
  ifsc text, holder text, status text, chg integer default 0, audit text default '', created text)`);

try { db.exec('alter table ws add column created text'); } catch {}
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@vendorgate.app').toLowerCase();
const ADMIN_PASS = process.env.ADMIN_PASSWORD || process.env.ADMIN_KEY || '';
const same = (a, b) => timingSafeEqual(createHash('sha256').update(String(a)).digest(), createHash('sha256').update(String(b)).digest());
const DEMO = process.env.DEMO_TOKEN;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').toUpperCase().replace(/\s/g, '');
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const STATES = { '29': 'Karnataka', '27': 'Maharashtra', '07': 'Delhi', '33': 'Tamil Nadu', '36': 'Telangana', '24': 'Gujarat', '09': 'Uttar Pradesh', '19': 'West Bengal' };

// Real GSTIN checksum (mod-36), no AI involved
const gstOk = g => {
  if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(g)) return false;
  let s = 0;
  for (let i = 0; i < 14; i++) { const p = A.indexOf(g[i]) * (i % 2 ? 2 : 1); s += Math.floor(p / 36) + (p % 36); }
  return A[(36 - (s % 36)) % 36] === g[14];
};
const ifscOk = i => /^[A-Z]{4}0[A-Z0-9]{6}$/.test(i);
const flags = (v, all) => {
  const f = [];
  if (v.gstin && !gstOk(v.gstin)) f.push('Invalid GSTIN (checksum fails)');
  if (v.gstin && gstOk(v.gstin) && v.pan && v.gstin.slice(2, 12) !== v.pan) f.push('PAN does not match the PAN inside GSTIN');
  if (v.ifsc && !ifscOk(v.ifsc)) f.push('Invalid IFSC format');
  if (v.acct && !/^\d{9,18}$/.test(v.acct)) f.push('Bank account number looks wrong');
  if (v.acct && all.some(o => o.id !== v.id && o.acct === v.acct)) f.push('Bank account already used by another vendor');
  return f;
};
const allFlags = (v, all) => [...flags(v, all), ...(v.chg ? ['Bank details changed after approval: verify by phone before approving'] : [])];
const risk = (v, rows) => Math.min(100, flags(v, rows).length * 30 + (v.chg ? 35 : 0) + (v.status !== 'invited' && (!v.gstin || !v.acct) ? 15 : 0));
const ring = r => { const c = r > 60 ? '#ff5d5d' : r > 20 ? '#ffb84d' : '#2bf0b4'; return `<div class=rw><svg class=ring viewBox="0 0 44 44"><circle class=t cx=22 cy=22 r=18 /><circle class=v cx=22 cy=22 r=18 stroke="${c}" style="--o:${113 - 113 * r / 100}" /></svg><small style="color:${c}">${r}</small></div>`; };
const stamp = (v, msg) => v.audit + `${new Date().toISOString().slice(0, 16).replace('T', ' ')}  ${msg}\n`;
const all = t => db.prepare('select * from v where token=?').all(t);
const getWs = t => db.prepare('select * from ws where token=?').get(t);

db.exec(`create table if not exists users(email text primary key, salt text, hash text, token text);
create table if not exists sess(id text primary key, email text, created text)`);
const hashPw = (pw, salt) => scryptSync(pw, salt, 32).toString('hex');
function addUser(email, pw, token) { const salt = randomBytes(16).toString('hex'); db.prepare('insert into users values(?,?,?,?)').run(email, salt, hashPw(pw, salt), token); }
const checkPw = (u, pw) => { const a = Buffer.from(hashPw(pw, u.salt), 'hex'), b = Buffer.from(u.hash, 'hex'); return a.length === b.length && timingSafeEqual(a, b); };
const getCookie = (req, n) => (req.headers.cookie || '').split(';').map(c => c.trim().split('=')).find(([k]) => k === n)?.[1];
const meOf = req => { const id = getCookie(req, 'vg'); return id ? db.prepare('select u.* from sess s join users u on u.email=s.email where s.id=?').get(id) : null; };
const isAdmin = req => { const id = getCookie(req, 'vg'); return !!(id && db.prepare("select 1 from sess where id=? and email='__admin__'").get(id)); };
function startSession(req, res, email) {
  const id = randomBytes(24).toString('hex'); db.prepare('insert into sess values(?,?,?)').run(id, email, new Date().toISOString());
  res.setHeader('Set-Cookie', `vg=${id}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${req.headers['x-forwarded-proto'] === 'https' ? '; Secure' : ''}`);
}


function saveFields(old, d, actor) {
  const f = { name: String(d.name ?? old.name).trim(), gstin: norm(d.gstin), pan: norm(d.pan), acct: norm(d.acct), ifsc: norm(d.ifsc), holder: String(d.holder || '').trim() };
  const bankChanged = old.status === 'approved' && (f.acct !== old.acct || f.ifsc !== old.ifsc);
  const status = bankChanged ? 'submitted' : (old.status === 'approved' ? 'approved' : 'submitted');
  db.prepare('update v set name=?,gstin=?,pan=?,acct=?,ifsc=?,holder=?,status=?,chg=?,audit=? where id=?')
    .run(f.name, f.gstin, f.pan, f.acct, f.ifsc, f.holder, status, bankChanged ? 1 : old.chg, stamp(old, `${actor} updated details${bankChanged ? ' (BANK CHANGED after approval)' : ''}`), old.id);
}


const fieldsHtml = v => `Legal / business name<input name=name value="${esc(v.name)}" required>
GSTIN<input name=gstin value="${esc(v.gstin)}" placeholder="29ABCDE1234F1Z5">
PAN<input name=pan value="${esc(v.pan)}" placeholder="ABCDE1234F">
Account holder name<input name=holder value="${esc(v.holder)}">
Bank account number<input name=acct value="${esc(v.acct)}">
IFSC<input name=ifsc value="${esc(v.ifsc)}" placeholder="HDFC0001234">`;

const app = express();
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use(express.static('public'));

app.get('/', (_, res) => res.send(landing(!!DEMO)));

app.post('/signup', (req, res) => {
  const business = String(req.body.business || '').trim(), em = String(req.body.email || '').trim().toLowerCase(), pw = String(req.body.password || '');
  const err = m => res.status(400).send(page('Sign up', `<div class=wrap><h1>Sign up</h1><div class=flag>⚠ ${esc(m)}</div><p><a href="/#start">← Back</a> · <a href="/login">Log in</a></p></div>`));
  if (!business || !/^\S+@\S+\.\S+$/.test(em)) return err('Enter a company name and a valid email.');
  if (pw.length < 6) return err('Password must be at least 6 characters.');
  if (db.prepare('select 1 from users where email=?').get(em)) return err('This email already has an account. Please log in.');
  const t = randomBytes(16).toString('hex');
  db.prepare('insert into ws(token,business,created) values(?,?,?)').run(t, business, new Date().toISOString());
  addUser(em, pw, t); startSession(req, res, em); console.log('NEW WORKSPACE:', business, em);
  res.redirect(`/app/${t}`);
});
const loginPage = (msg = '') => page('Log in', `<div class=wrap style="max-width:460px"><h1>Log in</h1>${msg}
${DEMO ? `<div class=card><b>Try the demo</b><p class=mut>Email: <code>${DEMO_EMAIL}</code><br>Password: <code>${DEMO_PASS}</code></p></div>` : ''}
<form method=post action=/login class=card>Email<input name=email type=email required>Password<input name=password type=password required><button>Log in</button></form>
<p class=mut>New here? <a href="/#start">Create a workspace</a></p></div>`);
app.get('/login', (req, res) => res.send(loginPage()));
app.post('/login', (req, res) => {
  const em = String(req.body.email || '').trim().toLowerCase(), u = db.prepare('select * from users where email=?').get(em);
  if (ADMIN_PASS && em === ADMIN_EMAIL && same(req.body.password || '', ADMIN_PASS)) { startSession(req, res, '__admin__'); return res.redirect('/admin'); }
  if (!u || !checkPw(u, String(req.body.password || ''))) return res.status(401).send(loginPage('<div class=flag>⚠ Wrong email or password.</div>'));
  startSession(req, res, em); res.redirect(`/app/${u.token}`);
});
app.post('/logout', (req, res) => { const id = getCookie(req, 'vg'); if (id) db.prepare('delete from sess where id=?').run(id); res.setHeader('Set-Cookie', 'vg=; Path=/; Max-Age=0'); res.redirect('/'); });
app.get('/app', (req, res) => { const u = meOf(req); res.redirect(u ? `/app/${u.token}` : '/login'); });


const maskAcct = a => a ? '••••' + String(a).slice(-4) : '';
const adminShell = (title, inner) => page(title, `<div class=wrap><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h1>${title}</h1><p class=mut>Signed in as admin</p></div>
<form method=post action=/logout><button class="btn ghost">Log out</button></form></div>${inner}</div>`);
app.get('/admin', (req, res) => {
  if (!ADMIN_PASS) return res.status(404).send(page('Admin', '<div class=wrap><h1>Admin is off</h1><p class=mut>Set the ADMIN_PASSWORD environment variable (and optionally ADMIN_EMAIL), then log in at /login.</p></div>'));
  if (req.query.key && same(req.query.key, ADMIN_PASS)) { startSession(req, res, '__admin__'); return res.redirect('/admin'); }
  if (!isAdmin(req)) return res.redirect('/login');
  const rows = db.prepare(`select w.token, w.business, w.created, (select email from users where token=w.token limit 1) owner, count(v.id) n, coalesce(sum(v.status='invited'),0) inv,
    coalesce(sum(v.status='submitted'),0) sub, coalesce(sum(v.status='approved'),0) app, coalesce(sum(v.chg),0) chg, max(v.created) last
    from ws w left join v on v.token=w.token group by w.token order by coalesce(w.created,'') desc`).all();
  res.send(adminShell('All workspaces', `<p class=mut>${rows.length} workspaces · ${rows.reduce((a, r) => a + r.n, 0)} vendors in total</p>
<div class=tw><table><tr><th>Company<th>Owner login<th>Created<th>Vendors<th>Waiting<th>To review<th>Approved<th>Bank changed<th>Last activity<th></tr>${rows.map(r => `<tr class=row><td>${esc(r.business)}<td>${esc(r.owner || '')}<td>${esc((r.created || '').slice(0, 16).replace('T', ' '))}<td>${r.n}<td>${r.inv}<td>${r.sub}<td>${r.app}<td>${r.chg ? '<span class=flag>' + r.chg + '</span>' : 0}<td>${esc((r.last || '').slice(0, 16).replace('T', ' '))}<td><a href="/admin/w/${r.token}">View vendors →</a></tr>`).join('') || '<tr><td colspan=10 class=mut>No workspaces yet.</tr>'}</table></div>`));
});
app.get('/admin/w/:t', (req, res) => {
  if (!isAdmin(req)) return res.redirect('/login');
  const ws = getWs(req.params.t); if (!ws) return res.status(404).send('Not found');
  const rows = all(ws.token).sort((a, b) => b.created.localeCompare(a.created)), owner = db.prepare('select email from users where token=?').get(ws.token);
  res.send(adminShell(esc(ws.business), `<p><a href="/admin">← All workspaces</a> · Owner: ${esc(owner?.email || 'none')} · <a href="/app/${ws.token}">Open their dashboard</a></p>
<div class=tw><table><tr><th>Vendor<th>Status<th>GSTIN / PAN<th>Bank<th>Checks<th>Added<th></tr>${rows.map(v => { const f = allFlags(v, rows); return `<tr class=row><td>${esc(v.name)}<br><span class=mut>${esc(v.email)}</span>
<td><span class="b ${v.status}">${v.status}</span><td>${esc(v.gstin)}<br><span class=mut>${esc(v.pan)}</span><td>${maskAcct(v.acct)}<br><span class=mut>${esc(v.ifsc)}</span>
<td>${v.status === 'invited' ? '<span class=mut>Waiting for vendor</span>' : f.length ? f.map(x => `<div class=flag>⚠ ${esc(x)}</div>`).join('') : '<span class=ok>✓ Clean</span>'}
<td>${esc(v.created.slice(0, 16).replace('T', ' '))}<td><a href="/app/${ws.token}/v/${v.id}">Audit trail →</a></tr>`; }).join('') || '<tr><td colspan=7 class=mut>No vendors yet.</tr>'}</table></div>`));
});

app.get('/app/:t', (req, res) => {
  const ws = getWs(req.params.t); if (!ws) return res.status(404).send('Not found');
  const rows = all(ws.token).sort((a, b) => b.created.localeCompare(a.created));
  const n = f => rows.filter(f).length, fl = v => allFlags(v, rows).length > 0 && v.status !== 'invited';
  res.send(page(ws.business, `<div class=wrap><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><h1>${esc(ws.business)}</h1><p class=mut>Vendor safety dashboard${meOf(req) ? ' · ' + esc(meOf(req).email) : ''}</p></div>${meOf(req) ? '<form method=post action=/logout><button class="btn ghost">Log out</button></form>' : '<a class="btn ghost" href=/login>Log in</a>'}</div>
<div class=kpi><div class=card><b data-count="${rows.length}">0</b><span class=mut>Vendors</span></div><div class=card><b data-count="${n(v => v.status === 'submitted')}">0</b><span class=mut>Awaiting review</span></div>
<div class=card><b data-count="${n(v => v.status === 'approved')}">0</b><span class=mut>Approved</span></div><div class=card><b data-count="${n(fl)}" style="color:var(--bad)">0</b><span class=mut>Red-flagged</span></div></div>
<div class=card><b>Connect Claude</b><p class=mut>Claude → Settings → Connectors → Add custom connector → paste:</p><code>${BASE}/mcp/${ws.token}</code></div>
<div class=bar2><input id=q placeholder="Search vendors…"><div class=chips>${['all', 'invited', 'submitted', 'approved', 'hold', 'rejected', 'flagged'].map(f => `<button class="chip ${f === 'all' ? 'on' : ''}" data-f=${f}>${f}</button>`).join('')}
<a class="btn ghost" href="/app/${ws.token}/export.csv">Export approved CSV</a></div></div>
<div class=tw><table><tr><th>Vendor<th>Status<th>Risk<th>Checks<th></tr>${rows.map(v => { const f = allFlags(v, rows);
  return `<tr class=row data-st=${v.status} data-fl=${fl(v) ? 1 : 0}><td>${esc(v.name)}<br><span class=mut>${esc(v.email)}</span><td><span class="b ${v.status}">${v.status}</span><td>${v.status === 'invited' ? '' : ring(risk(v, rows))}
<td>${v.status === 'invited' ? '<span class=mut>Waiting for vendor</span>' : f.length ? f.map(x => `<div class=flag>⚠ ${esc(x)}</div>`).join('') : '<span class=ok>✓ All checks passed</span>'}
<td><a href="/app/${ws.token}/v/${v.id}">Review →</a></tr>`; }).join('') || '<tr><td colspan=5 class=mut>No vendors yet. Ask Claude to onboard one.</tr>'}</table></div></div>`));
});

app.get('/app/:t/v/:id', (req, res) => {
  const ws = getWs(req.params.t), v = db.prepare('select * from v where id=? and token=?').get(req.params.id, req.params.t);
  if (!ws || !v) return res.status(404).send('Not found');
  const f = allFlags(v, all(ws.token));
  const st = s => `<form method=post action="/app/${ws.token}/v/${v.id}/status" style=display:inline><input type=hidden name=status value=${s}><button class="${s === 'rejected' ? 'red' : s === 'hold' ? 'grey' : ''}">${s[0].toUpperCase() + s.slice(1)}</button></form>`;
  res.send(page('Review vendor', `<div class=wrap><a href="/app/${ws.token}">← Back</a><h1>${esc(v.name)}</h1>
<p>Status: <span class="b ${v.status}">${v.status}</span> · </p><p><button type=button class="btn ghost" data-u="${BASE}/v/${v.id}" onclick="var b=this;navigator.clipboard.writeText(b.dataset.u).then(function(){b.textContent='Copied ✓'}).catch(function(){prompt('Copy this link',b.dataset.u)})">Copy vendor link</button> <a href="/v/${v.id}" target=_blank>Open vendor form ↗</a></p>
${v.gstin && gstOk(v.gstin) ? `<p class=ok>GSTIN valid · State: ${STATES[v.gstin.slice(0, 2)] || 'code ' + v.gstin.slice(0, 2)} · PAN inside GSTIN: ${v.gstin.slice(2, 12)}</p>` : ''}
${f.map(x => `<div class=flag>⚠ ${esc(x)}</div>`).join('')}
${v.chg ? `<form method=post action="/app/${ws.token}/v/${v.id}/verify" class=card><b>Bank details changed after approval</b><p class=mut>Call the vendor on a number you already had, not one from the email. Then record who you spoke to.</p>Spoke to<input name=who required placeholder="e.g. Ravi, Sharma accounts"><button>✓ Verified by phone</button></form>` : ''}
<form method=post class=card>${fieldsHtml(v)}<button>Save changes</button></form>
<p>${st('approved')}${st('hold')}${st('rejected')}</p>
<h3>Audit trail</h3><pre class=mut>${esc(v.audit)}</pre></div>`));
});

app.post('/app/:t/v/:id', (req, res) => {
  const v = db.prepare('select * from v where id=? and token=?').get(req.params.id, req.params.t); if (!v) return res.status(404).send('Not found');
  saveFields(v, req.body, 'Finance'); res.redirect(`/app/${req.params.t}/v/${v.id}`);
});

app.post('/app/:t/v/:id/verify', (req, res) => {
  const v = db.prepare('select * from v where id=? and token=?').get(req.params.id, req.params.t); if (!v) return res.status(404).send('Not found');
  const who = String(req.body.who || '').trim().slice(0, 80) || 'vendor contact', by = meOf(req)?.email || 'Finance';
  db.prepare('update v set chg=0,audit=? where id=?').run(stamp(v, `Bank change VERIFIED BY PHONE with ${who} (recorded by ${by})`), v.id);
  res.redirect(`/app/${req.params.t}/v/${v.id}`);
});
app.post('/app/:t/v/:id/status', (req, res) => {
  const v = db.prepare('select * from v where id=? and token=?').get(req.params.id, req.params.t); if (!v) return res.status(404).send('Not found');
  const s = ['approved', 'hold', 'rejected'].includes(req.body.status) ? req.body.status : null; if (!s) return res.status(400).send('Bad status');
  if (s === 'approved' && (flags(v, all(v.token)).length || v.chg || !v.gstin || !v.acct || !v.ifsc))
    return res.send(page('Blocked', `<h1>Cannot approve yet</h1><p>Fix the red flags, verify any bank change by phone, and fill GSTIN and bank details first.</p><a href="/app/${v.token}/v/${v.id}">← Back</a>`));
  db.prepare('update v set status=?,chg=0,audit=? where id=?').run(s, stamp(v, `Finance marked ${s}`), v.id);
  res.redirect(`/app/${req.params.t}`);
});

app.get('/app/:t/export.csv', (req, res) => {
  const rows = all(req.params.t).filter(v => v.status === 'approved');
  res.type('text/csv').send('name,gstin,pan,account_holder,account_no,ifsc\n' + rows.map(v => [v.name, v.gstin, v.pan, v.holder, v.acct, v.ifsc].map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'));
});

const vendorForm = (v, ws, errs = '') => page('Vendor details', `<div class=wrap><h1>${esc(ws.business)}</h1><p>Please share your details so we can pay you. Only the finance team sees this.</p>
${errs}<form method=post class=card>${fieldsHtml(v)}<button>Submit</button></form></div>`);

app.get('/v/:id', (req, res) => {
  const v = db.prepare('select * from v where id=?').get(req.params.id); if (!v) return res.status(404).send('Not found');
  res.send(vendorForm(v, getWs(v.token)));
});

app.post('/v/:id', (req, res) => {
  const v = db.prepare('select * from v where id=?').get(req.params.id); if (!v) return res.status(404).send('Not found');
  const d = { ...req.body, gstin: norm(req.body.gstin), pan: norm(req.body.pan), ifsc: norm(req.body.ifsc), acct: norm(req.body.acct) };
  const errs = [];
  if (!gstOk(d.gstin)) errs.push('GSTIN is not valid. Please re-check it.');
  else if (d.pan && d.pan !== d.gstin.slice(2, 12)) errs.push('PAN does not match your GSTIN.');
  if (!ifscOk(d.ifsc)) errs.push('IFSC is not valid.');
  if (!/^\d{9,18}$/.test(d.acct)) errs.push('Bank account number should be 9 to 18 digits.');
  if (errs.length) return res.send(vendorForm({ ...v, ...d }, getWs(v.token), errs.map(e => `<div class=flag>⚠ ${esc(e)}</div>`).join('')));
  saveFields(v, d, 'Vendor'); res.send(page('Thanks', '<h1>Thank you</h1><p>Your details are submitted. The finance team will review them.</p>'));
});

function buildServer(ws) {
  const s = new McpServer({ name: 'vendorgate', version: '1.0.0' });
  const text = t => ({ content: [{ type: 'text', text: t }] });
  s.registerTool('onboard_vendor', {
    description: 'Start onboarding a vendor. Pass any details you can read from the user\'s email, invoice or message (do not guess). Returns a link to send the vendor to fill the rest, and a finance review link. Approval is only possible by a human in the app.',
    inputSchema: { vendor_name: z.string(), vendor_email: z.string().optional(), gstin: z.string().optional(), pan: z.string().optional(),
      bank_account: z.string().optional(), ifsc: z.string().optional(), account_holder: z.string().optional() }
  }, async a => {
    const id = randomBytes(4).toString('hex'), has = a.gstin || a.bank_account;
    db.prepare('insert into v values(?,?,?,?,?,?,?,?,?,?,0,?,?)').run(id, ws.token, a.vendor_name, a.vendor_email || '', norm(a.gstin), norm(a.pan), norm(a.bank_account), norm(a.ifsc),
      a.account_holder || '', has ? 'submitted' : 'invited', `${new Date().toISOString().slice(0, 16).replace('T', ' ')}  Created via Claude\n`, new Date().toISOString());
    const v = db.prepare('select * from v where id=?').get(id), f = flags(v, all(ws.token));
    return text(`Vendor "${a.vendor_name}" created (${v.status}).\nSend this to the vendor: ${BASE}/v/${id}\nFinance review: ${BASE}/app/${ws.token}/v/${id}\n${f.length ? 'Red flags: ' + f.join('; ') : 'No red flags so far.'}`);
  });
  s.registerTool('list_vendors', { description: 'List vendors with status and red flags.', inputSchema: { status: z.enum(['invited', 'submitted', 'approved', 'hold', 'rejected']).optional() } }, async a => {
    const rows = all(ws.token).filter(v => !a.status || v.status === a.status);
    return text(rows.map(v => `${v.id} | ${v.name} | ${v.status} | ${allFlags(v, rows).join('; ') || 'clean'}`).join('\n') || 'No vendors.');
  });
  s.registerTool('risk_report', { description: 'Vendors that have red flags and need human attention.', inputSchema: {} }, async () => {
    const rows = all(ws.token), risky = rows.filter(v => allFlags(v, rows).length);
    return text(risky.map(v => `${v.name} (${v.status}): ${allFlags(v, rows).join('; ')}\nReview: ${BASE}/app/${ws.token}/v/${v.id}`).join('\n\n') || 'No red flags.');
  });
  return s;
}

app.post('/mcp/:t', async (req, res) => {
  const ws = getWs(req.params.t); if (!ws) return res.status(404).json({ error: 'Invalid workspace token' });
  const server = buildServer(ws), transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on('close', () => { transport.close(); server.close(); });
  await server.connect(transport); await transport.handleRequest(req, res, req.body);
});
app.all('/mcp/:t', (_, res) => res.status(405).json({ error: 'Use POST' }));

// Demo workspace with a fixed token, re-created automatically if the server's storage is ever wiped.
const gstCheck = g => { let s = 0; for (let i = 0; i < 14; i++) { const p = A.indexOf(g[i]) * (i % 2 ? 2 : 1); s += Math.floor(p / 36) + (p % 36); } return A[(36 - (s % 36)) % 36]; };
const mkGst = (st, pan) => { const b = st + pan + '1Z'; return b + gstCheck(b); };
if (DEMO && !getWs(DEMO)) {
  const now = new Date().toISOString();
  db.prepare('insert into ws(token,business,created) values(?,?,?)').run(DEMO, 'Demo Company', now);
  const add = (name, email, pan, acct, ifsc, st, status, pan2, chg) => db.prepare('insert into v values(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(randomBytes(4).toString('hex'), DEMO, name, email,
    pan ? mkGst(st, pan) : '', pan2 || pan, acct, ifsc, name, status, chg || 0, now.slice(0, 16).replace('T', ' ') + '  Seeded demo vendor\n', now);
  add('Sharma Packaging', 'accounts@sharma.in', 'ABCDE1234F', '50100123456789', 'HDFC0001234', '29', 'submitted');
  add('Zen Traders', 'pay@zentraders.in', 'AAACZ4321B', '70300555566667', 'SBIN0001111', '27', 'submitted');
  add('Priya Textiles', 'hello@priyatextiles.in', 'AAAPT2222M', '70300555566667', 'SBIN0001111', '24', 'approved');
  add('Kiran Logistics', 'ap@kiranlogistics.in', 'AAAPK1111L', '60200987654321', 'ICIC0000456', '33', 'submitted', 'AAAPK9999L');
  add('Ravi Steel Works', 'accounts@ravisteel.in', 'AAARS3333K', '80400111122223', 'AXIS0000789', '29', 'submitted', '', 1);
  add('Acme Foods', 'finance@acmefoods.in', '', '', '', '', 'invited');
}
if (DEMO && !db.prepare('select 1 from users where email=?').get(DEMO_EMAIL)) addUser(DEMO_EMAIL, DEMO_PASS, DEMO);
app.listen(process.env.PORT || 3000, () => console.log('VendorGate on', BASE));