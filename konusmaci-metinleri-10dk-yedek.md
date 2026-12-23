# Nmap (Network Mapper) — 10 Dakikalık Konuşmacı Metinleri

- **Sunan:** Atakan Albayrak
- **Ders Kapsamı:** 1. Web Güvenliği ve Sızma Testi (24 Aralık)
- **Slayt Sayısı:** 13 Slayt
- **Hedef Sunum Süresi:** **10 dakika 00 saniye**
- **Mobil Okuma:** Telefondan okumak için doğrudan `konusmaci.html` dosyasını kullanabilirsiniz.

---

## Slayt 01 — Kapak: Nmap (Network Mapper)
**Süre:** `[~0 dk 25 sn]`

Merhaba hocam, merhaba arkadaşlar. Ben Atakan Albayrak. Bugün Web Güvenliği ve Sızma Testi kapsamında ağ keşfi ve port analizi için kullanılan Nmap, yani Network Mapper yazılımını tanıtacağım.

Bu sunumda Nmap’in geliştirilme amacını, temel tarama özelliklerini, kullanım alanlarını, web güvenliği komutlarını ve gerçek bir tarama çıktısının nasıl yorumlandığını aktaracağım.

---

## Slayt 02 — Nmap Nedir? Geliştirilme Amacı
**Süre:** `[~0 dk 45 sn]`

Nmap, bir ağdaki aktif cihazları, açık portları ve çalışan servisleri görünür kılan ücretsiz ve açık kaynaklı bir ağ tarayıcısıdır. İlk kez 1997 yılında Gordon "Fyodor" Lyon tarafından Phrack dergisinin 51. sayısında yayımlandı; bugün 7.99 serisiyle Linux, Windows ve macOS üzerinde çalışıyor.

Bir sistem yöneticisi ya da güvenlik uzmanı olarak ağda hangi cihazların ayakta olduğunu ve hangi portların dış dünyaya açık kaldığını görmeden güvenliği yönetemezsiniz. Nmap tek bir sunucudan büyük kurumsal ağlara kadar bu saldırı yüzeyini haritalar ve güncel ağ envanterini çıkarır.

---

## Slayt 03 — Sızma Testi Zincirinde Nmap'in Yeri
**Süre:** `[~0 dk 50 sn]`

Aynı ders kapsamında Burp Suite, OWASP ZAP, SQLmap ve Metasploit gibi araçlar da yer alıyor. Tüm sızma testi sürecini dört halkalı bir zincir gibi düşünürsek, Nmap en baştaki ilk adımdır; yani keşif ve bilgi toplama aşamasıdır.

Nmap hedefte 80 veya 443 dışında örneğin 8080 ya da 8443 gibi unutulmuş bir web portu olduğunu gösterir; bu hedef Burp Suite veya OWASP ZAP ile test edilir. Web betikleriyle bulunan dinamik yollar SQLmap’e, eski servis sürümleri ve XML tarama çıktısı ise doğrudan Metasploit’e veri sağlar. Sonraki tüm testler bu keşif haritası üzerine kurulur.

---

## Slayt 04 — Cihaz Keşfi ve 6 Resmi Port Durumu
**Süre:** `[~0 dk 50 sn]`

Nmap taramaya önce cihaz keşfiyle, yani Host Discovery ile başlar. Port taraması yapmadan sadece ağdaki canlı IP adreslerini listelemek için eksi s-n kullanılır. Karşıdaki güvenlik duvarı ping isteklerini engelliyorsa Nmap hedefi kapalı sanabilir; bunu aşmak için eksi P-n ile keşif atlanıp doğrudan port taramasına geçilir.

Sonuçlar altı resmi port durumuna ayrılır. Open, aktif bir uygulamanın bağlantı beklediğini gösterir. Closed, porta ulaşıldığını ama arkada dinleyen servis olmadığını belirtir. Filtered ise güvenlik duvarının paketleri engellediğini söyler. Ayrıca unfiltered duvar kuralı haritalamasında, open-filtered UDP gibi yanıtsız taramalarda, closed-filtered ise yalnızca Idle Scan sırasında görülür.

---

## Slayt 05 — Port Tarama Türleri: `-sS`, `-sT` ve `-sU`
**Süre:** `[~1 dk 00 sn]`

Nmap’te en çok kullanılan üç port tarama tekniği TCP SYN, TCP Connect ve UDP taramasıdır.

Varsayılan yöntem olan eksi s-S yarım açık taramadır. Nmap bir SYN paketi gönderir, SYN-ACK alınca bağlantıyı tamamlamadan RST ile kapatır. Hızlıdır ve uygulama katmanı loglarına daha az yansır, ancak ham paket ürettiği için yönetici yetkisi gerektirir.

Yönetici yetkisi yoksa Nmap otomatik olarak eksi s-T, yani TCP Connect’e geçer; işletim sisteminin normal bağlantı çağrısıyla üçlü el sıkışmayı tamamladığı için hedef kayıtlarda kolayca görünür. Eksi s-U ise DNS, SNMP ve DHCP gibi UDP servislerini yoklar; bağlantısız yapı ve ICMP hız sınırları nedeniyle TCP’den yavaştır.

---

## Slayt 06 — Derin Keşif: `-sV`, `-O` ve Agresif Tarama (`-A`)
**Süre:** `[~0 dk 50 sn]`

Bir portun açık olduğunu görmek tek başına yetmez; çünkü 80 numaralı portta güncel bir sunucu da çalışıyor olabilir, yıllardır yama almamış eski bir sürüm de. Eksi s-V parametresi, açık portlara özel protokol yoklamaları gönderip çalışan yazılımın adını ve sürümünü tespit eder.

Eksi O parametresi ise TCP/IP yığınındaki TTL ve pencere boyutu gibi parmak izleriyle hedef işletim sistemini tahmin eder. Sağdaki katmanlarda yer alan eksi A, yani agresif tarama, tek bayrakla bu ikisine varsayılan betikleri ve ağ yolu izlemeyi ekler. Alt taraftaki T0–T5 şablonlarıyla hız ayarlanır; pratikte T3 veya T4 en dengeli seçenektir. Agresif tarama yüksek iz bıraktığı için yalnızca izinli denetimlerde tercih edilir.

---

## Slayt 07 — NSE: Nmap Scripting Engine
**Süre:** `[~0 dk 45 sn]`

Nmap’i sıradan bir port tarayıcıdan ayıran en güçlü bileşen NSE, yani Nmap Scripting Engine’dir. Lua diliyle yazılmış 600’den fazla hazır betikle gelir ve resmi belgelerde 15 kategori altında toplanır.

Bu kategoriler üç risk katmanında sınıflandırılabilir: İç katmandaki default, safe ve discovery servisi yormadan bilgi toplar; eksi s-C doğrudan default grubunu çalıştırır. Orta katmanda bilinen CVE açıklarını yoklayan vuln ve kimlik doğrulama zayıflıklarını kontrol eden auth yer alır. Dıştaki intrusive, brute, exploit ve dos kategorileri ise sistem kesintisi riski taşıdığı için yalnızca yazılı izinli laboratuvarlarda kullanılır. Mantıksal ifadelerle farklı kategoriler birleştirilerek hedefe özel taramalar yapılabilir.

---

## Slayt 08 — Zenmap Grafik Arayüzü ve Çıktı Formatları
**Süre:** `[~0 dk 45 sn]`

Nmap komut satırı odaklıdır ancak görsel analiz ve sunum için resmi grafik arayüzü Zenmap vardır. Hazır tarama profilleri sunar, farklı günlerin sonuçlarını kıyaslar ve etkileşimli ağ topolojisi çıkarır; bir düğüme tıklandığında o cihazın açık veya filtreli port özeti doğrudan görünür.

Raporlama tarafında üç temel çıktı formatı bulunur: okunabilir normal metin için eksi o-N, tek satırlık komut satırı araması için eksi o-G ve araç entegrasyonu için kritik olan XML formatı eksi o-X. Eksi o-A ile bu üç format tek seferde kaydedilir. Kurulumla gelen Ncat veri aktarımı, Ndiff tarama farkı analizi, Nping ise özel paket üretimi için kullanılır.

---

## Slayt 09 — Nmap'in Başlıca Kullanım Alanları
**Süre:** `[~0 dk 40 sn]`

Nmap yalnızca sızma testinde değil, hem savunma hem saldırı simülasyonu tarafında beş temel sahada kullanılır.

Web güvenliği ve sızma testlerinde saldırı yüzeyini, standart dışı HTTP portlarını ve zayıf TLS yapılandırmalarını çıkarır. Kurumsal güvenlik denetimlerinde düzenli taramalar Ndiff ile karşılaştırılarak ağda habersiz açılmış yeni servisler yakalanır. Günlük BT tarafında ise güncel ağ envanteri tutma, bakım sonrası servis erişilebilirliğini doğrulama ve güvenlik duvarı ya da IDS kurallarını sınama amacıyla kullanılır.

---

## Slayt 10 — Somut Kullanım Örnekleri: Temel Komutlar
**Süre:** `[~0 dk 45 sn]`

İlk komutta nmap eksi s-n 192.168.1.0/24 ile yerel laboratuvar ağındaki 254 IP’lik aralıkta aktif cihazlar port taramadan saniyeler içinde listelenir.

İkinci komutta hedef daraltılıp sudo nmap eksi s-S eksi s-V eksi p 22,80,443 ile yalnızca SSH ve web portları hızlıca taranarak servis sürümleri alınır.

Üçüncü komutta ise eksi A ile kapsamlı keşif yapılıp eksi T4 ile dengeli bir hız belirlenir ve eksi o-A rapor parametresiyle sonuç normal, XML ve grepable olmak üzere üç formatta aynı anda kaydedilir.

---

## Slayt 11 — Web Güvenliği & Sızma Testi NSE Örnekleri
**Süre:** `[~0 dk 50 sn]`

Web güvenliği testlerinde üstteki tek Nmap komutuyla 80 ve 443 portlarında beş kritik ön kontrol birlikte çalıştırılabilir.

http-title tarayıcı açmadan sayfa başlığını getirir; hedefin yönetim paneli mi yoksa varsayılan sayfa mı olduğu hemen anlaşılır. http-headers sunucu sürüm sızıntısını ve eksik CSP veya HSTS güvenlik başlıklarını gösterir. http-methods sunucuda PUT veya DELETE gibi riskli dosya değiştirme metotlarının açık olup olmadığını yoklar. http-enum bilinen yönetim paneli ve dizinleri tarayarak Burp Suite ve ZAP için somut yollar çıkarır. Son olarak ssl-enum-ciphers HTTPS şifrelemesini A’dan F’ye puanlayarak zayıf TLS sürümlerini yakalar.

---

## Slayt 12 — Uygulamalı Çıktı Analizi: `scanme.nmap.org`
**Süre:** `[~0 dk 55 sn]`

Bu çıktı, Nmap projesinin yasal deneme sunucusu scanme.nmap.org üzerinde yetkisiz kullanıcıyla da çalışan eksi s-T, sürüm için eksi s-V ve varsayılan betikler için eksi s-C kullanılarak alınmıştır.

Birinci adımda alan adı 45.33.32.156 IP’sine çözülür ve hedefin ayakta olduğu doğrulanır. İkinci adımda varsayılan en yaygın bin TCP porttan 996’sının kapalı olduğu özetlenir.

Üçüncü adımda geriye kalan dört açık servis listelenir: 22’de OpenSSH, 80’de Apache 2.4.7, 9929’da Nping test servisi ve 31337’de tcpwrapped. Dördüncü adımda ise NSE betiği sayesinde sunucu başlığı ve sayfanın Go ahead and ScanMe! başlığı terminalden çıkmadan okunur.

---

## Slayt 13 — Etik, Yasal Sınırlar ve Özet
**Süre:** `[~0 dk 40 sn]`

Nmap yasal ve savunma odaklı bir araçtır; ancak başkasına ait sistemleri izinsiz taramak hukuki sorumluluk doğurur ve internet servis sağlayıcı kurallarına aykırıdır. Pratik yaparken yalnızca kendi yerel laboratuvar ağımızı, yazılı onay aldığımız hedefleri veya günde birkaç standart taramayla sınırlı kalmak şartıyla scanme.nmap.org sunucusunu kullanmalıyız; istismar, brute-force veya servis dışı bırakma denemesi kesinlikle yasaktır.

Özetle Nmap sızma testinin ilk halkasıdır; hızlı keşiften derin web analizine kadar esner ve Zenmap ile XML çıktıları sayesinde tüm güvenlik araçlarına sağlam bir temel kurar. Dinlediğiniz için teşekkür ederim.
