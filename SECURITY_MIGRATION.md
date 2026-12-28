# Agartha Messenger — Firebase Email/Password Auth & Security Migration Guide

Bu kılavuz, **mevcut sohbetleri ve E2EE anahtarlarını kaybetmeden** `signInAnonymously()` + DB içi şifre hash'i yapısından **Firebase Authentication (Email/Password)** ve **Custom Claim (`admin: true`)** tabanlı sıkı güvenlik kurallarına güvenli geçiş adımlarını özetler.

---

## Neden bu geçiş önemli?

Mevcut kurallarda `"auth != null"` koşulu, anonim giriş açık olduğu için `firebase-config.js` değerlerini gören herkes tarafından sağlanabiliyordu:

- `config/adminHash` okunabiliyordu (offline brute-force riski).
- `users/$userId` kayıtları (`isAdmin`, `passwordHash`, `passwordSalt`, profil vb.) herhangi bir anonim oturumla okunup değiştirilebiliyordu.
- `config/mainGroup`, `config/drive` ve `config/ai` gizli ayarlarına yetkisiz erişim riski vardı.

Yeni `database.rules.json`:
1. `auth.token.firebase.sign_in_provider !== 'anonymous'` şartıyla **tüm anonim erişimi tamamen kapatır**.
2. `config/adminHash` yolunu tamamen emekliye ayırır (`.read: false`, `.write: false`).
3. `config/drive`, `config/ai` ve `aiTraining` yollarını yalnızca **`auth.token.admin === true`** (Custom Claim) yetkisine açar.
4. `users/$userId` yazma yetkisini yalnızca **hesap sahibi** (`auth.uid === $userId` veya `authLinks/<uid>/userId === $userId`) ya da **admin** ile sınırlar; `isAdmin` ve `active` alanlarını **yalnızca admin** değiştirebilir.
5. `authLinks/<uid>` haritası sayesinde mevcut kullanıcı ID'leri ve **tüm E2EE grup/mesaj anahtarları korunur**.

---

## Sıfır Veri Kayıplı Geçiş Sırası (5 Adım)

### Adım 1 — Firebase Console'da Email/Password Auth aç
1. **Firebase Console → Build → Authentication → Sign-in method**
2. **Email/Password** sağlayıcısını **Enable** yap. *(Henüz Anonymous Auth'u kapatma!)*
3. Aynı ekranda **Users → Add user** ile kendi admin e-posta/şifreni oluştur ve oluşan **UID** değerini kopyala.

### Adım 2 — Admin Custom Claim ata (tek seferlik)
Bilgisayarında Firebase Console → Project Settings → Service Accounts → **Generate new private key** ile bir JSON indir *(asla GitHub'a commit etme!)* ve çalıştır:

```bash
npm install firebase-admin
export GOOGLE_APPLICATION_CREDENTIALS="/tam/yol/serviceAccountKey.json"
node scripts/set-admin-claim.mjs <ADMIN_FIREBASE_UID> true
```

İşlem bitince indirdiğin JSON anahtarını sil.

### Adım 3 — Uygulamayı `hybrid` modda yayınla
Bu PR'daki `agartha-web/auth-migration.js` dosyası `MODE = "hybrid"` ile gelir:
- Her mevcut arkadaş **bir kez** kendi e-posta/şifresiyle Firebase Auth hesabı oluşturur (veya giriş yapar) ve `AgarthaAuth.linkLegacyUser(db, user, existingUserId)` ile eski hesabını yeni Firebase UID'sine bağlar.
- `authLinks/<uid>` eşleşmesi sayesinde hiçbir sohbet, grup veya E2EE anahtarı kaybolmaz.
- Bağlama tamamlanınca `AgarthaAuth.clearLegacyPasswordFields(db, userId)` çağrılarak eski `passwordHash`/`passwordSalt` alanları temizlenir.

### Adım 4 — Yeni `database.rules.json` kurallarını yayınla
Tüm üyeler hesaplarını bağladıktan sonra:
1. **Firebase Console → Realtime Database → Rules**
2. Bu repodaki [`database.rules.json`](./database.rules.json) dosyasının içeriğini yapıştırıp **Publish** et.
3. **Authentication → Sign-in method → Anonymous** sağlayıcısını kapat (**Disable**).

### Adım 5 — Ek Sertleştirme (Önerilen)
- **Google Cloud Console → Credentials → Browser API Key:** `HTTP referrers` kısıtlaması ekleyip yalnızca kendi domain'ini ve `localhost`'u bırak.
- **Firebase App Check:** reCAPTCHA v3 / Enterprise sağlayıcısını etkinleştir.
- **Strict Mod:** `agartha-web/auth-migration.js` içinde `MODE = "strict"` yap ve `app.js` içindeki eski `signInAnonymously()` çağrısını kaldır.
- **Şifre gizliliği:** Bu PR `agartha-web/index.html` içindeki `login-code` ve `reg-password` alanlarını `type="password"` olarak günceller.

---

## Dosyalar

- `database.rules.json` — Yeni sıkı Firebase Realtime Database güvenlik kuralları
- `agartha-web/auth-migration.js` — Email/Password Auth, Custom Claim admin kontrolü ve `authLinks` yardımcı modülü
- `agartha-web/firebase-config.example.js` — Gizli bilgi içermeyen örnek config şablonu
- `scripts/set-admin-claim.mjs` — Admin Custom Claim atama aracı
