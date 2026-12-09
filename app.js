'use strict';
/* STUDY WAY — клиентская часть. Без inline-скриптов (CSP script-src 'self'). */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WA = 'https://wa.me/996551135379';

async function api(path, method = 'GET', body) {
  const opt = { method, credentials: 'same-origin', headers: {} };
  if (body !== undefined || method !== 'GET') { opt.headers['Content-Type'] = 'application/json'; opt.body = JSON.stringify(body || {}); }
  let r;
  try { r = await fetch('/api' + path, opt); } catch { throw new Error('Нет связи с сервером'); }
  let d = {};
  try { d = await r.json(); } catch { /* пусто */ }
  if (!r.ok) { const e = new Error(d.error || 'Ошибка ' + r.status); e.status = r.status; throw e; }
  return d;
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 3500);
}

/* ---------- Переводы (ru берётся из исходной разметки) ---------- */
const T = {
  ky: {
    navCourses: 'Курстар', navAbout: 'Борбор жөнүндө', navSchedule: 'Сабак тартиби', navNews: 'Жаңылыктар', navReviews: 'Пикирлер', navFaq: 'Суроолор', navContacts: 'Байланыш',
    login: 'Кирүү', join: 'Жазылуу', eyebrow: 'КЕЛЕЧЕГИҢ ЧОГУУ БААШТАЛАТ', heroTitle: 'Билимге <span>жолуңду ач</span>',
    heroText: 'STUDY WAY менен тилдерди үйрөн, көндүмдөрдү өстүр жана максатыңа ишенимдүү бар.', trial: 'Сыноо сабагына жазылуу', ourCourses: 'Биздин курстар',
    stat1: 'окуу багыты', stat2: 'сайттын тили: RU · KG · EN', stat3: 'окуучунун онлайн кабинети', artText: 'Билимиң — күчүң. Кийинки кадамды бүгүн жаса.',
    ourDirection: 'ОКУУ БАГЫТТАРЫ', coursesTitle: 'Курсуңду тандa', coursesText: 'Окууга, өнүгүүгө жана жаңы жыйынтыктарга жеткирүүчү багытты танда.',
    whyUs: 'НЕГЕ STUDY WAY', aboutTitle: 'Так максаттуу окуу', aboutText: 'Балдарга жана чоңдорго билим, тил көндүмдөрү жана өзүнө болгон ишеним алууга жардам беребиз.',
    step1: 'Так баштоо', step1Text: 'Максатыңды аныктап, ылайыктуу багытты танда.', step2: 'Үзгүлтүксүз практика', step2Text: 'Сабакта билимиңди бекем, тапшырмаларды аткар.',
    step3: 'Прогрессти көзөмөлдө', step3Text: 'Жыйынтыктарыңды жеке кабинеттен көр.',
    planning: 'ОКУУНУ ПЛАНДА', scheduleTitle: 'Сабак тартиби', scheduleText: 'Тобуңуздун күндөрүн жана убактысын администратордон тактаңыз.',
    bellsTitle: 'Сабак убактысы', timeCol: 'Убакыт', groupsTitle: 'Топтордун тартиби', groupCol: 'Топ', daysCol: 'Күндөр', teacherCol: 'Мугалим',
    updates: 'ЖАҢЫЛЫКТАР', newsTitle: 'Жаңылыктар жана жарыялар', newsText: 'Топко кабыл алуу, тартиптеги өзгөрүүлөр жана борбордун иш-чаралары.',
    feedback: 'ПИКИРЛЕР', reviewsTitle: 'Окуучулардын пикири маанилүү', reviewsText: 'Сиздин таасириңиз бизге жакшырууга жардам берет.',
    faqTag: 'КӨП БЕРИЛГЕН СУРООЛОР', faqTitle: 'Алдын ала жооп беребиз',
    q1: 'Сыноо сабагына кантип жазылам?', a1: 'Төмөнкү форманы толтуруңуз же WhatsApp\'ка жазыңыз — администратор байланышып, топ тандайт.',
    q2: 'Сабактар кимдер үчүн?', a2: 'Балдар да, чоңдор да окуй алат. Арызга окуучунун жашын жазыңыз.',
    q3: 'Актуалдуу сабак тартибин кайдан билем?', a3: 'Тартип ушул сайтта жарыяланат, тактоо үчүн администраторго кайрылыңыз.',
    q4: 'Жеке кабинетке кантип кирем?', a4: 'Кирүү терезесинен «Каттоо» баскычын басып, арыз жөнөтүңүз — администратор тастыктагандан кийин кире аласыз.',
    startToday: 'БИРИНЧИ КАДАМДЫ ЖАСА', enrollTitle: 'Окууга жазылуу', enrollText: 'Арыз калтыр — администратор байланышып, чоо-жайын тактайт.',
    nameLabel: 'Аты', namePh: 'Сизге кандай кайрылабыз', phoneLabel: 'Телефон номери', courseLabel: 'Кызыккан курс', formatLabel: 'Сабактын түрү',
    fmtTrial: 'Сыноо сабагы', fmtCourse: 'Курска жазылуу', messageLabel: 'Комментарий (милдеттүү эмес)', msgPh: 'Ыңгайлуу убакыт, окуучунун жашы же суроо', sendRequest: 'Арыз жөнөтүү',
    findUs: 'БИЗ ЖАКЫНДА', contactsTitle: 'Байланыш жана жайгашкан жер', contactsText: 'Суроолоруңузга жооп берип, курс тандоого жардам беребиз.',
    addressTitle: 'Дарек', landmark: 'Багыт: М. Сабиров атындагы мектеп', phoneTitle: 'Телефон / WhatsApp', writeWhatsapp: 'WhatsApp\'ка жазуу', openMap: 'Картадан ачуу',
    hoursNote: 'Иш убактысы жана бош орундар жөнүндө телефон же WhatsApp аркылуу тактаңыз.', footerText: 'Билим жаңы мүмкүнчүлүктөрдү ачат.',
    quickLinks: 'Тез шилтемелер', contactUs: 'Биз менен байланыш', rights: 'Бардык укуктар корголгон.',
    loginTitle: 'Жеке кабинетке кирүү', username: 'Логин', password: 'Сырсөз', loginHint: 'Окуучулар, мугалимдер жана администратор логин жана сырсөз менен кирет.',
    noAccount: 'Аккаунт жокпу? Каттоо', regTitle: 'Окуучуну каттоо', regHint: 'Арыз жөнөтүңүз. Администратор тастыктагандан кийин кире аласыз.',
    nameFull: 'Аты-жөнү', wantLogin: 'Каалаган логин', pwHint: 'Кеминде 8 символ', wantCourse: 'Каалаган курс', regSend: 'Арыз жөнөтүү',
    sentOk: 'Арыз кабыл алынды! Администратор жакын арада байланышат.', sentWa: 'WhatsApp\'ка да жазсаңыз болот', regOk: 'Арыз жөнөтүлдү. Администратордун тастыгын күтүңүз.'
  },
  en: {
    navCourses: 'Courses', navAbout: 'About', navSchedule: 'Schedule', navNews: 'News', navReviews: 'Reviews', navFaq: 'FAQ', navContacts: 'Contacts',
    login: 'Log in', join: 'Enroll', eyebrow: 'YOUR FUTURE STARTS HERE', heroTitle: 'Open your <span>path to knowledge</span>',
    heroText: 'Learn languages, build skills and move confidently towards your goals with STUDY WAY.', trial: 'Book a trial lesson', ourCourses: 'Our courses',
    stat1: 'learning directions', stat2: 'site languages: RU · KG · EN', stat3: 'online student portal', artText: 'Your knowledge is your strength. Take the next step today.',
    ourDirection: 'LEARNING DIRECTIONS', coursesTitle: 'Choose your course', coursesText: 'Pick the direction that helps you learn, grow and reach new results.',
    whyUs: 'WHY STUDY WAY', aboutTitle: 'Learning with a clear goal', aboutText: 'We help children and adults build knowledge, language skills and confidence in a supportive atmosphere.',
    step1: 'A clear start', step1Text: 'Set a goal and choose the right direction.', step2: 'Regular practice', step2Text: 'Reinforce knowledge in class and complete assignments.',
    step3: 'Track progress', step3Text: 'See your results in your personal account and keep going.',
    planning: 'PLAN YOUR STUDIES', scheduleTitle: 'Class schedule', scheduleText: 'Ask the administrator for the exact days and time of your group.',
    bellsTitle: 'Lesson times', timeCol: 'Time', groupsTitle: 'Group schedule', groupCol: 'Group', daysCol: 'Days', teacherCol: 'Teacher',
    updates: 'STAY UPDATED', newsTitle: 'News and announcements', newsText: 'Group enrollment, schedule changes and center events.',
    feedback: 'REVIEWS', reviewsTitle: 'Students\' opinions matter', reviewsText: 'Your feedback helps us get better.',
    faqTag: 'FREQUENT QUESTIONS', faqTitle: 'Answers in advance',
    q1: 'How do I sign up for a trial lesson?', a1: 'Fill in the form below or message us on WhatsApp — the administrator will contact you and pick a group.',
    q2: 'Who are the classes for?', a2: 'We teach both children and adults. Please mention the student\'s age in your request.',
    q3: 'Where can I find the current schedule?', a3: 'The schedule is published on this site; the administrator will confirm exact days and time for your group.',
    q4: 'How do I get into my account?', a4: 'Click "Register" in the login window and send a request — after approval you can log in with your username and password.',
    startToday: 'TAKE THE FIRST STEP', enrollTitle: 'Enrollment', enrollText: 'Leave a request — the administrator will contact you to clarify details.',
    nameLabel: 'Name', namePh: 'How should we call you', phoneLabel: 'Phone number', courseLabel: 'Course of interest', formatLabel: 'Lesson type',
    fmtTrial: 'Trial lesson', fmtCourse: 'Course enrollment', messageLabel: 'Comment (optional)', msgPh: 'Convenient time, student\'s age or a question', sendRequest: 'Send request',
    findUs: 'WE ARE NEARBY', contactsTitle: 'Contacts and location', contactsText: 'We will gladly answer questions and help you choose a course.',
    addressTitle: 'Address', landmark: 'Landmark: M. Sabirov school', phoneTitle: 'Phone / WhatsApp', writeWhatsapp: 'Message on WhatsApp', openMap: 'Open on map',
    hoursNote: 'Opening hours and free places: please ask by phone or WhatsApp.', footerText: 'Knowledge opens new opportunities.',
    quickLinks: 'Quick links', contactUs: 'Contact us', rights: 'All rights reserved.',
    loginTitle: 'Log in to your account', username: 'Username', password: 'Password', loginHint: 'Students, teachers and the administrator log in with username and password.',
    noAccount: 'No account? Register', regTitle: 'Student registration', regHint: 'Send a request. After the administrator approves it, you can log in.',
    nameFull: 'Full name', wantLogin: 'Desired username', pwHint: 'At least 8 characters', wantCourse: 'Desired course', regSend: 'Send request',
    sentOk: 'Request received! The administrator will contact you soon.', sentWa: 'You can also message us on WhatsApp', regOk: 'Request sent. Please wait for the administrator\'s approval.'
  }
};
const RU = {};
const RU_EXTRA = { sentOk: 'Заявка принята! Администратор скоро свяжется с вами.', sentWa: 'Можно также написать нам в WhatsApp', regOk: 'Заявка отправлена. Дождитесь подтверждения администратора.' };
let lang = 'ru';
const FALLBACK_NEWS = [{ title: 'Набор в группы', text: 'Открыта запись на новые группы. Подробности — у администратора.' }];
const FALLBACK_REVIEWS = [{ author: 'Ученик', text: 'Занятия проходят понятно и в комфортной атмосфере.' }];
const tr = k => (lang !== 'ru' && T[lang] && T[lang][k]) || RU[k] || RU_EXTRA[k] || k;

function cacheRu() {
  $$('[data-i]').forEach(e => { if (!(e.dataset.i in RU)) RU[e.dataset.i] = e.textContent; });
  $$('[data-ih]').forEach(e => { if (!(e.dataset.ih in RU)) RU[e.dataset.ih] = e.innerHTML; });
  $$('[data-ip]').forEach(e => { if (!(e.dataset.ip in RU)) RU[e.dataset.ip] = e.getAttribute('placeholder') || ''; });
}
function applyLang(l) {
  lang = T[l] ? l : 'ru';
  try { localStorage.setItem('sw_lang', lang); } catch { /* ignore */ }
  document.documentElement.lang = lang === 'ky' ? 'ky' : lang;
  $$('[data-i]').forEach(e => { e.textContent = tr(e.dataset.i); });
  $$('[data-ih]').forEach(e => { e.innerHTML = tr(e.dataset.ih); });
  $$('[data-ip]').forEach(e => { e.setAttribute('placeholder', tr(e.dataset.ip)); });
  $('#language').value = lang;
}

/* ---------- Публичные данные ---------- */
let pub = { courses: [], bells: [], schedule: [], news: [], reviews: [] };
const fmtDate = s => { try { return new Date(s).toLocaleDateString('ru-RU'); } catch { return ''; } };

function renderPublic() {
  $('#courseCards').innerHTML = pub.courses.map(c =>
    `<article class="card"><div class="icon">${esc(c.icon || '✦')}</div><h3>${esc(c.name)}</h3><p>${esc(c.desc)}</p>${c.teacher ? `<p class="muted">${esc(c.teacher)}</p>` : ''}<span class="tag">${esc(c.tag)}</span></article>`).join('');
  $('#bellsBody').innerHTML = pub.bells.map(b => `<tr><td>${esc(b.time)}</td></tr>`).join('') || '<tr><td class="muted">—</td></tr>';
  $('#groupsBody').innerHTML = pub.schedule.map(s => `<tr><td>${esc(s.group)}</td><td>${esc(s.days)}</td><td>${esc(s.time)}</td><td>${esc(s.teacher)}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">—</td></tr>';
  const news = pub.news.length ? pub.news : FALLBACK_NEWS;
  $('#newsCards').innerHTML = news.map(n => `<article class="card">${n.createdAt ? `<time>${esc(fmtDate(n.createdAt))}</time>` : ''}<h3>${esc(n.title)}</h3><p>${esc(n.text)}</p></article>`).join('');
  const rev = pub.reviews.length ? pub.reviews : FALLBACK_REVIEWS;
  $('#reviewCards').innerHTML = rev.map(r => `<article class="card"><div class="stars" aria-hidden="true">★★★★★</div><p>${esc(r.text)}</p><b>${esc(r.author)}</b></article>`).join('');
  const opts = pub.courses.map(c => `<option>${esc(c.name)}</option>`).join('');
  ['#course', '#registerCourse'].forEach(s => { const el = $(s); const v = el.value; el.innerHTML = opts; if (v) el.value = v; });
}
async function loadPublic() {
  try { pub = await api('/public'); } catch { /* оставить пустым */ }
  renderPublic();
}

/* ---------- Формы сайта ---------- */
function formData(form) { return Object.fromEntries(new FormData(form).entries()); }

async function submitEnroll(form) {
  const msg = $('#enrollMsg'), btn = $('button[type=submit]', form);
  msg.className = 'notice'; msg.textContent = '';
  btn.disabled = true;
  const d = formData(form);
  const text = `Здравствуйте! Заявка с сайта STUDY WAY.\nИмя: ${d.name}\nТелефон: ${d.phone}\nКурс: ${d.course}`;
  try {
    await api('/enroll', 'POST', d);
    msg.className = 'notice ok';
    msg.innerHTML = `${esc(tr('sentOk'))} <a href="${WA}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">${esc(tr('sentWa'))}</a>`;
    form.reset();
  } catch (e) {
    msg.className = 'notice bad';
    msg.innerHTML = `${esc(e.message)} <a href="${WA}?text=${encodeURIComponent(text)}" target="_blank" rel="noopener">WhatsApp</a>`;
  } finally { btn.disabled = false; }
}

async function submitRegister(form) {
  const msg = $('#registerMsg'); msg.className = 'notice'; msg.textContent = '';
  try {
    await api('/register', 'POST', formData(form));
    msg.className = 'notice ok'; msg.textContent = tr('regOk'); form.reset();
  } catch (e) { msg.className = 'notice bad'; msg.textContent = e.message; }
}

async function submitLogin(form) {
  const err = $('#loginError'); err.textContent = '';
  const btn = $('button[type=submit]', form); btn.disabled = true;
  try {
    me = await api('/login', 'POST', formData(form));
    form.reset(); closeModals(); await openDashboard();
  } catch (e) { err.textContent = e.message; } finally { btn.disabled = false; }
}

function openModal(id) { closeModals(); const m = $(id); m.hidden = false; const f = $('input', m); if (f) f.focus(); }
function closeModals() { $$('.modal').forEach(m => { m.hidden = true; }); }

/* ---------- Кабинет ---------- */
let me = null, data = null, tab = null;
const ROLE = { admin: 'Администратор', teacher: 'Преподаватель', student: 'Ученик' };
const STATUS = { active: ['Активен', 'ok'], blocked: ['Заблокирован', 'bad'], pending: ['Ждёт подтверждения', 'wait'] };

function tabsFor(role) {
  if (role === 'admin') return [['overview', 'Обзор'], ['apps', 'Заявки'], ['users', 'Пользователи'], ['courses', 'Курсы'], ['schedule', 'Расписание'], ['news', 'Новости'], ['reviews', 'Отзывы'], ['settings', 'Пароль']];
  if (role === 'teacher') return [['students', 'Ученики'], ['homework', 'Домашние задания'], ['schedule', 'Моё расписание'], ['settings', 'Пароль']];
  return [['profile', 'Мой прогресс'], ['homework', 'Домашние задания'], ['schedule', 'Расписание'], ['news', 'Новости'], ['settings', 'Пароль']];
}
function showSite() {
  $('#dashboard').hidden = true; $('#publicSite').hidden = false;
  $('#loginBtn').dataset.act = me ? 'dash-open' : 'login-open';
  $('#loginBtn').textContent = me ? 'Кабинет' : tr('login');
  window.scrollTo(0, 0);
}
async function openDashboard() {
  if (!me) return;
  try { data = await api('/dashboard'); } catch (e) {
    if (e.status === 401) { me = null; showSite(); toast('Сессия истекла, войдите снова'); return; }
    toast(e.message); return;
  }
  const tabs = tabsFor(me.role);
  if (!tab || !tabs.some(t => t[0] === tab)) tab = tabs[0][0];
  $('#publicSite').hidden = true; $('#dashboard').hidden = false;
  $('#loginBtn').dataset.act = 'dash-open'; $('#loginBtn').textContent = 'Кабинет';
  $('#dashTitle').textContent = me.name;
  $('#dashSub').textContent = ROLE[me.role] + (me.role === 'student' && me.group ? ' · группа: ' + me.group : '');
  renderDash(); window.scrollTo(0, 0);
}
async function refresh() { try { data = await api('/dashboard'); renderDash(); } catch (e) { toast(e.message); } }

const table = (heads, rows, empty = 'Пока пусто') => rows.length
  ? `<div class="tablewrap"><table class="data"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
  : `<p class="empty">${empty}</p>`;
const field = (label, name, o = {}) => `<div class="field"><label>${label}</label><input name="${name}" ${o.type ? `type="${o.type}"` : ''} ${o.req ? 'required' : ''} ${o.list ? `list="${o.list}"` : ''} maxlength="${o.max || 100}" ${o.ph ? `placeholder="${esc(o.ph)}"` : ''} ${o.auto ? `autocomplete="${o.auto}"` : ''}></div>`;
const btn = (act, id, label, cls = '', extra = '') => `<button type="button" class="mini ${cls}" data-act="${act}" data-id="${esc(id)}" ${extra}>${label}</button>`;
const groupList = () => `<datalist id="groups">${[...new Set([...(data.schedule || []).map(s => s.group), ...(data.users || data.students || []).map(u => u.group).filter(Boolean)])].map(g => `<option value="${esc(g)}">`).join('')}</datalist>`;

function renderDash() {
  const tabs = tabsFor(me.role);
  const pend = me.role === 'admin' ? data.users.filter(u => u.status === 'pending').length + data.applications.filter(a => !a.done).length : 0;
  const bar = `<div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${k === tab ? 'active' : ''}" role="tab" data-act="tab" data-id="${k}">${l}${k === 'apps' && pend ? `<span class="badge">${pend}</span>` : ''}</button>`).join('')}</div>`;
  const fn = VIEWS[me.role][tab] || (() => '');
  $('#dashContent').innerHTML = bar + groupList() + fn();
}

/* --- общие блоки --- */
const hwList = (items, canDel) => items.length ? items.map(h => `<div class="panel"><b>${esc(h.group)}</b> <span class="muted">· ${esc(fmtDate(h.createdAt))} · ${esc(h.author)}</span><p>${esc(h.text)}</p>${canDel ? btn('del-hw', h.id, 'Удалить', 'bad') : ''}</div>`).join('') : '<p class="empty">Заданий пока нет</p>';
const schedTable = rows => table(['Группа', 'Дни', 'Время', 'Преподаватель'], rows.map(s => `<tr><td>${esc(s.group)}</td><td>${esc(s.days)}</td><td>${esc(s.time)}</td><td>${esc(s.teacher)}</td></tr>`));
const newsList = items => items.length ? items.map(n => `<div class="panel"><b>${esc(n.title)}</b> <span class="muted">${esc(fmtDate(n.createdAt))}</span><p>${esc(n.text)}</p></div>`).join('') : '<p class="empty">Новостей нет</p>';
const settingsView = () => `<div class="panel narrow nomargin"><h3>Смена пароля</h3><form data-form="password">${field('Текущий пароль', 'current', { type: 'password', req: 1, auto: 'current-password' })}${field('Новый пароль (от 8 символов)', 'next', { type: 'password', req: 1, auto: 'new-password' })}<button class="btn sm" type="submit">Сменить пароль</button><p class="err" id="pwErr"></p></form></div>`;
const hwForm = () => `<form class="panel inline-form" data-form="homework">${field('Группа', 'group', { req: 1, list: 'groups', max: 60 })}${field('Задание', 'text', { req: 1, max: 500 })}<button class="btn sm" type="submit">Добавить задание</button></form>`;

const VIEWS = {
  admin: {
    overview: () => {
      const u = data.users, st = u.filter(x => x.role === 'student');
      const box = (n, l) => `<div class="statbox"><b>${n}</b><span>${l}</span></div>`;
      return `<div class="statgrid">${box(st.filter(x => x.status === 'active').length, 'Активных учеников')}${box(u.filter(x => x.role === 'teacher').length, 'Преподавателей')}${box(data.applications.filter(a => !a.done).length, 'Новых заявок')}${box(u.filter(x => x.status === 'pending').length, 'Ждут подтверждения')}</div>
      <div class="panel"><h3>Последние заявки</h3>${table(['Дата', 'Имя', 'Телефон', 'Курс'], data.applications.slice(0, 5).map(a => `<tr><td>${esc(fmtDate(a.createdAt))}</td><td>${esc(a.name)}</td><td>${esc(a.phone)}</td><td>${esc(a.course)}</td></tr>`), 'Заявок пока нет')}</div>`;
    },
    apps: () => {
      const pend = data.users.filter(u => u.status === 'pending');
      return `<div class="panel"><h3>Регистрации учеников</h3>${table(['Имя', 'Логин', 'Телефон', 'Курс', ''], pend.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.username)}</td><td>${esc(u.phone)}</td><td>${esc(u.group)}</td><td>${btn('user-status', u.id, 'Принять', '', 'data-v="active"')}${btn('del-user', u.id, 'Отклонить', 'bad')}</td></tr>`), 'Нет ожидающих регистраций')}</div>
      <div class="panel"><h3>Заявки с сайта</h3>${table(['Дата', 'Имя', 'Телефон', 'Курс', 'Тип', 'Комментарий', ''], data.applications.map(a => `<tr><td>${esc(fmtDate(a.createdAt))}</td><td>${esc(a.name)}</td><td><a href="tel:${esc(a.phone)}">${esc(a.phone)}</a></td><td>${esc(a.course)}</td><td>${a.type === 'trial' ? 'Пробное' : 'Курс'}</td><td>${esc(a.message)}</td><td>${a.done ? '<span class="pill ok">обработана</span> ' : ''}${btn('app-done', a.id, a.done ? 'Вернуть' : 'Обработана', '', `data-v="${a.done ? '' : '1'}"`)}${btn('del-app', a.id, 'Удалить', 'bad')}</td></tr>`), 'Заявок пока нет')}</div>`;
    },
    users: () => `<form class="panel inline-form" data-form="user"><h3 class="fullrow">Добавить пользователя</h3>
      <div class="field"><label>Роль</label><select name="role"><option value="student">Ученик</option><option value="teacher">Преподаватель</option></select></div>
      ${field('Имя', 'name', { req: 1, max: 80 })}${field('Логин', 'username', { req: 1, max: 30, auto: 'off' })}${field('Пароль (от 8)', 'password', { req: 1, auto: 'new-password' })}${field('Телефон', 'phone', { max: 30 })}${field('Группа', 'group', { list: 'groups', max: 60 })}
      <button class="btn sm" type="submit">Создать</button><p class="err fullrow" id="userErr"></p></form>
      <div class="panel"><h3>Все пользователи</h3>${table(['Имя', 'Роль', 'Логин', 'Группа', 'Статус', ''], data.users.map(u => { const s = STATUS[u.status] || ['', '']; return `<tr><td>${esc(u.name)}<br><span class="muted">${esc(u.phone)}</span></td><td>${ROLE[u.role]}</td><td>${esc(u.username)}</td><td>${esc(u.group)}</td><td><span class="pill ${s[1]}">${s[0]}</span></td><td>${u.status === 'blocked' ? btn('user-status', u.id, 'Разблокировать', '', 'data-v="active"') : u.status === 'active' ? btn('user-status', u.id, 'Блок', '', 'data-v="blocked"') : btn('user-status', u.id, 'Принять', '', 'data-v="active"')}${btn('user-group', u.id, 'Группа')}${btn('user-pass', u.id, 'Новый пароль')}${btn('del-user', u.id, 'Удалить', 'bad')}</td></tr>`; }))}</div>`,
    courses: () => `<form class="panel inline-form" data-form="col" data-col="courses">${field('Название', 'name', { req: 1, max: 60 })}${field('Описание', 'desc', { max: 300 })}${field('Значок (1–2 символа)', 'icon', { max: 4 })}${field('Метка', 'tag', { max: 24 })}${field('Преподаватель', 'teacher', { max: 60 })}<button class="btn sm" type="submit">Добавить курс</button></form>
      <div class="panel"><h3>Курсы</h3>${table(['', 'Курс', 'Описание', 'Показ', ''], data.courses.map(c => `<tr><td>${esc(c.icon)}</td><td>${esc(c.name)}<br><span class="muted">${esc(c.teacher)}</span></td><td>${esc(c.desc)}</td><td><span class="pill ${c.visible ? 'ok' : ''}">${c.visible ? 'виден' : 'скрыт'}</span></td><td>${btn('toggle-course', c.id, c.visible ? 'Скрыть' : 'Показать')}${btn('del-col', c.id, 'Удалить', 'bad', 'data-col="courses"')}</td></tr>`))}</div>`,
    schedule: () => `<form class="panel inline-form" data-form="col" data-col="schedule">${field('Группа', 'group', { req: 1, max: 60 })}${field('Дни', 'days', { max: 40, ph: 'Пн · Ср · Пт' })}${field('Время', 'time', { max: 30, ph: '16:30–17:50' })}${field('Преподаватель', 'teacher', { max: 60 })}<button class="btn sm" type="submit">Добавить группу</button></form>
      <div class="panel"><h3>Расписание групп</h3>${table(['Группа', 'Дни', 'Время', 'Преподаватель', ''], data.schedule.map(s => `<tr><td>${esc(s.group)}</td><td>${esc(s.days)}</td><td>${esc(s.time)}</td><td>${esc(s.teacher)}</td><td>${btn('del-col', s.id, 'Удалить', 'bad', 'data-col="schedule"')}</td></tr>`))}</div>
      <form class="panel inline-form" data-form="col" data-col="bells">${field('Время урока', 'time', { req: 1, max: 30, ph: '09:00–10:20' })}<button class="btn sm" type="submit">Добавить урок</button></form>
      <div class="panel"><h3>Время уроков</h3>${table(['Время', ''], data.bells.map(b => `<tr><td>${esc(b.time)}</td><td>${btn('del-col', b.id, 'Удалить', 'bad', 'data-col="bells"')}</td></tr>`))}</div>`,
    news: () => `<form class="panel inline-form" data-form="col" data-col="news">${field('Заголовок', 'title', { req: 1, max: 100 })}${field('Текст', 'text', { max: 600 })}<button class="btn sm" type="submit">Опубликовать</button></form>
      <div class="panel"><h3>Новости</h3>${table(['Дата', 'Заголовок', 'Текст', ''], data.news.map(n => `<tr><td>${esc(fmtDate(n.createdAt))}</td><td>${esc(n.title)}</td><td>${esc(n.text)}</td><td>${btn('del-col', n.id, 'Удалить', 'bad', 'data-col="news"')}</td></tr>`))}</div>`,
    reviews: () => `<form class="panel inline-form" data-form="col" data-col="reviews">${field('Автор', 'author', { req: 1, max: 60 })}${field('Отзыв', 'text', { max: 500 })}<button class="btn sm" type="submit">Добавить отзыв</button></form>
      <div class="panel"><h3>Отзывы</h3>${table(['Автор', 'Отзыв', ''], data.reviews.map(r => `<tr><td>${esc(r.author)}</td><td>${esc(r.text)}</td><td>${btn('del-col', r.id, 'Удалить', 'bad', 'data-col="reviews"')}</td></tr>`))}</div>`,
    settings: settingsView
  },
  teacher: {
    students: () => `<div class="panel"><h3>Ученики</h3>${table(['Имя', 'Группа', 'Ср. балл', 'Посещаемость', ''], data.students.map(s => `<tr data-row="${esc(s.id)}"><td>${esc(s.name)}</td><td>${esc(s.group)}</td><td><input class="mini-input" data-f="average" value="${esc(s.average)}" maxlength="10" aria-label="Средний балл"></td><td><input class="mini-input" data-f="attendance" value="${esc(s.attendance)}" maxlength="20" aria-label="Посещаемость"></td><td>${btn('save-progress', s.id, 'Сохранить')}</td></tr>`), 'Активных учеников нет')}</div>`,
    homework: () => hwForm() + hwList(data.homework, true),
    schedule: () => `<div class="panel"><h3>Моё расписание</h3>${schedTable(data.schedule)}</div>`,
    settings: settingsView
  },
  student: {
    profile: () => `<div class="statgrid"><div class="statbox"><b>${esc(me.average || '—')}</b><span>Средний балл</span></div><div class="statbox"><b>${esc(me.attendance || '—')}</b><span>Посещаемость</span></div><div class="statbox"><b>${esc(me.group || '—')}</b><span>Группа</span></div><div class="statbox"><b>${esc(me.teacher || '—')}</b><span>Преподаватель</span></div></div><div class="panel"><h3>Профиль</h3><p>Логин: <b>${esc(me.username)}</b><br>Телефон: ${esc(me.phone || '—')}</p><p class="muted">Показатели обновляет преподаватель.</p></div>`,
    homework: () => hwList(data.homework, false),
    schedule: () => `<div class="panel"><h3>Расписание моей группы</h3>${schedTable(data.schedule)}</div>`,
    news: () => newsList(data.news),
    settings: settingsView
  }
};

/* ---------- Действия ---------- */
async function run(fn, okMsg) {
  try { await fn(); if (okMsg) toast(okMsg); await refresh(); } catch (e) { toast(e.message); }
}
const confirmDel = t => window.confirm(t || 'Удалить? Это действие нельзя отменить.');

const ACTIONS = {
  'login-open': () => openModal('#loginModal'),
  'register-open': () => openModal('#registerModal'),
  'dash-open': () => openDashboard(),
  close: () => closeModals(),
  home: () => { if (me) showSite(); else window.scrollTo(0, 0); },
  'home-site': () => showSite(),
  'toggle-nav': el => { const o = $('#navlinks').classList.toggle('open'); el.setAttribute('aria-expanded', o); },
  logout: async () => { try { await api('/logout', 'POST'); } catch { /* ignore */ } me = null; data = null; tab = null; showSite(); toast('Вы вышли из кабинета'); },
  tab: el => { tab = el.dataset.id; renderDash(); },
  'app-done': el => run(() => api('/admin/applications/' + el.dataset.id, 'PATCH', { done: !!el.dataset.v })),
  'del-app': el => confirmDel() && run(() => api('/admin/applications/' + el.dataset.id, 'DELETE')),
  'user-status': el => run(() => api('/admin/users/' + el.dataset.id, 'PATCH', { status: el.dataset.v }), 'Статус обновлён'),
  'user-group': el => { const g = window.prompt('Группа ученика:'); if (g !== null) run(() => api('/admin/users/' + el.dataset.id, 'PATCH', { group: g }), 'Сохранено'); },
  'user-pass': el => { const p = window.prompt('Новый пароль (от 8 символов). Пользователь будет разлогинен:'); if (p) run(() => api('/admin/users/' + el.dataset.id, 'PATCH', { password: p }), 'Пароль изменён'); },
  'del-user': el => confirmDel('Удалить пользователя?') && run(() => api('/admin/users/' + el.dataset.id, 'DELETE')),
  'toggle-course': el => { const c = data.courses.find(x => x.id === el.dataset.id); run(() => api('/admin/col/courses/' + el.dataset.id, 'PATCH', { visible: !c.visible })); },
  'del-col': el => confirmDel() && run(() => api('/admin/col/' + el.dataset.col + '/' + el.dataset.id, 'DELETE').then(loadPublic)),
  'del-hw': el => confirmDel() && run(() => api('/homework/' + el.dataset.id, 'DELETE')),
  'save-progress': el => {
    const row = el.closest('tr');
    const body = { average: $('[data-f=average]', row).value, attendance: $('[data-f=attendance]', row).value };
    run(() => api('/students/' + el.dataset.id + '/progress', 'PATCH', body), 'Сохранено');
  }
};

const FORMS = {
  enroll: submitEnroll, register: submitRegister, login: submitLogin,
  col: (f) => { const col = f.dataset.col; return run(async () => { await api('/admin/col/' + col, 'POST', formData(f)); if (col !== 'bells' || true) await loadPublic(); }, 'Добавлено'); },
  user: async f => { $('#userErr').textContent = ''; try { await api('/admin/users', 'POST', formData(f)); toast('Пользователь создан'); await refresh(); } catch (e) { $('#userErr').textContent = e.message; } },
  homework: f => run(() => api('/homework', 'POST', formData(f)), 'Задание добавлено'),
  password: async f => {
    const err = $('#pwErr'); err.textContent = '';
    try { await api('/me/password', 'POST', formData(f)); f.reset(); toast('Пароль изменён'); } catch (e) { err.textContent = e.message; }
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (el && ACTIONS[el.dataset.act]) { if (el.tagName === 'A') e.preventDefault(); ACTIONS[el.dataset.act](el); return; }
  if (e.target.classList && e.target.classList.contains('modal')) closeModals();
  const a = e.target.closest('#navlinks a'); if (a) $('#navlinks').classList.remove('open');
});
document.addEventListener('submit', e => {
  const f = e.target;
  const name = f.dataset.form || ({ enrollForm: 'enroll', registerForm: 'register', loginForm: 'login' })[f.id];
  if (!name || !FORMS[name]) return;
  e.preventDefault();
  if (!f.checkValidity()) { f.reportValidity(); return; }
  FORMS[name](f);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });
$('#language').addEventListener('change', e => { applyLang(e.target.value); renderPublic(); if (me) showSiteBtn(); });
function showSiteBtn() { $('#loginBtn').textContent = $('#dashboard').hidden && !me ? tr('login') : 'Кабинет'; }

/* ---------- Старт ---------- */
(async function init() {
  const lg = $('.logo'); if (lg) { if (lg.complete && !lg.naturalWidth) lg.remove(); else lg.addEventListener('error', () => lg.remove()); }
  $('#year').textContent = new Date().getFullYear();
  cacheRu();
  let l = 'ru'; try { l = localStorage.getItem('sw_lang') || 'ru'; } catch { /* ignore */ }
  applyLang(l);
  await loadPublic();
  try { me = await api('/me'); showSiteBtn(); $('#loginBtn').dataset.act = 'dash-open'; } catch { me = null; }
})();
