// Service worker de Lotería fin de año.
// La página se pide siempre nueva a internet (la copia es para cuando no hay). Figuras, voces y letras cambian casi nunca: salen de la copia.
// Las otras apps de este sitio comparten el mismo almacén: aquí solo se tocan las copias que empiezan con PREFIJO.
const PREFIJO = "loteria-fin-de-anio-";
const CACHE = PREFIJO + "pagina-19"; // súbelo junto con los ?v= de index.html
const R = "1", COSAS = PREFIJO + "cosas-" + R;
const NUEVAS = { "./cartas/10.svg": "1-2", "./impresion/10.jpg": "1-2" }, rec = (u) => `${u}?r=${NUEVAS[u] || R}`; // igual que NUEVAS de js/voz.js
const V = "?v=" + CACHE.split("-").pop(), nums = Array.from({ length: 54 }, (_, i) => i + 1);
const PAGINA = ["./", "./manifest.webmanifest", "./icono-192.png" + V, "./invitacion.jpg" + V, "./css/estilos.css" + V, ...["app", "config", "guardado", "voz", "partida", "tablas", "fichas", "mitabla", "compartir", "pdf", "anchos", "instalar"].map((x) => `./js/${x}.js${V}`), ...["barlow600.woff2", "barlow700.woff2", "limelight.woff2"].map((x) => "./fuentes/" + x)];
const FIJAS = ["./cartas/dorso.svg?r=" + R, "./voz/corre.mp3?r=" + R, ...nums.flatMap((n) => [rec(`./cartas/${n}.svg`), rec(`./voz/${n}.mp3`)]), ...nums.map((n) => rec(`./impresion/${n}.jpg`)), "./fuentes/carta.ttf?r=" + R, "./fuentes/titulo.ttf?r=" + R];

async function llenar() { // de poquitos, y solo lo que falte
  const c = await caches.open(COSAS), faltan = []; for (const u of FIJAS) if (!(await c.match(u))) faltan.push(u);
  await Promise.all(Array.from({ length: 6 }, async () => { while (faltan.length) { const u = faltan.shift(); const r = await fetch(u); if (r.status === 200) await c.put(u, r); } }));
}
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PAGINA.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE && k !== COSAS).map((k) => caches.delete(k)))).then(() => caches.open(COSAS)).then((c) => Promise.all(Object.keys(NUEVAS).map((u) => c.delete(`${u}?r=${R}`)))).then(() => self.clients.claim())); });
self.addEventListener("message", (e) => { if (e.data === "llenar") e.waitUntil(llenar().then(() => e.source?.postMessage("completa"), () => {})); });

self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET" || req.headers.has("range")) return;
  const u = new URL(req.url); if (u.origin !== self.location.origin) return;
  e.respondWith((async () => {
    const fija = u.searchParams.has("r"), c = await caches.open(fija ? COSAS : CACHE);
    if (fija) { const ya = await c.match(req); if (ya) return ya; }
    try { const res = await fetch(req); if (res.status === 200) e.waitUntil(c.put(req, res.clone()).catch(() => {})); return res; }
    catch (err) { const r = (await c.match(req)) || (req.mode === "navigate" && (await c.match("./"))); if (r) return r; throw err; }
  })());
});
