---
title: "Proje analizi"
type: alan
betikler: ["ana"]
description: "Mimari, statik, altyapı ve peyzaj paftaları tek modelde birleşir. Birbirine değen yerler ölçüsü ve açıklamasıyla listelenir."
ustEtiket: "Çakışma ve kıyas"
ozet: "Mimari, statik, altyapı ve peyzaj paftaları tek modelde birleşir. Birbirine değen yerler ölçüsü ve açıklamasıyla listelenir."
parcalar: ["analiz-akis", "bulgular"]
video: "v-analiz"
bolumler:
  - baslik: "Çakışma taraması"
    surum: "1.0.4"
    maddeler:
      - { ad: "İç içe", yazi: "Gövdeler birbirinin içinden geçiyor" }
      - { ad: "Üstünden geçiyor", yazi: "Planda kesişiyor, kotları ayrı" }
      - { ad: "Yakın", yazi: "Aradaki açıklık eşiğin altında" }
    sekil:
      dosya: "img/sekil/p01.png"
      alt: "Çakışmalar sekmesi: iç içe, üstünden geçiyor ve yakın başlıkları altında bulgular; ölçüsü ve açıklamasıyla"
      not: "Çakışmalar sekmesi · örnek dosya"
  - baslik: "Ağlar arası çakışma"
    metin: "Boru ve bacaların kesiştiği yerler 3B'de işaretlenir ve bulgu listesine düşer."
  - baslik: "Revizyon farkı"
    surum: "1.0.4"
    metin: "İki revizyon üst üste konur; eklenen, silinen ve kayan nesneler ayrı renkte görünür."
  - baslik: "Bitmiş zemin"
    surum: "1.0.4"
    metin: "Paftadaki kot yazılarından bitmiş zemin yüzeyi kurulur."
  - baslik: "Yönetmelik denetimi"
    metin: "Model kural paketine göre denetlenir; her kural kaynağını ve madde numarasını taşır. İlk paket peyzaj."
yapmaz:
  - "Her paftayı kendiliğinden okumaz; okunamayan bilgi size sorulur."
  - "Katmanın ne olduğu tahminle geçilmez, eşlemeyi siz onaylarsınız."
  - "Statik ve hidrolik hesap yapmaz."
  - "22 uyuşmazlık tek bir projenin sonucudur; her projede bu sayı çıkmaz."
  - "Bulgu, mühendis onayının yerine geçmez."
demolar: ["d04", "v-hazir"]
sorular: ["kurum", "dwg"]
---
