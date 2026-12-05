/**
 * תוכן ו-SEO של דף הנחיתה (/) — מקור אמת יחיד.
 * משמש גם את הרכיב (LandingView), גם את סקריפט ה-prerender בזמן build, וגם את הבדיקות.
 * חשוב: רק טענות שקיימות בפועל בקוד האפליקציה. אין דירוגים, כתובות או טלפון מומצאים.
 */
import { APP_DISPLAY_NAME, PUBLIC_APP_URL, ROUTES } from '../../constants/app'
import { WALLET_EXPIRY_DAYS } from '../../constants/wallet'

export const LANDING_URL = `${PUBLIC_APP_URL}/`
export const LANDING_CONTACT_EMAIL = 'vantixsupport@gmail.com'

export const LANDING_TITLE = 'Vantix – משלוחי אוכל והזמנת אוכל בזול | אפליקציית משלוחים'
export const LANDING_DESCRIPTION =
  'Vantix – אפליקציית משלוחי אוכל: הזמנת אוכל בזול מהמסעדות האהובות, מעקב אחרי השליח על המפה וקאשבק לארנק. עיינו בתפריטים בלי להירשם והזמינו עכשיו.'
export const LANDING_KEYWORDS = 'משלוחי אוכל, הזמנת אוכל בזול, אפליקציית משלוחים, Vantix, קאשבק, מסעדות, קריפטו'

export const LANDING_OG_IMAGE_PATH = '/assets/landing/vantix-og-1200x630-v1.jpg'
export const LANDING_OG_IMAGE_URL = `${PUBLIC_APP_URL}${LANDING_OG_IMAGE_PATH}`
export const LANDING_LOGO_PATH = '/assets/landing/vantix-logo-white-v1.webp'

export const PLAY_STORE_URL = 'https://play.google.com/store/apps/details?id=com.vantix.app'
export const APP_STORE_URL = 'https://apps.apple.com/app/id6785395710'
/**
 * הרשימות בחנויות עדיין לא פעילות — התגים מוצגים כ"בקרוב" וללא קישור.
 * כשהרשימות יעלו: להחליף ל-true (הקישורים כבר מוגדרים למעלה).
 */
export const STORES_LIVE = { play: false, appStore: false } as const

/** תוויות ה-CTA. "המשך כמשתמש רשום" — ניסוח לאישור אוהד (תומלל בשיחה כ"המשך כעורך"). */
export const CTA_GUEST_LABEL = 'הזמן עכשיו'
export const CTA_REGISTERED_LABEL = 'המשך כמשתמש רשום'
export const CTA_GUEST_TO = ROUTES.RESTAURANTS
export const CTA_REGISTERED_TO = ROUTES.AUTH_LOGIN

export const LANDING_H1 = 'משלוחי אוכל מהמסעדות שאתם אוהבים – עד הדלת'
export const LANDING_LEAD =
  'Vantix היא אפליקציית משלוחים להזמנת אוכל בקלות: בוחרים מסעדה, רואים את התפריט והמחירים לפני שמזמינים, עוקבים אחרי השליח על המפה, וצוברים קאשבק לארנק.'
export const LANDING_GUEST_NOTE =
  'אפשר לדפדף במסעדות ולבנות הזמנה בלי להתחבר. ההתחברות נדרשת רק בשלב התשלום.'

/** בלוק תשלומים בדף הנחיתה — תוויות האייקונים מגיעות מ-CHECKOUT_PAYMENT_OPTIONS. */
export const PAYMENTS_TITLE = 'מגוון דרכי תשלום – גם בקריפטו'
export const PAYMENTS_LEAD =
  'משלמים בכרטיס אשראי, במזומן, מיתרת הארנק, ב-Google Pay או ב-Apple Pay. אפשר גם לקנות בקריפטו – USDT ברשת TRC20 בלבד.'

export const HOW_IT_WORKS = [
  {
    title: 'בוחרים מסעדה',
    text: 'דפדפו בין עסקים פתוחים עכשיו, חפשו לפי מטבח, סוג מנה, כשרות, צמחוני או טבעוני, ופתחו את התפריט המלא.',
  },
  {
    title: 'מזמינים ומשלמים',
    text: 'מוסיפים מנות לעגלה ובוחרים משלוח או איסוף עצמי. יש מגוון דרכי תשלום – כרטיס אשראי, מזומן, יתרת ארנק ועוד – ואפשר גם לשלם בקריפטו.',
  },
  {
    title: 'עוקבים אחרי המשלוח',
    text: 'רואים את שלבי ההזמנה, מההכנה בעסק ועד המסירה, ואת מיקום השליח על המפה ברגע שהוא בדרך אליכם.',
  },
] as const

export const BENEFITS = [
  {
    title: 'משלוחי אוכל ממגוון מטבחים',
    text: 'איטלקי, אסייתי, יפני, ים תיכוני, ישראלי ועוד, וגם פיצה, סושי, המבורגרים, שווארמה, פלאפל, חומוס וקינוחים.',
  },
  {
    title: 'הזמנת אוכל בזול וחכמה',
    text: 'התפריט והמחירים גלויים לפני ההזמנה, כך שקל להשוות בין מסעדות. עסקים שמציעים קאשבק מסומנים בתווית קאשבק לארנק.',
  },
  {
    title: 'קאשבק לארנק',
    text: `קאשבק וזיכויים נשמרים בארנק Vantix שלכם ואפשר להשתמש בהם בהזמנות הבאות. התוקף של הקאשבק בארנק הוא ${WALLET_EXPIRY_DAYS} יום.`,
  },
  {
    title: 'מעקב אחרי השליח על המפה',
    text: 'עוקבים אחרי ההזמנה בזמן אמת, ומקבלים התראות על עדכונים בהזמנה באפליקציה.',
  },
  {
    title: 'כשרות ותזונה',
    text: 'סינון לפי כשר, כשר למהדרין, בד״ץ, חלבי, בשרי ופרווה, וגם מנות צמחוניות וטבעוניות.',
  },
  {
    title: 'משלוח או איסוף עצמי',
    text: 'בוחרים אם לקבל את ההזמנה אליכם או לאסוף אותה מהעסק.',
  },
] as const

export const CUISINES = [
  'פיצה',
  'סושי',
  'המבורגרים',
  'שווארמה',
  'פלאפל',
  'חומוס',
  'איטלקי',
  'אסייתי',
  'יפני',
  'ים תיכוני',
  'סטייקים',
  'פסטה',
  'סלטים',
  'קינוחים',
  'גלידות',
  'קפה ומשקאות',
] as const

export const FAQ = [
  {
    q: 'איך מזמינים אוכל ב-Vantix?',
    a: 'נכנסים לרשימת המסעדות, בוחרים עסק פתוח, מוסיפים מנות לעגלה ועוברים לתשלום. אפשר לדפדף ולבנות הזמנה בלי להתחבר, וההתחברות נדרשת רק כדי להשלים את ההזמנה.',
  },
  {
    q: 'איך עובד הקאשבק?',
    a: `עסקים שמציעים קאשבק מסמנים זאת בתפריט. הקאשבק נצבר בארנק Vantix בעקבות הזמנות שנמסרו, וניתן להשתמש בו בהזמנות הבאות. תוקף היתרה בארנק: ${WALLET_EXPIRY_DAYS} יום. אחוז הקאשבק נקבע על ידי כל עסק.`,
  },
  {
    q: 'האם האפליקציה זמינה ב-Google Play וב-App Store?',
    a: 'האפליקציה תהיה זמינה בקרוב ב-Google Play וב-App Store. עד אז אפשר להזמין ישירות דרך האתר.',
  },
  {
    q: 'באילו אמצעי תשלום אפשר לשלם ב-Vantix?',
    a: 'אפשר לשלם בכרטיס אשראי, במזומן, מיתרת הארנק, ב-Google Pay או ב-Apple Pay, וגם בקריפטו – USDT ברשת TRC20 בלבד.',
  },
  {
    q: 'איך יוצרים קשר עם התמיכה?',
    a: `אפשר לכתוב לנו לכתובת ${LANDING_CONTACT_EMAIL}.`,
  },
] as const

/** JSON-LD: MobileApplication + Organization + WebSite. בלי דירוגים, כתובות או טלפון. */
export function buildLandingJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MobileApplication',
        '@id': `${LANDING_URL}#app`,
        name: APP_DISPLAY_NAME,
        alternateName: 'Vantix – משלוחי אוכל',
        description: LANDING_DESCRIPTION,
        url: LANDING_URL,
        identifier: 'com.vantix.app',
        applicationCategory: 'ShoppingApplication',
        operatingSystem: 'Android, iOS',
        inLanguage: 'he',
        image: LANDING_OG_IMAGE_URL,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'ILS' },
        publisher: { '@id': `${LANDING_URL}#org` },
      },
      {
        '@type': 'Organization',
        '@id': `${LANDING_URL}#org`,
        name: APP_DISPLAY_NAME,
        url: LANDING_URL,
        logo: `${PUBLIC_APP_URL}/icon-512.png`,
        email: LANDING_CONTACT_EMAIL,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer support',
          email: LANDING_CONTACT_EMAIL,
          availableLanguage: 'he',
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${LANDING_URL}#website`,
        name: APP_DISPLAY_NAME,
        url: LANDING_URL,
        inLanguage: 'he',
        description: LANDING_DESCRIPTION,
        publisher: { '@id': `${LANDING_URL}#org` },
      },
    ],
  }
}

/** תגיות ה-<head> של דף הנחיתה (מוזרקות ל-index.html ב-build; מקור אמת יחיד). */
export function buildLandingHead(): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
  const jsonLd = JSON.stringify(buildLandingJsonLd()).replace(/</g, '\\u003c')
  return [
    `<title>${esc(LANDING_TITLE)}</title>`,
    `<meta name="description" content="${esc(LANDING_DESCRIPTION)}" />`,
    `<meta name="keywords" content="${esc(LANDING_KEYWORDS)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    `<link rel="canonical" href="${LANDING_URL}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${LANDING_URL}" />`,
    `<meta property="og:site_name" content="${APP_DISPLAY_NAME}" />`,
    `<meta property="og:locale" content="he_IL" />`,
    `<meta property="og:title" content="${esc(LANDING_TITLE)}" />`,
    `<meta property="og:description" content="${esc(LANDING_DESCRIPTION)}" />`,
    `<meta property="og:image" content="${LANDING_OG_IMAGE_URL}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Vantix – משלוחי אוכל והזמנת אוכל בזול" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(LANDING_TITLE)}" />`,
    `<meta name="twitter:description" content="${esc(LANDING_DESCRIPTION)}" />`,
    `<meta name="twitter:image" content="${LANDING_OG_IMAGE_URL}" />`,
    `<script type="application/ld+json">${jsonLd}</script>`,
  ].join('\n    ')
}
