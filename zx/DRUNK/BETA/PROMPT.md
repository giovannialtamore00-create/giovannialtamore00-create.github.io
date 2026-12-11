# Prompt per Claude Code — DRUNK

Incolla questo prompt in Claude Code, dentro la cartella del progetto, dopo aver messo in quella cartella i file `DESIGN.md` e `SPRITES.md`.

---

Costruisci il prototipo di **DRUNK**, un'avventura grafica single player che gira nel browser. Il design completo è in `DESIGN.md` (regole, mappa, personaggi, finali, dialoghi e battute) e l'elenco delle sprite è in `SPRITES.md`. Leggili entrambi per intero prima di scrivere codice. Il testo del gioco è in italiano.

## Chi sono e come lavoriamo
Sono Daniele, il game designer. Mi occupo di design e meccaniche, non dell'aspetto tecnico. Le scelte tecniche le prendi tu. Quando mi scrivi, usa un italiano semplice, senza gergo tecnico: dimmi cosa hai costruito e come provarlo, non come è fatto dentro. Chiedimi solo cose che riguardano il design del gioco, e solo se bloccano davvero il lavoro. Per i dettagli minori decidi tu e annotalo.

## Vincoli tecnici
- Sito statico: HTML, JavaScript e un `<canvas>`, senza server e senza passaggi di build obbligatori. Deve funzionare pubblicato su GitHub Pages (pagina di Giovanni Altamore, giovannialtamore00-create.github.io) e anche provato in locale con un server statico semplice.
- Pixel-art nitida: nessuno smoothing delle immagini, scalare per numeri interi, risoluzione interna bassa.
- Le sprite sono segnaposto generati dal codice (forme colorate in pixel-art, 32×32). Tieni la grafica separata dalla logica, così posso sostituirle con file PNG più avanti senza toccare le regole del gioco.
- Tutti i valori da tarare (probabilità, prezzi, distanze di interazione, velocità, frequenza dei ggNPC, tempi dei fumetti, tetto dei passanti) vanno in un unico file di configurazione facile da modificare. Aggiungi un pannello di debug, attivabile con un tasto, che permetta di cambiare i valori principali mentre si gioca e mostri l'area di interazione.
- Lo stato dei finali raggiunti si salva nel browser (localStorage) e non si azzera dopo un reset di partita.
- Nessun suono per ora. Il menù di pausa ha solo le impostazioni audio (cursori) predisposte per dopo.

## Ordine di costruzione
Procedi per tappe e fermati dopo ognuna per dirmi cosa posso provare. Non passare alla successiva finché la precedente non funziona.

1. **Base**: home con titolo DRUNK e Start; strada verticale con camera che segue il protagonista; protagonista che si muove con WASD in modo ciondolante; traffico dei ggNPC (media di 3 ogni 5 secondi, da nord e da sud, solo in verticale) con sprite segnaposto.
2. **Fumetti e scelte**: fumetto di parola e di pensiero con testo lettera per lettera (massimo 4 secondi), durata 5 secondi, che segue chi cammina; scelte che compaiono e spariscono con la distanza; evidenziazione del personaggio più vicino; tutti gli esiti dei 10 ggNPC (INSULTA / CHIEDI SPICCI) con le battute.
3. **Interfaccia**: contatore degli spicci, inventario (si apre senza fermare il gioco, oggetti che si impilano, descrizione del luogo di ritrovamento, oggetto in mano con le sue azioni), menù di pausa (audio, riprendi, esci), compendio dei finali nella home e nel menù di pausa, schermata del finale a chiusura circolare e transizione di 2 secondi.
4. **Luoghi**: panchine (dormi con conferma, rovista), cassonetto, fontana (sciacquati, tappo), chiosco bar tabacchi (compra birra / compra sigarette), birra extra e gratta e vinci casuali. Ebbrezza con vomito alla terza e quarta birra e risveglio alla fontana alla quinta.
5. **Personaggi e finali**: sbirri (avvertimenti, arresto, scenetta di aiuto dei ggNPC 9 e 10), musicista, ragazzi spocchiosi e sigaretta, Margaret e il finale 5, Fausto con missione, birra per Fausto e giacca (cambio di skin), Bruno, venditore snob e bottiglia, finali 2 e 3.

## Cose da rispettare
- Tutto ciò che è scritto in `DESIGN.md` è una decisione già presa: non cambiarla. Se trovi un buco o una contraddizione, scegli la soluzione più semplice, segnalamela in fondo al tuo messaggio e vai avanti.
- Il reset dopo ogni finale è totale (spicci, inventario, giacca, "già rovistato", missioni, avvertimenti degli sbirri, posizione degli oggetti casuali) tranne il compendio dei finali.
- I personaggi con nome e storia (pg) non hanno le scelte INSULTA / CHIEDI SPICCI, tranne gli sbirri.
- L'interfaccia deve essere la più pulita possibile: niente barre, indicatori o elementi non previsti nel design.
- Non cambiare il ciondolare del protagonista in base all'ebbrezza: l'unico segnale è il vomito.

## Consegna
Alla fine di ogni tappa dammi: cosa funziona, come provarlo (anche in locale), e l'elenco dei dubbi di design che hai risolto da solo. A fine lavoro aggiungi un file `README.md` con le istruzioni per pubblicare il gioco su GitHub Pages e per sostituire le sprite segnaposto con i file PNG.
