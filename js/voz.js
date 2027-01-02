// Dice las cartas. Dos voces: la grabada (viene con la app, funciona sin internet) y la del celular.
// Si la del celular no contesta, entra la grabada; si no hay ninguna, la partida sigue con la carta en pantalla.
import { nombre } from "./config.js?v=19";
let cx = null, sale = null, fuente = null, turno = 0, fallas = 0; const guardadas = new Map();
// Figuras y voces se quedan guardadas en el celular. Si cambia una sola, ponla aquí con número nuevo y lo mismo en NUEVAS de sw.js: así solo se baja esa
const NUEVAS = { "cartas/10.svg": "1-2", "impresion/10.jpg": "1-2" }; // El abrazo, redibujado
export const recurso = (ruta) => `${ruta}?r=${NUEVAS[ruta] || "1"}`;

const bajar = (n) => { if (!guardadas.has(n)) guardadas.set(n, fetch(recurso(`voz/${n}.mp3`)).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then((b) => cx.decodeAudioData(b)).catch((e) => { guardadas.delete(n); throw e; })); return guardadas.get(n); };
/** hay que llamarla dentro de un toque: así el navegador deja sonar */
export function despertar() {
  if (!cx) { cx = new (window.AudioContext || window.webkitAudioContext)(); const tope = cx.createDynamicsCompressor(); tope.threshold.value = -3; tope.ratio.value = 12; tope.knee.value = 3; tope.attack.value = .002; sale = cx.createGain(); sale.gain.value = 1.25; sale.connect(tope).connect(cx.destination); }
  if (cx.state !== "running") cx.resume().catch(() => {});
}
export const preparar = (n) => { if (cx && n) bajar(n).catch(() => {}); };
export function callar() { turno++; try { fuente?.stop(); } catch {} fuente = null; try { speechSynthesis.cancel(); } catch {} }

export function vozCelular() {
  let v = []; try { v = speechSynthesis.getVoices(); } catch {} v = v.filter((x) => /^es([-_]|$)/i.test(x.lang));
  const orden = [/mx/i, /us/i, /419/, /./]; return v.sort((a, b) => orden.findIndex((o) => o.test(a.lang.slice(3))) - orden.findIndex((o) => o.test(b.lang.slice(3))) || b.localService - a.localService)[0] || null;
}
try { speechSynthesis.getVoices(); speechSynthesis.addEventListener("voiceschanged", () => {}); } catch {}

async function grabada(n, mio) {
  const b = await Promise.race([bajar(n), new Promise((_, mal) => setTimeout(() => mal(new Error("tarda")), 4000))]); if (mio !== turno) return false;
  if (cx.state !== "running") await Promise.race([cx.resume(), new Promise((r) => setTimeout(r, 400))]); if (mio !== turno) return false;
  if (cx.state !== "running") throw new Error("audio detenido");
  await new Promise((fin) => { const f = cx.createBufferSource(); f.buffer = b; f.connect(sale); f.onended = fin; setTimeout(fin, b.duration * 1000 + 500); f.start(); fuente = f; }); return mio === turno;
}
function delCelular(n, mio) {
  return new Promise((bien, mal) => {
    const v = vozCelular(); if (!v) { mal(new Error("sin voz")); return; }
    const u = new SpeechSynthesisUtterance(nombre(n)); u.voice = v; u.lang = v.lang; u.rate = .9; let empezo = false; delCelular.ultima = u; // se guarda para que Chrome no la tire a media frase
    const reloj = setTimeout(() => { if (!empezo && mio === turno) { try { speechSynthesis.cancel(); } catch {} mal(new Error("no arrancó")); } }, 1800);
    u.onstart = () => { empezo = true; setTimeout(() => bien(mio === turno), 6000); }; u.onend = () => { clearTimeout(reloj); bien(mio === turno); }; u.onerror = (e) => { clearTimeout(reloj); if (mio === turno) mal(new Error(e.error)); else bien(false); };
    try { speechSynthesis.resume(); speechSynthesis.speak(u); } catch (e) { clearTimeout(reloj); mal(e); }
  });
}
/** dice la carta n; termina cuando acabó de hablar. Devuelve false si la callaron, "muda" si no se pudo oír */
export async function decir(n, cual) {
  callar(); const mio = turno;
  if (cual === "celular" && fallas < 2) { try { const r = await delCelular(n, mio); fallas = 0; return r; } catch (e) { if (mio !== turno) return false; fallas++; console.warn("voz del celular:", e.message); } }
  try { return await grabada(n, mio); } catch (e) { if (mio !== turno) return false; console.warn("voz grabada:", e.message); }
  if (cual !== "celular") { try { return await delCelular(n, mio); } catch {} }
  if (mio !== turno) return false; await new Promise((r) => setTimeout(r, 900)); return mio === turno ? "muda" : false;
}
export const otraVez = () => { fallas = 0; };
