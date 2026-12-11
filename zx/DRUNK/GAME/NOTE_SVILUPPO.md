# DRUNK – Note di sviluppo (stato al 20/10/2026)

Questo file serve a riprendere il lavoro in una nuova chat. Non serve online.

## Dove sta cosa
- `index.html` è la versione completa e aggiornata del gioco. È l'unico file di codice: HTML, stile e JavaScript insieme.
- `audio/` contiene i tre brani (versioni leggere degli originali in `..\SOUNDTRACK`) e, in `audio/sfx/`, `rutto.mp3` e `singhiozzo.mp3`. Gli altri due file in `sfx` sono gli originali scaricati.
- Artefatto online (stessa versione, privato/condivisibile con link): https://claude.ai/artifact/RxjnzJVLxD4iebQ1ef4bsA (ripubblicato il 01/11/2026 alla v. 1.1.5, versione 14 dell'artefatto, con il nuovo brano del musicista; il vecchio link 7kjzFbh23jR9EKPRHdahBL non esiste più)
- Per modificare il gioco basta modificare `index.html` qui. Per aggiornare l'artefatto online serve ripubblicarlo: nell'artefatto la pagina è la stessa senza `<!doctype>`, `<html>`, `<head>` e `<body>` (li aggiunge la piattaforma), e i file audio vanno inviati insieme.

## Documenti di design
Sono in `..\BETA`: `DESIGN.md` (regole), `PROMPT.md`, `SPRITES.md`, `DRUNK_DOC_CODE.md`.

## Cosa c'è nel gioco
- Menu iniziale (Start, Compendio, Opzioni) e menu di pausa (Riprendi, Opzioni, Esci).
- Mappa: via a ciottoli, piazza centrale, luoghi ai lati. Camera che segue il protagonista, sera con lampioni.
- Partita che comincia sdraiati sulla panchina, con animazione per alzarsi.
- Passanti (9 tipi più quello unico che aspetta): 2 ogni 5 secondi, con INSULTA / CHIEDI SPICCI e tutti gli esiti. Il protagonista dice insulti al maschile/femminile e plurale. Pulsanti fermi sullo schermo.
- Personaggi: sbirri (3 provocazioni, arresto), Fausto (si solleva quando gli si parla, birra, giacca, bottiglia con apertura e chiusura a cerchio), venditore snob, chiosco, musicista, ragazzi, Bruno, Margaret (finale 5, la strada si svuota durante il dialogo).
- Luoghi: panchine (dormi, rovista), cassonetto, fontana (tappo), oggetti a terra casuali.
- Inventario, oggetto in mano, ebbrezza con vomito e risveglio alla fontana, 5 finali.
- Audio: musica Menu nel menu principale (`audio/menu.mp3`), musica Città in loop al posto di Moscia (`audio/citta.mp3`, dal 13/10; `moscia.wav` non è più usato), Musicista (chitarra classica, `audio/musicista.wav`) entro 130 px dal musicista di strada, Indagine vicino agli sbirri, Sbronza quando si beve; rutto ogni 30 s, singhiozzo in loop; passi, tuffo in fontana e cassonetto sintetizzati nel codice.

## Novità (13/10/2026)
- Dialoghi con i personaggi con nome (sbirri, Fausto, venditore, chiosco, musicista, ragazzi, Bruno): il protagonista resta fermo finché non finiscono. Con i passanti (ggNPC) si può ancora camminare via.
- I fumetti dei dialoghi non vanno più avanti da soli: un click completa la battuta che si sta scrivendo, il click successivo passa alla prossima (▼ lampeggiante = pronto). I fumetti piccoli dei passanti restano a tempo.
- Bruno, ripresa la giacca, la indossa, va di fianco al chiosco e beve birra con pose diverse (in piedi, sorso, appoggiato al muro, seduto per terra). Il codice è `BRP` / `brunoInfo()`; le durate sono in `BWP`, `BSPEED`, `BDRESS`, `BCYC`.

- Macchina parcheggiata nella sporgenza destra vicino ai ragazzi; tre cestini (array `BINS`, TG `bin0-2`) che si rovistano una volta ciascuno con 1/3 di probabilità di trovare una birra.
- Con Margaret il protagonista cammina fino alla panchina, si gira e si siede (anim `walksit`).

## Svolta: da tutorial a storia (13/10/2026)
Tutto quello che c'era finora è **solo il tutorial**. Il gioco diventerà una storia investigativa (un barbone coinvolto in un caso di omicidio), a capitoli. Backup del tutorial com'era: `..\OLD_VERSION\index_tutorial.html`.

Modifiche fatte:
- **I finali non riavviano più la partita.** Dopo un finale ci si risveglia alla panchina (o alla fontana per il finale 4), con spicci e oggetti in tasca. Si azzerano solo: ebbrezza, avvertimenti degli sbirri, rovistata alla panchina e passanti. Il resto dei progressi (Fausto, Bruno, giacca, cestini già rovistati, ecc.) resta. Codice: `resetGame(where, hard)`.
- **Unico modo per ripartire da zero:** «Dormi» sulle panchine (e il pulsante Start). È `startFinale(0,'bench')`, che chiama `resetGame` con `hard=true`.
- **Il finale 5 (Margaret) chiude il tutorial.** Dopo la chiusura a cerchio e la scritta del finale: schermo nero, tonfo, sirene della polizia per circa 5 secondi, poi la scritta «Capitolo 1» (stesso font dei finali) mentre ci si risveglia sulla panchina. `G.chapter` passa a 1. Margaret non riappare più (`G.margaretDone`). Durante le sirene musica e singhiozzo tacciono. Fasi in `updateFin`; suoni `sfxThud` e `sfxSiren` (sintetizzati, seguono il cursore Effetti); durata sirene in `SIREN_T`.
- **Nuovo menu iniziale:** Start, Compendio (per ora vuoto, solo un messaggio) e Opzioni (cursori Musica ed Effetti). Nel menu di pausa i cursori sono ora in «Opzioni» e l'elenco dei finali è stato tolto.
- I finali raggiunti continuano a essere salvati nel browser (`drunk_finals`) ma non si vedono più da nessuna parte: potranno servire per gli achievement.

### Capitolo 1: solo progettazione (non ancora nel gioco)
Tutto è in `..\BETA\CAPITOLO_1.md` (leggerlo prima di scrivere codice). In sintesi:
- Vicino all'area degli sbirri, a inizio capitolo, il movimento si blocca e parte una scenetta: la porta blu si apre, esce il **Vicequestore Dante Romano** (impermeabile lungo chiaro, capelli scuri e corti) e comunica qualcosa agli agenti. Dialogo da scrivere.
- Dal capitolo 1 compare una **macchina della polizia parcheggiata in verticale** a sinistra dell'edificio, dietro agli agenti (spiega la sirena sentita nel nero).
- Gli sbirri diventano personaggi veri; nel tutorial restano com'erano.
- Moodboard e sprite di Dante (approvata): https://claude.ai/artifact/9T9fqNrhoot5rjmPBeJKob. Palette e rettangoli della sprite sono in `CAPITOLO_1.md`.
- Documenti aggiornati: `DESIGN.md` (avviso in testa), `SPRITES.md` (nuova sezione), `CAPITOLO_1.md` (nuovo).
- Per realizzarlo: nuovo flag `G.chapter` (già esiste, vale 1 dopo il finale di Margaret), nuovo `TG` per l'area d'ingresso, una scena a copione tipo `startScript` con animazione di Dante (nuovo prop come `BRP` per Bruno), nuovo prop per la macchina vicino a `cops` (x ≈ 288–400, y ≈ 80–176 è il prolungamento degli sbirri).

### Audio: scene di Dante e pausa (13/10/2026)
- Durante tutte le scene con Dante (`sc.tg===DANTG`) suona la musica «Indagine», anche fuori dal raggio abituale (`updateMusic`).
- In pausa tacciono tutti gli effetti, resta solo la musica: `pauseSfx(v)` sospende l'audio sintetizzato (`AC.suspend()`), mette in pausa i rutti in corso (`liveSfx`); il singhiozzo in loop si ferma in `updateHic`.

### Salvataggio automatico (13/10/2026)
- `saveGame()` salva `G` (senza gli oggetti a terra) e la giacca nel browser (`drunk_save`): ogni 5 secondi, uscendo con «Esci» e alla chiusura/nascondimento della pagina. **Start** riprende il salvataggio, sempre dal risveglio sulla panchina (`startGame(0,true)`: ebbrezza e avvertimenti azzerati, spicci, oggetti e progressi restano). Senza salvataggio parte il tutorial da zero.
- **Capitoli → Tutorial / Capitolo 1** fanno una nuova partita e sovrascrivono il salvataggio. «Dormi» sulla panchina e il finale… resta come prima (Dormi riparte da zero).
- Compendio e capitoli sbloccati hanno chiavi proprie (`drunk_comp`, `drunk_chapters`) e non si azzerano.

### Capitoli e Compendio (13/10/2026)
- Menu iniziale: Start (tutorial), **Capitoli**, Compendio, Opzioni. In «Capitoli» c'è il Tutorial; **Capitolo 1** compare solo dopo averlo sbloccato (finale di Margaret), salvato nel browser (`drunk_chapters`). Scegliere un capitolo riparte da zero in quel capitolo: `startGame(n)`; il capitolo 1 parte dal risveglio sulla panchina. Elenco in `CHAPTERS`.
- **Compendio:** elenco `COMP` di traguardi; una voce resta «???» finché non è fatta, poi mostra il nome (salvato in `drunk_comp`). Prima voce: «Compra la bottiglia rarissima» (si sblocca in `snobTalk`, con `unlockComp('bottle')`).

### Capitolo 1: inserito nel gioco (13/10/2026)
Dialoghi e decisioni sono in `..\BETA\CAPITOLO_1.md` (sezioni 3.1–3.4). Nel codice (`index.html`):
- **Macchina della polizia:** `PCAR`/`PCL` (x 264–288, y 22–74: accostata al muro destro della via, sopra l'edificio, non blocca il passaggio verso destra), prop con `on:()=>G.chapter>=1`; solida; luci blu e rossa a turno (in `draw`). I passanti la aggirano con `avoidX(g)` (si spostano a sinistra quando passano davanti, poi rientrano).
- **Dante Romano:** `DC` (palette), `drawDante`, oggetto `DAN` (posizione, percorso, porta, «!», pose `read`/`joy`/`offer`), `updateDante`, `danteAct` (atti `dDoor`, `dExit`, `dLook`, `dNotice`, `dCome`, `dBack`…, elencati in `DACT`). `DANTG` è il bersaglio degli script con Dante (non è in `TG`, quindi senza scelte proprie). Telecamera che inquadra la porta durante le scene: `camFocus`.
- **Scene a copione:** `introSteps()` (Dante, gli agenti, il favore del giornale) e `deliverySteps()` (consegna, ricompensa, nome Arold, seconda consegna). Partono da `update` quando `G.chapter>=1` e il protagonista è a meno di 105 px dalla porta (centro 344, 82; era 125, avvicinato il 13/10). Durante il dialogo con gli agenti Dante si volta ogni tanto (`DAN.fid`): la prima una volta sola (`G.danteIntro`), la seconda se si ha il giornale (`G.paperGot` e non `G.paperDone`).
- **Giornale:** al termine della prima scena `G.paperBin` sceglie a caso uno dei tre cestini; `rummageBin` usa `G.binsP` (cestini guardati per il giornale) senza toccare `G.bins`, con battuta ironica sui cestini sbagliati. Oggetto `paper` (non si può buttare, `keep:true`).
- **Accendino:** oggetto `lighter`; se è in inventario «Fuma» su una sigaretta fa l'animazione `smoke` e consuma una sigaretta (senza accendino: «Mi serve da accendere»).
- Nuovi flag in `newG`: `danteIntro`, `paperQuest`, `paperBin`, `binsP`, `paperGot`, `paperDone`, `quest2`. Provato nel browser con `debug:true` (poi rimesso a `false`).
- **Non ancora fatto:** compenso della seconda consegna, nuovi personaggi e dialoghi della strada dopo la scena, cosa fanno gli sbirri in capitolo 1 (ora hanno ancora INSULTA / CHIEDI SPICCI), nomi definitivi di Pivetta e Marfelli.

Da fare: il Compendio globale (oggetti e achievement), il salvataggio della partita tra una sessione e l'altra (ora Start riparte sempre da zero), il resto del capitolo 1, e ritoccare il tutorial per renderlo coerente (storia degli sbirri e dell'edificio).

### Traguardi del Compendio (14/10/2026)
- `COMP` ha ora 10 voci (la decima, «Sulla vecchia», dal 20/10) `[id, nome, descrizione]`, tutte visibili come «???» finché non sbloccate; da sbloccate mostrano nome e descrizione (`renderComp`, stile `.comp li small`).
- Voci e punto del codice che le sblocca (`unlockComp`): «Gusto raffinato» (bottiglia rarissima, `snobTalk`), «Primo sorso» (prima birra bevuta), «Rutto d'autore» (pulsante rutto), «Tra i rifiuti» (`startAct`, azione `dumpIn`), «Sono ancora qui» (1 minuto nascosto nel cassonetto, contatore `hideT` in `update`), «Svuotamento totale» (pipì con vescica piena fino a zero, `an.full`), «Arrestato, che novità» (`startFinale` con id 1), «Compagnia» (`margaretTalk`), «Cliente del chiosco» (`buy`, dopo il pagamento).
- Non provati uno per uno giocando; il Compendio si vede e non dà errori.

### Giornale da leggere (14/10/2026)
- Con il «Giornale di ieri» in mano compare **Leggi** (`ITEMS.paper.use`, `useItem` → `openNews()`). Il gioco va in pausa, la barra in mano si nasconde.
- Overlay `#news` (HTML dopo il resto, CSS prima della regola `[hidden]` finale): prospettiva 3D, `.hold` sale dal basso (chiuso, in prima persona con le mani di Arold) poi il libro si apre (pagina sinistra ruota). Animazioni con Web Animations API (`newsAn`), suono `sfxPaper`.
- Chiusura: click, Esc, Invio, Spazio, E (`closeNews`, solo a giornale aperto del tutto, `newsReady`).
- Contenuto: «Gazzettino del Tramonto», € 2,20, quattro titoli a sinistra (benzina, affitti, alimentari, stipendi −2%), a destra «L'Italia riuscirà a qualificarsi ai Mondiali?» con foto pixel-art di un calciatore che colpisce di testa. Articoli illeggibili generati a barre (`.gk`, generatore con seme fisso). Tutti i titoli hanno lo stesso stile (`4cqw`).
- Pagina a parte per vederlo: `..\GIORNALE\giornale.html`.
- Non provati: chiusura con tastiera, schermo da telefono, suono.

### Panchine verticali, Margaret e singhiozzo (15/10/2026)
- **Panchine in verticale** (`bench`, costanti `BX`, `BLX`, `BY1`, `BH`): due panchine parallele, una di fronte all'altra, al centro della piazza con il tombino (240,640) in mezzo. Quella di destra (`BX`) ha lo schienale a destra: ci si siede di lato guardando a sinistra (`P.sitDir='l'`); quella di sinistra (`BLX`) è la sua specchiata. Posti sulla panchina di destra: `BSEATX`, piedi di Margaret `MARGY`, del protagonista `SEATY`. Dopo il risveglio il protagonista si ritrova in piedi sul tombino, tra le due (`GETX`, `GETY`).
- **Passanti:** `avoidX` ora usa la lista `AVOID` (macchina della polizia dal capitolo 1, panchine sempre): aggirano dal lato più vicino.
- **Margaret** è seduta di profilo (`MG`, prop dopo `MARGP`). Mentre il protagonista si siede (`walksit`) si volta a guardarlo (`MG.gt` da 0,9 a 2,6 s) e poi torna di profilo. `walksit` fa girare il protagonista attorno alla panchina se parte dal lato dello schienale.
- **Sigaretta con Margaret:** l'atto `light` ora è l'animazione `smoke` con `marg:true`: il protagonista si avvicina, lei allunga il braccio con l'accendino (disegnato nel caso `smoke` di `heroDraw`), poi fuma. La sigaretta viene tolta dall'inventario.
- **Sdraiato** (`lie`/`getup`): sprite frontale accorciato, non ruotato. Resa da migliorare se serve.
- **Singhiozzo:** non è più continuo; `hicT=15` a ogni birra bevuta, `updateHic(dt)` lo conta solo quando il gioco non è in pausa.

### Versione e dialoghi dopo l'incarico di Dante (18/10/2026)
- **Versione:** «v. 1.1.3» dal 20/10/2026 (era 1.2.1) nel menu iniziale (`#ver`, sotto il testo dei comandi). Nuovo schema: gioco . capitolo . grosse modifiche grafica/gameplay (secondo e terzo numero invertiti, poi +1 per i progressi). Il numero lo aggiorna solo Daniele, a mano o su sua richiesta.
- **Risveglio dalla panchina:** animazione `getup` rifatta (3,8 s): dorme con Z, si spinge su, seduto intontito con sbadiglio, si alza barcollando, primi passi fino al tombino.
- **Tutto ciò che segue compare solo con `G.quest2`** (si imposta alla fine della consegna del giornale). Testi e decisioni in `..\BETA\CAPITOLO_1.md` sez. 8.
- **Pivetta (`cop1`) e Marfelli (`cop2`):** nuova opzione «Che cosa è successo?» (`copsAsk`), con tre risposte e finale comune. Si può ripetere. Le opzioni INSULTA / CHIEDI SPICCI restano.
- **Venditore snob:** non serve più la giacca per «Hai visto che bordello?» (`snobInfo`, flag `G.snobInfo`, `G.snobWait`). «Dimmelo!» (gratis, con l'animazione `burst` di Arold: trema, occhi fuori dalle orbite, raggi) oppure «Posso pagarti io» (10 spicci; «Paga · 10» se hai i soldi, altrimenti «Torno subito» e al ritorno «Sei tornato. Di nuovo...»). L'informazione si compra una volta sola ed è indipendente dalla bottiglia. «Parla» (bottiglia) resta solo con la giacca e se non l'hai già comprata; senza giacca dopo l'informazione c'è solo il pensiero «Fa finta di non vedermi».
- **Fausto:** due dialoghi incrociabili, `faustoChat` («Ti chiami davvero Fausto?» → «Oggi ho...») e `faustoInv` («Hai visto niente di strano?» → «Proprio niente niente?»); a metà ciascuno offre l'inizio dell'altro. Annuire insieme: atto `nod2` (anim `nod`, `FA.nod`). Fausto parla di nuovo anche dopo il tradimento della birra (solo con `quest2`); in quel caso la battuta «quella birra» diventa «una birra». «Parla» della birra resta solo finché non è data la giacca e senza tradimento.
- **Da fare (annotato):** durante i dialoghi i poliziotti e Arold si girano verso chi parla. Non ancora inserito.
- Controllata la sintassi del codice in pagina; i dialoghi nuovi non sono ancora stati giocati.

## Valori da tarare
Tutti nel blocco `CFG` all'inizio dello script: velocità, passo, ciondolare, grandezza di protagonista (`heroScale`), passanti (`ggScale`) e personaggi (`pgScale`), velocità e frequenza dei passanti, probabilità di spicci doppi, zoom (`zoomOut`), volumi, rutto ogni quanti secondi. `debug: true` attiva J (giacca), K (+5 spicci), L (nomi dei luoghi): lasciare `false` online.

## Da fare / idee
- Revisione delle battute scritte da Claude e dei titoli dei finali 2, 3 e 4.
- Sprite definitive al posto di quelle generate dal codice (SPRITES.md).
- Pubblicazione su GitHub Pages da parte di Giovanni (vedi README.md).
- L'animazione del protagonista sdraiato/seduto usa lo sprite ruotato o schiacciato, non sprite dedicati.
- Alternativa non usata: `audio/musicista_allegro.wav` (Do maggiore, 112 bpm). Per usarla basta cambiare il nome del file in `MUSIC.musicista`.

### Chiosco: «Passano in tanti?» (20/10/2026)
- Con `G.quest2` il chiosco ha la terza opzione «Passano in tanti?» (`kioskTalk`), accanto a Compra birra / sigarette. Testi in `..\BETA\CAPITOLO_1.md` sez. 8.4.
- Nuovi atti: `bar` (Arold cammina al bancone, punto `BAR`, anim `barwalk`), `serve` (il venditore porge il boccale, stato `KV.t`, disegnato come `extra` di `drawPerson` nel prop del chiosco), `qmark` (punto di domanda sulla testa del venditore, `KV.q`, suono `sfxAlert`).
- La birra al bancone usa solo l'atto `drink`: non tocca `G.drunk`, `startSbronza`, `hicT` né i rutti. Alla fine si riceve `beerF` (per Fausto), o una `beer` normale se la giacca è già stata data.
- Backup prima della modifica: `..\index_backup_pre_chiosco.html`. Sintassi controllata nel browser, dialogo **non ancora giocato**.
- **Roby (20/10/2026):** il venditore del chiosco ha un nome (Roberto) e un nuovo sprite, `drawVenditore(c,x,y,o)` (prima di `KV`), disegnato a (122,1124) nel prop del chiosco; opzioni `bob`, `blink`, `mug` (`KV.t`), `grump`. Il punto di domanda resta disegnato dal prop (`KV.q`). Sprite originale e prove nell'artefatto https://claude.ai/artifact/9cJyFkUQBkewT2uzLwNWKE. Il nome non è ancora usato nei dialoghi.

### Compendio e versione (20/10/2026)
- **Nuova voce «Sulla vecchia»** (`old`, «Piscia su una vecchia»): si sblocca in `peeHit` quando il getto colpisce un passante di tipo 3 (la vecchia con il bastone).
- **Versione v. 1.1.3** (schema gioco . capitolo . grosse modifiche).
- Il chiosco con Roby e «Passano in tanti?» è descritto sopra. Da provare giocando: dialogo del chiosco, posizione di Arold al bancone (`BAR`), boccale e punto di domanda, voce «Sulla vecchia» (non provata).
- Artefatto online ripubblicato alla v. 1.1.3 (solo `index.html`, senza `<!doctype>`/`<html>`/`<head>`/`<body>`; l'audio resta quello già caricato).

## Nuovo design di Fausto (20/10/2026)
- `drawFausto(c,x,y,o)` (prima di `const FA`) sostituisce i tre disegni a mano: capelli bianchi arruffati, barba lunga, sciarpa viola a righe, cappotto scuro con toppa, pantaloni grigio-verdi, piedi nudi, bicchiere di carta.
- Dopo `G.jacketGiven` resta in maglione blu e beve la birra (`o.jacket=false`, `o.beer=true`).
- Backup prima della modifica: `../index_backup_pre_fausto.html`. Da provare in gioco: pose sdraiato / a metà / seduto, scena dello stappo (bottiglia in `drawUncork` invariata).
- Artefatto sprite: https://claude.ai/artifact/YcEdwuZosELGwVkqiiLydM
- L'artefatto condiviso con gli amici NON è ancora stato ripubblicato con questa modifica.

## Nuovo look di Arold: felpa mattone (20/10/2026)
- `PAL`, `legs` e `body` (sezione «Protagonista») sostituiti col look A: berretto senape a coste, felpa mattone con cappuccio, jeans con toppe, scarponi. `drawHero` e le animazioni sono invariati.
- La giacca di Fausto ora ha i colori del cappotto nuovo di Fausto (blu scuro, toppa marrone, buco blu). Aggiornati di conseguenza: sprite di Bruno (`jacketOn` e le pose con la giacca) e la sua battuta «Blu scuro, grande, con una toppa marrone e un buco blu.»; la manica in prima persona usa `PAL.topH`.
- Look B «maglione a righe» (stesso codice, palette B) resta nell'artefatto https://claude.ai/artifact/3pqpJYA3mHadAeLB83hVWh: da sbloccare più avanti nel gioco (`PAL.style` 'hood' / 'stripe' sceglie la texture).
- Backup: `../index_backup_pre_arold.html`. Da provare in gioco: tutte le direzioni, passo, giacca, braccia alzate, Bruno.
- Artefatto condiviso ripubblicato (versione 10) con i nuovi Fausto e Arold (felpa mattone) e la battuta di Bruno aggiornata.

## Nuovo look di Bruno, musicista, venditore snob e Margaret (20/10/2026)
- `drawPerson` ora accetta `p.custom(c,p,bob,fr)`: se presente disegna con quella funzione (stessi ingombri 12x16). Funzioni: `brunoDraw`, `musicianDraw` (+ chitarra seduta nel prop del musicista), `snobDraw`, `margaretDraw` / `margaretSide` (profilo sulla panchina), helper `legsX`.
- Bruno: camicia azzurra, cravatta bordeaux a righe, penna nel taschino, barba di due giorni; **di schiena niente cravatta** (colletto, cucitura spalle, piega e scapole, cintura, tasche). La cravatta ora è nel disegno del corpo, non più in `BRUP.extra`.
- `jacketOn` ritoccata (risvolti, camicia/cravatta nuove, toppa e buco con luci).
- Non ancora provato in gioco. Backup: `index_backup_pre_personaggi.html` nella cartella principale. Artefatto condiviso ripubblicato (versione 11).

## Nuovi passanti (ggNPC) — solo artefatto, non ancora nel gioco (20/10/2026)
- Artefatto privato: https://claude.ai/artifact/34N4hqxNHJxhmevFQg7HQM (sorgente: funzione `ggDraw` + 7 abiti, 5 acconciature, oggetti nuovi).
- Da decidere: se aggiungerli al gioco (mkPal -> mkP, `custom:ggDraw`, tolta EX_TIE). Non giocato né visto su schermo: da controllare.

- AGGIORNAMENTO: i nuovi passanti sono ora NEL GIOCO (ggDraw + mkPal esteso, tipi 1-10). Backup: index_backup_pre_passanti.html. Non ancora giocato.
- **Versione v. 1.1.4** (21/10/2026 circa): nuovi look di Bruno, musicista, venditore snob, Margaret e passanti. Artefatto condiviso ripubblicato (versione 13).

## Birra a Fausto e sguardi degli agenti (21/10/2026)
- Backup prima delle modifiche: `index_backup_pre_sguardi.html` (cartella principale). **Non ancora provato in gioco** (caricamento e avvio senza errori in console, ma dialogo e sguardi mai visti in scena).
- **Birra a Fausto (`giveBeer2`, flag `G.fBeer2`):** dopo la giacca (`G.jacketGiven`, non tradito/morto), con `beer` o `beerF` in mano compare «Dai la birra» (in `useOptsFor`). Fausto: «Grazie, fratello! Tieni, questi me li sono ritrovati nel materasso.» e +3 spicci. Una volta sola. `fBeer2` non è in `newG` (undefined = falso).
- **Regola sugli sguardi (corretta):** i personaggi NON si girano verso chi parla; si girano verso la persona con cui interagiscono quando parlano LORO. Vale per agenti e Arold; Fausto (sdraiato) e i venditori (dietro il bancone) restano invariati.
- **Codice:** `copDraw` (posa frontale, profilo l/r, schiena) + stato `COPD={cop1,cop2}` + `COPPOS`; `lookDir`, `lookWho(s)` chiamata in `nextStep` quando c'è `s.say`; `endScript` rimette gli agenti di fronte. Ogni battuta può avere `to:` ('player', 'dante', 'cop1', 'cop2'); senza `to` l'agente parla ad Arold (a Dante se `sc.tg===DANTG`). In `copsAsk` («Che cosa è successo?») i destinatari sono assegnati.
- Arold è quasi sempre sotto gli agenti, quindi verso di loro guarda «in su»; il profilo si vede soprattutto nelle battute Pivetta↔Marfelli. Il profilo degli agenti è disegnato a occhio: da ritoccare se non convince.
- **Decisioni confermate:** Roby (chiosco) ripete lo stesso dialogo; alla seconda volta la birra data non è per Fausto (giusto così). Compenso della seconda consegna: da stabilire più avanti. Dialoghi nuovi provati da Daniele (index) e Giovanni (artefatto): funzionano.
- **STAND BY (richiesta di Daniele):** dialoghi del capitolo 1 (musicista, Bruno, ragazzi, compenso 2ª consegna), gioco e capitolo. Daniele vuole prima concentrarsi su un altro argomento (non ancora detto).

## Caselle di dialogo al posto dei fumetti (1 novembre 2026)
- I fumetti dei personaggi con nome (`#bubble`) sono ora una **casella in basso**, identica a quella dell'artefatto del casone: nome in alto (Press Start 2P, giallo), testo VT323, ▼ per proseguire col click. I pensieri di Arold (`think`) hanno bordo tratteggiato e testo corsivo. Mentre la casella è aperta la barra della mano è nascosta.
- **Invariati:** i fumetti dei passanti ggNPC (`.nb`, `addBub`), sopra la testa.
- **Nomi** (tabella `SPEAKER`, sempre per esteso, mai le sigle di sviluppo): Dante Romano, Agente Pivetta, Agente Marfelli, Fausto, Roby (chiosco), Bruno, Margaret, e gli appellativi «Venditore snob», «Musicista di strada», «Ragazzi spocchiosi».
- **Arold** resta senza nome finché non si presenta a Dante Romano: `G.aroldNamed` passa a `true` subito dopo la battuta «Arold.» in `deliverySteps`; da lì le sue caselle mostrano «Arold». Si azzera con `newG()` (reset completo).
- Backup non fatto: la modifica è confinata a CSS, `nextStep`/`updateUI` e alla tabella dei nomi. **Non ancora giocato** (caricamento senza errori in console).
- Attenzione: le righe di `GAME/index.html` da cui si copiano gli sprite nell'artefatto del casone (drawHero e drawDante) sono cambiate; la build del casone va ricalibrata se si modifica ancora il gioco sopra di esse.

## Filetto nero nella chiusura a cerchio del finale (1 novembre 2026)
- Bug annoso: nel cerchio che si chiude su Arold compariva una riga nera al centro. Causa: nel disegno dell'iride (`fin.phase===0`, in `draw`) l'arco veniva aggiunto dopo il rettangolo senza `moveTo`, quindi canvas tracciava una linea dall'angolo (0,0) al punto di partenza dell'arco, che col riempimento `evenodd` lasciava un filetto. Corretto con `moveTo` sul punto di partenza e `closePath`. Righe sopra gli sprite invariate: la build del casone non cambia. Non ancora riguardato a schermo.

## Ragazzi tolti, Bruno al chiosco, dialogo del musicista (1 novembre 2026)
- Backup: `index_backup_pre_musicista.html`. Caricamento e avvio provati senza errori; i dialoghi **non sono ancora stati giocati**.
- **Ragazzi spocchiosi:** i tre sprite hanno `.on=()=>G.chapter<1` e `TGON.boys` uguale: dal capitolo 1 non si vedono, non sono solidi e non si interagisce. Nel tutorial restano. Il vecchio codice (`boysTalk`) è rimasto.
- **Bruno:** ora **sempre presente** (`BRP.on` true, `TGON.bruno` solo `!G.brunoDone`), prima solo dopo aver parlato con Fausto. Posto di attesa (212,1170), a destra del chiosco; percorso ridotto a 3 punti (`BWP`) fino al posto dove beve (170,1154). Senza giacca «Parla» lancia `brunoAsk` (chiede della giacca, Arold risponde no; dalla seconda volta una battuta breve, flag `G.brunoAsked`). Con la giacca resta `brunoTalk`. Dubbio: la battuta «Sembra che stia cercando qualcosa.» quando ci si avvicina senza giacca è rimasta.
- **Musicista:** `musTalk` («Posso chiederti una cosa?») compare con Balla / Infastidisci solo con `G.quest2`. Testo in `CAPITOLO_1.md`, 8.5.
- **Casone:** `build_casone.ps1` aggiornato, le righe di Dante sono ora 2607..2650 (quelle di Arold, 764..862, non cambiano). Da ricalibrare se si aggiungono righe sopra.
- **Bruno dopo l'incarico di Dante (`G.quest2`):** nuova opzione «Posso chiederti una cosa?». Senza giacca (`brunoInfoLost`, versione 1) o con giacca già restituita (`brunoInfoDone`, versione 2). Dopo la giacca Bruno resta parlabile: `TGON.bruno` vale `!G.brunoDone||(G.quest2&&G.brunoT>=BARR)` (solo quando è arrivato al chiosco) e la sua zona `TG.bruno` si sposta con lui (176,1162), aggiornata ogni frame. La versione 2 ha l'atto `bHug` (`BHUG` in `brunoInfo`): Bruno corre da Arold, lo abbraccia con un tremolio e torna al suo posto (2,8 s). Provate con il tasto di prova: parte, si legge e arriva alle scelte; i testi non sono stati giocati a mano. La battuta «Sembra che stia cercando qualcosa.» ora non compare più dopo la giacca.

## Casone: salvataggio (1 novembre 2026)
- Stato completo, sorgente e script di build in `MAPPA_CASONE\` (vedi `NOTE_CASONE.md`). Lavoro in pausa fino all'inserimento nel gioco.
- Prossimo lavoro: dialoghi e nuovi personaggi del capitolo 1.

### Suor Maria (01/11/2026)
- Personaggio nuovo, solo con `G.quest2` (dopo l'incarico di Dante). Sta a destra del cassonetto verde sopra le panchine: `SUOR` (x 160, y 368), `TG.suor`, `TGON.suor`. Il blocco di codice (sprite `SM`/`drawSuorMaria`, `updateSuor`, `suorPose`, dialogo `suorTalk`) è dopo `lights.push(DANL)`, quindi sotto gli sprite di Dante e `build_casone.ps1` non va ricalibrato. Le altre modifiche sopra (newG, choicesFor, Bruno, LABELS) sono sulla stessa riga di prima.
- Mentre parla si gira sul posto: Arold, sinistra, Arold, destra, Arold, di spalle (un giro ogni 0,7 s, con un passetto a ogni scatto e un piccolo saltello). Quando non parla guarda avanti e ogni tanto si guarda intorno.
- Dialogo (testi in `dialoghi_suor_maria.md`): «Parla» → introduzione (la prima volta lunga, poi «Di nuovo qui?») → tre domande sempre ripetibili → congedo. La terza (fontana) compare solo dopo che Bruno ne ha parlato (`G.fountInfo`, impostato in `brunoInfoDone`). `G.suorMet` ricorda il primo incontro. Nessun indizio sul killer.
- Nelle viste laterali ha ancora gli occhiali (come nella moodboard).

### Patrizia, la giornalista (9/11/2026)
- Sprite dal moodboard «Patrizia» (https://claude.ai/artifact/R3g7rsjTkKsmL5qKjYS1bY): `PT` (palette) e `drawPatrizia`. Backup prima della modifica: `index_backup_pre_patrizia.html`.
- **Quando compare:** `G.chapter>=1`, `G.quest2` e `G.fTalk` (impostato dai dialoghi nuovi di Fausto, `faustoChat` e `faustoInv`: sono i primi passi dei due dialoghi) e finché non ha parlato (`G.patDone`). `patWaiting()` / `patOn()`.
- **Dove:** estremo sud a sinistra, dove stavano i ragazzi: `PAT.hx/hy` = (136, 1424), `TG.pat` (r 52), girata verso l'edificio (di schiena). Nome nella casella: «Patrizia» (`SPEAKER.pat`).
- **Dialogo:** `patTalk` (il testo sta solo nel codice; la parte tolta, dalla gaffe in poi, è in `..\BETA\nota_dialogo_giornalista.md`). Arriva fino alla scelta 1 («Faccio delle domande. È il mio lavoro.» / «Non ti riguarda.») e poi **se ne va**: `patLeave` imposta `G.patDone`, lei cammina verso la corsia di mezzo (x 240) e sale fino a uscire da nord (y < -70), come un ggNPC (usa `avoidX`). Non riappare più; la riapparizione è da fare più avanti.
- **Atti nuovi:** `patTurn`, `patSide`, `patBack`, `patWallet` (`PACT`, `patAct`, `patEvade`): lei fa un passo indietro o di lato, Arold la segue (anim `barwalk`, ora con `tx`/`ty`). Il portafoglio è un piccolo disegno in mano.
- **Modifiche sopra la riga di Dante:** solo dentro righe già esistenti (newG, choicesFor, faustoChat/Inv, startAct, `barwalk`, `update`, `peeNamedInWay`, `LABELS`): `build_casone.ps1` non va ricalibrato (Dante resta 2607..2650).
- **Provato nel browser** (con `debug` acceso solo nel server di prova, nel file è rimasto `false`): compare, parte il dialogo, i passi, la scelta, l'uscita da nord, nessun errore in console. Il riquadro girava a pochi fotogrammi al secondo: i testi non sono stati giocati a mano uno per uno, e il passo indietro/di lato di Arold va guardato a occhio con la velocità normale.