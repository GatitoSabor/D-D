# Arquitectura

```text
React + TypeScript + Vite
          │
          ├─ UI local (Capa 1)
          ├─ PixiJS / tablero (Capa 2)
          ├─ estado y guardado (Capas 3–4)
          └─ Supabase opcional / multijugador (Capa 6)
```

La Capa 2 usa PixiJS v8 dentro de React. El mundo contiene capas separadas de mapa, cuadrícula, fichas y efectos; el HUD se mantiene fuera del mundo para no verse afectado por cámara. El renderizador se carga de forma diferida y queda aislado con un límite de error para que la interfaz permanezca operable si falla.

La Capa 6 incorpora un cliente Supabase opcional: sin las variables públicas de Vite, la mesa continúa exclusivamente en modo local. El contrato remoto separa salas, miembros, escena y fichas para que RLS pueda limitar la escena al anfitrión y cada ficha a su propietario. El proyecto remoto y sus políticas ya están aplicados; falta conectar estado y suscripciones Realtime al tablero.

Las fichas viven en estado React local. La capa de tokens recibe sus coordenadas lógicas y el contenedor `world` aplica cámara sin modificar esos valores.
