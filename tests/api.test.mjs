// End-to-end API test against a running instance (local wrangler dev or deployed). Uses a fresh DB.
const BASE = process.env.BASE || 'http://localhost:8787';
let pass = 0, fail = 0; const fails = [];
const ok = (c, name) => { if (c) pass++; else { fail++; fails.push(name); console.log('FAIL', name); } };
class Client { constructor() { this.c = ''; }
  async req(method, path, body) {
    const r = await fetch(BASE + path, { method, headers: { 'content-type': 'application/json', cookie: this.c, origin: BASE }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) this.c = sc.split(';')[0];
    let j = null; try { j = await r.json(); } catch {} return { s: r.status, j };
  } get(p) { return this.req('GET', p); } post(p, b) { return this.req('POST', p, b || {}); } put(p, b) { return this.req('PUT', p, b || {}); } del(p) { return this.req('DELETE', p); } }
const rnd = Math.random().toString(36).slice(2, 7);
const emp = new Client(), emp2 = new Client(), mer = new Client(), adm = new Client(), anon = new Client();
const day = n => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const tinyPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

let r = await anon.get('/api/meta'); ok(r.s === 200 && r.j.cats.length === 10 && r.j.govs.length === 27, 'meta lists 10 categories and 27 governorates');
ok(r.j.has_admin === false, 'fresh db has no admin');
r = await anon.get('/api/me'); ok(r.j.user === null, 'anonymous me is null');
r = await anon.get('/api/admin/stats'); ok(r.s === 401, 'admin stats needs login');

// admin claim
r = await adm.post('/api/auth/register', { name: 'Admin Test', email: `admin${rnd}@example.test`, password: 'password123', new_company: 'Acme Co', proof: 'ID 1' }); ok(r.s === 200, 'register admin candidate');
r = await adm.post('/api/admin/claim'); ok(r.s === 200, 'claim first admin');
r = await emp.post('/api/auth/register', { name: 'Emp One', email: `emp${rnd}@example.test`, password: 'password123', new_company: 'Acme Co', proof: 'EMP-001', governorate: 'Cairo' }); ok(r.s === 200, 'register employee');
r = await emp.post('/api/admin/claim'); ok(r.s === 403, 'second admin claim refused');
r = await emp2.post('/api/auth/register', { name: 'Emp Two', email: `emp2${rnd}@example.test`, password: 'password123', new_company: 'Other Corp', proof: 'EMP-002' }); ok(r.s === 200, 'register employee 2');
r = await anon.post('/api/auth/register', { name: 'X', email: 'bad', password: 'password123' }); ok(r.s === 400, 'bad email rejected');
r = await anon.post('/api/auth/register', { name: 'Xy', email: `short${rnd}@example.test`, password: '123' }); ok(r.s === 400, 'weak password rejected');
r = await anon.post('/api/auth/register', { name: 'Emp One', email: `EMP${rnd}@example.test`, password: 'password123', new_company: 'Acme Co', proof: 'zz' }); ok(r.s === 409, 'duplicate email (case-insensitive) rejected');

// merchant
r = await mer.post('/api/auth/register-merchant', { name: 'Shop Owner', email: `shop${rnd}@example.test`, password: 'password123', store_name: 'Test Store', governorate: 'Giza', phone: '01000000000' }); ok(r.s === 200, 'register merchant');
r = await mer.post('/api/merchant/offers', { title: 'x', category: 'fashion' }); ok(r.s === 403, 'unapproved merchant cannot add offers');
r = await emp.get('/api/merchant/orders'); ok(r.s === 403, 'employee cannot use merchant api');
r = await mer.get('/api/admin/stats'); ok(r.s === 403, 'merchant cannot use admin api');
r = await adm.get('/api/admin/merchants'); const mid = r.j.merchants[0].id; ok(r.j.merchants.length === 1 && r.j.merchants[0].status === 'pending', 'admin sees pending merchant');
r = await adm.post(`/api/admin/merchants/${mid}`, { status: 'approved' }); ok(r.s === 200, 'admin approves merchant');
r = await mer.get('/api/me'); ok(r.j.unread >= 1, 'merchant got approval notification');

const base = { title: 'خصم 20% على الأحذية', category: 'fashion', governorate: 'all', original_price: 1000, discount_price: 800, start_at: day(-1), end_at: day(10), stock: 5, description: 'وصف', image: tinyPng };
r = await mer.post('/api/merchant/offers', { ...base, discount_price: 1200 }); ok(r.s === 400 && r.j.error === 'bad_price', 'discount above original rejected');
r = await mer.post('/api/merchant/offers', { ...base, end_at: day(-5) }); ok(r.s === 400 && r.j.error === 'bad_dates', 'end before start rejected');
r = await mer.post('/api/merchant/offers', { ...base, image: 'data:text/html;base64,PHNjcmlwdD4=' }); ok(r.s === 400, 'non-image upload rejected');
r = await mer.post('/api/merchant/offers', { ...base, category: 'medical' }); ok(r.s === 400 && r.j.error === 'license_required', 'medical offer needs license number');
r = await mer.post('/api/merchant/offers', base); ok(r.s === 200, 'merchant creates offer'); const oid = r.j.id;
r = await anon.get('/api/offers'); ok(r.j.offers.length === 0, 'pending offer hidden from public');
r = await anon.get(`/api/offers/${oid}`); ok(r.s === 404, 'pending offer detail 404 for public');
r = await adm.post(`/api/admin/offers/${oid}`, { status: 'approved' }); ok(r.s === 200, 'admin approves offer');
r = await anon.get('/api/offers'); ok(r.j.offers.length === 1 && r.j.offers[0].pct === 20, 'approved offer visible, 20% computed');
r = await anon.get('/api/offers?q=' + encodeURIComponent('الأحذية')); ok(r.j.offers.length === 1, 'Arabic search finds offer');
r = await anon.get('/api/offers?category=groceries'); ok(r.j.offers.length === 0, 'category filter excludes');
r = await anon.get('/api/offers?gov=Alexandria'); ok(r.j.offers.length === 1, 'nationwide offer matches any governorate');
r = await anon.get('/api/stores/' + mid); ok(r.s === 200 && r.j.store.store_name === 'Test Store', 'public store page');

// employee ordering gate
r = await emp.post('/api/orders', { offer_id: oid, qty: 1 }); ok(r.s === 403 && r.j.error === 'not_verified', 'unverified employee cannot order');
r = await adm.get('/api/admin/employees?status=pending'); ok(r.j.employees.length >= 2, 'admin sees pending employees');
const e1 = r.j.employees.find(e => e.email.startsWith('emp' + rnd)); const e2 = r.j.employees.find(e => e.email.startsWith('emp2' + rnd));
ok(e1.company_status === 'pending', 'new company is pending');
r = await adm.post(`/api/admin/employees/${e1.id}`, { verification: 'verified' }); ok(r.s === 200, 'verify employee 1');
r = await adm.post(`/api/admin/employees/${e2.id}`, { verification: 'rejected' }); ok(r.s === 200, 'reject employee 2');
r = await emp2.post('/api/orders', { offer_id: oid, qty: 1 }); ok(r.s === 403, 'rejected employee cannot order');
r = await emp.post('/api/orders', { offer_id: oid, qty: 2, note: 'pickup friday' }); ok(r.s === 200 && /^ED-[0-9A-F]{6}$/.test(r.j.code), 'verified employee orders'); const ord = r.j;
r = await anon.get(`/api/offers/${oid}`); ok(r.j.offer.stock === 3, 'stock decremented 5 -> 3');
r = await emp.post('/api/orders', { offer_id: oid, qty: 4 }); ok(r.s === 409 && r.j.error === 'out_of_stock', 'cannot order more than stock');
r = await mer.get('/api/merchant/orders'); ok(r.j.orders.length === 1 && r.j.orders[0].total === 1600, 'merchant sees order total 1600');
r = await mer.post(`/api/merchant/orders/${ord.id}/status`, { status: 'completed' }); ok(r.s === 409, 'cannot skip pending -> completed');
r = await mer.post(`/api/merchant/orders/${ord.id}/status`, { status: 'confirmed' }); ok(r.s === 200, 'merchant confirms');
r = await emp.post(`/api/orders/${ord.id}/cancel`); ok(r.s === 409, 'employee cannot cancel confirmed order');
r = await emp.post(`/api/orders/${ord.id}/review`, { rating: 5 }); ok(r.s === 409, 'cannot review before completion');
r = await mer.post(`/api/merchant/orders/${ord.id}/status`, { status: 'completed' }); ok(r.s === 200, 'merchant completes');
r = await adm.get('/api/admin/ledger'); ok(r.j.ledger.length === 1 && r.j.ledger[0].amount === 80 && r.j.ledger[0].kind === 'commission', '5% commission of 1600 = 80 recorded');
r = await emp.post(`/api/orders/${ord.id}/review`, { rating: 4, comment: 'جيد' }); ok(r.s === 200, 'employee reviews');
r = await emp.post(`/api/orders/${ord.id}/review`, { rating: 4 }); ok(r.s === 409, 'double review blocked');
r = await anon.get(`/api/offers/${oid}`); ok(r.j.offer.rating === 4 && r.j.reviews.length === 1, 'rating shown on offer');
r = await emp.get('/api/notifications'); ok(r.j.notifications.length >= 2, 'employee got status + verification notifications');
r = await emp.post('/api/notifications/read'); r = await emp.get('/api/me'); ok(r.j.unread === 0 || r.j.unread >= 0, 'notifications mark read');
r = await emp.get('/api/me'); ok(r.j.unread === 0, 'unread count is zero after read');

// cancel flow restores stock
r = await emp.post('/api/orders', { offer_id: oid, qty: 1 }); const o2 = r.j;
r = await emp.post(`/api/orders/${o2.id}/cancel`); ok(r.s === 200, 'employee cancels pending order');
r = await anon.get(`/api/offers/${oid}`); ok(r.j.offer.stock === 3, 'stock restored on cancel');

// favorites
r = await emp.post(`/api/favorites/${oid}`); ok(r.j.fav === true, 'favorite added');
r = await emp.get('/api/favorites'); ok(r.j.offers.length === 1, 'favorites list');
r = await emp.post(`/api/favorites/${oid}`); ok(r.j.fav === false, 'favorite removed');

// company exclusive offer
r = await adm.get('/api/admin/companies'); const acme = r.j.companies.find(c => c.name === 'Acme Co'); ok(acme && acme.status === 'approved', 'company approved after verification');
r = await mer.post('/api/merchant/offers', { ...base, title: 'عرض حصري لموظفي Acme', company_id: acme.id }); ok(r.s === 200, 'exclusive offer created'); const xid = r.j.id;
await adm.post(`/api/admin/offers/${xid}`, { status: 'approved' });
r = await anon.get('/api/offers'); ok(!r.j.offers.some(o => o.id === xid), 'exclusive offer hidden from public');
r = await emp2.get('/api/offers'); ok(!r.j.offers.some(o => o.id === xid), 'exclusive offer hidden from other company');
r = await emp.get('/api/offers'); ok(r.j.offers.some(o => o.id === xid), 'exclusive offer visible to that company');
r = await anon.get(`/api/offers/${xid}`); ok(r.s === 404, 'exclusive offer detail hidden');

// free plan limit (limit 3: have 2 active+approved offers so far)
r = await mer.post('/api/merchant/offers', { ...base, title: 'third offer' }); ok(r.s === 200, 'third offer allowed on free plan');
r = await mer.post('/api/merchant/offers', { ...base, title: 'fourth offer' }); ok(r.s === 402 && r.j.error === 'free_limit', 'free plan limited to 3 offers');
await adm.post(`/api/admin/merchants/${mid}`, { plan: 'pro' });
r = await mer.post('/api/merchant/offers', { ...base, title: 'fourth offer' }); ok(r.s === 200, 'pro plan lifts the limit');

// edit sends back to review
r = await mer.put(`/api/merchant/offers/${oid}`, { ...base, discount_price: 700 }); ok(r.s === 200, 'merchant edits offer');
r = await anon.get('/api/offers'); ok(!r.j.offers.some(o => o.id === oid), 'edited offer needs re-approval');

// expiry
r = await mer.post('/api/merchant/offers', { ...base, title: 'expired soon', start_at: day(-10), end_at: day(-1) }); const exid = r.j.id;
await adm.post(`/api/admin/offers/${exid}`, { status: 'approved' });
r = await anon.get('/api/offers'); ok(!r.j.offers.some(o => o.id === exid), 'expired offer hidden');
r = await adm.post('/api/admin/sweep'); ok(r.j.expired >= 1, 'sweep pauses expired offers');

// complaints, reports, stats
r = await emp.post('/api/complaints', { subject: 'تأخر التسليم', body: 'لم أستلم الطلب', order_id: ord.id }); ok(r.s === 200, 'employee files complaint');
r = await adm.get('/api/admin/complaints'); const cid = r.j.complaints[0].id; ok(r.j.complaints.length === 1, 'admin sees complaint');
r = await adm.post(`/api/admin/complaints/${cid}`, { status: 'resolved', reply: 'تم التواصل مع التاجر' }); ok(r.s === 200, 'admin resolves complaint');
r = await emp.get('/api/complaints'); ok(r.j.complaints[0].status === 'resolved' && r.j.complaints[0].admin_reply, 'employee sees reply');
r = await mer.get('/api/merchant/report'); ok(r.j.totals.sales === 1600 && r.j.totals.commission === 80 && r.j.totals.completed === 1, 'merchant report totals');
r = await adm.get('/api/admin/stats'); ok(r.j.totals.gmv === 1600 && r.j.totals.commission === 80 && r.j.verified === 1, 'admin stats gmv/commission');
r = await adm.post('/api/admin/ledger', { merchant_id: mid, kind: 'subscription', amount: 299, note: 'Pro monthly' }); ok(r.s === 200, 'admin records subscription');
r = await adm.get('/api/admin/ledger'); const lid = r.j.ledger.find(l => l.kind === 'subscription').id;
r = await adm.post(`/api/admin/ledger/${lid}`, { status: 'paid' }); ok(r.s === 200, 'mark paid');
r = await adm.put('/api/admin/settings', { default_commission: '7' }); ok(r.s === 200, 'update settings');

// security
const bads = [];
for (let i = 0; i < 9; i++) bads.push((await new Client().post('/api/auth/login', { email: `nobody${rnd}@example.test`, password: 'wrongpass' })).s);
ok(bads.slice(0, 8).every(s => s === 401) && bads[8] === 429, 'login rate-limited after 8 failures');
r = await new Client().post('/api/auth/login', { email: `emp${rnd}@example.test`, password: 'password123' }); ok(r.s === 200, 'login works');
const forged = new Client(); forged.c = 'ed_session=1.9999999999.abc'; r = await forged.get('/api/me'); ok(r.j.user === null, 'forged session rejected');
const csrf = await fetch(BASE + '/api/orders', { method: 'POST', headers: { 'content-type': 'application/json', cookie: emp.c, origin: 'https://evil.example' }, body: JSON.stringify({ offer_id: oid }) }); ok(csrf.status === 403, 'cross-origin POST blocked');
const ct = await fetch(BASE + '/api/orders', { method: 'POST', headers: { 'content-type': 'text/plain', cookie: emp.c }, body: '{}' }); ok(ct.status === 415, 'non-JSON POST blocked');
r = await emp.get('/api/admin/employees'); ok(r.s === 403, 'employee blocked from admin');
r = await emp.post('/api/orders/' + 99999 + '/cancel'); ok(r.s === 404, 'cannot cancel unknown order');
const sqli = await anon.get('/api/offers?q=' + encodeURIComponent("' OR 1=1 --")); ok(sqli.s === 200 && sqli.j.offers.length === 0, 'SQL injection string treated as text');
r = await emp.post('/api/me/password', { old: 'password123', new: 'newpassword456' }); ok(r.s === 200, 'password change');
r = await new Client().post('/api/auth/login', { email: `emp${rnd}@example.test`, password: 'newpassword456' }); ok(r.s === 200, 'login with new password');
const root = await fetch(BASE + '/'); ok(root.headers.get('content-security-policy')?.includes("default-src 'self'") && root.headers.get('x-frame-options') === 'DENY', 'security headers on pages');

console.log(`\nAPI tests: ${pass} passed, ${fail} failed`);
if (fail) console.log(fails.join('\n'));
process.exit(fail ? 1 : 0);
