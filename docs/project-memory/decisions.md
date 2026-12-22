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
