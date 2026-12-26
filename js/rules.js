// Қиындық деңгейлері мен жаңа ойынның ережелері
// stray: қойдың бөліну жиілігі, cling: қойшыға еруі, hurt/bite: тістеу күші, n/gap: үйір саны мен аралығы,
// fall: құлаудан кететін жан, cold: боранда тоңу, burn: оттың таусылуы, ammo: бастапқы оқ, gem: алмас көбейткіші, price: ашу бағасы
export const DIFF = [
  { name: 'Жас қойшы', sub: 'Қасқыр аз, қой сирек бөлінеді, от ұзақ жанады', stray: .1, cling: 9, hurt: .45, bite: .5, n: -1, gap: 1.7, fall: .5, cold: 0, burn: .7, ammo: 1.3, gem: 1 },
  { name: 'Қойшы', sub: 'Жайлы қарқын, боранда аздап тоңасың', stray: .18, cling: 1.6, hurt: .6, bite: .62, n: 0, gap: 1.35, fall: .75, cold: .6, burn: .85, ammo: 1.1, gem: 1.5 },
  { name: 'Тәжірибелі', sub: 'Қасқыр жиі келеді, суық пен құлау қатты тиеді', stray: .28, cling: 1.42, hurt: .72, bite: .75, n: 0, gap: 1.12, fall: 1, cold: 1, burn: 1, ammo: 1, gem: 2 },
  { name: 'Атақты қойшы', sub: 'Үйір көп, оқ аз, адасқан қой радарда көрінбейді', stray: 1, cling: 1.22, hurt: 1, bite: 1, n: 0, gap: 1, fall: 1.25, cold: 1.4, burn: 1.25, ammo: .8, gem: 3, price: 40 }
];
export const RULES = [
  { k: 'n', n: 'Қой саны', o: [[5, '5'], [10, '10'], [15, '15'], [20, '20']] },
  { k: 'm', n: 'Жол жүру', o: [[1, 'Атпен'], [0, 'Жаяу']] },
  { k: 'storm', n: 'Боран', o: [[0, 'Жоқ'], [1, 'Сирек'], [2, 'Орташа'], [3, 'Жиі']] },
  { k: 'night', n: 'Түн', o: [[0, 'Айлы'], [1, 'Бұлтты'], [2, 'Тас қараңғы']] }
];
const DEF = { map: 0, n: 10, m: 1, storm: 2, night: 1, diff: 1, hero: 'aibek' };
export function loadCfg(store) { const c = { ...DEF, ...(store.get('cfg') || {}) }; for (const r of RULES) if (!r.o.some(o => o[0] === c[r.k])) c[r.k] = DEF[r.k]; if (!DIFF[c.diff]) c.diff = DEF.diff; return c; }
export const unlocked = (store, i) => !DIFF[i].price || !!store.get('open.diff' + i);
