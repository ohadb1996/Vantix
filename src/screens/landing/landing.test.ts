import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LandingView } from './LandingView'
import {
  CTA_GUEST_LABEL,
  CTA_GUEST_TO,
  CTA_REGISTERED_LABEL,
  CTA_REGISTERED_TO,
  PAYMENTS_LEAD,
  PAYMENTS_TITLE,
  LANDING_DESCRIPTION,
  LANDING_TITLE,
  LANDING_URL,
  buildLandingHead,
  buildLandingJsonLd,
} from './landingContent'

const html = renderToStaticMarkup(createElement(LandingView))

describe('landing SEO content', () => {
  it('title and description carry the target Hebrew keywords', () => {
    for (const kw of ['משלוחי אוכל', 'הזמנת אוכל בזול', 'אפליקציית משלוחים', 'Vantix']) {
      expect(LANDING_TITLE + LANDING_DESCRIPTION + html).toContain(kw)
    }
    expect(LANDING_DESCRIPTION.length).toBeLessThanOrEqual(170)
  })

  it('renders real text without JS: one h1, both CTAs with correct targets', () => {
    expect(html.match(/<h1[ >]/g)).toHaveLength(1)
    expect(html).toContain(CTA_GUEST_LABEL)
    expect(html).toContain(CTA_REGISTERED_LABEL)
    expect(html).toContain(`href="${CTA_GUEST_TO}"`)
    expect(html).toContain(`href="${CTA_REGISTERED_TO}"`)
    expect(CTA_REGISTERED_TO).toBe('/auth/login')
  })

  it('swaps the hero: logo card, then CTAs, then the h1 — and drops the pill badge', () => {
    expect(html).not.toContain('אפליקציית משלוחים · Vantix')
    const logoAt = html.indexOf('לוגו Vantix – משלוחי אוכל')
    const ctaAt = html.indexOf(CTA_GUEST_LABEL)
    const h1At = html.search(/<h1[ >]/)
    expect(logoAt).toBeGreaterThan(-1)
    expect(logoAt).toBeLessThan(ctaAt)
    expect(ctaAt).toBeLessThan(h1At)
  })

  it('puts the hero logo on a white panel and keeps the black wordmark (no dark invert)', () => {
    const logoAt = html.indexOf('לוגו Vantix – משלוחי אוכל')
    const logoStart = html.lastIndexOf('<div', logoAt)
    const logoChunk = html.slice(logoStart, html.indexOf(CTA_GUEST_LABEL))
    expect(logoChunk).toContain('bg-white')
    expect(logoChunk).toContain('/assets/landing/vantix-v-mark.png')
    expect(logoChunk).toContain('/assets/landing/vantix-wordmark.png')
    expect(logoChunk).not.toContain('dark:invert')
  })

  it('store badges are "coming soon" and not links while listings are not live', () => {
    expect(html).not.toContain('play.google.com')
    expect(html).not.toContain('apps.apple.com')
    expect(html).toContain('בקרוב')
  })

  it('head has canonical, OG, Twitter and a valid JSON-LD graph without invented data', () => {
    const head = buildLandingHead()
    expect(head).toContain(`<link rel="canonical" href="${LANDING_URL}" />`)
    expect(head).toContain('og:locale" content="he_IL"')
    expect(head).toContain('twitter:card" content="summary_large_image"')
    const m = head.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
    const ld = JSON.parse(m![1])
    const types = ld['@graph'].map((n: { '@type': string }) => n['@type'])
    expect(types).toEqual(['MobileApplication', 'Organization', 'WebSite'])
    const raw = JSON.stringify(buildLandingJsonLd())
    expect(raw).not.toMatch(/aggregateRating|ratingValue|reviewCount|telephone|streetAddress/)
    expect(raw).toContain('vantixsupport@gmail.com')
    expect(raw).not.toMatch(/AIza|apiKey/)
    expect(html + head).not.toMatch(/AIza|apiKey|wa\.me/)
  })

  it('uses theme tokens so the prerendered page can follow html.dark', () => {
    expect(html).toContain('bg-vantix-surface')
    expect(html).toContain('text-vantix-fg')
    expect(html).not.toMatch(/class="vx-landing[^"]*bg-white/)
  })

  it('includes a prominent payment-methods section with crypto in the prerendered HTML', () => {
    expect(html).toContain(PAYMENTS_TITLE)
    expect(html).toContain(PAYMENTS_LEAD)
    expect(html).toContain('קריפטו')
    expect(html).toContain('USDT ברשת TRC20 בלבד')
    expect(html).not.toContain('ביטקוין')
    expect(html).toContain('id="payments"')
  })

  it('links to the published legal pages in the footer', () => {
    expect(html).toContain('href="/privacy"')
    expect(html).toContain('href="/terms"')
    expect(html).toContain('href="/account-deletion"')
    expect(html).toContain('מדיניות פרטיות')
    expect(html).toContain('תנאי שימוש')
    expect(html).toContain('מחיקת חשבון')
  })
})
