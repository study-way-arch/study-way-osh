'use strict';
/**
 * STUDY WAY — сервер сайта и личных кабинетов.
 * Без внешних баз: данные хранятся в data.json. Зависимость одна — express.
 *
 * Переменные окружения:
 *   PORT              порт (по умолчанию 3000)
 *   ADMIN_PASSWORD    пароль администратора при ПЕРВОМ запуске (иначе будет сгенерирован и показан в консоли)
 *   COOKIE_SECURE=1   включить, когда сайт открыт по https
 *   DATA_FILE         путь к файлу данных
 */
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, 'data.json');
const COOKIE_SECURE = process.env.COOKIE_SECURE === '1';
const SESSION_MS = 1000 * 60 * 60 * 12;

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '50kb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  res.setHeader('Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
  next();
});

// Защита от CSRF: изменяющие запросы принимаются только как JSON (+ cookie SameSite=Strict)
app.use('/api', (req, res, next) => {
  if (req.method !== 'GET' && !req.is('application/json')) {
    return res.status(415).json({ error: 'Неверный формат запроса' });
  }
  next();
});

/* ---------- Хранилище ---------- */
const uid = () => crypto.randomUUID();
const now = () => new Date().toISOString();

function hash(pw) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw, salt, 64);
  return salt.toString('hex') + ':' + h.toString('hex');
}
function verify(pw, stored) {
  try {
    const [s, h] = stored.split(':');
    const d = crypto.scryptSync(pw, Buffer.from(s, 'hex'), 64);
    return crypto.timingSafeEqual(d, Buffer.from(h, 'hex'));
  } catch (e) { return false; }
}
const DUMMY = hash('dummy-password');

function seed() {
  const c = (name, desc, tag, icon) => ({ id: uid(), name, desc, tag, icon, teacher: '', visible: true });
  return {
    users: [],
    applications: [],
    homework: [],
    courses: [
      c('Китайский язык', 'Изучение китайского языка с основ и развитие навыков общения.', 'CHINESE', '中'),
      c('Немецкий язык', 'Грамматика, словарный запас, чтение и разговорная практика.', 'GERMAN', 'Ä'),
      c('Английский язык', 'От базового уровня до уверенного общения и подготовки к экзаменам.', 'ENGLISH', 'AБ'),
      c('Русский язык', 'Грамматика, чтение, письмо и развитие разговорных навыков.', 'RUSSIAN', 'Аа'),
      c('Кыргызский язык', 'Развитие навыков чтения, письма и повседневного общения.', 'KYRGYZ', 'А'),
      c('Математика', 'Понятное объяснение тем, практика и уверенность в решении задач.', 'MATH', '∑')
    ],
    bells: ['09:00 – 10:20', '10:30 – 11:50', '12:00 – 13:20', '14:00 – 15:20', '15:30 – 16:50', '17:00 – 18:20', '18:30 – 19:50']
      .map(time => ({ id: uid(), time })),
    schedule: [],
    news: [],
    reviews: []
  };
}

let db;
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { db = seed(); }
for (const k of ['users', 'applications', 'homework', 'courses', 'bells', 'schedule', 'news', 'reviews']) {
  if (!Array.isArray(db[k])) db[k] = [];
}
function save() {
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

if (!db.users.some(u => u.role === 'admin')) {
  const generated = !process.env.ADMIN_PASSWORD;
  const pw = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
  db.users.push({ id: uid(), role: 'admin', name: 'Администратор', username: 'admin', passHash: hash(pw), status: 'active', createdAt: now() });
  console.log('\n=== Создан администратор ===\nЛогин:  admin\nПароль: ' + pw + (generated ? '\n(пароль сгенерирован — сохраните его и смените в кабинете)' : '') + '\n');
}
save();

/* ---------- Утилиты ---------- */
const str = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
const safeUser = u => { const { passHash, ...r } = u; return r; };

function parseCookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
const sessions = new Map();
setInterval(() => { const t = Date.now(); for (const [k, v] of sessions) if (v.exp < t) sessions.delete(k); }, 60000).unref();

function setCookie(res, token, maxAgeMs) {
  res.setHeader('Set-Cookie',
    `sw_sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${Math.floor(maxAgeMs / 1000)}${COOKIE_SECURE ? '; Secure' : ''}`);
}

const buckets = new Map();
function limited(key, max, windowMs) {
  const t = Date.now();
  let b = buckets.get(key);
  if (!b || b.reset < t) { b = { n: 0, reset: t + windowMs }; buckets.set(key, b); }
  b.n++;
  return b.n > max;
}
setInterval(() => { const t = Date.now(); for (const [k, v] of buckets) if (v.reset < t) buckets.delete(k); }, 60000).unref();
const ip = req => req.socket.remoteAddress || 'x';

function auth(...roles) {
  return (req, res, next) => {
    const token = parseCookies(req).sw_sid;
    const s = token && sessions.get(token);
    if (!s || s.exp < Date.now()) return res.status(401).json({ error: 'Требуется вход' });
    const u = db.users.find(x => x.id === s.uid);
    if (!u || u.status !== 'active') return res.status(401).json({ error: 'Требуется вход' });
    if (roles.length && !roles.includes(u.role)) return res.status(403).json({ error: 'Недостаточно прав' });
    req.user = u; req.token = token;
    next();
  };
}

/* ---------- Публичное ---------- */
app.get('/api/public', (req, res) => {
  res.json({
    courses: db.courses.filter(c => c.visible),
    bells: db.bells,
    schedule: db.schedule,
    news: db.news.slice(0, 12),
    reviews: db.reviews
  });
});

app.post('/api/enroll', (req, res) => {
  if (limited('enroll:' + ip(req), 10, 3600e3)) return res.status(429).json({ error: 'Слишком много заявок, попробуйте позже' });
  const a = {
    id: uid(),
    name: str(req.body.name, 80), phone: str(req.body.phone, 30),
    course: str(req.body.course, 60), type: str(req.body.type, 40),
    message: str(req.body.message, 400), createdAt: now(), done: false
  };
  if (!a.name || a.phone.replace(/\D/g, '').length < 6) return res.status(400).json({ error: 'Укажите имя и корректный телефон' });
  db.applications.unshift(a);
  save();
  res.json({ ok: true });
});

app.post('/api/register', (req, res) => {
  if (limited('reg:' + ip(req), 10, 3600e3)) return res.status(429).json({ error: 'Слишком много попыток, попробуйте позже' });
  const name = str(req.body.name, 80), username = str(req.body.username, 30).toLowerCase();
  const password = String(req.body.password || '');
  if (!name) return res.status(400).json({ error: 'Укажите имя' });
  if (!/^[a-z0-9_.-]{3,30}$/.test(username)) return res.status(400).json({ error: 'Логин: 3–30 символов, латиница, цифры и _ . -' });
  if (password.length < 8 || password.length > 100) return res.status(400).json({ error: 'Пароль должен быть не короче 8 символов' });
  if (db.users.some(u => u.username === username)) return res.status(409).json({ error: 'Такой логин уже занят' });
  db.users.push({
    id: uid(), role: 'student', name, username, passHash: hash(password),
    phone: str(req.body.phone, 30), group: str(req.body.course, 60), teacher: '',
    average: '', attendance: '', status: 'pending', createdAt: now()
  });
  save();
  res.json({ ok: true });
});

/* ---------- Вход ---------- */
app.post('/api/login', (req, res) => {
  const username = str(req.body.username, 30).toLowerCase();
  const password = String(req.body.password || '').slice(0, 200);
  if (limited('login:' + ip(req) + ':' + username, 8, 15 * 60e3) || limited('loginip:' + ip(req), 40, 15 * 60e3)) {
    return res.status(429).json({ error: 'Слишком много попыток. Подождите 15 минут.' });
  }
  const u = db.users.find(x => x.username === username);
  const ok = verify(password, u ? u.passHash : DUMMY);
  if (!u || !ok) return res.status(401).json({ error: 'Неверный логин или пароль' });
  if (u.status === 'pending') return res.status(403).json({ error: 'Аккаунт ожидает подтверждения администратором' });
  if (u.status !== 'active') return res.status(403).json({ error: 'Аккаунт заблокирован' });
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { uid: u.id, exp: Date.now() + SESSION_MS });
  setCookie(res, token, SESSION_MS);
  res.json(safeUser(u));
});

app.post('/api/logout', (req, res) => {
  const t = parseCookies(req).sw_sid;
  if (t) sessions.delete(t);
  setCookie(res, '', 0);
  res.json({ ok: true });
});

app.get('/api/me', auth(), (req, res) => res.json(safeUser(req.user)));

app.post('/api/me/password', auth(), (req, res) => {
  const cur = String(req.body.current || ''), next = String(req.body.next || '');
  if (!verify(cur, req.user.passHash)) return res.status(400).json({ error: 'Текущий пароль неверен' });
  if (next.length < 8 || next.length > 100) return res.status(400).json({ error: 'Новый пароль — не короче 8 символов' });
  req.user.passHash = hash(next);
  // завершить остальные сессии пользователя
  for (const [k, v] of sessions) if (v.uid === req.user.id && k !== req.token) sessions.delete(k);
  save();
  res.json({ ok: true });
});

/* ---------- Данные кабинета ---------- */
app.get('/api/dashboard', auth(), (req, res) => {
  const u = req.user;
  if (u.role === 'admin') {
    return res.json({
      users: db.users.filter(x => x.role !== 'admin').map(safeUser),
      applications: db.applications, courses: db.courses, bells: db.bells,
      schedule: db.schedule, news: db.news, reviews: db.reviews, homework: db.homework
    });
  }
  if (u.role === 'teacher') {
    return res.json({
      students: db.users.filter(x => x.role === 'student' && x.status === 'active').map(safeUser),
      schedule: db.schedule.filter(s => s.teacher === u.name),
      homework: db.homework, news: db.news.slice(0, 20)
    });
  }
  const g = (u.group || '').toLowerCase();
  res.json({
    homework: db.homework.filter(h => h.group.toLowerCase() === g),
    schedule: db.schedule.filter(s => s.group.toLowerCase() === g),
    news: db.news.slice(0, 20)
  });
});

/* ---------- Администратор: коллекции ---------- */
const COLS = {
  courses: { name: 60, desc: 300, tag: 24, icon: 4, teacher: 60 },
  bells: { time: 30 },
  schedule: { group: 60, days: 40, time: 30, teacher: 60 },
  news: { title: 100, text: 600 },
  reviews: { author: 60, text: 500 }
};
const adminOnly = auth('admin');

app.post('/api/admin/col/:col', adminOnly, (req, res) => {
  const spec = COLS[req.params.col];
  if (!spec) return res.status(404).json({ error: 'Не найдено' });
  const item = { id: uid() };
  for (const k of Object.keys(spec)) item[k] = str(req.body[k], spec[k]);
  if (!item[Object.keys(spec)[0]]) return res.status(400).json({ error: 'Заполните обязательное поле' });
  if (req.params.col === 'courses') { item.visible = true; if (!item.tag) item.tag = item.name.toUpperCase().slice(0, 18); if (!item.icon) item.icon = '✦'; }
  if (req.params.col === 'news') { item.createdAt = now(); db.news.unshift(item); }
  else db[req.params.col].push(item);
  save();
  res.json(item);
});

app.patch('/api/admin/col/:col/:id', adminOnly, (req, res) => {
  const spec = COLS[req.params.col];
  const item = spec && db[req.params.col].find(x => x.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Не найдено' });
  for (const k of Object.keys(spec)) if (req.body[k] !== undefined) item[k] = str(req.body[k], spec[k]);
  if (req.params.col === 'courses' && typeof req.body.visible === 'boolean') item.visible = req.body.visible;
  save();
  res.json(item);
});

app.delete('/api/admin/col/:col/:id', adminOnly, (req, res) => {
  if (!COLS[req.params.col]) return res.status(404).json({ error: 'Не найдено' });
  db[req.params.col] = db[req.params.col].filter(x => x.id !== req.params.id);
  save();
  res.json({ ok: true });
});

/* ---------- Администратор: заявки и пользователи ---------- */
app.patch('/api/admin/applications/:id', adminOnly, (req, res) => {
  const a = db.applications.find(x => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: 'Не найдено' });
  a.done = !!req.body.done; save(); res.json(a);
});
app.delete('/api/admin/applications/:id', adminOnly, (req, res) => {
  db.applications = db.applications.filter(x => x.id !== req.params.id); save(); res.json({ ok: true });
});

app.post('/api/admin/users', adminOnly, (req, res) => {
  const role = req.body.role === 'teacher' ? 'teacher' : 'student';
  const name = str(req.body.name, 80), username = str(req.body.username, 30).toLowerCase();
  const password = String(req.body.password || '');
  if (!name) return res.status(400).json({ error: 'Укажите имя' });
  if (!/^[a-z0-9_.-]{3,30}$/.test(username)) return res.status(400).json({ error: 'Логин: 3–30 символов, латиница, цифры и _ . -' });
  if (password.length < 8) return res.status(400).json({ error: 'Пароль — не короче 8 символов' });
  if (db.users.some(u => u.username === username)) return res.status(409).json({ error: 'Такой логин уже существует' });
  const u = {
    id: uid(), role, name, username, passHash: hash(password),
    phone: str(req.body.phone, 30), group: str(req.body.group, 60), teacher: str(req.body.teacher, 60),
    average: '', attendance: '', status: 'active', createdAt: now()
  };
  db.users.push(u); save();
  res.json(safeUser(u));
});

app.patch('/api/admin/users/:id', adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id && x.role !== 'admin');
  if (!u) return res.status(404).json({ error: 'Не найдено' });
  if (['active', 'blocked', 'pending'].includes(req.body.status)) {
    u.status = req.body.status;
    if (u.status !== 'active') for (const [k, v] of sessions) if (v.uid === u.id) sessions.delete(k);
  }
  for (const [k, m] of [['name', 80], ['phone', 30], ['group', 60], ['teacher', 60]]) if (req.body[k] !== undefined) u[k] = str(req.body[k], m);
  if (req.body.password !== undefined) {
    const p = String(req.body.password);
    if (p.length < 8) return res.status(400).json({ error: 'Пароль — не короче 8 символов' });
    u.passHash = hash(p);
    for (const [k, v] of sessions) if (v.uid === u.id) sessions.delete(k);
  }
  save();
  res.json(safeUser(u));
});

app.delete('/api/admin/users/:id', adminOnly, (req, res) => {
  const u = db.users.find(x => x.id === req.params.id && x.role !== 'admin');
  if (!u) return res.status(404).json({ error: 'Не найдено' });
  db.users = db.users.filter(x => x.id !== u.id);
  for (const [k, v] of sessions) if (v.uid === u.id) sessions.delete(k);
  save(); res.json({ ok: true });
});

/* ---------- Преподаватель / администратор ---------- */
app.patch('/api/students/:id/progress', auth('admin', 'teacher'), (req, res) => {
  const u = db.users.find(x => x.id === req.params.id && x.role === 'student');
  if (!u) return res.status(404).json({ error: 'Не найдено' });
  if (req.body.average !== undefined) u.average = str(req.body.average, 10);
  if (req.body.attendance !== undefined) u.attendance = str(req.body.attendance, 20);
  save(); res.json(safeUser(u));
});

app.post('/api/homework', auth('admin', 'teacher'), (req, res) => {
  const h = { id: uid(), group: str(req.body.group, 60), text: str(req.body.text, 500), author: req.user.name, authorId: req.user.id, createdAt: now() };
  if (!h.group || !h.text) return res.status(400).json({ error: 'Укажите группу и задание' });
  db.homework.unshift(h); save(); res.json(h);
});

app.delete('/api/homework/:id', auth('admin', 'teacher'), (req, res) => {
  const h = db.homework.find(x => x.id === req.params.id);
  if (!h) return res.status(404).json({ error: 'Не найдено' });
  if (req.user.role !== 'admin' && h.authorId !== req.user.id) return res.status(403).json({ error: 'Недостаточно прав' });
  db.homework = db.homework.filter(x => x.id !== h.id); save(); res.json({ ok: true });
});

/* ---------- Статика ---------- */
app.use('/api', (req, res) => res.status(404).json({ error: 'Не найдено' }));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html', maxAge: '5m' }));

app.listen(PORT, () => console.log('STUDY WAY: http://localhost:' + PORT));
