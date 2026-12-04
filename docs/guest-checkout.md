# הזמנה כאורח (Guest checkout)

ענפים: `feat/guest-checkout` ב-Vantix (לקוח) וב-maxDelivery-partners (`functions/`). לא מוזג ל-main ולא נפרס.

## ⚠️ דחוף — כללי RTDB על `Orders`

**עדכון:** התיקון מומש בענף partners `feat/guest-checkout` (קומיט `1e56592`, `database.rules.json` + `tests/rules/ordersCustomers.rules.test.mjs`), לא נפרס. כולל גם נעילת שדות ארנק ב-`Customers/$uid`. הטקסט למטה הוא ההצעה המקורית.

מרגע ש-Anonymous Auth פעיל, **כל אחד** יכול לקבל `auth != null` בלחיצה. הכללים הנוכחיים (`database.rules.json` ב-partners):

```json
"Orders": {
  ".read": "auth != null",
  "$orderId": {
    ".read": "auth != null",
    ".write": "auth != null && (!data.exists() || data.child('business_id').val() == auth.uid)"
  }
}
```

משמעות: משתמש אנונימי יכול **לקרוא את כל ההזמנות** (שמות, טלפונים, כתובות) וגם **ליצור הזמנה ישירות** ב-RTDB
(עוקף תשלום), כי `!data.exists()` מתיר כתיבה של כל צומת חדש.

הצעה (ההזמנות נוצרות ע"י הפונקציות דרך Admin SDK, שעוקף כללים; `createOrder` בצד הלקוח לא בשימוש):

```json
"Orders": {
  ".read": "auth != null && ((query.orderByChild == 'created_by_uid' && query.equalTo == auth.uid) || (query.orderByChild == 'business_id' && query.equalTo == auth.uid) || <ADMIN>)",
  ".indexOn": ["business_id", "status", "createdAt", "created_by_uid"],
  "$orderId": {
    ".read": "auth != null && (data.child('created_by_uid').val() == auth.uid || data.child('business_id').val() == auth.uid || <ADMIN>)",
    ".write": "auth != null && data.exists() && (data.child('business_id').val() == auth.uid || <ADMIN>)"
  }
}
```

`<ADMIN>` = `root.child('Admins/' + auth.uid + '/admin_type').val() == 'king_admin' || root.child('Admins/' + auth.uid + '/isApproved').val() == true || auth.token.email == 'maxdeliveryapplication@gmail.com'`
(לאמת מול מבנה `Admins` בפועל).

לפני החלה — לבדוק את כל הקוראים/כותבים:
- אפליקציית העסק: שאילתות לפי `business_id` (pending/accepted pickup) ועדכון `Orders/{id}` (useDeliverySubmit).
- אדמין: קריאת כל ההזמנות (vantixCustomersService, PendingJacobOrdersModal).
- לקוח: `getMyOrders` (לפי `created_by_uid`) ו-`subscribeToOrder` (קריאת צומת בודד).
- לבדוק ב-Rules Playground / אמולטור, ואז לפרוס **רק** `database` (באישור).

פער קיים נוסף: `Customers/$uid` `.write: auth.uid == $uid` — משתמש (גם אנונימי) יכול לכתוב לשדות הארנק של עצמו.
מומלץ לחסום כתיבת לקוח ל-`wallet*`/`cashback*` (רק פונקציות).

## Firebase — צעדים

1. **Authentication → Sign-in method → Anonymous: Enabled** — ✅ בוצע 2026-12-04 (באישור אוהד) דרך
   `firebase deploy --only auth` עם `{"auth":{"providers":{"anonymous":true}}}` (מפעיל רק את הספק הזה; Email/Google ללא שינוי).
2. Authorized domains: `vantix.web.app` (קיים), `localhost` לבדיקות.
3. לפרוס את הפונקציות מענף partners `feat/guest-checkout` **לפני** פריסת הלקוח (אחרת אורח בכרטיס יקבל שגיאה,
   וייתכן זיכוי קאשבק לאורח עד שהדילוג בשרת חי). לא בוצע.
4. להחיל את תיקון הכללים למעלה (דחוף, לא בוצע).
5. מומלץ: מדיניות ניקוי משתמשים אנונימיים ישנים (Identity Platform → auto-delete anonymous users) אם רוצים.

## לקוח (Vantix)

- `AuthContext`: `user` = לקוח רשום בלבד (אנונימי → `null`, כך שארנק/פרופיל/ניווט/דירוג מסעדות לא משתנים);
  חדש: `authUser` (כולל אנונימי), `isGuestSession`, `ensureGuestSession()` (`signInAnonymously`). אין יצירת `Customers/{uid}` לאנונימי.
- לחיצה על מסעדה → תפריט ישירות (`shouldRequireLoginForMenu`), גם ברשימה, בחיפוש ובקרוסלה.
- `openCheckout`: אורח ממשיך ל-checkout; נכנס אנונימית ברקע (נדרש לחישוב משלוח), ושוב מוודא לפני תשלום.
- Checkout אורח (`GuestCheckoutDetails`): פרטים להזמנה בלבד (לא נשמרים), אמצעי תשלום: Google Pay, Apple Pay, קריפטו, מזומן,
  כרטיס חד-פעמי (מספר, MM/YY, CVV, ת.ז). אין יתרת ארנק, אין כרטיסים שמורים, אין "שמור כרטיס".
- `chargeAndPlaceOrder` לאורח בכרטיס: `payment.oneTimeCard` + `payment.cvv`.
- `AuthGuard allowGuestSession` על `/orders/:orderId` ו-`/orders/:orderId/crypto-pay`; `/wallet` (`RegisteredGuard`) ללא שינוי — אנונימי = אורח.
- `index.html`: משתמש אנונימי שמור לא מדלג על דף הנחיתה.
- ידוע: התחברות אחרי הזמנה כאורח מחליפה את המשתמש (לא `linkWithCredential`), כך שהזמנות האורח לא יופיעו בהיסטוריה של החשבון.

## שרת (partners `functions/`)

- `vantixCashbackLogic.ts` (מקור יחיד ללוגיקה טהורה): `shouldSkipCashbackForGuest`, `isAnonymousIdToken`,
  `GUEST_ALLOWED_PAYMENT_TYPES` / `isPaymentTypeAllowedForGuest`, `parseOneTimeCard`.
- `chargeVantixOrder`: אורח מזוהה לפי הטוקן המאומת (`firebase.sign_in_provider == "anonymous"`), לא לפי דגל מהלקוח;
  403 על `wallet_balance` או `savedPaymentId`; כרטיס חד-פעמי → `chargePayplus` עם כרטיס מלא, `createToken: false`, בלי שמירה;
  ההזמנה מקבלת `customer_is_guest: true` (צד שרת; ערך מהלקוח נמחק ב-`writeOrder`).
- `startVantixWalletCheckout`, `startVantixCryptoCheckout`: מסמנים `customer_is_guest` לאורח.
- `tokenizeVantixCustomerCard`: 403 לאנונימי.
- `creditVantixOrderCashback` (טריגרים `onVantixDeliveryCashback`, `onVantixPickupCashback`): דילוג אם `customer_is_guest`,
  ובדיקה שנייה `admin.auth().getUser(uid)` — אין providerData (אנונימי) → דילוג.
