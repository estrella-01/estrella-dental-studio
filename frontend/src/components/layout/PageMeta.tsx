import { useEffect } from 'react'
import { Helmet } from 'react-helmet-async'

export default function PageMeta({ title, description, index = true }:
  { title: string; description: string; index?: boolean }) {
  const fullTitle = title + ' | Estrella Dental Studio'
  const publicUrl = import.meta.env.VITE_PUBLIC_SITE_URL
  const canonical = index && publicUrl ? new URL('/', publicUrl).href : undefined

  useEffect(() => {
    document.querySelectorAll('[data-entry-meta]').forEach(element => element.remove())
  }, [])

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="robots" content={index ? 'index, follow' : 'noindex, follow'} />
      {canonical && <link rel="canonical" href={canonical} />}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:locale" content="es_BO" />
      <meta property="og:site_name" content="Estrella Dental Studio" />
      {canonical && <meta property="og:url" content={canonical} />}
      <meta property="og:image" content={new URL('/sonrisa.webp', publicUrl || window.location.origin).href} />
      <meta property="og:image:alt" content="Retrato editorial de una mujer sonriendo en un entorno odontológico" />
    </Helmet>
  )
}
