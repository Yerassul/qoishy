// Серіктер, жебе және шайқас алаңы. Кейін онлайн қосылғанда Ally орнына басқа ойыншы келеді: күйі { pos, yaw, hp, gun, down } ғана
import { THREE, clamp, lerp, smooth, damp, dampA, wrapA, TAU } from './core.js';
import { Hero, HEROES } from './models.js';
import { WPN, KNIFE, rnd } from './rules.js';
import { Pack } from './ai.js';
const V3 = THREE.Vector3, _q = new THREE.Quaternion(), _z = new V3(0, 0, 1), _v = new V3();

/* ===== ЖЕБЕ: ауырлықпен иіліп ұшады, жерге қадалады, қайта жинап алуға болады ===== */
export class Arrows {
  constructor(G) { this.G = G; this.a = []; }
  clear() { for (const a of this.a) this.G.scene.remove(a.m); this.a = []; }
  // q: тиетін нүкте. Бастапқы бағыт ауырлық пен ұшу уақытына түзетіледі
  shoot(o, q, v, sp, dmg, own, kn) { const d = q.clone().sub(o), l = d.length(), t = l / v; d.y += 4.9 * t * t; d.normalize(); d.x += (Math.random() - .5) * sp * 2; d.y += (Math.random() - .5) * sp * 1.4; d.z += (Math.random() - .5) * sp * 2; const m = this.G.items[kn ? 'knife' : 'arrow'].clone(); m.visible = true; m.position.copy(o); this.G.scene.add(m); this.a.push({ m, v: d.normalize().multiplyScalar(v), t: 0, dmg, own, on: 1, kn }); if (this.a.length > 40) { const i = this.a.findIndex(a => !a.on); if (i >= 0) { this.G.scene.remove(this.a[i].m); this.a.splice(i, 1); } } }
  update(dt) {
    const G = this.G, W = G.world, p = G.player; for (const a of this.a) { const P = a.m.position; a.t += dt;
      if (!a.on) { if (a.own && (a.kn || p.gun === 'bow') && !p.dead && Math.hypot(P.x - p.pos.x, P.z - p.pos.z) < (p.mounted ? 2.4 : 1.6)) { a.x = 1; if (a.kn) p.inv.knife = Math.min(KNIFE.cap, p.inv.knife + 1); else p.inv.arrow = Math.min(WPN.bow.cap, p.inv.arrow + 1); G.audio.play('pick', null, .6); G.toast(a.kn ? '+1 пышақ' : '+1 жебе'); } if (a.t > (a.own ? 150 : 25)) a.x = 1; continue; }
      const s = a.v.length() * dt; _v.copy(a.v).normalize(); const T = G.trace(P, _v, s + .75); if (T.w && T.l < s + .75) { const w = T.w; a.x = 1; G.audio.play('arrow', w.pos); if (a.own) { G.hitM = .28; G.audio.play('hit'); } for (let i = 0; i < 6; i++) G.fx.add(w.pos.x, w.pos.y + .62, w.pos.z, { vx: _v.x * 2 + (Math.random() - .5) * 3, vy: 1 + Math.random() * 2, vz: _v.z * 2 + (Math.random() - .5) * 3, t: .45, s: .07, s2: .03, c: G.lit([.42, .07, .06]), a: .9, g: -9 }); w.hit(a.dmg * (T.hd ? 1.75 : 1), .14); if (a.own && (a.kn || Math.random() < .6)) this.drop(w.pos, a.kn); continue; }
      P.addScaledVector(a.v, dt); a.v.y -= 9.8 * dt; a.m.quaternion.setFromUnitVectors(_z, _v.copy(a.v).normalize()); if (a.kn) a.m.rotateX(a.t * 26); if (Math.random() < .5) G.fx.add(P.x, P.y, P.z, { t: .18, s: .035, s2: .01, c: [.9, .95, 1.2], a: .35, ad: 0 }); const h = W.hAt(P.x, P.z); if (P.y + _v.y * .7 < h) { a.on = 0; a.t = 0; P.y = Math.max(P.y, h - _v.y * .52); G.audio.play('arrow', P, .7); G.fx.puff(P.x, h, P.z, 3, G.lit([.7, .7, .7]), 1, .15); } else if (a.t > 5) a.x = 1; }
    if (this.a.some(a => a.x)) this.a = this.a.filter(a => { if (a.x) G.scene.remove(a.m); return !a.x; });
  }
  drop(P, kn) { const G = this.G, m = G.items[kn ? 'knife' : 'arrow'].clone(), x = P.x + (Math.random() - .5), z = P.z + (Math.random() - .5); m.visible = true; m.position.set(x, G.world.hAt(x, z) + .5, z); m.quaternion.setFromUnitVectors(_z, _v.set(.25, -1, .1).normalize()); G.scene.add(m); this.a.push({ m, t: 0, own: 1, on: 0, kn }); }
}

/* ===== СЕРІК ===== */
// серік ойыншыға ұқсамайтын басқа кейіпкер болады: қызға ер адам, ерге қыз не қария
const otherHero = G => { const used = [G.cfg.hero, ...G.allies.map(a => a.id)]; return (['aru', 'zere'].includes(G.cfg.hero) ? ['ata', 'tolegen', 'dauren', 'aibek', 'qairat', 'mergen', 'aru', 'zere'] : ['aru', 'ata', 'zere', 'tolegen', 'dauren', 'aibek', 'qairat', 'mergen']).find(i => !used.includes(i)); };
export class Ally {
  constructor(G, x, z, o = {}) {
    const want = !G.allies.length && G.cfg.ally !== G.cfg.hero && HEROES.some(h => h.id === G.cfg.ally) ? G.cfg.ally : null, id = o.id || want || otherHero(G), H = HEROES.find(h => h.id === id); this.G = G; this.ally = 1; this.id = id; this.name = H.name; this.H = H; this.keeper = o.keeper; this.gun = o.keeper ? 'rifle' : H.gun; this.pos = new V3(x, G.world.ground(x, z), z); this.yaw = G.player.yaw; this.k = G.allies.length; this.hp = this.hp0 = 80 + H.st[0] * 10; this.cd = 2 + Math.random(); this.vx = this.vz = 0; this.sp = 0; this.mag = 5; this.rt = 0; this.dr = 0;
    const h = this.h = new Hero(id); h.kind = 'none'; h.gun = this.gun; this.it = G.items[this.gun].clone(); this.it.visible = true; h.item.add(this.it); h.group.scale.multiplyScalar(id === 'aibek' ? .95 : 1); if (this.gun === 'bow') { const a = this.ar = G.items.arrow.clone(); h.item.add(a); h.string = (dr, u, nk) => { a.visible = u > .55 && !nk; a.position.set(.012, .012, -(.15 + dr * .4)); this.it.scale.set(1, 1 - .09 * dr, 1 + .9 * dr); }; } h.show = 0; G.scene.add(h.root);
  }
  gone() { this.h.root.removeFromParent(); this.h.rig.mesh.skeleton.dispose(); }
  // ойын үстінде кейіпкер ауысқанда серік басқа адамға айналады
  reid(id) { id = id || otherHero(this.G); this.id = id; this.H = HEROES.find(h => h.id === id); this.name = this.H.name; this.h.look(id); this.h.group.scale.setScalar(id === 'aibek' ? .95 : 1); }
  hurt(d) { if (this.down) return; const G = this.G; this.hp -= d; this.h.hurt = 1; G.audio.play('bump', this.pos, .8); if (this.hp <= 0) { this.hp = 0; if (this.mounted) G.pillion(this, false); this.down = 1; this.dt = 0; G.toast(`${this.name} құлады. Қасына барып тұрғыз`, 'bad'); } }
  rise(k) { this.down = 0; this.hp = this.hp0 * k; this.G.toast(`${this.name} қайта тұрды`, 'good'); }
  update(dt, G) {
    const p = G.player, P = this.pos, h = this.h, W = G.world, war = G.arn; h.hurt = Math.max(0, h.hurt - dt * 1.4); h.recoil = Math.max(0, h.recoil - dt * 5); let tx = P.x, tz = P.z, run = 0, w = null, stop = .6; if (this.down) { this.dt += dt; if (this.dt > 40) this.rise(.35); }
    if (this.mounted) return this.pillion(dt, G);
    if (G.slp && !this.down && !this.keeper) { // қойшы ұйықтаса, серік те қасына басын қойып жатады
      if (!this.nap) { this.nap = 1; for (const s of [1.5, -1.5, 2.4]) { P.set(p.pos.x + Math.cos(p.yaw) * s, 0, p.pos.z - Math.sin(p.yaw) * s); W.collide(P, .36); if (Math.hypot(P.x - p.pos.x, P.z - p.pos.z) > 1.1) break; } P.y = W.ground(P.x, P.z); this.yaw = p.yaw; this.vx = this.vz = 0; }
      h.kind = 'none'; h.nap = 1; h.aim = 0; h.draw = 0; h.dead = damp(h.dead, 1, 2.6, dt); h.root.visible = G.cam.position.distanceTo(P) < 170; h.root.position.copy(P); h.root.rotation.set(0, this.yaw, 0); h.update(dt, 0); return; }
    this.nap = 0; h.nap = 0;
    // жақын жыртқыш
    if (!this.down) { let b = this.gun === 'bow' ? 42 : 55; for (const o of G.enemies()) { if (!o.alive || o.st === 'flee' || o.st === 'rest') continue; const l = Math.hypot(o.pos.x - P.x, o.pos.z - P.z) - (o.st === 'lunge' ? 8 : 0) + (o.st === 'watch' ? 14 : 0); if (l < b) { b = l; w = o; } } }
    const pd = Math.hypot(p.pos.x - P.x, p.pos.z - P.z); this.jT = (this.jT || 0) - dt;
    if (this.keeper) { const a = G.t * .07; tx = G.arn.x + Math.sin(a) * 3.4; tz = G.arn.z + Math.cos(a) * 3.4; stop = 1.2; }
    else if (war) { const a = this.k * 2.1 + 1; tx = p.pos.x + Math.sin(a) * 4.2; tz = p.pos.z + Math.cos(a) * 4.2; stop = 1.6; }
    else { // екі қойшы: ол үйірдің екінші қанатын ұстап, бөлінген қойдың артынан барады
      const F = G.flock; if (this.jT < 0) { this.jT = .7; this.job = null; let b = 60; if (!G.blind) for (const s of G.sheep) if (s.free && s.out && !s.wound && !s.sl) { const l = Math.hypot(s.pos.x - P.x, s.pos.z - P.z); if (l < b && Math.hypot(s.pos.x - p.pos.x, s.pos.z - p.pos.z) < 75) { b = l; this.job = s; } } }
      const s = this.job; if (s && F && s.free && s.out && !w) { const ox = s.pos.x - F.x, oz = s.pos.z - F.z, l = Math.hypot(ox, oz) || 1; tx = s.pos.x + ox / l * 3; tz = s.pos.z + oz / l * 3; run = 1; if (Math.hypot(P.x - s.pos.x, P.z - s.pos.z) < 6) { s.dt = 0; s.rej = Math.max(s.rej, 5); } }
      else { const dx = F ? F.x - p.pos.x : Math.sin(p.yaw), dz = F ? F.z - p.pos.z : Math.cos(p.yaw), l = Math.hypot(dx, dz) || 1, on = F && l > 5 && l < 40 && !G.blind && p.speed > .5, sd = on ? 7 : 3; tx = p.pos.x + dz / l * sd + (on ? dx / l * Math.min(4, l * .3) : 0); tz = p.pos.z - dx / l * sd + (on ? dz / l * Math.min(4, l * .3) : 0); stop = 1.4; } }
    let dx = tx - P.x, dz = tz - P.z, l = Math.hypot(dx, dz); const go = !this.down && l > (this.mv ? stop * .6 : stop + .8); this.mv = go; if (pd > 70 && !this.keeper && !this.down && (dx * Math.sin(G.camYaw) + dz * Math.cos(G.camYaw)) > 0) { P.x = p.pos.x - Math.sin(G.camYaw) * 16 + 3; P.z = p.pos.z - Math.cos(G.camYaw) * 16; }
    const fight = w && !(go && l > 16); let sp = go ? fight ? 1.6 : l > 7 || run ? clamp(l * .8, 3.5, 6.6) : 2.2 : 0; if (pd > 28 && !this.keeper && !this.down) sp = 7.4; dx /= l || 1; dz /= l || 1;
    if (sp) { W.near(P.x + dx * 2, P.z + dz * 2, 1, c => { const ox = P.x - c.x, oz = P.z - c.z, sd = ox * dz - oz * dx, r = c.r + .8 - Math.abs(sd); if (r > 0 && ox * dx + oz * dz < 0) { const s = sd >= 0 ? 1 : -1; dx += dz * s * r; dz -= dx * s * r; } }); if (this.st > .7) { const s = this.k % 2 ? 1 : -1, a = dx; dx = dz * s; dz = -a * s; if (this.st > 1.8) this.st = 0; } }
    for (const o of [p, ...G.allies]) if (o !== this && !o.mounted) { const ox = P.x - o.pos.x, oz = P.z - o.pos.z, q = Math.hypot(ox, oz); if (q < 1.1 && q > .01) { P.x += ox / q * 1.4 * dt; P.z += oz / q * 1.4 * dt; } }
    const k = 1 - Math.exp(-6 * dt); this.vx += (dx * sp - this.vx) * k; this.vz += (dz * sp - this.vz) * k; const x0 = P.x, z0 = P.z; P.x += this.vx * dt; P.z += this.vz * dt; W.collide(P, .36); P.y = damp(P.y, W.ground(P.x, P.z), 18, dt); const rv = Math.hypot(P.x - x0, P.z - z0) / Math.max(dt, .001); this.st = sp > 1 && rv < sp * .3 ? (this.st || 0) + dt : 0;
    // ату
    const aim = fight && !this.down && sp < 3; let py = 0; if (aim) { const ex = w.pos.x - P.x, ez = w.pos.z - P.z, el = Math.hypot(ex, ez); this.yaw = dampA(this.yaw, Math.atan2(ex, ez), 9, dt); py = Math.atan2(w.pos.y + .6 - P.y - 1.45, el); this.cd -= dt; if (this.gun === 'bow') { this.dr = this.cd < 1 ? clamp(1 - this.cd) : 0; } if (this.cd <= 0 && Math.abs(wrapA(Math.atan2(ex, ez) - this.yaw)) < .2) this.shoot(w, el); if (this.st2 !== w) { this.st2 = w; this.cd = Math.max(this.cd, .9); } }
    else { this.dr = 0; if (rv > .3) this.yaw = dampA(this.yaw, Math.atan2(this.vx, this.vz), 8, dt); else if (!this.down) this.yaw = dampA(this.yaw, p.yaw + (this.keeper ? Math.sin(G.t * .2) * 2 : 0), 1.2, dt); if (this.hp < this.hp0) this.hp = Math.min(this.hp0, this.hp + dt * 1.2); }
    const d = G.cam.position.distanceTo(P); h.root.visible = d < 170; h.kind = w ? 'gun' : this.armT > 0 ? 'gun' : 'none'; if (w) this.armT = 3; else this.armT = Math.max(0, (this.armT || 0) - dt); h.aim = damp(h.aim, aim ? 1 : 0, 10, dt); h.pitch = damp(h.pitch, py, 8, dt); h.draw = damp(h.draw || 0, this.dr, 24, dt); h.nock = this.gun === 'bow' && aim && this.cd > 1.6 ? clamp((2.3 - this.cd) / .7) : 0; h.dead = damp(h.dead, this.down ? 1 : 0, 3, dt); if (h.dead < .01) h.dead = 0; h.swE = -1; h.rl = 0;
    h.root.position.copy(P); h.root.rotation.set(0, this.yaw, 0); if (h.root.visible && (d < 60 || (this.sk = !this.sk))) h.update(d < 60 ? dt : dt * 2, rv); if (h.steps && d < 40) { this.sf = !this.sf; const s = this.sf ? .11 : -.11; G.print(P.x + Math.cos(this.yaw) * s, P.z - Math.sin(this.yaw) * s, this.yaw, .13, .31); G.audio.play('step', P, .7); }
  }
  // аттың артына мінгесіп отыр: тізгінге тиіспейді, қауіп төнсе ат тоқтағанда өзі түседі
  pillion(dt, G) {
    const h = this.h, hs = G.horse, A = G.hero.root; this.bt += dt; this.pos.copy(hs.pos); this.yaw = hs.yaw; this.vx = this.vz = 0; this.hp = Math.min(this.hp0, this.hp + dt * 1.2);
    const u = smooth(0, .6, this.bt), f = this.bf, x = 0, y = G.hero.root.position.y + .04, z = -.2; h.root.position.set(lerp(f[0], x, u), lerp(f[1], y, smooth(0, .75, u)) + Math.sin(Math.PI * u) * .34, lerp(f[2], z, u)); h.root.rotation.set(0, f[3] * (1 - u), 0);
    h.kind = 'none'; h.aim = 0; h.dead = 0; h.draw = 0; h.nap = 0; h.hug = u > .6 ? 1 : 0; h.ride = this.bt > .25 ? 1 : 0; h.gal = G.hero.gal; h.hp = G.hero.hp; h.hph = G.hero.hph; h.lean = G.hero.lean; h.root.visible = hs.m.root.visible; h.update(dt, 0);
    if (this.bt > 2 && A && hs.sp < 1.2 && G.enemies().some(o => o.alive && o.st !== 'flee' && o.st !== 'rest' && o.st !== 'watch' && Math.hypot(o.pos.x - hs.pos.x, o.pos.z - hs.pos.z) < 20)) { G.pillion(this, false); G.toast(`${this.name} өзі түсіп, атуға кірісті`, 'good'); }
  }
  shoot(w, l) {
    const G = this.G, P = this.pos, H = this.H, o = new V3(P.x + Math.sin(this.yaw) * .7, P.y + 1.45, P.z + Math.cos(this.yaw) * .7), q = new V3(w.pos.x, w.pos.y + .55, w.pos.z), d = q.clone().sub(o).normalize(), T = G.trace(o, d, l + 2); if (T.l < l - 2.5) { this.cd = .6; return; } this.h.recoil = 1;
    if (this.gun === 'bow') { this.cd = 2.3; const t = l / 52; q.x += Math.sin(w.yaw) * w.sp * t * .8; q.z += Math.cos(w.yaw) * w.sp * t * .8; G.ar.shoot(o, q, 52, .026 - H.st[2] * .002, 40, 0); G.audio.play('bow', P); return; }
    this.cd = --this.mag > 0 ? 1.9 + Math.random() * .8 : 4.2; if (this.mag <= 0) this.mag = 5; G.audio.play(this.gun, P, .7); const m = o.addScaledVector(d, .5); G.fx.add(m.x, m.y, m.z, { t: .07, s: .35, s2: .1, c: [9, 5, 1.6], ad: 0 }); for (let i = 0; i < 6; i++) G.fx.add(m.x + d.x * i * 2, m.y + d.y * i * 2, m.z + d.z * i * 2, { vx: d.x * 45, vy: d.y * 45, vz: d.z * 45, t: .05 + i * .008, s: .06, s2: .03, c: [5, 3.4, 1.5], a: .7, ad: 0 });
    if (Math.random() < clamp(.42 + H.st[1] * .045 - l * .007, .12, .85) && T.w) { T.w.hit(this.gun === 'sniper' ? 60 : 34, .1); G.fx.puff(q.x, q.y, q.z, 3, G.lit([.6, .3, .3]), 1.6, .2); } else G.fx.puff(q.x + Math.random() - .5, G.world.hAt(q.x, q.z), q.z + Math.random() - .5, 4, G.lit([.8, .8, .85]), 1.6, .22);
  }
}

/* ===== ШАЙҚАС АЛАҢЫ: соғыс пен снайпер күзеті ===== */
export class Arena {
  constructor(G) { this.G = G; this.war = G.cfg.mode === 'war'; this.guard = !this.war; this.wv = 0; this.N = 5; this.rest = this.war ? 9 : 13; this.t = 0; this.done = 0; }
  // жазық әрі ашық жер: картадағы ескі от орындарының ең жақсысы, үйден алыс
  place() {
    const G = this.G, w = G.world, p = G.player, R = Math.random, slope = (x, z) => { const g = w.grad(x, z); return Math.hypot(g.x, g.z); }; let b = null, bs = 1e9; const C = [...w.fires.filter(f => !f.own).map(f => [f.x, f.z]), ...w.roadPts[0].filter((_, i) => i % 12 === 6)];
    for (const [x, z] of C) { if (Math.abs(x) > w.H * .72 || Math.abs(z) > w.H * .72 || Math.hypot(x - w.home.x, z - w.home.z) < 170) continue; let s = 0; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = 6 + i % 4 * 9, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; s += slope(X, Z) * (r < 20 ? 2 : 1) + (w.inWater(X, Z) > .3 ? 3 : 0); w.near(X, Z, 2, () => { s += .12; }); } if (this.guard) { const v = this.perch(x, z); if (!v) continue; s += v.s; if (s < bs) { bs = s; b = [x, z, v]; } } else if (s < bs) { bs = s; b = [x, z]; } }
    if (!b) { const q = w.roadPts[0][8]; b = [q[0], q[1], { x: q[0] + 50, z: q[1], s: 0 }]; } this.x = b[0]; this.z = b[1]; this.y = w.hAt(this.x, this.z); G.map.reveal(this.x, this.z, 130); { const v = b[2], X = this.x, Z = this.z; w.clear((x, z) => { const dx = x - X, dz = z - Z; if (Math.hypot(dx, dz) < (v ? 60 : 30)) return true; if (!v) return false; const ex = v.x - X, ez = v.z - Z, L = ex * ex + ez * ez, t = clamp((dx * ex + dz * ez) / L, 0, 1.08); return Math.hypot(dx - ex * t, dz - ez * t) < 24; }); } G.time = 330;
    if (this.war) { p.pos.set(this.x, w.ground(this.x, this.z), this.z); for (let i = 0; i < (G.cfg.al || 2); i++) { const a = i * 2.1 + 1; G.allies.push(new Ally(G, this.x + Math.sin(a) * 4, this.z + Math.cos(a) * 4)); } p.inv[WPN[p.gun].inv] = Math.min(WPN[p.gun].cap, p.inv[WPN[p.gun].inv] + 4); }
    else { const v = b[2]; this.px = v.x; this.pz = v.z; p.pos.set(v.x, w.ground(v.x, v.z), v.z); G.sheep.forEach((s, i) => { const a = i * 2.4, r = 2.6 + (i % 4) * 1.1; s.pos.set(this.x + Math.cos(a) * r, 0, this.z + Math.sin(a) * r); s.pos.y = w.ground(s.pos.x, s.pos.z); }); G.allies.push(new Ally(G, this.x + 3, this.z, { keeper: 1, id: G.cfg.hero === 'ata' ? 'aibek' : 'ata' })); this.lamp = 1; G.map.reveal(v.x, v.z, 60); }
    p.yaw = this.guard ? Math.atan2(this.x - p.pos.x, this.z - p.pos.z) : 0; G.camYaw = p.yaw; if (this.guard) { const l = Math.hypot(this.x - p.pos.x, this.z - p.pos.z); G.camP = clamp(-Math.atan2(this.y + 1 - p.pos.y - 1.7, l), -.5, .6); } G.dog.pos.set(this.guard ? this.x - 4 : p.pos.x + 2, 0, this.guard ? this.z + 2 : p.pos.z + 3); G.ctr.copy(p.pos); G.equip(p.gun, true); G.snap = 1; G.map.path = [];
  }
  // отарға қарайтын биік: көзге бөгет жоқ, 48–80 метр
  perch(x, z) { const w = this.G.world, y = w.hAt(x, z); let b = null; for (let i = 0; i < 24; i++) for (const r of [48, 60, 72]) { const a = i / 24 * TAU, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, h = w.hAt(X, Z), g = w.grad(X, Z); if (Math.hypot(g.x, g.z) > .42 || w.inWater(X, Z) > 0 || Math.abs(X) > w.H * .9 || Math.abs(Z) > w.H * .9) continue; let bad = 0; for (let k = 1; k < 14; k++) { const t = k / 14; for (const o of [-7, 0, 7]) if (w.hAt(lerp(X, x - Math.sin(a) * o, t), lerp(Z, z + Math.cos(a) * o, t)) > lerp(h + 1.7, y + .6, t)) bad++; } w.near(X, Z, 5, () => { bad += .8; }); const s = bad * 1.2 - clamp(h - y, -4, 12) * .22; if (!b || s < b.s) b = { x: X, z: Z, s }; } return b && b.s < 14 ? b : null; }
  tip() { const T = this.G.ui.touch; if (this.wv === 0 && this.rest > 3) return this.war ? 'Серіктерің қасыңда. Үйір алдымен бақылап тұрады, сосын жан-жақтан шабады' : T ? 'Көздеу батырмасын басып дүрбіге қара. Қасқыр отарға жетпей атып үлгер' : 'Оң батырманы басып дүрбіге қара. Қасқыр отарға жетпей атып үлгер'; return ''; }
  update(dt) {
    const G = this.G, p = G.player, D = G.dif, W = G.world; this.t += dt; if (this.guard) { // бекеттен 14 метрден ұзамайсың
      const x = p.pos.x - this.px, z = p.pos.z - this.pz, l = Math.hypot(x, z); if (l > 14) { p.pos.x = this.px + x / l * 14; p.pos.z = this.pz + z / l * 14; if (!this.wn) { this.wn = 1; G.toast('Бекеттен ұзама, отарды осы биіктен қорға'); } } if (Math.random() < dt * 14) G.fx.fire(this.x, this.y + .2, this.z, .7, 0, 1, 0); }
    G.packs = G.packs.filter(q => q.update(dt)); G.danger = G.packs.some(q => !q.done) ? 1 : 0; if (G.packs.some(q => !q.done)) return; if (this.wv && !this.clr) { this.clr = 1; G.xp(12 + this.wv * 4); if (this.wv >= this.N) { this.win(); return; } this.rest = 11; G.addAmmo(WPN[p.gun].box + (this.guard ? 3 : 1)); p.hp = Math.min(G.hpM, p.hp + 20); p.inv.torch = Math.min(100, p.inv.torch + 20); for (const a of G.allies) if (a.down) a.rise(.6); G.audio.play('win', null, .5); G.toast(`${this.wv}-толқын тойтарылды. Оқ толықтырылды`, 'good'); }
    this.rest -= dt; if (this.rest < 4 && !this.hw) { this.hw = 1; this.a = Math.random() * TAU; this.jk = G.cfg.foe === 1 || G.cfg.foe === 2 && this.wv % 2 === 1; G.audio.play(this.jk ? 'jchor' : 'howl', { x: this.x + Math.sin(this.a) * 60, y: 0, z: this.z + Math.cos(this.a) * 60 }); } if (this.rest > 0) return;
    this.hw = 0; this.clr = 0; const n = ++this.wv, j = this.jk, base = rnd(j ? D.jn : D.w), num = Math.round(base * (.7 + n * .15)) + (this.war ? G.cfg.al - 1 : 0), two = n >= 3 && num > 5 ? 2 : 1, c = this.guard ? { x: this.x, z: this.z } : null; for (let q = 0; q < two; q++) { let x, z, k = 0; do { const a = this.a + q * 2.2 + (Math.random() - .5) * k * .4, r = 54 + Math.random() * 8; x = this.x + Math.sin(a) * r; z = this.z + Math.cos(a) * r; } while (k++ < 25 && (Math.hypot(W.grad(x, z).x, W.grad(x, z).z) > .8 || W.inWater(x, z) > .4 || this.guard && Math.hypot(x - this.px, z - this.pz) < 36)); G.packs.push(new Pack(G, j ? 'jackal' : 'wolf', two > 1 ? Math.ceil(num / 2) - (q && num % 2 ? 1 : 0) : num, x, z, { c, war: 1, alpha: !j && q === 0 && n === this.N, watch: 5 + Math.random() * 4 })); }
    G.toast(`${n}-толқын: ${num} ${j ? 'шақал' : 'қасқыр'}`, 'bad'); G.nextPack = 1e9;
  }
  win() { const G = this.G; if (G.over) return; G.over = .01; G.res = 'win'; G.audio.play('win'); }
  get left() { return this.G.wolves.filter(w => w.alive && w.st !== 'flee').length; }
  rules(dt) {
    const G = this.G, al = G.sheep.filter(s => s.alive).length, n = G.sheep.length; if (!G.over) { if (this.guard && al < Math.ceil(n * .4)) { G.over = .01; G.res = 'lost'; G.audio.play('lose'); } return; } G.over += dt; if (G.over < (G.res === 'win' ? 3 : 2.6)) return; G.mode = 'end'; const win = G.res === 'win', k = this.war ? G.player.hp / G.hpM : al / n, stars = k > .66 ? 3 : k > .33 ? 2 : 1, wd = win ? this.N : Math.max(0, this.wv - 1), gem = Math.round((wd * 1.6 + (win ? stars * 2 : 0)) * G.dif.gem), tm = Math.floor(this.t); if (gem) G.gems(gem); if (win) G.xp(40 * G.dif.gem);
    G.ui.end({ win, stars, gem, total: G.gems(), rev: G.res === 'dead' && !G.rvd && G.gems() >= 5, xp: G.xpG, title: win ? this.war ? 'Үйір жеңілді!' : 'Отар аман!' : G.res === 'dead' ? 'Жығылдың' : 'Отар қырылды', text: win ? 'Бес толқынға да төтеп бердің.' : `${wd} толқынға төтеп бердің. Кейіпкеріңнің статасын көтеріп, қайта көр.`, cells: [[`${wd} / ${this.N}`, 'толқын'], [`${tm / 60 | 0}:${String(tm % 60).padStart(2, '0')}`, 'уақыт'], [G.kills, 'жыртқыш жеңілді'], this.guard ? [`${al} / ${n}`, 'қой аман'] : [`${G.allies.filter(a => !a.down).length} / ${G.allies.length}`, 'серік аман']] }); if (!win) G.audio.play('lose');
  }
}
