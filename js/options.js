// Баптаулар: тізімі, сақталуы, экраны. Әр жолы — TABS ішіндегі бір жазба
const seg = (k, n, o, x = {}) => ({ k, n, t: 'seg', o, ...x }), num = (k, n, a, b, s, u = '%') => ({ k, n, t: 'num', a, b, s, u }), yes = (k, n, x = {}) => ({ k, n, t: 'yes', ...x });
const TABS = [
  ['Ойын', [yes('aim', 'Нысанаға өзі бұрылсын'), yes('tips', 'Кеңестер'), yes('vib', 'Діріл', { vib: 1 })]],
  ['Камера', [num('sens', 'Сезімталдық', 40, 200, 10), yes('inv', 'Жоғары мен төменді ауыстыру'), yes('auto', 'Камера артыма өзі бұрылсын'), seg('dist', 'Қашықтығы', { near: 'Жақын', normal: 'Орташа', far: 'Алыс' }), num('fov', 'Көру бұрышы', -8, 12, 2, '°'), num('shake', 'Сілкініс', 0, 150, 10)]],
  ['Экран', [seg('q', 'Графика', { 0: 'Жеңіл', 1: 'Орташа', 2: 'Жоғары' }), seg('sh', 'Көлеңке', { low: 'Төмен', mid: 'Орташа', max: 'Жоғары' }), yes('ares', 'Анықтықты өзі реттесін'), num('bright', 'Жарықтық', 70, 150, 5), num('bloom', 'Шам жарқылы', 0, 160, 10), seg('fps', 'FPS көрсеткіші', { off: 'Жоқ', fps: 'FPS', full: 'Толық' }), num('btn', 'Батырма көлемі', 80, 120, 5), num('btnA', 'Батырма көрінуі', 30, 100, 10)]],
  ['Дыбыс', [yes('snd', 'Бүкіл дыбыс'), num('vMain', 'Жалпы деңгей', 0, 100, 5), num('vFx', 'Әсерлер', 0, 150, 10), num('vAmb', 'Табиғат', 0, 150, 10), num('vMus', 'Музыка', 0, 150, 10)]]
], ALL = TABS.flatMap(t => t[1]);
// ойын басталған соң графика өзгермейді
const LOCK = ['q', 'sh'];
export function makeOptions(store, mob, on, busy = () => false) {
  const DEF = { v: 4, aim: true, tips: true, vib: true, sens: 100, inv: false, auto: true, dist: 'normal', fov: 0, shake: 100, q: store.get('q') ?? (mob ? 1 : 2), sh: mob ? 'mid' : 'max', ares: true, bright: 100, bloom: 100, fps: 'off', btn: 100, btnA: 100, snd: true, vMain: 100, vFx: 100, vAmb: 100, vMus: 100 }, old = store.get('opt') || {}, opt = { ...DEF, ...old }; if (old.v !== 4) { opt.v = 4; opt.aim = true; } // 4: көздеу жеңілдеді, қиындық жаңа ойын терезесіне көшті
  for (const r of ALL) if (r.t === 'seg' && !(opt[r.k] in r.o) || r.t === 'num' && !(opt[r.k] >= r.a && opt[r.k] <= r.b)) opt[r.k] = DEF[r.k];
  let tab = 0, el, drag = null; const set = (k, v) => { if (opt[k] === v) return; opt[k] = v; store.set('opt', opt); on(k, v); }, vt = r => (r.u === '°' && opt[r.k] > 0 ? '+' : '') + opt[r.k] + r.u;
  const cell = r => { const v = opt[r.k], lk = LOCK.includes(r.k) && busy(); return `<div class="opt${lk ? ' lk' : ''}"><span>${r.n}${lk ? '<small>ойын кезінде өзгермейді</small>' : ''}</span>${r.t === 'seg' ? `<div class="seg" data-k="${r.k}">${Object.entries(r.o).map(([k, n]) => `<button data-v="${k}" class="${String(v) === k ? 'on' : ''}"${lk ? ' disabled' : ''}>${n}</button>`).join('')}</div>` : r.t === 'yes' ? `<button class="yes${v ? ' on' : ''}" role="switch" aria-checked="${!!v}" aria-label="${r.n}" data-y="${r.k}"><i></i></button>` : `<div class="num"><div class="rng" data-r="${r.k}" role="slider" tabindex="0" aria-label="${r.n}" aria-valuemin="${r.a}" aria-valuemax="${r.b}" aria-valuenow="${v}" style="--f:${(v - r.a) / (r.b - r.a)}"><u></u><s></s></div><em>${vt(r)}</em></div>`}</div>`; };
  const draw = () => { el.querySelector('.tabs').innerHTML = TABS.map((t, i) => `<button data-t="${i}" class="${i === tab ? 'on' : ''}">${t[0]}</button>`).join(''); el.querySelector('.opts').innerHTML = TABS[tab][1].filter(r => !r.vib || navigator.vibrate).map(cell).join(''); };
  const put = (e, r, v) => { v = Math.round(Math.max(r.a, Math.min(r.b, v)) / r.s) * r.s; set(r.k, v); e.style.setProperty('--f', (v - r.a) / (r.b - r.a)); e.setAttribute('aria-valuenow', v); e.parentNode.querySelector('em').textContent = vt(r); }, row = e => ALL.find(r => r.k === e.dataset.r);
  return {
    opt, set, open: () => draw(),
    bind(root, rot, click) {
      el = root; const at = e => { const b = drag.e.getBoundingClientRect(), r = row(drag.e), f = rot() ? (e.clientY - b.top) / b.height : (e.clientX - b.left) / b.width; put(drag.e, r, r.a + f * (r.b - r.a)); };
      el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.t) tab = +d.t; else if (d.v !== undefined) { const k = b.parentNode.dataset.k; set(k, k === 'q' ? +d.v : d.v); } else if (d.y) set(d.y, !opt[d.y]); else if (b.id === 'odef') { for (const k in DEF) if (!LOCK.includes(k)) set(k, DEF[k]); if (!busy()) { set('q', mob ? 1 : 2); set('sh', DEF.sh); } } else return; click(); draw(); });
      el.addEventListener('pointerdown', e => { const s = e.target.closest('.rng'); if (!s) return; e.preventDefault(); drag = { id: e.pointerId, e: s }; try { s.setPointerCapture(e.pointerId); } catch (x) { } at(e); }); el.addEventListener('pointermove', e => { if (drag?.id === e.pointerId) at(e); }); const up = e => { if (drag?.id === e.pointerId) { drag = null; click(); } }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
      el.addEventListener('keydown', e => { const s = e.target.closest('.rng'), k = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.code]; if (s && k) { e.preventDefault(); const r = row(s); put(s, r, opt[r.k] + k * r.s); } });
    }
  };
}
