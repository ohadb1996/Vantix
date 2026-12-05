# Vantix (com.vantix.app) — מה אוהד צריך לעשות בעצמו

**תאריך:** 4 בדצמבר 2026 (Asia/Jerusalem). **אין הגשות לחנויות.** כל מה שכתוב כאן הוא רק מה שרק אוהד יכול או צריך לאשר. הקוד, הטיוטות המשפטיות וטיוטת ה-listing מוכנים בענף `chore/store-readiness` (לא ממוזג, לא נפרס).

## 0. סדר מומלץ

1. אישור בקונסול של Play לאיפוס מפתח ההעלאה (סעיף 1)
2. מפתח חתימה ל-Android (סעיף 2)
3. אישור טיוטות משפטיות והשלמת פרטי המפעיל (סעיף 4)
4. אישור שמיזוג הענף ופריסת hosting (כדי ש-/privacy ו-/terms יהיו חיים) (סעיף 5)
5. iOS: אישור חתימה/צוות/פרופיל (סעיף 3)
6. חשבון דמו וצילומי מסך (סעיף 6)
7. מילוי טפסי החנויות (סעיף 7)
8. אישור מפורש להעלאת build ל-TestFlight ול-Play Internal testing
9. רק אז, בלחיצה של אוהד בלבד: שליחה לבדיקה (Submit for review / Send for review)

## 1. Play — לוודא שאיפוס מפתח ההעלאה אושר

הבקשה הוגשה ב-26 בנובמבר 2026. ה-API של Play לא חושף את הסטטוס, אז צריך לבדוק ידנית:

1. https://play.google.com/console → האפליקציה **Vantix** (`com.vantix.app`)
2. תפריט שמאלי: **Test and release** → **App integrity** → לשונית **Play app signing** → **Settings**
3. תחת **Upload key certificate** מוצג טביעת האצבע הפעילה, ותחת **Request upload key reset** מוצג סטטוס/היסטוריה
4. השוו את SHA-256 הפעיל לטביעה של התעודה החדשה שהוגשה: מתחילה ב-`D2:D4:44:58` ומסתיימת ב-`2D:70:75:0B`. אם זה תואם — האיפוס אושר.
5. אם עדיין לא אושר אחרי ~8 ימים: לבדוק את תיבת הדוא״ל של בעל חשבון Play (Google שולחת אישור/דחייה), ואם אין — **Help → Contact support** בקונסול.

**מה לדווח לנו:** "אושר" או "לא אושר/נדחה", והטביעה (SHA-1/SHA-256) הפעילה. אנחנו נוסיף אותה ל-Firebase ול-`google-services.json`.

## 2. Android — מפתח חתימה (upload keystore) ייעודי ל-com.vantix.app

אסור להשתמש במפתח של אפליקציית ה-Partners (`com.maxdelivery.couriers`).

המצב: על הקופסה אין keystore של Vantix. התעודה שהוגשה ב-26 בנובמבר נוצרה אצלכם, והמפתח הפרטי שלה לא אצלנו. בחרו אחד:

- **א. יש לכם את ה-keystore התואם לתעודה שהוגשה:** העבירו לנו אותו (קובץ `.jks` + alias + סיסמאות) בערוץ בטוח שתבחרו, או שלחו רק אחרי שאישרתם את הערוץ. אנחנו נשמור אותו ב-`/home/box/secrets/android-vantix/`, לא בגיט (`android/keystore.properties` כבר ב-.gitignore).
- **ב. אין ולא יהיה:** אשרו לנו במפורש "אפשר ליצור keystore חדש ל-Vantix". ניצור אחד ייעודי, נחלץ ממנו תעודה (`upload_certificate.pem`), ואתם תגישו **בקשת איפוס חדשה** (שוב ~2 ימי המתנה). אל תשכחו שהבקשה הקודמת צריכה להיסגר/להיות מוחלפת.

אחרי שהאיפוס מאושר והמפתח אצלנו, אנחנו: מעדכנים SHA-1/SHA-256 ב-Firebase (`vantix-client`), מורידים `google-services.json` מעודכן, ובונים AAB חתום.

## 3. iOS — חתימה, צוות ופרופיל

מה כבר אומת (קריאה בלבד): Bundle ID `com.vantix.app` רשום ב-Apple Developer (Team `4V7MN36663`), רשומת האפליקציה ב-ASC קיימת (Apple ID `6785395710`), אינטגרציית App Store Connect **MaxDelivery** קיימת ב-Codemagic.

מה אוהד צריך לאשר/לבצע:
1. ב-**Apple Developer → Identifiers → com.vantix.app → Capabilities**: להפעיל **Push Notifications** (נדרש בגלל `aps-environment` שנוסף ב-entitlements). אחרת הבנייה/העלאה ייכשלו או ההתראות לא יעבדו.
2. ב-**Codemagic → Teams → Integrations → App Store Connect → MaxDelivery**: לוודא שהאינטגרציה פעילה (מפתח API תקף).
3. ב-**Codemagic → Vantix → Code signing identities**: לוודא שיש/ייווצר Distribution certificate + App Store provisioning profile ל-`com.vantix.app` (או לאשר ל-Codemagic ליצור אוטומטית עם האינטגרציה).
4. ב-**Codemagic → Vantix**: לוודא שה-workflow שרץ הוא **Vantix iOS** מ-`codemagic.yaml` (במסך מופיע עדיין "Default Workflow" מיוני). **לא להריץ build בלי אישור שלנו.** `submit_to_app_store` מוגדר `false`; `submit_to_testflight: true` נשאר.
5. **APNs → FCM:** ב-Firebase Console → Project settings → Cloud Messaging → אפליקציית ה-iOS `com.vantix.app` → להעלות APNs Authentication Key (.p8) או תעודה. ללא זה לא יגיעו Push ב-iOS.

## 4. טיוטות משפטיות — לאשר ולהשלים

קבצים: `docs/legal/privacy-policy-he.md`, `docs/legal/terms-of-use-he.md`, `docs/legal/account-deletion-he.md` (נבנים ל-`public/privacy.html`, `public/terms.html`, `public/account-deletion.html`).

1. לקרוא ולאשר (מומלץ עם עורך דין ישראלי — חוק הגנת הפרטיות כולל תיקון 13, חוק הגנת הצרכן).
2. להשלים את המקומות המסומנים **[להשלמה]**:
   - שם משפטי של המפעיל
   - מספר עוסק / ח.פ.
   - כתובת רשומה
   - תקופת שמירת רשומות חשבונאיות
   לא מצאנו את הפרטים האלה בדפים הציבוריים של Vantix Partners. ב-Play החשבון רשום כפרטי (שם מוכר ב-Google Payments), ואוהד קבע שלא להמיר לעסק כרגע — **לא פרסמנו שם אדם פרטי בלי אישור**.
3. טלפון תמיכה לא מופיע (לא אושר). אפשר להוסיף אחרי אימות.
4. אישור מפורש להסיר את סימון "טיוטה" וה-`noindex` (`DRAFT=0 node scripts/build-legal-pages.mjs`) לפני הפריסה הסופית.
5. **אכיפת 30 יום:** הבקשה מתועדת ב-`Customers/{uid}` כ-`pending_deletion`, אבל **אין עדיין Cloud Function שמעבדת מחיקה** (מחיקת Auth + אנונימיזציה). עד שתאושר פונקציה — מישהו צריך לטפל ידנית תוך 30 יום, כי המדיניות מבטיחה זאת. צריך החלטה: לבנות פונקציה (ופריסה באישור שלך) או להתחייב לטיפול ידני.
6. אלכוהול: התנאים כוללים הצהרה "בשלב זה Vantix אינה מאפשרת מכירת אלכוהול". אין אכיפה בקוד. אם עסק יעלה אלכוהול לתפריט — ההצהרה לא נכונה. לשקול חסימה/בדיקה.

## 5. פריסה (רק באישור "מאשר פריסה")

הענף `chore/store-readiness` **לא ממוזג ולא נפרס**. כדי ש-`https://vantix.web.app/privacy`, `/terms`, `/account-deletion` יהיו חיים נדרשים:
1. אישור מיזוג ל-`main` (קיימים עוד ענפים פעילים של עובדים אחרים: `feat/landing-seo`, `feat/customer-wallet` — יש לוודא שאין התנגשות)
2. אישור `npm run deploy:prod` (hosting בלבד)
3. לאחר הפריסה: לפתוח את שלוש הכתובות ולוודא שהן נטענות (ולא את אפליקציית ה-SPA)

## 6. תוכן שרק אוהד מספק

- חשבון דמו עם עסקים ותפריט לדוגמה (לא נתוני ייצור אמיתיים) לצילומי מסך
- צילומי מסך: ראו `docs/store-listing.md` סעיף 7 (גדלים ומסכים)
- Support URL ל-Apple (חובה)
- אישור סופי של שם האפליקציה בחנות (ב-ASC הוא כרגע `vantix`)
- **[לא ודאי]** האם Apple Pay פעיל בפועל באפליקציית ה-iOS (לפני שהוא נשאר בטקסט של Apple)
- סיכון ביקורת: אמצעי תשלום קריפטו ויתרת ארנק בפנימי. Apple עשויה לשאול. נימוק מוצע: תשלום על מוצרים ושירותים פיזיים (אוכל ומשלוח), ללא מכירת תוכן דיגיטלי.

## 7. טפסים בקונסולות (הפירוט המלא ב-`docs/store-listing.md`)

**Play Console — Vantix:**
- Monitor and improve / Policy → **App content**: Privacy policy URL, **Data safety**, **Target audience and content (18+)**, **Content ratings (IARC)**, **Ads (לא)**, **App access** (אם נדרש חשבון דמו לבודק), **Foreground/location declarations** אם יידרשו, Account deletion URL
- **Main store listing**: טקסטים, אייקון 512, Feature graphic, צילומי מסך
- **לא ללחוץ Publish / Send for review**

**App Store Connect — Vantix (6785395710):**
- App Information: קטגוריות, **Age Rating** (שאלון), Privacy Policy URL, תוכן Copyright
- **App Privacy** (Get Started → Edit → Publish — מילוי נתונים אינו שליחה לבדיקה)
- גרסה 1.0: תיאור, מילות מפתח, Promotional text, Support URL, צילומי מסך, **App Review Information** (איש קשר, חשבון דמו להתחברות, הערות)
- **Content Rights**: להצהיר
- **לא ללחוץ Add for Review / Submit for Review**

## 8. מה כן מוכן בקוד (ענף `chore/store-readiness`)

- iOS: `ITSAppUsesNonExemptEncryption=false`, entitlements עם `aps-environment`, `UIBackgroundModes: remote-notification`, חיווט APNs→FCM ב-AppDelegate, `PrivacyInfo.xcprivacy`, יעד iOS 15
- Android: `POST_NOTIFICATIONS`, `targetSdk`/`compileSdk` 36, `versionCode` 2
- מחיקת חשבון בהגדרות + קישורי מדיניות/תנאים
- עמודי מדיניות/תנאים/מחיקה סטטיים וכללי hosting מתאימים
- `submit_to_app_store: false` נשאר ב-`codemagic.yaml`

## 9. מה נשאר חסום עד שאוהד פועל

| חסם | תלוי ב |
|---|---|
| Build חתום ל-Android | סעיפים 1+2 |
| Push ב-iOS | סעיף 3 (סעיפים 1 ו-5) |
| URL מדיניות חי | סעיפים 4+5 |
| Build ל-TestFlight / Play Internal | אישור מפורש להעלאה + סעיפים 1–3 |
| טפסים ותמונות | סעיפים 6+7 |
| שליחה לבדיקה | אוהד בלבד |

## עדכון 5 בדצמבר 2026

- פרטי המפעיל (שם משפטי, ח.פ./ע.מ., כתובת רשומה) **עדיין לא נמצאו** בדפי הפרטיות והתנאים של Vantix Partners (רק דוא״ל `vantixsupport@gmail.com` ושורת © Vantix). המציינים `[להשלמה]` נשארו.
- ב-Apple Developer, היכולת **Push Notifications כבר מופעלת** על `com.vantix.app`. נשאר להעלות מפתח APNs ל-Firebase (ראו סעיף 3.5).
- פרופיל `Vantix App Store` (`ALC476LQV6`) ותעודת Distribution `GSRSWQRL22` פעילים עד 26 בנובמבר 2027, 18:11 שעון ישראל.
- נמצא keystore ייעודי בתיקיית הסודות של Vantix (תואם לטביעה שהוגשה לאיפוס). עדיין חסר אישור בקונסול של Play שהאיפוס אושר.
- **Sign in with Apple:** האפליקציה מציעה התחברות עם Google גם ב-iOS. לפי הנחיית App Store 4.8 יידרש גם כפתור Sign in with Apple, או הסתרת Google ב-iOS. זה לא מומש.
