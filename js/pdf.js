// Escribe el PDF directo, sin librerías: hoja carta acostada con dos tablas de 4x4.
// Cada figura va una sola vez en el archivo aunque salga en 100 tablas; por eso 50 hojas pesan casi lo mismo que 2.
import { APP, CREDITO, DIRECCION, nombre } from "./config.js?v=14";
import { ANCHOS } from "./anchos.js?v=14";
const HOJA = [792, 612], ORILLA = 26, MEDIO = 34, CABEZA = 25, PIE = 12; // puntos: 72 = 1 pulgada
const VINO = ".42 .06 .16", TINTA = ".11 .09 .2", CREMA = "1 .97 .9";
const f = (x) => (Math.round(x * 100) / 100).toString();
const latin = (t) => { const b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i); return b; };
const escapa = (t) => t.replace(/[\\()]/g, "\\$&");
const ancho = (t, letra, tam) => { let s = 0; for (const x of t) s += ANCHOS[letra].anchos[x.charCodeAt(0) - 32] || 0; return s * tam / 1000; };
const F = { carta: "/F1", titulo: "/F2" };
const texto = (t, x, y, tam, letra = "carta", modo = 0) => `BT ${F[letra]} ${f(tam)} Tf ${f(x - (modo ? ancho(t, letra, tam) * modo : 0))} ${f(y)} Td (${escapa(t)}) Tj ET\n`;
const redondel = (x, y, r) => { const k = r * .5523; return `${f(x - r)} ${f(y)} m ${f(x - r)} ${f(y + k)} ${f(x - k)} ${f(y + r)} ${f(x)} ${f(y + r)} c ${f(x + k)} ${f(y + r)} ${f(x + r)} ${f(y + k)} ${f(x + r)} ${f(y)} c ${f(x + r)} ${f(y - k)} ${f(x + k)} ${f(y - r)} ${f(x)} ${f(y - r)} c ${f(x - k)} ${f(y - r)} ${f(x - r)} ${f(y - k)} ${f(x - r)} ${f(y)} c h `; };

/** el nombre en un renglón si cabe grande; si no, en los dos renglones más parejos */
export function renglones(t, max) {
  for (let tam = 14; tam >= 12; tam -= .5) if (ancho(t, "carta", tam) <= max) return { tam, r: [t] };
  const p = t.split(" "); let mejor = null;
  for (let i = 1; i < p.length; i++) { const r = [p.slice(0, i).join(" "), p.slice(i).join(" ")], a = Math.max(...r.map((x) => ancho(x, "carta", 1))); if (!mejor || a < mejor.a) mejor = { a, r }; }
  return { tam: Math.min(11.5, max / mejor.a), r: mejor.r };
}

function tabla(cartas, x0, rotulo) {
  const W = (HOJA[0] - 2 * ORILLA - MEDIO) / 4 / 2, arriba = HOJA[1] - ORILLA - CABEZA, base = ORILLA + PIE, H = (arriba - base) / 4, m = 2.6, aw = W - 2 * m, ah = aw * 1.25; let s = "";
  s += `${VINO} rg ` + texto(APP, x0, arriba + 9, 16, "titulo") + `${TINTA} rg ` + texto(rotulo, x0 + 4 * W, arriba + 9, 12.5, "carta", 1) + texto(`${DIRECCION} · ${CREDITO}`, x0 + 2 * W, ORILLA, 8.5, "carta", .5);
  cartas.forEach((n, i) => {
    const x = x0 + (i % 4) * W, y = arriba - ((i >> 2) + 1) * H, ay = y + H - m - ah;
    s += `q ${f(aw)} 0 0 ${f(ah)} ${f(x + m)} ${f(ay)} cm /C${n} Do Q\n`;
    s += `${CREMA} rg ${VINO} RG .9 w ` + redondel(x + m + 11.5, y + H - m - 11.5, 9.4) + `B ${VINO} rg ` + texto(String(n), x + m + 11.5, y + H - m - 16, 13, "carta", .5);
    const q = renglones(nombre(n), W - 6), alto = ay - y, cap = q.tam * .7, paso = q.tam * .92, y1 = y + (alto + cap + (q.r.length - 1) * paso) / 2 - cap - .2;
    s += `${TINTA} rg `; q.r.forEach((t, k) => { s += texto(t, x + W / 2, y1 - k * paso, q.tam, "carta", .5); });
  });
  s += `${VINO} RG .8 w `; for (let i = 1; i < 4; i++) s += `${f(x0 + i * W)} ${f(base)} m ${f(x0 + i * W)} ${f(arriba)} l ${f(x0)} ${f(base + i * H)} m ${f(x0 + 4 * W)} ${f(base + i * H)} l `;
  return s + `S 1.8 w ${f(x0)} ${f(base)} ${f(4 * W)} ${f(4 * H)} re S\n`;
}

/** tablas: listas de 16 números. pide(ruta) devuelve los bytes de un archivo de la app. avisa(0..1) */
export async function hacerPDF(tablas, clave, pide, avisa = () => {}) {
  const partes = [], inicio = []; let largo = 0, num = 0;
  const pon = (x) => { const b = typeof x === "string" ? latin(x) : x; partes.push(b); largo += b.length; };
  const aparta = () => ++num, objeto = (n, cab, flujo) => { inicio[n] = largo; pon(`${n} 0 obj\n${cab}\n`); if (flujo) { pon("stream\n"); pon(flujo); pon("\nendstream\n"); } pon("endobj\n"); };
  pon("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
  const catalogo = aparta(), arbol = aparta(), info = aparta(), hojas = [];
  const letras = {}; for (const [k, base] of [["carta", "LotCarta"], ["titulo", "LotTitulo"]]) {
    const a = ANCHOS[k], ttf = await pide(`fuentes/${k}.ttf`), nf = aparta(), nd = aparta(), ns = aparta(); letras[k] = nf;
    objeto(ns, `<< /Length ${ttf.length} /Length1 ${ttf.length} >>`, ttf);
    objeto(nd, `<< /Type /FontDescriptor /FontName /${base} /Flags 32 /FontBBox [${a.caja.join(" ")}] /ItalicAngle 0 /Ascent ${a.sube} /Descent ${a.baja} /CapHeight ${a.mayus} /StemV 100 /FontFile2 ${ns} 0 R >>`);
    objeto(nf, `<< /Type /Font /Subtype /TrueType /BaseFont /${base} /FirstChar 32 /LastChar 255 /Widths [${a.anchos.join(" ")}] /Encoding /WinAnsiEncoding /FontDescriptor ${nd} 0 R >>`);
  }
  const usadas = [...new Set(tablas.flat())].sort((a, b) => a - b), dibujo = {};
  for (const [i, n] of usadas.entries()) {
    const j = await pide(`impresion/${n}.jpg`); if (j[0] !== 0xFF || j[1] !== 0xD8) throw new Error("La figura " + n + " no llegó completa");
    dibujo[n] = aparta(); objeto(dibujo[n], `<< /Type /XObject /Subtype /Image /Width 560 /Height 700 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${j.length} >>`, j); avisa((i + 1) / usadas.length * .8);
  }
  const W = (HOJA[0] - 2 * ORILLA - MEDIO) / 2, total = Math.ceil(tablas.length / 2);
  for (let h = 0; h < total; h++) {
    let s = ""; const par = [h * 2, h * 2 + 1].filter((k) => k < tablas.length);
    par.forEach((k, l) => { s += tabla(tablas[k], ORILLA + l * (W + MEDIO), `Tabla ${clave} · ${k + 1}`); });
    s += `.72 .72 .76 RG .7 w [5 5] 0 d ${HOJA[0] / 2} 12 m ${HOJA[0] / 2} ${HOJA[1] - 12} l S\n`;
    const nc = aparta(), np = aparta(), b = latin(s), figs = [...new Set(par.flatMap((k) => tablas[k]))];
    objeto(nc, `<< /Length ${b.length} >>`, b);
    objeto(np, `<< /Type /Page /Parent ${arbol} 0 R /MediaBox [0 0 ${HOJA.join(" ")}] /Contents ${nc} 0 R /Resources << /Font << /F1 ${letras.carta} 0 R /F2 ${letras.titulo} 0 R >> /XObject << ${figs.map((n) => `/C${n} ${dibujo[n]} 0 R`).join(" ")} >> >> >>`);
    hojas.push(np); if (h % 10 === 9) { avisa(.8 + .2 * h / total); await new Promise((r) => setTimeout(r)); }
  }
  objeto(arbol, `<< /Type /Pages /Count ${hojas.length} /Kids [${hojas.map((n) => n + " 0 R").join(" ")}] >>`);
  objeto(catalogo, `<< /Type /Catalog /Pages ${arbol} 0 R /Lang (es-MX) /ViewerPreferences << /DisplayDocTitle true >> >>`);
  objeto(info, `<< /Title (${escapa(APP + " · tablas " + clave)}) /Producer (${escapa(APP)}) >>`);
  const xref = largo; pon(`xref\n0 ${num + 1}\n0000000000 65535 f \n`); for (let n = 1; n <= num; n++) pon(String(inicio[n]).padStart(10, "0") + " 00000 n \n");
  pon(`trailer\n<< /Size ${num + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`); avisa(1);
  return new Blob(partes, { type: "application/pdf" });
}
