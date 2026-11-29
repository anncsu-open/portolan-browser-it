# Portolan Browser Italia

Il [Portolan Browser](https://github.com/portolan-sdi/portolan-browser) con la
veste grafica della pubblica amministrazione italiana, per i cataloghi
Portolan che riguardano l'Italia.

Sito: <https://anncsu-open.github.io/portolan-browser-it/>

Non è un browser diverso. È la release ufficiale, fissata in
`browser.version`, con un tema ispirato a Designers Italia (Bootstrap Italia),
l'italiano come lingua predefinita e una pagina di partenza con i cataloghi
italiani del registro Portolan. Il browser ufficiale resta
<https://browser.portolan-sdi.org>.

## Linkare un catalogo

Chi pubblica un catalogo può affiancare questo link a quello del Portolan
Browser, con l'URL del catalogo senza `https://`:

```text
https://anncsu-open.github.io/portolan-browser-it/#/external/<host e percorso del catalog.json>
```

Per esempio, per ANNCSU:
<https://anncsu-open.github.io/portolan-browser-it/#/external/pub-1e760dc850cb4a5aa5f8afb77713f8cd.r2.dev/catalog.json>

## Quali cataloghi compaiono

Un catalogo del registro compare nella pagina di partenza quando tutti i suoi
produttori hanno un sito con dominio `.it`. Le eccezioni stanno in
`overrides.yaml`: `include` aggiunge un catalogo, `exclude` lo toglie.
L'elenco si aggiorna ogni giorno.

## Come funziona

Il repository contiene solo lo strato che si applica al browser:

- `config.it.js`: le opzioni, passate al browser con `SB_CONFIG`;
- `theme/`: colori, font, scala tipografica e stile dei componenti (link,
  pulsanti, campi, schede, badge, tabelle) di Bootstrap Italia 2.18, aggiunti
  ai file del tema del browser;
- `locales/`: le traduzioni italiane mancanti e le etichette del footer;
- `widgets.config.js`: la riga del footer che dice chi gestisce il sito e che
  non è istituzionale, in italiano o in inglese, e il pannello di ricerca degli
  indirizzi;
- `widgets/`: il componente `AddressSearch.vue`, la condizione che lo mostra e
  il bundle del geocoder in `widgets/vendor/`;
- `fields-it.js`: le etichette dei campi delle due estensioni STAC dietro la
  ricerca, aggiunte a `fields.config.js`;
- `public/`: font, logo e favicon.

`scripts/apply_overlay.py` applica lo strato a una copia del browser e si
ferma se un file che modifica è cambiato. `scripts/filter_registry.py`
prepara l'elenco dei cataloghi italiani. Il design è in `docs/design.md`.

## Ricerca di indirizzi

Nella pagina di una collection che dichiara l'estensione `address-index` (versioni
0.x) o `gazetteer` (versioni 1.x) compare, sotto i metadati, un pannello
"Cerca un indirizzo": un campo di ricerca sopra una mappa. Si scrive un indirizzo
nella forma "Vacone, via san giovanni 1" o "via tuscolana 34 roma", si sceglie
un risultato dall'elenco con mouse o tastiera e la mappa mostra il punto, con
coordinate, codice ISTAT e id del punto di accesso. Scegliendo una via o un
comune la mappa inquadra la sua estensione. Sulle altre collection il pannello
non c'è e il suo codice non viene nemmeno scaricato.

Il pannello legge la collection e i file Parquet a cui puntano i suoi asset e i
suoi link `related` (di norma sullo stesso host del catalogo), con richieste
`Range`, più lo sfondo che il browser già usa. Quando si sceglie un risultato,
la mappa scarica da CARTO le tessere della zona, quindi anche CARTO può
risalire all'area cercata. Cerca indirizzi su un indice
`address-index` collegato a un `gazetteer` con un link `related`, in un verso
o nell'altro, e su un indice di un solo comune; su un `gazetteer` senza indice
cerca solo i comuni. Per un indice di più comuni senza gazetteer dice che serve
l'uno o l'altro. Come sfondo usa la prima mappa `earth` del browser; se non si
carica, un fondo semplice. Le etichette dei campi delle due estensioni sono
tradotte in italiano e in inglese.

Il motore di ricerca è il pacchetto `geocoder` di
[anncsu-viewer](https://github.com/anncsu-open/anncsu-viewer), copiato qui come
un solo file, `widgets/vendor/anncsu-geocoder.js`. `geocoder.lock` ne registra il
commit e lo SHA-256, e `scripts/test_vendor.py` li confronta con il file. Per
passare a un commit nuovo di `main` di anncsu-viewer:

```shell
scripts/update_geocoder.sh <commit di 40 caratteri>
```

Lo script compila il bundle in un clone temporaneo e, se ogni controllo
passa, sostituisce il bundle, i dati di prova in `tests/fixtures/geocoding/` e
`geocoder.lock`.

## Build locale

Servono `uv`, Node e Git.

```shell
./scripts/build_local.sh
npx -y pnpm@10 --dir .upstream exec vite preview --base /portolan-browser-it/
```

## Aggiornare il browser

Cambia il tag in `browser.version` e rilancia la build. Se la nuova release ha
spostato un punto che lo strato modifica, `apply_overlay.py` lo dice e si
ferma.

## Test

```shell
uv run scripts/test_filter_registry.py
uv run scripts/test_apply_overlay.py
uv run scripts/test_vendor.py
node --test tests/unit/*.test.mjs
```

L'ultimo comando prova la condizione che mostra il pannello di ricerca
(`widgets/condition.js`) con Node, senza altre dipendenze.

Dopo una build locale, con l'anteprima avviata, `tests/visual/check_layout.mjs`
apre il sito in un browser e controlla che:

- l'header parta dal bordo superiore, alto 120px su desktop e 72px quando si
  scorre, con nome e logo più piccoli su telefono;
- il menu della lingua si apra e passi all'inglese;
- il footer dica chi gestisce il sito, in italiano e in inglese, e su telefono
  abbia link alti almeno 24px;
- la pagina non sbordi in orizzontale;
- font, titoli, link, pulsanti, campi, schede, badge e tabelle abbiano i valori
  di Bootstrap Italia.

Usa il Playwright installato con il browser; `CHROMIUM` indica un eseguibile
alternativo se quello di Playwright manca:

```shell
node tests/visual/check_layout.mjs http://localhost:4173/portolan-browser-it/
```

Lo stesso vale per `tests/visual/check_address_search.mjs`, che serve da sé i
dati di prova di `tests/fixtures/geocoding/` su una porta locale, apre le
collection di prova e controlla che:

- il pannello abbia il campo `combobox`, l'elenco `listbox` e le opzioni, e che
  scrivendo "Vacone, via san giovanni 1" e premendo freccia giù e Invio il campo
  e la riga del risultato dicano `VIA SAN GIOVANNI 1`;
- un controllo axe-core su WCAG 2.1 A e AA non trovi violazioni nel pannello;
- una collection con `stac_extensions` svuotato non carichi il codice del
  pannello, non lo mostri e non faccia la richiesta `Range: bytes=0-3` con cui
  il pannello verifica un file;
- se i file Parquet rispondono 404, il pannello lo dica e il widget non
  produca più di un errore in console.

Il controllo usa axe-core, che il repository non include. Si installa la
versione fissata in una cartella nuova e si indica il file con `AXE_CORE_PATH`:

```shell
AXE_DIR=$(mktemp -d /tmp/axe.XXXXXX)
npm install --prefix "$AXE_DIR" axe-core@4.11.0
export AXE_CORE_PATH="$AXE_DIR/node_modules/axe-core/axe.min.js"
node tests/visual/check_address_search.mjs http://localhost:4173/portolan-browser-it/
```

Il controllo non fa parte della CI.

## Licenza

ISC, come il Portolan Browser. I font Titillium Web e Roboto Mono sono
distribuiti con la SIL Open Font License (`public/fonts/`).
