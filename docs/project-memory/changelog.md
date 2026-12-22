# Cambios

## Capa 1 — Completada (2026-12-22)

- Inicializada la base React + TypeScript + Vite.
- Añadidas herramientas de lint, formato y pruebas.
- Creada pantalla inicial local y documentación persistente.
- Verificados build, lint, formato, prueba unitaria y prueba E2E.

## Capa 2 — Completada (2026-12-22)

- Integrado PixiJS v8 y tablero local con mapa, cuadrícula, fichas, efectos y HUD como capas visuales separadas.
- Añadidos paneo, zoom por rueda, restablecimiento de vista y cuadrícula configurable.
- Añadida carga local de PNG, JPG y WebP sin backend.
- Aislado el renderizador para que los controles sigan visibles ante un fallo de PixiJS.

## Capa 3 — Completada (2026-12-22)

- Añadida ficha de ejemplo y controles para crear, seleccionar, escalar y borrar fichas.
- Implementado arrastre de fichas en el espacio lógico del tablero.
- Corregido el desmontaje durante inicialización que impedía abrir el tablero en React Strict Mode.
- Corregida la carga del mapa local tras inicializar la escena PixiJS.

## Capa 4 — Completada (2026-12-22)

- Añadidos modelos Zod para sala, escena, ficha y tirada.
- Migrado el estado local a Zustand y persistido el sobre validado `v1`.

## Capa 5 — Completada (2026-12-22)

- Añadidos accesos rápidos d20/d6 y fórmulas `NdM` con modificador, validadas sin `eval`.
- Añadido historial local de las 8 tiradas más recientes.
- Añadida distancia euclídea en unidades lógicas desde la ficha seleccionada a otra ficha.
- Añadidos marcadores visuales rojos activables por ficha; `marked` es compatible con datos locales existentes.

## Capa 6 — En progreso (2026-12-22)

- Añadido cliente Supabase opcional, acceso de UI para crear/unirse con código y autenticación anónima al conectar.
- Añadido esquema SQL de salas, miembros, escenas y fichas con RLS y publicación Realtime.
- La sincronización de la mesa se activará tras aplicar el esquema y validar una instancia real; sin configuración, la aplicación conserva modo local.
- Configurado proyecto Supabase gratuito, activado Anonymous Sign-ins y aplicado el esquema SQL con RLS y publicación Realtime.
- Validada creación de una sala real desde el cliente como anfitrión.
- La entrada a sala ahora hidrata escena/fichas, escucha cambios Realtime y persiste mutaciones autorizadas.
