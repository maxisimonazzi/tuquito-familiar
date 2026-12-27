# Diseño de Tuquito y el Familiar

La historia y las mecánicas comparten una idea. La luz permite encontrar a Luz y también delata a Tuquito. En cada cruce conviene decidir si seguir juntando azúcar, ganar velocidad por un tramo vacío o cambiar de rumbo a oscuras.

## Reglas de la partida

- Tuquito sigue avanzando hasta que encuentra una pared. Si pedís un giro antes de llegar al cruce, queda pendiente hasta que puede tomarlo. Los caminos admiten cuatro direcciones, aunque el dibujo del terreno tenga perspectiva.
- Tuquito avanza unas 7,58 casillas por segundo en un pasillo vacío. Al encadenar terrones baja a unas 6,2 por las pausas al comer. Es posible ganar distancia si volvés por un tramo despejado.
- Cada terrón vale 10 puntos. Con la luz encendida también suma una carga, hasta seis. La luz se amplía con la carga. Afuera del halo queda suficiente detalle para orientarse. Al quedar doce terrones o menos, brillan para facilitar la búsqueda.
- **Apagón.** Con seis cargas, Espacio apaga a Tuquito durante 1,5 segundos. El Familiar sigue la trayectoria que esperaba en el momento del apagón. Conviene doblar después de apagar la luz. El contacto sigue costando una vida y el azúcar que comés a oscuras suma puntos sin recargar.
- **Facón con cruz.** Hay tres por mapa. Cada uno suma 50 puntos, termina el apagón, espanta al Familiar y da cuatro segundos de protección. Si lo tocás durante ese tiempo, seguís de largo sin ganar puntos. Los facones son opcionales para abrir la salida.
- **Salida.** El último terrón habilita el camino hacia la puerta. La persecución sigue hasta que Tuquito cruza. Cada capítulo arranca con tres vidas. Tras un choque se conservan los puntos, los terrones recogidos y la carga del apagón. Los personajes vuelven a sus posiciones y esperan una nueva pulsación o un nuevo gesto para arrancar.

## Campaña

Los cuatro laberintos son fijos. El puntaje máximo incluye los tres facones de cada capítulo. Las velocidades del Familiar se expresan en casillas por segundo durante la persecución normal. A mucha distancia acelera para volver a acercarse.

| Capítulo | Terrones | Máximo | Velocidad base | Comportamiento y salida |
| --- | ---: | ---: | ---: | --- |
| El cañaveral | 240 | 2.550 | 7,40 | Sigue el rastro. Portón del ingenio arriba a la derecha. |
| El ingenio | 248 | 2.630 | 7,46 | Intenta interceptarte en los cruces. Puerta entre las calderas arriba a la izquierda. |
| Las Yungas | 244 | 2.590 | 7,52 | Anticipa giros. Arco de piedra en la parte superior. |
| Casa Histórica | 258 | 2.730 | 7,70 | Combina persecución y anticipación. Entrada entre las banderas. |

El guardado conserva el mejor resultado de cada capítulo. La suma máxima es de 10.500 puntos. Un capítulo se registra al cruzar la salida. Si cerrás el navegador en mitad de un mapa, volvés a empezar ese mapa.

## La noche eterna

Al terminar la campaña se habilita el modo sin fin. Arranca con tres vidas para toda la partida y acumula puntos entre rondas. Los escenarios rotan en el mismo orden que la historia. Cada laberinto se construye a partir de la semilla de la partida y el número de ronda.

La velocidad base del Familiar empieza en 7,40 y aumenta 0,05 por ronda hasta llegar a 7,70 en la séptima. En la primera ronda sigue tu rastro. En la segunda y la tercera intenta interceptarte. En la cuarta y la quinta anticipa giros. Desde la sexta combina las tres estrategias. El récord queda guardado entre partidas.

## Relato completo, incluido el final

El 8 de julio, Tuquito y su hermanita Luz se buscan entre las cañas con una seña de luz. **Dos cortitas. Una larga.** Esa noche vuelve a silbar el ingenio, parado desde hace treinta años. Luz desaparece y le contesta desde un terrón.

1. **El cañaveral.** Bajo el puente, Tuquito oye la cadena antes de ver al Familiar. Sobrevive al apagarse y recuerda lo que decía su abuelo sobre la cruz del facón. Cada terrón suelta una luz y la última abre el portón.
2. **El ingenio.** El relato del abuelo habla de un pacto del patrón que costaba una vida por zafra. Hay un farol por cada persona que nunca volvió. Al abrirse, las luces vuelan a San Javier. Ninguna responde a la seña.
3. **Las Yungas.** Bajo la lluvia, el Familiar se anticipa a Tuquito. Desde el mirador se distingue la respuesta de Luz en un patio de la ciudad.
4. **Casa Histórica.** Ya es 9 de julio. El último farol cuelga de la cadena del Familiar. Al encontrar a Luz, el jugador hace la seña. Esta vez contestan todas las luces y la cadena se rompe. El Familiar corre libre hacia el cerro. Al amanecer, los hermanos aprenden a esperar un poquito más por las otras luces que vuelven a casa.

La escena final espera una acción del jugador para responderle a Luz. En la reproducción del relato desde el menú, la respuesta avanza sola. El guion completo, los tiempos y las señales de sonido están en [historia.js](../src/historia.js).

## Créditos

Después del epílogo, los créditos vuelven al puente, al ingenio y al amanecer. La música se apaga y quedan las luces de los hermanos. Hacen la seña y, tras una pausa, una luz lejana les contesta. La secuencia dura 19 segundos. Al terminar o saltarla, aparece el puntaje final con las opciones de volver a la portada o jugar La noche eterna.

El botón **Créditos** de la portada permite ver la misma secuencia en cualquier momento y vuelve al menú sin modificar el progreso. También se incluye al reproducir el relato completo. Usá P para pausar o Esc para saltar.
