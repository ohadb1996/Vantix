#!/usr/bin/env node
/**
 * Builds the static public legal pages from the Hebrew markdown sources in docs/legal/.
 *   docs/legal/privacy-policy-he.md   -> public/privacy.html
 *   docs/legal/terms-of-use-he.md     -> public/terms.html
 *   docs/legal/account-deletion-he.md -> public/account-deletion.html
 * No dependencies. Run: node scripts/build-legal-pages.mjs
 * Set DRAFT=0 to drop the draft banner and the noindex tag once the owner approved the texts.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const DRAFT = process.env.DRAFT !== '0'
const SITE = 'https://vantix.web.app'

const PAGES = [
  { src: 'privacy-policy-he.md', out: 'privacy.html', path: '/privacy', title: 'מדיניות פרטיות | Vantix' },
  { src: 'terms-of-use-he.md', out: 'terms.html', path: '/terms', title: 'תנאי שימוש | Vantix' },
  { src: 'account-deletion-he.md', out: 'account-deletion.html', path: '/account-deletion', title: 'מחיקת חשבון | Vantix' },
]

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function inline(text) {
  let s = esc(text)
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+?)([.,;:]?)(?=$|[\s)<])/g, (_m, pre, url, tail) => `${pre}<a href="${url}">${url}</a>${tail}`)
  s = s.replace(/(^|[\s(>])([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g, '$1<a href="mailto:$2">$2</a>')
  s = s.replace(/\[(להשלמה:[^\]]*)\]/g, '<mark>[$1]</mark>')
  return s
}

function render(md) {
  const out = []
  let list = false
  let para = []
  const flushPara = () => {
    if (para.length) out.push(`<p>${para.map(inline).join('<br>')}</p>`)
    para = []
  }
  const closeList = () => {
    if (list) out.push('</ul>')
    list = false
  }
  for (const raw of md.split('\n')) {
    const line = raw.replace(/\s+$/, '')
    const h = /^(#{1,3})\s+(.*)$/.exec(line)
    const li = /^[-*]\s+(.*)$/.exec(line)
    if (!line.trim()) {
      flushPara()
      closeList()
    } else if (h) {
      flushPara()
      closeList()
      out.push(`<h${h[1].length}>${inline(h[2])}</h${h[1].length}>`)
    } else if (li) {
      flushPara()
      if (!list) out.push('<ul>')
      list = true
      out.push(`<li>${inline(li[1])}</li>`)
    } else {
      closeList()
      para.push(line)
    }
  }
  flushPara()
  closeList()
  return out.join('\n')
}

const css = `
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;background:#fafafa;color:#0f172a;font:16px/1.75 system-ui,-apple-system,"Segoe UI",Arial,"Noto Sans Hebrew",sans-serif}
main{max-width:760px;margin:0 auto;padding:24px 18px 64px}
header.site{display:flex;align-items:center;gap:10px;padding:14px 18px;background:#fff;border-bottom:1px solid #e2e8f0}
header.site a{color:#0f172a;font-weight:700;text-decoration:none;font-size:18px}
h1{font-size:28px;line-height:1.3;margin:24px 0 12px}
h2{font-size:20px;margin:32px 0 8px}
h3{font-size:17px;margin:22px 0 6px}
p,li{margin:8px 0}
ul{padding-inline-start:22px}
a{color:#c2410c}
code{background:#f1f5f9;padding:1px 5px;border-radius:4px;font-size:.9em;direction:ltr;unicode-bidi:embed}
mark{background:#fef3c7;padding:0 3px;border-radius:3px}
.draft{background:#fef3c7;border:1px solid #f59e0b;border-radius:10px;padding:12px 14px;margin:16px 0;font-weight:600}
nav.legal{margin-top:40px;padding-top:16px;border-top:1px solid #e2e8f0;display:flex;gap:16px;flex-wrap:wrap;font-size:15px}
`

const DRAFT_BANNER =
  '<div class="draft" role="note">טיוטה — ממתינה לאישור הבעלים ולבדיקה משפטית. אינה ייעוץ משפטי. הפרטים המסומנים ב-[להשלמה] ימולאו לפני פרסום סופי.</div>'

for (const p of PAGES) {
  const md = readFileSync(join(root, 'docs/legal', p.src), 'utf8')
  const body = render(md)
  const html = `<!doctype html>
<html lang="he" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${p.title}</title>
<meta name="description" content="${p.title} — אפליקציית Vantix להזמנת אוכל ומשלוחים">
${DRAFT ? '<meta name="robots" content="noindex">\n' : ''}<link rel="canonical" href="${SITE}${p.path}">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">
<style>${css}</style>
</head>
<body>
<header class="site"><a href="/">Vantix</a></header>
<main>
${DRAFT ? DRAFT_BANNER + '\n' : ''}${body}
<nav class="legal"><a href="/privacy">מדיניות פרטיות</a><a href="/terms">תנאי שימוש</a><a href="/account-deletion">מחיקת חשבון</a><a href="/">חזרה ל-Vantix</a></nav>
</main>
</body>
</html>
`
  writeFileSync(join(root, 'public', p.out), html)
  console.log(`wrote public/${p.out} (${html.length} bytes)`)
}
