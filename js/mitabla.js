// La tabla virtual: cada celular trae la suya, con su código de 5 letras. Quien canta escribe ese código y la app vuelve a formar la misma tabla.
import { nombre } from "./config.js?v=17";
import { leer, guardar } from "./guardado.js?v=17";
import { hacerTablas, codigoNuevo, codigoBueno, paseBueno } from "./tablas.js?v=17";
import { imagenGane, textoGane, compartir, bajar } from "./compartir.js?v=17";
import { FICHAS, COLORES, tono, srcFicha, fichaElegida, guardaFicha } from "./fichas.js?v=17";

const $ = (s) => document.querySelector(s), el = (t, p = {}, ...h) => { const n = Object.assign(document.createElement(t), p); n.append(...h); return n; };
// una o dos tablas por celular. La primera se guarda donde siempre, para que nadie pierda la que ya tenía
let ficha = fichaElegida(), dibuja = null, cuantas = 1, cual = 0; const T = [], LUGAR = ["mia", "mia2"], ID = ["", "2"];
const enJuego = () => T.slice(0, cuantas), van = (t) => t.marcas.filter(Boolean).length, guarda = (t) => guardar(LUGAR[T.indexOf(t)], { codigo: t.codigo, marcas: t.marcas.map(Number), gano: t.gano });
/** quien canta ya revisó esta tabla y sí ganó */
export const yaGano = (k) => { const t = T.find((x) => x.codigo === k); if (t) { t.gano = true; guarda(t); } };
function pon(i, k, m, g) { T[i] = { codigo: k, gano: !!g, cartas: hacerTablas(k, 1)[0], marcas: Array.from({ length: 16 }, (_, c) => !!m?.[c]) }; guarda(T[i]); }
function nuevo() { let k; do k = codigoNuevo(); while (T.some((t) => t.codigo === k)); return k; }

function cuenta() {
  enJuego().forEach((t, i) => { const n = van(t); $("#mia-van" + ID[i]).textContent = n ? `${n} de 16` : cuantas === 1 ? "Toca una carta para apuntarla" : ""; $(`#grita-${i + 1}`).classList.toggle("llena", n === 16); });
  $("#grita").classList.toggle("llena", van(T[0]) === 16); $("#quitar").disabled = !enJuego().some(van);
}
function pintaUna(t, i) {
  $("#mia-codigo" + ID[i]).textContent = t.codigo; $("#mia-tabla" + ID[i]).replaceChildren(...t.cartas.map((n, c) => { const b = el("button", { type: "button", className: "casilla" }, dibuja(n), el("span", { textContent: nombre(n) }), el("img", { className: "puesta", alt: "", src: srcFicha(ficha.tipo, ficha.color), draggable: false })); // cada ficha cae un poco chueca, siempre igual en su lugar
    b.style.setProperty("--giro", `${(n * 37 + c * 53) % 50 - 25}deg`); b.style.setProperty("--x", `${(n * 13 + c * 7) % 9 - 4}%`); b.style.setProperty("--y", `${(n * 5 + c * 11) % 9 - 4}%`); b.setAttribute("aria-label", nombre(n)); b.setAttribute("aria-pressed", t.marcas[c]); b.onclick = () => { t.marcas[c] = !t.marcas[c]; b.setAttribute("aria-pressed", t.marcas[c]); if (!van(t)) t.gano = false; guarda(t); cuenta(); try { navigator.vibrate?.(12); } catch {} }; return b; }));
}
function pintaTabla() {
  const dos = cuantas === 2; $("#mia").classList.toggle("dos", dos); document.querySelectorAll("#mias .una")[1].hidden = !dos; $("#grita").hidden = dos;
  $("#quitar").textContent = dos ? "Limpiar tablas" : "Limpiar tabla"; $("#otra-tabla").textContent = dos ? "Cambiar tablas" : "Cambiar tabla"; $("#dos").textContent = dos ? "Jugar con 1" : "Jugar con 2"; enJuego().forEach(pintaUna); cuenta();
}
function pintaFichas() {
  const f = srcFicha(ficha.tipo, ficha.color); $("#mi-ficha").src = f; document.querySelectorAll(".puesta").forEach((i) => { i.src = f; });
  $("#disenos").replaceChildren(...Object.entries(FICHAS).map(([k, t]) => { const b = el("button", { type: "button", onclick: () => elige({ tipo: k }, "#disenos") }, el("img", { src: srcFicha(k, ficha.color), alt: "" }), t); b.dataset.k = k; b.setAttribute("aria-pressed", k === ficha.tipo); return b; }));
  $("#colores").replaceChildren(...Object.entries(COLORES).map(([k, [t]]) => { const b = el("button", { type: "button", onclick: () => elige({ color: k }, "#colores") }, el("i"), t); b.dataset.k = k; b.firstChild.style.background = tono(ficha.tipo, k); b.setAttribute("aria-pressed", k === ficha.color); return b; }));
}
function elige(q, donde) { ficha = { ...ficha, ...q }; guardaFicha(ficha); pintaFichas(); $(`${donde} [data-k="${q.tipo || q.color}"]`).focus({ preventScroll: true }); }
let alSi = null; function pregunta(t, si, f) { if (!enJuego().some(van)) { f(); return; } $("#seguro-t").textContent = t; $("#seguro-si").textContent = si; alSi = f; $("#seguro").showModal(); }

/** imagen(n): el dibujo de una carta. revisar(codigo): null si en este celular no se está cantando */
export function armarMiTabla({ imagen, puedeRevisar, revisar, recado }) {
  dibuja = imagen; T.length = 0; LUGAR.forEach((l, i) => { const g = leer(l); if (codigoBueno(g?.codigo)) pon(i, g.codigo, g.marcas, g.gano); else if (!i) pon(0, codigoNuevo()); }); cuantas = leer("mias") === 2 && T[1] ? 2 : 1; pintaTabla(); pintaFichas();
  $("#elegir-ficha").onclick = () => { $("#fichas").showModal(); $("#fichas").scrollTop = 0; };
  $("#seguro-si").onclick = () => { $("#seguro").close(); alSi?.(); };
  const limpia = () => { for (const t of T) { t.marcas = t.marcas.map(() => false); t.gano = false; guarda(t); } pintaTabla(); recado(cuantas === 2 ? "Tablas limpias. ¡Suerte!" : "Tabla limpia. ¡Suerte!"); };
  const queda = () => cuantas === 2 ? "Se quitan las fichas de tus 2 tablas y te quedas con las mismas." : "Se quitan tus fichas y te quedas con la misma tabla.";
  $("#quitar").onclick = () => pregunta(`¿${$("#quitar").textContent}? ${queda()}`, "Sí, limpiar", limpia);
  $("#grito-otra").onclick = () => { $("#grito").close(); pregunta(`¿Empezar otra partida? ${queda()}`, "Sí, empezar otra", limpia); };
  $("#otra-tabla").onclick = () => pregunta(cuantas === 2 ? "¿Cambiar tus 2 tablas? Se quitan sus fichas." : "¿Cambiar de tabla? Se quitan tus fichas.", "Sí, cambiar", () => { for (let i = 0; i < cuantas; i++) pon(i, nuevo()); pintaTabla(); recado(cuantas === 2 ? `Tablas nuevas, códigos ${T[0].codigo} y ${T[1].codigo}.` : `Tabla nueva, código ${T[0].codigo}.`); });
  $("#dos").onclick = () => { cuantas = cuantas === 2 ? 1 : 2; if (!T[1]) pon(1, nuevo()); guardar("mias", cuantas); pintaTabla(); if (cuantas === 2) $("#mias").scrollIntoView({ block: "start", behavior: "smooth" }); else { scrollTo(0, 0); if (van(T[1])) recado("Tu segunda tabla queda guardada con sus fichas."); } };
  const grita = (i) => { cual = i; const { codigo, cartas, marcas, gano } = T[i]; $("#grito-codigo").textContent = codigo; $("#grito-revisar").hidden = !puedeRevisar(); $("#presumir").hidden = !gano; $("#pase").hidden = gano; $("#pase-n").value = ""; $("#pase-dice").textContent = ""; $("#grito-tabla").replaceChildren(...cartas.map((n, c) => el("figure", {}, imagen(n), ...(marcas[c] ? [el("img", { className: "encima", alt: "", src: srcFicha(ficha.tipo, ficha.color) })] : [])))); $("#grito").showModal(); };
  $("#grita").onclick = $("#grita-1").onclick = () => grita(0); $("#grita-2").onclick = () => grita(1);
  let foto = null, vista = "", vez = 0; const listo = (si) => { $("#gane-compartir").disabled = $("#gane-bajar").disabled = !si; };
  $("#pase").onsubmit = (e) => { e.preventDefault(); const n = $("#pase-n").value.trim(), { codigo } = T[cual]; if (!paseBueno(codigo, n)) { $("#pase-dice").textContent = /^\d{4}$/.test(n) ? "Ese número no es de tu tabla. Pídeselo a quien canta." : "Son 4 números. Te los da quien canta."; return; } yaGano(codigo); $("#presumir").click(); };
  $("#presumir").onclick = () => presume(T[cual].cartas, T[cual].marcas);
  const presume = async (cartas, marcas) => {
    const mia = ++vez; $("#grito").close(); $("#gane-foto").hidden = true; listo(false); $("#gane-dice").hidden = false; $("#gane-dice").textContent = "Armando tu imagen…"; $("#gane").showModal();
    try { const f = await imagenGane({ cartas, marcas, ficha: srcFicha(ficha.tipo, ficha.color), figura: (n) => imagen(n).src }); if (mia !== vez) return; foto = f; URL.revokeObjectURL(vista); vista = URL.createObjectURL(f); $("#gane-foto").src = vista; $("#gane-foto").hidden = false; $("#gane-dice").hidden = true; listo(true); }
    catch (e) { console.warn(e); if (mia === vez) $("#gane-dice").textContent = "No se pudo armar la imagen. Cierra y vuelve a intentar."; }
  };
  $("#gane-compartir").onclick = () => compartir(textoGane(), foto, recado); $("#gane-bajar").onclick = () => { bajar(foto); recado("Guardé tu imagen. Búscala en Descargas."); };
  $("#grito-revisar").onclick = () => { $("#grito").close(); revisar(T[cual].codigo); };
  return { presume };
}
