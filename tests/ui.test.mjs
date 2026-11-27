// Browser end-to-end test (headless Chrome): real clicks and forms, desktop and phone viewports.
import puppeteer from 'puppeteer-core';
const BASE = process.env.BASE || 'http://localhost:8787';
const OUT = process.env.OUT || '/tmp/shots';
import fs from 'fs'; fs.mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0; const errors = [];
const ok = (c, n) => { if (c) { pass++; } else { fail++; console.log('FAIL', n); } };
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const rnd = Math.random().toString(36).slice(2, 6);
async function ctx(w = 1280, h = 900, mobile = false) {
  const c = await b.createBrowserContext(); const p = await c.newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  p.on('console', m => { if (['error'].includes(m.type())) errors.push(m.text()); }); p.on('pageerror', e => errors.push('pageerror ' + e.message));
  return p;
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const go = async (p, h) => { await p.goto(BASE + '/#' + h); await p.reload(); await wait(700); };
const text = p => p.evaluate(() => document.body.innerText);
const type = async (p, sel, v) => { await p.$eval(sel, e => e.scrollIntoView({ block: 'center' })); await p.focus(sel); await p.$eval(sel, e => { if (e.select) e.select(); }); await p.keyboard.type(v); const got = await p.$eval(sel, e => e.value); if (got !== v && !/^(number|date)$/.test(await p.$eval(sel, e => e.type))) console.log('TYPE MISMATCH', sel, got); };
const clickText = async (p, sel, re) => { const ok = await p.evaluate((sel, re) => { const el = [...document.querySelectorAll(sel)].find(e => new RegExp(re).test(e.innerText)); if (el) { el.click(); return true; } return false; }, sel, re); await wait(700); return ok; };
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });
async function fillForm(p, vals) { for (const [n, v] of Object.entries(vals)) {  const tag = await p.$eval(`form [name="${n}"]`, e => e.tagName); if (tag === 'SELECT') await p.select(`form [name="${n}"]`, v); else await type(p, `form [name="${n}"]`, v); } }

// anonymous home, empty state, both languages
const A = await ctx(); await go(A, '/');
ok((await text(A)).includes('خصومات حقيقية'), 'home renders Arabic by default');
ok(await A.$eval('html', h => h.dir) === 'rtl', 'RTL direction in Arabic');
ok((await text(A)).includes('لا توجد عروض'), 'empty state is honest (no fake offers)');
await shot(A, 'desktop-home-ar-empty');
await A.click('[data-act=lang]'); await wait(400);
ok(await A.$eval('html', h => h.dir) === 'ltr' && (await text(A)).includes('Real, exclusive discounts'), 'switch to English / LTR');
await A.click('[data-act=lang]'); await wait(300);
ok(await A.evaluate(() => navigator.serviceWorker.getRegistration().then(r => !!r)), 'service worker registered');
ok((await (await fetch(BASE + '/manifest.webmanifest')).json()).display === 'standalone', 'manifest is standalone');

// admin: register + claim
const ADM = await ctx();
await go(ADM, '/register');
await fillForm(ADM, { name: 'مدير المنصة', email: `admin${rnd}@example.test`, password: 'Passw0rd!x' });
await ADM.select('#compsel', 'other'); await type(ADM, '[name=new_company]', 'Admin Co'); await type(ADM, '[name=proof]', 'A-1');
await ADM.click('form button'); await wait(1200);
ok((await text(ADM)).includes('حسابي'), 'registered, landed on profile');
ok(await clickText(ADM, 'button', 'تعيين نفسي مديراً'), 'claim button shown');
await wait(1000); ok(ADM.url().includes('/admin'), 'admin dashboard opened: '+ADM.url());

// merchant registers via UI
const M = await ctx();
await go(M, '/register-merchant');
await fillForm(M, { name: 'صاحب المتجر', email: `shop${rnd}@example.test`, phone: '01012345678', password: 'Passw0rd!x', store_name: 'متجر الأمل للأحذية', governorate: 'Giza', description: 'أحذية جلد طبيعي' });
await M.click('form button'); await wait(1200);
ok((await text(M)).includes('قيد المراجعة'), 'merchant sees under-review state');
// admin approves merchant
await go(ADM, '/admin/merchants'); await wait(600);
ok((await text(ADM)).includes('متجر الأمل للأحذية'), 'admin sees merchant');
await clickText(ADM, 'button', 'اعتماد'); await wait(500);
// merchant adds offer with real image upload
await go(M, '/merchant/offer-new'); await wait(600);
await M.reload(); await wait(800);
await fillForm(M, { title: 'خصم 25% على الأحذية الجلد', original_price: '1200', discount_price: '900', stock: '10', description: 'كل المقاسات متاحة' });
await M.select('[name=category]', 'fashion');
const inp = await M.$('input[type=file]'); await inp.uploadFile('/tmp/offer.jpg'); await wait(900);
ok(await M.$eval('[name=image]', e => e.value.startsWith('data:image/jpeg')), 'image resized client-side to JPEG data');
await M.click('form button'); await wait(1200);
ok((await text(M)).includes('خصم 25% على الأحذية الجلد'), 'offer listed for merchant');
await shot(M, 'desktop-merchant-offers');
// admin approves offer
await go(ADM, '/admin/offers'); await wait(700); await clickText(ADM, 'button', 'اعتماد'); await wait(600);
await shot(ADM, 'desktop-admin-offers');
// public sees offer
await go(A, '/'); await wait(800);
ok((await text(A)).includes('خصم 25% على الأحذية الجلد') && (await text(A)).includes('25'), 'approved offer on public home with discount badge');
ok(await A.evaluate(() => { const i = document.querySelector('.offer img'); return i && i.complete && i.naturalWidth > 0; }), 'uploaded offer image loads from /api/img');
await shot(A, 'desktop-home-ar');

// employee registers, orders gate, admin verifies
const E = await ctx();
await go(E, '/register');
await fillForm(E, { name: 'أحمد الموظف', email: `emp${rnd}@example.test`, phone: '01099999999', password: 'Passw0rd!x', governorate: 'Cairo' });
await E.select('#compsel', 'other'); await type(E, '[name=new_company]', 'شركة النيل للاتصالات'); await type(E, '[name=proof]', 'EMP-4411');
await E.click('form button'); await wait(1200);
await go(E, '/offers'); await wait(700); await E.click('.offer'); await wait(900);
ok((await text(E)).includes('توثيق عضويتك'), 'unverified employee sees verification gate on offer');
await go(ADM, '/admin/employees'); await wait(700);
ok((await text(ADM)).includes('EMP-4411'), 'admin sees proof of employment');
await clickText(ADM, 'button', 'توثيق'); await wait(600);
await go(E, '/offers'); await wait(500); await E.click('.offer'); await wait(900);
await shot(E, 'desktop-offer-detail');
await E.$eval('input[name=qty]', e => e.value = '2'); await E.click('[data-form=order] button'); await wait(1200);
ok((await text(E)).includes('ED-'), 'employee order created, code visible');
await shot(E, 'desktop-employee-orders');
// merchant processes order
await go(M, '/merchant/orders'); await wait(700);
ok((await text(M)).includes('1800') || (await text(M)).includes('١٬٨٠٠'), 'merchant sees order total 1800');
await clickText(M, 'button', 'تأكيد'); await wait(500); await clickText(M, 'button', 'تم التسليم'); await wait(600);
ok((await text(M)).includes('تم التسليم'), 'order completed by merchant');
// employee reviews
await go(E, '/orders'); await wait(700); await clickText(E, 'button', 'قيّم'); await wait(300);
await E.click('[data-form=review] button'); await wait(900);
// admin ledger
await go(ADM, '/admin/ledger'); await wait(800);
ok(/90|٩٠/.test(await text(ADM)), 'commission 5% of 1800 = 90 in ledger');
await shot(ADM, 'desktop-admin-ledger');
await go(ADM, '/admin'); await wait(800); await shot(ADM, 'desktop-admin-dashboard');

// mobile
const MB = await ctx(390, 844, true);
await go(MB, '/'); await wait(900); await shot(MB, 'mobile-home-ar');
ok(await MB.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow on phone (home)');
await MB.click('.offer'); await wait(900); await shot(MB, 'mobile-offer');
ok(await MB.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow on phone (offer)');
await go(MB, '/login'); await shot(MB, 'mobile-login');
await MB.click('[data-act=menu]'); await wait(300); await go(MB, '/'); await MB.click('[data-act=menu]'); await wait(300); await shot(MB, 'mobile-menu');
await MB.click('[data-act=lang]'); await wait(500); await shot(MB, 'mobile-home-en');
ok(await MB.evaluate(() => document.documentElement.dir) === 'ltr', 'English LTR on phone');
const MM = await ctx(390, 844, true);
await go(MM, '/login'); await type(MM, '[name=email]', `shop${rnd}@example.test`); await type(MM, '[name=password]', 'Passw0rd!x'); await MM.click('form button'); await wait(1200);
await go(MM, '/merchant/orders'); await wait(800); await shot(MM, 'mobile-merchant-orders');
ok(await MM.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow on phone (merchant orders)');
const ME = await ctx(390, 844, true);
await go(ME, '/login'); await type(ME, '[name=email]', `admin${rnd}@example.test`); await type(ME, '[name=password]', 'Passw0rd!x'); await ME.click('form button'); await wait(1200);
await go(ME, '/admin'); await wait(900); await shot(ME, 'mobile-admin');
ok(await ME.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'no horizontal overflow on phone (admin)');

const real = errors.filter(e => !/favicon|ERR_FAILED|404 \(Not Found\)/i.test(e)); 
ok(real.length === 0, 'zero console errors: ' + real.slice(0, 3).join(' | '));
console.log(`\nUI tests: ${pass} passed, ${fail} failed`);
await b.close(); process.exit(fail ? 1 : 0);
