import { defineConfig } from 'astro/config';
export default defineConfig({ site: 'https://codificatec.es', output: 'static', trailingSlash: 'always', build: { format: 'directory' } });
