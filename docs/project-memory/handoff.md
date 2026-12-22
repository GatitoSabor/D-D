# Entrega

Estado: Capa 5 completada.

Ejecución: `npm run dev`.

Verificación: `npm run build`, `npm run lint`, `npm run format:check`, `npm run test` y `npm run test:e2e`.

Prueba manual: inicia `npm run dev`, carga un PNG/JPG/WebP y confirma que sustituye el fondo verde; usa **Añadir ficha**, selecciónala, arrástrala con clic izquierdo, ajusta su escala, activa **Marcar ficha** y usa **Borrar ficha**. Con dos fichas, la barra lateral muestra su distancia en unidades lógicas. Para panear el tablero, arrastra con botón derecho; la rueda hace zoom.

Dados: usa **d20**, **d6** o una fórmula como `2d6+3`; las últimas 8 tiradas se muestran durante la sesión. Las fórmulas inválidas no se evalúan como JavaScript.

Si PixiJS no puede iniciar en un navegador, la interfaz mostrará un aviso dentro del tablero sin ocultar el menú.

El ciclo de vida del renderer es compatible con React Strict Mode.

Si Playwright no tiene un navegador descargado, se puede usar Chrome local: `$env:E2E_CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'; npm run test:e2e`.

Prueba de persistencia: añade o mueve una ficha, recarga la página y confirma que la cuadrícula y las fichas se mantienen. El mapa se debe seleccionar de nuevo por seguridad local.

Siguiente paso: Capa 6, multijugador. Requiere autorización explícita para integrar Supabase.
