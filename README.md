# Recreo

Doce juegos mentales en español: Reinas, Sudoku, Trazo, Bloques, Flechas, Suma, Conecta, Solitario, Buscaminas, Pirámide, Retazos y Mahjong.

- Siete dificultades por juego, de Suave a Leyenda
- Récords y rangos propios, y una mezcla de tres juegos por día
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
| `app.js` | Inicio, niveles, progreso, sonido y transiciones |
| `style.css` | Estilos |
