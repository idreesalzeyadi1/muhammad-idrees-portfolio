import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { initializeApp } from 'firebase/app'
import { collection, getDocs, getFirestore, query, where } from 'firebase/firestore'
import { firebaseConfig } from '../src/firebaseConfig.js'

const root = dirname(fileURLToPath(import.meta.url))
const outputDirectory = join(root, '..', 'dist')
const siteUrl = 'https://www.idreesalzeyadi.online'
const defaultImage = `${siteUrl}/profile-pic.jpg`

function escapeXml(value) {
  return value.replace(/[<>&'"]/g, character => ({
    '<': '&lt;',
    '>': '&gt;',
    '&': '&amp;',
    "'": '&apos;',
    '"': '&quot;',
  })[character])
}

function escapeHtmlAttribute(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

function withPageMetadata(html, { title, description, path, type = 'website', image = defaultImage, structuredData }) {
  const canonicalUrl = `${siteUrl}${path}`
  const safeDescription = description.replace(/\s+/g, ' ').trim().slice(0, 160)
  const replaceMeta = (pageHtml, attribute, name, content) => {
    const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const tag = new RegExp(`<meta\\s+${attribute}="${escapedName}"\\s+content="[^"]*"\\s*\\/?>`)
    return pageHtml.replace(tag, `<meta ${attribute}="${name}" content="${escapeHtmlAttribute(content)}" />`)
  }

  let pageHtml = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtmlAttribute(title)}</title>`)
  pageHtml = pageHtml.replace(
    /<link rel="canonical" href="[^"]*" \/>/,
    `<link rel="canonical" href="${escapeHtmlAttribute(canonicalUrl)}" />`,
  )
  pageHtml = replaceMeta(pageHtml, 'name', 'description', safeDescription)
  pageHtml = replaceMeta(pageHtml, 'name', 'robots', 'index, follow')
  pageHtml = replaceMeta(pageHtml, 'name', 'googlebot', 'index, follow')
  pageHtml = replaceMeta(pageHtml, 'property', 'og:type', type)
  pageHtml = replaceMeta(pageHtml, 'property', 'og:url', canonicalUrl)
  pageHtml = replaceMeta(pageHtml, 'property', 'og:title', title)
  pageHtml = replaceMeta(pageHtml, 'property', 'og:description', safeDescription)
  pageHtml = replaceMeta(pageHtml, 'property', 'og:image', image || defaultImage)
  pageHtml = replaceMeta(pageHtml, 'name', 'twitter:url', canonicalUrl)
  pageHtml = replaceMeta(pageHtml, 'name', 'twitter:title', title)
  pageHtml = replaceMeta(pageHtml, 'name', 'twitter:description', safeDescription)
  pageHtml = replaceMeta(pageHtml, 'name', 'twitter:image', image || defaultImage)

  if (structuredData) {
    const json = JSON.stringify(structuredData).replace(/</g, '\\u003c')
    pageHtml = pageHtml.replace('</head>', `<script id="page-structured-data" type="application/ld+json">${json}</script>\n  </head>`)
  }
  return pageHtml
}

async function main() {
  const app = initializeApp(firebaseConfig, 'sitemap-generator')
  const db = getFirestore(app)
  const snapshot = await getDocs(query(collection(db, 'blogs'), where('published', '==', true)))
  const posts = snapshot.docs.map(post => ({ id: post.id, ...post.data() }))
  const postPaths = posts.map(({ id }) => `/blog/${encodeURIComponent(id)}`)
  const staticPages = [
    {
      path: '/skills',
      title: 'Skills | Idrees Alzeyadi',
      description: 'Explore web development, SEO, digital marketing, and design skills from Idrees Alzeyadi.',
    },
    {
      path: '/education',
      title: 'Education | Idrees Alzeyadi',
      description: 'View the education and academic background of Idrees Alzeyadi, web developer and SEO specialist.',
    },
    {
      path: '/certificates',
      title: 'Certificates | Idrees Alzeyadi',
      description: 'Explore professional certificates and training completed by Idrees Alzeyadi.',
    },
    {
      path: '/projects',
      title: 'Projects | Idrees Alzeyadi',
      description: 'Browse web development and software projects built by Idrees Alzeyadi.',
    },
  ]
  const urls = ['/', '/review', ...staticPages.map(page => page.path), '/blog', ...postPaths]
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(path => `  <url><loc>${escapeXml(`${siteUrl}${path}`)}</loc></url>`),
    '</urlset>',
    '',
  ].join('\n')

  await Promise.all([
    writeFile(join(outputDirectory, 'sitemap.xml'), sitemap),
    writeFile(join(root, '..', 'public', 'sitemap.xml'), sitemap),
  ])

  const appHtml = await readFile(join(outputDirectory, 'index.html'), 'utf8')
  const blogHtml = withPageMetadata(appHtml, {
    title: 'Blog & Articles | Idrees Alzeyadi',
    description: 'Articles and practical notes on web development, React, Firebase, SEO, and career lessons by Idrees Alzeyadi.',
    path: '/blog',
  })
  const reviewHtml = withPageMetadata(appHtml, {
    title: 'Leave a Review | Idrees Alzeyadi',
    description: 'Share your experience working with Idrees Alzeyadi.',
    path: '/review',
  })
  for (const page of staticPages) {
    const pageDirectory = join(outputDirectory, page.path.slice(1))
    await mkdir(pageDirectory, { recursive: true })
    await writeFile(join(pageDirectory, 'index.html'), withPageMetadata(appHtml, page))
  }
  const blogDirectory = join(outputDirectory, 'blog')
  await mkdir(blogDirectory, { recursive: true })
  await writeFile(join(blogDirectory, 'index.html'), blogHtml)
  const reviewDirectory = join(outputDirectory, 'review')
  await mkdir(reviewDirectory, { recursive: true })
  await writeFile(join(reviewDirectory, 'index.html'), reviewHtml)

  for (const post of posts) {
    const path = `/blog/${encodeURIComponent(post.id)}`
    const postDirectory = join(outputDirectory, 'blog', post.id)
    const title = `${post.title || 'Blog Article'} | Idrees Alzeyadi`
    const description = post.subtitle || 'Read articles on web development, React, Firebase, and technology by Idrees Alzeyadi.'
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title || 'Blog Article',
      description: post.subtitle || '',
      mainEntityOfPage: `${siteUrl}${path}`,
      author: {
        '@type': 'Person',
        name: 'Idrees Alzeyadi',
        url: `${siteUrl}/`,
      },
      ...(post.coverImage ? { image: post.coverImage } : {}),
      ...(post.createdAt?.toDate ? { datePublished: post.createdAt.toDate().toISOString() } : {}),
      ...(post.updatedAt?.toDate ? { dateModified: post.updatedAt.toDate().toISOString() } : {}),
    }
    const postHtml = withPageMetadata(appHtml, {
      title,
      description,
      path,
      type: 'article',
      image: post.coverImage,
      structuredData,
    })

    await mkdir(postDirectory, { recursive: true })
    await writeFile(join(postDirectory, 'index.html'), postHtml)
  }

  console.log(`Generated sitemap with ${urls.length} URLs and ${posts.length} blog routes.`)
}

main().catch(error => {
  console.error('Failed to generate sitemap and blog routes from published Firestore posts:', error)
  process.exitCode = 1
})
