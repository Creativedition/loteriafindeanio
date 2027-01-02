// El gritón: revuelve las 54, canta una, espera los segundos elegidos y canta la que sigue.
import { CARTAS, ESPERA } from "./config.js?v=18";
import { leer, guardar } from "./guardado.js?v=18";
import { revuelve } from "./tablas.js?v=18";
import { decir, callar, preparar, despertar } from "./voz.js?v=18";

const TODAS = CARTAS.map((_, i) => i + 1), valida = (p) => p && Array.isArray(p.orden) && p.orden.length === 54 && new Set(p.orden).size === 54 && p.orden.every((n) => TODAS.includes(n)) && p.van >= 0 && p.van <= 54;
const suerte = () => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; };
/** fase: lista | abre (el grito de salida) | canta | espera | pausa | gano | fin */
export class Partida {
  constructor(avisa) {
    this.avisa = avisa; this.espera = Math.min(ESPERA.max, Math.max(ESPERA.min, leer("espera") || ESPERA.inicial)); this.voz = leer("voz") === "celular" ? "celular" : "grabada"; this.modo = leer("modo") === "llena" ? "llena" : "normal";
    const p = leer("partida"); this.nueva(false); if (valida(p) && p.van) { this.orden = p.orden; this.van = p.van; this.falta = p.dicha ? Math.min(this.espera * 1000, p.falta ?? this.espera * 1000) : null; this.fase = p.fase === "gano" ? "gano" : p.van === 54 && p.dicha ? "fin" : "pausa"; }
  }
  get carta() { return this.van ? this.orden[this.van - 1] : 0; }
  get salieron() { return this.orden.slice(0, this.van); }
  get faltan() { return this.orden.slice(this.van).sort((a, b) => a - b); }
  get corre() { return this.fase === "abre" || this.fase === "canta" || this.fase === "espera"; }
  /** de 0 a 1, cuánto lleva la espera */
  get avance() { const t = this.espera * 1000, q = this.fase === "espera" ? this.hasta - performance.now() : this.falta; return q == null || !this.van ? 0 : Math.min(1, Math.max(0, 1 - q / t)); }
  guarda() { guardar("partida", this.van ? { orden: this.orden, van: this.van, fase: this.fase, dicha: this.falta != null || this.fase === "espera" || this.fase === "fin", falta: this.fase === "espera" ? Math.max(0, this.hasta - performance.now()) : this.falta } : null); }
  cambia(f) { this.fase = f; this.guarda(); this.avisa(); }
  nueva(avisar = true) { this.para(); callar(); this.orden = revuelve(TODAS, suerte); this.van = 0; this.falta = null; this.fase = "lista"; if (avisar) { this.guarda(); this.avisa(); } }
  para() { clearTimeout(this.reloj); this.reloj = 0; }
  // falta = milisegundos que quedaban de espera; null = la carta no se acabó de decir
  sigue() { despertar(); if (this.fase === "fin" || this.corre) return; if (!this.van) return this.abre(); if (this.falta == null) return this.canta(); this.aguarda(this.falta); }
  // solo al empezar una partida nueva: primero el grito y luego la primera carta. Si la pausan a medio grito vuelve a quedar lista
  async abre() {
    this.para(); this.falta = null; this.cambia("abre"); preparar(this.orden[0]); const orden = this.orden;
    const r = await decir("corre", this.voz); if (r === false || this.fase !== "abre" || orden !== this.orden) return; this.reloj = setTimeout(() => this.siguiente(), 350);
  }
  siguiente() { if (this.van >= 54) { this.falta = 0; return this.cambia("fin"); } this.van++; this.canta(); }
  async canta() {
    this.para(); this.falta = null; this.cambia("canta"); preparar(this.orden[this.van]); const n = this.van, orden = this.orden;
    const r = await decir(this.carta, this.voz); if (r === false || this.fase !== "canta" || n !== this.van || orden !== this.orden) return;
    if (r === "muda") this.muda?.(); if (this.van >= 54) { this.falta = 0; return this.cambia("fin"); } this.aguarda(this.espera * 1000);
  }
  aguarda(ms) { this.para(); this.falta = null; this.hasta = performance.now() + ms; this.reloj = setTimeout(() => this.siguiente(), ms); this.cambia("espera"); }
  detiene(f) { if (this.corre) { this.falta = this.fase === "espera" ? Math.max(0, this.hasta - performance.now()) : null; this.para(); callar(); } this.cambia(f); }
  pausa() { if (this.corre) this.detiene(this.van ? "pausa" : "lista"); }
  ganaron() { if (this.van) this.detiene("gano"); }
  repite() { if (this.van && !this.corre) { despertar(); decir(this.carta, this.voz); } }
  ponEspera(s) {
    const lleva = this.fase === "espera" ? this.espera * 1000 - (this.hasta - performance.now()) : this.falta != null ? this.espera * 1000 - this.falta : 0;
    this.espera = Math.min(ESPERA.max, Math.max(ESPERA.min, s)); guardar("espera", this.espera); const q = Math.max(0, this.espera * 1000 - lleva);
    if (this.fase === "espera") this.aguarda(q); else { if (this.falta != null && this.fase !== "fin") this.falta = q; this.avisa(); }
  }
  ponModo(m) { this.modo = m; guardar("modo", m); this.avisa(); } // se puede cambiar a media partida: primero línea y luego llena
  ponVoz(v) { this.voz = v; guardar("voz", v); }
}
