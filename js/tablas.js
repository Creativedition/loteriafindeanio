// Arma las tablas. Con la misma clave (4 letras) salen siempre las mismas, así la app puede revisar una tabla ya impresa.
import { CARTAS } from "./config.js?v=19";
const LETRAS = "ACDEFGHJKMNPRTUVWXY3479"; // sin las que se confunden: O 0, I 1 L, S 5, B 8, Z 2, Q 6
export const TOPE = 100, IGUALES = 9; // dos tablas comparten a lo mucho 9 de sus 16 figuras

// La clave de un juego impreso tiene 4 letras; el código de una tabla virtual tiene 5. Así nunca se confunden.
const sorteo = (n) => Array.from(crypto.getRandomValues(new Uint32Array(n)), (x) => LETRAS[x % LETRAS.length]).join("");
export const claveNueva = () => sorteo(4), codigoNuevo = () => sorteo(5);
export const limpiaClave = (t) => String(t).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 5);
const buenas = (t, n) => typeof t === "string" && t.length === n && [...t].every((x) => LETRAS.includes(x));
export const claveBuena = (t) => buenas(t, 4), codigoBueno = (t) => buenas(t, 5);

function azar(clave) { // mismo sorteo en cualquier celular
  let s = 2166136261; for (const x of clave) s = Math.imul(s ^ x.charCodeAt(0), 16777619);
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function revuelve(lista, r = Math.random) { const a = [...lista]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** cuantas tablas de 16 cartas distintas; la tabla k no depende de cuántas se pidan */
export function hacerTablas(clave, cuantas) {
  const r = azar(clave), usos = new Array(CARTAS.length + 1).fill(0), tablas = [], juntos = [];
  while (tablas.length < cuantas) {
    let mejor = null, comun = 99;
    for (let i = 0; i < 40 && comun > IGUALES - 1; i++) {
      // las menos usadas tienen más oportunidad, para que todas las cartas salgan parejo
      const t = CARTAS.map((_, k) => [usos[k + 1] + r() * 2.4, k + 1]).sort((a, b) => a[0] - b[0]).slice(0, 16).map((x) => x[1]);
      const c = juntos.reduce((m, s) => Math.max(m, t.filter((n) => s.has(n)).length), 0);
      if (c < comun) { comun = c; mejor = t; }
    }
    mejor.forEach((n) => usos[n]++); juntos.push(new Set(mejor)); tablas.push(revuelve(mejor, r));
  }
  return tablas;
}

// Número de ganador: sale de la tabla y de la hora, así el celular de quien juega lo comprueba sin internet. Sirve de media hora a una hora.
const RATO = 1800000, numero = (k, r) => { let h = 2166136261; for (const c of `gano ${k} ${r}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return String((h >>> 0) % 9000 + 1000); };
export const paseDe = (k, t = Date.now()) => numero(k, Math.floor(t / RATO));
export const paseBueno = (k, n, t = Date.now()) => [-1, 0, 1].some((d) => numero(k, Math.floor(t / RATO) + d) === String(n).trim());
