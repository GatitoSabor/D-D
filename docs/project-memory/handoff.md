# Entrega

Estado: Capa 4 completada.

Ejecución: `npm run dev`.

Verificación: `npm run build`, `npm run lint`, `npm run format:check`, `npm run test` y `npm run test:e2e`.

Prueba manual: inicia `npm run dev`, carga un PNG/JPG/WebP y confirma que sustituye el fondo verde; usa **Añadir ficha**, selecciónala, arrástrala con clic izquierdo, ajusta su escala y usa **Borrar ficha**. Para panear el tablero, arrastra con botón derecho; la rueda hace zoom.

Si PixiJS no puede iniciar en un navegador, la interfaz mostrará un aviso dentro del tablero sin ocultar el menú.

El ciclo de vida del renderer es compatible con React Strict Mode.

Si Playwright no tiene un navegador descargado, se puede usar Chrome local: `$env:E2E_CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'; npm run test:e2e`.

Prueba de persistencia: añade o mueve una ficha, recarga la página y confirma que la cuadrícula y las fichas se mantienen. El mapa se debe seleccionar de nuevo por seguridad local.

Siguiente paso: Capa 5, dados y herramientas. Requiere aprobación explícita.
