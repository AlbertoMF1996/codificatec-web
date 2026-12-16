# ListoFactura — Astro

Requisitos: Node.js 22 LTS (o compatible con Astro 5), npm.

```powershell
npm install
npm run dev
```

Abrir http://localhost:4321/. Para comprobar y generar:

```powershell
npm run check
npm run build
npm run preview
```

- `src/pages`: páginas y sitemap generado.
- `src/layouts/BaseLayout.astro`: estructura y SEO común.
- `src/components`: cabecera, pie y componentes extraídos.
- `src/config/site.ts`: URL de descarga y dominio.
- `public/assets`: CSS, JS e imágenes originales, sin rediseño.

Consulta DESPLIEGUE.md antes de publicar. No se incluyen dependencias ni lockfile: npm install los genera. No se pudo ejecutar Astro en el entorno de migración por falta de acceso al registro npm.
