import { SITE_URL } from '../../shared/sitio'

// Panel y checkout son privados/transaccionales, no se rastrean.
export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /panel',
    'Disallow: /checkout',
    'Disallow: /pedido-confirmado',
    `Sitemap: ${SITE_URL}/sitemap.xml`
  ].join('\n')
})
