import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
export const GET: APIRoute = () => {
  const excludedPages = new Set(['avisos-legales', 'terminos']);
  const pages = Object.keys(import.meta.glob('./*.astro')).map(file => file.replace(/^\.\//, '').replace(/\.astro$/, '')).filter(name => !excludedPages.has(name)).map(name => name === 'index' ? '/' : `/${name}/`).sort();
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(path => `  <url><loc>${SITE.url}${path}</loc></url>`).join('\n')}\n</urlset>`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
