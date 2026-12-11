// Las fotos viven en public/productos/ en dos tamaños: `<base>.webp` (800 px)
// y `<base>-400.webp`. La BD guarda solo la ruta del grande.
export function srcsetImagen(url: string): string {
  return `${url.replace(/\.webp$/, '-400.webp')} 400w, ${url} 800w`
}

export function miniaturaImagen(url: string): string {
  return url.replace(/\.webp$/, '-400.webp')
}
