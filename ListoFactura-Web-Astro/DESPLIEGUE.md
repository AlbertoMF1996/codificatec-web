# Publicación en IONOS

1. Ejecutar `npm install`, `npm run check`, `npm run build` y `npm run preview` en local. Revisar las 11 páginas, navegación, descargas, carrusel, móvil, sitemap y metadatos.
2. Conectar por SSH: `ssh root@5.250.185.208` (puerto habitual 22; usar la sesión existente).
3. Copia de seguridad en el VPS:

```bash
mkdir -p /var/backups/facturaapp
cp -a /var/www/facturaapp /var/backups/facturaapp/web_$(date +%Y%m%d_%H%M%S)
```

4. WinSCP/SFTP: subir el contenido de `dist/` a `/var/www/facturaapp/`, no el proyecto fuente. No borrar archivos ajenos sin revisar.
5. Comprobar `https://codificatec.es/`, las demás rutas, `/sitemap.xml`, `/robots.txt` y las redirecciones antiguas con `curl -I`.
6. No reiniciar Nginx si solo se suben archivos. Si se requiere cambiar configuración, revisar `/etc/nginx/sites-available/facturaapp`, hacer copia, ejecutar `nginx -t` y solo si es correcto `systemctl reload nginx`. El ejemplo en deploy no se aplica automáticamente. No tocar MySQL ni firewall.

La caché de 30 días de los recursos originales puede conservar versiones antiguas; para futuros cambios versionar las URLs de CSS/JS/imágenes o ajustar la política de caché.

Para restaurar, seleccionar la copia concreta, verificar su contenido y restaurar sus archivos a la raíz web (retirar también archivos nuevos que no existían en esa copia).
