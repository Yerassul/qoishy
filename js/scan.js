// Камерамен QR оқу (интернетсіз қосылу үшін)
import { loadScanner } from './net.js';
// камераға рұқсат: алдын ала алынса, браузер жергілікті мекенжайды жасырмайды да, байланыс сенімді болады
export async function camera() { if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('nocam'), { type: 'nocam' }); try { return await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch (e) { throw Object.assign(new Error('nocam'), { type: 'nocam' }); } }
export const release = s => s?.getTracks().forEach(t => t.stop());
// экранға камера суретін шығарып, «QOI1» кодын іздейді. Уәде: табылған мәтін не null (болдырмаса)
export async function scan(stage, rot, title) {
  await loadScanner(); const stream = await camera();
  return new Promise(ok => {
    const box = document.createElement('div'); box.id = 'scan'; box.innerHTML = `<p></p><div class="vf"><video playsinline muted autoplay></video></div><button class="bt" type="button">Болдырмау</button>`; box.querySelector('p').textContent = title; stage.append(box); const v = box.querySelector('video'), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); if (rot) v.style.transform = 'rotate(-90deg)'; v.srcObject = stream; v.play?.().catch(() => { });
    let iv = 0; const done = t => { clearInterval(iv); release(stream); box.remove(); scan.stop = null; ok(t); }; scan.stop = () => done(null); box.querySelector('button').onclick = scan.stop;
    iv = setInterval(() => { const w = v.videoWidth, h = v.videoHeight; if (!w) return; const k = Math.min(1, 800 / Math.max(w, h)); c.width = w * k | 0; c.height = h * k | 0; g.drawImage(v, 0, 0, c.width, c.height); const q = window.jsQR(g.getImageData(0, 0, c.width, c.height).data, c.width, c.height, { inversionAttempts: 'dontInvert' }); if (q?.data?.startsWith('QOI1|')) done(q.data); }, 150);
  });
}
