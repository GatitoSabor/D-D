# Decisiones

## 2026-12-22 — Base del frontend

- Decisión: React, TypeScript y Vite; Vitest y Playwright para pruebas.
- Alternativas: framework con SSR o pruebas manuales.
- Motivo: coincide con el stack solicitado y permite un MVP estático gratuito.

## 2026-12-22 — TypeScript 6 para la Capa 1

- Decisión: usar TypeScript 6 mientras `typescript-eslint` no soporte TypeScript 7.
- Alternativa: forzar dependencias incompatibles.
- Motivo: preservar chequeo de tipos y lint estable.

## 2026-12-22 — Scripts compatibles con rutas que contienen `&`

- Decisión: invocar los puntos de entrada de Node en los scripts de npm.
- Alternativa: usar los ejecutables generados en `node_modules/.bin`.
- Motivo: `cmd.exe` interpreta el carácter `&` presente en la ruta de trabajo actual.

## 2026-12-22 — Cámara local con PixiJS v8

- Decisión: mover y escalar un contenedor `world`; mapa, cuadrícula, fichas y efectos son capas hijas.
- Alternativa: alterar la posición o escala de cada objeto individual.
- Motivo: las futuras fichas heredan la cámara y mantienen una estructura de renderizado clara.

## 2026-12-22 — Mapas locales solo en memoria

- Decisión: cargar PNG, JPG y WebP mediante URL de objeto del navegador.
- Alternativa: subir el archivo a un servicio remoto en esta capa.
- Motivo: evita cuentas, costos y exposición de archivos antes de la Capa 7.

## 2026-12-22 — Aislamiento del renderizador

- Decisión: cargar PixiJS de forma diferida y usar un límite de error alrededor del tablero.
- Alternativa: importar PixiJS junto con toda la aplicación.
- Motivo: un fallo de canvas no puede ocultar el menú ni los controles de la mesa.

## 2026-12-22 — Ciclo de vida seguro de PixiJS

- Decisión: destruir la aplicación PixiJS solo después de completar `app.init()`.
- Alternativa: destruirla de inmediato durante el desmontaje React.
- Motivo: React Strict Mode puede desmontar una primera instancia mientras el renderer sigue inicializándose.

## 2026-12-22 — Fichas en coordenadas lógicas

- Decisión: guardar `x`, `y` y `size` de fichas en el espacio del tablero; PixiJS aplica zoom y paneo al contenedor padre.
- Alternativa: guardar coordenadas de píxeles de pantalla.
- Motivo: las posiciones no cambian al navegar la cámara y podrán persistirse o sincronizarse después.

## 2026-12-22 — Tiradas locales validadas

- Decisión: analizar fórmulas `NdM` con modificador opcional mediante una expresión regular y límites de cantidad/caras, sin `eval`.
- Alternativa: evaluar expresiones JavaScript en el navegador.
- Motivo: permite d20, d6 y fórmulas básicas sin ejecutar contenido introducido por el usuario.

## 2026-12-22 — Identidad temporal para salas

- Decisión: [ASSUMPTION] usar Supabase Anonymous Sign-ins para la primera conexión multijugador.
- Alternativa: correo/contraseña, OAuth o cuentas administradas.
- Motivo: cada jugador obtiene un `auth.uid()` para RLS sin recopilar datos personales ni requerir un proveedor adicional.
