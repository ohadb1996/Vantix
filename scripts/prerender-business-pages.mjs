#!/usr/bin/env node
/**
 * Prerender של דפי התפריט (/restaurants/<slug>/index.html) — רץ אחרי prerender-landing.
 *  - קורא את VantixListings הציבורי בזמן build.
 *  - כותב HTML סטטי רק לעסק מפורסם עם לוגו, בתוך #root (החלפה מדויקת של
 *    '<div id="root"></div>', בלי regex לא-חמדן שעלול להשאיר תוכן אחרי #root).
 *  - React מחליף את התוכן בתפריט החי באותו נתיב.
 *  - כותב גם את /restaurants/index.html (רשימה לפי עיר) ומעדכן את dist/sitemap.xml.
 */
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const distApp = join(root, 'dist', 'app.html')
const distSitemap = join(root, 'dist', 'sitemap.xml')
const ROOT_PLACEHOLDER = '<div id="root"></div>'

function assertFilledRoot(html, label) {
  if (!html.includes('<div id="root">') || html.includes(ROOT_PLACEHOLDER)) {
    throw new Error(`prerender-business-pages: refused to write ${label} without a single filled #root`)
  }
  const afterRoot = html.split('<div id="root">')[1] ?? ''
  // Vite may put the module script in <head> or after #root in <body>.
  if (!/<\/div>\s*(?:<script\b[\s\S]*?<\/script>\s*|<link\b[^>]*>\s*)*<\/body>\s*<\/html>\s*$/i.test(afterRoot)) {
    throw new Error(`prerender-business-pages: unexpected markup after #root for ${label}`)
  }
}


if (!existsSync(distApp)) {
  console.error('prerender-business-pages: dist/app.html not found — run prerender-landing first')
  process.exit(1)
}

const shell = readFileSync(distApp, 'utf8')
if (!shell.includes(ROOT_PLACEHOLDER)) {
  console.error('prerender-business-pages: expected an empty <div id="root"></div> in dist/app.html')
  process.exit(1)
}

function databaseUrlFromProdConfig() {
  const raw = JSON.parse(
    readFileSync(join(root, 'src/api/config/prod/firebaseConfig.json'), 'utf8'),
  )
  const url = String(raw.databaseURL || '').replace(/\/$/, '')
  if (!url.startsWith('https://') || !url.includes('firebaseio') && !url.includes('firebasedatabase.app')) {
    throw new Error('prerender-business-pages: unexpected databaseURL in prod config')
  }
  return url
}

async function readPublishedListings(databaseUrl) {
  const res = await fetch(`${databaseUrl}/VantixListings.json`)
  if (!res.ok) {
    throw new Error(`prerender-business-pages: listings fetch failed (${res.status})`)
  }
  const data = await res.json()
  if (!data || typeof data !== 'object') return []
  const listings = []
  for (const [id, raw] of Object.entries(data)) {
    if (!raw || typeof raw !== 'object') continue
    listings.push({ ...raw, businessId: raw.businessId || id })
  }
  return listings
}

function stripSeo(src) {
  return src
    .replace(/^\s*<title>[^<]*<\/title>\n?/m, '')
    .replace(/^\s*<meta name="description"[^>]*>\n?/m, '')
    .replace(/^\s*<meta name="robots"[^>]*>\n?/m, '')
    .replace(/^\s*<link rel="canonical"[^>]*>\n?/m, '')
    .replace(/^\s*<meta property="og:[^>]*>\n?/gm, '')
    .replace(/^\s*<meta name="twitter:[^>]*>\n?/gm, '')
}

function injectHead(src, head) {
  if (src.includes('<meta name="application-name" content="Vantix" />')) {
    return src.replace(
      '<meta name="application-name" content="Vantix" />',
      `<meta name="application-name" content="Vantix" />\n    ${head}`,
    )
  }
  return src.replace('</head>', `    ${head}\n  </head>`)
}

function extFromContentType(contentType, fallbackUrl) {
  const type = (contentType || '').toLowerCase()
  if (type.includes('image/webp')) return 'webp'
  if (type.includes('image/png')) return 'png'
  if (type.includes('image/jpeg') || type.includes('image/jpg')) return 'jpg'
  const path = fallbackUrl.split('?')[0].toLowerCase()
  if (path.endsWith('.webp')) return 'webp'
  if (path.endsWith('.png')) return 'png'
  if (path.endsWith('.jpg') || path.endsWith('.jpeg')) return 'jpg'
  return 'webp'
}

async function copyLogo(logoUrl, slug, origin) {
  try {
    const res = await fetch(logoUrl)
    if (!res.ok) return logoUrl
    const buf = Buffer.from(await res.arrayBuffer())
    if (buf.length < 32) return logoUrl
    const hash = createHash('sha1').update(buf).digest('hex').slice(0, 10)
    const ext = extFromContentType(res.headers.get('content-type'), logoUrl)
    const dir = join(root, 'dist', 'assets', 'business-logos')
    mkdirSync(dir, { recursive: true })
    const filename = `${slug}-${hash}.${ext}`
    writeFileSync(join(dir, filename), buf)
    return `${origin}/assets/business-logos/${encodeURIComponent(filename)}`
  } catch {
    return logoUrl
  }
}

function xmlEscape(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function buildSitemap(origin, pages) {
  const home = `  <url>
    <loc>${xmlEscape(`${origin}/`)}</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${xmlEscape(`${origin}/restaurants/`)}</loc>
    <changefreq>daily</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${xmlEscape(`${origin}/privacy`)}</loc>
    <lastmod>2026-12-05</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
  </url>
  <url>
    <loc>${xmlEscape(`${origin}/terms`)}</loc>
    <lastmod>2026-12-05</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.4</priority>
  </url>
  <url>
    <loc>${xmlEscape(`${origin}/account-deletion`)}</loc>
    <lastmod>2026-12-05</lastmod>
    <changefreq>yearly</changefreq>
    <priority>0.3</priority>
  </url>`
  const items = pages.map((page) => {
    const last = page.lastmod ? `\n    <lastmod>${xmlEscape(page.lastmod)}</lastmod>` : ''
    return `  <url>
    <loc>${xmlEscape(page.url)}</loc>${last}
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
  })
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${home}
${items.join('\n')}
</urlset>
`
}

const server = await createServer({
  root,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
})

try {
  const [{ renderToStaticMarkup }, React, view, indexView, seo, app, landing] = await Promise.all([
    import('react-dom/server'),
    import('react'),
    server.ssrLoadModule('/src/seo/BusinessMenuSeoView.tsx'),
    server.ssrLoadModule('/src/seo/RestaurantsIndexSeoView.tsx'),
    server.ssrLoadModule('/src/seo/businessSeo.ts'),
    server.ssrLoadModule('/src/constants/app.ts'),
    server.ssrLoadModule('/src/screens/landing/landingContent.ts'),
  ])

  const databaseUrl = databaseUrlFromProdConfig()
  const listings = await readPublishedListings(databaseUrl)
  const { isPublishedListingRecord } = await server.ssrLoadModule('/src/services/listingVisibility.ts')
  const visible = listings.filter((item) => isPublishedListingRecord(item))
  const slugs = seo.assignMenuSlugs(visible)
  const indexable = visible.filter((item) => seo.isSeoIndexableListing(item))

  const sitemapPages = []
  const indexItems = []
  for (const listing of indexable) {
    const assigned = slugs.find((s) => s.businessId === listing.businessId)
    if (!assigned) continue
    const imageUrl = await copyLogo(listing.logoUrl, assigned.slug, app.PUBLIC_APP_URL)
    const body = renderToStaticMarkup(
      React.createElement(view.BusinessMenuSeoView, { listing, assigned, imageUrl }),
    )
    if (body.includes(ROOT_PLACEHOLDER)) {
      throw new Error('prerender-business-pages: prerender body unexpectedly contains the root placeholder')
    }
    const html = injectHead(stripSeo(shell), seo.buildBusinessHead(listing, assigned, imageUrl)).replace(
      ROOT_PLACEHOLDER,
      `<div id="root">${body}</div>`,
    )
    assertFilledRoot(html, assigned.slug)
    const outDir = join(root, 'dist', 'restaurants', assigned.slug)
    mkdirSync(outDir, { recursive: true })
    writeFileSync(join(outDir, 'index.html'), html)
    const updated = typeof listing.updated_at === 'string' ? listing.updated_at.slice(0, 10) : ''
    sitemapPages.push({ url: assigned.url, lastmod: /^\d{4}-\d{2}-\d{2}$/.test(updated) ? updated : undefined })
    indexItems.push({ listing, assigned, imageUrl })
    console.log(`prerender-business-pages: wrote /restaurants/${assigned.slug}/ (${listing.businessName})`)
  }

  const assignedById = new Map(indexItems.map((item) => [item.listing.businessId, item.assigned]))
  const indexBody = renderToStaticMarkup(
    React.createElement(indexView.RestaurantsIndexSeoView, { items: indexItems }),
  )
  if (indexBody.includes(ROOT_PLACEHOLDER)) {
    throw new Error('prerender-business-pages: restaurants index body contains the root placeholder')
  }
  const indexHtml = injectHead(
    stripSeo(shell),
    seo.buildRestaurantsIndexHead(
      indexItems.map((item) => item.listing),
      assignedById,
      landing.LANDING_OG_IMAGE_URL,
    ),
  ).replace(ROOT_PLACEHOLDER, `<div id="root">${indexBody}</div>`)
  assertFilledRoot(indexHtml, '/restaurants')
  mkdirSync(join(root, 'dist', 'restaurants'), { recursive: true })
  writeFileSync(join(root, 'dist', 'restaurants', 'index.html'), indexHtml)
  console.log(`prerender-business-pages: wrote /restaurants/ (${indexItems.length} businesses)`)

  writeFileSync(distSitemap, buildSitemap(app.PUBLIC_APP_URL, sitemapPages))
  console.log(
    `prerender-business-pages: ${sitemapPages.length} menu pages, ${visible.length} published listings, sitemap updated`,
  )
} finally {
  await server.close()
}
