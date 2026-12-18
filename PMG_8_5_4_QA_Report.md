# PMG 8.5.4 – QA és átadás

Dátum: 2026. december 18. Alap: a felhasználó által átadott PMG_8_5_4_Standalone.html. GitHub-módosítás nem történt.

## Javítások

- Az Adaptive Layers első 12 miniatűrje azonnal elkészül; a továbbiak IntersectionObserver segítségével késleltetve töltődnek. A rejtett elemek nem kerülnek a miniatűrre.
- A Manage mód saját többes kijelölést használ, függetlenül a régi mobilos Multi kapcsolótól.
- A színválasztó és a Fine move megnyitása bezárja a rétegpanelet.
- Asztali módban a réteg-overlay programból sem nyitható meg. Bezáráskor a miniatűr-megfigyelés leáll.
- A kompakt és normál rétegvezérlők legalább 44 px érintési célpontot kapnak. A kereső betűmérete 16 px; a kezelőgombok alacsony nézetben görgethetők.
- A megjelenített verzió és a release-modul verziója 8.5.4.

## Ténylegesen végrehajtott ellenőrzések

Chrome headless, macOS. A lenti méretek a böngésző által jelentett belső nézetméretek, nem fizikai telefonméretek.

| Változat | Nézet | Sikeres állítás |
|---|---|---:|
| Standalone, végleges | 500 × 843 | 22/22 |
| Standalone, fekvő, a miniatűrök azonnali rajzolásának végső javítása előtt | 844 × 413 | 21/21 |
| Standalone, asztali | 1440 × 913 | 8/8 |
| Újraépített külső modulú webcsomag, végleges | 844 × 413 | 22/22 |

A tesztek az indulást, asset-betöltést, nézetválasztást, objektumlétrehozást, kompakt megnyitást, Manage többes kijelölést, csoportosítást és bontást, duplikálást, undo/redo műveletet, keresési üres állapotot, átnevezést, elrejtést/megjelenítést, zárolást, panelek kizárását, Fine move megnyitását, viewporton belüli pozíciót és XML-karakterlánc exportját ellenőrizték. Az utolsó két Touch futás miniatűr-pixelvizsgálatot is tartalmazott. Asztalon csak az ott releváns nyolc állítás futott.

A kattintások programozott DOM-kattintások. A headless virtuális idő miatt a teszt explicit refresh hívással üríti a réteglista frissítését; ez a normál animációs ütemezés és valódi érintés teljes körű tesztjét nem helyettesíti. A webteszt az újraépített csomag másolatán futott, az editor modulhoz hozzáfűzött tesztkóddal. A szállított webcsomagban nincs tesztkód. A PNG-ket vizuálisan is ellenőriztem, az álló végleges képben a miniatűrök láthatók.

Az első tesztfutásokban talált hibás tesztadatot és viewport-elvárást javítottam; a végleges eredmények a mellékelt JSON-okban vannak. A korai sikertelen futások nem számítanak sikeres tesztnek.

## Csomagellenőrzés

A rekonstruált buildforrás Python 3 standard library használatával elkészíti a standalone és teljes web változatot. A visszaépített standalone bájtpontosan megegyezik a javított munkapéldánnyal. A webcsomag tartalomfüggő nevű JS/CSS fájlokat, ikonokat, manifestet és a teljes jelenlegi fájlkészletet előtöltő service workert tartalmaz. A ZIP-ek olvashatóságát, minden bejegyzés CRC-jét, a helyi HTML-hivatkozásokat és az újraépítést ellenőriztem.

## Nem tesztelt, fennmaradó ellenőrzések

Valódi iOS/Android, Safari/Firefox; 320–430 px széles eszközök; fizikai pinch/pan és panelhúzás; virtuális billentyűzet; képernyőolvasó; 10 000 réteg és hosszú munkamenet; PNG/JPG-letöltés és XML-visszaimport; offline service worker telepítés/frissítés és régi telepítésről cache-migráció. A renderer teljes vizuális regressziója nem történt meg. Ezekre nincs teljes kompatibilitási állítás.

## Átadási csomagok

- Standalone HTML: a javított önálló alkalmazás.
- Full Web: teljes statikus webcsomag. HTTP(S) kiszolgálás szükséges a külső modulokhoz.
- Web Patch: kumulatív, teljes jelenlegi webfájlkészlet, kézi feltöltéshez. Az index.html és sw.js együtt cserélendő. Nem automatikus GitHub-frissítés.
- Build Source: a kapott HTML-ből rekonstruált, szerkeszthető forrás; nem az eredeti, nem hozzáférhető fejlesztői repository. Python 3 build.py indítja a buildet. A beágyazott legacy assetadatok megmaradtak.
- QA: ez a jelentés, JSON-eredmények, képernyőképek és megismételhető tesztkód.
