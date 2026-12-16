import type { APIRoute } from 'astro';
import { SITE, isIndexablePath } from '../config/site';
export const GET: APIRoute = () => {
  const pages = Object.keys(import.meta.glob(['./*.astro', './listofactura/*.astro']))
    .map(file => file.slice(1).replace(/(?:\/index)?\.astro$/, '/'))
    .filter(isIndexablePath)
    .sort();
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(path => `  <url><loc>${SITE.url}${path}</loc></url>`).join('\n')}\n</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
