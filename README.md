# Interactive Mathematical Art Lab

TR/EN destekli, statik ve bağımlılıksız bir matematiksel sanat laboratuvarı.
Sayfa; matematiksel eğri yükleyicilerini ve yedi etkileşimli canvas modülünü
tek bir deneyimde birleştirir.

[Live Site](https://interactive-mathematical-artlab.netlify.app/)
[GitHub](https://github.com/AnubisZk/interactive-mathartlab)
[ZSK Solutions](https://www.zsksolutions.net.tr)

## Özellikler

- Türkçe / İngilizce dil anahtarı
- Matematiksel eğri animasyon galerisi
- Formül, kod kopyalama ve HTML indirme destekli modal önizlemeler
- Mandelbrot, Sierpinski, Fibonacci, Fourier, Lissajous, Rose Curve ve Clifford Attractor modülleri
- Her lab modülünde canlı canvas, parametre slider'ları, başlat/durdur, sıfırla ve kod kopyalama
- Her lab modülünde hazır preset butonları
- Canvas çıktısını PNG olarak indirme
- Rose Curve modülünde parametre animasyonları ve yaprak sayısı kuralı:

```text
Formül:
r = a cos(kθ)

k tek ise:
yaprak sayısı = k

k çift ise:
yaprak sayısı = 2k
```

## Features

- Turkish / English language switch
- Mathematical curve animation gallery
- Modal previews with formula notes, copyable code, and HTML download
- Mandelbrot, Sierpinski, Fibonacci, Fourier, Lissajous, Rose Curve, and Clifford Attractor modules
- Live canvas, parameter sliders, start/stop, reset, and copy-code controls in every lab module
- Preset buttons in every lab module
- Download the current canvas output as a PNG
- Rose Curve parameter animations and odd/even petal-count rule

## Dosyalar

- `index.html`: ana sayfa
- `style.css`: eğri galerisi ve modal stilleri
- `main.js`: eğri galerisi, dil anahtarı ve modal davranışları
- `lab/`: Interactive Mathematical Art Lab modülleri
- `original.html`, `original.css`, `original.js`: orijinal standalone demo

## Yerelde Çalıştırma

```bash
python3 -m http.server 8000
```

Sonra tarayıcıda `http://localhost:8000` adresini aç.

## GitHub Pages

1. Dosyaları GitHub reposuna commit ve push et.
2. Repository içinde **Settings -> Pages** bölümüne gir.
3. **Deploy from a branch** seç.
4. Branch olarak `main`, klasör olarak `/ (root)` seç.
5. Kaydet. Site `https://<kullanici-adi>.github.io/<repo-adi>/` adresinde yayınlanır.

Bu proje build adımı gerektirmez; herhangi bir statik hosting veya cPanel dosya yöneticisine doğrudan yüklenebilir.
