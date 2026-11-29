# Privacy

Portolan Browser Italia è un sito statico: non ha un server proprio, non
raccoglie dati personali e non usa strumenti di analisi o di profilazione.

## Cosa resta nel tuo browser

Il sito salva alcune preferenze nel `localStorage` del tuo browser, per
esempio la lingua scelta e i cataloghi preferiti. Se il `localStorage` non è
disponibile, usa al suo posto cookie tecnici con lo stesso scopo. Questi dati
restano sul tuo dispositivo.

## Richieste ad altri siti

I font sono serviti da questo sito. Per mostrare i dati, però, il browser fa
richieste ad altri servizi, che ricevono il tuo indirizzo IP come qualunque
sito che visiti:

- GitHub Pages, che ospita il sito (`anncsu-open.github.io`);
- CARTO, per le mappe di base (`basemaps.cartocdn.com`,
  `tiles.basemaps.cartocdn.com`);
- la mappa satellitare: lo stile da `cholmes.github.io`, le immagini da Esri
  (`server.arcgisonline.com`), i dati di Overture Maps
  (`tiles.overturemaps.org`) e i caratteri delle etichette da OpenFreeMap
  (`tiles.openfreemap.org`);
- Mapterhorn (`tiles.mapterhorn.com`), quando attivi il rilievo 3D della
  mappa;
- `epsg.io`, per le definizioni dei sistemi di riferimento che il browser non
  conosce;
- `schemas.stacspec.org`, `stac-extensions.github.io` e gli altri schemi
  dichiarati da un catalogo, quando ne apri la scheda "Fonte" per la
  validazione;
- i siti che ospitano i loghi dei cataloghi nel registro Portolan;
- i siti che ospitano i cataloghi e i loro dati, quando li apri.

La ricerca di indirizzi, che compare sulle collection che la prevedono, non
aggiunge altri servizi. Legge la collection e i file Parquet a cui puntano i
suoi asset e i suoi link `related`, di norma sullo stesso host del catalogo, e
per la mappa usa lo stesso sfondo che il browser già carica. Il testo che
scrivi nel campo di ricerca non viene inviato: il browser lo confronta con quei
file, che legge a pezzi con richieste `Range`. Il server che li ospita vede
quali pezzi vengono letti, e da questi si può risalire al comune e alla via
cercati. Quando scegli un risultato, la mappa scarica da CARTO le tessere
della zona scelta, quindi anche CARTO può risalire all'area cercata.

Gli stili delle mappe e i cataloghi possono richiamare altri servizi oltre a
questi. Ciascun servizio tratta i dati secondo la propria informativa.

## Contatti

Per domande apri una issue nel
[repository](https://github.com/anncsu-open/portolan-browser-it/issues).
