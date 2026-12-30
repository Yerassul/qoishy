// Бөлме: телефондар бір-біріне тікелей (WebRTC) қосылады. Тегін PeerJS сервері тек таныстырады,
// одан кейін дерек бір Wi-Fi ішінде тура жүреді. Бөлме иесі (0) мен қонақтар (1, 2, 3) жұлдыз тәрізді байланысады
const load = src => new Promise((ok, no) => { if (window.Peer && src.includes('peerjs') || window.qrcode && src.includes('qrcode') || window.jsQR && src.includes('jsqr')) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('load')); }; document.head.append(s); });
const PRE = 'qoishy-kz-';
// сынақта ғана: localhost-та ?peer=порт жергілікті таныстыру серверін алады
const opts = () => { const q = new URLSearchParams(location.search).get('peer'); return q && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? { host: location.hostname, port: +q, path: '/', secure: false } : {}; };
const wait = (target, ev, ms) => new Promise((ok, no) => { const t = setTimeout(() => no(Object.assign(new Error('timeout'), { type: 'timeout' })), ms); target.on(ev, v => { clearTimeout(t); ok(v); }); target.on('error', e => { clearTimeout(t); no(e); }); });
export const MAX = 4;
export const loadScanner = () => load('lib/jsqr.js');
/* ===== ИНТЕРНЕТСІЗ ҚОСЫЛУ =====
   Таныстыратын сервер жоқ: екі телефон бір-бірінің QR-ын камерамен оқиды. Байланыс сипаттамасынан (SDP)
   керегі ғана алынады (кілт, саусақ ізі, жергілікті мекенжай), сондықтан QR шағын, тез оқылады */
const b64 = hex => btoa(String.fromCharCode(...hex.split(':').map(h => parseInt(h, 16)))), unb64 = t => [...atob(t)].map(c => c.charCodeAt(0).toString(16).padStart(2, '0').toUpperCase()).join(':');
export function pack(type, sdp) { const g = re => sdp.match(re)?.[1], c = [...sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ host/gim)].map(m => m[1] + ' ' + m[2]).slice(0, 4); if (!c.length) throw Object.assign(new Error('nonet'), { type: 'nonet' }); return ['QOI1', type, g(/a=ice-ufrag:(\S+)/), g(/a=ice-pwd:(\S+)/), b64(g(/a=fingerprint:sha-256 (\S+)/i)), c.join(',')].join('|'); }
export function unpack(text, want) { const [v, type, u, p, fp, c] = String(text).split('|'); if (v !== 'QOI1' || type !== want || !c) throw Object.assign(new Error('bad'), { type: 'badqr' }); return { type: type === 'o' ? 'offer' : 'answer', sdp: ['v=0', 'o=- 1 2 IN IP4 127.0.0.1', 's=-', 't=0 0', 'a=group:BUNDLE 0', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', 'a=ice-ufrag:' + u, 'a=ice-pwd:' + p, 'a=fingerprint:sha-256 ' + unb64(fp), 'a=setup:' + (type === 'o' ? 'actpass' : 'active'), 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ...c.split(',').map((q, i) => { const [ip, port] = q.split(' '); return `a=candidate:${i + 1} 1 udp ${2113937151 - i} ${ip} ${port} typ host`; }), 'a=end-of-candidates', ''].join('\r\n') }; }
const gathered = pc => new Promise(ok => { if (pc.iceGatheringState === 'complete') return ok(); const t = setTimeout(ok, 2500); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }); });
// деректер арнасын PeerJS байланысы тәрізді етіп орау
function channel(pc, dc) { const on = {}, c = { get open() { return dc.readyState === 'open'; }, on: (e, f) => { on[e] = f; }, send: m => { if (dc.readyState === 'open' && dc.bufferedAmount < 1e6) dc.send(JSON.stringify(m)); }, close: () => { try { dc.close(); pc.close(); } catch (e) { } } }; dc.onopen = () => on.open?.(); dc.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } on.data?.(m); }; dc.onclose = () => on.close?.(); pc.addEventListener('connectionstatechange', () => { if (pc.connectionState === 'failed') on.close?.(); }); return c; }
export class Room {
  constructor(on) { this.on = on; this.conns = new Map(); this.seen = new Map(); this.n = 0; this.dead = false; }
  async host() {
    await load('lib/peerjs.min.js');
    for (let t = 0; ; t++) { const code = String(1000 + Math.random() * 9000 | 0), peer = new window.Peer(PRE + code, opts()); try { await wait(peer, 'open', 15000); this.peer = peer; this.code = code; break; } catch (e) { peer.destroy(); if (e.type !== 'unavailable-id' || t > 4) throw e; } }
    if (this.dead) return this.close();
    this.peer.on('disconnected', () => { if (!this.dead) setTimeout(() => !this.dead && !this.peer.destroyed && this.peer.reconnect(), 2000); });
    this.peer.on('connection', c => { c.on('open', () => this.admit(c)); });
    this.beat();
  }
  // жаңа қонақ (сервер арқылы не QR арқылы)
  admit(c) { if (this.dead || this.conns.size >= MAX - 1) { c.send({ t: 'full' }); return setTimeout(() => c.close(), 500); } const pid = ++this.n; this.conns.set(pid, c); this.seen.set(pid, Date.now()); c.on('data', m => { this.seen.set(pid, Date.now()); if (m && m.t !== 'k') this.on.msg(pid, m); }); c.on('close', () => this.drop(pid)); c.on('error', () => this.drop(pid)); }
  // интернетсіз: иесі шақыру жасайды, қонақтың жауабын қабылдайды
  async invite() { const pc = new RTCPeerConnection({ iceServers: [] }), c = channel(pc, pc.createDataChannel('q', { ordered: true })); c.on('open', () => this.admit(c)); await pc.setLocalDescription(await pc.createOffer()); await gathered(pc); const code = pack('o', pc.localDescription.sdp); this.beat(); return { code, accept: async text => { await pc.setRemoteDescription(unpack(text, 'a')); await new Promise((ok, no) => { const t0 = Date.now(), iv = setInterval(() => { if (c.open) { clearInterval(iv); ok(); } else if (Date.now() - t0 > 20000 || pc.connectionState === 'failed') { clearInterval(iv); c.close(); no(Object.assign(new Error('timeout'), { type: 'timeout' })); } }, 100); }); }, cancel: () => c.close() }; }
  // интернетсіз: қонақ шақыруды оқып, жауап QR-ын жасайды
  async answer(text) { const offer = unpack(text, 'o'), pc = new RTCPeerConnection({ iceServers: [] }); let c, opened; const ready = new Promise((ok, no) => { opened = ok; this.fail = no; }); pc.ondatachannel = e => { c = channel(pc, e.channel); const go = () => { if (this.dead) return c.close(); this.conns.set(0, c); this.seen.set(0, Date.now()); c.on('data', m => { this.seen.set(0, Date.now()); if (m && m.t !== 'k') this.on.msg(0, m); }); c.on('close', () => this.drop(0)); this.beat(); opened(); }; if (e.channel.readyState === 'open') go(); else c.on('open', go); }; this.pc = pc; await pc.setRemoteDescription(offer); await pc.setLocalDescription(await pc.createAnswer()); await gathered(pc); return { code: pack('a', pc.localDescription.sdp), ready }; }
  async join(code) {
    await load('lib/peerjs.min.js'); const peer = this.peer = new window.Peer(opts()); await wait(peer, 'open', 15000);
    const c = peer.connect(PRE + code, { reliable: true, serialization: 'json' }); await new Promise((ok, no) => { const t = setTimeout(() => no(Object.assign(new Error('timeout'), { type: 'timeout' })), 20000); c.on('open', () => { clearTimeout(t); ok(); }); peer.on('error', e => { clearTimeout(t); no(e); }); });
    if (this.dead) return this.close(); this.conns.set(0, c); this.seen.set(0, Date.now()); c.on('data', m => { this.seen.set(0, Date.now()); if (m && m.t !== 'k') this.on.msg(0, m); }); c.on('close', () => this.drop(0)); c.on('error', () => this.drop(0)); this.beat();
  }
  // тірі екенін білдіріп тұрады: телефон ұйықтап не Wi-Fi үзіліп қалса, байқаймыз
  beat() { if (this.iv) return; this.iv = setInterval(() => { this.all({ t: 'k' }); const now = Date.now(); for (const [pid, t] of this.seen) if (now - t > 30000) this.drop(pid); }, 2000); }
  drop(pid) { const c = this.conns.get(pid); if (!c) return; this.conns.delete(pid); this.seen.delete(pid); try { c.close(); } catch (e) { } if (!this.dead) this.on.leave(pid); }
  send(pid, m) { const c = this.conns.get(pid); if (c && c.open) c.send(m); }
  all(m, but) { for (const [pid, c] of this.conns) if (pid !== but && c.open) c.send(m); }
  close() { this.dead = true; clearInterval(this.iv); if (!this.conns.size) try { this.pc?.close(); } catch (e) { } for (const c of this.conns.values()) try { c.close(); } catch (e) { } this.conns.clear(); try { this.peer?.destroy(); } catch (e) { } }
}
// бөлме сілтемесінің QR суреті: басқа телефонның камерасымен оқиды
export async function qr(text) { await load('lib/qrcode.js'); const q = window.qrcode(0, 'M'); q.addData(text); q.make(); return q.createDataURL(8, 16); }
