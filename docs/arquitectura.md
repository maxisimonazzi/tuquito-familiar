# Arquitectura y mantenimiento

## Probar el juego

Abrí [index.html](../index.html) con doble clic o jugá en [GitHub Pages](https://maxisimonazzi.github.io/tuquito-familiar/). La [guía de diseño](diseno.md) cubre las reglas y contiene el final de la historia.

Para trabajar con los fuentes usá Node.js 20 o posterior y npm. Desde la raíz, ejecutá `npm run build` para construir el portátil y `npm test` para verificar el juego. Ambos comandos funcionan sin instalar paquetes. El navegador se usa en una prueba adicional, que se explica más abajo.

## Desde la portada hasta el primer movimiento

[index.html](../index.html) contiene las pantallas y fija el orden de carga. Los archivos de [src](../src/) son scripts clásicos de JavaScript en modo estricto. Comparten variables y funciones para que el juego abra directamente desde el disco. Los estilos están en [estilos.css](../src/estilos.css).

1. [principal.js](../src/principal.js) inicia la precarga de audio, decodifica las imágenes y muestra la portada. `frame()` separa la simulación de la frecuencia de dibujo.
2. [guardado.js](../src/guardado.js) recupera la campaña y el récord de La noche eterna. [interfaz.js](../src/interfaz.js) administra el menú, los capítulos y la ayuda. `screenId` identifica la pantalla. `mode` identifica un panel superpuesto, como la pausa.
3. [historia.js](../src/historia.js) elige las secuencias y coordina el salto a la partida. [cinematicas.js](../src/cinematicas.js) dibuja cada plano, los movimientos y los efectos ambientales.
4. [partida.js](../src/partida.js) llama a `prepareBoard()`. Primero `configure()` calcula el tablero y las distancias. Después `prepare()` pinta el fondo y `reset()` ubica los objetos y personajes.
5. [controles.js](../src/controles.js) traduce las entradas a `requestDir()` y `blackout()`. [juego.js](../src/juego.js) simula el movimiento, las decisiones del Familiar, la recolección y los choques. `game` distingue la espera, la persecución, la captura y la victoria.
6. [escenarios.js](../src/escenarios.js), [iluminacion.js](../src/iluminacion.js) y [personajes.js](../src/personajes.js) dibujan el escenario, la luz y los personajes en Canvas 2D. La simulación trabaja en coordenadas del tablero, independientemente del tamaño de la pantalla.

## Modificar un mapa o la dificultad

[base.js](../src/base.js) define la grilla de 33 × 17 y un paso de 33/4000 segundos. La simulación usa ocho unidades de movimiento por casilla. Las direcciones 0, 1, 2 y 3 equivalen a derecha, abajo, izquierda y arriba. La celda se calcula con `cell(x, y) = x + 33 * y`.

- **Historia.** En [niveles.js](../src/niveles.js), `tiles` enumera casillas transitables. `start`, `lair` y los tres elementos de `shrines` son celdas distintas. `exit` es una columna. Su acceso `cell(exit, 4)` pertenece a `tiles`. El juego agrega el corredor y la puerta en las filas 3 y 2. La última recolección conecta el acceso con el corredor. Verificá la alineación con el dibujo, en especial los ajustes de perspectiva `ax`, `ay` y `door`.
- **La noche eterna.** [generador.js](../src/generador.js) construye un tablero con `sow(semilla, ronda)`. [terreno.js](../src/terreno.js) adapta las ilustraciones a sus pasillos. Para reproducir un defecto, registrá `runSeed` y `round` y usá ambos valores en `sow`. La opción «Repetir recorrido» conserva la semilla.
- **Persecución.** Para entender el balance, leé `runHero()`, `collect()`, `guideDog()`, `runDog()` y `resolve()` en [juego.js](../src/juego.js). `hunt` mide la protección del facón, `hiddenTicks` el apagón y `scent` el recorrido previsto al apagarse. La máscara visual se calcula en `lightField()` por separado.

## Editar el relato y los recursos

Las escenas se componen en tiempo real. El [adelanto](https://maxisimonazzi.github.io/tuquito-familiar/assets/difusion/adelanto.mp4) y las capturas del README son independientes del juego.

- **Relato.** `segments` contiene ocho secuencias, dos por capítulo. Cada plano guarda la clave de imagen, la duración en segundos, el texto, los pares de tiempo y sonido, y un efecto opcional. El plano `signal` tiene duración cero y espera la seña del jugador. Si cambiás el orden de los planos, revisá también `scoreCue()` en [sonido.js](../src/sonido.js).
- **Créditos.** `creditRoll` en [historia.js](../src/historia.js) usa el mismo formato. `creditCall` y `creditReply` sincronizan los sonidos con los destellos de `paintCredits()` en [cinematicas.js](../src/cinematicas.js). Si cambiás las duraciones, verificá que el pasaje `movements.credits` termine antes de la primera seña.
- **Imágenes.** El juego utiliza WebP en [juego](../assets/juego/). El nombre de cada archivo de `escenas/` sin extensión es su clave en `FRAMES`. Las claves de mapas, sprites e interfaz se definen en `mapFiles` de [build.mjs](../scripts/build.mjs). Para editar los personajes, empezá por [sprites](../assets/juego/sprites/). Los originales y el material de producción quedan fuera de Git.
- **Efectos.** Agregá un WAV PCM de 16 bits, mono, a 32 kHz en [efectos](../assets/juego/efectos/). La clave del clip es el nombre sin extensión. En el juego, `chainMotion()` dispara la cadena al acercarse a seis casillas. Para repetirla, el Familiar debe alejarse al menos ocho casillas durante 0,4 segundos y deben pasar 8,5 segundos desde el disparo anterior. `sound()` alterna las tomas y corta la cadena al recoger el facón.
- **Música.** [tuquito.mp3](../assets/juego/musica/tuquito.mp3) contiene los distintos pasajes. `movements` define sus puntos de entrada, salida y repetición. `scoreCue()` elige el pasaje y su volumen. Los dos controles de la pausa actúan por separado sobre música y efectos. El valor 80 reproduce la mezcla de referencia.

## Cómo se arma el HTML portátil

`npm run build` lee los recursos de `assets/juego/` y los fuentes del árbol actual. [build.mjs](../scripts/build.mjs) genera dos archivos.

| Archivo | Uso |
| --- | --- |
| `assets/juego/banco.js` | Permite jugar recién clonado el repo. Incluye el audio y las imágenes cuyos píxeles se leen desde Canvas al abrir con `file://`. Las demás imágenes usan rutas relativas. Está versionado y se regenera a partir de los archivos individuales. |
| `dist/index.html` | Incluye el código, el CSS, el ícono y todos los recursos del juego. Se puede compartir por separado. Se vuelve a crear en cada armado. |

Editá siempre los archivos individuales. Al incorporar otro script, usá en el HTML la misma forma de etiqueta que los actuales y mantené el orden de sus dependencias. Si un dibujo nuevo requiere leer píxeles, revisá el conjunto `pixelAccess` del armado.

La política de seguridad de contenido de la raíz permite cargar scripts y estilos del mismo origen e imágenes locales o incrustadas. En el portátil, el armado calcula las huellas SHA-256 del contenido de cada script y hoja de estilos y solo admite imágenes incrustadas. Si editás los fuentes, regenerá el portátil para que coincidan las huellas.

## Guardado local

| Clave de `localStorage` | Contenido |
| --- | --- |
| `tuquito.historia.v1` | Mejores puntajes por capítulo, transición pendiente, silencio general y epílogo pendiente. Los cuatro capítulos completados habilitan La noche eterna. |
| `tuquito.eterna.record` | Mejor puntaje del modo sin fin. |
| `tuquito.musica.v1` | Activación de la música. |
| `tuquito.volumen.v1` | Valores de `music` y `effects` entre 0 y 100. |

Las claves permiten conservar partidas al actualizar el juego en la misma ubicación. Para comprobar el primer inicio, usá un perfil de navegador aparte. Un capítulo completo suma los puntos de todos los terrones más 50 por cada facón recogido, hasta tres. Si encuentra un puntaje imposible, el juego conserva los capítulos válidos anteriores.

Antes de escribir, el juego vuelve a leer el avance para combinar los mejores puntajes y respetar las transiciones pendientes de otra pestaña. Si el navegador impide leer o escribir, el juego mantiene el avance en memoria durante la sesión y vuelve a intentarlo en el siguiente guardado.

## Verificación

Para probar los controles, instalá Chrome y ejecutá `npm ci`, `npm run build` y `npm run test:ui`. Playwright abre los dos HTML sin conexión, comprueba la política de recursos y verifica que silenciar desde otra pestaña conserve el final pendiente al recargar. Prueba el teclado, el apagón y el foco durante la pausa. Simula uno y dos dedos en cuatro tamaños de pantalla. Después de una captura comprueba que Tuquito espere una nueva pulsación o un nuevo gesto.

`npm test` valida el banco sin escribir, comprueba la sintaxis y ejecuta [juego.test.mjs](../test/juego.test.mjs) con una interfaz simulada. Los [recorridos](../test/recorridos.json) reproducen pares de paso y acción. Las acciones 0 a 3 son direcciones y 4 activa el apagón. Un cambio intencional de mapa, velocidad o comportamiento puede requerir registrar un recorrido nuevo. Comprobá el punto de divergencia antes de reemplazarlo.

Las pruebas de lógica cubren la apertura y el cruce de la salida, el guardado, las cuatro rutas, el apagón, los facones, los recursos del relato y la conectividad de 80 combinaciones de semilla y ronda. Para revisar presentación, audio y controles en un navegador, probá lo siguiente.

1. Abrí tanto la raíz como el portátil sin conexión. Comprobá portada, secuencia del puente, pausa, vuelta al juego y un giro anticipado.
2. Cambiá música y efectos por separado. Recargá la misma página. Probá también silenciar, perder el foco y volver.
3. Verificá que el último terrón abra la salida, que cruzarla guarde el capítulo y que el epílogo espere la seña. Revisá la rotación de los cuatro escenarios en La noche eterna.

## Publicar en GitHub Pages

[El flujo de Actions](../.github/workflows/quality.yml) comprueba el banco antes de compilar. Si modificás un recurso, ejecutá `npm run build` y guardá también los cambios de `assets/juego/banco.js`. Esto mantiene el juego listo para abrir apenas se clona el repositorio.

Git ignora los tres MP4 de `assets/difusion/` (horizontal, reel y WhatsApp). Para renovar el adelanto, subí el horizontal como adjunto de GitHub, reemplazá su URL en el README y actualizá `VIDEO_SHA256` en el flujo de Actions. El flujo descarga el adjunto desde el reproductor y verifica su huella antes de publicarlo.

Cada propuesta de cambios pasa por las pruebas. Al subir a `main`, si pasan, Actions publica únicamente el HTML portátil y el adelanto. Después descarga ambos desde la dirección pública y comprueba que sus huellas SHA-256 coincidan con las del armado. El historial de ejecuciones queda en [Actions](https://github.com/maxisimonazzi/tuquito-familiar/actions/workflows/quality.yml).

La ejecución manual corre las mismas pruebas. Para volver a publicar, elegí `main` y marcá **Publicar en GitHub Pages**.
