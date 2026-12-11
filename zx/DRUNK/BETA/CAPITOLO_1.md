# DRUNK — Capitolo 1 (progettazione)

Di Daniele Rozza. Stato al 13 ottobre 2026. **Inserito nel gioco** (`GAME\index.html`, dettagli in `GAME\NOTE_SVILUPPO.md`): la macchina della polizia, la scena d'ingresso di Dante con il dialogo, il giornale nei cestini, la consegna con ricompensa (5 spicci o accendino), il nome Arold e la seconda consegna. **Non ancora fatto:** compenso della seconda consegna, nuovi personaggi e dialoghi della strada, ruolo degli sbirri in capitolo 1. Il tutorial è descritto in `DESIGN.md`; qui c'è solo ciò che cambia o si aggiunge con il capitolo 1.

## 1. La svolta
- Il tutorial di DRUNK è solo l'inizio. Il gioco diventa una **storia investigativa a capitoli**: il protagonista, un barbone, viene coinvolto in un caso di omicidio.
- La storia non si riavvia più ai finali. Il tutorial resta com'era (backup in `DRUNK\OLD_VERSION\index_tutorial.html`) ma verrà ritoccato dove serve a renderlo coerente con i capitoli successivi.
- **Già fatto** nel gioco (vedi `GAME\NOTE_SVILUPPO.md`): i finali fanno solo risvegliare il protagonista (panchina o fontana) tenendo spicci e oggetti; solo «Dormi» sulla panchina e Start ripartono da zero; nuovo menu (Start, Compendio vuoto, Opzioni); il finale di Margaret chiude il tutorial con tonfo, sirene e scritta «Capitolo 1».
- Il Compendio dei finali sarà sostituito da un **compendio globale** con oggetti e achievement (da progettare).

## 2. Inizio del capitolo
Il capitolo comincia al risveglio sulla panchina, dopo la scritta «Capitolo 1» (già fatto). Le sirene sentite nel nero alla fine del tutorial hanno una conseguenza visibile sulla mappa, vedi 4.

## 3. La scena d'ingresso di Dante Romano
**Trigger.** Quando, all'inizio del capitolo 1, il protagonista si avvicina all'area degli sbirri (in alto a destra, davanti all'edificio con la porta blu) e arriva a circa 125 px dalla porta (distanza decisa), **il movimento si blocca** e parte la scenetta. Succede una sola volta.

**Scenetta** (il protagonista resta fermo, come in un dialogo con i personaggi con nome):
1. La porta blu dell'edificio si apre, con luce gialla sulla soglia.
2. Il vicequestore **Dante Romano** esce con passo calmo.
3. Si ferma davanti ai due agenti e guarda la strada.
4. Comunica qualcosa agli agenti, a bassa voce. **Il contenuto del dialogo è da scrivere.**
5. Finita la scena, il controllo torna al giocatore.

**Gli sbirri diventano personaggi veri e propri.** Nel tutorial erano un'unità che si provoca per farsi arrestare; nel capitolo 1 hanno nomi, battute e funzione nella storia (nomi da decidere).

### 3.1 Tono e caso (deciso 13 ottobre 2026)
- **Tono:** misto tra serio e ironico.
- **Caso (provvisorio):** la vittima è una ragazza di 30 anni, prostituta, uccisa a coltellate. Sono informazioni **riservate**: Dante non le dice né agli agenti né a noi.

### 3.2 Dialogo di Dante e degli agenti (prototipo)
Nomi degli agenti provvisori: **Pivetta** (zelante) e **Marfelli** (svogliato). Dante parla piano e non dà informazioni.

*(La porta blu si apre. Dante esce, si ferma, guarda la strada.)*

- **Dante:** Là dentro c'è stato il diavolo.
- **Pivetta:** Vicequestore… è grave?
- **Dante:** Abbastanza da farmi lasciare il caffè a metà, agente Pivetta.
- **Marfelli:** Quindi è un omicidio.
- **Dante:** Non ho detto questo.
- **Marfelli:** Ha detto «il diavolo».
- **Dante:** Il diavolo non ha né nome né età, agente Marfelli. Niente che io possa dirvi. Per ora.
- **Pivetta:** Possiamo almeno dare un'occhiata, signore?
- **Dante:** No. Nessuno entra, nessuno parla. Né con i vicini, né con i giornalisti.
- **Pivetta:** Soprattutto con i giornalisti!
- **Dante:** Soprattutto con i giornalisti.
- **Marfelli:** E per quanto restiamo qui fuori? Ci sarebbero i turni…
- **Dante:** Il diavolo non timbra il cartellino, Marfelli. Restate finché non vi dico io.

*(Dante si volta per rientrare, si ferma: ha visto il protagonista. Compare il «!» sopra la sua testa.)*

- **Dante:** …E quello chi è?
- **Pivetta:** Un barbone, signore. Qui ce ne sono sempre.
- **Dante:** Appunto.

*(Dante viene verso il protagonista: parte la conversazione in cui ci chiede un favore, da scrivere.)*

Il protagonista resta fermo ad ascoltare per tutta la prima parte.

### 3.3 Il favore: il giornale del giorno prima (deciso 13 ottobre 2026)
- Dante chiede al protagonista **una copia del giornale del giorno prima**, senza dire perché (il giocatore capirà poi: stesso killer, vittima simile e stesso modus operandi di qualche sera prima). In cambio promette **un favore**.
- Il giornale sta in **uno solo dei tre cestini**, scelto a caso, e si trova solo **dopo** aver parlato con Dante. Chi ha già rovistato un cestino prima della scena può rifarlo una volta. I cestini sbagliati danno una battuta ironica («Solo cartacce di ieri… ma non quelle giuste»), per non frustrare.
- Dante **non dice mai «cestino»**: lo fa intuire.
- Il tappo nella fontana resta com'è.
- Da scrivere: il dialogo di consegna del giornale.

**Dialogo del favore (prototipo)** — Dante viene verso di noi; il protagonista resta fermo. Le battute del protagonista sono pensieri/risposte brevi.

Il protagonista a volte **risponde a voce** (V), a volte **pensa** (P).

- **Dante:** Ehi, tu. Vieni qui.
- **Protagonista (V):** Io? Non ho fatto niente.
- **Dante:** Non ho detto che hai fatto qualcosa. Stai sempre da queste parti, no?
- **Protagonista (V):** È casa mia, più o meno.
- **Dante:** Bene. Mi serve il giornale di ieri.
- **Protagonista (V):** Ce l'avrete pure voi, un giornale.
- **Dante:** Quello di stamattina sì. Quello di ieri non lo vuole più nessuno: lo hanno comprato, letto e buttato. Uno come te sa dove cercare.
- **Protagonista (P):** Uno come me. Grazie, eh.
- **Dante:** Portamene una copia e ti devo un favore. Non lo dico spesso.
- **Protagonista (V):** Un favore da uno sbirro. È il mio giorno fortunato.
- **Dante:** E con loro non una parola. *(accenna agli agenti)* Specialmente con Marfelli.
- **Scelta del giocatore** (non automatica):
  - «Cos'è successo lì dentro?» → **Protagonista (V):** Cos'è successo lì dentro? / **Dante:** Non ti deve interessare.
  - «Saluta» → **Protagonista (V):** Allora a presto, vicequestore. / **Dante:** *(un cenno del capo)*
- *(In entrambi i casi Dante rientra nell'edificio. Il controllo torna al giocatore.)*

### 3.4 Consegna del giornale (deciso 13 ottobre 2026)
**Struttura.** Il protagonista, col giornale, torna dagli sbirri e il movimento si blocca di nuovo. Dante esce, si guarda intorno, compare il «!» e ci viene incontro. Opzioni: «Consegna il giornale» oppure «Chiedi cosa sta succedendo».
1. **«Chiedi cosa sta succedendo»:** *Protagonista (V):* «Prima del giornale voglio sapere che succede lì dentro.» / *Dante:* «Sì, dai. Passami quel giornale.» Dopo questo resta solo l'opzione «Consegna il giornale».
2. **«Consegna il giornale»:** piccola animazione di consegna; Dante lo sfoglia (piccola animazione) e trova ciò che cercava. Poi ringrazia senza esporsi e offre la ricompensa a scelta: **5 spicci** oppure **un accendino**. L'accendino va nell'inventario e si usa automaticamente quando si preme «fuma» su una sigaretta.

**Dialogo (prototipo)**

*(Il protagonista porge il giornale. Dante lo prende e lo sfoglia per circa due secondi. Poi ha un sussulto di gioia: euforia pazza, lo sprite sobbalza con gli **occhi fuori dalle orbite**. Durante l'animazione dice:)*

- **Dante:** ECCOLA!!!
- **Dante:** Proprio quello che cercavo!
- *(Dante si ricompone, schiarisce la voce.)*
- **Dante:** Hai fatto un buon lavoro.
- **Dante:** Ti avevo promesso un favore. Posso darti cinque spicci, oppure questo. *(mostra un accendino)*
- **Scelta del giocatore:**
  - **«5 spicci»** → **Dante:** Non spenderli tutti nello stesso posto. / **Protagonista (V):** Non prometto niente.
  - **«L'accendino»** → **Dante:** Sapevo che ti sarebbe servito. / **Protagonista (V):** Grazie.
- **Dante:** Come ti chiami?
- **Protagonista (V):** Arold. *(prima volta che il protagonista dice il suo nome a qualcuno)*
- **Dante:** Arold, io sono Dante Romano, vicequestore.
- **Dante:** Avrei un nuovo favore da chiederti, se te la senti.
- **Dante:** Tra poco qua sarà pieno di giornalisti impazziti.
- **Dante:** Noi però abbiamo bisogno di tempo ancora per esaminare alcune prove.
- **Dante:** Prova a fare un giro qua intorno. Parla con le persone e chiedi se hanno visto qualche movimento strano.
- **Dante:** Si fideranno di te. Sono sicuro che tornerai con qualcosa.
- **Arold (V):** Hey, ma io non faccio lo sbirro.
- **Dante:** Ti darò qualcosa in cambio. Ma questa volta sarò anche più generoso, visto il favore.
- *(Dante rientra nell'edificio. Il controllo torna al giocatore.)*

**Nuova consegna:** fare un giro per la strada, parlare con le persone e chiedere se hanno visto movimenti strani. Compenso più generoso, da decidere.

**Dopo la scena:** la strada è cambiata. Ci sono nuovi personaggi e nuovi dialoghi (da progettare più avanti).

**Nota:** in «Chiedi cosa sta succedendo» Dante risponde solo «Sì, dai. Passami quel giornale», senza aggiungere altro.

## 4. La macchina della polizia
Spiegazione: la sirena che si sente nel nero alla fine del tutorial.
- **Cosa:** una macchina della polizia, **parcheggiata in verticale** (il lato lungo lungo la strada, cioè in direzione nord-sud), **sulla strada, a sinistra dell'edificio**, dietro agli agenti.
- **Quando:** compare dal capitolo 1 (`G.chapter>=1`); nel tutorial non c'è.
- Idea da valutare: luci lampeggianti blu e rosse, che si aggiungono alla luce blu delle lanterne dell'edificio. Ci sarebbe già la musica «Indagine» nella zona.
- **Aggiornato (13 ottobre, nel gioco):** la macchina è stata spostata più in alto, **accostata al muro destro della via**, sopra l'edificio (x 264–288, y 22–74), così non blocca il passaggio verso destra. Resta solida e i passanti che le passano accanto la aggirano.
- **Deciso (prima versione):** la macchina ostruisce la corsia dei passanti, che dovranno evitarla camminando (oggi camminano solo in verticale: servirà farli spostare di lato attorno alla macchina). È un oggetto solido anche per il protagonista, come la macchina rossa a sud. Posizione esatta da fissare nel codice, sul lato sinistro dell'edificio.
- Già presente nel gioco: una macchina rossa parcheggiata a sud, nella sporgenza vicino ai ragazzi. La nuova macchina può riusare lo stesso modo di disegno, in versione verticale e con i colori della polizia.

## 5. Dante Romano (personaggio)
Vicequestore. Personaggio importante della storia. Moodboard: https://claude.ai/artifact/9T9fqNrhoot5rjmPBeJKob (approvata da Daniele: «molto bella la sprite»).

- **Sagoma:** impermeabile lungo e chiaro, capelli scuri e corti. È l'unico chiaro e in ordine in una via viola e buia: si riconosce subito, anche piccolo. Contrasta con il protagonista sporco e con gli sbirri blu.
- **Sprite 12×16** (come gli altri pg, `drawPerson`), da fronte, schiena e profilo sinistro.
- **Palette:** impermeabile crema `#D8C9A8`, ombra del tessuto `#B8A784`, colletto `#E6D9B8`, capelli `#1C1620`, pelle `#E0AE88`, barba corta `#A8785A`, cravatta bordeaux `#7A2430`, cintura di cuoio `#8A6B47`, camicia `#EFE9FF`, pantaloni `#2A2A38`, scarpe `#2A1D18`, distintivo `#FFD98A`, luce blu degli sbirri `#5FB0E8`.
- **Come è fatta la sprite (rettangoli x, y, larghezza, altezza su griglia 12×16), fronte:**
  - scarpe (3,15,2,1) e (7,15,2,1); impermeabile (2,7,8,8) con orlo (2,14,8,1) più scuro; pantaloni visibili nell'apertura (5,12,2,3)
  - camicia (5,7,2,5) con cravatta (6,8,1,4); cintura (2,10,3,1) e (7,10,3,1); maniche (1,7,1,5) e (10,7,1,5) in ombra; mani (1,12,1,1) e (10,12,1,1)
  - colletto alzato (2,6,2,2) e (8,6,2,2); testa (3,3,6,4); barba (4,6,4,1); capelli (3,1,6,2), ciuffo (4,0,4,1), basette (3,3,1,1) e (8,3,1,1); occhi (4,4,1,1) e (7,4,1,1); distintivo (8,9,1,1)
  - schiena: capelli (3,0,6,6), colletto (2,6,8,2), spacco dietro (6,11,1,4), cintura piena (2,10,8,1)
  - profilo: busto (3,7,6,8), braccio (5,8,2,4), colletto (6,6,3,2), testa (3,3,5,4), capelli (3,1,6,2) e (7,3,2,3)
- Il nome del protagonista è **Arold** (deciso 13 ottobre 2026; Dante lo scopre nella scena della consegna del giornale).
- Da definire: età apparente, carattere, voce, rapporto con il protagonista e con gli agenti, ruolo nel caso.

## 6. Cose da correggere nel tutorial (propedeutiche al capitolo 1)
Da valutare e decidere, niente è ancora stato toccato:
- **Sbirri:** oggi si possono provocare per farsi arrestare (finale 1). Come cambia nel capitolo 1, quando diventano personaggi veri? Dove ci si risveglia dopo l'arresto (adesso la panchina; potrebbe essere vicino alla stazione di polizia)?
- **Margaret:** dopo il finale non riappare più (già fatto). Torna più avanti nella storia?
- **Compendio:** come si sblocca la storia in alto («la storia degli sbirri e dell'edificio»): l'idea di Daniele è che dopo un certo evento del tutorial si sblocchi l'area a nord. Ora lo sblocco è il finale di Margaret.
- **Salvataggio** della partita tra una sessione e l'altra (ora Start riparte sempre da zero).
- I passanti (ggNPC) e i comportamenti nel capitolo 1: restano uguali?

## 7. Cose da decidere con Daniele
1. Cosa dice Dante Romano agli sbirri (dialogo).
2. Nomi e carattere dei due agenti.
3. ~~Distanza d'innesco~~ **Deciso:** circa 125 px dalla porta, come per la musica «Indagine». **Aggiornato (13 ottobre, nel gioco): 105 px**, così Arold è un po' più vicino agli agenti quando parte la scena.
4. Aspetto esatto della macchina della polizia (vedi 4). **Deciso:** la macchina **ostruisce la corsia dei passanti**, che devono evitarla camminando (i passanti aggirano l'ostacolo, quindi serve una piccola modifica al loro movimento in quel tratto).
5. Il caso: chi è la vittima, dove, cosa sa o vede il protagonista.
6. Tono della storia (serio, comico o misto).

## 8. Dopo la seconda consegna: la strada cambia (in sviluppo, 17 ottobre 2026)
**Solo idee, niente è ancora nel gioco.** Dopo il secondo dialogo con Dante (3.4) Arold ha l'incarico di fare un giro, parlare con le persone e capire se hanno visto qualcosa di strano. Dante resta dentro l'edificio a investigare. I ggNPC non cambiano. Si ragiona sui personaggi già presenti (posizione e dialoghi), poi si creano i nuovi.

Lista dei personaggi su cui lavorare (esclusi Dante, Margaret e i ggNPC): Pivetta, Marfelli, venditore snob, Fausto, venditore del chiosco, musicista di strada, Bruno, ragazzi.

**Regola per l'inserimento nel gioco:** durante i dialoghi i poliziotti si girano verso la persona a cui parlano (Arold o l'altro agente) e anche Arold si gira verso chi parla.

### 8.1 Pivetta e Marfelli: nuova interazione «Che cosa è successo?»
Si sblocca dopo il secondo dialogo con Dante.

- **Arold (V):** Che cosa è successo?
- **Marfelli:** Non possiamo dire niente.
- **Pivetta:** Tu piuttosto, che t'ha detto il vicequestore?

*(Scelta del giocatore)*

**A. «Niente di che.»**
- **Arold (V):** Niente di che. Mi ha chiesto di fare un giro.
- **Marfelli:** Un giro. Lui. A te.
- **Arold (V):** Ho chiesto, non mi ha risposto.
- **Marfelli:** Non capisco perché non l'abbia chiesto a noi.

**B. «Mi ha detto di non parlare con voi.»**
- **Arold (V):** Mi ha detto di non parlare con voi.
- **Marfelli:** Con noi? Mi offende...
- **Pivetta:** Forse perché tu sei una zia pettegola...
- **Marfelli:** Ma che dici? Non parlo mai con nessuno.
- **Pivetta:** Sì, dai.
- **Arold (V):** Sentite, io non cerco grane.

**C. «Il diavolo.»**
- **Arold (V):** Che là dentro c'è stato il diavolo.
- **Marfelli:** *(si guarda intorno)* L'ha detto anche a te?
- **Pivetta:** Zitto, Marfelli!
- **Marfelli:** Che cosa ho detto?
- **Pivetta:** Hai detto che sei n'cojone.
- **Pivetta:** ...
- **Pivetta:** *(a noi)* Te non impicciarti in cose che non ti riguardano.

**Finale (uguale nelle tre scelte)**
- **Pivetta:** Se ti dice altro, lo vieni a dire a noi.
- **Marfelli:** Esatto, non ti deve interessare. Torna alle tue panchine.
- **Pivetta:** Ci siamo capiti?
- **Arold (V):** Sì, dai.

Da decidere: battuta secca per le volte successive; se gli agenti danno mai un indizio.

### 8.2 Venditore snob: nuova interazione «Hai visto che bordello?»
Non serve più la giacca per parlargli. Avvicinandosi si sblocca la nuova interazione (V = venditore snob, A = Arold).

- **A:** Hai visto che bordello?
- **V:** No, cos'è successo?
- **A:** Dev'essere qualcosa di grosso. C'è la polizia che sta chiudendo l'area.
- **V:** Ah sì? Beh, in effetti potrei aver visto qualcosa di interessante.
- **V:** Ma se dici che è qualcosa di grosso, vuol dire che la polizia potrebbe anche pagare per questa informazione.

*(Scelta del giocatore)*

**A) «Dimmelo!»**
- **A:** Dimmelo!
- **V:** Sì, dai.
- **A:** DIMMELO!!!
- **V:** Non ci penso nemmeno.
- **A:** DIMMELOOOOOOO!!!!! *(animazione di esplosione di determinazione, come quella di Dante nella consegna del giornale)*
- **V:** E va bene, calmati e soprattutto stammi lontano che puzzi.

**B) «Posso pagarti io»**
- **A:** Posso pagarti io per questa informazione.
- **V:** Tu? Sì, dai.
- **A:** Vanno bene sempre 10 spicci?
- **V:** Dici davvero?
- **V:** Va bene, poi tanto agli sbirri ne chiedo 100.
- *(Scelte: **«Paga»** se si hanno le monetine, **«Torno subito»** se non le si hanno.)*
- Tornando dopo «Torno subito», il venditore dice: «Sei tornato. Di nuovo...»

**Dopo ogni scelta (informazione)**
- **V:** Ho notato degli strani movimenti oggi pomeriggio fuori da quel baraccone.
- **V:** Non avevo mai visto nessuno entrarci. Pensavo fosse abbandonato.
- **A:** E chi hai visto entrare lì dentro?
- *(Se si è pagato)* **V:** Basta, non posso dirti più nulla per le monetine che mi hai rifilato.
- *(Se NON si è pagato)* **V:** Basta, non ti dirò più nulla. Levati.

Da decidere: cosa dice nelle volte successive; se il «baraccone» è l'edificio con la porta blu; chi è la persona vista entrare (indizio per altri personaggi).

**Decisioni sul venditore snob (17 ottobre 2026)**
- Il «baraccone» **non** è l'edificio di Dante: è il luogo dove è stato commesso l'omicidio.
- La persona vista entrare resta sconosciuta: è solo un primo indizio, molto velato.
- **Dopo l'informazione:** il venditore torna alla vendita della bottiglia solo se non è già stata comprata **e** se si indossa la giacca. Senza giacca è freddo quando ci si avvicina e non si può interagire.
- La bottiglia e l'informazione sono due acquisti indipendenti (10 spicci ciascuno): comprare l'una non include né esclude l'altra.

**Prossimo passo:** ripartire dal personaggio successivo nella lista, **Fausto**.

### 8.0 Modifiche del 1 novembre 2026 (Daniele)
- **Ragazzi spocchiosi:** tolti dal capitolo 1 (spariscono appena comincia; nel tutorial restano). Al loro posto arriverà qualcos'altro, da decidere.
- **Bruno:** si sposta **vicino al chiosco** (non più accanto al musicista) e c'è **fin dall'inizio del gioco**. Senza giacca, parlandogli, chiede se abbiamo visto una giacca blu scuro con toppa marrone e buco blu; Arold risponde di no. Con la giacca addosso resta la scenetta già presente (la riconosce, la rivuole, dà la botta).

### 8.5 Musicista di strada: «Posso chiederti una cosa?» (1 novembre 2026)
Compare **insieme a Balla / Infastidisci**, solo dopo l'incarico di Dante. Si può rifare dall'inizio ogni volta, sempre uguale (deciso). M = musicista, A = Arold.
- **A:** Scusa, posso chiederti una cosa?
- **M:** Se è breve. Il pezzo non si suona da solo.
- **A:** Hai visto qualcosa di strano, oggi?
- **M:** Strano tipo una banconota nel cappello?
- **A:** No, strano tipo qualcuno di strano.
- **M:** Ma strano come?
- *(Scelta: «Con gli occhi da sanguinario» / «Come un mostro, magari con due teste»)*

**«Con gli occhi da sanguinario»** (ramo serio: nessun indizio)
- **A:** Con gli occhi da sanguinario.
- **M:** Non scherzo, ti rispondo sul serio: no.
- **M:** Qui passa un sacco di gente, ma sempre la stessa. Ubriachi, coppiette, qualche sbirro. Quei cani.
- **M:** Nessuno che mi abbia fatto venire i brividi. Se l'avessi visto, me lo ricorderei.
- **A:** Sei sicuro? Anche un dettaglio piccolo.
- **M:** Sono sicuro. Ti direi anche se ne fossi meno sicuro, ma non è il caso.
- **A:** Va bene. Se ti viene in mente qualcosa...
- **M:** Sai dove trovarmi.

**«Come un mostro, magari con due teste»** (ramo ironico: il musicista sta al gioco)
- **A:** Come un mostro, magari con due teste.
- **M:** Ah, certo. Ora ho capito.
- **M:** Ne ho visto uno proprio poco fa. Due teste, sei occhi. Tre per testa.
- **A:** Tre per testa?
- **M:** Tre per testa. Uno in mezzo alla fronte, per vedere meglio chi non paga.
- **A:** E dov'è andato?
- **M:** Verso il chiosco. Aveva sete.
- **A:** Sei serio?
- **M:** Serissimo.
- **M:** Dai ora lasciami suonare.

Da decidere: se in futuro il ramo serio deve dare un indizio vero.

### 8.6 Bruno: «Posso chiederti una cosa?» (1 novembre 2026)
Compare solo dopo l'incarico di Dante. Si danno del **tu**. Si può rifare ogni volta, sempre uguale. B = Bruno, A = Arold. Dopo la giacca resta parlabile, quando è arrivato al chiosco.

**Versione 1: giacca ancora da recuperare**
- **A:** Scusa, posso chiederti una cosa? / **B:** Hai visto la giacca?
- **A:** No, niente giacca. Volevo sapere se hai visto qualcosa di strano, oggi.
- **B:** Strano. Una giacca blu scuro che sparisce da una panchina è strano abbastanza?
- **A:** Intendevo altro. Gente che correva, rumori, cose così.
- **B:** Io guardo le spalle della gente. Cerco una toppa marrone. Il resto non lo vedo.
- *Scelta «Dove l'hai persa?»:* **B:** Su una panchina, qui vicino. Mi sono appisolato un attimo, e quando ho riaperto gli occhi non c'era più. **A:** Se la trovo, ti avviso. **B:** Lo faresti davvero? Grazie. Ci tengo molto.
- *Scelta «Allora ti lascio cercare.»:* **B:** Fai pure. Se la vedi, io sono qui.

**Versione 2: giacca recuperata**
- **A:** Scusa, posso chiederti una cosa?
- **B:** Certo, certo. Senti, prima... mi dispiace per la botta. Non succede mai.
- **A:** Passato. Sei contento?
- **B:** Con questa addosso sono un altro uomo. Ma non ti ho detto grazie, vero? Grazie.
- **A:** Non c'è bisogno. *(Bruno si lancia su Arold e lo abbraccia, poi torna al suo posto)*
- **B:** Grazie, davvero! / **A:** Eddaiiii!!! Ho detto che non c'è bisogno. Eh!
- **B:** Scusa, ma davvero ci tengo molto: è un regalo di mia cugina. Sai, io e la mia cuginetta siamo...
- **A:** Sì, dai. Per caso, mentre cercavi la giacca, hai visto qualcosa di strano?
- **B:** Sì, beh. In effetti ho visto un tizio strano che armeggiava con degli attrezzi sulla fontana. Sembrava un tecnico, ma non c'era nessun furgone.
- **A:** Che furgone? / **B:** Il furgone della ditta. C'è sempre un furgone della ditta. Mica escono gratis a riparare la fontana dove ti lavi tu.
- **A:** Ho capito. / **B:** Perché ti interessa?
- *Scelta «Hanno rubato la giacca anche a me»:* **B:** Ma è terribile. Ora però mi sto bevendo una birra, non posso aiutarti.
- *Scelta «Quel tipo voleva rubarmi la vasca»:* **B:** Cioè? **A:** Hai capito benissimo. Se lo rivedo gliene dico quattro.

Da decidere: se il tizio sulla fontana deve diventare un indizio vero.

### 8.3 Fausto: due dialoghi paralleli e incrociabili (18 ottobre 2026)
Fausto **resta sul materasso**. Vuole diventare un personaggio più centrale nella storia. Avvicinandosi ci sono due linee di dialogo: la prima di contesto (per conoscerlo meglio), la seconda per le indagini. A (Arold), F (Fausto).

**Regola delle scelte.** Quando un dialogo arriva a una «scelta se continuare», quella scelta compare **insieme all'opzione di inizio dell'altro dialogo**: le due linee sono incrociabili ma parallele. Finito di parlare, tornando da lui si possono ripetere gli stessi dialoghi.

**Dialogo 1 — «Ti chiami davvero Fausto?»**
- **A:** Ti chiami davvero Fausto?
- **F:** Che domanda è? Come dovrei chiamarmi?
- **A:** Non saprei, magari...
- **F:** ...
- *(Scelta se proseguire: «Oggi ho...»)*
- **A:** Oggi ho pisciato su una vecchia.
- **F:** Com'è stato?
- **A:** Non male. Non se n'è nemmeno accorta.
- **F:** Mai fatta la pipì su una vecchia.
- **A:** Dovresti provare.
- *(I due annuiscono insieme.)*

**Dialogo 2 — «Hai visto niente di strano?»**
- **A:** Hai visto niente di strano in giro?
- **F:** Tipo?
- **A:** È successo un casino al casone abbandonato.
- **F:** In effetti ho sentito la polizia arrivare.
- **F:** Fratello, non mi ricordo un granché: mi sono scolato quella birra e sono collassato qua.
- **A:** Immaginavo.
- *(Scelta se continuare: «Proprio niente niente?»)*
- **A:** Non hai visto proprio niente niente di strano in giro?
- **F:** Qua passano sempre le stesse persone, non ci hai fatto caso?
- **A:** ...
- **F:** Sei proprio un tossico...
- **A:** Vabbè, se dovessi notare qualcosa di strano fammelo sapere.
- **F:** Va bene...

**Decisioni (18 ottobre 2026)**
- I due dialoghi compaiono **solo dopo il secondo dialogo con Dante** (consegna del giornale), quando Arold riceve l'incarico del giro. Prima restano le interazioni del tutorial (birra, giacca, bottiglia).
- Se Arold ha **bevuto la birra di Fausto** (tradimento), Fausto riprende a parlargli **solo da questo momento**: il «non ti voglio più vedere» del tutorial vale fino all'incarico di Dante.

Da decidere: nel dialogo 2 Fausto dice «mi sono scolato quella birra»; se invece Arold gli ha bevuto la birra la battuta va adattata.

### 8.4 Venditore del chiosco: «Passano in tanti?» (20 ottobre 2026)
Il venditore **resta nel chiosco**. Nuova interazione: **«Passano in tanti?»** (V = venditore, A = Arold). Dialogo riapribile dall'inizio, come quello di Fausto.

**Note di realizzazione**
- Si svolge tutto **al bancone**. Scegliendo di ordinare, Arold si avvicina al bancone e il barista lo serve. Tutto animato, anche durante il dialogo.
- Compra-birra e compra-sigarette: da decidere se restano invariati.

**Dialogo**
- **A:** Passano in tanti a bere birra qui?
- **V:** Sì, sempre gli stessi.
- **A:** Non passa mai nessuno di nuovo?
- **V:** Vuoi da bere o cosa?
- **A:** ...
- *(Scelta)*

**Scelta 1 — «No, grazie»**
- **A:** No, grazie.
- **V:** Allora vattene che mi spaventi i clienti.
- *(Il dialogo si chiude e si può riaprire dall'inizio.)*

**Scelta 2 — «Ordina da bere (5 spicci)»**
- **A:** E va bene, se proprio insisti...
- **V:** Vieni...
- *[Animazione: il venditore porge una birra ad Arold.]*
- *[Arold beve. Non parte la musica della birra.]*
- **A:** Quindi? Hai visto qualche faccia nuova?
- **V:** ...
- **V:** Vieni qua almeno 3 volte al giorno a sbronzarti e non so nemmeno come ti chiami.
- *(Nuova scelta)*

**2.1 — «Arold»**
- **A:** Arold. Mi chiamo così, che differenza fa?
- **V:** Nessuna, era solo una curiosità.
- **A:** Non hai risposto alla mia domanda...

**2.2 — «Ho pensato che...»** (sproloquio: Arold non risponde alla domanda, straparla; il venditore **non lo interrompe** fino alla fine)
- **A:** Ho pensato che... se la birra è fatta di luppolo, e il luppolo è fatto di terra, e la terra è rotonda... allora anch'io sono un po' rotondo, no? Dentro, dico.
- **A:** Mia nonna aveva un gatto che si chiamava Giovedì. Giovedì è un giorno strano, nessuno dice mai «buon giovedì». Secondo me è per via dei gatti. *hic*
- **A:** Comunque i chioschi sono un'ottima idea. Chi li ha inventati? Un genio. O uno molto stanco. O una tazza. Una tazza grande.
- **V:** Sì, dai. Era meglio se non ti chiedevo niente...
- **A:** Non hai risposto alla mia domanda...

**Dopo 2.1 e 2.2 (dialogo comune)**
- **V:** In effetti ieri è passato un tipo che non avevo mai visto.
- **V:** Ha comprato le sigarette, una birra...
- **V:** ... e poi se n'è andato.
- **V:** E oggi la stessa cosa.
- **A:** Ti sembrava strano?
- **V:** Per carità, non era fastidioso...
- **V:** Solo che non l'avevo mai visto.
- **A:** Che aspetto aveva?
- *[Al venditore si forma un punto di domanda sulla testa, come il punto esclamativo sulla testa di Dante Romano.]*
- **V:** Cosa significano tutte queste domande?
- **V:** Senti, ora è meglio che te ne vai.
- **V:** Tieni, dalla al tuo amico, basta che te ne vai.
- *(Fine del dialogo.)*

Da decidere: cosa viene consegnato con «Tieni, dalla al tuo amico» (e a quale amico, presumibilmente Fausto); cosa dice il venditore nelle volte successive; se la birra comprata qui conta come quella del tutorial.

**Decisioni (20 ottobre 2026)**
- Testo definitivo dello sproloquio 2.2: «Ho pensato che... se la birra è fatta di luppolo, e il luppolo è fatto di terra, e la terra è rotonda...» / «allora anch'io sono un po' rotondo, no? Dentro, dico.» / «Comunque i chioschi sono un'ottima idea. Chi li ha inventati? Un genio.» / «O uno molto stanco. O una tazza. Una tazza grande.» (il gatto Giovedì è stato tolto).
- «Passano in tanti?» compare **insieme** a Compra birra / Compra sigarette, solo dopo l'incarico di Dante.
- Finito il dialogo si può rifare da capo; la birra al bancone va ripagata (5 spicci).
- Con «Tieni, dalla al tuo amico» si riceve **un'altra birra per Fausto**.
- La birra bevuta al bancone **non conta** tra le 5 per ubriacarsi, non fa partire la musica della bevuta e non fa vomitare alla terza/quarta.

**Il venditore del chiosco si chiama Roby (Roberto)** (20 ottobre 2026). Nuovo aspetto: coppola verde oliva, basette grigie, naso grosso, baffoni e occhiaie con stuzzicadenti, camicia crema con maniche rimboccate, grembiule bordeaux con tasca e macchia di birra. Si vede solo dalla vita in su (dietro al bancone). Da decidere: se il nome compare nei dialoghi o nel Compendio.
