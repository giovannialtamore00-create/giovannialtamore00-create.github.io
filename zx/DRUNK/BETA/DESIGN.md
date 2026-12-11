# DRUNK — Documento di design (prototipo)

Di Daniele Rozza. Stato all'11 ottobre 2026. Questo è il documento di riferimento per costruire il prototipo. Tutto il testo del gioco è in italiano.

**Attenzione (13 ottobre 2026):** questo documento descrive solo il **tutorial**. Il gioco diventa una storia investigativa a capitoli, senza riavvio ai finali. Le novità sono in `CAPITOLO_1.md` e `GAME\NOTE_SVILUPPO.md`. Dove i due documenti sono in conflitto vale `CAPITOLO_1.md` (per esempio: i finali non azzerano più la partita, il compendio dei finali sarà sostituito da uno con oggetti e achievement).

Convenzioni: i valori numerici (probabilità, distanze, velocità, frequenze) vanno messi in un unico file di configurazione e vanno resi facili da cambiare, perché saranno tarati nei test. Dove il documento dice "scelta di Claude", la decisione è stata delegata e può essere cambiata da Daniele più avanti.

---

## 1. Concept

- Avventura grafica single player, nel browser. Si controlla un barbone che si trascina lungo una strada verticale, di sera.
- Grafica pixel-art in stile Pokémon: visuale dall'alto leggermente inclinata, griglia dritta, personaggi con 4 direzioni. Sprite da 32×32 pixel (scelta di Claude). Per il prototipo si usano sprite segnaposto generati dal codice, da sostituire con file PNG quando Daniele avrà le sprite definitive (vedi SPRITES.md).
- Ambientazione sempre di sera: lampioni, pozzanghere che riflettono la luce, vetrine di negozi e bar.
- Dalla home page, con il titolo DRUNK ben visibile, si entra premendo Start.
- Breve storia con più finali (5). Dopo ogni finale si riparte sempre dall'inizio.
- Prototipo non bilanciato, ma deve funzionare discretamente.
- Hosting: pagina GitHub Pages di Giovanni Altamore (giovannialtamore00-create.github.io). È single player, quindi nessun server esterno.

## 2. Controlli e protagonista

- Movimento con WASD: su e giù lungo la strada, sinistra e destra per attraversarla.
- Le scelte nei fumetti si fanno con il click sinistro del mouse.
- Nessun comando vocale, nessun microfono.
- Il movimento del protagonista è ciondolante e compassato, in contrasto con i passanti normali (il ciondolare è un effetto di movimento, non un'animazione dedicata). Il ciondolare NON cambia con l'ebbrezza.
- Con la giacca di Fausto cambia la skin; non cambiano i movimenti.
- I personaggi cambiano posa quando si muovono o interagiscono.

## 3. Fumetti e interazione

### Fumetti
- Il fumetto serve per le parole o i pensieri (due stili: fumetto di parola, fumetto di pensiero).
- Si apre quando ci si avvicina e si parla, oppure quando il protagonista scatena reazioni nei ggNPC.
- Il testo compare lettera per lettera; il messaggio completo deve impiegare al massimo 4 secondi (la velocità si adatta alla lunghezza del testo).
- Il fumetto segue la persona se cammina; se è ferma e il testo è completo, resta visibile 5 secondi.

### Scelte
- Avvicinandosi a una persona compaiono le scelte; spariscono non appena ci si allontana.
- Alla distanza giusta per interagire, il ggNPC o personaggio con cui si può interagire viene evidenziato leggermente (alone o piccola freccia), così il giocatore capisce con chi sta interagendo. Se ce ne sono due alla portata, vale il più vicino ed è quello evidenziato. La distanza la sceglie Claude (parametro da tarare nei test).
- Una volta fatta una scelta, il dialogo deve finire prima di poterne selezionare un'altra.
- Per skippare un dialogo si cammina via. Il dialogo normale richiede che protagonista e interlocutore siano fermi.
- Eccezione: con INSULTA ai ggNPC si può continuare a camminare, per non doversi fermare solo per insultare.
- Se si cammina via mentre un ggNPC parla o reagisce, l'esito già scelto non arriva (per esempio niente moneta). Con gli sbirri invece la provocazione conta comunque anche se si va via prima della risposta.

### ggNPC e pg
- Le scelte INSULTA e CHIEDI SPICCI sono dei ggNPC. I personaggi con nome e storia (pg) non le hanno, così si distinguono dai ggNPC.
- Unica eccezione: gli sbirri hanno INSULTA / CHIEDI SPICCI come provocazioni che portano all'arresto.
- I personaggi principali NON sono evidenziati rispetto ai ggNPC finché non si è alla distanza di interazione: per il barbone tutti hanno lo stesso valore, tocca al giocatore distinguerli (stanno fermi, hanno un aspetto meno generico).
- I passanti commentano sempre ciò che vedono, in modo diverso a seconda dell'interazione (per esempio il barbone che balla davanti al musicista, che rovista nella spazzatura).

### Oggetto in mano
- Dall'inventario, premendo su un oggetto lo si prende in mano. Con l'oggetto in mano compaiono a schermo le azioni possibili, come per i ggNPC: "bevi" per birre e bottiglie, "fuma" per le sigarette, nessuna azione per il tappo. Dall'inventario gli oggetti si possono anche buttare.
- Poi si prova a interagire con le persone tenendo l'oggetto in mano. La scelta "dai [oggetto]" compare solo quando l'oggetto è in mano e il personaggio lo vuole (per esempio "dai la birra" a Fausto, "dai la bottiglia" a Fausto).

## 4. Struttura di una partita e interfaccia

- Nessun timer, nessuna durata fissa (si definirà dopo i primi test). Tutte le storie e tutti i finali sono presenti fin dalla prima partita.
- Dopo ogni finale: schermata del finale = chiusura a cerchio sul protagonista, sfondo nero e scritta dedicata al finale; poi una transizione di 2 secondi riporta all'inizio, senza passare da nessun menù.
- Il reset è totale: spicci, inventario, giacca, "già rovistato", missioni, avvertimenti degli sbirri, posizione dei personaggi e degli oggetti casuali ripartono da capo. Il compendio dei finali NON si resetta (si salva nel browser, per esempio con localStorage).
- Punto di partenza della prima partita: la piazza con le panchine, al centro della mappa. Dopo i finali 1, 2, 3 e 5 e dopo "Dormi" si riparte dalle panchine; dopo il finale 4 (ubriacatura) si riparte dalla fontana.
- Interfaccia più pulita possibile: un barbone non ha interfacce. Elementi presenti:
  - contatore degli spicci con simbolo di monete affianco, sempre visibile;
  - inventario che si apre e si chiude, mostra tutti gli oggetti con una breve descrizione che dice solo dove è stato trovato; oggetti uguali si impilano (con numero); nessun limite agli oggetti trasportabili; "la birra per Fausto" è una voce separata dalle altre birre, con scritto chiaramente che è la birra per Fausto;
  - il gioco NON va in pausa quando si apre l'inventario;
  - menù di pausa con semplici impostazioni audio (per l'audio che verrà, per ora senza suoni), pulsanti "riprendi" ed "esci" (esci torna alla home);
  - l'inventario NON è nel menù di pausa;
  - il compendio dei finali sta nel menù di pausa e anche nella home page; si aggiorna man mano che i finali vengono raggiunti (i finali non ancora raggiunti compaiono come "???", scelta di Claude).
- "Fuma" compare per le sigarette, ma finché non si possiede l'accendino un fumetto di pensiero del protagonista fa capire che non si può accendere. L'accendino come oggetto non esiste: Margaret è l'unica che accende la sigaretta.

## 5. Mappa

Strada verticale che scorre quando si sale (la camera segue il protagonista). La strada percorribile va solo in verticale, con piccoli prolungamenti a destra e a sinistra dove stanno i luoghi. Dall'alto al basso:

| Riga | Sinistra | Destra |
|---|---|---|
| 1 (in alto) | — | Sbirri (2) |
| 2 | Cassonetto | Venditore snob |
| 3 (centro) | Piazza con le panchine (partenza e risveglio) | |
| 4 | Fausto | Fontana |
| 5 | Chiosco bar tabacchi | Musicista di strada |
| 6 (in basso) | Gruppo di ragazzi (vicino al chiosco) | Bruno (compare dopo il primo dialogo con Fausto, vicino al musicista) |

- Una birra extra si trova sempre da qualche parte nella strada e cambia posizione a ogni partita.
- Il gratta e vinci è per terra in un punto casuale, una volta per partita (scelta di Claude).
- Margaret compare sulle panchine solo dopo aver ottenuto una sigaretta.

## 6. Passanti generici (ggNPC)

ggNPC significa "gruppo generico di npc": 10 tipi senza nome (non 10 passanti in tutto). Si rigenerano continuamente. Dialoghi ridotti all'osso, con commenti semplici (odore cattivo del protagonista, paura, pena). Nessuno è aggressivo.

### Traffico
- Camminano lungo la strada solo in verticale, in entrambi i sensi: entrano da nord o da sud e escono dall'estremo opposto. Nessun passante attraversa in orizzontale. I ggNPC possono ripetersi e riapparire.
- Frequenza per ora: in media 3 ggNPC ogni 5 secondi che spuntano da nord o da sud, a intervalli casuali (non regolari). La strada deve essere piena senza intasarsi: mettere un tetto ai passanti presenti contemporaneamente (scelta di Claude).
- Il ggNPC 4 (persona sola ferma ad aspettare) è unico per partita: compare dall'alto, si ferma in uno dei luoghi a caso, si guarda intorno per un minuto, poi scende e esce da sud.

### Tabella esiti
Gli esiti sono elencati dal più al meno probabile. Dove ci sono più esiti separati da virgola, sono alternative, la prima è la più probabile (pesi indicativi: 60% / 30% / 10%; da tarare). Frequenze indicative: "spesso" 50%, "a volte" 25%, "raro" 10%, "rarissimo" 3%.

| # | Tipo | INSULTA | CHIEDI SPICCI |
|---|---|---|---|
| 1 | Persona sola, di fretta | Cade, scappa | Ignora e accelera, commento sull'odore, moneta (raro) |
| 2 | Persona sola con le cuffie, distratta | Sobbalza e cade, commento di paura | Non sente e passa; se ti nota, moneta (a volte) |
| 3 | Persona anziana, lenta | Scappa lenta, a volte cade, commento di paura | Moneta (spesso), commento di pena |
| 4 | Persona sola ferma ad aspettare | Scappa, commento di paura | Si sposta con commento sull'odore, moneta (a volte) |
| 5 | Coppia affiatata | Scappano abbracciate, a volte una cade | Una dà una moneta (a volte), commento sull'odore |
| 6 | Coppia che discute | A volte ignorano e litigano più forte, altre volte cadono | Ignorano, moneta (raro) |
| 7 | Gruppo di amiche | Urlano e scappano insieme | Ridono, una dà una moneta (a volte), commento sull'odore |
| 8 | Gruppo di ragazzi rumorosi | Una parte cade, gli altri ridono e scappano | Prendono in giro con commento sull'odore, moneta (raro) |
| 9 | Persona sola elegante | Scappa verso gli sbirri a chiedere aiuto (a volte cade) | Evita con schifo, moneta (rarissimo) |
| 10 | Persona sola che corre | Inciampa e cade, poi va dagli sbirri a chiedere aiuto | Non si ferma mai |

Solo i ggNPC 9 e 10, se insultati, vanno a chiedere aiuto agli sbirri, e lo fanno sempre. Gli spicci si possono chiedere all'infinito: una moneta vale 1 spicciolo.

## 7. Sbirri

- Sono 2 poliziotti, valgono come una sola unità, fermi in un prolungamento della strada in alto a destra. Non fanno niente e non c'è alcun livello di allerta visibile.
- Il fumetto è INSULTA / CHIEDI SPICCI. Entrambe le scelte sono una provocazione (anche chiedere spicci è importunarli).
- Prima provocazione: avvertimento "con le buone". Seconda: avvertimento "con le cattive" (entrambi gli sbirri avvertono). Terza: arresto. Gli avvertimenti valgono anche a distanza di tempo (il contatore non scade).
- Scenetta: i ggNPC 9 e 10 vanno a chiedere aiuto; la polizia dice a tutti quelli che chiedono aiuto di non preoccuparsi e li manda via.
- Arresto: i poliziotti prendono il barbone e compare la schermata "Sei stato arrestato". È il finale 1.

## 8. Luoghi

- **Piazza con le panchine (centro)**: partenza e risveglio. Alla panchina due azioni:
  - "Dormi": compare "In questo modo riavvierai la partita e perderai i progressi, continuare?" con "sì" / "no". Con sì riavvia la partita dalle panchine (non è un finale).
  - "Rovista": si cerca intorno; 1 spicciolo, 1 birra o nulla, 33% ciascuno; si può fare una sola volta (tornandoci, un fumetto avvisa che l'hai già fatto).
- **Cassonetto**: azione "entra"; il barbone ci salta dentro e scompare dalla visuale, poi ne esce. Trova 10 spicci, una birra o niente, 33% ciascuno. Una volta sola. Non è un finale.
- **Fontana**: azione "sciacquati". Mentre ti sciacqui un fumetto dice che c'è qualcosa di luccicante in fondo, con le scelte "sporgiti per prenderlo" / "lascia stare". Se ti sporgi cadi dentro, raccogli l'oggetto, un fumetto avvisa che era solo un tappo di bottiglia (finisce in inventario), poi esci dalla fontana e torni alla strada. Il tappo si trova una sola volta (scelta di Claude). È anche il punto di risveglio dopo l'ubriacatura.
- **Chiosco bar tabacchi**: un chioschetto con dentro un tipo che vende birra e sigarette a 5 spicci ciascuna. Non si entra, si interagisce dalla finestrella. Le uniche scelte sono "compra birra" e "compra sigarette" (niente INSULTA / CHIEDI SPICCI). Scorte infinite. Senza abbastanza spicci le scelte restano visibili e il venditore risponde con una battuta, senza penalità. Comprando le sigarette se ne possiedono 10.

## 9. Personaggi (pg)

- **Fausto**: l'altro barbone, in un angolo della strada, sdraiato su un materasso. Con lui compare solo "Parla" (niente INSULTA / CHIEDI SPICCI).
  - La prima volta che gli si parla, chiede una birra fresca e dà la missione. La missione non si accetta né si rifiuta: la si fa o la si ignora. Da quel momento compare Bruno.
  - La birra valida è la prima birra comprata dal chiosco dopo aver parlato con lui, anche se in inventario ce ne sono già altre. In inventario deve esserci scritto che è la birra per Fausto.
  - Se gliela dai ("dai la birra"), ti regala una giacca nuova, che indossi subito (non finisce in inventario; cambia la skin).
  - Se la bevi tu, anche se ne compri un'altra prima di tornare, Fausto dice che hai bevuto la sua birra, si arrabbia e non ti rivolge più la parola (l'intera catena Fausto-giacca-bottiglia resta chiusa).
  - Dopo la giacca Fausto resta sdraiato a bere la birra e con "Parla" dice battute diverse (vedi sezione 12).
- **Venditore snob**: vende la bottiglia rarissima. Senza giacca non ti ascolta: nessuna scelta, solo un fumetto di pensiero del protagonista. Con la giacca compare "Parla" e propone la bottiglia a 10 spicci con "compra" / "lascia stare". Senza abbastanza spicci risponde con una battuta. La bottiglia è una sola e resta al protagonista anche se perde la giacca.
- **Bruno**: in camicia e cravatta, si guarda intorno in un angolo della strada; compare vicino al musicista dopo la prima volta che si parla con Fausto.
  - Con la giacca: compare "Parla", dice che sta cercando la sua giacca, poi si accorge che la indossi tu e ti dà una botta in testa per riprendersela. Perdi la giacca (la skin torna normale) e non se ne può riavere un'altra.
  - Senza giacca: nessun dialogo, ma un fumetto di pensiero del protagonista: "Sembra che stia cercando qualcosa."
  - Per arrivare alla bottiglia va evitato, ma il giocatore non può saperlo a priori.
- **Musicista di strada**: due scelte, "Balla" (il protagonista balla, nessuna reazione del musicista) e "infastidisci" (il musicista si alza e ci prende a calci facendoci cadere; poi il barbone si rialza e tutto prosegue). Niente INSULTA / CHIEDI SPICCI.
- **Gruppo di ragazzi spocchiosi (vicino al chiosco)**: dicono che non fanno elemosina; si risponde chiedendo solo una sigaretta; uno di loro, insolente, dice che per averla bisogna baciargli le scarpe; scelta "bacia le scarpe" / "no". Se lo fai, ti chini, gli baci le scarpe e ti lanciano addosso la sigaretta con insolenza. Se rifiuti, puoi accettare più tardi (si può riprovare). Dai ragazzi si riceve una sola sigaretta, mai di più; dopo, ti ignorano. Non hanno scelte se non parli. È un percorso alternativo: la sigaretta si può anche comprare.
- **Margaret**: una signora che compare direttamente sulle panchine appena si ottiene una sigaretta (dal gruppo o comprando un pacchetto) e rimane lì finché non si interagisce con lei. Con lei compare "Parla". Presta l'accendino, poi fa un discorso di compassione sulla vita dei barboni (vedi sezione 11). È il finale 5.

## 10. Oggetti

- **Spicci**: si chiedono ai passanti (infiniti) o si trovano nei luoghi.
- **Birre**: azione "bevi". Si comprano, si trovano rovistando o si trova la birra extra casuale.
- **La birra per Fausto**: la prima birra comprata dopo il primo dialogo con Fausto.
- **Giacca**: si indossa direttamente, non va in inventario.
- **Sigarette**: dal chiosco (pacchetto da 10) o dai ragazzi (una sola).
- **Bottiglia rarissima**: venduta dal venditore snob; compare un fumetto di conferma prima di berla.
- **Gratta e vinci**: per terra, azione "prendi" e lo leggi ad alta voce; i numeri non sono quelli vincenti.
- **Tappo di bottiglia**: dalla fontana, finisce in inventario, nessuna azione.
- Gli oggetti presi finiscono nell'inventario e da lì si possono buttare.

## 11. Monete, prezzi, ebbrezza e finali

### Prezzi e probabilità
- Birra 5 spicci. Sigarette (pacchetto da 10) 5 spicci. Venduti dallo stesso tizio al chiosco.
- Bottiglia rarissima 10 spicci nel prototipo (da aumentare dopo i test; l'idea originale era 50, "che è tanto").
- Cassonetto: 10 spicci (33%). Panchina: 1 spicciolo (33%). Entrambi una volta sola.

### Ebbrezza
Nessun indicatore in interfaccia: l'unico segnale è il vomito. Il conteggio è di 5 birre bevute (comprate o trovate):
- Dopo la terza il personaggio vomita e dice che comincia a sentirsi un po' ubriaco.
- Dopo la quarta fa lo stesso, ma dice che non deve esagerare, come sempre.
- Dopo la quinta si accascia, transizione a schermo nero e si risveglia dentro la fontana con la testa appoggiata al parapetto.
Bere la birra per Fausto conta come birra bevuta.

### Finali
Obiettivo del prototipo: 5 finali, più almeno 10 tra luoghi, oggetti e personaggi interagibili. I titoli delle schermate dei finali 2, 3 e 4 sono proposte di Claude, da rivedere.

1. **Arresto** — "Sei stato arrestato". Terza provocazione agli sbirri. Si riparte dalle panchine.
2. **Bottiglia bevuta da soli** — "Hai bevuto la bottiglia da solo" (proposta). Il barbone beve la bottiglia rarissima (dopo la conferma) e si ubriaca; finale. Si riparte dalle panchine.
3. **Bottiglia condivisa con Fausto** — "Una serata a due, da barbone a barbone" (proposta). Si dà la bottiglia a Fausto ("dai la bottiglia"): finale lieto. Il protagonista si siede di fianco a Fausto, aprono la bottiglia, poi chiusura a cerchio. Niente scene esplicite. Si riparte dalle panchine.
4. **Ubriacatura da 5 birre** — "Hai bevuto troppo" (proposta). Non è un vero finale ma una conseguenza che fa ripartire, considerata finale perché tutto ricomincia. Si riparte dalla fontana.
5. **Margaret** — "Ti sei addormentato cullato da dolci parole". Dopo aver ottenuto una sigaretta compare Margaret alle panchine; le si chiede l'accendino e lei lo presta; fa un discorso di compassione; il protagonista si siede, poi si sdraia e si addormenta cullato dalla sua voce. Transizione di 2 secondi, risveglio sulla panchina, gioco e inventario riavviati.

### Catena Fausto, giacca, bottiglia
Fausto (birra) dà la giacca. Con la giacca il venditore snob vende la bottiglia, mentre Bruno la riprende con una botta. Tradire Fausto chiude l'intera catena.

## 12. Dialoghi e battute

Le righe del barbone nei dialoghi sono scelte. Le battute da 12.2 in poi sono state scritte da Claude su richiesta di Daniele e saranno riviste in beta. Dove una battuta ha più varianti, sceglierne una a caso o a rotazione.

### 12.1 Dialogo di Margaret (approvato da Daniele)
Il barbone compare alla panchina, scelta Parla.
- Margaret: Buonasera. Quella panchina è libera. E anche un po' fredda.
- Barbone (scelta): Hai da accendere?
- Margaret: Certo, tenga. Non mi guardi così: io non mi spavento tanto facilmente.
- (Il barbone accende e restituisce l'accendino.)
- Margaret: Mi chiamo Margaret. Il suo nome non glielo chiedo: la sera i nomi pesano.
- Margaret: Sa che la invidio un po'?
- Margaret: Nessuno le chiede dove sta andando. Nessuno le dice di sbrigarsi.
- Margaret: Ha tutta la città per casa, e i lampioni accesi apposta per lei.
- (Il barbone si siede.)
- Margaret: La gente corre per arrivare in posti dove poi non vuole stare. Lei non corre. E fa bene.
- Margaret: Ha già fatto la parte più difficile: ha smesso di far finta.
- Barbone (scelta): Sdraiati.
- Margaret: Ecco, così... Vede? Il mondo non scappa. Si ferma, quando glielo chiede.
- (Il barbone si sdraia.)
- Margaret: Non si preoccupi di niente. Le birre, gli spiccioli... domani saranno ancora lì. Domani è sempre un'altra giornata.
- Margaret: Dorma pure. Ci penso io a guardare la strada.
- (Il barbone chiude gli occhi, lo schermo si scurisce piano.)
- Margaret: Sei stato bravo. Sei stato bravissimo...
- (Transizione di 2 secondi, risveglio sulla panchina, reset totale.)

### 12.2 Fausto
- Prima volta (missione): "Ehi, tu. Ce l'hai una birra? Una fresca, eh, appena presa. Quelle calde che ti porti dietro non valgono."
- Torni senza birra: "Allora? Ti ho detto una fresca. Io qui aspetto."
- Torni di nuovo senza birra: "Se passi dal chiosco, io non mi muovo."
- Gli dai la birra: "Ah, questa sì. Tieni, questa giacca a me sta stretta da anni. A te starà meglio." (poi ricevi la giacca)
- Dopo la giacca (a rotazione): "Non c'è niente di meglio di una birra fredda e un materasso." / "La strada è bella, da sdraiati." / "Stasera si sta bene. Lascia correre gli altri."
- Hai bevuto la sua birra: "Quella era la mia birra! Vattene, non ti voglio più vedere." Poi non risponde più (si gira dall'altra parte).

### 12.3 Commenti dei ggNPC
- Odore: "Che odore..." / "Ma quando ti lavi?" / "Mamma mia, che puzza."
- Paura: "Ah! Lasciami stare!" / "Non toccarmi!" / "Aiuto!"
- Pena: "Poverino..." / "Che brutta vita." / "Tieni, per un panino."
- Moneta: "Tieni. E non farti vedere." / "Ecco, prendi."
- Per tipo: 1 "Non ho tempo!"; 2 "Eh? Cosa?"; 3 "Ai miei tempi... che il cielo ti aiuti."; 4 "Ma che cosa vuoi?"; 5 "Andiamo, amore, andiamo."; 6 "Non ora!" / "Sei sempre il solito!"; 7 "Ahahah! Che schifo!"; 8 "Ehi, puzzi come un cassonetto!"; 9 "Che schifo. Agenti! Qualcuno chiami la polizia!"; 10 "Agenti! Agenti!"
- Passanti che vedono il barbone ballare: "Guarda quel barbone che balla!"

### 12.4 Sbirri
- Prima provocazione: "Signore, la prego. Faccia il bravo."
- Seconda (entrambi): "Ultimo avvertimento. Un'altra e la portiamo dentro." / "Mi sono spiegato?"
- Terza: "Ora basta. Venga con noi."
- Quando un ggNPC chiede aiuto: "Non si preoccupi, ci pensiamo noi. Può andare." / "Tranquillo, è solo un barbone. Vada pure."

### 12.5 Musicista, Bruno, ragazzi, venditori
- Musicista, se infastidito: "Ma lasciami suonare!" Dopo il calcio, pensiero del protagonista: "Ahi..."
- Bruno senza giacca, pensiero: "Sembra che stia cercando qualcosa." Con la giacca: "Scusi, non ha visto una giacca? Beige, grande, con le toppe." poi "Ma quella... è la mia giacca! Dammela!" (botta). Pensiero: "Ahi... ho perso la giacca."
- Ragazzi: "Ehi, barbone. Qui non facciamo elemosina." Risposta (scelta): "Mi basta una sigaretta." Insolente: "Una sigaretta? Baciaci le scarpe, e forse." Scelte: "Bacia le scarpe" / "No". Rifiuto: "Allora arrangiati, puzzone." Lancio: "Ecco, prendi, schifoso." Dopo: "Vattene. Abbiamo già dato."
- Venditore snob: senza giacca, pensiero "Fa finta di non vedermi." Con giacca: "Ah, adesso sì che si ragiona. Ho una bottiglia rarissima: dieci spicci. Un affare." Senza spicci: "Con queste monete? Torni quando potrà permetterselo." Dopo l'acquisto: "Un piacere. Beva con giudizio." Poi: "Abbiamo già concluso."
- Chiosco: "Che ti do?" Senza spicci: "Senza soldi non ti do niente." Dopo l'acquisto: "Ecco qui."

### 12.6 Pensieri del protagonista
- Terza birra: "Mi sento un po' ubriaco..."
- Quarta birra: "Non devo esagerare... come sempre."
- Cassonetto: "Qui dentro c'è di sicuro qualcosa." / trovato "Evvai." / niente "Niente. Che schifo."
- Già rovistato: "Qui ho già guardato."
- Fontana: "C'è qualcosa di luccicante, laggiù." / tappo "Era solo un tappo."
- Gratta e vinci (letto ad alta voce): "Quattro, sette, trentuno... niente."
- Fumare senza accendino: "Mi serve da accendere."
- Conferma bottiglia: "Sei sicuro di voler bere la bottiglia?" con "sì" / "no"

## 13. Ancora da definire (non bloccante per il prototipo)

- Revisione delle battute scritte da Claude e dei titoli dei finali 2, 3 e 4.
- Sprite e stile grafico definitivi (Daniele ci pensa prima della demo).
- Audio (esistono solo le impostazioni nel menù di pausa).
- Prezzo della bottiglia e durata di una partita dopo i test.
- Idea futura: struttura a livelli, in cui facendo cose se ne sbloccano di nuove da fare; l'ubriacatura potrebbe essere una di queste. Possibile sblocco progressivo di nuove storie.
