# Recreo

Treinta y dos juegos mentales en español: Reinas, Sudoku, Trazo, Bloques, Autitos, Víbora, Bandejas, Rebote, Grúa, Burbujas, Ladrillos, Rescate, Flechas, Suma, Conecta, Solitario, Buscaminas, Pirámide, Retazos, Mahjong, Frascos, 2048, Palabra y Nonograma. Contra la IA: Carrera, Batalla naval, Letras, Memorice, Puntos y cajas, Reversi, Cuatro en línea y Ajedrez.

- Hasta siete dificultades por juego, de Suave a Leyenda
- Favoritos para dejar a mano los que más juegas
- Récords y rangos propios
- Tema claro y oscuro, más contraste, menos movimiento y control por teclado

## Cómo correrlo

Es un sitio estático, sin dependencias ni compilación. Abre `index.html` o sírvelo con:

    python3 -m http.server

El progreso se guarda solo en el navegador de cada persona.

## Archivos

| Archivo | Contenido |
| --- | --- |
| `engine.js` | Generadores y reglas de los juegos, sin interfaz |
| `bank.js` | Tableros difíciles ya verificados |
| `games.js`, `cards.js` | Interfaz de cada juego |
| `letras.js` | 2048, Palabra y Nonograma |
| `dibujos.js` | Dibujos del Nonograma |
| `lexico.js` | Palabras aceptadas al escribir |
| `comunes.js` | Palabras frecuentes que la IA puede encontrar |
| `vibora.js` | Víbora |
| `autitos.js` | Autitos y sus tableros verificados |
| `arcade.js` | Burbujas, Ladrillos y base común de los juegos de acción |
| `rescate.js` | Rescate, sus tableros verificados y su buscador de soluciones |
| `carrera.js` | Carrera en autos, esquí o agua |
| `batalla.js` | Batalla naval |
| `grua.js` | Grúa |
| `rebote.js` | Rebote y su dibujo 3D |
| `bandejas.js` | Bandejas: generador, buscador de salidas y juego |
| `ia.js` | Reglas y rival de los juegos contra la IA, sin conexión |
| `rivales.js` | Interfaz de los juegos contra la IA |
| `app.js` | Inicio, niveles, progreso, sonido y transiciones |
| `instalar.js`, `manifest.webmanifest` | Guardar en mi dispositivo: instalación nativa o pasos según equipo y navegador |
| `style.css` | Estilos |

## Créditos

Ninguno de estos juegos es creación propia. Recreo es un homenaje personal, con diseño propio.

| Juego | Inspirado en |
| --- | --- |
| Bloques | Tetris, creado por Alekséi Pázhitnov |
| Reinas | Queens, de LinkedIn, de la familia Star Battle |
| Trazo | Zip, de LinkedIn |
| Suma | Sumbreak, de LinkedIn |
| Retazos | Patches, de LinkedIn, emparentado con Shikaku, de Nikoli |
| Sudoku | Puzle clásico, atribuido a Howard Garns y popularizado por Nikoli |
| Flechas | Juegos de despejar flechas, como Arrows: Puzzle Escape |
| Conecta | Juegos de unir puntos, como Flow Free, de la familia Numberlink |
| Buscaminas | Juego clásico, popularizado por Microsoft |
| Solitario y Pirámide | Solitarios tradicionales de naipes |
| Frascos | Juegos de ordenar líquidos, como Water Sort Puzzle |
| 2048 | 2048, de Gabriele Cirulli, basado en 1024 y Threes |
| Víbora | Snake, de Taneli Armanto para Nokia, basado en Blockade |
| Autitos | Rush Hour, de Nob Yoshigahara |
| Bandejas | Coffee Mania |
| Rebote | Helix Jump, de Voodoo |
| Grúa | Tower Bloxx, de Digital Chocolate |
| Burbujas | Puzzle Bobble, de Taito |
| Ladrillos | Breakout, de Atari |
| Rescate | Juegos de reventar bloques, como Toon Blast, de Peak |
| Carrera | Clásicos de carreras, como OutRun, de Sega |
| Batalla naval | Juego tradicional, popularizado como Battleship por Milton Bradley |
| Palabra | Wordle, de Josh Wardle |
| Nonograma | Nonogramas japoneses |
| Cuatro en línea | Connect 4, de Howard Wexler |
| Letras | Boggle, de Allan Turoff |
| Memorice | Juego tradicional |
| Puntos y cajas | La Pipopipette, de Édouard Lucas |
| Reversi | Clásico inglés del siglo XIX |
| Ajedrez | Juego tradicional |
| Mahjong | Mahjong solitario, creado por Brodie Lockard y popularizado como Shanghai |

Los nombres y marcas pertenecen a sus dueños. Recreo no está afiliado a ellos ni cuenta con su respaldo.

La lista de palabras aceptadas en Palabra viene de [an-array-of-spanish-words](https://www.npmjs.com/package/an-array-of-spanish-words), con licencia MIT.

El archivo `comunes.js` es una selección hecha con [wordfreq](https://github.com/rspeer/wordfreq), y se comparte con su licencia, CC BY-SA 4.0.

Las figuras del Ajedrez, las cartas del Memorice y los dibujos del Nonograma, salvo los de 5 por 5, están adaptados de [Material Design Icons](https://pictogrammers.com/library/mdi/), con licencia Apache 2.0.

## Derechos

© 2026 triniswinburn. Todos los derechos reservados sobre el código y el diseño visual. El detalle está en [LICENSE](LICENSE).
