// Todo se queda en el celular de cada quien. Las claves empiezan con CLAVE para no tocar nada de otras páginas.
import { CLAVE } from "./config.js?v=12";
export const leer = (k) => { try { return JSON.parse(localStorage.getItem(`${CLAVE}:${k}`)); } catch { return null; } };
export const guardar = (k, v) => { try { localStorage.setItem(`${CLAVE}:${k}`, JSON.stringify(v)); } catch {} };
