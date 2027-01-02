// Compartir: la invitación y la imagen de "¡Gané la lotería!". Todo se arma en el celular; no se sube nada.
import { APP, CREDITO, DIRECCION } from "./config.js?v=19";
const CASA = location.origin + location.pathname.replace(/index\.html$/, "");
const carga = (src) => new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => mal(new Error("no cargó " + src.slice(0, 40))); i.src = src; });

/** abre el menú de compartir con imagen y mensaje; si el celular no deja, baja la imagen y copia el mensaje */
export async function compartir(texto, archivo, recado) {
  const con = archivo && { files: [archivo], text: texto };
  try { if (con && navigator.canShare?.(con)) { await navigator.share(con); return; } if (navigator.share) { await navigator.share({ title: APP, text: texto }); return; } }
  catch (e) { if (e.name === "AbortError") return; }
  let copio = false; try { await navigator.clipboard.writeText(texto); copio = true; } catch {} if (archivo) bajar(archivo);
  recado(copio ? (archivo ? "Bajé la imagen y copié el mensaje. Pégalos donde quieras." : "Copié el mensaje. Pégalo donde quieras.") : archivo ? "Bajé la imagen. Búscala en Descargas." : `La página es ${DIRECCION}`);
}
export function bajar(archivo) { const u = URL.createObjectURL(archivo), a = Object.assign(document.createElement("a"), { href: u, download: archivo.name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

// la imagen de invitación se baja antes, para que el menú abra en el mismo toque
let invitacion = null; export const preparaInvitacion = () => (invitacion ||= fetch("invitacion.jpg?v=19").then((r) => { if (!r.ok) throw 0; return r.blob(); }).then((b) => (invitacion.lista = new File([b], "Loteria-fin-de-anio.jpg", { type: "image/jpeg" }))).catch(() => { invitacion = null; }));
export const invitar = (jugar, recado) => { const f = invitacion?.lista || null; if (!f) preparaInvitacion(); return compartir(`¡Estoy jugando Lotería de fin de año de Creativedition! 🎉 ¿Quieres jugar? Da clic aquí: ${CASA}${jugar ? "#mitabla" : ""}`, f, recado); };
export const textoGane = () => `¡Gané la ${APP}! 🎉 Juega tú también: ${CASA}#mitabla\n${CREDITO}`;

/** 1080 x 1350: su tabla con sus fichas, la dirección y el crédito */
export async function imagenGane({ cartas, marcas, ficha, figura }) {
  const [fotos, f] = await Promise.all([Promise.all(cartas.map((n) => carga(figura(n)))), carga(ficha), document.fonts?.load("400 100px Limelight", "¡Gané la lotería!"), document.fonts?.load("700 50px Barlow", "ó")]);
  const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d");
  x.fillStyle = "#5c0f24"; x.fillRect(0, 0, W, H); x.fillStyle = "rgba(240,168,28,.14)"; for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16; x.beginPath(); x.moveTo(540, 650); x.lineTo(540 + 1100 * Math.cos(a), 650 + 1100 * Math.sin(a)); x.lineTo(540 + 1100 * Math.cos(a + .098), 650 + 1100 * Math.sin(a + .098)); x.fill(); }
  const letrero = (t, y, tam, col, letra) => { x.font = `${letra === "Limelight" ? 400 : 700} ${tam}px ${letra}, serif`; const w = x.measureText(t).width; if (w > 980) x.font = x.font.replace(/[\d.]+px/, `${tam * 980 / w}px`); x.fillStyle = col; x.textAlign = "center"; x.fillText(t, 540, y); };
  letrero("¡Gané la lotería!", 128, 118, "#ffb92e", "Limelight");
  const cw = 176, ch = 220, h = 8, m = 16, tw = cw * 4 + h * 3 + m * 2, th = ch * 4 + h * 3 + m * 2, x0 = (W - tw) / 2, y0 = 172;
  x.save(); x.shadowColor = "rgba(20,0,8,.55)"; x.shadowBlur = 40; x.shadowOffsetY = 14; x.fillStyle = "#fffaf0"; x.beginPath(); x.roundRect ? x.roundRect(x0, y0, tw, th, 26) : x.rect(x0, y0, tw, th); x.fill(); x.restore();
  cartas.forEach((n, i) => { const cx = x0 + m + (i % 4) * (cw + h), cy = y0 + m + (i >> 2) * (ch + h); x.save(); x.beginPath(); x.roundRect ? x.roundRect(cx, cy, cw, ch, 12) : x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(fotos[i], cx, cy, cw, ch); x.restore();
    if (marcas[i]) { x.save(); x.translate(cx + cw / 2, cy + ch / 2); x.rotate(((n * 37 + i * 53) % 50 - 25) * Math.PI / 180); x.shadowColor = "rgba(20,0,10,.6)"; x.shadowBlur = 12; x.shadowOffsetY = 6; x.drawImage(f, -66, -66, 132, 132); x.restore(); } });
  letrero(APP, y0 + th + 82, 62, "#fff6e4", "Limelight"); letrero(DIRECCION, y0 + th + 142, 44, "#ffb92e", "Barlow"); letrero(CREDITO, y0 + th + 196, 38, "#fff6e4", "Barlow");
  const b = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", .9)); if (!b) throw new Error("sin imagen"); cv.width = cv.height = 0; return new File([b], "Gane-la-loteria.jpg", { type: "image/jpeg" });
}
