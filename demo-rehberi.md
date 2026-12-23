# Nmap Sunumu — Ekran Görüntüsü, Kullanım ve Canlı Demo Rehberi

Bu rehber, sunumu sınıfta kusursuz sunmanız, dilerseniz kendi bilgisayarınızdan gerçek Nmap/Zenmap ekran görüntüleri eklemeniz ve sınıfta internet kısıtı olsa bile sıfır riskle demo yapmanız için hazırlanmıştır.

---

## 1. Sunumu Açma ve Kısayollar

`index.html` dosyasını doğrudan Chrome, Edge veya Firefox ile çift tıklayarak açabilirsiniz (**internetsiz %100 çalışır**).

| Tuş / İşlem | Görev |
|---|---|
| `→` / `←` veya `Space` | Sonraki / önceki slayta geçiş |
| `F` | Tam ekran sunum modu |
| `1`, `2`, `3`, `4` *(Slayt 12'de)* | Terminal çıktısındaki 4 analiz adımını ve 3D port radarını eşzamanlı vurgular |
| `3D Katmanları Aç` *(Slayt 6'da)* | `-A` bileşenlerini 3 boyutlu katmanlar hâlinde açar/birleştirir |
| `Sürükle & Tıkla` *(Slayt 8'de)* | 3D Zenmap ağ topolojisini döndürür ve cihaz portlarını gösterir |
| **Mobil Notlar** | Telefondan okumak ve 10 dk süreyi takip etmek için `konusmaci.html` dosyasını açın |

---

## 2. Kendi Bilgisayarınızdan Gerçek Ekran Görüntüsü Ekleme (Opsiyonel)

Sunum şu an hiçbir ek dosyaya ihtiyaç duymadan 3D Zenmap topolojisi (Slayt 8) ve satır vurgulu `scanme.nmap.org` çıktısıyla (Slayt 12) eksiksiz çalışır. Buna ek olarak kendi bilgisayarınızdan aldığınız gerçek ekran görüntülerini de tek tıkla gösterebilirsiniz:

### Adım 1 — Nmap & Zenmap Kurulumu
1. Resmi indirme sayfasına gidin: `https://nmap.org/download.html`
2. Windows için güncel kararlı yükleyiciyi (`nmap-7.99x-setup.exe`) kurun. Kurulumda **Npcap** ve **Zenmap GUI** kutularının seçili olduğundan emin olun.
3. Yeni bir PowerShell / Komut İstemi penceresinde `nmap --version` yazarak kurulumu doğrulayın.

### Adım 2 — 4 Güvenli ve Yasal Komut

> **Yasal Hatırlatma:** Yalnızca kendi yerel ağınızda veya Nmap projesinin yasal test hedefi `scanme.nmap.org` üzerinde çalıştırın. `scanme.nmap.org` için günde en fazla birkaç tarama yapın; exploit veya brute-force çalıştırmayın.

1. **Yerel Ağ Cihaz Keşfi (Sadece kendi ev/lab ağınızda):**
   ```powershell
   nmap -sn 192.168.1.0/24
   ```
   *(Not: Ekran görüntüsü alacaksanız kişisel cihaz adlarını kırpabilirsiniz.)*

2. **Standart Servis & Varsayılan NSE Taraması (`scanme.nmap.org`):**
   ```powershell
   nmap -sT -sV -sC -p 22,80,9929,31337 scanme.nmap.org
   ```
   *(Yetkisiz kullanıcıda da sorunsuz çalışır; 10–15 saniyede biter.)*

3. **Web Güvenliği Odaklı NSE Taraması:**
   ```powershell
   nmap -sT -p 80 --script http-title,http-headers,http-methods scanme.nmap.org
   ```

4. **Zenmap Topoloji Ekran Görüntüsü:**
   - **Zenmap** uygulamasını açın.
   - `Target` alanına `scanme.nmap.org` yazın, `Profile` olarak **Quick scan** seçip **Scan** düğmesine basın.
   - Tarama bittiğinde **Topology** sekmesinin ekran görüntüsünü alın.

### Adım 3 — Ekran Görüntülerini Sunuma Bağlama
Aldığınız iki PNG dosyasını doğrudan bu klasördeki `screenshots/` altına aşağıdaki tam adlarla kaydedin:
- `screenshots/zenmap.png` → Slayt 8'deki **"Ekran Görüntüsü"** düğmesine basıldığında otomatik görünür.
- `screenshots/scanme-output.png` → Slayt 12'deki **"Ekran Görüntüsü"** düğmesine basıldığında otomatik görünür.

---

## 3. Sınıfta Canlı Demo Yaparken Okul Ağı B-Planı

Üniversite Wi-Fi ağları sıkça ICMP ping ve ham SYN (`-sS`) paketlerini güvenlik duvarında engeller. Sınıfta canlı terminal açacaksanız şu stratejiyi izleyin:
1. **Canlı demo komutu (hızlı ve en güvenilir):**
   ```powershell
   nmap -sT -Pn -sV -p 80 --script http-title,http-headers scanme.nmap.org
   ```
   - `-sT` yönetici izni gerektirmez.
   - `-Pn` okul ağı ping'i bloklasa bile taramayı başlatır.
   - Tek port (`80`) seçildiği için 5–8 saniyede tamamlanır.
2. **Ağ kısıtlı veya internet yavaşsa:** Hiç paniklemeden doğrudan **Slayt 12**'ye geçip `1`–`4` tuşlarıyla etkileşimli terminal çıktısı analizini yapın; sunum akışı hiç kesilmez.
