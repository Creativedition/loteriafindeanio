// La lotería se mudó a creativedition.github.io/loteriasm/findeanio/. Aquí solo queda el aviso, con su copia para cuando no hay internet.
// Borra las copias del juego de antes (figuras, voces y página), nunca lo que la gente tiene guardado. No toca las copias de otras apps del sitio.
const PREFIJO = "loteria-fin-de-anio-", CACHE = PREFIJO + "aviso-21";
const LISTA = ["./", "./cartas/dorso.svg?r=1", "./icono-192.png?v=19", "./manifest.webmanifest", "./fuentes/limelight.woff2", "./fuentes/barlow600.woff2", "./fuentes/barlow700.woff2"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(LISTA.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// primero internet; la copia solo si no hay
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(fetch(e.request).catch(async (err) => { const r = await (await caches.open(CACHE)).match(e.request.mode === "navigate" ? "./" : e.request); if (r) return r; throw err; }));
});
