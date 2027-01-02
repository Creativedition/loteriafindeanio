// Lo que se cambia seguido, en un solo lugar.
export const APP = "Lotería fin de año";               // nombre de la app (también va en index.html y manifest.webmanifest)
export const CREDITO = "Creado por Creativedition y Navi";
export const DIRECCION = "creativedition.github.io/loteriafindeanio"; // sale en las hojas y en las imágenes para compartir
export const CLAVE = "loteria-fin-de-anio";            // con esto empieza todo lo que se guarda en el celular, para no tocar otras páginas
export const ESPERA = { inicial: 5, min: 1, max: 30 }; // segundos de silencio entre carta y carta
export const HOJAS = { inicial: 4, min: 2, max: 50 };  // cada hoja lleva 2 tablas: mínimo 4 tablas, máximo 100
export const CARTAS = ["Las 12 uvas", "El brindis", "Los fuegos artificiales", "La medianoche", "La maleta", "Los calzones de la suerte", "Las lentejas", "El billete", "La escoba", "El abrazo", "Los propósitos", "El recalentado", "Los tamales", "El ponche", "El confeti", "Los globos", "Las campanadas", "El calendario nuevo", "La vela", "La música", "El baile", "La foto familiar", "El gorro de fiesta", "La corona", "La estrella", "La luna", "El primer amanecer", "El deseo", "La botella", "El pastel", "La piñata", "El reloj", "Las serpentinas", "La buena suerte", "El gimnasio", "El Año Nuevo", "La cena", "La familia", "Los amigos", "La salud", "La prosperidad", "La abundancia", "El amor", "La paz", "La cuenta regresiva", "Los cuetes", "La bengala", "El viaje", "La playa", "El ahorro", "La agenda", "Los mensajes", "La llamada", "La cruda"];
export const SALIDA = "¡Corre y se va corriendo!";   // se grita al iniciar cada partida nueva; su voz es voz/corre.mp3
export const nombre = (n) => n === "corre" ? SALIDA : CARTAS[n - 1];
