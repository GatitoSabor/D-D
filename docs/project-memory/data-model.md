# Modelo de datos

Modelos Zod v1: `Room`, `Scene`, `Token` y `DiceRoll`.

`Scene` contiene `gridSize`, `showGrid` y `tokens`. `Token` contiene `id`, `name`, `x`, `y`, `size` y `color`; `x` e `y` están en el espacio lógico del tablero.

El sobre persistido es `{ version: 1, room }`, validado al hidratar desde `localStorage` bajo la clave `mesa-2d-v1`.

[ASSUMPTION] La versión inicial de persistencia es `1` y no contiene secretos, credenciales ni mapas locales.
