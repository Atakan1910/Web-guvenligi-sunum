# Nmap (Network Mapper) — 12 Dakikalık Telaffuzlu Konuşmacı Metinleri

- **Sunan:** Atakan Albayrak
- **Ders Kapsamı:** 1. Web Güvenliği ve Sızma Testi (24 Aralık)
- **Slayt Sayısı:** 13 Slayt
- **Hedef Süre:** **~12 dakika** *(Önceki 10 dk kısa sürüm `konusmaci-metinleri-10dk-yedek.md` dosyasında yedeklidir; mobil `konusmaci.html` içinde `Liste → Süre Modu` ile tek dokunuşla 12 dk ↔ 10 dk arası geçiş yapılabilir.)*

## Hızlı Kısaltma & Terim Okunuş Rehberi

| Kısaltma / Terim | Okunuşu | Kısaltma / Terim | Okunuşu |
|---|---|---|---|
| **Nmap** | En-mep | **TCP / UDP** | Ti-si-pi / Yu-di-pi |
| **SYN / ACK / RST** | Sin / Ek / Ri-set | **ICMP / ARP / TTL** | Ay-si-em-pi / A-re-pe / Ti-ti-el |
| **-sS / -sT / -sU** | eksi es-es / es-ti / es-yu | **-sV / -sC / -sn / -Pn** | eksi es-vi / es-si / es-en / pi-en |
| **-oN / -oX / -oG / -oA** | eksi o-en / o-iks / o-ci / o-a | **NSE / CVE / XML** | En-es-i / Si-vi-i / İks-em-el |
| **DNS / SNMP / DHCP** | Di-en-es / Es-en-em-pi / Di-eyç-si-pi | **SSH / IDS / TLS** | Es-es-eyç / Ay-di-es / Ti-el-es |
| **CSP / HSTS / HTTPS** | Si-es-pi / Eyç-es-ti-es / Eyç-ti-ti-pi-es | **OWASP ZAP / SQLmap** | O-vasp Zep / Es-kü-el-mep |
| **Burp Suite / Metasploit** | Börp Süit / Metasployt | **Phrack / Fyodor** | Frek / Fiyodor |
| **tcpwrapped / Idle Scan** | Ti-si-pi rept / Aydıl Sken | **Lua / Zenmap** | Lu-a / Zen-mep |

---

## Slayt 01 — Nmap (Network Mapper)
**Süre:** `[~0 dk 30 sn]`

Merhaba hocam, merhaba arkadaşlar. Ben Atakan Albayrak. Bugün Web Güvenliği ve Sızma Testi kapsamında ağ keşfi ve port analizi için kullanılan Nmap *(En-mep)*, yani Network Mapper *(Netvörk Mepır)* yazılımını tanıtacağım.

Bu sunumda Nmap’in geliştirilme amacını, temel tarama özelliklerini, kullanım alanlarını, web güvenliği komutlarını ve gerçek bir tarama çıktısının nasıl yorumlandığını aktaracağım.

---

## Slayt 02 — Nmap Nedir? Geliştirilme Amacı
**Süre:** `[~0 dk 55 sn]`

Nmap *(En-mep)*, bir ağdaki aktif cihazları, açık portları ve çalışan servisleri görünür kılan ücretsiz ve açık kaynaklı bir ağ tarayıcısıdır. İlk kez 1997 yılında Gordon "Fyodor" *(Fiyodor)* Lyon tarafından Phrack *(Frek)* dergisinin 51. sayısında yayımlandı; bugün C, C++ ve Lua *(Lu-a)* altyapısıyla 7.99 serisinde Linux *(Linuks)*, Windows ve macOS *(Mek-o-es)* üzerinde çalışıyor.

Yazılım, Nmap Public Source License *(En-pi-es-el)* lisansıyla bireysel ve kurumsal denetimlerde ücretsiz kullanılır; yalnızca başka bir ticari ürünün içine gömülecekse OEM *(O-i-em)* lisansı gerekir. Bir sistem yöneticisi ya da güvenlik uzmanı olarak ağda hangi cihazların ayakta olduğunu ve hangi portların dış dünyaya açık kaldığını görmeden güvenliği yönetemezsiniz. Nmap tek bir sunucudan binlerce IP’lik kurumsal ağlara kadar bu saldırı yüzeyini haritalar.

---

## Slayt 03 — Sızma Testi Zincirinde Nmap’in Yeri
**Süre:** `[~1 dk 00 sn]`

Aynı ders kapsamında Burp Suite *(Börp Süit)*, OWASP ZAP *(O-vasp Zep)*, SQLmap *(Es-kü-el-mep)* ve Metasploit *(Metasployt)* gibi araçlar da yer alıyor. Tüm sızma testi sürecini dört halkalı bir zincir gibi düşünürsek, Nmap en baştaki ilk adımdır; yani keşif ve bilgi toplama aşamasıdır.

Nmap hedefte 80 veya 443 dışında örneğin 8080 ya da 8443 gibi unutulmuş bir web portu olduğunu gösterir; bu hedef Burp Suite veya OWASP ZAP ile test edilir. Web betikleriyle bulunan dinamik yollar SQLmap’e yönlendirilir. Tespit edilen eski servis sürümleri ve XML *(İks-em-el)* tarama çıktısı ise db_import *(di-bi import)* komutuyla doğrudan Metasploit veritabanına aktarılabilir. Sonraki tüm testler bu keşif haritası üzerine kurulur.

---

## Slayt 04 — Cihaz Keşfi ve 6 Resmi Port Durumu
**Süre:** `[~1 dk 00 sn]`

Nmap taramaya önce cihaz keşfiyle, yani Host Discovery *(Host Diskavıri)* ile başlar. Port taraması yapmadan yalnızca ağdaki canlı IP *(Ay-pi)* adreslerini listelemek için -sn *(eksi es-en)* kullanılır; yerel ağda ARP *(A-re-pe)* istekleriyle, uzak ağda ise ICMP *(Ay-si-em-pi)* ve temel TCP *(Ti-si-pi)* yoklamalarıyla canlılık ölçülür. Güvenlik duvarı ping isteklerini engelliyorsa -Pn *(eksi pi-en)* ile keşif atlanıp doğrudan port taramasına geçilir. Varsayılan olarak en yaygın 1000 TCP portu taranır; tüm 65.535 port için -p- *(eksi pe-tire)* kullanılır.

Sonuçlar altı resmi port durumuna ayrılır. Open *(Opın)*, aktif bir uygulamanın bağlantı beklediğini gösterir. Closed *(Klozd)*, porta ulaşıldığını ama arkada dinleyen servis olmadığını belirtir. Filtered *(Filtırd)*, güvenlik duvarının paketleri engellediğini söyler. Ayrıca unfiltered *(anfiltırd)* -sA *(eksi es-a)* duvar kuralı haritalamasında, open|filtered *(opın veya filtırd)* UDP *(Yu-di-pi)* gibi yanıtsız taramalarda, closed|filtered *(klozd veya filtırd)* ise yalnızca Idle Scan *(Aydıl Sken)* sırasında görülür.

---

## Slayt 05 — Port Tarama Türleri: -sS, -sT ve -sU
**Süre:** `[~1 dk 10 sn]`

Nmap’te en çok kullanılan üç port tarama tekniği TCP SYN *(Ti-si-pi Sin)*, TCP Connect *(Ti-si-pi Konekt)* ve UDP *(Yu-di-pi)* taramasıdır.

Varsayılan yöntem olan -sS *(eksi es-es)* yarım açık taramadır. Nmap bir SYN *(Sin)* paketi gönderir; hedeften SYN-ACK *(Sin-Ek)* gelirse üçlü el sıkışmanın son adımı olan ACK *(Ek)* paketini göndermeden RST *(Ri-set)* ile bağlantıyı kapatır. Bu yüzden hızlıdır ve uygulama katmanı loglarına daha az yansır, ancak ham paket ürettiği için yönetici yetkisi gerektirir.

Yönetici yetkisi yoksa Nmap otomatik olarak -sT *(eksi es-ti)*, yani TCP Connect’e geçer; işletim sisteminin normal bağlantı çağrısıyla tam el sıkışma kurduğu için hedef kayıtlarda kolayca görünür. -sU *(eksi es-yu)* ise DNS *(Di-en-es)*, SNMP *(Es-en-em-pi)* ve DHCP *(Di-eyç-si-pi)* gibi UDP servislerini yoklar; bağlantısız yapı ve ICMP *(Ay-si-em-pi)* hız sınırları nedeniyle TCP’den yavaştır.

---

## Slayt 06 — Derin Keşif: -sV, -O ve Agresif Tarama (-A)
**Süre:** `[~1 dk 00 sn]`

Bir portun açık olduğunu görmek tek başına yetmez; çünkü 80 numaralı portta güncel bir sunucu da çalışıyor olabilir, yıllardır yama almamış eski bir sürüm de. -sV *(eksi es-vi)* parametresi, açık portlara özel protokol yoklamaları gönderip dönen imzaları Nmap’in binlerce servis kaydı içeren veritabanıyla eşleştirerek yazılım adını ve sürümünü tespit eder.

-O *(eksi büyük O)* parametresi ise TCP/IP *(Ti-si-pi / Ay-pi)* yığınındaki TTL *(Ti-ti-el)* ve pencere boyutu gibi parmak izleriyle hedef işletim sistemini tahmin eder; en yüksek doğruluk için hedefte en az bir açık ve bir kapalı port bulunması gerekir. Sağdaki katmanlarda yer alan -A *(eksi büyük A)*, yani agresif tarama, tek bayrakla bu ikisine varsayılan betikleri ve ağ yolu izlemeyi ekler. Alt taraftaki T0–T5 şablonlarıyla hız ayarlanır; T0 ve T1 çok yavaş, T3 varsayılan, T4 ise dengeli hızlı seçenektir. Agresif tarama yüksek iz bıraktığı için yalnızca izinli denetimlerde tercih edilir.

---

## Slayt 07 — NSE: Nmap Scripting Engine
**Süre:** `[~0 dk 55 sn]`

Nmap’i sıradan bir port tarayıcıdan ayıran en güçlü bileşen NSE *(En-es-i)*, yani Nmap Scripting Engine’dir. Lua *(Lu-a)* diliyle yazılmış 600’den fazla hazır betikle gelir ve resmi belgelerde 15 kategori altında toplanır.

Bu kategoriler üç risk katmanında sınıflandırılabilir: İç katmandaki default *(difolt)*, safe *(seyf)* ve discovery *(diskavıri)* servisi yormadan bilgi toplar; -sC *(eksi es-si)* doğrudan default grubunu çalıştırır. Orta katmanda bilinen CVE *(Si-vi-i)* açıklarını yoklayan vuln *(valn)* ve kimlik doğrulama zayıflıklarını kontrol eden auth *(ot)* yer alır. Dıştaki intrusive *(intrusiv)*, brute *(brut)*, exploit *(eksployt)* ve dos *(dos)* kategorileri ise kesinti riski nedeniyle yalnızca yazılı izinli laboratuvarlarda kullanılır. Ayrıca mantıksal ifadelerle örneğin safe ve discovery kategorileri birleştirilebilir.

---

## Slayt 08 — Zenmap Grafik Arayüzü ve Çıktı Formatları
**Süre:** `[~0 dk 55 sn]`

Nmap komut satırı odaklıdır ancak görsel analiz ve sunum için resmi grafik arayüzü Zenmap *(Zen-mep)* vardır. Hazır tarama profilleri sunar, farklı günlerin sonuçlarını kıyaslar ve etkileşimli ağ topolojisi çıkarır; bir düğüme tıklandığında o cihazın açık veya filtreli port özeti doğrudan görünür.

Raporlama tarafında üç temel çıktı formatı bulunur: okunabilir normal metin için -oN *(eksi o-en)*, tek satırlık komut satırı araması için -oG *(eksi o-ci)* ve araç entegrasyonu için kritik olan XML *(İks-em-el)* formatı -oX *(eksi o-iks)*. XML çıktısı doğrudan HTML raporlarına dönüştürülebilir veya Metasploit’e aktarılabilir. -oA *(eksi o-a)* ile bu üç format tek seferde kaydedilir. Kurulumla gelen Ncat *(En-ket)* veri aktarımı, Ndiff *(En-dif)* farklı günlerdeki iki XML taramasının fark analizi, Nping *(En-ping)* ise özel paket üretimi için kullanılır.

---

## Slayt 09 — Nmap’in Başlıca Kullanım Alanları
**Süre:** `[~0 dk 50 sn]`

Nmap yalnızca sızma testinde değil, hem savunma hem saldırı simülasyonu tarafında beş temel sahada kullanılır.

Web güvenliği ve sızma testlerinde saldırı yüzeyini, standart dışı HTTP *(Eyç-ti-ti-pi)* portlarını ve zayıf TLS *(Ti-el-es)* yapılandırmalarını çıkarır. Kurumsal güvenlik denetimlerinde düzenli taramalar Ndiff ile karşılaştırılarak ağda habersiz açılmış yeni servisler yakalanır. Günlük BT tarafında ise güncel ağ envanteri tutma, bakım sonrası servis erişilebilirliğini doğrulama ve -sA *(eksi es-a)* gibi taramalarla güvenlik duvarı ya da IDS *(Ay-di-es)* kurallarını sınama amacıyla kullanılır.

---

## Slayt 10 — Somut Kullanım Örnekleri: Temel Komutlar
**Süre:** `[~0 dk 55 sn]`

İlk komutta nmap -sn *(eksi es-en)* 192.168.1.0/24 ile 254 kullanılabilir IP’lik yerel laboratuvar alt ağındaki aktif cihazlar port taramadan saniyeler içinde listelenir.

İkinci komutta hedef daraltılıp sudo *(su-do)* nmap -sS -sV -p 22,80,443 *(eksi es-es, eksi es-vi, eksi pe)* ile yalnızca SSH *(Es-es-eyç)* ve web portları hızlıca taranarak servis sürümleri alınır. Burada sudo kullanılmasının sebebi -sS taramasının ham paket yetkisi gerektirmesidir.

Üçüncü komutta ise -A *(eksi büyük A)* ile kapsamlı keşif yapılıp -T4 *(eksi ti-dört)* ile dengeli bir hız belirlenir ve -oA *(eksi o-a)* rapor parametresiyle sonuç normal, XML ve grepable olmak üzere üç formatta aynı anda kaydedilir.

---

## Slayt 11 — Web Güvenliği & Sızma Testi NSE Örnekleri
**Süre:** `[~1 dk 00 sn]`

Web güvenliği testlerinde üstteki tek Nmap komutuyla yerel laboratuvar web sunucumuzun 80 ve 443 portlarında beş kritik ön kontrol birlikte çalıştırılabilir.

http-title *(eyç-ti-ti-pi taytıl)* tarayıcı açmadan sayfa başlığını getirir; hedefin yönetim paneli mi yoksa varsayılan sayfa mı olduğu hemen anlaşılır. http-headers *(hedırs)* sunucu sürüm sızıntısını ve eksik CSP *(Si-es-pi)* veya HSTS *(Eyç-es-ti-es)* güvenlik başlıklarını gösterir. http-methods *(metods)* ise OPTIONS *(Opşıns)* isteği göndererek sunucuda PUT *(Put)* veya DELETE *(Dilit)* gibi riskli dosya değiştirme metotlarının açık olup olmadığını yoklar.

http-enum *(inam)* bilinen yönetim paneli ve dizinleri tarayarak Burp Suite ve ZAP için somut yollar çıkarır. ssl-enum-ciphers *(es-es-el inam sayfırs)* ise HTTPS *(Eyç-ti-ti-pi-es)* şifrelemesini A’dan F’ye puanlayarak zayıf TLS sürümlerini yakalar. Son iki betik intrusive kategorisinde yer aldığı için çok sayıda istek üretir ve mutlaka izinli hedeflerde çalıştırılmalıdır.

---

## Slayt 12 — Uygulamalı Çıktı Analizi: scanme.nmap.org
**Süre:** `[~1 dk 05 sn]`

Bu çıktı, Nmap projesinin yasal deneme sunucusu scanme.nmap.org *(sken-mi nokta en-mep nokta org)* üzerinde yetkisiz kullanıcıyla da çalışan -sT *(eksi es-ti)*, sürüm için -sV *(eksi es-vi)* ve varsayılan betikler için -sC *(eksi es-si)* kullanılarak alınmıştır.

Birinci adımda alan adı 45.33.32.156 IP’sine çözülür ve hedefin 45 milisaniye gecikmeyle ayakta olduğu doğrulanır. İkinci adımda varsayılan en yaygın bin TCP porttan 996’sının kapalı olduğu özetlenir.

Üçüncü adımda geriye kalan dört açık servis listelenir: 22’de OpenSSH *(Opın-es-es-eyç)*, 80’de Apache *(Apaçi)* 2.4.7, 9929’da Nping yankı testi servisi ve 31337’de tcpwrapped *(ti-si-pi rept)*. Tcpwrapped ifadesi, TCP bağlantısı kurulduktan sonra veri alışverişi başlamadan sunucunun bağlantıyı kapattığını gösterir. Dördüncü adımda ise NSE betiği sayesinde sunucu başlığı ve sayfanın Go ahead and ScanMe *(Go ehed end Sken-Mi)* başlığı terminalden çıkmadan okunur.

---

## Slayt 13 — Etik, Yasal Sınırlar ve Özet
**Süre:** `[~0 dk 45 sn]`

Nmap yasal ve savunma odaklı bir araçtır; ancak başkasına ait sistemleri izinsiz taramak hukuki sorumluluk doğurur ve internet servis sağlayıcı kurallarına aykırıdır. Pratik yaparken yalnızca kendi yerel laboratuvar ağımızı, yazılı onay aldığımız hedefleri veya günde birkaç standart taramayla sınırlı kalmak şartıyla scanme.nmap.org sunucusunu kullanmalıyız; istismar, brute-force *(brut-fors)* veya DoS *(Dos)* denemesi kesinlikle yasaktır.

Özetle Nmap sızma testinin ilk halkasıdır; hızlı keşiften derin web analizine kadar esner ve Zenmap ile XML çıktıları sayesinde tüm güvenlik araçlarına sağlam bir temel kurar. Dinlediğiniz için teşekkür ederim.

---
