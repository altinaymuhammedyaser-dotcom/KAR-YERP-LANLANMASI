# Google (Gmail) ile Giriş Kurulumu

Site statik olduğu için gerçek Google OAuth, Google Cloud Console'dan alınacak bir **istemci kimliği (Client ID)** ile çalışır. Kimlik tanımlandığında:

- "Google ile kayıt ol / giriş yap" butonu Google hesap seçicisini açar,
- Tarayıcıda oturum açık bir Gmail hesabı varsa **One Tap** ile "bu hesapla devam et" seçeneği gelir,
- Seçilen hesabın e-posta ve adı oturuma yazılır ve üye paneline yönlendirilir.

## 1. Google Cloud Console

1. https://console.cloud.google.com/ adresine git.
2. Yeni proje oluştur (ör. `akilli-kariyer`).
3. **API ve Kimlik Bilgileri → Kimlik Bilgileri → Kimlik bilgisi oluştur → OAuth istemci kimliği**.
4. Uygulama türü: **Web uygulaması**.
5. **Yetkili JavaScript kaynakları** bölümüne şunları ekle:
   - `https://akillikariyer.netlify.app`
   - `http://localhost` (yerel test için)
6. **Yetkili yönlendirme URI'leri** bölümüne:
   - `https://akillikariyer.netlify.app`
   - `http://localhost`
7. Oluşturulan **İstemci kimliğini** kopyala.

## 2. Projeye tanımla

`netlify-src/assets/js/google-config.js` dosyasını aç ve boş alanı kimlikle değiştir:

```js
window.AK_GOOGLE_CLIENT_ID = 'SİZİN-İSTEMCİ-KİMLİĞİ.apps.googleusercontent.com';
```

Deploy sonrası `https://akillikariyer.netlify.app/register` ve `/login` sayfalarındaki Google butonu gerçek akışı kullanır.

## 3. Davranış

- **Client ID boşsa:** buton demo akışını açar (Gmail adresi girilir, oturum oluşturulur); ayrıca "Yeni Gmail hesabı oluştur" bağlantısı Google'un resmi kayıt sayfasına gider.
- **Client ID doluysa:** gerçek Google OAuth kullanılır. `select_account` ile hesap seçimi zorunlu kılınır; oturum açık hesap varsa One Tap önerisi gösterilir.

## Not

Statik sürümde ID token'ın sunucuda doğrulanması yapılamaz; oturum bilgisi tarayıcıda saklanır. Üretimde güvenlik için token doğrulaması bir sunucu (veya Netlify Function) üzerinden yapılmalıdır.
