# מנוי "Vantix לעסקים" — דף רכישה, gate, ומה שעדיין חסר ב-backend

ענף: `feat/vantix-business-subscription` (Vantix + maxDelivery-partners). **לא נפרס, לא מוזג.**

## מה בנוי
| איפה | מה |
|---|---|
| Vantix `src/shared/vantixBusinessPlans.ts` | מקור אמת יחיד: 3 מסלולים (Basic ₪30 / Premium ₪75 / VIP ₪150, כולל מע״מ), תקופות (חודשי / שנתי −20% / דו שנתי −25%), `monthlyPriceFor` / `billingAmountFor` / `savingsFor` (עיגול וחיוב זהים לפארטנרס), תוכן המסלולים, טבלת ההשוואה ושאלות נפוצות. מספרים לא סופיים מסומנים `TODO(Ohad)`. |
| Vantix `src/screens/business/*` | הדף `/business/subscription` (`ROUTES.BUSINESS_SUBSCRIPTION`): עצמאי (בלי ניווט הלקוחות), `noindex`, לא מקושר מדף הנחיתה ולא ב-sitemap. |
| Vantix `src/services/vantixBusinessSubscriptionService.ts` | **STUB** `startVantixSubscriptionCheckout` — זורק `VantixSubscriptionBackendNotReadyError`; הדף מציג "הרכישה תיפתח בקרוב". אין קריאת רשת / כתיבה. |
| Partners `shared/vantixBusinessSubscription.ts` | `isVantixSubscriptionActive`, `hasExistingMenu`, `shouldGateMenuCreation`, `buildVantixSubscriptionPageUrl`, ומתג `VANTIX_MENU_CREATION_GATE_ENABLED` (**כבוי**). |
| Partners `src/business/pages/Menu.tsx` | ה-gate: עסק בלי תפריט ובלי מנוי פעיל → הפניה ל-`https://vantix.web.app/business/subscription?businessId=…&returnTo=…/menu`. |

## ה-gate
- יוצרים תפריט חדש = עסק שאין לו אף קטגוריה ואף פריט ב-`BusinessMenus/{id}`. מי שיש לו תפריט **לא ננעל מעריכה**.
- אם מחקו את כל הקטגוריות והפריטים, העסק נחשב שוב "בלי תפריט" וייחסם בכניסה הבאה בלי מנוי.
- קריאת המנוי נכשלה → נכשל פתוח (לא חוסמים).
- מתג כבוי כברירת מחדל: בלי backend לרכישה, הפעלה תנעל עסקים חדשים מול דף שלא מחייב.

## מה עדיין צריך בצד השרת (לא נבנה)
1. **פונקציה** `createVantixBusinessSubscriptionPaymentLink` (callable/HTTP, `maxdeliveries`): מקבלת `{planId, frequency, businessId}` + ID token; מאמתת ש-uid = בעל העסק; מחשבת את הסכום בשרת (`billingAmountFor`, לא סומכת על הלקוח); מחזירה `{paymentUrl}`. אפשר לשכפל את `createSubscriptionPaymentLink` הקיימת (PayPlus) — **לא** להשתמש בה כמו שהיא: היא כותבת `Businesses/{id}/subscription` (מנוי המשלוחים).
2. **webhook** אחרי אישור תשלום שכותב `Businesses/{id}/vantixSubscription` = `{plan, frequency, amount, nextPaymentDate, lastPaymentAt, cancelledAt?, renewalFailedAt?}` (המבנה ב-`VantixSubscriptionState` בפארטנרס), + חידוש מתוזמן/ביטול כמו מנוי המשלוחים.
3. **כללי RTDB**: `Businesses/$uid/vantixSubscription` — `.validate: false` לכתיבה מהלקוח (כמו `subscription`). בלי זה, עסק חדש (`!data.exists()`) יכול לכתוב לעצמו מנוי בהרשמה.
4. **אכיפה** (ה-gate הנוכחי הוא UX בלבד): כלל על כתיבה ל-`BusinessMenus/{id}` או בדיקה בפונקציות הייבוא (`importMenuFromUrl`, סריקת תפריט) שדורשת מנוי פעיל כשאין תפריט.
5. **אימות בין דומיינים**: הדף ב-`vantix.web.app` והעסק מחובר ב-`vantix-partners.web.app`. `businessId` ב-URL הוא לא אימות. התחברות באותו חשבון Firebase ב-Vantix מייצרת גם פרופיל לקוח (`ensureCustomerProfileOnSignIn`). לשקול דף הרכישה גם בתוך אפליקציית העסקים, או custom token קצר-חיים.
6. אחרי רכישה: חזרה ל-`returnTo` (כבר מועבר בכתובת) — ה-success URL של הסולק.
7. כללי חנויות: הפניה לרכישת מנוי דיגיטלי מתוך אפליקציית iOS/Android נטענת מחוץ לאפליקציה — לבדוק מול הנחיות Apple/Google.
