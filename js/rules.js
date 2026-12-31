// Қиындық, ереже, режим, қару, стата мен тәжірибе
// stray: қойдың бөліну жиілігі, cling: қойшыға еруі, hurt: адам мен итке тиетін зиян, gap: үйір аралығы, w/jn: қасқыр мен шақал саны, wb/jb: неше өлгенде қалғаны қашады,
// blk: қара қасқыр үлесі, atk: қатар шабатыны, ga: шабуыл арасы (с), eat: неше қой жесе кетеді, fall/cold/burn: құлау, тоңу, оттың таусылуы, ammo: бастапқы оқ, gem: алмас көбейткіші, price: ашу бағасы
export const FREE = true; // әзірге бәрі ашық. Сатып алу қосылғанда false болады: price бары алмаспен не төлеммен ашылады
export const DIFF = [
  { name: 'Жас қойшы', sub: '3 қасқыр, қой сирек бөлінеді, от ұзақ жанады', stray: .12, cling: 9, hurt: .55, gap: 1.5, w: [3, 3], wb: [2, 3], jn: [6, 7], jb: [3, 4], blk: 0, atk: 1, ga: 2.4, eat: 1, fall: .5, cold: 0, burn: .7, ammo: 1.3, gem: 1 },
  { name: 'Қойшы', sub: '4 қасқыр, арасында қарасы бар, боранда тоңасың', stray: .2, cling: 1.6, hurt: .75, gap: 1.25, w: [4, 4], wb: [3, 3], jn: [8, 9], jb: [4, 4], blk: .25, atk: 2, ga: 1.8, eat: 1, fall: .75, cold: .6, burn: .85, ammo: 1.1, gem: 1.5 },
  { name: 'Тәжірибелі', sub: '5 қасқыр қатар шабады, суық пен құлау қатты тиеді', stray: .32, cling: 1.42, hurt: .95, gap: 1.08, w: [5, 5], wb: [4, 4], jn: [10, 12], jb: [4, 5], blk: .45, atk: 2, ga: 1.2, eat: 2, fall: 1, cold: 1, burn: 1, ammo: 1, gem: 2 },
  { name: 'Атақты қойшы', sub: '6–7 қасқыр, көбі қара, оқ аз, адасқан қой радарда жоқ', stray: 1, cling: 1.22, hurt: 1.2, gap: .95, w: [6, 7], wb: [4, 5], jn: [13, 15], jb: [5, 5], blk: .7, atk: 3, ga: .7, eat: 3, fall: 1.25, cold: 1.4, burn: 1.25, ammo: .9, gem: 3, price: 40 }
];
export const MODES = [
  { id: 'road', name: 'Қойды үйге айдау', sub: 'Түнгі даламен үйірді қораға жеткіз', img: 'mode_road' },
  { id: 'duo', name: 'Екі қойшы', sub: 'Серігің қатар айдап, бөлінген қойды қайтарады', img: 'mode_duo' },
  { id: 'war', name: 'Үйірмен шайқас', sub: 'Серіктеріңмен бес толқынға төтеп бер', img: 'mode_war', arena: 1 },
  { id: 'guard', name: 'Снайпер күзеті', sub: 'Биікте отырып, ұйықтаған отарды алыстан қорға', img: 'mode_guard', arena: 1, gun: 'sniper' }
];
export const RULES = [
  { k: 'n', n: 'Қой саны', o: [[5, '5'], [10, '10'], [15, '15'], [20, '20']], md: ['road', 'duo', 'guard'] },
  { k: 'm', n: 'Жол жүру', o: [[1, 'Атпен'], [0, 'Жаяу']], md: ['road', 'duo'] },
  { k: 'foe', n: 'Жау', o: [[0, 'Қасқыр'], [1, 'Шақал'], [2, 'Аралас']], md: ['war', 'guard'] },
  { k: 'al', n: 'Серік саны', o: [[1, '1'], [2, '2'], [3, '3']], md: ['war'] },
  { k: 'ally', n: 'Серік', o: [['auto', 'Өзі'], ['aibek', 'Айбек'], ['aru', 'Ару'], ['ata', 'Сәкен ата'], ['mergen', 'Мерген'], ['dauren', 'Дәурен'], ['zere', 'Зере'], ['tolegen', 'Төлеген'], ['qairat', 'Қайрат']], md: ['duo', 'war'] },
  { k: 'storm', n: 'Боран', o: [[0, 'Жоқ'], [1, 'Сирек'], [2, 'Орташа'], [3, 'Жиі']], md: ['road', 'duo'] },
  { k: 'night', n: 'Түн', o: [[0, 'Айлы'], [1, 'Бұлтты'], [2, 'Тас қараңғы']] }
];
export const rulesOf = m => RULES.filter(r => !r.md || r.md.includes(m));
// қару: ойынға бір ғана мылтық не садақ алынады. inv: оқ түрі, n: қосалқы оқ, cap: шегі, box: табылған қорапта қанша
export const WPN = {
  bow: { name: 'Садақ', sub: 'Дыбыссыз. Жебені қайта жинап аласың', bow: 1, dmg: 62, range: 75, cd: .55, inv: 'arrow', n: 45, cap: 68, box: 11, mag: 0, rate: [3, 2, 5] },
  rifle: { name: 'Мылтық', sub: 'Бес оқты, жылдам, орта қашықтыққа', dmg: 52, mag: 5, re: 2.1, cd: .85, range: 130, inv: 'ammo', n: 40, cap: 70, box: 15, mz: .92, rate: [3, 4, 3] },
  sniper: { name: 'Снайпер', sub: 'Дүрбілі, алысқа дәл, бірақ баяу әрі оғы аз', dmg: 96, mag: 3, re: 2.9, cd: 1.5, range: 280, inv: 'snip', n: 24, cap: 42, box: 9, mz: 1.15, scope: 1, rate: [5, 1, 1], price: 30 }
};
// пышақ: қасында жау болса шабады, алыста болса сюрикендей лақтырылады; жерден қайта жинап алынады
export const KNIFE = { n: 4, cap: 6, dmg: 55, v: 30, range: 28 };
// стата: 0–10. Әр кейіпкердің бастапқы мәні мен өз шегі бар (models.js, HEROES)
export const STAT = [['hp', 'Қуат'], ['aim', 'Мергендік'], ['bow', 'Садақ'], ['ride', 'Шабандоздық'], ['herd', 'Қойшылық'], ['run', 'Төзім']];
export const xpNeed = l => 50 + l * 35;
export const heroXp = (store, id) => ({ xp: 0, l: 1, p: 0, a: [0, 0, 0, 0, 0, 0], ...(store.get('xp.' + id) || {}) });
export function heroStats(store, H) { const d = heroXp(store, H.id), v = H.st.map((s, i) => Math.min(H.mx[i], s + (d.a[i] || 0))), S = { ab: H.ab, v }; STAT.forEach(([k], i) => S[k] = v[i]); return S; }
export function addXp(store, id, n) { const d = heroXp(store, id); let up = 0; d.xp += n; while (d.xp >= xpNeed(d.l)) { d.xp -= xpNeed(d.l); d.l++; d.p++; up++; } store.set('xp.' + id, d); return up; }
export function addStat(store, H, i) { const d = heroXp(store, H.id); if (d.p < 1 || H.st[i] + (d.a[i] || 0) >= H.mx[i]) return false; d.p--; d.a[i] = (d.a[i] || 0) + 1; store.set('xp.' + H.id, d); return true; }
const DEF = { mode: 'road', gun: 'rifle', map: 0, n: 10, m: 1, foe: 0, al: 2, storm: 2, night: 1, diff: 1, hero: 'aibek', ally: 'auto' };
export function loadCfg(store) { const c = { ...DEF, ...(store.get('cfg') || {}) }; for (const r of RULES) if (!r.o.some(o => o[0] === c[r.k])) c[r.k] = DEF[r.k]; if (!DIFF[c.diff]) c.diff = DEF.diff; if (!WPN[c.gun]) c.gun = DEF.gun; if (!MODES.some(m => m.id === c.mode)) c.mode = DEF.mode; return c; }
export const modeOf = c => MODES.find(m => m.id === c.mode) || MODES[0];
export const owned = (store, key, price) => FREE || !price || !!store.get('open.' + key);
export const unlocked = (store, i) => owned(store, 'diff' + i, DIFF[i].price);
export const rnd = ([a, b]) => a + Math.floor(Math.random() * (b - a + 1));
