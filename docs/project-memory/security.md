# Seguridad

La Capa 1 no usa cuentas, red, secretos ni archivos aportados por usuarios.

Las claves nunca se versionarán. `.env` y sus variantes están ignorados; `.env.example` solo nombra `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY`, valores públicos necesarios para conectar el cliente. Nunca se debe usar una clave `service_role` en el navegador.

La Capa 6 define RLS para que solo miembros lean una sala, el anfitrión cambie escena/cree o borre fichas, y el propietario o anfitrión mueva una ficha. Anonymous Sign-ins está habilitado en el proyecto remoto. [ASSUMPTION] Se evaluará CAPTCHA antes de exposición pública; la instancia actual es de desarrollo y no debe compartirse ampliamente hasta hacerlo.

En la Capa 2, PNG, JPG y WebP se abren localmente mediante una URL de objeto y se liberan al cambiar o cerrar la vista. No se suben ni se guardan. Los límites de tamaño y procesamiento de archivos se aplicarán en la Capa 7.

`E2E_CHROME_PATH` solo apunta a un ejecutable local para pruebas y no contiene secretos.
