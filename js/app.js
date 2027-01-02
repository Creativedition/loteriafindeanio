import { ESPERA, HOJAS, CARTAS, APP, nombre, SALIDA } from "./config.js?v=18";
import { leer, guardar } from "./guardado.js?v=18";
import { Partida } from "./partida.js?v=18";
import { decir, despertar, vozCelular, otraVez, preparar, RECURSO } from "./voz.js?v=18";
import { hacerTablas, claveNueva, limpiaClave, claveBuena, codigoBueno, paseDe } from "./tablas.js?v=18";
import { invitar, preparaInvitacion } from "./compartir.js?v=18";
import { armarMiTabla, yaGano } from "./mitabla.js?v=18";

const $ = (s) => document.querySelector(s), el = (t, p = {}, ...h) => { const n = Object.assign(document.createElement(t), p); n.append(...h); return n; };
const dibujo = (n) => `cartas/${n || "dorso"}.svg${RECURSO}`, img = (n, alt = "") => el("img", { src: dibujo(n), alt, width: 500, height: 625, loading: "lazy", decoding: "async" });
const segundos = (n) => `${n} ${n === 1 ? "segundo" : "segundos"}`, cuantas = (n, s, p) => `${n} ${n === 1 ? s : p}`;
let borraRecado; function recado(t) { const r = $("#recado"); (document.querySelector("dialog[open]") || document.body).append(r); r.textContent = t; r.classList.add("ve"); clearTimeout(borraRecado); borraRecado = setTimeout(() => r.classList.remove("ve"), 3800); }
document.querySelectorAll("dialog").forEach((d) => { d.addEventListener("click", (e) => { if (e.target.closest("[data-cierra]") || (e.target === d && d.id !== "premio")) d.close(); }); });

// ——— Pestañas ———
let donde = "cantar";
function pestana(k) { donde = k; for (const x of ["cantar", "mia", "tablas"]) { $("#" + x).hidden = x !== k; $("#t-" + x).setAttribute("aria-selected", x === k); } scrollTo(0, 0); if (k === "tablas") partida.pausa(); despierta(); }
$("#t-cantar").onclick = () => pestana("cantar"); $("#t-tablas").onclick = () => pestana("tablas"); $("#t-mia").onclick = () => pestana("mia"); $("#c-ver").onclick = () => pestana("cantar");

// ——— Cantar ———
let puesta = -1, candado = null, canto = leer("canto") === true;
const partida = new Partida(pintar); partida.muda = () => recado("No pude decirla. Revisa el volumen o cambia la voz en Ajustes.");
function pintar() {
  const p = partida, n = p.carta, empezo = p.van > 0;
  if (n !== puesta) {
    const i = $("#foto"), c = $("#carta"); i.src = dibujo(n); $("#numero").hidden = !n; $("#numero").textContent = n || ""; $("#nombre").textContent = n ? nombre(n) : SALIDA;
    if (n && puesta >= 0) { c.classList.remove("entra"); void c.offsetWidth; c.classList.add("entra"); } puesta = n; if (p.orden[p.van]) new Image().src = dibujo(p.orden[p.van]);
    $("#pasadas").replaceChildren(...p.salieron.slice(0, -1).slice(-6).reverse().map((k) => img(k, nombre(k))));
  }
  $("#carta").disabled = !empezo; $("#carta").style.opacity = 1;
  $("#cuenta").textContent = { lista: "54 cartas revueltas, listas para cantarse", abre: "Ahí va la primera carta", canta: `Carta ${p.van} de 54`, espera: `Carta ${p.van} de 54`, pausa: `En pausa · carta ${p.van} de 54`, gano: `Ya ganaron · carta ${p.van} de 54`, fin: "Ya salieron las 54" }[p.fase] + (empezo && p.modo === "llena" ? " · tabla llena" : "");
  $("#modo-inicio").hidden = empezo; $("#pasadas").hidden = !empezo; document.querySelectorAll("[data-modo]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.modo === p.modo)); $(".modo-nota").textContent = p.modo === "llena" ? "Gana quien junte sus 16 cartas." : "Gana quien complete una línea, las 4 esquinas o un cuadrito de 4 en cualquier parte.";
  const b = $("#corre"), t = p.corre ? "Pausa" : empezo ? "Seguir" : "Iniciar"; b.hidden = p.fase === "fin"; b.querySelector("span").textContent = t; b.querySelector("use").setAttribute("href", p.corre ? "#i-pausa" : "#i-inicio");
  $("#ganaron").hidden = !empezo; $("#ganaron").textContent = p.fase === "gano" ? "Ver lo que faltó" : p.fase === "fin" ? "Ver las cartas" : "¡Ya ganaron!"; $("#de-nuevo").hidden = !empezo || p.corre;
  document.querySelectorAll("[data-espera]").forEach((q) => { q.querySelector("b").textContent = segundos(p.espera); q.querySelector("[data-menos]").disabled = p.espera <= ESPERA.min; q.querySelector("[data-mas]").disabled = p.espera >= ESPERA.max; });
  // quien canta también juega en este celular: puede iniciar, pausar y seguir desde Mi tabla. En los que nunca han cantado la barra va hasta abajo y pregunta antes
  if (p.corre && !canto) { canto = true; guardar("canto", true); } const arriba = canto || empezo; $("#cantando").classList.toggle("abajito", !arriba); $("#mia").classList.toggle("con-barra", arriba);
  $("#cantando b").textContent = p.fase === "fin" ? "Ya salieron las 54" : n ? `${p.corre ? "" : "En pausa · "}${n}. ${nombre(n)}` : p.corre ? SALIDA : arriba ? "Lista para cantar" : "¿Este celular va a cantar?"; $("#c-corre").hidden = p.fase === "fin"; $("#c-corre span").textContent = t; $("#c-corre use").setAttribute("href", p.corre ? "#i-pausa" : "#i-inicio");
  despierta(); if (p.corre) requestAnimationFrame(barra); else ponBarra();
}
const ponBarra = () => { $("#avance i").style.transform = `scaleX(${partida.avance})`; }; let andando = false;
function barra() { if (andando) return; andando = true; const paso = () => { ponBarra(); if (partida.corre) requestAnimationFrame(paso); else andando = false; }; paso(); }
const corre = () => (partida.corre ? partida.pausa() : partida.sigue()); $("#corre").onclick = corre;
$("#c-corre").onclick = () => { if (canto || partida.van) corre(); else $("#cantas").showModal(); }; $("#cantas-si").onclick = () => { $("#cantas").close(); partida.sigue(); scrollTo(0, 0); };
$("#carta").onclick = () => partida.repite();
$("#ganaron").onclick = () => { if (partida.fase !== "fin") partida.ganaron(); premio(); };
const otra = () => { $("#premio").close(); partida.nueva(); }; $("#de-nuevo").onclick = otra; $("#otra").onclick = otra;
document.querySelectorAll("[data-espera]").forEach((q) => { q.querySelector("[data-menos]").onclick = () => partida.ponEspera(partida.espera - 1); q.querySelector("[data-mas]").onclick = () => partida.ponEspera(partida.espera + 1); });

document.querySelectorAll("[data-modo]").forEach((b) => { b.onclick = () => { partida.ponModo(b.dataset.modo); if ($("#r-dice").textContent) $("#ver-revisa").requestSubmit(); }; });

// pantalla prendida mientras canta o mientras juegan con su tabla; si salen de la página se pausa para que nadie pierda cartas
let pidiendo = false;
async function despierta() {
  const si = () => !document.hidden && (partida.corre || donde === "mia");
  try { if (si() && !candado && !pidiendo && navigator.wakeLock) { pidiendo = true; const c = await navigator.wakeLock.request("screen"); c.addEventListener("release", () => { if (candado === c) candado = null; }); candado = c; } } catch {} finally { pidiendo = false; }
  if (!si() && candado) { const c = candado; candado = null; c.release().catch(() => {}); }
}
document.addEventListener("visibilitychange", () => { if (document.hidden && partida.corre) { partida.pausa(); recado("Quedó en pausa porque saliste de la página."); } despierta(); }); addEventListener("pagehide", () => partida.pausa());

// ——— Ya ganaron ———
const vistas = (l) => el("div", { className: "varias" }, ...l.map((n) => el("figure", {}, img(n), el("figcaption", { textContent: `${n}. ${nombre(n)}` }))));
function abre(k) { for (const b of document.querySelectorAll("[data-ver]")) { const v = b.dataset.ver, si = v === k && $("#ver-" + v).hidden; $("#ver-" + v).hidden = !si; b.setAttribute("aria-expanded", si); if (si && v !== "revisa") $("#ver-" + v).replaceChildren(vistas(v === "faltan" ? partida.faltan : [...partida.salieron].reverse())); if (si) $("#ver-" + v).scrollIntoView({ block: "start", behavior: "smooth" }); } }
function premio() {
  const s = partida.van, f = 54 - s; $("#premio-t").textContent = partida.fase === "fin" ? "Se acabaron" : "¡Lotería!"; $("#premio-n").textContent = f ? `Salieron ${cuantas(s, "carta", "cartas")} y faltaron ${f}.` : "Salieron las 54 cartas.";
  $('[data-ver="faltan"]').textContent = `Mostrar las que faltaron (${f})`; $('[data-ver="faltan"]').hidden = !f; $('[data-ver="salieron"]').textContent = `Ver las que salieron (${s})`; $("#seguir").hidden = partida.fase === "fin";
  for (const v of ["faltan", "salieron", "revisa"]) $("#ver-" + v).hidden = true; document.querySelectorAll("[data-ver]").forEach((b) => b.setAttribute("aria-expanded", false)); $("#r-dice").textContent = ""; $("#r-gano").hidden = true; $("#r-tabla").replaceChildren(); $("#r-numero").value = ""; $("#r-clave").value = leer("lote")?.clave || ""; ponNumero(); if (!$("#premio").open) $("#premio").showModal(); $("#premio").scrollTop = 0;
}
document.querySelectorAll("[data-ver]").forEach((b) => { b.onclick = () => abre(b.dataset.ver); });
$("#seguir").onclick = () => { $("#premio").close(); partida.sigue(); };
const esVirtual = () => limpiaClave($("#r-clave").value).length === 5, ponNumero = () => { $("#r-num").hidden = esVirtual(); }; $("#r-clave").oninput = ponNumero; $("#r-clave").onfocus = (e) => e.target.select();
$("#ver-revisa").onsubmit = (e) => {
  e.preventDefault(); const k = limpiaClave($("#r-clave").value), virtual = esVirtual(), n = virtual ? 1 : +$("#r-numero").value, d = $("#r-dice"); d.className = ""; $("#r-gano").hidden = true; $("#r-tabla").replaceChildren();
  if (!(virtual ? codigoBueno(k) : claveBuena(k))) { d.textContent = "Ese código no existe. Revisa las letras."; return; } if (!(Number.isInteger(n) && n >= 1 && n <= 100)) { d.textContent = "El número va del 1 al 100."; return; }
  const t = hacerTablas(k, n)[n - 1], s = new Set(partida.salieron), si = t.map((x) => s.has(x)), hay = si.filter(Boolean).length, lin = (l) => l.every((i) => si[i]), q = [0, 1, 2, 3];
  const filas = q.filter((f) => lin(q.map((c) => f * 4 + c))).length + q.filter((c) => lin(q.map((f) => f * 4 + c))).length + (lin([0, 5, 10, 15]) ? 1 : 0) + (lin([3, 6, 9, 12]) ? 1 : 0), trae = []; if (filas) trae.push(cuantas(filas, "línea", "líneas")); if (lin([0, 3, 12, 15])) trae.push("las 4 esquinas"); const cuadros = [0, 1, 2, 4, 5, 6, 8, 9, 10].filter((i) => lin([i, i + 1, i + 4, i + 5])).length; if (cuadros) trae.push(cuantas(cuadros, "cuadrito", "cuadritos"));
  const llena = partida.modo === "llena", gano = hay === 16 || (!llena && trae.length > 0); d.className = gano ? "gano" : ""; $("#r-gano").hidden = !gano; if (gano) { $("#r-pase").hidden = !virtual; $("#r-pase b").textContent = virtual ? paseDe(k) : ""; $("#r-presumir").onclick = () => miTabla.presume(t, si); if (virtual) yaGano(k); }
  d.textContent = hay === 16 ? "¡Sí ganó! Tabla llena, salieron sus 16." : gano ? `¡Sí ganó! Completó ${trae.length > 1 ? trae.slice(0, -1).join(", ") + " y " + trae.at(-1) : trae[0]}.` : llena ? `Todavía no gana. Para la llena le ${16 - hay === 1 ? "falta 1 carta" : `faltan ${16 - hay} cartas`}.` : `Todavía no gana. Salieron ${hay} de sus 16, sin completar línea, esquinas ni cuadrito.`;
  $("#r-tabla").replaceChildren(...t.map((x, i) => el("figure", { className: si[i] ? "si" : "no" }, img(x, nombre(x)), el("figcaption", { textContent: si[i] ? "Salió" : "No ha salido" })))); document.activeElement?.blur(); d.scrollIntoView({ block: "start", behavior: "smooth" });
};

// ——— Mi tabla ———
const miTabla = armarMiTabla({ imagen: (n) => img(n), puedeRevisar: () => partida.van > 0, recado, revisar: (k) => { if (partida.fase !== "fin") partida.ganaron(); pestana("cantar"); premio(); $("#r-clave").value = k; ponNumero(); abre("revisa"); $("#ver-revisa").requestSubmit(); } });
preparaInvitacion(); $("#invitar").onclick = () => invitar(donde === "mia", recado);
if (location.hash === "#mitabla") pestana("mia");

// ——— Tablas ———
let hojas = Math.min(HOJAS.max, Math.max(HOJAS.min, leer("hojas") || HOJAS.inicial)), hecho = null, trabajando = false; const rango = $("#cuantas"); rango.min = HOJAS.min; rango.max = HOJAS.max;
function ponHojas(n) { hojas = Math.min(HOJAS.max, Math.max(HOJAS.min, n)); guardar("hojas", hojas); const q = $("#hojas"); q.querySelector("b").textContent = `${hojas} hojas`; q.querySelector("span").textContent = `${hojas * 2} tablas`; q.querySelector("[data-menos]").disabled = hojas <= HOJAS.min; q.querySelector("[data-mas]").disabled = hojas >= HOJAS.max; rango.value = hojas; }
$("#hojas [data-menos]").onclick = () => ponHojas(hojas - 1); $("#hojas [data-mas]").onclick = () => ponHojas(hojas + 1); rango.oninput = () => ponHojas(+rango.value);
const pedidos = new Map(), pide = (r) => { if (!pedidos.has(r)) pedidos.set(r, fetch(r + RECURSO).then((x) => { if (!x.ok) throw new Error(r + " " + x.status); return x.arrayBuffer(); }).then((b) => new Uint8Array(b)).catch((e) => { pedidos.delete(r); throw e; })); return pedidos.get(r); };
function verLote(l) { // enseña lo último que se armó
  $("#listo").hidden = !l; if (!l) return; const t = hacerTablas(l.clave, 2); $("#listo-t").textContent = `Tus ${l.hojas * 2} tablas`; $("#listo-n").textContent = `Son ${l.hojas} hojas, clave ${l.clave}. Cada tabla trae su clave y su número para revisarla cuando alguien gane.`;
  $("#muestra").replaceChildren(...t.map((x) => el("div", { className: "tabla" }, ...x.map((n) => el("figure", {}, img(n, nombre(n)))))));
}
async function armar(l) {
  if (hecho?.clave === l.clave && hecho.hojas === l.hojas) return hecho.archivo; if (trabajando) return null; trabajando = true; const b = ["#generar", "#bajar", "#mandar"].map($); b.forEach((x) => { x.disabled = true; }); $("#haciendo").hidden = false; $("#falla").hidden = true; const barra = $("#haciendo i"); barra.style.transform = "scaleX(.02)";
  try {
    const { hacerPDF } = await import("./pdf.js?v=18"), t = hacerTablas(l.clave, l.hojas * 2); if (new Set(t.map((x) => [...x].sort((p, q) => p - q).join())).size !== t.length) throw new Error("tabla repetida");
    await Promise.all([...new Set(t.flat())].map((n) => pide(`impresion/${n}.jpg`)));
    const datos = await hacerPDF(t, l.clave, pide, (a) => { barra.style.transform = `scaleX(${a})`; }); hecho = { ...l, archivo: new File([datos], `Loteria-${l.clave}-${l.hojas * 2}-tablas.pdf`, { type: "application/pdf" }) }; return hecho.archivo;
  } catch (e) { console.warn(e); const f = $("#falla"); f.hidden = false; f.textContent = navigator.onLine === false ? "Sin internet no pude traer las figuras. Conéctate y vuelve a intentar." : "No se pudo armar el PDF. Vuelve a intentar."; return null; }
  finally { trabajando = false; b.forEach((x) => { x.disabled = false; }); $("#haciendo").hidden = true; }
}
$("#generar").onclick = async () => { const l = { clave: claveNueva(), hojas }; if (await armar(l)) { guardar("lote", l); verLote(l); $("#listo").scrollIntoView({ block: "start", behavior: "smooth" }); } };
$("#bajar").onclick = async () => { const a = await armar(leer("lote")); if (!a) return; const u = URL.createObjectURL(a), x = el("a", { href: u, download: a.name }); document.body.append(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); recado("Descargando tu PDF. Búscalo en Descargas."); };
$("#mandar").onclick = async () => { const a = await armar(leer("lote")); if (!a) return; try { await navigator.share({ files: [a], title: APP }); } catch (e) { if (e.name !== "AbortError") recado("Tu celular no dejó compartirlo. Usa Descargar PDF."); } };
try { $("#mandar").hidden = !navigator.canShare?.({ files: [new File(["x"], "x.pdf", { type: "application/pdf" })] }); } catch { $("#mandar").hidden = true; }
ponHojas(hojas); verLote(leer("lote"));

// ——— Ajustes: la versión sale de la dirección con que index.html pidió este archivo ———
const VERSION = +new URL(import.meta.url).searchParams.get("v"); let completa = false;
function pintaVoz() { document.querySelectorAll("[data-voz]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.voz === partida.voz)); $("#voz-nota").textContent = partida.voz === "grabada" ? "Funciona sin internet y suena igual en todos los celulares." : vozCelular() ? "Usa la voz en español de tu celular. Si no contesta, entra la de la app." : "Tu celular no tiene voz en español lista, así que se oye la de la app."; }
document.querySelectorAll("[data-voz]").forEach((b) => { b.onclick = () => { partida.ponVoz(b.dataset.voz); otraVez(); pintaVoz(); }; });
$("#probar").onclick = () => { despertar(); decir(1 + Math.floor(Math.random() * 54), partida.voz); };
$("#abre-ajustes").onclick = async () => {
  if (partida.corre) partida.pausa(); pintaVoz(); const d = $("#ajustes"), nota = $("#hay-nueva"), b = $("#actualizar"); $("#version").textContent = `Versión ${VERSION}`; nota.textContent = "Revisando si hay una más nueva…"; b.hidden = true; b.disabled = false; $("#sin-red").textContent = completa ? "Ya está guardada para usarse sin internet." : ""; if (!d.open) d.showModal();
  try { if (navigator.onLine === false) throw 0; const r = await fetch("./index.html", { cache: "no-store" }), ultima = +/app\.js\?v=(\d+)/.exec(await r.text())[1]; b.hidden = ultima <= VERSION; nota.textContent = b.hidden ? "Tienes la más nueva." : `Ya salió la versión ${ultima}. Tu partida y tus tablas se quedan guardadas.`; }
  catch { nota.textContent = "No pude revisar si hay una más nueva. Checa tu internet."; }
};
$("#actualizar").onclick = async () => { $("#actualizar").disabled = true; $("#hay-nueva").textContent = "Actualizando…"; try { await (await navigator.serviceWorker?.getRegistration())?.update(); } catch {} try { await fetch("./", { cache: "reload" }); } catch {} location.reload(); }; // no borra nada guardado
// ya que cargó todo, se guardan figuras y voces para jugar sin internet
if (navigator.serviceWorker) { navigator.serviceWorker.addEventListener("message", (e) => { if (e.data === "completa") completa = true; }); navigator.serviceWorker.ready.then((r) => setTimeout(() => r.active?.postMessage("llenar"), 2500)).catch(() => {}); }
addEventListener("keydown", (e) => { if (e.key === " " && e.target === document.body && !$("#cantar").hidden && partida.fase !== "fin") { e.preventDefault(); $("#corre").click(); } });
pintar();
