# Modelo de datos

Modelos Zod v1: `Room`, `Scene`, `Token` y `DiceRoll`.

`Scene` contiene `gridSize`, `showGrid` y `tokens`. `Token` contiene `id`, `name`, `x`, `y`, `size`, `color` y `marked`; `x` e `y` están en el espacio lógico del tablero. `marked` usa el valor por defecto `false` al hidratar datos locales anteriores.

Las tiradas usan `DiceRoll` local: fórmula normalizada, dados individuales, modificador y total. El historial de interfaz conserva las 8 tiradas más recientes y no se persiste.

El sobre persistido es `{ version: 1, room }`, validado al hidratar desde `localStorage` bajo la clave `mesa-2d-v1`.

El contrato remoto inicial (`supabase/schema.sql`) usa `table_rooms`, `table_members`, `table_scenes` y `table_tokens`. La escena y las fichas se normalizan para aplicar permisos por fila; aún no sustituyen el estado local hasta validar una instancia real de Supabase.

[ASSUMPTION] La versión inicial de persistencia es `1` y no contiene secretos, credenciales ni mapas locales.
