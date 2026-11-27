// Employee Deals - Cloudflare Worker API (D1 database). No paid services.
const enc = new TextEncoder();
const CATS = ['groceries','restaurants','fashion','electronics','home','medical','education','travel','auto','other'];
const GOVS = ['Cairo','Giza','Alexandria','Qalyubia','Sharqia','Dakahlia','Gharbia','Monufia','Beheira','Kafr El Sheikh','Damietta','Port Said','Ismailia','Suez','North Sinai','South Sinai','Faiyum','Beni Suef','Minya','Assiut','Sohag','Qena','Luxor','Aswan','Red Sea','New Valley','Matrouh'];
const MAX_IMG = 450000; // bytes of base64

const json = (d, s = 200, h = {}) => new Response(JSON.stringify(d), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
class HttpErr extends Error { constructor(s, m) { super(m); this.s = s; } }
const bad = (m, s = 400) => { throw new HttpErr(s, m); };

const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const unhex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
const b64u = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hashPw(pw, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: 100000 }, key, 256);
  return hex(bits);
}
async function hmac(secret, data) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return b64u(await crypto.subtle.sign('HMAC', k, enc.encode(data)));
}
const safeEq = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

async function mkToken(env, uid) {
  const exp = Math.floor(Date.now() / 1000) + 7 * 86400;
  const p = `${uid}.${exp}`;
  return `${p}.${await hmac(env.AUTH_SECRET, p)}`;
}
async function readToken(env, tok) {
  if (!tok) return null;
  const parts = tok.split('.');
  if (parts.length !== 3) return null;
  const p = `${parts[0]}.${parts[1]}`;
  if (!safeEq(await hmac(env.AUTH_SECRET, p), parts[2])) return null;
  if (+parts[1] < Date.now() / 1000) return null;
  return +parts[0];
}
const cookieOf = (req, n) => { const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|; )' + n + '=([^;]*)')); return m ? m[1] : null; };

const q = (env, sql, ...a) => env.DB.prepare(sql).bind(...a);
const all = async (env, sql, ...a) => (await q(env, sql, ...a).all()).results;
const one = (env, sql, ...a) => q(env, sql, ...a).first();
const run = (env, sql, ...a) => q(env, sql, ...a).run();
const str = (v, max = 300) => (v == null ? '' : String(v)).trim().slice(0, max);
const num = (v, d = 0) => { if (v == null || v === '') return d; const n = Number(v); return Number.isFinite(n) ? n : d; };
const nowIso = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const dateOk = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');

async function settings(env) {
  const rows = await all(env, 'SELECT key,value FROM settings');
  return Object.fromEntries(rows.map(r => [r.key, r.value]));
}
async function notify(env, uid, title, body, link) {
  if (!uid) return;
  await run(env, 'INSERT INTO notifications(user_id,title,body,link) VALUES(?,?,?,?)', uid, str(title, 150), str(body, 400), link || null);
}
async function throttle(env, key, max, windowSec) {
  const now = Math.floor(Date.now() / 1000);
  const r = await one(env, 'SELECT n,reset_at FROM attempts WHERE k=?', key);
  if (!r || r.reset_at < now) { await run(env, 'INSERT OR REPLACE INTO attempts(k,n,reset_at) VALUES(?,?,?)', key, 1, now + windowSec); return; }
  if (r.n >= max) bad('too_many_attempts', 429);
  await run(env, 'UPDATE attempts SET n=n+1 WHERE k=?', key);
}

// offer visibility: approved, within dates, merchant approved
const LIVE = `o.status='approved' AND date(o.start_at)<=date('now') AND date(o.end_at)>=date('now') AND m.status='approved' AND (o.stock IS NULL OR o.stock>0)`;
const OFFER_COLS = `o.id,o.merchant_id,o.title,o.title_en,o.description,o.terms,o.kind,o.category,o.governorate,o.company_id,o.original_price,o.discount_price,o.start_at,o.end_at,o.stock,o.image_id,o.status,o.reject_reason,o.featured,o.views,o.created_at,
  m.store_name,m.logo_id,m.plan,m.status AS merchant_status,
  ROUND(100.0*(o.original_price-o.discount_price)/o.original_price) AS pct,
  (SELECT ROUND(AVG(rating),1) FROM reviews r WHERE r.offer_id=o.id) AS rating,
  (SELECT COUNT(*) FROM reviews r WHERE r.offer_id=o.id) AS rating_n`;

async function saveImage(env, uid, dataUrl) {
  if (!dataUrl) return null;
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!m) bad('bad_image');
  if (m[2].length > MAX_IMG) bad('image_too_large');
  const r = await run(env, 'INSERT INTO images(owner_id,mime,data) VALUES(?,?,?)', uid, m[1], m[2]);
  return r.meta.last_row_id;
}

async function viewer(env, req) {
  const uid = await readToken(env, cookieOf(req, 'ed_session'));
  if (!uid) return null;
  const u = await one(env, 'SELECT id,email,name,phone,role,status,company_id,verification,governorate,seen_bc,proof FROM users WHERE id=?', uid);
  if (!u || u.status !== 'active') return null;
  if (u.role === 'merchant') u.merchant = await one(env, 'SELECT * FROM merchants WHERE user_id=?', u.id);
  return u;
}
const needUser = u => { if (!u) bad('login_required', 401); return u; };
const needRole = (u, ...roles) => { needUser(u); if (!roles.includes(u.role)) bad('forbidden', 403); return u; };
const needMerchant = u => { needRole(u, 'merchant'); if (!u.merchant) bad('no_store', 403); return u.merchant; };
const needApprovedMerchant = u => { const m = needMerchant(u); if (m.status !== 'approved') bad('store_not_approved', 403); return m; };

function setCookie(tok, maxAge) {
  return `ed_session=${tok}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
const validEmail = e => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e);

async function createUser(env, { email, name, phone, password, role }) {
  email = str(email, 200).toLowerCase(); name = str(name, 100); phone = str(phone, 30);
  if (!validEmail(email)) bad('bad_email');
  if (name.length < 2) bad('bad_name');
  if (!password || password.length < 8 || password.length > 200) bad('weak_password');
  if (await one(env, 'SELECT id FROM users WHERE email=?', email)) bad('email_taken', 409);
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  const ph = await hashPw(password, salt);
  const r = await run(env, 'INSERT INTO users(email,name,phone,pass_hash,salt,role) VALUES(?,?,?,?,?,?)', email, name, phone, ph, salt, role);
  return r.meta.last_row_id;
}

const publicUser = u => u && ({ id: u.id, email: u.email, name: u.name, phone: u.phone, role: u.role, company_id: u.company_id, verification: u.verification, governorate: u.governorate, merchant: u.merchant ? { id: u.merchant.id, store_name: u.merchant.store_name, status: u.merchant.status, plan: u.merchant.plan, commission_rate: u.merchant.commission_rate, license_no: u.merchant.license_no, governorate: u.merchant.governorate, description: u.merchant.description, address: u.merchant.address, phone: u.merchant.phone, website: u.merchant.website, logo_id: u.merchant.logo_id } : undefined });

// ------------------------------------------------------------------ routes
const routes = [];
const R = (method, path, fn) => routes.push([method, new RegExp('^' + path.replace(/:(\w+)/g, '(?<$1>[^/]+)') + '$'), fn]);

R('GET', '/api/meta', async ({ env }) => {
  const companies = await all(env, "SELECT id,name,name_en FROM companies WHERE status='approved' ORDER BY name");
  const s = await settings(env);
  const hasAdmin = !!(await one(env, "SELECT id FROM users WHERE role='admin' LIMIT 1"));
  return json({ cats: CATS, govs: GOVS, companies, settings: { pro_price: s.pro_price, featured_price: s.featured_price, free_offer_limit: s.free_offer_limit, default_commission: s.default_commission, contact_email: s.contact_email }, has_admin: hasAdmin });
});

R('POST', '/api/auth/register', async ({ env, req, body }) => {
  await throttle(env, 'reg:' + (req.headers.get('cf-connecting-ip') || 'x'), 40, 3600);
  const uid = await createUser(env, { ...body, role: 'employee' });
  let companyId = null;
  if (body.company_id) {
    const c = await one(env, "SELECT id FROM companies WHERE id=? AND status='approved'", num(body.company_id));
    if (!c) bad('bad_company'); companyId = c.id;
  } else if (str(body.new_company, 100).length >= 2) {
    const nm = str(body.new_company, 100);
    const ex = await one(env, 'SELECT id FROM companies WHERE lower(name)=lower(?)', nm);
    if (ex) companyId = ex.id; else { const r = await run(env, "INSERT INTO companies(name,status,created_by) VALUES(?, 'pending', ?)", nm, uid); companyId = r.meta.last_row_id; }
  } else bad('company_required');
  const proof = str(body.proof, 200);
  if (proof.length < 3) bad('proof_required');
  const gov = GOVS.includes(body.governorate) ? body.governorate : null;
  await run(env, "UPDATE users SET company_id=?, proof=?, verification='pending', governorate=? WHERE id=?", companyId, proof, gov, uid);
  const admins = await all(env, "SELECT id FROM users WHERE role='admin'");
  for (const a of admins) await notify(env, a.id, 'New employee awaiting verification', str(body.name, 100), '#/admin/employees');
  return json({ ok: true }, 200, { 'set-cookie': setCookie(await mkToken(env, uid), 604800) });
});

R('POST', '/api/auth/register-merchant', async ({ env, req, body }) => {
  await throttle(env, 'reg:' + (req.headers.get('cf-connecting-ip') || 'x'), 40, 3600);
  const store = str(body.store_name, 100);
  if (store.length < 2) bad('bad_store');
  const gov = GOVS.includes(body.governorate) ? body.governorate : null;
  if (!gov) bad('bad_governorate');
  const s = await settings(env);
  const uid = await createUser(env, { ...body, role: 'merchant' });
  await run(env, 'INSERT INTO merchants(user_id,store_name,description,governorate,address,phone,website,license_no,commission_rate) VALUES(?,?,?,?,?,?,?,?,?)', uid, store, str(body.description, 600), gov, str(body.address, 200), str(body.phone, 30), str(body.website, 200), str(body.license_no, 60), num(s.default_commission, 5));
  const admins = await all(env, "SELECT id FROM users WHERE role='admin'");
  for (const a of admins) await notify(env, a.id, 'New merchant awaiting approval', store, '#/admin/merchants');
  return json({ ok: true }, 200, { 'set-cookie': setCookie(await mkToken(env, uid), 604800) });
});

R('POST', '/api/auth/login', async ({ env, req, body }) => {
  const email = str(body.email, 200).toLowerCase();
  await throttle(env, 'login:' + email + ':' + (req.headers.get('cf-connecting-ip') || 'x'), 8, 900);
  const u = await one(env, 'SELECT * FROM users WHERE email=?', email);
  const fake = '00'.repeat(16);
  const h = await hashPw(String(body.password || ''), u ? u.salt : fake);
  if (!u || !safeEq(h, u.pass_hash)) bad('bad_credentials', 401);
  if (u.status !== 'active') bad('suspended', 403);
  return json({ ok: true }, 200, { 'set-cookie': setCookie(await mkToken(env, u.id), 604800) });
});
R('POST', '/api/auth/logout', async () => json({ ok: true }, 200, { 'set-cookie': setCookie('', 0) }));
R('GET', '/api/me', async ({ user, env }) => {
  if (!user) return json({ user: null });
  const unread = (await one(env, 'SELECT COUNT(*) c FROM notifications WHERE user_id=? AND read=0', user.id)).c;
  const bc = user.role === 'employee' ? (await one(env, 'SELECT COUNT(*) c FROM broadcasts WHERE id>?', user.seen_bc)).c : 0;
  return json({ user: publicUser(user), unread: unread + bc });
});
R('PUT', '/api/me', async ({ user, env, body }) => {
  needUser(user);
  const gov = GOVS.includes(body.governorate) ? body.governorate : null;
  await run(env, 'UPDATE users SET name=?, phone=?, governorate=? WHERE id=?', str(body.name, 100) || user.name, str(body.phone, 30), gov, user.id);
  return json({ ok: true });
});
R('POST', '/api/me/password', async ({ user, env, body }) => {
  needUser(user);
  const full = await one(env, 'SELECT salt,pass_hash FROM users WHERE id=?', user.id);
  if (!safeEq(await hashPw(String(body.old || ''), full.salt), full.pass_hash)) bad('bad_credentials', 401);
  if (!body.new || body.new.length < 8) bad('weak_password');
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  await run(env, 'UPDATE users SET salt=?, pass_hash=? WHERE id=?', salt, await hashPw(body.new, salt), user.id);
  return json({ ok: true });
});
R('POST', '/api/me/reverify', async ({ user, env, body }) => {
  needRole(user, 'employee');
  if (user.verification === 'verified') bad('already_verified');
  const proof = str(body.proof, 200); if (proof.length < 3) bad('proof_required');
  let cid = user.company_id;
  if (body.company_id) { const c = await one(env, "SELECT id FROM companies WHERE id=? AND status='approved'", num(body.company_id)); if (!c) bad('bad_company'); cid = c.id; }
  await run(env, "UPDATE users SET proof=?, company_id=?, verification='pending' WHERE id=?", proof, cid, user.id);
  return json({ ok: true });
});
R('POST', '/api/admin/claim', async ({ user, env }) => {
  needUser(user);
  // Locked: only the email in the ADMIN_EMAIL secret may claim the first admin. Unset = claim disabled.
  if (!env.ADMIN_EMAIL || user.email !== String(env.ADMIN_EMAIL).trim().toLowerCase()) bad('forbidden', 403);
  if (await one(env, "SELECT id FROM users WHERE role='admin' LIMIT 1")) bad('admin_exists', 403);
  await run(env, "UPDATE users SET role='admin' WHERE id=?", user.id);
  await run(env, "DELETE FROM merchants WHERE user_id=?", user.id);
  return json({ ok: true });
});

// ---- images
R('GET', '/api/img/:id', async ({ env, params }) => {
  const im = await one(env, 'SELECT mime,data FROM images WHERE id=?', num(params.id));
  if (!im) return new Response('not found', { status: 404 });
  const bin = Uint8Array.from(atob(im.data), c => c.charCodeAt(0));
  return new Response(bin, { headers: { 'content-type': im.mime, 'cache-control': 'public, max-age=86400', 'x-content-type-options': 'nosniff' } });
});

// ---- public offers
R('GET', '/api/offers', async ({ env, url, user }) => {
  const p = url.searchParams; const where = [LIVE]; const args = [];
  if (p.get('category') && CATS.includes(p.get('category'))) { where.push('o.category=?'); args.push(p.get('category')); }
  if (p.get('gov') && GOVS.includes(p.get('gov'))) { where.push("(o.governorate=? OR o.governorate='all')"); args.push(p.get('gov')); }
  if (p.get('q')) { const k = '%' + str(p.get('q'), 60).replace(/[%_]/g, '') + '%'; where.push('(o.title LIKE ? OR o.title_en LIKE ? OR o.description LIKE ? OR m.store_name LIKE ?)'); args.push(k, k, k, k); }
  if (p.get('merchant')) { where.push('o.merchant_id=?'); args.push(num(p.get('merchant'))); }
  if (user && user.role === 'employee' && user.verification === 'verified' && user.company_id) { where.push('(o.company_id IS NULL OR o.company_id=?)'); args.push(user.company_id); }
  else if (!(user && user.role === 'admin')) where.push('o.company_id IS NULL');
  const sort = { new: 'o.id DESC', discount: 'pct DESC', ending: 'o.end_at ASC', price: 'o.discount_price ASC' }[p.get('sort')] || 'o.featured DESC, m.plan="featured" DESC, o.id DESC';
  const lim = Math.min(num(p.get('limit'), 40), 100), off = num(p.get('offset'), 0);
  const rows = await all(env, `SELECT ${OFFER_COLS} FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE ${where.join(' AND ')} ORDER BY ${sort} LIMIT ? OFFSET ?`, ...args, lim, off);
  let favs = [];
  if (user) favs = (await all(env, 'SELECT offer_id FROM favorites WHERE user_id=?', user.id)).map(r => r.offer_id);
  return json({ offers: rows, favs });
});
R('GET', '/api/offers/:id', async ({ env, params, user }) => {
  const id = num(params.id);
  const o = await one(env, `SELECT ${OFFER_COLS}, m.description AS store_desc, m.governorate AS store_gov, m.address, m.phone AS store_phone FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE o.id=?`, id);
  if (!o) bad('not_found', 404);
  const owner = user && user.merchant && user.merchant.id === o.merchant_id;
  const live = o.status === 'approved' && o.merchant_status === 'approved' && o.end_at >= nowIso().slice(0, 10) && o.start_at <= nowIso().slice(0, 10);
  if (!live && !owner && !(user && user.role === 'admin')) bad('not_found', 404);
  if (o.company_id && !owner && !(user && user.role === 'admin') && !(user && user.company_id === o.company_id && user.verification === 'verified')) bad('not_found', 404);
  if (!owner) await run(env, 'UPDATE offers SET views=views+1 WHERE id=?', id);
  const reviews = await all(env, 'SELECT r.rating,r.comment,r.created_at,u.name FROM reviews r JOIN users u ON u.id=r.user_id WHERE r.offer_id=? ORDER BY r.id DESC LIMIT 20', id);
  const fav = user ? !!(await one(env, 'SELECT 1 x FROM favorites WHERE user_id=? AND offer_id=?', user.id, id)) : false;
  if (!(user && (user.role === 'admin' || owner))) delete o.reject_reason;
  return json({ offer: o, reviews, fav, live });
});
R('GET', '/api/stores/:id', async ({ env, params }) => {
  const m = await one(env, "SELECT id,store_name,description,governorate,address,phone,website,logo_id,plan,(SELECT ROUND(AVG(rating),1) FROM reviews r WHERE r.merchant_id=merchants.id) AS rating,(SELECT COUNT(*) FROM reviews r WHERE r.merchant_id=merchants.id) AS rating_n FROM merchants WHERE id=? AND status='approved'", num(params.id));
  if (!m) bad('not_found', 404);
  return json({ store: m });
});

R('POST', '/api/favorites/:id', async ({ env, params, user }) => {
  needUser(user); const id = num(params.id);
  if (!(await one(env, 'SELECT id FROM offers WHERE id=?', id))) bad('not_found', 404);
  const ex = await one(env, 'SELECT 1 x FROM favorites WHERE user_id=? AND offer_id=?', user.id, id);
  if (ex) await run(env, 'DELETE FROM favorites WHERE user_id=? AND offer_id=?', user.id, id);
  else await run(env, 'INSERT INTO favorites(user_id,offer_id) VALUES(?,?)', user.id, id);
  return json({ fav: !ex });
});
R('GET', '/api/favorites', async ({ env, user }) => {
  needUser(user);
  const rows = await all(env, `SELECT ${OFFER_COLS} FROM favorites f JOIN offers o ON o.id=f.offer_id JOIN merchants m ON m.id=o.merchant_id WHERE f.user_id=? AND ${LIVE} ORDER BY o.id DESC`, user.id);
  return json({ offers: rows });
});

// ---- orders (employee)
R('POST', '/api/orders', async ({ env, user, body }) => {
  needRole(user, 'employee');
  if (user.verification !== 'verified') bad('not_verified', 403);
  const qty = Math.max(1, Math.min(20, num(body.qty, 1) | 0));
  const o = await one(env, `SELECT o.*, m.status mstatus, m.user_id muser, m.commission_rate FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE o.id=?`, num(body.offer_id));
  const today = nowIso().slice(0, 10);
  if (!o || o.status !== 'approved' || o.mstatus !== 'approved' || o.end_at < today || o.start_at > today) bad('offer_unavailable', 409);
  if (o.company_id && o.company_id !== user.company_id) bad('offer_unavailable', 409);
  if (o.stock !== null) {
    const r = await run(env, 'UPDATE offers SET stock=stock-? WHERE id=? AND stock>=?', qty, o.id, qty);
    if (!r.meta.changes) bad('out_of_stock', 409);
  }
  const code = 'ED-' + hex(crypto.getRandomValues(new Uint8Array(3))).toUpperCase();
  const total = Math.round(o.discount_price * qty * 100) / 100;
  const r = await run(env, 'INSERT INTO orders(code,offer_id,merchant_id,user_id,qty,unit_price,total,commission_rate,note) VALUES(?,?,?,?,?,?,?,?,?)', code, o.id, o.merchant_id, user.id, qty, o.discount_price, total, o.commission_rate, str(body.note, 300));
  await notify(env, o.muser, 'New order ' + code, `${o.title} x${qty}`, '#/merchant/orders');
  return json({ ok: true, id: r.meta.last_row_id, code });
});
R('GET', '/api/orders', async ({ env, user }) => {
  needRole(user, 'employee');
  const rows = await all(env, `SELECT ord.*, o.title, o.title_en, m.store_name, m.phone AS store_phone, (SELECT 1 FROM reviews r WHERE r.order_id=ord.id) AS reviewed FROM orders ord JOIN offers o ON o.id=ord.offer_id JOIN merchants m ON m.id=ord.merchant_id WHERE ord.user_id=? ORDER BY ord.id DESC LIMIT 200`, user.id);
  return json({ orders: rows });
});
R('POST', '/api/orders/:id/cancel', async ({ env, user, params }) => {
  needRole(user, 'employee');
  const o = await one(env, 'SELECT * FROM orders WHERE id=? AND user_id=?', num(params.id), user.id);
  if (!o) bad('not_found', 404);
  if (o.status !== 'pending') bad('cannot_cancel', 409);
  await run(env, "UPDATE orders SET status='cancelled', updated_at=datetime('now') WHERE id=?", o.id);
  await run(env, 'UPDATE offers SET stock=stock+? WHERE id=? AND stock IS NOT NULL', o.qty, o.offer_id);
  const m = await one(env, 'SELECT user_id FROM merchants WHERE id=?', o.merchant_id);
  await notify(env, m.user_id, 'Order cancelled ' + o.code, '', '#/merchant/orders');
  return json({ ok: true });
});
R('POST', '/api/orders/:id/review', async ({ env, user, params, body }) => {
  needRole(user, 'employee');
  const o = await one(env, 'SELECT * FROM orders WHERE id=? AND user_id=?', num(params.id), user.id);
  if (!o) bad('not_found', 404);
  if (o.status !== 'completed') bad('not_completed', 409);
  const rating = num(body.rating); if (!(rating >= 1 && rating <= 5)) bad('bad_rating');
  if (await one(env, 'SELECT 1 x FROM reviews WHERE order_id=?', o.id)) bad('already_reviewed', 409);
  await run(env, 'INSERT INTO reviews(order_id,offer_id,merchant_id,user_id,rating,comment) VALUES(?,?,?,?,?,?)', o.id, o.offer_id, o.merchant_id, user.id, Math.round(rating), str(body.comment, 500));
  return json({ ok: true });
});

// ---- notifications
R('GET', '/api/notifications', async ({ env, user }) => {
  needUser(user);
  const n = await all(env, 'SELECT id,title,body,link,read,created_at FROM notifications WHERE user_id=? ORDER BY id DESC LIMIT 60', user.id);
  let bc = [];
  if (user.role === 'employee') bc = await all(env, 'SELECT id,title,link,created_at FROM broadcasts ORDER BY id DESC LIMIT 20');
  return json({ notifications: n, broadcasts: bc, seen_bc: user.seen_bc });
});
R('POST', '/api/notifications/read', async ({ env, user }) => {
  needUser(user);
  await run(env, 'UPDATE notifications SET read=1 WHERE user_id=?', user.id);
  const mx = await one(env, 'SELECT COALESCE(MAX(id),0) m FROM broadcasts');
  await run(env, 'UPDATE users SET seen_bc=? WHERE id=?', mx.m, user.id);
  return json({ ok: true });
});

// ---- complaints
R('POST', '/api/complaints', async ({ env, user, body }) => {
  needUser(user);
  const subject = str(body.subject, 120), text = str(body.body, 1000);
  if (subject.length < 3 || text.length < 5) bad('bad_complaint');
  let oid = null, mid = null;
  if (body.order_id) {
    const o = await one(env, 'SELECT id,merchant_id,user_id FROM orders WHERE id=?', num(body.order_id));
    const mine = o && (o.user_id === user.id || (user.merchant && user.merchant.id === o.merchant_id));
    if (!mine) bad('not_found', 404); oid = o.id; mid = o.merchant_id;
  }
  await run(env, 'INSERT INTO complaints(user_id,order_id,merchant_id,subject,body) VALUES(?,?,?,?,?)', user.id, oid, mid, subject, text);
  const admins = await all(env, "SELECT id FROM users WHERE role='admin'");
  for (const a of admins) await notify(env, a.id, 'New complaint', subject, '#/admin/complaints');
  return json({ ok: true });
});
R('GET', '/api/complaints', async ({ env, user }) => {
  needUser(user);
  return json({ complaints: await all(env, 'SELECT id,subject,body,status,admin_reply,created_at,order_id FROM complaints WHERE user_id=? ORDER BY id DESC', user.id) });
});

// ---- merchant
R('PUT', '/api/merchant/profile', async ({ env, user, body }) => {
  const m = needMerchant(user);
  const gov = GOVS.includes(body.governorate) ? body.governorate : m.governorate;
  const logo = body.logo ? await saveImage(env, user.id, body.logo) : m.logo_id;
  await run(env, 'UPDATE merchants SET store_name=?,description=?,governorate=?,address=?,phone=?,website=?,license_no=?,logo_id=? WHERE id=?', str(body.store_name, 100) || m.store_name, str(body.description, 600), gov, str(body.address, 200), str(body.phone, 30), str(body.website, 200), str(body.license_no, 60), logo, m.id);
  return json({ ok: true });
});
async function validateOffer(env, m, b) {
  const title = str(b.title, 120); if (title.length < 3) bad('bad_title');
  const category = CATS.includes(b.category) ? b.category : bad('bad_category');
  const gov = b.governorate === 'all' || GOVS.includes(b.governorate) ? b.governorate : bad('bad_governorate');
  const orig = num(b.original_price), disc = num(b.discount_price);
  if (!(orig > 0) || !(disc > 0) || disc >= orig) bad('bad_price');
  if (!dateOk(b.start_at) || !dateOk(b.end_at) || b.end_at < b.start_at) bad('bad_dates');
  if (category === 'medical' && str(m.license_no, 60).length < 3) bad('license_required');
  let company = null;
  if (b.company_id) { const c = await one(env, "SELECT id FROM companies WHERE id=? AND status='approved'", num(b.company_id)); if (!c) bad('bad_company'); company = c.id; }
  const stock = b.stock === '' || b.stock == null ? null : Math.max(0, Math.floor(num(b.stock)));
  return { title, title_en: str(b.title_en, 120), description: str(b.description, 1500), terms: str(b.terms, 600), kind: b.kind === 'service' ? 'service' : 'product', category, governorate: gov, company, orig, disc, start: b.start_at, end: b.end_at, stock };
}
async function checkOfferLimit(env, m, excludeId) {
  if (m.plan !== 'free') return;
  const s = await settings(env); const lim = num(s.free_offer_limit, 3);
  const c = await one(env, "SELECT COUNT(*) c FROM offers WHERE merchant_id=? AND status IN ('pending','approved','paused') AND date(end_at)>=date('now') AND id<>?", m.id, excludeId || 0);
  if (c.c >= lim) bad('free_limit', 402);
}
R('POST', '/api/merchant/offers', async ({ env, user, body }) => {
  const m = needApprovedMerchant(user);
  const v = await validateOffer(env, m, body);
  await checkOfferLimit(env, m, 0);
  const img = await saveImage(env, user.id, body.image);
  const r = await run(env, 'INSERT INTO offers(merchant_id,title,title_en,description,terms,kind,category,governorate,company_id,original_price,discount_price,start_at,end_at,stock,image_id) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)', m.id, v.title, v.title_en, v.description, v.terms, v.kind, v.category, v.governorate, v.company, v.orig, v.disc, v.start, v.end, v.stock, img);
  const admins = await all(env, "SELECT id FROM users WHERE role='admin'");
  for (const a of admins) await notify(env, a.id, 'Offer awaiting review', v.title, '#/admin/offers');
  return json({ ok: true, id: r.meta.last_row_id });
});
R('PUT', '/api/merchant/offers/:id', async ({ env, user, params, body }) => {
  const m = needApprovedMerchant(user);
  const o = await one(env, 'SELECT * FROM offers WHERE id=? AND merchant_id=?', num(params.id), m.id);
  if (!o) bad('not_found', 404);
  const v = await validateOffer(env, m, body);
  const img = body.image ? await saveImage(env, user.id, body.image) : o.image_id;
  await run(env, "UPDATE offers SET title=?,title_en=?,description=?,terms=?,kind=?,category=?,governorate=?,company_id=?,original_price=?,discount_price=?,start_at=?,end_at=?,stock=?,image_id=?,status='pending',reject_reason=NULL,featured=CASE WHEN ?='featured' THEN featured ELSE 0 END,updated_at=datetime('now') WHERE id=?", v.title, v.title_en, v.description, v.terms, v.kind, v.category, v.governorate, v.company, v.orig, v.disc, v.start, v.end, v.stock, img, m.plan, o.id);
  return json({ ok: true });
});
R('POST', '/api/merchant/offers/:id/toggle', async ({ env, user, params }) => {
  const m = needApprovedMerchant(user);
  const o = await one(env, 'SELECT * FROM offers WHERE id=? AND merchant_id=?', num(params.id), m.id);
  if (!o) bad('not_found', 404);
  if (!['approved', 'paused'].includes(o.status)) bad('cannot_toggle', 409);
  await run(env, 'UPDATE offers SET status=? WHERE id=?', o.status === 'approved' ? 'paused' : 'approved', o.id);
  return json({ ok: true });
});
R('GET', '/api/merchant/offers', async ({ env, user }) => {
  const m = needMerchant(user);
  const rows = await all(env, `SELECT ${OFFER_COLS}, (SELECT COUNT(*) FROM orders x WHERE x.offer_id=o.id) AS orders_n FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE o.merchant_id=? ORDER BY o.id DESC`, m.id);
  return json({ offers: rows });
});
R('GET', '/api/merchant/orders', async ({ env, user }) => {
  const m = needMerchant(user);
  const rows = await all(env, 'SELECT ord.*, o.title, u.name AS customer, u.phone AS customer_phone, c.name AS company FROM orders ord JOIN offers o ON o.id=ord.offer_id JOIN users u ON u.id=ord.user_id LEFT JOIN companies c ON c.id=u.company_id WHERE ord.merchant_id=? ORDER BY ord.id DESC LIMIT 300', m.id);
  return json({ orders: rows });
});
const FLOW = { pending: ['confirmed', 'rejected'], confirmed: ['completed', 'cancelled'] };
R('POST', '/api/merchant/orders/:id/status', async ({ env, user, params, body }) => {
  const m = needMerchant(user);
  const o = await one(env, 'SELECT * FROM orders WHERE id=? AND merchant_id=?', num(params.id), m.id);
  if (!o) bad('not_found', 404);
  const to = body.status;
  if (!(FLOW[o.status] || []).includes(to)) bad('bad_transition', 409);
  const commission = to === 'completed' ? Math.round(o.total * o.commission_rate) / 100 : 0;
  await run(env, "UPDATE orders SET status=?, commission=?, updated_at=datetime('now') WHERE id=?", to, commission, o.id);
  if (to === 'rejected' || to === 'cancelled') await run(env, 'UPDATE offers SET stock=stock+? WHERE id=? AND stock IS NOT NULL', o.qty, o.offer_id);
  if (to === 'completed' && commission > 0) await run(env, "INSERT INTO ledger(merchant_id,kind,amount,order_id,note) VALUES(?, 'commission', ?, ?, ?)", m.id, commission, o.id, 'Order ' + o.code);
  await notify(env, o.user_id, `Order ${o.code}: ${to}`, '', '#/orders');
  return json({ ok: true });
});
R('GET', '/api/merchant/report', async ({ env, user }) => {
  const m = needMerchant(user);
  const totals = await one(env, "SELECT COUNT(*) orders, COALESCE(SUM(CASE WHEN status='completed' THEN total END),0) sales, COALESCE(SUM(CASE WHEN status='completed' THEN commission END),0) commission, SUM(status='pending') pending, SUM(status='completed') completed FROM orders WHERE merchant_id=?", m.id);
  const daily = await all(env, "SELECT date(created_at) d, COUNT(*) n, COALESCE(SUM(CASE WHEN status='completed' THEN total END),0) sales FROM orders WHERE merchant_id=? AND created_at>=date('now','-29 days') GROUP BY d ORDER BY d", m.id);
  const top = await all(env, "SELECT o.title, COUNT(*) n, COALESCE(SUM(CASE WHEN ord.status='completed' THEN ord.total END),0) sales FROM orders ord JOIN offers o ON o.id=ord.offer_id WHERE ord.merchant_id=? GROUP BY o.id ORDER BY sales DESC, n DESC LIMIT 5", m.id);
  const views = await one(env, 'SELECT COALESCE(SUM(views),0) v FROM offers WHERE merchant_id=?', m.id);
  const due = await one(env, "SELECT COALESCE(SUM(amount),0) a FROM ledger WHERE merchant_id=? AND status='due'", m.id);
  const rating = await one(env, 'SELECT ROUND(AVG(rating),1) r, COUNT(*) n FROM reviews WHERE merchant_id=?', m.id);
  return json({ totals, daily, top, views: views.v, due: due.a, rating });
});
R('GET', '/api/merchant/ledger', async ({ env, user }) => {
  const m = needMerchant(user);
  return json({ ledger: await all(env, 'SELECT id,kind,amount,status,note,created_at,paid_at FROM ledger WHERE merchant_id=? ORDER BY id DESC LIMIT 200', m.id) });
});

// ---- admin
const A = (method, path, fn) => R(method, path, async c => { needRole(c.user, 'admin'); return fn(c); });
A('GET', '/api/admin/stats', async ({ env }) => {
  const c = async sql => (await one(env, sql)).c;
  const t = await one(env, "SELECT COALESCE(SUM(CASE WHEN status='completed' THEN total END),0) gmv, COALESCE(SUM(CASE WHEN status='completed' THEN commission END),0) commission, COUNT(*) orders FROM orders");
  const led = await all(env, "SELECT kind, status, COALESCE(SUM(amount),0) a FROM ledger WHERE status<>'void' GROUP BY kind, status");
  const daily = await all(env, "SELECT date(created_at) d, COUNT(*) n FROM orders WHERE created_at>=date('now','-29 days') GROUP BY d ORDER BY d");
  const byCat = await all(env, "SELECT o.category, COUNT(*) n FROM orders ord JOIN offers o ON o.id=ord.offer_id GROUP BY o.category ORDER BY n DESC");
  return json({
    employees: await c("SELECT COUNT(*) c FROM users WHERE role='employee'"), verified: await c("SELECT COUNT(*) c FROM users WHERE verification='verified'"),
    pending_employees: await c("SELECT COUNT(*) c FROM users WHERE verification='pending'"),
    merchants: await c("SELECT COUNT(*) c FROM merchants WHERE status='approved'"), pending_merchants: await c("SELECT COUNT(*) c FROM merchants WHERE status='pending'"),
    offers_live: await c(`SELECT COUNT(*) c FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE ${LIVE}`), pending_offers: await c("SELECT COUNT(*) c FROM offers WHERE status='pending'"),
    expired_offers: await c("SELECT COUNT(*) c FROM offers WHERE status='approved' AND date(end_at)<date('now')"),
    companies: await c("SELECT COUNT(*) c FROM companies WHERE status='approved'"), pending_companies: await c("SELECT COUNT(*) c FROM companies WHERE status='pending'"),
    open_complaints: await c("SELECT COUNT(*) c FROM complaints WHERE status='open'"),
    totals: t, ledger: led, daily, byCat });
});
A('GET', '/api/admin/employees', async ({ env, url }) => {
  const st = url.searchParams.get('status');
  const rows = await all(env, `SELECT u.id,u.name,u.email,u.phone,u.status,u.verification,u.proof,u.governorate,u.created_at,c.name company,c.status company_status FROM users u LEFT JOIN companies c ON c.id=u.company_id WHERE u.role='employee' ${st ? 'AND u.verification=?' : ''} ORDER BY u.id DESC LIMIT 500`, ...(st ? [st] : []));
  return json({ employees: rows });
});
A('POST', '/api/admin/employees/:id', async ({ env, params, body, user }) => {
  const u = await one(env, "SELECT * FROM users WHERE id=? AND role='employee'", num(params.id));
  if (!u) bad('not_found', 404);
  if (body.verification) {
    if (!['verified', 'rejected', 'pending'].includes(body.verification)) bad('bad_value');
    await run(env, 'UPDATE users SET verification=? WHERE id=?', body.verification, u.id);
    if (body.verification === 'verified' && u.company_id) await run(env, "UPDATE companies SET status='approved' WHERE id=? AND status='pending'", u.company_id);
    await notify(env, u.id, body.verification === 'verified' ? 'Your employment was verified. You can now order deals.' : 'Verification was not accepted. Check your details and resubmit.', '', '#/profile');
  }
  if (body.status && ['active', 'suspended'].includes(body.status)) await run(env, 'UPDATE users SET status=? WHERE id=?', body.status, u.id);
  return json({ ok: true });
});
A('GET', '/api/admin/companies', async ({ env }) => json({ companies: await all(env, "SELECT c.*, (SELECT COUNT(*) FROM users u WHERE u.company_id=c.id) members, (SELECT COUNT(*) FROM users u WHERE u.company_id=c.id AND u.verification='verified') verified FROM companies c ORDER BY c.status, c.name") }));
A('POST', '/api/admin/companies', async ({ env, body }) => {
  const nm = str(body.name, 100); if (nm.length < 2) bad('bad_name');
  if (await one(env, 'SELECT id FROM companies WHERE lower(name)=lower(?)', nm)) bad('exists', 409);
  await run(env, "INSERT INTO companies(name,name_en,domain,status) VALUES(?,?,?, 'approved')", nm, str(body.name_en, 100), str(body.domain, 100).toLowerCase());
  return json({ ok: true });
});
A('PUT', '/api/admin/companies/:id', async ({ env, params, body }) => {
  const c = await one(env, 'SELECT * FROM companies WHERE id=?', num(params.id)); if (!c) bad('not_found', 404);
  await run(env, 'UPDATE companies SET name=?, name_en=?, domain=?, status=? WHERE id=?', str(body.name, 100) || c.name, body.name_en !== undefined ? str(body.name_en, 100) : c.name_en, body.domain !== undefined ? str(body.domain, 100).toLowerCase() : c.domain, body.status === 'pending' ? 'pending' : 'approved', c.id);
  return json({ ok: true });
});
A('DELETE', '/api/admin/companies/:id', async ({ env, params }) => {
  const id = num(params.id);
  if ((await one(env, 'SELECT COUNT(*) c FROM users WHERE company_id=?', id)).c) bad('company_in_use', 409);
  await run(env, 'DELETE FROM companies WHERE id=?', id); return json({ ok: true });
});
A('GET', '/api/admin/merchants', async ({ env }) => json({ merchants: await all(env, "SELECT m.*, u.email, u.name AS owner, u.status AS user_status, (SELECT COUNT(*) FROM offers o WHERE o.merchant_id=m.id) offers_n, (SELECT COALESCE(SUM(total),0) FROM orders x WHERE x.merchant_id=m.id AND x.status='completed') sales FROM merchants m JOIN users u ON u.id=m.user_id ORDER BY m.id DESC") }));
A('POST', '/api/admin/merchants/:id', async ({ env, params, body }) => {
  const m = await one(env, 'SELECT * FROM merchants WHERE id=?', num(params.id)); if (!m) bad('not_found', 404);
  const sets = [], args = [];
  if (body.status) { if (!['approved', 'suspended', 'pending'].includes(body.status)) bad('bad_value'); sets.push('status=?'); args.push(body.status); }
  if (body.plan) { if (!['free', 'pro', 'featured'].includes(body.plan)) bad('bad_value'); sets.push('plan=?'); args.push(body.plan); if (body.plan === 'free') sets.push('plan_until=NULL'); }
  if (body.plan_until !== undefined && body.plan !== 'free') { sets.push('plan_until=?'); args.push(dateOk(body.plan_until) ? body.plan_until : null); }
  if (body.commission_rate !== undefined) { const r = num(body.commission_rate, -1); if (r < 0 || r > 50) bad('bad_value'); sets.push('commission_rate=?'); args.push(r); }
  if (!sets.length) bad('nothing');
  await run(env, `UPDATE merchants SET ${sets.join(',')} WHERE id=?`, ...args, m.id);
  if (body.status === 'approved' && m.status !== 'approved') await notify(env, m.user_id, 'Your store was approved. You can add offers now.', '', '#/merchant/offers');
  if (body.status === 'suspended') await notify(env, m.user_id, 'Your store was suspended. Contact support.', '', '');
  return json({ ok: true });
});
A('GET', '/api/admin/offers', async ({ env, url }) => {
  const st = url.searchParams.get('status');
  return json({ offers: await all(env, `SELECT ${OFFER_COLS}, m.license_no FROM offers o JOIN merchants m ON m.id=o.merchant_id ${st ? 'WHERE o.status=?' : ''} ORDER BY o.id DESC LIMIT 300`, ...(st ? [st] : [])) });
});
A('POST', '/api/admin/offers/:id', async ({ env, params, body }) => {
  const o = await one(env, 'SELECT o.*, m.user_id muser FROM offers o JOIN merchants m ON m.id=o.merchant_id WHERE o.id=?', num(params.id)); if (!o) bad('not_found', 404);
  if (body.status) {
    if (!['approved', 'rejected', 'paused', 'pending'].includes(body.status)) bad('bad_value');
    await run(env, 'UPDATE offers SET status=?, reject_reason=? WHERE id=?', body.status, body.status === 'rejected' ? str(body.reason, 300) : null, o.id);
    if (body.status === 'approved' && o.status !== 'approved') {
      await notify(env, o.muser, 'Offer approved: ' + o.title, '', '#/merchant/offers');
      if (!o.company_id) await run(env, 'INSERT INTO broadcasts(title,link) VALUES(?,?)', o.title, '#/offer/' + o.id);
    }
    if (body.status === 'rejected') await notify(env, o.muser, 'Offer rejected: ' + o.title, str(body.reason, 300), '#/merchant/offers');
  }
  if (body.featured !== undefined) await run(env, 'UPDATE offers SET featured=? WHERE id=?', body.featured ? 1 : 0, o.id);
  return json({ ok: true });
});
A('GET', '/api/admin/orders', async ({ env }) => json({ orders: await all(env, 'SELECT ord.*, o.title, m.store_name, u.name AS customer FROM orders ord JOIN offers o ON o.id=ord.offer_id JOIN merchants m ON m.id=ord.merchant_id JOIN users u ON u.id=ord.user_id ORDER BY ord.id DESC LIMIT 500') }));
A('GET', '/api/admin/ledger', async ({ env }) => json({ ledger: await all(env, 'SELECT l.*, m.store_name FROM ledger l JOIN merchants m ON m.id=l.merchant_id ORDER BY l.id DESC LIMIT 500') }));
A('POST', '/api/admin/ledger', async ({ env, body }) => {
  const m = await one(env, 'SELECT id FROM merchants WHERE id=?', num(body.merchant_id)); if (!m) bad('not_found', 404);
  if (!['subscription', 'ad', 'feature', 'commission'].includes(body.kind)) bad('bad_value');
  const amt = num(body.amount); if (!(amt > 0)) bad('bad_value');
  await run(env, 'INSERT INTO ledger(merchant_id,kind,amount,note) VALUES(?,?,?,?)', m.id, body.kind, amt, str(body.note, 200));
  return json({ ok: true });
});
A('POST', '/api/admin/ledger/:id', async ({ env, params, body }) => {
  const st = body.status; if (!['paid', 'due', 'void'].includes(st)) bad('bad_value');
  await run(env, "UPDATE ledger SET status=?, paid_at=CASE WHEN ?='paid' THEN datetime('now') ELSE NULL END WHERE id=?", st, st, num(params.id));
  return json({ ok: true });
});
A('GET', '/api/admin/complaints', async ({ env }) => json({ complaints: await all(env, 'SELECT c.*, u.name AS who, u.email, m.store_name FROM complaints c JOIN users u ON u.id=c.user_id LEFT JOIN merchants m ON m.id=c.merchant_id ORDER BY c.status, c.id DESC LIMIT 300') }));
A('POST', '/api/admin/complaints/:id', async ({ env, params, body }) => {
  const c = await one(env, 'SELECT * FROM complaints WHERE id=?', num(params.id)); if (!c) bad('not_found', 404);
  await run(env, 'UPDATE complaints SET status=?, admin_reply=? WHERE id=?', body.status === 'open' ? 'open' : 'resolved', str(body.reply, 500), c.id);
  if (body.reply) await notify(env, c.user_id, 'Reply to your complaint: ' + c.subject, str(body.reply, 300), '');
  return json({ ok: true });
});
A('PUT', '/api/admin/settings', async ({ env, body }) => {
  for (const k of ['default_commission', 'pro_price', 'featured_price', 'free_offer_limit', 'contact_email']) {
    if (body[k] !== undefined) await run(env, 'INSERT OR REPLACE INTO settings(key,value) VALUES(?,?)', k, str(body[k], 100));
  }
  return json({ ok: true });
});
A('POST', '/api/admin/sweep', async ({ env }) => json({ ok: true, expired: await sweep(env) }));

async function sweep(env) {
  const r = await run(env, "UPDATE offers SET status='paused' WHERE status='approved' AND date(end_at)<date('now')");
  await run(env, "UPDATE merchants SET plan='free', plan_until=NULL WHERE plan<>'free' AND plan_until IS NOT NULL AND date(plan_until)<date('now')");
  await run(env, "DELETE FROM attempts WHERE reset_at<strftime('%s','now')");
  return r.meta.changes;
}

const SEC = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()' };

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith('/api/')) {
      const res = await env.ASSETS.fetch(req);
      const h = new Headers(res.headers); for (const k in SEC) h.set(k, SEC[k]);
      h.set('content-security-policy', "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
      return new Response(res.body, { status: res.status, headers: h });
    }
    try {
      if (!['GET', 'HEAD'].includes(req.method)) {
        const origin = req.headers.get('origin');
        if (origin && new URL(origin).host !== url.host) bad('bad_origin', 403);
      }
      let body = {};
      if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
        const ct = req.headers.get('content-type') || '';
        if (ct.includes('application/json')) { const t = await req.text(); if (t.length > 1_500_000) bad('too_large', 413); try { body = t ? JSON.parse(t) : {}; } catch { bad('bad_json'); } }
        else if (req.method !== 'DELETE' && !url.pathname.endsWith('/logout')) bad('bad_content_type', 415);
      }
      const user = await viewer(env, req);
      for (const [m, re, fn] of routes) {
        if (m !== req.method) continue;
        const mt = re.exec(url.pathname);
        if (mt) { const res = await fn({ env, req, url, body, user, params: mt.groups || {} }); const h = new Headers(res.headers); for (const k in SEC) h.set(k, SEC[k]); return new Response(res.body, { status: res.status, headers: h }); }
      }
      return json({ error: 'not_found' }, 404);
    } catch (e) {
      if (e instanceof HttpErr) return json({ error: e.message }, e.s);
      console.error(e && e.stack || e);
      return json({ error: 'server_error' }, 500);
    }
  },
  async scheduled(_e, env) { await sweep(env); }
};
