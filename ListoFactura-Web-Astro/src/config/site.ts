export const SITE = {
  name: "ListoFactura",
  url: "https://codificatec.es",
  downloadUrl: "https://github.com/AlbertoMF1996/FacturasApp_releases/releases/latest/download/FacturaApp-win-Setup.exe",
} as const;

const excludedFromIndex = new Set([
  '/avisos-legales/',
  '/terminos/',
  '/listofactura/guias/',
  '/contacto/',
]);

export const isIndexablePath = (path: string) =>
  !excludedFromIndex.has(path);
