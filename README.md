# Lotería fin de año

> La lotería se mudó a https://creativedition.github.io/loteriasm/findeanio/ (repositorio loteriasm). Esta página solo enseña el aviso. El juego completo de antes está en el historial, cambio `8d1387a`.

Página web para jugar lotería con 54 cartas de fin de año. Creado por Creativedition y Navi.

- **Cantar:** revuelve las 54 cartas y las dice una por una, con los segundos de silencio que se elijan. Tiene Iniciar, Pausa y ¡Ya ganaron!, que enseña las que faltaron y revisa la tabla ganadora con su clave.
- **Mi tabla:** tabla virtual con su propio código de 5 letras, 12 fichas para apuntar en 11 colores (`js/fichas.js`) y botón ¡Lotería!, que enseña el código para que quien canta la revise.
- **Imprimir:** arma de 2 a 50 hojas carta (4 a 100 tablas de 4x4), sin figuras repetidas en la tabla ni tablas iguales, en un PDF listo para imprimir.
- **Compartir:** invitación con imagen (`invitacion.jpg`) y, en Mi tabla, la imagen "¡Gané la lotería!" (`js/compartir.js`). El crédito y la dirección salen también al pie de cada tabla impresa (`js/config.js`).
- No pide registro ni tiene servidor. La partida y las últimas tablas se guardan en el celular de cada quien. Funciona sin internet después de abrirla una vez.
- Es una página sin paso de compilación: basta con servir esta carpeta.
- Nombre, crédito, lista de cartas y límites: `js/config.js`. Partida: `js/partida.js`. Voz: `js/voz.js`. PDF: `js/pdf.js`.
- `js/tablas.js` no se debe cambiar: con la clave impresa vuelve a formar la misma tabla para revisarla.
- Al publicar cambios: subir todos los `?v=` y el número de `sw.js`. Si cambian figuras o voces, subir también `?r=` en `js/voz.js` y `sw.js`.

Las figuras son originales. De terceros: las letras de `fuentes/` (Limelight y Barlow Condensed, licencia OFL). La voz se hizo con SVOX Pico (Apache 2.0).
