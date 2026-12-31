// Бірге ойнау. Бөлме иесінің телефоны бүкіл әлемді есептеп, суретін секундына 15 рет таратады;
// қонақ өз қаһарманын (атқа мінсе, атты да) өзі жүргізеді де, істеген ісін иесіне хабарлайды
import { THREE, clamp, smooth, damp, dampA, TAU } from './core.js';
import { Hero, HEROES } from './models.js';
import { Room } from './net.js';
import { Wolf } from './ai.js';
import { loadCfg } from './rules.js';
const V3 = THREE.Vector3, r2 = v => Math.round(v * 100) / 100, RATE = 1 / 15;
const MK = ['hop', 'rest', 'headP', 'headY', 'jaw', 'crouch', 'dead', 'rear', 'roll', 'air'];
const pose = o => [r2(o.pos.x), r2(o.pos.z), r2(o.yaw), r2(o.sp || 0), MK.map(k => r2(o.m[k] || 0))];
const aim = (o, a) => { const first = !o.T; o.T = { x: a[0], z: a[1], yaw: a[2], sp: a[3], m: a[4] }; if (first) { o.pos.x = a[0]; o.pos.z = a[1]; o.yaw = a[2]; o.pos.y = o.G.world.ground(a[0], a[1]); } };
// қуыршақ мал: соңғы белгілі орнына жұмсақ жылжиды
function glide(o, dt) {
  const T = o.T, P = o.pos, W = o.G.world; if (!T) return; const dx = T.x - P.x, dz = T.z - P.z, far = Math.hypot(dx, dz) > 6, k = far ? 1 : 1 - Math.exp(-12 * dt); P.x += dx * k; P.z += dz * k; o.yaw = far ? T.yaw : dampA(o.yaw, T.yaw, 12, dt); o.sp = o.rv = damp(o.sp || 0, T.sp, 10, dt); const y = W.ground(P.x, P.z); P.y = far ? y : damp(P.y, y, 22, dt); const g = W.grad(P.x, P.z); o.gr = [g.x, g.z]; MK.forEach((n, i) => o.m[n] = damp(o.m[n] || 0, T.m[i], 14, dt));
}

/* ===== БАСҚА ОЙЫНШЫ ===== */
export class Mate {
  constructor(G, pid, info) {
    this.G = G; this.ally = 1; this.net = 1; this.pid = this.k = pid; this.id = info.hero; this.name = info.name; this.pos = new V3().copy(G.player.pos); this.yaw = G.player.yaw; this.speed = this.sp = 0; this.hp = this.hp0 = 100; this.down = 0; this.mounted = 0; this.seated = 0; this.T = null; this.w = null;
    const h = this.h = new Hero(info.hero); h.kind = 'none'; h.group.scale.multiplyScalar(info.hero === 'aibek' ? .95 : 1); this.its = {}; for (const k of ['rifle', 'sniper', 'bow', 'torch', 'knife', 'whip']) { const m = this.its[k] = G.items[k].clone(); m.visible = false; (k === 'rifle' || k === 'sniper' || k === 'bow' ? h.item : h.right).add(m); } G.scene.add(h.root);
  }
  gone() { this.h.root.removeFromParent(); this.h.rig.mesh.skeleton.dispose(); }
  reid() { }
  // жыртқыш бөлме иесінде есептеледі, ал жара сол ойыншының телефонына жетеді
  hurt(d) { if (!this.down) this.G.net?.to(this.pid, { t: 'hurt', d: r2(d / this.G.dif.hurt) }); }
  rise(k) { const N = this.G.net; if (!N) return; this.down = 0; if (N.guest) N.act('help', { pid: this.pid, k }); else N.to(this.pid, { t: 'rise', k }); }
  set(s) {
    const [x, y, z, yaw, speed, hp, down, mounted, weapon, aimk, pitch, lamp, whip, nap, draw] = s; this.raw = s; if (!this.T) { this.pos.set(x, y, z); this.yaw = yaw; } this.T = { x, y, z, yaw, speed, aimk, pitch, whip, nap, draw }; this.hp = hp; this.down = down; this.mounted = mounted; this.weapon = weapon; this.lamp = !!lamp; this.speed = speed;
  }
  hold(w) { if (w === this.w) return; this.w = w; for (const k in this.its) this.its[k].visible = k === w; const gun = w === 'rifle' || w === 'sniper' || w === 'bow'; this.h.kind = gun ? 'gun' : w; this.h.gun = gun ? w : 'rifle'; }
  seat(on) {
    const G = this.G, R = this.h.root, hs = G.horse; if (on === this.seated) return; if (on && hs) { const b = hs.m.rig.bones[0]; hs.m.root.updateMatrixWorld(true); const l = b.worldToLocal(new V3().copy(this.pos)); this.bf = [clamp(l.x, -2, 2), clamp(l.y, -2, .5), clamp(l.z, -2, 2)]; b.add(R); this.bt = 0; this.seated = on; } else { this.seated = 0; const h = this.h; h.ride = h.hug = h.gal = h.hp = h.lean = 0; G.scene.add(R); }
  }
  update(dt, G) {
    const h = this.h, T = this.T, P = this.pos; h.hurt = Math.max(0, (h.hurt || 0) - dt * 1.4); h.recoil = Math.max(0, (h.recoil || 0) - dt * 5); if (!T) { h.root.visible = false; return; }
    const hs = G.horse, sit = hs && this.mounted ? this.mounted : 0; if (this.seated && sit !== this.seated) this.seat(0); if (sit) this.seat(sit);
    const far = Math.hypot(T.x - P.x, T.z - P.z) > 6, k = far ? 1 : 1 - Math.exp(-13 * dt); if (sit) { P.copy(hs.pos); this.yaw = hs.yaw; } else { P.x += (T.x - P.x) * k; P.y += (T.y - P.y) * k; P.z += (T.z - P.z) * k; this.yaw = dampA(this.yaw, T.yaw, 14, dt); }
    this.hold(T.whip > 0 ? 'whip' : this.weapon); h.whip = T.whip; h.aim = damp(h.aim || 0, T.aimk, 12, dt); h.pitch = damp(h.pitch || 0, T.pitch, 12, dt); h.draw = T.draw; h.nock = 0; h.swE = -1; h.rl = 0; h.sw = 0; h.nap = T.nap; h.dead = damp(h.dead || 0, this.down || T.nap ? 1 : 0, 3, dt); if (h.dead < .01) h.dead = 0; h.hold = G.sheep.some(s => s.sh === this.pid + 1); h.lens.material.color.setScalar(this.lamp ? 9 : .1);
    h.root.visible = sit ? hs.m.root.visible : G.cam.position.distanceTo(P) < 170;
    if (sit) { this.bt += dt; const u = smooth(0, .6, this.bt), f = this.bf, g = smooth(8.5, 13, hs.sp), back = sit === 2, y = -.6 + g * .1 + (back ? .04 : 0), z = back ? -.2 : .3 + g * .05; h.root.position.set(f[0] * (1 - u), f[1] + (y - f[1]) * u + Math.sin(Math.PI * u) * .3, f[2] + (z - f[2]) * u); h.root.rotation.set(0, 0, 0); const q = hs.m; h.ride = this.bt > .25 ? 1 : 0; h.hug = back && u > .6 ? 1 : 0; h.gal = g; h.hp = -q.rig.bones[0].rotation.x * .75; h.hph = (q.ph || 0) * TAU; h.update(dt, 0); return; }
    h.root.position.copy(P); h.root.rotation.set(0, this.yaw, 0); h.update(dt, this.speed);
    if (h.steps && this.speed > .5) { this.sf = !this.sf; const s = this.sf ? .11 : -.11; G.print(P.x + Math.cos(this.yaw) * s, P.z - Math.sin(this.yaw) * s, this.yaw, .13, .31); G.audio.play('step', P, .8); }
  }
  // отты таяғы мен фонарик жарығы (басқа ойыншыға да көрінеді)
  lights(o, f) {
    const P = this.pos; if (this.lamp && !this.down) o.push({ x: P.x + Math.sin(this.yaw) * 5, y: P.y + 1.6, z: P.z + Math.cos(this.yaw) * 5, i: 30, r: 15, d: Math.hypot(P.x - f.x, P.z - f.z) - 3, c: [1, .9, .66] }); if (this.weapon === 'torch') o.push({ x: P.x, y: P.y + 2.1, z: P.z, i: 22, r: 17, d: Math.hypot(P.x - f.x, P.z - f.z) - 3, fl: 1, c: [1, .45, .13] });
  }
}

/* ===== БӨЛМЕ ===== */
export class Online {
  constructor(G, on) { this.G = G; this.ui = on; this.players = new Map(); this.mates = new Map(); this.pid = 0; this.guest = false; this.on = false; this.zz = false; this.rider = null; this.pas = null; this.owner = 0; this.acc = 0; this.ev = []; this.excl = null; this.recN = 0; this.hold = new Map(); this.nid = 0; this.wolves = new Map(); this.last = 0; this.downT = 0; this.was = JSON.stringify(G.cfg); this.patch(); }
  get host() { return !this.guest; }
  get code() { return this.room?.code || this.joined; }
  me() { const C = this.G.cfg; return { hero: C.hero, gun: C.gun }; }
  list() { return [...this.players.values()]; }
  // бөлме ашу
  async open() { this.players.set(0, this.entry(0, this.me())); this.room = new Room({ msg: (p, m) => this.hostMsg(p, m), leave: p => this.left(p) }); await this.room.host(); }
  // интернетсіз: QR арқылы шақыру (бөлме ашылып тұрса да, интернет жоқ болса да жүреді)
  invite() { return this.room.invite(); }
  async joinOffline(text) { this.guest = true; this.room = new Room({ msg: (p, m) => this.guestMsg(m), leave: () => this.lost('Байланыс үзілді') }); const a = await this.room.answer(text); a.ready.then(() => this.room.send(0, { t: 'hello', v: 1, ...this.me() })).catch(() => { }); return a; }
  // қосылу
  async join(code) { this.guest = true; this.joined = code; this.room = new Room({ msg: (p, m) => this.guestMsg(m), leave: () => this.lost('Байланыс үзілді') }); await this.room.join(code); this.room.send(0, { t: 'hello', v: 1, ...this.me() }); }
  entry(pid, m) { const used = [...this.players.values()].filter(q => q.pid !== pid).map(q => q.hero); let hero = HEROES.some(h => h.id === m.hero) ? m.hero : 'aibek'; if (used.includes(hero)) hero = ['aru', 'ata', 'zere', 'tolegen', 'dauren', 'aibek', 'qairat', 'mergen'].find(h => !used.includes(h)); return { pid, hero, name: HEROES.find(h => h.id === hero).name, gun: ['bow', 'rifle', 'sniper'].includes(m.gun) ? m.gun : 'rifle' }; }
  // дыбыс, хабар мен тәжірибе: бөлме иесінде есептелгенін қонақтар да естиді
  patch() {
    const G = this.G, A = G.audio, U = G.ui, play = A.play, toast = G.toast, xp = G.xp, end = U.end; const out = e => { if (this.recN > 0 && !this.guest) this.ev.push([this.excl, ...e]); };
    A.play = (n, P, k, r) => { out(['a', n, P ? [r2(P.x), r2(P.y || 0), r2(P.z)] : 0, k, r]); return play.call(A, n, P, k, r); };
    G.toast = (t, c) => { out(['t', t, c]); return toast.call(G, t, c); };
    G.xp = n => { out(['x', n]); return xp.call(G, n); };
    U.end = o => { if (this.on && this.host) this.room.all({ t: 'end', o: { ...o, rev: false } }); end.call(U, { ...o, rev: false }); if (this.guest) document.getElementById('again').hidden = true; };
    this.unpatch = () => { delete A.play; delete G.toast; delete G.xp; delete U.end; };
  }
  rec(v, excl = null) { this.recN += v ? 1 : -1; if (v) this.excl = excl; }
  to(pid, m) { this.room.send(pid, m); }
  act(t, d) { this.room.send(0, { t, ...d }); }
  close() { this.on = false; this.unpatch?.(); this.room?.close(); for (const m of this.mates.values()) m.gone(); const G = this.G; G.allies = G.allies.filter(a => !a.net); this.mates.clear(); if (this.guest) { try { const c = JSON.parse(this.was); G.store.set('cfg', c); G.cfg = loadCfg(G.store); G.setHero(G.cfg.hero); } catch (e) { } } if (G.net === this) G.net = null; if (G.lobby === this) G.lobby = null; G.player.back = false; }
  lost(why) { const G = this.G; if (this.dead) return; this.dead = 1; const playing = G.net === this; this.close(); if (playing) G.toMenu().then(() => this.ui?.gone(why)); else this.ui?.gone(why); }

  /* --- ойынды бастау --- */
  async start() { const G = this.G, C = { ...G.cfg }; G.net = this; G.lobby = null; this.busy = 1; await G.begin(C.map, C.m, C, -1); }
  // G.reset соңында: ойын әлемі дайын, басқа ойыншылар қойылады
  populate() {
    const G = this.G, p = G.player, w = G.world; this.mates.clear(); this.wolves.clear(); this.hold.clear(); this.rider = this.pas = null; this.owner = 0; this.downT = 0; this.ev = []; this.zz = false; if (this.pid) { const a = p.yaw + Math.PI / 2, s = (this.pid % 2 ? 1 : -1) * (1.3 + (this.pid > 2 ? 1.3 : 0)); p.pos.x += Math.sin(a) * s; p.pos.z += Math.cos(a) * s; p.pos.y = w.ground(p.pos.x, p.pos.z); G.hero.root.position.copy(p.pos); G.focus.copy(p.pos); }
    this.sync(); if (this.guest) G.bears.forEach((b, i) => { b.hit = (d, s) => { this.act('hit', { b: i, d, s }); b.hurtT = G.t; return false; }; });
  }
  sync() {
    const G = this.G; for (const [pid, m] of this.mates) if (!this.players.has(pid)) { m.seat(0); m.gone(); this.mates.delete(pid); G.allies.splice(G.allies.indexOf(m), 1); }
    for (const q of this.players.values()) if (q.pid !== this.pid && !this.mates.has(q.pid)) { const m = new Mate(G, q.pid, q); this.mates.set(q.pid, m); G.allies.push(m); }
  }
  // start(): жүктеу бітті
  started() { this.on = true; this.busy = 0; this.last = performance.now(); if (this.host) { this.room.all({ t: 'start', ...this.setup() }); } }
  setup() { const G = this.G; return { cfg: G.cfg, li: G.li, m: G.mountSel, players: this.list() }; }
  async onStart(m) {
    const G = this.G; this.players = new Map(m.players.map(q => [q.pid, q])); const me = this.players.get(this.pid); G.net = this; G.lobby = null; this.on = false; this.queue = []; G.cfg = { ...G.cfg, ...m.cfg, hero: me.hero, gun: me.gun }; G.audio.init(); this.busy = 1; await G.begin(m.li, m.m, null, -1);
  }

  /* --- хабарлар: бөлме иесінде --- */
  hostMsg(pid, m) {
    const G = this.G;
    if (m.t === 'hello') { this.players.set(pid, this.entry(pid, m)); this.to(pid, { t: 'welcome', pid }); this.roster(); if (this.on) { this.sync(); this.to(pid, { t: 'start', ...this.setup() }); G.toast(`${this.players.get(pid).name} ойынға қосылды`, 'good'); } this.ui?.draw(); return; }
    if (!this.on || G.mode === 'load') return; const M = this.mates.get(pid); if (!M) return;
    if (m.t === 'p') { M.set(m.s); if (m.s[7] === 1) { if (this.rider == null || this.rider === pid) { this.rider = this.owner = pid; if (m.h && G.horse) { const h = G.horse, [x, z, yaw, sp, st, hp, tg] = m.h; h.T = { x, z, yaw, sp }; h.st = st; h.hp = hp; h.tg = tg; } } else this.to(pid, { t: 'unsit' }); } else if (this.rider === pid) this.rider = null; if (m.s[7] === 2) this.pas = pid; else if (this.pas === pid) this.pas = null; return; }
    if (m.t === 'shot') { this.room.all({ ...m, pid }, pid); this.shotFx(M, m.k); this.rec(1); G.scare(M.pos); this.rec(0); return; }
    this.rec(1, pid);
    const s = G.sheep[m.i], near = (o, r = 6) => o && Math.hypot(o.pos.x - M.pos.x, o.pos.z - M.pos.z) < r;
    switch (m.t) {
      case 'hit': { const w = m.b != null ? G.bears[m.b] : G.wolves.find(w => w.nid === m.id); if (w?.alive) { this.rec(0); this.rec(1); w.hit(m.d, m.s); if (m.s === .75) w.burn = 1.6; } break; }
      case 'lift': if (near(s) && s.free) { s.carried = true; s.sh = pid + 1; s.fl = null; s.m.fl = s.m.tum = 0; G.audio.play('bump', s.pos, .6); } break;
      case 'drop': if (s && s.sh === pid + 1) { s.carried = false; s.sh = 0; s.m.root.scale.setScalar(1); s.pos.set(m.x, G.world.ground(m.x, m.z), m.z); s.yaw = m.yaw; G.audio.play('meh', s.pos); } break;
      case 'load': if (s && s.alive && !s.penned && G.horse && !G.horse.load && near(G.horse, 9)) { if (s.sh) { s.sh = 0; s.m.root.scale.setScalar(1); } s.carried = true; G.horse.load = s; G.audio.play('bump', s.pos, .6); } break;
      case 'med': if (s?.alive) { s.wound = false; s.hp = 85; s.jb = 0; G.audio.play('pick', s.pos); } break;
      case 'whip': G.crack({ pos: new V3(m.x, G.world.ground(m.x, m.z), m.z), yaw: m.yaw }); break;
      case 'whistle': G.audio.play('whistle', M.pos); if (G.dog) { G.dog.drift = 0; if (!G.dog.down && G.dog.hp >= 28) { G.dog.cmd = 28; G.dog.jt = 0; } } break;
      case 'fire': for (const f of m.list) this.setFire(f); break;
      case 'meat': if (G.dog && !(G.dog.food > 0)) G.dog.feed(); break;
      case 'hheal': if (G.horse) { G.horse.down = 0; G.horse.hp = Math.max(60, G.horse.hp); } break;
      case 'gate': this.rec(0); this.rec(1); G.finish(); break;
      case 'give': this.rec(0); if (m.to === 0) G.receive(m.k, m.n, M.name); else if (this.mates.has(m.to)) this.to(m.to, { t: 'gift', k: m.k, n: m.n, from: M.name }); break;
      case 'flare': G.flare = { x: m.x, y: m.y, z: m.z, t: 10.4, vy: 17 }; G.audio.play('flare', M.pos); G.map.reveal(m.x, m.z, 95); break;
      case 'loot': { const l = G.lootM[m.i]; if (l && !l.it.got) { l.it.got = true; l.m.visible = false; } break; }
      case 'help': if (m.pid === 0) { if (G.player.dead) this.up(m.k); } else this.mates.get(m.pid)?.rise(m.k); break;
      case 'sit': if (this.rider === pid) this.seatAsk(m.to); break;
      case 'unsit': if (this.rider === pid) { if (m.to === 0) G.mount(false); else this.to(m.to, { t: 'unsit' }); } break;
    }
    this.rec(0);
  }
  roster() { this.room.all({ t: 'lobby', players: this.list(), cfg: this.G.cfg }); }
  left(pid) {
    const G = this.G, q = this.players.get(pid); if (!q) return; this.players.delete(pid); if (this.rider === pid) this.rider = null; if (this.pas === pid) this.pas = null; if (this.owner === pid) this.owner = 0;
    if (this.on) { for (const s of G.sheep) if (s.sh === pid + 1) { s.sh = 0; s.carried = false; s.m.root.scale.setScalar(1); } this.sync(); G.toast(`${q.name} ойыннан шықты`, 'bad'); } this.roster(); this.ui?.draw();
  }
  // зат беру: қонақ иесі арқылы жібереді
  give(to, k, n) { if (this.guest) this.act('give', { to, k, n }); else this.to(to, { t: 'gift', k, n, from: this.G.hro.name }); }
  seatAsk(to) { if (this.pas != null) return; if (to === 0) this.G.sitBack(); else this.to(to, { t: 'sit' }); }
  // тізгіндегі ойыншыға: қасындағыны артына мінгізу не түсіру
  seatActions(A) {
    const G = this.G, p = G.player; if (this.pas != null) { const M = this.mates.get(this.pas); if (M) A.push({ t: `${M.name}: аттан түсіру`, f: () => { if (this.guest) this.act('unsit', { to: M.pid }); else this.to(M.pid, { t: 'unsit' }); } }); return; }
    const M = [...this.mates.values()].find(m => !m.down && !m.mounted && m.T && Math.hypot(m.pos.x - p.pos.x, m.pos.z - p.pos.z) < 5.5); if (M) A.push({ t: `${M.name}: артыңа мінгіз`, f: () => { if (this.guest) this.act('sit', { to: M.pid }); else this.seatAsk(M.pid); } });
  }

  /* --- хабарлар: қонақта --- */
  guestMsg(m) {
    const G = this.G;
    if (m.t === 'welcome') { this.pid = m.pid; return; }
    if (m.t === 'full') return this.lost('Бөлме толы (ең көбі 4 ойыншы)');
    if (m.t === 'lobby') { this.players = new Map(m.players.map(q => [q.pid, q])); this.hcfg = m.cfg; if (this.on) this.sync(); else this.ui?.draw(); return; }
    if (m.t === 'start') return void this.onStart(m);
    if (!this.on || G.mode === 'load') return;
    if (m.t === 's') return this.apply(m);
    if (m.t === 'hurt') { G.hurt(m.d); G.audio.play('bump', G.player.pos, .8); return; }
    if (m.t === 'rise') { if (G.player.dead) this.up(m.k); return; }
    if (m.t === 'gift') return G.receive(m.k, m.n, m.from);
    if (m.t === 'sit') return G.sitBack();
    if (m.t === 'unsit') { if (G.player.mounted) G.mount(false); return; }
    if (m.t === 'shot') { const M = this.mates.get(m.pid); if (M) this.shotFx(M, m.k); return; }
    if (m.t === 'end') { if (G.mode === 'end') return; const o = m.o; if (o.bonus) { G.over = 1; G.xp(o.bonus); } G.mode = 'end'; if (o.gem) G.gems(o.gem); G.ui.end({ ...o, total: G.gems(), xp: G.xpG }); }
  }
  shot(k) { if (!this.on) return; const m = { t: 'shot', k }; if (this.guest) this.room.send(0, m); else this.room.all({ ...m, pid: 0 }); }
  shotFx(M, k) {
    const G = this.G, P = M.pos, f = [Math.sin(M.yaw), Math.cos(M.yaw)], y = P.y + (M.mounted ? 2.2 : 1.45); G.audio.play(k === 'bow' ? 'bow' : k === 'knife' ? 'bag' : k, P, 1); M.h.recoil = 1; if (k === 'bow' || k === 'knife') return; G.fx.add(P.x + f[0], y, P.z + f[1], { t: .07, s: .35, s2: .1, c: [9, 5, 1.6], ad: 0 }); for (let i = 0; i < 6; i++) G.fx.add(P.x + f[0] * (1 + i * 2), y, P.z + f[1] * (1 + i * 2), { vx: f[0] * 45, vy: 0, vz: f[1] * 45, t: .05 + i * .008, s: .06, s2: .03, c: [5, 3.4, 1.5], a: .7, ad: 0 });
  }

  /* --- әр кадр --- */
  // бөлме иесінің өзі не қонақтың күйі
  self() {
    const G = this.G, p = G.player, H = G.hero; return [r2(p.pos.x), r2(p.pos.y), r2(p.pos.z), r2(p.yaw), r2(p.speed), Math.round(clamp(p.hp / G.hpM) * 100), p.dead ? 1 : 0, p.mounted ? p.back ? 2 : 1 : 0, p.weapon, r2(H.aim || 0), r2(H.pitch || 0), p.lamp ? 1 : 0, r2(p.whipT > 0 ? H.whip || 0 : 0), G.slp ? 1 : 0, r2(H.draw || 0)];
  }
  // ат: кім тізгінде болса, соның телефоны есептейді
  horse(dt) {
    const G = this.G, h = G.horse, p = G.player; if (!h) return; const mine = p.mounted && !p.back; if (mine) h.T = null; if (this.host) { if (mine) this.rider = this.owner = 0; else if (this.rider === 0) this.rider = null; if (p.mounted && p.back) this.pas = 0; else if (this.pas === 0) this.pas = null; }
    if (mine || this.host && this.rider == null) h.update(dt, G); else { if (h.T) { if (!h.T.m) h.T.m = MK.map(k => h.m[k] || 0); glide(h, dt); } h.place(dt, { ears: 0 }); }
    if (p.mounted && p.back && this.rider == null && (this.noR = (this.noR || 0) + dt) > .6) { this.noR = 0; G.mount(false); } else if (this.rider != null) this.noR = 0;
  }
  // кім тұрғанын, кімге еретінін білу
  follow() { const M = this.owner ? this.mates.get(this.owner) : null; if (!M) return this.G.player; M.dead = M.down; return M; }
  // қой мен аюға ең жақын тірі ойыншы
  nearest(P) { const G = this.G, p = G.player; let b = p, bl = p.dead ? 1e9 : (P.x - p.pos.x) ** 2 + (P.z - p.pos.z) ** 2; for (const m of this.mates.values()) if (!m.down && m.T) { const l = (P.x - m.pos.x) ** 2 + (P.z - m.pos.z) ** 2; if (l < bl) { bl = l; b = m; } } return b; }
  // құлау мен тұру: біреу тірі тұрса, ойын аяқталмайды
  fell() { this.downT = 30; this.G.ui.toast('Жығылдың. Серігің қасыңа келіп тұрғызады', 'bad'); }
  up(k) { const G = this.G, p = G.player; p.dead = false; p.hp = G.hpM * k; this.downT = 0; G.ui.toast('Қайта тұрдың', 'good'); }
  tip() {
    const G = this.G, p = G.player; if (this.guest && performance.now() - this.last > 3000) return 'Бөлме иесінің телефоны жауап бермей тұр'; if (p.dead) return `Серігің тұрғызады, не ${Math.ceil(this.downT)} секундтан соң өзің тұрасың`;
    const others = [...this.mates.values()]; if (G.slp) return this.zz ? '' : 'Басқалар да ұйықтағанша уақыт өтпей тұрады'; if (others.some(m => m.T?.nap)) return 'Серігің ұйқыға жатты. Уақыт өтуі үшін бәрің ұйықтауың керек'; return '';
  }
  tick(dt, rdt) {
    const G = this.G, p = G.player; if (!this.on) return; if (p.dead && !G.over) { this.downT -= rdt; if (this.downT <= 0) this.up(.4); }
    if (this.host) { this.zz = !!G.slp && [...this.mates.values()].every(m => m.T?.nap || m.down); if (p.dead && !G.over && this.mates.size && [...this.mates.values()].every(m => m.down)) { G.over = .01; G.res = 'dead'; } }
    this.acc += rdt; if (this.acc < RATE) return; this.acc %= RATE;
    if (this.guest) { const m = { t: 'p', s: this.self() }, h = G.horse; if (h && p.mounted && !p.back) m.h = [r2(h.pos.x), r2(h.pos.z), r2(h.yaw), r2(h.sp), Math.round(h.st), Math.round(h.hp), r2(h.tg || 0)]; this.room.send(0, m); return; }
    if (!this.room.conns.size) { this.ev.length = 0; return; }
    const snap = this.snap(); for (const pid of this.room.conns.keys()) this.room.send(pid, { ...snap, ev: this.ev.filter(e => e[0] !== pid) }); this.ev.length = 0;
  }
  snap() {
    const G = this.G, h = G.horse, D = G.dog, A = G.arn, a = G.atmos;
    return {
      t: 's', tm: r2(G.time), st: a.dumpStorm(), zz: this.zz, fl: G.flare ? [r2(G.flare.x), r2(G.flare.y), r2(G.flare.z), r2(G.flare.t), r2(G.flare.vy)] : 0, dg: G.danger || 0, bl: G.blind || 0, ov: G.over > 0 ? 1 : 0, res: G.res, gc: G.gateClosed ? 1 : 0, k: G.kills,
      A: A ? [A.wv, r2(A.rest), A.clr ? 1 : 0] : 0,
      s: G.sheep.map(s => [...pose(s), Math.round(s.hp), (s.alive ? 1 : 0) | (s.penned ? 2 : 0) | (s.wound ? 4 : 0) | (s.carried ? 8 : 0) | (s.out ? 32 : 0) | (s.sl ? 64 : 0) | (h?.load === s ? 128 : 0), s.sh || 0, r2(s.gz || 0), r2(s.mark || 0)]),
      w: G.wolves.map(w => [w.nid ??= ++this.nid, w.jk ? 1 : 0, w.alpha ? 1 : w.black ? 2 : 0, ...pose(w), Math.round(w.hp), w.st, w.alive ? 1 : 0]),
      b: G.bears.map(b => [...pose(b), Math.round(b.hp), b.alive ? 1 : 0, b.st]),
      d: D ? [...pose(D), Math.round(D.hp), D.down ? 1 : 0, D.sl ? 1 : 0, D.food > 0 ? 1 : 0, r2(D.gz || 0)] : 0,
      h: h ? [...pose(h), Math.round(h.st), Math.round(h.hp), r2(h.down || 0), h.tg || 0, this.rider, this.pas, this.owner] : 0,
      p: [[0, ...this.self()], ...[...this.mates.values()].filter(m => m.raw).map(m => [m.pid, ...m.raw])],
      f: G.world.fires.filter(f => f.lit > 0 || f.am || f.own).map(f => this.fire(f)),
      l: G.lootM.map(l => l.it.got ? 1 : 0).join('')
    };
  }
  fire(f) { return [r2(f.x), r2(f.z), f.lit > 1e8 ? -1 : Math.round(f.lit), f.own ? 1 : 0, f.am ? 1 : 0]; }
  setFire([x, z, lit, own, am]) { const G = this.G; let f = G.world.fires.find(f => Math.hypot(f.x - x, f.z - z) < .6); if (!f) { if (!own || !(lit > 0)) return null; f = G.campfire(x, z, lit); } if (lit >= 0) f.lit = lit; f.am = am; return f; }
  // қонақтың от жағуы, отын салуы, өшіруі иесіне жетеді
  watch(fn) { if (!this.guest) return fn(); const F = this.G.world.fires, was = new Map(F.map(f => [f, this.fire(f).join()])), r = fn(), list = this.G.world.fires.filter(f => was.get(f) !== this.fire(f).join()).map(f => this.fire(f)); if (list.length) { this.act('fire', { list }); this.fireHold = performance.now() + 700; } return r; }
  apply(m) {
    const G = this.G, p = G.player, W = G.world, now = performance.now(); this.last = now; this.zz = m.zz; G.time = m.tm; G.danger = m.dg; G.blind = m.bl; G.kills = m.k; { const a = G.atmos; a.on = m.st[0]; a.stT = 1e9; a.storm = m.st[2]; }
    if (m.fl && !G.flare) { const [x, y, z, t, vy] = m.fl; G.flare = { x, y, z, t, vy }; } if (m.gc && !G.gateClosed) { G.gateClosed = true; W.gateSeg.open = false; } if (G.arn && m.A) { G.arn.wv = m.A[0]; G.arn.rest = m.A[1]; G.arn.clr = m.A[2]; }
    for (const [ex, k, ...e] of m.ev) if (k === 'a') { const P = e[1]; G.audio.play(e[0], P ? { x: P[0], y: P[1], z: P[2] } : null, e[2] ?? undefined, e[3] ?? undefined); } else if (k === 't') G.toast(e[0], e[1]); else if (k === 'x') G.xp(e[0]);
    const me = this.pid + 1; let carry = null;
    m.s.forEach((q, i) => { const s = G.sheep[i]; if (!s) return; const [x, z, yaw, sp, mk, hp, f, sh, gz, mark] = q; const was = s.carried; if (hp < s.hp - 1) s.hurtT = G.t; s.hp = hp; s.alive = !!(f & 1); s.penned = !!(f & 2); s.wound = !!(f & 4); s.out = !!(f & 32); s.sl = f & 64 ? 1 : 0; s.gz = gz; s.mark = mark;
      if (!(this.hold.get(i) > now)) { s.carried = !!(f & 8); if (s.sh && !sh) s.m.root.scale.setScalar(1); s.sh = sh; if (G.horse) { if (f & 128) G.horse.load = s; else if (G.horse.load === s) G.horse.load = null; } } if (sh === me && s.carried) carry = s;
      if (s.carried) s.T = null; else { aim(s, [x, z, yaw, sp, mk]); if (was) { s.pos.set(x, W.ground(x, z), z); s.m.root.scale.setScalar(1); } } });
    if (!(this.carryHold > now)) p.sheep = carry;
    { const seen = new Set(); for (const [id, jk, kind, x, z, yaw, sp, mk, hp, st, alive] of m.w) { seen.add(id); let w = this.wolves.get(id); if (!w) { w = new Wolf(G, jk ? 'jackal' : 'wolf', x, z, kind === 1, kind === 2); w.nid = id; w.pack = { br: 0, token: [], alarm() { }, fell() { } }; w.flee = () => { }; w.hit = (d, s) => { this.act('hit', { id, d: Math.round(d), s }); w.hurtT = G.t; return false; }; this.wolves.set(id, w); G.wolves.push(w); } aim(w, [x, z, yaw, sp, mk]); if (hp < w.hp) w.hurtT = G.t; w.hp = hp; w.st = st; w.alive = !!alive; }
      for (const [id, w] of this.wolves) if (!seen.has(id)) { w.gone(); this.wolves.delete(id); G.wolves.splice(G.wolves.indexOf(w), 1); } }
    m.b.forEach((q, i) => { const b = G.bears[i]; if (!b) return; const [x, z, yaw, sp, mk, hp, alive, st] = q; aim(b, [x, z, yaw, sp, mk]); b.hp = hp; b.alive = !!alive; b.st = st; });
    if (m.d && G.dog) { const [x, z, yaw, sp, mk, hp, down, sl, food, gz] = m.d, D = G.dog; aim(D, [x, z, yaw, sp, mk]); D.hp = hp; D.down = !!down; D.sl = sl; D.food = food; D.gz = gz; }
    if (m.h && G.horse) { const [x, z, yaw, sp, mk, st, hp, down, tg, rider, pas, owner] = m.h, h = G.horse; this.rider = rider; this.pas = pas; this.owner = owner; if (!(p.mounted && !p.back)) { aim(h, [x, z, yaw, sp, mk]); h.st = st; h.hp = hp; h.down = down; h.tg = tg; } }
    { let change = 0; for (const [pid, ...s] of m.p) { if (pid === this.pid) continue; const M = this.mates.get(pid); if (M) M.set(s); else change = 1; } }
    if (!(this.fireHold > now)) { const on = new Set(m.f.map(f => this.setFire(f))); for (const f of W.fires) if (f.lit > 0 && f.lit < 1e8 && !on.has(f)) f.lit = 0; }
    [...m.l].forEach((v, i) => { const l = G.lootM[i]; if (l && v === '1' && !l.it.got) { l.it.got = true; l.m.visible = false; } });
  }
  // қонақта мал есептелмейді, тек көрсетіледі
  puppets(dt) {
    const G = this.G;
    for (const s of G.sheep) { if (s.carried) { s.ride(dt, G); continue; } if (!s.T) continue; glide(s, dt); s.place(dt, { graze: s.gz }); }
    for (const w of G.wolves) { glide(w, dt); w.place(dt, { ears: w.st === 'flee' ? 1 : .2, tail: w.st === 'flee' ? -.4 : .15 }); if (w.m.eyes) { const d = Math.hypot(w.pos.x - G.player.pos.x, w.pos.z - G.player.pos.z), k = clamp(d / (w.st === 'watch' ? 7.5 : 11), 1, w.st === 'watch' ? 4.6 : 2.4); for (const e of w.m.eyes) { e.visible = w.alive; e.scale.set(k, k * .8, k * .7); } } }
    if (G.gateClosed) { G.gateA = Math.min(1, (G.gateA || 0) + dt * .8); G.world.gateM.rotation.y = G.world.homeF.rot - 1.9 * (1 - smooth(0, 1, G.gateA)); }
    for (const b of G.bears) if (b.T) { glide(b, dt); b.place(dt); }
    if (G.dog?.T) { glide(G.dog, dt); G.dog.place(dt, { graze: G.dog.gz }); }
  }
}
