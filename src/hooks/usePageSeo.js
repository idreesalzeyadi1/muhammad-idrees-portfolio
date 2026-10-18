import { useEffect } from 'react'

const SITE_URL = 'https://www.idreesalzeyadi.online'
const DEFAULT_IMAGE = `${SITE_URL}/profile-pic.jpg`

function setMeta(name, content, property = false) {
  const attribute = property ? 'property' : 'name'
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attribute, name)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function setCanonical(url) {
  let element = document.head.querySelector('link[rel="canonical"]')
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', 'canonical')
    document.head.appendChild(element)
  }
  element.setAttribute('href', url)
}

export function usePageSeo({
  title,
  description,
  path,
  type = 'website',
  image = DEFAULT_IMAGE,
  structuredData = null,
  noIndex = false,
}) {
  const structuredDataJson = structuredData ? JSON.stringify(structuredData) : ''

  useEffect(() => {
    const normalizedPath = (path || window.location.pathname).replace(/\/+$/, '') || '/'
    const canonicalUrl = `${SITE_URL}${normalizedPath}`
    const pageDescription = description.replace(/\s+/g, ' ').trim().slice(0, 160)

    document.title = title
    setMeta('description', pageDescription)
    setMeta('robots', noIndex ? 'noindex, nofollow' : 'index, follow')
    setMeta('googlebot', noIndex ? 'noindex, nofollow' : 'index, follow')
    setMeta('og:type', type, true)
    setMeta('og:url', canonicalUrl, true)
    setMeta('og:title', title, true)
    setMeta('og:description', pageDescription, true)
    setMeta('og:image', image || DEFAULT_IMAGE, true)
    setMeta('twitter:url', canonicalUrl)
    setMeta('twitter:title', title)
    setMeta('twitter:description', pageDescription)
    setMeta('twitter:image', image || DEFAULT_IMAGE)
    setCanonical(canonicalUrl)

    let schema = document.head.querySelector('#page-structured-data')
    if (structuredDataJson) {
      if (!schema) {
        schema = document.createElement('script')
        schema.id = 'page-structured-data'
        schema.type = 'application/ld+json'
        document.head.appendChild(schema)
      }
      schema.textContent = structuredDataJson
    } else if (schema) {
      schema.remove()
    }
  }, [description, image, noIndex, path, structuredDataJson, title, type])
}
