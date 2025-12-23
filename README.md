# Stajyer - Akıllı Staj Yönetim Sistemi

Modern bir staj yönetim sistemi frontend uygulaması. React.js ve Vite kullanılarak geliştirilmiştir.

## Özellikler

- 🎨 Modern ve kullanıcı dostu arayüz
- 📱 Responsive tasarım
- 🔐 Kimlik doğrulama sistemi
- 📊 Dashboard ile staj ilerleme takibi
- 📝 Başvuru oluşturma ve yönetimi
- 📄 Evrak yükleme (CV ve rapor)
- 🔔 Bildirim sistemi
- 👤 Profil yönetimi

## Kurulum

1. Projeyi klonlayın veya indirin
2. Bağımlılıkları yükleyin:

```bash
npm install
```

3. Geliştirme sunucusunu başlatın:

```bash
npm run dev
```

4. Tarayıcınızda `http://localhost:3000` adresine gidin

## Demo Hesaplar

Sisteme giriş yapmak için aşağıdaki demo hesapları kullanabilirsiniz:

- **Öğrenci:** ogrenci@staj.com / 123456
- **Danışman:** danisman@staj.com / 123456
- **Firma:** firma@staj.com / 123456
- **Yönetici:** admin@staj.com / 123456

## Proje Yapısı

```
staj_frontend/
├── src/
│   ├── components/      # Yeniden kullanılabilir bileşenler
│   │   ├── Layout.jsx
│   │   ├── Sidebar.jsx
│   │   └── Header.jsx
│   ├── pages/          # Sayfa bileşenleri
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Profile.jsx
│   │   ├── CreateApplication.jsx
│   │   ├── UploadDocuments.jsx
│   │   ├── MyApplications.jsx
│   │   └── Notifications.jsx
│   ├── App.jsx         # Ana uygulama bileşeni
│   └── main.jsx        # Giriş noktası
├── index.html
├── package.json
└── vite.config.js
```

## Kullanılan Teknolojiler

- **React 18** - UI kütüphanesi
- **React Router DOM** - Sayfa yönlendirme
- **Vite** - Build tool ve dev server
- **React Icons** - İkon kütüphanesi

## Sayfalar

1. **Login** - Giriş sayfası
2. **Dashboard** - Ana kontrol paneli
3. **Profile** - Kullanıcı profili
4. **Create Application** - Yeni başvuru oluşturma
5. **Upload Documents** - Evrak yükleme
6. **My Applications** - Başvurularım
7. **Notifications** - Bildirimler

## Build

Production build oluşturmak için:

```bash
npm run build
```

Build dosyaları `dist` klasörüne oluşturulacaktır.

## Geliştirme

Proje Vite kullanılarak geliştirilmiştir. Hot Module Replacement (HMR) özelliği sayesinde değişiklikler anında yansır.

## Lisans

Bu proje eğitim amaçlı geliştirilmiştir.


