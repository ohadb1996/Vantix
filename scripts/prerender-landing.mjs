#!/usr/bin/env node
/**
 * Prerender של דף הנחיתה (/) — רץ אחרי `vite build`.
 *  - dist/index.html  → דף הנחיתה: HTML מלא (טקסט עברי, meta, OG, JSON-LD) בתוך #root, כך שזחלנים
 *    רואים תוכן בלי JS. React מחליף אותו בעליית האפליקציה (createRoot).
 *  - dist/app.html    → מעטפת ה-SPA הרגילה (#root ריק, בלי canonical/JSON-LD של הנחיתה)
 *    לכל שאר הנתיבים (firebase.json: rewrite ** → /app.html).
 * קבצים סטטיים (robots.txt, sitemap.xml, google*.html) מוגשים כקבצים לפני ה-rewrite.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const distIndex = join(root, 'dist', 'index.html')
const distApp = join(root, 'dist', 'app.html')

if (!existsSync(distIndex)) {
  console.error('prerender-landing: dist/index.html not found — run vite build first')
  process.exit(1)
}

const shell = readFileSync(distIndex, 'utf8')
if (!shell.includes('<div id="root"></div>')) {
  console.error('prerender-landing: expected an empty <div id="root"></div> in dist/index.html')
  process.exit(1)
}

const server = await createServer({
  root,
  appType: 'custom',
  logLevel: 'error',
  server: { middlewareMode: true },
  optimizeDeps: { noDiscovery: true, include: [] },
})

let html
try {
  const [{ renderToStaticMarkup }, React, view, content] = await Promise.all([
    import('react-dom/server'),
    import('react'),
    server.ssrLoadModule('/src/screens/landing/LandingView.tsx'),
    server.ssrLoadModule('/src/screens/landing/landingContent.ts'),
  ])
  const body = renderToStaticMarkup(React.createElement(view.LandingView))

  // תגיות SEO כלליות של התבנית שמוחלפות בתגיות הנחיתה
  const stripSeo = (src) =>
    src
      .replace(/^\s*<title>[^<]*<\/title>\n?/m, '')
      .replace(/^\s*<meta name="description"[^>]*>\n?/m, '')
      .replace(/^\s*<link rel="canonical"[^>]*>\n?/m, '')
      .replace(/^\s*<meta property="og:[^>]*>\n?/gm, '')
      .replace(/^\s*<meta name="twitter:[^>]*>\n?/gm, '')

  // dist/app.html — מעטפת SPA לשאר הנתיבים: בלי canonical/og:url שמצביעים על "/",
  // ועם noindex כדי שדפים דקים (ארנק, חיפוש, 404) לא ייכנסו לאינדקס.
  const appShell = shell
    .replace(/^\s*<link rel="canonical"[^>]*>\n?/m, '')
    .replace(/^\s*<meta property="og:url"[^>]*>\n?/m, '')
    .replace(
      '<meta name="application-name" content="Vantix" />',
      '<meta name="application-name" content="Vantix" />\n    <meta name="robots" content="noindex, follow" />',
    )
  writeFileSync(distApp, appShell)

  // dist/index.html — דף הנחיתה.
  html = stripSeo(shell)
    .replace('<meta name="application-name" content="Vantix" />', `<meta name="application-name" content="Vantix" />\n    ${content.buildLandingHead()}`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`)
  writeFileSync(distIndex, html)
  console.log(`prerender-landing: wrote dist/index.html (${html.length} bytes) and dist/app.html`)
} finally {
  await server.close()
}
