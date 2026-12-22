# Arquitectura

```text
React + TypeScript + Vite
          │
          ├─ UI local (Capa 1)
          ├─ PixiJS / tablero (Capa 2)
          ├─ estado y guardado (Capas 3–4)
          └─ Supabase opcional / multijugador (Capa 6)
```

La Capa 2 usa PixiJS v8 dentro de React. El mundo contiene capas separadas de mapa, cuadrícula, fichas y efectos; el HUD se mantiene fuera del mundo para no verse afectado por cámara.

No usa backend ni persiste datos.
