/* Employee Deals front end. Vanilla JS, no build step, no third-party scripts. */
(() => {
'use strict';
const GOV_AR = ['القاهرة','الجيزة','الإسكندرية','القليوبية','الشرقية','الدقهلية','الغربية','المنوفية','البحيرة','كفر الشيخ','دمياط','بورسعيد','الإسماعيلية','السويس','شمال سيناء','جنوب سيناء','الفيوم','بني سويف','المنيا','أسيوط','سوهاج','قنا','الأقصر','أسوان','البحر الأحمر','الوادي الجديد','مطروح'];
const CAT = { groceries: ['المواد الغذائية والسوبر ماركت', 'Groceries & supermarkets', '🛒'], restaurants: ['المطاعم والكافيهات', 'Restaurants & cafes', '🍽️'], fashion: ['الملابس والأحذية', 'Clothes & shoes', '👕'], electronics: ['الأجهزة الكهربائية والموبايلات', 'Electronics & mobiles', '📱'], home: ['الأثاث والأدوات المنزلية', 'Furniture & home', '🛋️'], medical: ['الخدمات الطبية', 'Medical services', '🩺'], education: ['مراكز التدريب والتعليم', 'Training & education', '🎓'], travel: ['السفر والرحلات', 'Travel & trips', '✈️'], auto: ['خدمات السيارات', 'Car services', '🚗'], other: ['عروض ومنتجات متنوعة', 'Other offers', '🎁'] };
const L = {
 brand: ['Employee Deals', 'Employee Deals'], tag: ['عروض الموظفين', 'Employee offers'],
 home: ['الرئيسية', 'Home'], offers: ['العروض', 'Offers'], how: ['كيف يعمل', 'How it works'], pricing: ['للتجار', 'For merchants'],
 login: ['دخول', 'Log in'], register: ['إنشاء حساب', 'Sign up'], logout: ['خروج', 'Log out'],
 hero_h: ['خصومات حقيقية حصرية لموظفي مصر', 'Real, exclusive discounts for employees in Egypt'],
 hero_p: ['تجار حقيقيون يقدمون خصومات لموظفي الشركات. سجّل، وثّق عضويتك، واطلب العرض بسهولة.', 'Real merchants offering discounts to company employees. Sign up, verify your employment and claim offers easily.'],
 search_ph: ['ابحث عن منتج أو خدمة أو متجر', 'Search a product, service or store'], search: ['بحث', 'Search'],
 join_emp: ['سجّل كموظف', 'Join as employee'], join_mer: ['انضم كتاجر', 'Join as merchant'],
 latest: ['أحدث العروض', 'Latest offers'], featured: ['عروض مميزة', 'Featured offers'], all_cats: ['كل الأقسام', 'All categories'], all_govs: ['كل المحافظات', 'All governorates'],
 sort: ['ترتيب', 'Sort'], s_def: ['الأنسب', 'Best match'], s_new: ['الأحدث', 'Newest'], s_disc: ['الأعلى خصماً', 'Highest discount'], s_end: ['ينتهي قريباً', 'Ending soon'], s_price: ['الأقل سعراً', 'Lowest price'],
 no_offers: ['لا توجد عروض حالياً هنا. التجار الحقيقيون يضيفون عروضهم بعد مراجعتها.', 'No offers here yet. Real merchants add offers after review.'],
 save: ['وفّر', 'Save'], was: ['السعر الأصلي', 'Original price'], now: ['سعر الخصم', 'Discount price'], ends: ['ينتهي', 'Ends'], starts: ['يبدأ', 'Starts'],
 egp: ['ج.م', 'EGP'], store: ['المتجر', 'Store'], nationwide: ['كل المحافظات', 'All governorates'], exclusive: ['حصري لشركتك', 'Exclusive to your company'],
 order_now: ['اطلب العرض', 'Claim this offer'], qty: ['الكمية', 'Quantity'], note_opt: ['ملاحظة (اختياري)', 'Note (optional)'], placed: ['تم إرسال طلبك. كود الطلب:', 'Order sent. Order code:'],
 need_login: ['سجّل الدخول للطلب', 'Log in to order'], need_verify: ['يجب توثيق عضويتك كموظف قبل الطلب', 'You must verify your employment before ordering'],
 verif_none: ['غير موثّق', 'Not verified'], verif_pending: ['قيد المراجعة', 'Under review'], verif_verified: ['موثّق', 'Verified'], verif_rejected: ['مرفوض', 'Rejected'],
 terms_l: ['شروط العرض', 'Offer terms'], reviews: ['التقييمات', 'Reviews'], no_reviews: ['لا توجد تقييمات بعد', 'No reviews yet'], stock_left: ['المتبقي', 'Left'],
 fav: ['المفضلة', 'Favorites'], orders: ['طلباتي', 'My orders'], profile: ['حسابي', 'My account'], notifs: ['الإشعارات', 'Notifications'], complaints: ['الشكاوى', 'Complaints'],
 name: ['الاسم', 'Name'], email: ['البريد الإلكتروني', 'Email'], phone: ['الهاتف', 'Phone'], password: ['كلمة المرور (8 أحرف على الأقل)', 'Password (min 8 characters)'],
 company: ['الشركة', 'Company'], pick_company: ['اختر شركتك', 'Choose your company'], other_company: ['شركتي غير موجودة', 'My company is not listed'], new_company: ['اسم شركتك', 'Your company name'],
 proof: ['رقم الموظف أو بريد العمل (للتوثيق)', 'Employee ID or work email (for verification)'], gov: ['المحافظة', 'Governorate'],
 proof_help: ['يراجع فريقنا هذه البيانات يدوياً لتوثيق عضويتك. لا نشاركها مع التجار.', 'Our team reviews this manually to verify your employment. It is never shared with merchants.'],
 create_acc: ['إنشاء الحساب', 'Create account'], have_acc: ['لدي حساب', 'I have an account'], no_acc: ['ليس لدي حساب', 'I have no account'],
 store_name: ['اسم المتجر', 'Store name'], store_desc: ['نبذة عن المتجر', 'About the store'], address: ['العنوان', 'Address'], website: ['الموقع أو صفحة التواصل', 'Website or social page'],
 license: ['رقم الترخيص (مطلوب للخدمات الطبية)', 'License number (required for medical services)'],
 m_dash: ['لوحة التاجر', 'Merchant dashboard'], m_offers: ['عروضي', 'My offers'], m_orders: ['طلبات الموظفين', 'Employee orders'], m_profile: ['بيانات المتجر', 'Store details'], m_ledger: ['المستحقات', 'Dues'],
 add_offer: ['إضافة عرض', 'Add offer'], edit_offer: ['تعديل العرض', 'Edit offer'], title: ['عنوان العرض', 'Offer title'], title_en: ['العنوان بالإنجليزية (اختياري)', 'English title (optional)'],
 desc: ['الوصف', 'Description'], terms: ['شروط العرض', 'Terms'], kind: ['النوع', 'Type'], product: ['منتج', 'Product'], service: ['خدمة', 'Service'], category: ['القسم', 'Category'],
 only_company: ['حصري لشركة معينة (اختياري)', 'Exclusive to one company (optional)'], everyone: ['كل الموظفين', 'All employees'],
 orig_price: ['السعر الأصلي', 'Original price'], disc_price: ['سعر الخصم', 'Discount price'], start: ['تاريخ البداية', 'Start date'], end: ['تاريخ النهاية', 'End date'], stock: ['الكمية المتاحة (اتركها فارغة لو غير محدودة)', 'Available quantity (leave empty for unlimited)'], image: ['صورة العرض', 'Offer image'],
 save_btn: ['حفظ', 'Save'], saved: ['تم الحفظ', 'Saved'], pending_note: ['أي تعديل يعيد العرض للمراجعة قبل ظهوره.', 'Any edit sends the offer back for review before it shows.'],
 st_pending: ['قيد المراجعة', 'Pending review'], st_approved: ['معتمد', 'Approved'], st_rejected: ['مرفوض', 'Rejected'], st_paused: ['موقوف/منتهي', 'Paused/expired'], st_confirmed: ['مؤكد', 'Confirmed'], st_completed: ['تم التسليم', 'Completed'], st_cancelled: ['ملغي', 'Cancelled'], st_suspended: ['موقوف', 'Suspended'],
 st_open: ['مفتوحة', 'Open'], st_resolved: ['تم الحل', 'Resolved'], st_due: ['مستحق', 'Due'], st_paid: ['مدفوع', 'Paid'], st_void: ['ملغي', 'Void'], st_active: ['نشط', 'Active'],
 pause: ['إيقاف', 'Pause'], resume: ['تفعيل', 'Resume'], edit: ['تعديل', 'Edit'], confirm: ['تأكيد', 'Confirm'], reject: ['رفض', 'Reject'], complete: ['تم التسليم', 'Mark completed'], cancel: ['إلغاء', 'Cancel'],
 approve: ['اعتماد', 'Approve'], verify: ['توثيق', 'Verify'], suspend: ['إيقاف الحساب', 'Suspend'], activate: ['تفعيل', 'Activate'],
 total: ['الإجمالي', 'Total'], code: ['الكود', 'Code'], status: ['الحالة', 'Status'], date: ['التاريخ', 'Date'], customer: ['العميل', 'Customer'], offer: ['العرض', 'Offer'], actions: ['إجراءات', 'Actions'],
 review: ['قيّم', 'Review'], rating: ['التقييم', 'Rating'], comment: ['تعليق', 'Comment'], send: ['إرسال', 'Send'], subject: ['الموضوع', 'Subject'], details: ['التفاصيل', 'Details'], reply: ['رد الإدارة', 'Admin reply'],
 a_dash: ['الإحصائيات', 'Dashboard'], a_emp: ['الموظفون', 'Employees'], a_comp: ['الشركات', 'Companies'], a_mer: ['التجار', 'Merchants'], a_off: ['مراجعة العروض', 'Offer review'], a_ord: ['الطلبات', 'Orders'], a_led: ['العمولات والأرباح', 'Commissions & revenue'], a_cmp: ['الشكاوى', 'Complaints'], a_set: ['الإعدادات', 'Settings'],
 commission: ['العمولة %', 'Commission %'], plan: ['الباقة', 'Plan'], free: ['مجانية', 'Free'], pro: ['احترافية', 'Pro'], featured_plan: ['مميزة', 'Featured'], feature_offer: ['تمييز', 'Feature'], unfeature: ['إلغاء التمييز', 'Unfeature'],
 sales: ['المبيعات', 'Sales'], views: ['المشاهدات', 'Views'], conv: ['الطلبات', 'Orders'], due_amt: ['مستحق للمنصة', 'Due to platform'],
 claim_admin: ['تعيين نفسي مديراً للموقع', 'Make me the site admin'], claim_help: ['لا يوجد مدير بعد. أول حساب يضغط هنا يصبح المدير. سجّل بحسابك أولاً ثم اضغط.', 'There is no admin yet. The first account to click becomes admin. Sign up with your own account first, then click.'],
 install: ['ثبّت التطبيق على هاتفك', 'Install the app on your phone'], install_btn: ['تثبيت', 'Install'], later: ['لاحقاً', 'Later'],
 lang: ['English', 'عربي'], loading: ['جارٍ التحميل…', 'Loading…'], back: ['رجوع', 'Back'], more: ['المزيد', 'More'],
 export_csv: ['تصدير CSV', 'Export CSV'], add: ['إضافة', 'Add'], delete: ['حذف', 'Delete'], members: ['الأعضاء', 'Members'], domain: ['نطاق البريد (اختياري)', 'Email domain (optional)'],
 old_pw: ['كلمة المرور الحالية', 'Current password'], new_pw: ['كلمة المرور الجديدة', 'New password'], change_pw: ['تغيير كلمة المرور', 'Change password'],
 resubmit: ['إعادة إرسال للتوثيق', 'Resubmit for verification'], mark_read: ['تحديد الكل كمقروء', 'Mark all read'], new_offers: ['عروض جديدة', 'New offers'],
 kind_commission: ['عمولة', 'Commission'], kind_subscription: ['اشتراك', 'Subscription'], kind_ad: ['إعلان', 'Ad'], kind_feature: ['ظهور مميز', 'Featured placement'], amount: ['المبلغ', 'Amount'], note: ['ملاحظة', 'Note'],
 mark_paid: ['تم الدفع', 'Mark paid'], void: ['إلغاء', 'Void'], rejected_reason: ['سبب الرفض', 'Rejection reason'],
 privacy: ['الخصوصية', 'Privacy'], termsp: ['الشروط', 'Terms'], contact: ['تواصل', 'Contact'],
 e_login_required: ['سجّل الدخول أولاً', 'Please log in first'], e_forbidden: ['غير مسموح', 'Not allowed'], e_bad_credentials: ['البريد أو كلمة المرور غير صحيحة', 'Wrong email or password'],
 e_too_many_attempts: ['محاولات كثيرة. حاول بعد قليل', 'Too many attempts. Try again soon'], e_email_taken: ['هذا البريد مسجّل بالفعل', 'This email is already registered'], e_bad_email: ['بريد إلكتروني غير صالح', 'Invalid email'],
 e_weak_password: ['كلمة المرور قصيرة (8 أحرف على الأقل)', 'Password too short (min 8)'], e_bad_name: ['الاسم قصير', 'Name too short'], e_company_required: ['اختر شركتك أو اكتب اسمها', 'Choose or enter your company'],
 e_proof_required: ['اكتب رقم الموظف أو بريد العمل', 'Enter your employee ID or work email'], e_not_verified: ['عضويتك لم يتم توثيقها بعد', 'Your employment is not verified yet'],
 e_offer_unavailable: ['العرض غير متاح حالياً', 'This offer is not available now'], e_out_of_stock: ['الكمية المتاحة غير كافية', 'Not enough stock'],
 e_bad_price: ['سعر الخصم يجب أن يكون أقل من السعر الأصلي', 'Discount price must be lower than the original price'], e_bad_dates: ['تواريخ غير صحيحة', 'Invalid dates'],
 e_license_required: ['الخدمات الطبية تتطلب رقم ترخيص في بيانات المتجر', 'Medical offers need a license number in store details'], e_free_limit: ['الباقة المجانية حدها 3 عروض. تواصل مع الإدارة للترقية', 'Free plan allows 3 offers. Contact admin to upgrade'],
 e_store_not_approved: ['متجرك لم يتم اعتماده بعد', 'Your store is not approved yet'], e_bad_image: ['صورة غير صالحة', 'Invalid image'], e_image_too_large: ['الصورة كبيرة', 'Image too large'],
 e_admin_exists: ['يوجد مدير بالفعل', 'An admin already exists'], e_not_completed: ['يمكن التقييم بعد التسليم فقط', 'You can review after completion'], e_already_reviewed: ['تم التقييم من قبل', 'Already reviewed'],
 e_cannot_cancel: ['لا يمكن إلغاء هذا الطلب', 'This order cannot be cancelled'], e_suspended: ['الحساب موقوف', 'Account suspended'], e_exists: ['موجود بالفعل', 'Already exists'], e_company_in_use: ['الشركة لها أعضاء ولا يمكن حذفها', 'Company has members and cannot be deleted'],
 e_server_error: ['حدث خطأ. حاول مرة أخرى', 'Something went wrong. Try again'], e_bad_store: ['اسم المتجر قصير', 'Store name too short'], e_bad_governorate: ['اختر المحافظة', 'Choose a governorate'], e_bad_title: ['العنوان قصير', 'Title too short'], e_bad_complaint: ['اكتب الموضوع والتفاصيل', 'Fill subject and details'], e_not_found: ['غير موجود', 'Not found'],
 e_bad_transition: ['لا يمكن هذا الإجراء الآن', 'Action not possible now']
};
let lang = localStorage.getItem('ed_lang') || 'ar';
const ar = () => lang === 'ar';
const t = k => (L[k] ? L[k][ar() ? 0 : 1] : k);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat(ar() ? 'ar-EG' : 'en-EG', { maximumFractionDigits: 2 }).format(n || 0) + ' ' + t('egp');
const numf = n => new Intl.NumberFormat(ar() ? 'ar-EG' : 'en-EG').format(n || 0);
const dfmt = s => { if (!s) return ''; const d = new Date(String(s).length <= 10 ? s + 'T00:00:00' : String(s).replace(' ', 'T') + 'Z'); return d.toLocaleDateString(ar() ? 'ar-EG' : 'en-GB', { year: 'numeric', month: 'short', day: 'numeric' }); };
const govName = g => g === 'all' || !g ? t('nationwide') : (ar() ? GOV_AR[GOVS.indexOf(g)] || g : g);
const catName = c => (CAT[c] ? CAT[c][ar() ? 0 : 1] : c);
const statusTag = s => { const cls = { approved: 'g', completed: 'g', verified: 'g', paid: 'g', active: 'g', resolved: 'g', pending: 'y', confirmed: 'y', open: 'y', due: 'y', rejected: 'r', cancelled: 'r', suspended: 'r', void: 'n', paused: 'n' }[s] || 'n'; return `<span class="tag ${cls}">${esc(L['st_' + s] ? t('st_' + s) : (L['verif_' + s] ? t('verif_' + s) : s))}</span>`; };
let GOVS = [], META = null, ME = null, UNREAD = 0;

async function api(method, path, body) {
  const r = await fetch('/api' + path, { method, headers: method !== 'GET' ? { 'content-type': 'application/json' } : {}, body: method !== 'GET' ? JSON.stringify(body || {}) : undefined, credentials: 'same-origin' });
  let j = {}; try { j = await r.json(); } catch (e) { /* empty */ }
  if (!r.ok) { const e = new Error(j.error || 'server_error'); e.code = j.error || 'server_error'; e.status = r.status; throw e; }
  return j;
}
const errMsg = e => t('e_' + (e.code || 'server_error')) === 'e_' + (e.code || 'server_error') ? (e.code || t('e_server_error')) : t('e_' + e.code);
let toastT;
function toast(m) { const el = $('#toast'); el.textContent = m; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 3200); }
const imgUrl = id => '/api/img/' + id;
const ph = c => `<span aria-hidden="true">${(CAT[c] || CAT.other)[2]}</span>`;

async function boot() {
  META = await api('GET', '/meta'); GOVS = META.govs;
  await refreshMe();
  window.addEventListener('hashchange', route);
  route();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
async function refreshMe() { try { const r = await api('GET', '/me'); ME = r.user; UNREAD = r.unread || 0; } catch (e) { ME = null; } }

// ---------- layout
function applyDir() { document.documentElement.lang = lang; document.documentElement.dir = ar() ? 'rtl' : 'ltr'; document.title = ar() ? 'Employee Deals | عروض الموظفين' : 'Employee Deals | Employee offers'; }
function shell(inner, active) {
  const u = ME; const role = u && u.role;
  const nav = [['#/', 'home'], ['#/offers', 'offers'], ['#/how', 'how'], ['#/pricing', 'pricing']].map(([h, k]) => `<a href="${h}" class="${active === k ? 'on' : ''}">${t(k)}</a>`).join('');
  let right = '';
  if (u) {
    const panel = role === 'admin' ? ['#/admin', t('a_dash')] : role === 'merchant' ? ['#/merchant', t('m_dash')] : ['#/orders', t('orders')];
    right = `<a class="iconbtn" href="#/notifications" title="${t('notifs')}" aria-label="${t('notifs')}">🔔${UNREAD ? `<span class="dot">${UNREAD > 99 ? '99+' : numf(UNREAD)}</span>` : ''}</a>` +
      (role === 'employee' ? `<a class="iconbtn" href="#/favorites" title="${t('fav')}" aria-label="${t('fav')}">♥</a>` : '') +
      `<a class="btn sm" href="${panel[0]}">${esc(panel[1])}</a><a class="btn sm sec" href="#/profile">${esc(u.name.split(' ')[0])}</a>`;
  } else right = `<a class="btn sm sec" href="#/login">${t('login')}</a><a class="btn sm" href="#/register">${t('register')}</a>`;
  return `<header class="top"><div class="wrap bar"><a class="brand" href="#/"><img src="/logo.svg" alt=""><span>${t('brand')}</span></a>
   <nav class="links" id="nav">${nav}</nav><div class="tools">${right}<button class="iconbtn" data-act="lang" aria-label="language" style="width:auto;padding:0 10px;font-weight:700">${t('lang')}</button><button class="iconbtn menu-btn" data-act="menu" aria-label="menu">☰</button></div></div></header>
  <main id="view">${inner}</main>
  <footer><div class="wrap cols"><div><b style="color:#fff;font-size:1.1rem">${t('brand')} · ${t('tag')}</b><p>${ar() ? 'منصة تربط موظفي مصر بتجار حقيقيين يقدمون خصومات حقيقية. كل عرض يُراجَع قبل ظهوره.' : 'A platform connecting employees in Egypt with real merchants offering real discounts. Every offer is reviewed before it goes live.'}</p></div>
   <div><b>${t('more')}</b><br><a href="#/how">${t('how')}</a><br><a href="#/pricing">${t('pricing')}</a><br><a href="#/register-merchant">${t('join_mer')}</a></div>
   <div><b>${t('contact')}</b><br><a href="#/privacy">${t('privacy')}</a><br><a href="#/terms">${t('termsp')}</a><br>${META && META.settings.contact_email ? `<a href="mailto:${esc(META.settings.contact_email)}">${esc(META.settings.contact_email)}</a>` : ''}</div></div></footer>`;
}
function mount(inner, active) { applyDir(); $('#app').innerHTML = shell(inner, active); window.scrollTo(0, 0); }
const spinner = () => `<div class="empty"><span class="spin"></span><p>${t('loading')}</p></div>`;

// ---------- components
function offerCard(o, favs) {
  const isFav = favs && favs.includes(o.id);
  const title = ar() ? o.title : (o.title_en || o.title);
  return `<a class="card offer" href="#/offer/${o.id}"><div class="ph">${o.image_id ? `<img loading="lazy" src="${imgUrl(o.image_id)}" alt="">` : ph(o.category)}</div>
   <span class="badge">-${numf(o.pct)}%</span>${o.featured ? `<span class="badge feat">★ ${t('featured')}</span>` : ''}
   <div class="body"><div class="st">${esc(o.store_name)} · ${esc(govName(o.governorate))}</div><div class="ti">${esc(title)}</div>
   <div class="price"><b>${money(o.discount_price)}</b><s>${money(o.original_price)}</s></div>
   <div class="st">${o.rating ? `<span class="stars">★</span> ${numf(o.rating)} (${numf(o.rating_n)}) · ` : ''}${t('ends')} ${dfmt(o.end_at)}${o.company_id ? ` · <span class="tag y">${t('exclusive')}</span>` : ''}</div></div>
   ${ME && ME.role === 'employee' ? `<button class="fav ${isFav ? 'on' : ''}" data-act="fav" data-id="${o.id}" aria-label="${t('fav')}">${isFav ? '♥' : '♡'}</button>` : ''}</a>`;
}
function offersGrid(list, favs) { return list.length ? `<div class="grid">${list.map(o => offerCard(o, favs)).join('')}</div>` : `<div class="empty card pad">${t('no_offers')}</div>`; }
const catChips = cur => `<div class="chips">${['', ...META.cats].map(c => `<a class="chip ${cur === c ? 'on' : ''}" href="#/offers${c ? '?cat=' + c : ''}">${c ? CAT[c][2] + ' ' + catName(c) : t('all_cats')}</a>`).join('')}</div>`;
const govOptions = (sel, allLabel) => `<option value="">${allLabel || ''}</option>` + GOVS.map(g => `<option value="${esc(g)}" ${sel === g ? 'selected' : ''}>${esc(govName(g))}</option>`).join('');
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
const field = (label, input) => `<label>${label}</label>${input}`;

// ---------- pages
const pages = {};
function parseHash() { const h = location.hash.slice(1) || '/'; const [p, qs] = h.split('?'); return { parts: p.split('/').filter(Boolean), q: new URLSearchParams(qs || '') }; }
async function route() {
  const { parts, q } = parseHash(); const k = parts[0] || 'home';
  mount(spinner(), k);
  try {
    if (['merchant', 'admin'].includes(k)) { if (!ME) { location.hash = '#/login'; return; } return await pages[k](parts, q); }
    const fn = pages[k] || pages.notfound; await fn(parts, q);
  } catch (e) { if (e.status === 401) { await refreshMe(); location.hash = '#/login'; return; } mount(`<div class="wrap"><div class="err">${esc(errMsg(e))}</div><a class="btn" href="#/">${t('home')}</a></div>`); }
}
pages.notfound = async () => mount(`<div class="wrap empty"><h2>404</h2><a class="btn" href="#/">${t('home')}</a></div>`);
pages.home = async () => {
  const [feat, latest] = await Promise.all([api('GET', '/offers?limit=100'), null]);
  const list = feat.offers; const f = list.filter(o => o.featured).slice(0, 4); const rest = list.slice(0, 12);
  mount(`<section class="hero"><div class="wrap"><h1>${t('hero_h')}</h1><p>${t('hero_p')}</p>
   <form class="search" data-form="search"><input name="q" placeholder="${t('search_ph')}" aria-label="${t('search_ph')}"><button class="btn amber">${t('search')}</button></form>
   ${ME ? '' : `<div class="cta"><a class="btn amber" href="#/register">${t('join_emp')}</a><a class="btn sec" href="#/register-merchant">${t('join_mer')}</a></div>`}</div></section>
   <div class="wrap">${catChips('')}
   ${f.length ? `<section class="blk"><h2>★ ${t('featured')}</h2>${offersGrid(f, feat.favs)}</section>` : ''}
   <section class="blk"><h2>${t('latest')}</h2>${offersGrid(rest, feat.favs)}${list.length > 12 ? `<p style="text-align:center"><a class="btn sec" href="#/offers">${t('offers')} →</a></p>` : ''}</section>
   <section class="blk"><h2>${t('how')}</h2>${howSteps()}</section></div>`, 'home');
};
function howSteps() {
  const s = ar() ? [['سجّل واختر شركتك', 'أنشئ حساباً مجانياً واختر الشركة التي تعمل بها.'], ['وثّق عضويتك', 'نراجع رقم الموظف أو بريد العمل يدوياً ونفعّل حسابك.'], ['اختر عرضاً', 'تصفح العروض حسب القسم والمحافظة، وقارن السعر الأصلي بسعر الخصم.'], ['اطلب واستلم', 'ترسل الطلب للتاجر، يؤكده، وتستلم بالكود. ثم قيّم التاجر.']] : [['Sign up and pick your company', 'Create a free account and choose where you work.'], ['Verify your employment', 'We manually review your employee ID or work email and activate your account.'], ['Pick an offer', 'Browse by category and governorate. Compare original and discount prices.'], ['Order and collect', 'Send the order to the merchant, they confirm, you collect with your code. Then rate them.']];
  return `<div class="steps">${s.map((x, i) => `<div class="step"><div class="n">${numf(i + 1)}</div><b>${x[0]}</b><p class="muted">${x[1]}</p></div>`).join('')}</div>`;
}
pages.how = async () => mount(`<div class="wrap"><section class="blk"><h1>${t('how')}</h1>${howSteps()}<h2 style="margin-top:28px">${ar() ? 'للتجار' : 'For merchants'}</h2><div class="card pad"><p>${ar() ? 'سجّل متجرك، تتم مراجعته واعتماده، ثم أضف عروضك بالسعر الأصلي وسعر الخصم ومدة العرض. تصلك طلبات الموظفين وتؤكدها وتتابع مبيعاتك. العمولة تُحتسب فقط على الطلبات المكتملة.' : 'Register your store, get it reviewed and approved, then add offers with original price, discount price and dates. You receive employee orders, confirm them and track sales. Commission applies only to completed orders.'}</p><a class="btn" href="#/register-merchant">${t('join_mer')}</a></div></section></div>`, 'how');
pages.pricing = async () => {
  const s = META.settings;
  mount(`<div class="wrap"><section class="blk"><h1>${t('pricing')}</h1><p class="muted">${ar() ? 'نموذج الدخل: عمولة على كل عملية مكتملة + اشتراكات + ظهور مميز. لا توجد رسوم تسجيل.' : 'Revenue model: a commission on each completed sale, plus subscriptions and featured placement. No sign-up fee.'}</p>
  <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
  <div class="card pad"><h3>${t('free')}</h3><p class="bigp">0 ${t('egp')}</p><p>${ar() ? `حتى ${numf(s.free_offer_limit)} عروض نشطة` : `Up to ${s.free_offer_limit} active offers`}<br>${ar() ? `عمولة ${numf(s.default_commission)}% على الطلبات المكتملة` : `${s.default_commission}% commission on completed orders`}</p></div>
  <div class="card pad"><h3>${t('pro')}</h3><p class="bigp">${money(Number(s.pro_price))} / ${ar() ? 'شهر' : 'mo'}</p><p>${ar() ? 'عروض بلا حد + تقارير كاملة' : 'Unlimited offers + full reports'}</p></div>
  <div class="card pad"><h3>${t('featured_plan')}</h3><p class="bigp">${money(Number(s.featured_price))} / ${ar() ? 'شهر' : 'mo'}</p><p>${ar() ? 'كل مزايا الاحترافية + أولوية الظهور في الصفحة الرئيسية' : 'Everything in Pro + priority placement on the home page'}</p></div></div>
  <p class="note">${ar() ? 'الاشتراكات والإعلانات تُسدَّد خارج الموقع (تحويل/إنستاباي/فودافون كاش) وتفعّلها الإدارة بعد استلام المبلغ. لا توجد مدفوعات إلكترونية داخل الموقع حالياً.' : 'Subscriptions and ads are paid outside the site (bank transfer / InstaPay / Vodafone Cash) and activated by admin after payment is received. There are no online card payments inside the site yet.'}</p>
  <a class="btn" href="#/register-merchant">${t('join_mer')}</a></section></div>`, 'pricing');
};
pages.privacy = async () => mount(`<div class="wrap" style="max-width:760px"><section class="blk"><h1>${t('privacy')}</h1>${ar() ? `<p>نجمع فقط ما يلزم لتشغيل المنصة: الاسم والبريد والهاتف والشركة وإثبات الوظيفة (رقم موظف أو بريد عمل) وبيانات الطلبات.</p><ul><li>إثبات الوظيفة يراه فريق الإدارة فقط ولا يُعرض للتجار.</li><li>يرى التاجر اسمك ورقم هاتفك واسم شركتك على طلباتك فقط، ليتمكن من التسليم.</li><li>كلمات المرور تُخزَّن مشفّرة بالتجزئة (PBKDF2) ولا يمكن لأحد قراءتها.</li><li>لا نبيع بياناتك ولا نستخدم أدوات تتبع إعلانية.</li><li>يمكنك طلب حذف حسابك بالتواصل مع الإدارة.</li></ul>` : `<p>We collect only what the platform needs: name, email, phone, company, proof of employment (employee ID or work email) and order data.</p><ul><li>Proof of employment is seen by admins only, never shown to merchants.</li><li>A merchant sees your name, phone and company on your own orders only, to complete delivery.</li><li>Passwords are stored as salted PBKDF2 hashes and cannot be read by anyone.</li><li>We do not sell your data and use no advertising trackers.</li><li>You can ask admins to delete your account.</li></ul>`}</section></div>`);
pages.terms = async () => mount(`<div class="wrap" style="max-width:760px"><section class="blk"><h1>${t('termsp')}</h1>${ar() ? `<ul><li>المنصة وسيط بين الموظف والتاجر. البيع والتسليم والضمان مسؤولية التاجر.</li><li>على التاجر الالتزام بالسعر والمدة المعلنة في العرض، وتقديم بيانات صحيحة. العروض المخالفة تُوقف.</li><li>العروض الطبية تتطلب رقم ترخيص ويلتزم التاجر بالقواعد المنظمة لإعلانات الخدمات الطبية في مصر.</li><li>تُحتسب العمولة على الطلبات المكتملة فقط بالنسبة المتفق عليها في حساب التاجر.</li><li>يحق للإدارة إيقاف أي حساب أو عرض يخالف الشروط.</li></ul>` : `<ul><li>The platform is an intermediary. Sale, delivery and warranty are the merchant's responsibility.</li><li>Merchants must honor the price and dates in the offer and provide accurate data. Misleading offers are removed.</li><li>Medical offers require a license number and must follow Egypt's rules on advertising medical services.</li><li>Commission applies to completed orders only, at the rate set on the merchant's account.</li><li>Admins may suspend any account or offer that breaks these terms.</li></ul>`}</section></div>`);

pages.offers = async (_p, q) => {
  const cat = q.get('cat') || '', gov = q.get('gov') || '', s = q.get('q') || '', sort = q.get('sort') || '';
  const qs = new URLSearchParams({ ...(cat && { category: cat }), ...(gov && { gov }), ...(s && { q: s }), ...(sort && { sort }), limit: 100 });
  const r = await api('GET', '/offers?' + qs);
  mount(`<div class="wrap"><section class="blk"><h1>${t('offers')}</h1>${catChips(cat)}
   <form class="filters" data-form="filters"><input name="q" value="${esc(s)}" placeholder="${t('search_ph')}" aria-label="${t('search')}"><select name="gov" aria-label="${t('gov')}">${govOptions(gov, t('all_govs'))}</select>
   <select name="sort" aria-label="${t('sort')}">${[['', 's_def'], ['new', 's_new'], ['discount', 's_disc'], ['ending', 's_end'], ['price', 's_price']].map(([v, k]) => `<option value="${v}" ${sort === v ? 'selected' : ''}>${t(k)}</option>`).join('')}</select>
   <input type="hidden" name="cat" value="${esc(cat)}"><button class="btn">${t('search')}</button></form>${offersGrid(r.offers, r.favs)}</section></div>`, 'offers');
};
pages.offer = async parts => {
  const id = parts[1]; const r = await api('GET', '/offers/' + id); const o = r.offer;
  const title = ar() ? o.title : (o.title_en || o.title);
  let action = '';
  if (!ME) action = `<a class="btn" href="#/login">${t('need_login')}</a>`;
  else if (ME.role !== 'employee') action = '';
  else if (ME.verification !== 'verified') action = `<div class="note">${t('need_verify')} · ${statusTag(ME.verification)} <a href="#/profile">${t('profile')}</a></div>`;
  else if (r.live) action = `<form class="f" data-form="order" data-id="${o.id}"><div class="row2"><div>${field(t('qty'), `<input type="number" name="qty" min="1" max="${o.stock != null ? Math.min(20, o.stock) : 20}" value="1" required>`)}</div><div>${field(t('note_opt'), `<input name="note" maxlength="300">`)}</div></div><button class="btn amber" style="width:100%;margin-top:12px">${t('order_now')}</button></form>`;
  mount(`<div class="wrap"><div class="detail"><div class="big">${o.image_id ? `<img src="${imgUrl(o.image_id)}" alt="">` : ph(o.category)}</div><div>
   <a class="tag" href="#/offers?cat=${o.category}">${CAT[o.category][2]} ${catName(o.category)}</a> ${o.company_id ? `<span class="tag y">${t('exclusive')}</span>` : ''} ${r.live ? '' : statusTag(o.status)}
   <h1>${esc(title)}</h1><p><a href="#/store/${o.merchant_id}"><b>${esc(o.store_name)}</b></a> · ${esc(govName(o.governorate))}${o.rating ? ` · <span class="stars">★</span> ${numf(o.rating)} (${numf(o.rating_n)})` : ''}</p>
   <div class="price"><span class="bigp">${money(o.discount_price)}</span><s>${money(o.original_price)}</s><span class="tag g">${t('save')} ${numf(o.pct)}% (${money(o.original_price - o.discount_price)})</span></div>
   <p class="muted">${t('starts')} ${dfmt(o.start_at)} · ${t('ends')} ${dfmt(o.end_at)}${o.stock != null ? ` · ${t('stock_left')}: ${numf(o.stock)}` : ''}</p>
   ${o.reject_reason ? `<div class="err">${t('rejected_reason')}: ${esc(o.reject_reason)}</div>` : ''}
   <div id="orderbox">${action}</div>
   ${ME && ME.role === 'employee' ? `<p><button class="btn sec sm" data-act="fav" data-id="${o.id}">${r.fav ? '♥' : '♡'} ${t('fav')}</button></p>` : ''}</div></div>
   <div class="card pad"><h3>${t('desc')}</h3><p style="white-space:pre-wrap">${esc(o.description) || '—'}</p>${o.terms ? `<h3>${t('terms_l')}</h3><p style="white-space:pre-wrap">${esc(o.terms)}</p>` : ''}</div>
   <h2 style="margin-top:20px">${t('reviews')}</h2>${r.reviews.length ? r.reviews.map(v => `<div class="card pad" style="margin-bottom:8px"><span class="stars">${stars(v.rating)}</span> <b>${esc(v.name.split(' ')[0])}</b> <span class="muted small">${dfmt(v.created_at)}</span><div>${esc(v.comment)}</div></div>`).join('') : `<p class="muted">${t('no_reviews')}</p>`}</div>`, 'offers');
};
pages.store = async parts => {
  const r = await api('GET', '/stores/' + parts[1]); const o = await api('GET', '/offers?merchant=' + parts[1] + '&limit=100'); const s = r.store;
  mount(`<div class="wrap"><section class="blk"><div class="card pad"><h1>${esc(s.store_name)}</h1><p class="muted">${esc(govName(s.governorate))}${s.address ? ' · ' + esc(s.address) : ''}${s.rating ? ` · <span class="stars">★</span> ${numf(s.rating)} (${numf(s.rating_n)})` : ''}</p><p>${esc(s.description)}</p>${s.phone ? `<p>☎ <a href="tel:${esc(s.phone)}">${esc(s.phone)}</a></p>` : ''}</div><h2 style="margin-top:18px">${t('offers')}</h2>${offersGrid(o.offers, o.favs)}</section></div>`, 'offers');
};

// ---- auth
pages.login = async () => mount(`<div class="wrap"><form class="form card pad f" data-form="login"><h1>${t('login')}</h1><div id="msg"></div>${field(t('email'), '<input type="email" name="email" autocomplete="username" required>')}${field(t('password').split(' (')[0], '<input type="password" name="password" autocomplete="current-password" required>')}<button class="btn" style="width:100%;margin-top:14px">${t('login')}</button><p class="muted">${t('no_acc')}: <a href="#/register">${t('register')}</a> · <a href="#/register-merchant">${t('join_mer')}</a></p></form></div>`);
pages.register = async () => mount(`<div class="wrap"><form class="form card pad f" data-form="register"><h1>${t('join_emp')}</h1><div id="msg"></div>
  ${field(t('name'), '<input name="name" autocomplete="name" required minlength="2">')}${field(t('email'), '<input type="email" name="email" autocomplete="email" required>')}${field(t('phone'), '<input name="phone" type="tel" autocomplete="tel">')}${field(t('password'), '<input type="password" name="password" autocomplete="new-password" required minlength="8">')}
  ${field(t('company'), `<select name="company_id" id="compsel"><option value="">${t('pick_company')}</option>${META.companies.map(c => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}<option value="other">${t('other_company')}</option></select>`)}
  <div id="newcomp" hidden>${field(t('new_company'), '<input name="new_company" maxlength="100">')}</div>
  ${field(t('proof'), '<input name="proof" required minlength="3" maxlength="200">')}<p class="muted small">${t('proof_help')}</p>
  ${field(t('gov'), `<select name="governorate">${govOptions('', '—')}</select>`)}
  <button class="btn" style="width:100%;margin-top:14px">${t('create_acc')}</button><p class="muted">${t('have_acc')}: <a href="#/login">${t('login')}</a></p></form></div>`);
pages['register-merchant'] = async () => mount(`<div class="wrap"><form class="form card pad f" data-form="register-merchant"><h1>${t('join_mer')}</h1><div id="msg"></div>
  <p class="note">${ar() ? 'بعد التسجيل تتم مراجعة متجرك قبل إمكانية إضافة العروض.' : 'After sign-up your store is reviewed before you can add offers.'}</p>
  ${field(t('name'), '<input name="name" required minlength="2">')}${field(t('email'), '<input type="email" name="email" autocomplete="email" required>')}${field(t('phone'), '<input name="phone" type="tel" required>')}${field(t('password'), '<input type="password" name="password" autocomplete="new-password" required minlength="8">')}
  ${field(t('store_name'), '<input name="store_name" required minlength="2" maxlength="100">')}${field(t('gov'), `<select name="governorate" required>${govOptions('', '—')}</select>`)}${field(t('address'), '<input name="address" maxlength="200">')}
  ${field(t('website'), '<input name="website" maxlength="200">')}${field(t('store_desc'), '<textarea name="description" maxlength="600"></textarea>')}${field(t('license'), '<input name="license_no" maxlength="60">')}
  <button class="btn" style="width:100%;margin-top:14px">${t('create_acc')}</button><p class="muted">${t('have_acc')}: <a href="#/login">${t('login')}</a></p></form></div>`);

// ---- employee pages
pages.favorites = async () => { const r = await api('GET', '/favorites'); mount(`<div class="wrap"><section class="blk"><h1>♥ ${t('fav')}</h1>${offersGrid(r.offers, r.offers.map(o => o.id))}</section></div>`); };
pages.orders = async () => {
  const r = await api('GET', '/orders');
  mount(`<div class="wrap"><section class="blk"><h1>${t('orders')}</h1>${r.orders.length ? r.orders.map(o => `<div class="card pad" style="margin-bottom:10px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(ar() ? o.title : (o.title_en || o.title))}</b>${statusTag(o.status)}</div>
   <div class="muted small">${esc(o.store_name)} · ${t('code')}: <b dir="ltr">${esc(o.code)}</b> · ${t('qty')} ${numf(o.qty)} · ${t('total')}: ${money(o.total)} · ${dfmt(o.created_at)}</div>
   <div class="actions" style="margin-top:8px">${o.status === 'pending' ? `<button class="btn sm red" data-act="cancel-order" data-id="${o.id}">${t('cancel')}</button>` : ''}${o.status === 'completed' && !o.reviewed ? `<button class="btn sm amber" data-act="review-form" data-id="${o.id}">${t('review')}</button>` : ''}<a class="btn sm sec" href="#/complaints?order=${o.id}">${t('complaints')}</a>${o.store_phone ? `<a class="btn sm sec" href="tel:${esc(o.store_phone)}">☎</a>` : ''}</div><div id="rv${o.id}"></div></div>`).join('') : `<div class="empty card pad">${ar() ? 'لا توجد طلبات بعد.' : 'No orders yet.'} <a href="#/offers">${t('offers')}</a></div>`}</section></div>`);
};
pages.notifications = async () => {
  if (!ME) { location.hash = '#/login'; return; }
  const r = await api('GET', '/notifications');
  const bc = r.broadcasts.filter(b => b.id > r.seen_bc);
  mount(`<div class="wrap"><section class="blk"><div style="display:flex;justify-content:space-between;align-items:center"><h1>${t('notifs')}</h1><button class="btn sm sec" data-act="read-all">${t('mark_read')}</button></div>
   ${r.broadcasts.length ? `<h3>${t('new_offers')}</h3>${r.broadcasts.slice(0, 8).map(b => `<a class="card pad" style="display:block;margin-bottom:6px;${b.id > r.seen_bc ? 'border-color:var(--amber)' : ''}" href="${esc(b.link)}">🏷️ ${esc(b.title)} <span class="muted small">${dfmt(b.created_at)}</span></a>`).join('')}` : ''}
   <h3>${t('notifs')}</h3>${r.notifications.length ? r.notifications.map(n => `<div class="card pad" style="margin-bottom:6px;${n.read ? '' : 'border-color:var(--teal)'}"><b>${esc(n.title)}</b> <span class="muted small">${dfmt(n.created_at)}</span>${n.body ? `<div class="muted">${esc(n.body)}</div>` : ''}${n.link ? `<a class="small" href="${esc(n.link)}">→</a>` : ''}</div>`).join('') : `<p class="muted">—</p>`}</section></div>`);
  void bc;
};
pages.complaints = async (_p, q) => {
  const r = await api('GET', '/complaints'); const oid = q.get('order') || '';
  mount(`<div class="wrap"><section class="blk"><h1>${t('complaints')}</h1><form class="card pad f" data-form="complaint"><input type="hidden" name="order_id" value="${esc(oid)}">${field(t('subject'), '<input name="subject" required minlength="3" maxlength="120">')}${field(t('details'), '<textarea name="body" required minlength="5" maxlength="1000"></textarea>')}<button class="btn" style="margin-top:12px">${t('send')}</button></form>
   <div style="margin-top:14px">${r.complaints.map(c => `<div class="card pad" style="margin-bottom:8px"><b>${esc(c.subject)}</b> ${statusTag(c.status)} <span class="muted small">${dfmt(c.created_at)}</span><div>${esc(c.body)}</div>${c.admin_reply ? `<div class="ok">${t('reply')}: ${esc(c.admin_reply)}</div>` : ''}</div>`).join('')}</div></section></div>`);
};
pages.profile = async () => {
  if (!ME) { location.hash = '#/login'; return; }
  await refreshMe(); const u = ME; const comp = META.companies.find(c => c.id === u.company_id);
  mount(`<div class="wrap"><section class="blk"><h1>${t('profile')}</h1><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(300px,1fr))">
   <form class="card pad f" data-form="profile"><div id="msg"></div>${field(t('name'), `<input name="name" value="${esc(u.name)}" required>`)}${field(t('email'), `<input value="${esc(u.email)}" disabled>`)}${field(t('phone'), `<input name="phone" value="${esc(u.phone)}">`)}${field(t('gov'), `<select name="governorate">${govOptions(u.governorate, '—')}</select>`)}<button class="btn" style="margin-top:12px">${t('save_btn')}</button></form>
   ${u.role === 'employee' ? `<div class="card pad f"><h3>${t('company')}: ${esc(comp ? comp.name : '—')}</h3><p>${statusTag(u.verification)}</p>${u.verification !== 'verified' ? `<form data-form="reverify">${field(t('proof'), '<input name="proof" required minlength="3">')}<button class="btn sec" style="margin-top:10px">${t('resubmit')}</button></form>` : `<p class="muted">${ar() ? 'يمكنك طلب العروض الآن.' : 'You can order offers now.'}</p>`}</div>` : ''}
   <form class="card pad f" data-form="password"><h3>${t('change_pw')}</h3>${field(t('old_pw'), '<input type="password" name="old" autocomplete="current-password" required>')}${field(t('new_pw'), '<input type="password" name="new" autocomplete="new-password" required minlength="8">')}<button class="btn sec" style="margin-top:12px">${t('save_btn')}</button></form>
   ${!META.has_admin ? `<div class="card pad"><div class="note">${t('claim_help')}</div><button class="btn amber" data-act="claim">${t('claim_admin')}</button></div>` : ''}
   </div><p style="margin-top:18px"><button class="btn red" data-act="logout">${t('logout')}</button></p></section></div>`);
};

// ---- merchant
function sideNav(items, cur) { return `<nav>${items.map(([h, k, badge]) => `<a href="${h}" class="${cur === k ? 'on' : ''}">${t(k)}${badge ? `<span class="tag y">${numf(badge)}</span>` : ''}</a>`).join('')}</nav>`; }
const MNAV = (cur, b = {}) => sideNav([['#/merchant', 'm_dash'], ['#/merchant/offers', 'm_offers'], ['#/merchant/orders', 'm_orders', b.p], ['#/merchant/ledger', 'm_ledger'], ['#/merchant/profile', 'm_profile']], cur);
const mshell = (cur, inner, b) => mount(`<div class="wrap side">${MNAV(cur, b)}<div>${inner}</div></div>`);
pages.merchant = async parts => {
  if (ME.role !== 'merchant') { location.hash = '#/'; return; }
  const sub = parts[1] || '';
  const m = ME.merchant;
  if (m.status !== 'approved' && sub !== 'profile') { return mshell('m_dash', `<div class="note">${ar() ? 'متجرك قيد المراجعة. سنفعّله بعد اعتماد الإدارة، وسيصلك إشعار.' : 'Your store is under review. It will be activated once admin approves it. You will get a notification.'} ${statusTag(m.status)}</div>`); }
  if (sub === '') {
    const r = await api('GET', '/merchant/report'); const mx = Math.max(1, ...r.daily.map(d => d.n));
    return mshell('m_dash', `<h1>${esc(m.store_name)} ${statusTag(m.status)} <span class="tag">${t(m.plan === 'featured' ? 'featured_plan' : m.plan)}</span></h1>
     <div class="kpis"><div class="kpi"><b>${numf(r.totals.orders)}</b><span>${t('conv')}</span></div><div class="kpi"><b>${money(r.totals.sales)}</b><span>${t('sales')}</span></div><div class="kpi"><b>${numf(r.views)}</b><span>${t('views')}</span></div><div class="kpi"><b>${money(r.due)}</b><span>${t('due_amt')}</span></div><div class="kpi"><b>${r.rating.n ? numf(r.rating.r) + ' ★' : '—'}</b><span>${t('rating')} (${numf(r.rating.n)})</span></div></div>
     <div class="card pad"><h3>${ar() ? 'الطلبات آخر 30 يوم' : 'Orders, last 30 days'}</h3>${r.daily.length ? `<div class="bars">${r.daily.map(d => `<i title="${d.d}: ${d.n}" style="height:${Math.max(4, d.n / mx * 100)}%"></i>`).join('')}</div>` : `<p class="muted">—</p>`}</div>
     <div class="card pad" style="margin-top:12px"><h3>${ar() ? 'أفضل العروض' : 'Top offers'}</h3>${r.top.length ? r.top.map(x => `<div>${esc(x.title)} · ${numf(x.n)} · ${money(x.sales)}</div>`).join('') : '<p class="muted">—</p>'}</div>
     <p style="margin-top:14px"><a class="btn" href="#/merchant/offer-new">+ ${t('add_offer')}</a></p>`, { p: r.totals.pending });
  }
  if (sub === 'offers') {
    const r = await api('GET', '/merchant/offers');
    return mshell('m_offers', `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px"><h1>${t('m_offers')}</h1><a class="btn" href="#/merchant/offer-new">+ ${t('add_offer')}</a></div>
     <div class="scroll"><table class="tbl"><tr><th>${t('offer')}</th><th>${t('now')}</th><th>${t('ends')}</th><th>${t('status')}</th><th>${t('views')}</th><th>${t('conv')}</th><th></th></tr>${r.offers.map(o => `<tr><td>${esc(o.title)}${o.reject_reason ? `<div class="err small">${esc(o.reject_reason)}</div>` : ''}</td><td>${money(o.discount_price)}</td><td>${dfmt(o.end_at)}</td><td>${statusTag(o.status)}</td><td>${numf(o.views)}</td><td>${numf(o.orders_n)}</td><td class="actions"><a class="btn sm sec" href="#/merchant/offer-edit/${o.id}">${t('edit')}</a>${['approved', 'paused'].includes(o.status) ? `<button class="btn sm ghost" data-act="toggle-offer" data-id="${o.id}">${o.status === 'approved' ? t('pause') : t('resume')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'offer-new' || sub === 'offer-edit') {
    let o = null; if (sub === 'offer-edit') { const r = await api('GET', '/merchant/offers'); o = r.offers.find(x => String(x.id) === parts[2]); if (!o) throw Object.assign(new Error('not_found'), { code: 'not_found' }); }
    const d = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10); const v = (k, def = '') => esc(o && o[k] != null ? o[k] : def);
    return mshell('m_offers', `<h1>${o ? t('edit_offer') : t('add_offer')}</h1>${o ? `<div class="note">${t('pending_note')}</div>` : ''}<form class="card pad f" data-form="offer" data-id="${o ? o.id : ''}"><div id="msg"></div>
     ${field(t('title'), `<input name="title" value="${v('title')}" required minlength="3" maxlength="120">`)}${field(t('title_en'), `<input name="title_en" value="${v('title_en')}" maxlength="120">`)}
     <div class="row2"><div>${field(t('category'), `<select name="category">${META.cats.map(c => `<option value="${c}" ${o && o.category === c ? 'selected' : ''}>${catName(c)}</option>`).join('')}</select>`)}</div><div>${field(t('kind'), `<select name="kind"><option value="product">${t('product')}</option><option value="service" ${o && o.kind === 'service' ? 'selected' : ''}>${t('service')}</option></select>`)}</div></div>
     <div class="row2"><div>${field(t('orig_price'), `<input type="number" step="0.01" min="1" name="original_price" value="${v('original_price')}" required>`)}</div><div>${field(t('disc_price'), `<input type="number" step="0.01" min="1" name="discount_price" value="${v('discount_price')}" required>`)}</div></div>
     <div class="row2"><div>${field(t('start'), `<input type="date" name="start_at" value="${v('start_at', d(0))}" required>`)}</div><div>${field(t('end'), `<input type="date" name="end_at" value="${v('end_at', d(30))}" required>`)}</div></div>
     <div class="row2"><div>${field(t('gov'), `<select name="governorate"><option value="all">${t('nationwide')}</option>${GOVS.map(g => `<option value="${esc(g)}" ${o && o.governorate === g ? 'selected' : ''}>${esc(govName(g))}</option>`).join('')}</select>`)}</div><div>${field(t('only_company'), `<select name="company_id"><option value="">${t('everyone')}</option>${META.companies.map(c => `<option value="${c.id}" ${o && o.company_id === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`)}</div></div>
     ${field(t('stock'), `<input type="number" min="0" name="stock" value="${o && o.stock != null ? o.stock : ''}">`)}${field(t('desc'), `<textarea name="description" maxlength="1500">${v('description')}</textarea>`)}${field(t('terms'), `<textarea name="terms" maxlength="600">${v('terms')}</textarea>`)}
     ${field(t('image'), '<input type="file" name="imgfile" accept="image/*">')}<div id="imgprev">${o && o.image_id ? `<img class="imgprev" src="${imgUrl(o.image_id)}" alt="">` : ''}</div><input type="hidden" name="image">
     <button class="btn" style="margin-top:14px">${t('save_btn')}</button></form>`);
  }
  if (sub === 'orders') {
    const r = await api('GET', '/merchant/orders');
    const next = { pending: [['confirmed', 'confirm'], ['rejected', 'reject']], confirmed: [['completed', 'complete'], ['cancelled', 'cancel']] };
    return mshell('m_orders', `<h1>${t('m_orders')}</h1><div class="scroll"><table class="tbl"><tr><th>${t('code')}</th><th>${t('offer')}</th><th>${t('customer')}</th><th>${t('total')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${r.orders.map(o => `<tr><td dir="ltr">${esc(o.code)}<div class="muted small">${dfmt(o.created_at)}</div></td><td>${esc(o.title)} ×${numf(o.qty)}${o.note ? `<div class="muted small">${esc(o.note)}</div>` : ''}</td><td>${esc(o.customer)}<div class="muted small">${esc(o.company || '')} · <a href="tel:${esc(o.customer_phone)}">${esc(o.customer_phone)}</a></div></td><td>${money(o.total)}</td><td>${statusTag(o.status)}</td><td class="actions">${(next[o.status] || []).map(([s, k]) => `<button class="btn sm ${s === 'rejected' || s === 'cancelled' ? 'red' : ''}" data-act="order-status" data-id="${o.id}" data-s="${s}">${t(k)}</button>`).join('')}</td></tr>`).join('') || `<tr><td colspan="6" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'ledger') {
    const r = await api('GET', '/merchant/ledger');
    return mshell('m_ledger', `<h1>${t('m_ledger')}</h1><p class="muted">${ar() ? 'العمولات المستحقة للمنصة على الطلبات المكتملة. تُسدَّد خارج الموقع وتسجّلها الإدارة.' : 'Commissions owed to the platform on completed orders. Paid outside the site and recorded by admin.'}</p><div class="scroll"><table class="tbl"><tr><th>${t('date')}</th><th>${t('kind')}</th><th>${t('amount')}</th><th>${t('status')}</th><th>${t('note')}</th></tr>${r.ledger.map(l => `<tr><td>${dfmt(l.created_at)}</td><td>${t('kind_' + l.kind)}</td><td>${money(l.amount)}</td><td>${statusTag(l.status)}</td><td>${esc(l.note)}</td></tr>`).join('') || `<tr><td colspan="5" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'profile') {
    return mshell('m_profile', `<h1>${t('m_profile')} ${statusTag(m.status)}</h1><form class="card pad f" data-form="mprofile"><div id="msg"></div>${field(t('store_name'), `<input name="store_name" value="${esc(m.store_name)}" required>`)}${field(t('gov'), `<select name="governorate">${govOptions(m.governorate, '—')}</select>`)}${field(t('address'), `<input name="address" value="${esc(m.address)}">`)}${field(t('phone'), `<input name="phone" value="${esc(m.phone)}">`)}${field(t('website'), `<input name="website" value="${esc(m.website)}">`)}${field(t('store_desc'), `<textarea name="description">${esc(m.description)}</textarea>`)}${field(t('license'), `<input name="license_no" value="${esc(m.license_no)}">`)}${field(t('image'), '<input type="file" name="imgfile" accept="image/*">')}<input type="hidden" name="logo"><div id="imgprev">${m.logo_id ? `<img class="imgprev" src="${imgUrl(m.logo_id)}" alt="">` : ''}</div><button class="btn" style="margin-top:12px">${t('save_btn')}</button></form>`);
  }
  location.hash = '#/merchant';
};

// ---- admin
const ANAV = (cur, b = {}) => sideNav([['#/admin', 'a_dash'], ['#/admin/employees', 'a_emp', b.e], ['#/admin/companies', 'a_comp'], ['#/admin/merchants', 'a_mer', b.m], ['#/admin/offers', 'a_off', b.o], ['#/admin/orders', 'a_ord'], ['#/admin/ledger', 'a_led'], ['#/admin/complaints', 'a_cmp', b.c], ['#/admin/settings', 'a_set']], cur);
let ABADGE = {};
const ashell = (cur, inner) => mount(`<div class="wrap side">${ANAV(cur, ABADGE)}<div>${inner}</div></div>`);
const csvBtn = name => `<button class="btn sm sec" data-act="csv" data-name="${name}">${t('export_csv')}</button>`;
pages.admin = async parts => {
  if (ME.role !== 'admin') { location.hash = '#/'; return; }
  const sub = parts[1] || '';
  const st = await api('GET', '/admin/stats'); ABADGE = { e: st.pending_employees, m: st.pending_merchants, o: st.pending_offers, c: st.open_complaints };
  const led = (k, s) => (st.ledger.find(x => x.kind === k && x.status === s) || { a: 0 }).a;
  if (sub === '') {
    const mx = Math.max(1, ...st.daily.map(d => d.n));
    const rev = ['commission', 'subscription', 'ad', 'feature'].reduce((a, k) => a + led(k, 'paid'), 0), due = ['commission', 'subscription', 'ad', 'feature'].reduce((a, k) => a + led(k, 'due'), 0);
    return ashell('a_dash', `<h1>${t('a_dash')}</h1><div class="kpis">${[[st.employees, t('a_emp')], [st.verified, t('verif_verified')], [st.merchants, t('a_mer')], [st.offers_live, ar() ? 'عروض نشطة' : 'Live offers'], [st.totals.orders, t('a_ord')], [money(st.totals.gmv), ar() ? 'قيمة المبيعات المكتملة' : 'Completed sales value'], [money(rev), ar() ? 'أرباح محصّلة' : 'Revenue collected'], [money(due), ar() ? 'أرباح مستحقة' : 'Revenue due'], [st.companies, t('a_comp')]].map(([b, s]) => `<div class="kpi"><b>${typeof b === 'number' ? numf(b) : b}</b><span>${s}</span></div>`).join('')}</div>
     ${(st.pending_employees + st.pending_merchants + st.pending_offers + st.open_complaints + st.pending_companies) ? `<div class="note"><b>${ar() ? 'يحتاج مراجعة:' : 'Needs review:'}</b> <a href="#/admin/employees">${t('a_emp')} (${numf(st.pending_employees)})</a> · <a href="#/admin/merchants">${t('a_mer')} (${numf(st.pending_merchants)})</a> · <a href="#/admin/offers">${t('a_off')} (${numf(st.pending_offers)})</a> · <a href="#/admin/complaints">${t('a_cmp')} (${numf(st.open_complaints)})</a> · <a href="#/admin/companies">${t('a_comp')} (${numf(st.pending_companies)})</a></div>` : ''}
     <div class="card pad"><h3>${ar() ? 'الطلبات آخر 30 يوم' : 'Orders, last 30 days'}</h3>${st.daily.length ? `<div class="bars">${st.daily.map(d => `<i title="${d.d}: ${d.n}" style="height:${Math.max(4, d.n / mx * 100)}%"></i>`).join('')}</div>` : '<p class="muted">—</p>'}</div>
     <div class="card pad" style="margin-top:12px"><h3>${ar() ? 'الطلبات حسب القسم' : 'Orders by category'}</h3>${st.byCat.map(c => `<div>${catName(c.category)}: <b>${numf(c.n)}</b></div>`).join('') || '<p class="muted">—</p>'}</div>
     <p style="margin-top:12px"><button class="btn sm sec" data-act="sweep">${ar() ? 'إيقاف العروض المنتهية الآن' : 'Pause expired offers now'}</button> <span class="muted small">${ar() ? `(منتهية معلّقة: ${numf(st.expired_offers)}). تعمل تلقائياً كل ساعة.` : `(expired pending: ${st.expired_offers}). Runs automatically hourly.`}</span></p>`);
  }
  if (sub === 'employees') {
    const r = await api('GET', '/admin/employees'); window.__csv = { employees: r.employees };
    return ashell('a_emp', `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h1>${t('a_emp')}</h1>${csvBtn('employees')}</div><div class="scroll"><table class="tbl"><tr><th>${t('name')}</th><th>${t('company')}</th><th>${t('proof').split(' (')[0]}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${r.employees.map(e => `<tr><td>${esc(e.name)}<div class="muted small">${esc(e.email)} · ${esc(e.phone)}</div></td><td>${esc(e.company)} ${e.company_status === 'pending' ? `<span class="tag y">${t('st_pending')}</span>` : ''}</td><td dir="ltr">${esc(e.proof)}</td><td>${statusTag(e.verification)} ${e.status === 'suspended' ? statusTag('suspended') : ''}</td><td class="actions">${e.verification !== 'verified' ? `<button class="btn sm" data-act="emp" data-id="${e.id}" data-v="verified">${t('verify')}</button>` : ''}${e.verification !== 'rejected' ? `<button class="btn sm red" data-act="emp" data-id="${e.id}" data-v="rejected">${t('reject')}</button>` : ''}<button class="btn sm ghost" data-act="emp" data-id="${e.id}" data-s="${e.status === 'active' ? 'suspended' : 'active'}">${e.status === 'active' ? t('suspend') : t('activate')}</button></td></tr>`).join('') || `<tr><td colspan="5" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'companies') {
    const r = await api('GET', '/admin/companies');
    return ashell('a_comp', `<h1>${t('a_comp')}</h1><form class="card pad f" data-form="company" style="margin-bottom:12px"><div class="row2"><div><input name="name" placeholder="${t('company')}" required></div><div><input name="domain" placeholder="${t('domain')}"></div></div><button class="btn" style="margin-top:8px">${t('add')}</button></form><div class="scroll"><table class="tbl"><tr><th>${t('company')}</th><th>${t('status')}</th><th>${t('members')}</th><th>${t('actions')}</th></tr>${r.companies.map(c => `<tr><td>${esc(c.name)}<div class="muted small">${esc(c.domain)}</div></td><td>${statusTag(c.status)}</td><td>${numf(c.members)} (${numf(c.verified)} ✓)</td><td class="actions">${c.status === 'pending' ? `<button class="btn sm" data-act="company-ok" data-id="${c.id}">${t('approve')}</button>` : ''}<button class="btn sm red" data-act="company-del" data-id="${c.id}">${t('delete')}</button></td></tr>`).join('') || `<tr><td colspan="4" class="muted">${ar() ? 'لا توجد شركات بعد. أضف الشركات أو سيقترحها الموظفون.' : 'No companies yet. Add some or employees will suggest them.'}</td></tr>`}</table></div>`);
  }
  if (sub === 'merchants') {
    const r = await api('GET', '/admin/merchants'); window.__csv = { merchants: r.merchants };
    return ashell('a_mer', `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h1>${t('a_mer')}</h1>${csvBtn('merchants')}</div><div class="scroll"><table class="tbl"><tr><th>${t('store')}</th><th>${t('status')}</th><th>${t('plan')}</th><th>${t('commission')}</th><th>${t('sales')}</th><th>${t('actions')}</th></tr>${r.merchants.map(m => `<tr><td><b>${esc(m.store_name)}</b><div class="muted small">${esc(m.owner)} · ${esc(m.email)} · ${esc(m.phone)}${m.license_no ? ' · ' + esc(m.license_no) : ''}</div></td><td>${statusTag(m.status)}</td>
      <td><select data-act="mplan" data-id="${m.id}">${['free', 'pro', 'featured'].map(p => `<option value="${p}" ${m.plan === p ? 'selected' : ''}>${t(p === 'featured' ? 'featured_plan' : p)}</option>`).join('')}</select></td>
      <td><input type="number" step="0.5" min="0" max="50" value="${m.commission_rate}" style="width:70px" data-act="mcomm" data-id="${m.id}"></td><td>${money(m.sales)}</td>
      <td class="actions">${m.status !== 'approved' ? `<button class="btn sm" data-act="mstatus" data-id="${m.id}" data-s="approved">${t('approve')}</button>` : `<button class="btn sm red" data-act="mstatus" data-id="${m.id}" data-s="suspended">${t('suspend')}</button>`}</td></tr>`).join('') || `<tr><td colspan="6" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'offers') {
    const r = await api('GET', '/admin/offers');
    return ashell('a_off', `<h1>${t('a_off')}</h1><div class="scroll"><table class="tbl"><tr><th>${t('offer')}</th><th>${t('now')}</th><th>${t('ends')}</th><th>${t('status')}</th><th>${t('actions')}</th></tr>${r.offers.map(o => `<tr><td><a href="#/offer/${o.id}"><b>${esc(o.title)}</b></a><div class="muted small">${esc(o.store_name)} · ${catName(o.category)}${o.category === 'medical' ? ` · ${ar() ? 'ترخيص' : 'License'}: ${esc(o.license_no) || '—'}` : ''}</div></td><td>${money(o.discount_price)} <span class="muted small">(-${numf(o.pct)}%)</span></td><td>${dfmt(o.end_at)}</td><td>${statusTag(o.status)}${o.featured ? ' ★' : ''}</td><td class="actions">${o.status !== 'approved' ? `<button class="btn sm" data-act="offer-s" data-id="${o.id}" data-s="approved">${t('approve')}</button>` : `<button class="btn sm ghost" data-act="offer-s" data-id="${o.id}" data-s="paused">${t('pause')}</button>`}${o.status !== 'rejected' ? `<button class="btn sm red" data-act="offer-rej" data-id="${o.id}">${t('reject')}</button>` : ''}<button class="btn sm sec" data-act="offer-feat" data-id="${o.id}" data-f="${o.featured ? 0 : 1}">${o.featured ? t('unfeature') : t('feature_offer')}</button></td></tr>`).join('') || `<tr><td colspan="5" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'orders') {
    const r = await api('GET', '/admin/orders'); window.__csv = { orders: r.orders };
    return ashell('a_ord', `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h1>${t('a_ord')}</h1>${csvBtn('orders')}</div><div class="scroll"><table class="tbl"><tr><th>${t('code')}</th><th>${t('offer')}</th><th>${t('store')}</th><th>${t('customer')}</th><th>${t('total')}</th><th>${t('commission')}</th><th>${t('status')}</th></tr>${r.orders.map(o => `<tr><td dir="ltr">${esc(o.code)}</td><td>${esc(o.title)}</td><td>${esc(o.store_name)}</td><td>${esc(o.customer)}</td><td>${money(o.total)}</td><td>${money(o.commission)}</td><td>${statusTag(o.status)}</td></tr>`).join('') || `<tr><td colspan="7" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'ledger') {
    const r = await api('GET', '/admin/ledger'); const m = await api('GET', '/admin/merchants'); window.__csv = { ledger: r.ledger };
    return ashell('a_led', `<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h1>${t('a_led')}</h1>${csvBtn('ledger')}</div>
     <form class="card pad f" data-form="ledger" style="margin-bottom:12px"><div class="row2"><div><select name="merchant_id" required>${m.merchants.map(x => `<option value="${x.id}">${esc(x.store_name)}</option>`).join('')}</select></div><div><select name="kind">${['subscription', 'ad', 'feature'].map(k => `<option value="${k}">${t('kind_' + k)}</option>`).join('')}</select></div></div><div class="row2"><div><input name="amount" type="number" step="0.01" min="1" placeholder="${t('amount')}" required></div><div><input name="note" placeholder="${t('note')}"></div></div><button class="btn" style="margin-top:8px">${t('add')}</button></form>
     <div class="scroll"><table class="tbl"><tr><th>${t('date')}</th><th>${t('store')}</th><th>${t('kind')}</th><th>${t('amount')}</th><th>${t('status')}</th><th>${t('note')}</th><th></th></tr>${r.ledger.map(l => `<tr><td>${dfmt(l.created_at)}</td><td>${esc(l.store_name)}</td><td>${t('kind_' + l.kind)}</td><td>${money(l.amount)}</td><td>${statusTag(l.status)}</td><td>${esc(l.note)}</td><td class="actions">${l.status === 'due' ? `<button class="btn sm" data-act="ledger-s" data-id="${l.id}" data-s="paid">${t('mark_paid')}</button><button class="btn sm ghost" data-act="ledger-s" data-id="${l.id}" data-s="void">${t('void')}</button>` : ''}</td></tr>`).join('') || `<tr><td colspan="7" class="muted">—</td></tr>`}</table></div>`);
  }
  if (sub === 'complaints') {
    const r = await api('GET', '/admin/complaints');
    return ashell('a_cmp', `<h1>${t('a_cmp')}</h1>${r.complaints.map(c => `<div class="card pad" style="margin-bottom:10px"><b>${esc(c.subject)}</b> ${statusTag(c.status)} <span class="muted small">${esc(c.who)} · ${esc(c.email)}${c.store_name ? ' · ' + esc(c.store_name) : ''} · ${dfmt(c.created_at)}</span><p>${esc(c.body)}</p>${c.admin_reply ? `<div class="ok">${esc(c.admin_reply)}</div>` : ''}<form class="f" data-form="creply" data-id="${c.id}"><input name="reply" placeholder="${t('reply')}" value="${esc(c.admin_reply)}"><button class="btn sm" style="margin-top:6px">${t('send')} + ${t('st_resolved')}</button></form></div>`).join('') || '<p class="muted">—</p>'}`);
  }
  if (sub === 'settings') {
    const s = META.settings;
    return ashell('a_set', `<h1>${t('a_set')}</h1><form class="card pad f" data-form="settings"><div id="msg"></div>${field(t('commission') + ' (default)', `<input name="default_commission" type="number" step="0.5" min="0" max="50" value="${esc(s.default_commission)}">`)}${field('Pro (EGP/mo)', `<input name="pro_price" type="number" value="${esc(s.pro_price)}">`)}${field('Featured (EGP/mo)', `<input name="featured_price" type="number" value="${esc(s.featured_price)}">`)}${field(ar() ? 'حد العروض في الباقة المجانية' : 'Free plan offer limit', `<input name="free_offer_limit" type="number" value="${esc(s.free_offer_limit)}">`)}${field(ar() ? 'بريد التواصل (يظهر في الموقع)' : 'Contact email (shown in footer)', `<input name="contact_email" type="email" value="${esc(s.contact_email)}">`)}<p class="muted small">${ar() ? 'الأسعار هنا مقترحات ابتدائية قابلة للتعديل. العمولة الافتراضية تُطبَّق على التجار الجدد فقط.' : 'Prices here are starting proposals you can change. Default commission applies to new merchants only.'}</p><button class="btn" style="margin-top:12px">${t('save_btn')}</button></form>`);
  }
  location.hash = '#/admin';
};

// ---------- image resize
function resizeImage(file, max = 900) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); let q = 0.8, d = c.toDataURL('image/jpeg', q); while (d.length > 420000 && q > 0.3) { q -= 0.1; d = c.toDataURL('image/jpeg', q); } res(d); };
    img.onerror = () => rej(new Error('bad_image')); img.src = url;
  });
}
function csvDownload(name) {
  const rows = (window.__csv || {})[name] || []; if (!rows.length) return;
  const keys = Object.keys(rows[0]).filter(k => k !== 'pass_hash' && k !== 'salt'); const cell = v => '"' + String(v == null ? '' : v).replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';
  const blob = new Blob(['\ufeff' + [keys.join(','), ...rows.map(r => keys.map(k => cell(r[k])).join(','))].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ---------- events
const fd = f => Object.fromEntries(new FormData(f).entries());
const showErr = (f, e) => { const m = f.querySelector('#msg'); if (m) m.innerHTML = `<div class="err">${esc(errMsg(e))}</div>`; else toast(errMsg(e)); };
const after = async (go) => { await refreshMe(); location.hash = go; route(); };
document.addEventListener('submit', async ev => {
  const f = ev.target.closest('form[data-form]'); if (!f) return; ev.preventDefault();
  const k = f.dataset.form, d = fd(f), btn = f.querySelector('button:not([type=button])'); if (btn) btn.disabled = true;
  try {
    if (k === 'search') location.hash = '#/offers?q=' + encodeURIComponent(d.q || '');
    else if (k === 'filters') { const p = new URLSearchParams(); for (const x of ['q', 'gov', 'sort', 'cat']) if (d[x]) p.set(x, d[x]); const nh = '#/offers?' + p; if (location.hash === nh) route(); else location.hash = nh; }
    else if (k === 'login') { await api('POST', '/auth/login', d); await refreshMe(); location.hash = ME.role === 'admin' ? '#/admin' : ME.role === 'merchant' ? '#/merchant' : '#/'; if (ME) route(); }
    else if (k === 'register') { if (d.company_id === 'other') d.company_id = ''; await api('POST', '/auth/register', d); META = await api('GET', '/meta'); toast(ar() ? 'تم إنشاء الحساب. أرسلنا بياناتك للتوثيق.' : 'Account created. Your details are queued for verification.'); await after('#/profile'); }
    else if (k === 'register-merchant') { await api('POST', '/auth/register-merchant', d); toast(ar() ? 'تم التسجيل. متجرك قيد المراجعة.' : 'Registered. Your store is under review.'); await after('#/merchant'); }
    else if (k === 'order') { const r = await api('POST', '/orders', { offer_id: Number(f.dataset.id), qty: Number(d.qty), note: d.note }); toast(t('placed') + ' ' + r.code); await refreshMe(); location.hash = '#/orders'; }
    else if (k === 'profile') { await api('PUT', '/me', d); await refreshMe(); toast(t('saved')); route(); }
    else if (k === 'reverify') { await api('POST', '/me/reverify', d); await refreshMe(); toast(t('saved')); route(); }
    else if (k === 'password') { await api('POST', '/me/password', d); f.reset(); toast(t('saved')); }
    else if (k === 'complaint') { await api('POST', '/complaints', d); toast(t('saved')); route(); }
    else if (k === 'review') { await api('POST', '/orders/' + f.dataset.id + '/review', d); toast(t('saved')); route(); }
    else if (k === 'offer') { const id = f.dataset.id; delete d.imgfile; if (!d.image) delete d.image; if (id) await api('PUT', '/merchant/offers/' + id, d); else await api('POST', '/merchant/offers', d); toast(t('saved')); location.hash = '#/merchant/offers'; }
    else if (k === 'mprofile') { delete d.imgfile; if (!d.logo) delete d.logo; await api('PUT', '/merchant/profile', d); await refreshMe(); toast(t('saved')); route(); }
    else if (k === 'company') { await api('POST', '/admin/companies', d); META = await api('GET', '/meta'); route(); }
    else if (k === 'ledger') { await api('POST', '/admin/ledger', d); route(); }
    else if (k === 'creply') { await api('POST', '/admin/complaints/' + f.dataset.id, { status: 'resolved', reply: d.reply }); route(); }
    else if (k === 'settings') { await api('PUT', '/admin/settings', d); META = await api('GET', '/meta'); toast(t('saved')); }
  } catch (e) { showErr(f, e); if (btn) btn.disabled = false; }
});
document.addEventListener('change', async ev => {
  const el = ev.target;
  if (el.id === 'compsel') { $('#newcomp').hidden = el.value !== 'other'; return; }
  if (el.type === 'file' && el.name === 'imgfile') {
    const f = el.files[0]; if (!f) return; const form = el.closest('form');
    try { const d = await resizeImage(f); form.querySelector('input[name=image],input[name=logo]').value = d; $('#imgprev').innerHTML = `<img class="imgprev" src="${d}" alt="">`; } catch (e) { toast(t('e_bad_image')); }
    return;
  }
  const act = el.dataset && el.dataset.act;
  try {
    if (act === 'mplan') { await api('POST', '/admin/merchants/' + el.dataset.id, { plan: el.value }); toast(t('saved')); }
    if (act === 'mcomm') { await api('POST', '/admin/merchants/' + el.dataset.id, { commission_rate: el.value }); toast(t('saved')); }
  } catch (e) { toast(errMsg(e)); }
});
document.addEventListener('click', async ev => {
  const el = ev.target.closest('[data-act]'); if (!el || el.tagName === 'SELECT' || el.tagName === 'INPUT') return;
  const a = el.dataset.act, id = el.dataset.id;
  try {
    if (a === 'lang') { lang = ar() ? 'en' : 'ar'; localStorage.setItem('ed_lang', lang); route(); }
    else if (a === 'menu') $('#nav').classList.toggle('open');
    else if (a === 'logout') { await api('POST', '/auth/logout', {}); ME = null; UNREAD = 0; location.hash = '#/'; route(); }
    else if (a === 'fav') { ev.preventDefault(); ev.stopPropagation(); if (!ME) { location.hash = '#/login'; return; } const r = await api('POST', '/favorites/' + id); el.textContent = r.fav ? '♥' : '♡'; el.classList.toggle('on', r.fav); }
    else if (a === 'cancel-order') { if (confirm(ar() ? 'إلغاء الطلب؟' : 'Cancel this order?')) { await api('POST', '/orders/' + id + '/cancel'); route(); } }
    else if (a === 'review-form') { $('#rv' + id).innerHTML = `<form class="f" data-form="review" data-id="${id}"><label>${t('rating')}</label><select name="rating">${[5, 4, 3, 2, 1].map(n => `<option value="${n}">${'★'.repeat(n)}</option>`).join('')}</select>${field(t('comment'), '<input name="comment" maxlength="500">')}<button class="btn sm" style="margin-top:8px">${t('send')}</button></form>`; }
    else if (a === 'read-all') { await api('POST', '/notifications/read'); await refreshMe(); route(); }
    else if (a === 'claim') { await api('POST', '/admin/claim'); META = await api('GET', '/meta'); await refreshMe(); location.hash = '#/admin'; route(); }
    else if (a === 'toggle-offer') { await api('POST', '/merchant/offers/' + id + '/toggle'); route(); }
    else if (a === 'order-status') { await api('POST', '/merchant/orders/' + id + '/status', { status: el.dataset.s }); route(); }
    else if (a === 'emp') { await api('POST', '/admin/employees/' + id, el.dataset.v ? { verification: el.dataset.v } : { status: el.dataset.s }); route(); }
    else if (a === 'company-ok') { await api('PUT', '/admin/companies/' + id, { name: '', status: 'approved' }); META = await api('GET', '/meta'); route(); }
    else if (a === 'company-del') { if (confirm(ar() ? 'حذف الشركة؟' : 'Delete company?')) { await api('DELETE', '/admin/companies/' + id); META = await api('GET', '/meta'); route(); } }
    else if (a === 'mstatus') { await api('POST', '/admin/merchants/' + id, { status: el.dataset.s }); route(); }
    else if (a === 'offer-s') { await api('POST', '/admin/offers/' + id, { status: el.dataset.s }); route(); }
    else if (a === 'offer-rej') { const reason = prompt(t('rejected_reason')); if (reason !== null) { await api('POST', '/admin/offers/' + id, { status: 'rejected', reason }); route(); } }
    else if (a === 'offer-feat') { await api('POST', '/admin/offers/' + id, { featured: el.dataset.f === '1' }); route(); }
    else if (a === 'ledger-s') { await api('POST', '/admin/ledger/' + id, { status: el.dataset.s }); route(); }
    else if (a === 'sweep') { const r = await api('POST', '/admin/sweep'); toast(numf(r.expired)); route(); }
    else if (a === 'csv') csvDownload(el.dataset.name);
  } catch (e) { toast(errMsg(e)); }
});

// ---------- install prompt (PWA)
let deferred = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); deferred = e; if (localStorage.getItem('ed_noinstall')) return;
  const b = document.createElement('div'); b.className = 'install'; b.innerHTML = `<img src="/logo.svg" width="38" height="38" alt=""><span style="flex:1">${t('install')}</span><button class="btn sm" id="inst">${t('install_btn')}</button><button class="btn sm ghost" id="instno">${t('later')}</button>`;
  document.body.appendChild(b);
  $('#inst').onclick = async () => { deferred.prompt(); await deferred.userChoice; b.remove(); };
  $('#instno').onclick = () => { localStorage.setItem('ed_noinstall', '1'); b.remove(); };
});
boot();
})();
