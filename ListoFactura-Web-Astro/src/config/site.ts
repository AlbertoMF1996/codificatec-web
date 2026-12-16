export const SITE = {
  name: "ListoFactura",
  url: "https://codificatec.es",
  downloadUrl: "https://github.com/AlbertoMF1996/FacturasApp_releases/releases/latest/download/FacturaApp-win-Setup.exe",
} as const;

export const SEO = {
  excludedFromIndex: ['avisos-legales', 'terminos'],
} as const;

export const isIndexablePath = (path: string) =>
  !SEO.excludedFromIndex.includes(path.replace(/^\//, '').replace(/\/$/, ''));
