# Seguridad

La Capa 1 no usa cuentas, red, secretos ni archivos aportados por usuarios.

Las claves nunca se versionarán. Las políticas de acceso se definirán antes de habilitar multijugador y archivos remotos en las Capas 6 y 7.

En la Capa 2, PNG, JPG y WebP se abren localmente mediante una URL de objeto y se liberan al cambiar o cerrar la vista. No se suben ni se guardan. Los límites de tamaño y procesamiento de archivos se aplicarán en la Capa 7.

`E2E_CHROME_PATH` solo apunta a un ejecutable local para pruebas y no contiene secretos.
