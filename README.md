# Tuquito y el Familiar

Aventura de laberintos ambientada en Tucumán. Tuquito sigue el rastro de su hermana Luz a través de cuatro escenarios. Al completar la historia se habilita **La noche eterna**, con mapas nuevos en cada ronda.

## Jugar

Abrí [index.html](index.html) en el navegador. Funciona sin conexión y con doble clic. Mantené `src/`, `assets/juego/` y `LICENSE` junto al HTML. Si querés llevar el juego en un solo archivo, usá la versión portátil que se genera con el comando de abajo.

| Acción | Control |
| --- | --- |
| Moverte y anticipar el próximo giro | Flechas o WASD |
| Apagarte con seis cargas | Espacio |
| Pausar y ajustar música y efectos | P o Esc durante la partida |
| Abrir la ayuda | H |
| Pedir un reinicio | R |
| Silenciar todo | M |
| Activar o desactivar la música | T |
| Alternar pantalla completa | F |
| Recorrer una escena | ← y → para cambiar de plano, P para pausar, Esc para saltar |

En pantalla táctil podés deslizar el dedo o usar la cruceta. El sonido se activa con la primera interacción. Cada terrón suma puntos y, con la luz encendida, recarga el apagón. El último abre la salida. Para completar el capítulo tenés que cruzarla.

El progreso, el récord y el volumen se guardan en el navegador. Si abrís otra copia local, cambiás de ruta o usás otro perfil, el navegador puede mostrar una partida nueva. Seguí usando la misma dirección para conservar el avance.

## Trabajar en el proyecto

La versión actual se construye íntegramente con los archivos de este repositorio. Para jugar alcanza con el navegador. Para generar el archivo portátil y ejecutar las pruebas se usa **Node.js 20 o posterior** con npm. Ambos comandos funcionan sin instalar paquetes.

```sh
npm run build
npm test
```

- Editá `index.html` y `src/` y recargá la página para probar los cambios.
- Después de modificar recursos, ejecutá `npm run build`. Actualiza `assets/juego/banco.js` y arma `dist/index.html`, que podés copiar y abrir por separado.
- Guardá en Git los cambios de los fuentes, los recursos y el banco generado si cambió. Git ignora `dist/`. Las versiones anteriores se consultan en el historial.
- `npm test` comprueba el armado, el banco y las reglas del juego sin regenerar archivos. Las pruebas incluyen recorridos completos de los cuatro capítulos.

## Dónde empezar

| Si querés… | Abrí |
| --- | --- |
| Entender la historia, las reglas y la dificultad | [Diseño del juego](docs/diseno.md) |
| Ubicar una función, modificar un mapa, agregar una imagen o probar el juego | [Arquitectura y mantenimiento](docs/arquitectura.md) |
| Consultar las ilustraciones y el sonido que carga el navegador | [Recursos del juego](assets/juego/) |
| Recuperar las ilustraciones en PNG y el audio original | [Originales](assets/originales/) |
| Revisar bocetos, otras tomas, modelos de Blender y videos de desarrollo | [Archivo de producción](assets/archivo/) |
| Ver el adelanto de 69 segundos | [Adelanto en MP4](assets/difusion/adelanto.mp4) |

## Licencia y distribución

Tuquito y el Familiar se distribuye bajo la [licencia MIT](LICENSE). Conservá el aviso de autoría y la licencia en las copias o porciones sustanciales del juego que redistribuyas.

Para compartir el juego con jugadores alcanza con `dist/index.html`. Incluye la licencia, el código y los recursos jugables. Los originales, el archivo de producción y el historial de Git quedan fuera de esa distribución.
