// La tabla virtual: cada celular trae la suya, con su código de 5 letras. Quien canta escribe ese código y la app vuelve a formar la misma tabla.
import { nombre } from "./config.js?v=13";
import { leer, guardar } from "./guardado.js?v=13";
import { hacerTablas, codigoNuevo, codigoBueno, paseBueno } from "./tablas.js?v=13";
import { imagenGane, textoGane, compartir, bajar } from "./compartir.js?v=13";
import { FICHAS, COLORES, tono, srcFicha, fichaElegida, guardaFicha } from "./fichas.js?v=13";

const $ = (s) => document.querySelector(s), el = (t, p = {}, ...h) => { const n = Object.assign(document.createElement(t), p); n.append(...h); return n; };
let codigo = "", cartas = [], marcas = [], gano = false, ficha = fichaElegida(), dibuja = null;
export const codigoMio = () => codigo;
const van = () => marcas.filter(Boolean).length, guarda = () => guardar("mia", { codigo, marcas: marcas.map(Number), gano });
/** quien canta ya revisó esta tabla y sí ganó */
export const yaGano = (k) => { if (k === codigo) { gano = true; guarda(); } };
function pon(k, m, g) { codigo = k; gano = !!g; cartas = hacerTablas(k, 1)[0]; marcas = Array.from({ length: 16 }, (_, i) => !!m?.[i]); guarda(); }

function cuenta() { const n = van(); $("#mia-van").textContent = n ? `${n} de 16` : "Toca una carta para apuntarla"; $("#grita").classList.toggle("llena", n === 16); $("#quitar").disabled = !n; }
function pintaTabla() {
  $("#mia-codigo").textContent = codigo; const t = $("#mia-tabla"); t.replaceChildren(...cartas.map((n, i) => { const b = el("button", { type: "button", className: "casilla" }, dibuja(n), el("span", { textContent: nombre(n) }), el("img", { className: "puesta", alt: "", src: srcFicha(ficha.tipo, ficha.color), draggable: false })); // cada ficha cae un poco chueca, siempre igual en su lugar
    b.style.setProperty("--giro", `${(n * 37 + i * 53) % 50 - 25}deg`); b.style.setProperty("--x", `${(n * 13 + i * 7) % 9 - 4}%`); b.style.setProperty("--y", `${(n * 5 + i * 11) % 9 - 4}%`); b.setAttribute("aria-label", nombre(n)); b.setAttribute("aria-pressed", marcas[i]); b.onclick = () => { marcas[i] = !marcas[i]; b.setAttribute("aria-pressed", marcas[i]); if (!van()) gano = false; guarda(); cuenta(); try { navigator.vibrate?.(12); } catch {} }; return b; })); cuenta();
}
function pintaFichas() {
  const f = srcFicha(ficha.tipo, ficha.color); $("#mi-ficha").src = f; document.querySelectorAll(".puesta").forEach((i) => { i.src = f; });
  $("#disenos").replaceChildren(...Object.entries(FICHAS).map(([k, t]) => { const b = el("button", { type: "button", onclick: () => elige({ tipo: k }, "#disenos") }, el("img", { src: srcFicha(k, ficha.color), alt: "" }), t); b.dataset.k = k; b.setAttribute("aria-pressed", k === ficha.tipo); return b; }));
  $("#colores").replaceChildren(...Object.entries(COLORES).map(([k, [t]]) => { const b = el("button", { type: "button", onclick: () => elige({ color: k }, "#colores") }, el("i"), t); b.dataset.k = k; b.firstChild.style.background = tono(ficha.tipo, k); b.setAttribute("aria-pressed", k === ficha.color); return b; }));
}
function elige(q, donde) { ficha = { ...ficha, ...q }; guardaFicha(ficha); pintaFichas(); $(`${donde} [data-k="${q.tipo || q.color}"]`).focus({ preventScroll: true }); }
let alSi = null; function pregunta(t, si, f) { if (!van()) { f(); return; } $("#seguro-t").textContent = t; $("#seguro-si").textContent = si; alSi = f; $("#seguro").showModal(); }

/** imagen(n): el dibujo de una carta. revisar(codigo): null si en este celular no se está cantando */
export function armarMiTabla({ imagen, puedeRevisar, revisar, recado }) {
  dibuja = imagen; const g = leer("mia"); pon(...(codigoBueno(g?.codigo) ? [g.codigo, g.marcas, g.gano] : [codigoNuevo()])); pintaTabla(); pintaFichas();
  $("#elegir-ficha").onclick = () => { $("#fichas").showModal(); $("#fichas").scrollTop = 0; };
  $("#seguro-si").onclick = () => { $("#seguro").close(); alSi?.(); };
  $("#grito-otra").onclick = () => { $("#grito").close(); otraPartida(); };
  const otraPartida = $("#quitar").onclick = () => pregunta("¿Empezar otra partida? Se quitan tus fichas y te quedas con tu tabla.", "Sí, empezar otra", () => { marcas = marcas.map(() => false); gano = false; guarda(); pintaTabla(); recado("Tabla limpia para otra partida. ¡Suerte!"); });
  $("#otra-tabla").onclick = () => pregunta("¿Cambiar de tabla? Se quitan tus fichas.", "Sí, cambiarla", () => { pon(codigoNuevo()); pintaTabla(); recado(`Tabla nueva, código ${codigo}.`); });
  $("#grita").onclick = () => { $("#grito-codigo").textContent = codigo; $("#grito-revisar").hidden = !puedeRevisar(); $("#presumir").hidden = !gano; $("#pase").hidden = gano; $("#pase-n").value = ""; $("#pase-dice").textContent = ""; $("#grito-tabla").replaceChildren(...cartas.map((n, i) => el("figure", {}, imagen(n), ...(marcas[i] ? [el("img", { className: "encima", alt: "", src: srcFicha(ficha.tipo, ficha.color) })] : [])))); $("#grito").showModal(); };
  let foto = null, vista = "", vez = 0; const listo = (si) => { $("#gane-compartir").disabled = $("#gane-bajar").disabled = !si; };
  $("#pase").onsubmit = (e) => { e.preventDefault(); const n = $("#pase-n").value.trim(); if (!paseBueno(codigo, n)) { $("#pase-dice").textContent = /^\d{4}$/.test(n) ? "Ese número no es de tu tabla. Pídeselo a quien canta." : "Son 4 números. Te los da quien canta."; return; } yaGano(codigo); $("#presumir").click(); };
  $("#presumir").onclick = () => presume(cartas, marcas);
  const presume = async (cartas, marcas) => {
    const mia = ++vez; $("#grito").close(); $("#gane-foto").hidden = true; listo(false); $("#gane-dice").hidden = false; $("#gane-dice").textContent = "Armando tu imagen…"; $("#gane").showModal();
    try { const f = await imagenGane({ cartas, marcas, ficha: srcFicha(ficha.tipo, ficha.color), figura: (n) => imagen(n).src }); if (mia !== vez) return; foto = f; URL.revokeObjectURL(vista); vista = URL.createObjectURL(f); $("#gane-foto").src = vista; $("#gane-foto").hidden = false; $("#gane-dice").hidden = true; listo(true); }
    catch (e) { console.warn(e); if (mia === vez) $("#gane-dice").textContent = "No se pudo armar la imagen. Cierra y vuelve a intentar."; }
  };
  $("#gane-compartir").onclick = () => compartir(textoGane(), foto, recado); $("#gane-bajar").onclick = () => { bajar(foto); recado("Guardé tu imagen. Búscala en Descargas."); };
  $("#grito-revisar").onclick = () => { $("#grito").close(); revisar(codigo); };
  return { presume };
}
