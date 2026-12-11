# DRUNK — Design Document (prototipo)

> Documento di riferimento per il prototipo. Dove qualcosa non è specificato, decidi tu in modo ragionevole e annotalo in `NOTE_DECISIONI.md`. **Obiettivo: un prototipo giocabile, divertente e rigiocabile, NON bilanciato.**

---

## 1. Concept

**DRUNK** è un'avventura grafica comica e notturna. Sei un clochard che si trascina su e giù per una strada di città, di sera. Non puoi fare nulla con le mani: **tutto ciò che fai, lo dici ad alta voce nel microfono**. Muovi solo le gambe (frecce). Insulti, schiamazzi, richieste, "prendi", "bevi": ogni azione è una frase pronunciata.

Una partita ("run") dura **3–5 minuti** e finisce sempre con uno dei **finali** (§7). Il divertimento sta in: cosa urli, a chi, e in quale stato di ebbrezza sei. Ogni run è una mini-storia diversa.

Tono: comico, grottesco, volgare ma **non d'odio** (vedi §12).

---

## 2. Controlli

| Input | Effetto |
|---|---|
| ↑ / ↓ | cammini lungo la strada (su/giù). Niente movimento laterale libero: il personaggio può solo spostarsi tra marciapiede sinistro, carreggiata, marciapiede destro in modo automatico/leggero (vedi §5) |
| ← / → | cambi lato della strada (marciapiede sx / centro / marciapiede dx), con transizione lenta e barcollante |
| **Voce** (microfono) | tutte le azioni, vedi §4 |
| Campo di testo di debug (tasto `T`) | scrivi il comando al posto di dirlo, per testare senza microfono e come fallback |
| `Esc` | pausa |

Il personaggio cammina **flaccido e trascinandosi**: velocità bassa, bob del corpo, scarpe che strisciano, leggero dondolio. Più è ubriaco più il dondolio e la deriva laterale aumentano.

---

## 3. Struttura di una partita

1. Home → **START** (il click serve anche a chiedere il permesso microfono).
2. Breve schermata "tutorial" di 5 secondi con esempi di cose da dire.
3. La run parte: il barbone entra nella strada **dal centro/basso**.
4. Timer interno nascosto. A **4:30** la strada si "chiude" forzando il finale "Alba / spazzini" (così nessuna run supera ~5 minuti).
5. Quando scatta un finale: schermata finale con titolo, illustrazione semplice, testo comico e statistiche (birre bevute, passanti caduti, passanti fuggiti, tempo).
6. Pulsanti **RIGIOCA** e **HOME**. Salva in `localStorage` quali finali sono sbloccati e mostra "Finali sbloccati X/12" in home.

---

## 4. Sistema vocale (cuore del gioco)

### 4.1 Input
- Usa la **Web Speech API** (`SpeechRecognition`), lingua `it-IT`, riconoscimento continuo con risultati intermedi (interim) per ridurre la latenza percepita. Riavvia automaticamente il riconoscimento quando si ferma.
- Usa **Web Audio API** (`AnalyserNode`) per misurare il **volume** del microfono in tempo reale.
- Se il browser non supporta la Web Speech API (es. Firefox) mostra un messaggio chiaro: "Usa Chrome/Edge; oppure gioca col campo di testo (T)".
- Mostra in HUD un **indicatore microfono** con livello volume e l'ultima frase riconosciuta (fumetto sopra la testa del barbone: il barbone "dice" davvero la frase).

### 4.2 Interpretazione dei comandi
Normalizza il testo (minuscolo, senza accenti/punteggiatura) e fai **matching per parole chiave e sinonimi**, tollerante agli errori di riconoscimento. Non serve un parser perfetto: serve che sembri sempre rispondere in modo sensato.

**Regola d'oro:** se il giocatore dice qualcosa che non capisci, il barbone la dice comunque (fumetto) e il mondo reagisce in modo minimo/comico (un passante vicino si gira, o niente). Mai blocchi o errori.

### 4.3 Tre categorie di input vocale

**A) Insulti** — frase che contiene una parola/espressione di una lista di insulti (italiano colorito, dizionario ampio con varianti e sinonimi; falla facilmente estendibile in un file `insulti.js`/JSON). Il bersaglio è **il passante più vicino davanti a te** (entro raggio di "voce"), oppure quello nominato con un attributo ("tu con la borsa", "coppia", "ragazzi"). Effetto: **il passante cade** (animazione: inciampa e cade a terra, si rialza imbarazzato / arrabbiato, a seconda del tipo). Più insulti consecutivi allo stesso passante → reazione crescente (§6).

**B) Schiamazzi / urla** — input **non necessariamente riconoscibile come parole**: volume alto e prolungato, oppure frasi tipo "ahhh", "uuuh", "aoooo", "evviva", "canto", "olè", "cantare". Effetto: i passanti nel raggio **scappano** (corrono via verso l'estremità della strada), i gruppi si spaventano o ridono (dipende dal tipo). Se il volume è altissimo, scappa anche chi è lontano e i lampioni "tremano".

**C) Azioni** — verbi/comandi di gioco:

| Comando (esempi di sinonimi) | Effetto |
|---|---|
| **prendi** (raccogli, afferra, fregalo, rubo) | prende l'oggetto interagibile più vicino: birra, moneta, gratta e vinci, cicca, panino, ecc. |
| **bevi** (tracanna, scolo, sbevazzo, cin cin) | beve la birra in mano → ebbrezza +1, +effetti (§5) |
| **chiedi / elemosina / "fammi una monetina" / "hai da bere?"** | chiede ai passanti vicini: può dare moneta, birra, ignorarti, insultarti, chiamare la polizia |
| **frugo / cerco nel cassonetto** (rovisto) | cerca nei cassonetti/bidoni: birre, cibo, sorprese (anche un topo) |
| **siediti / sdraiati / dormo / panchina** | si siede o si sdraia sulla panchina o a terra; recupera un po' ma avanza il tempo e attira eventi |
| **canta** (+ volume) | canti: monetine da passanti benevoli o fuga dei passanti |
| **vomito / rimetto / do di stomaco** | vomita: ebbrezza scende, chi è vicino schifato scappa; può essere un finale (§7) |
| **piscio** (pisciare, "faccio pipì") | sulla parete / su un lampione / nel tombino. Può attirare la polizia o dare un finale |
| **saluta / ciao / amico / abbraccia** | saluta o abbraccia: reazioni varie (affetto, schifo, il cane si avvicina) |
| **inseguo / correte / vieni qua** | breve scatto di corsa: più rumore, passanti scappano |
| **fermati / aspetta** | il barbone si ferma e "adocchia" l'oggetto/persona |
| **entro / apro / spingo** | interagisce con porte del bar, tombino, ecc. |
| **tombino** / **fontana** (+ "salto", "tuffo") | azione volontaria verso quei luoghi: finale |
| **polizia** / **carabinieri** / **sbirro** + insulto o urlo | se sei vicino alla pattuglia: finale arresto |

Ogni azione deve avere **almeno una animazione/reazione visibile** e un fumetto/gag di testo. Mettere almeno 2–3 varianti casuali per azione per rigiocabilità.

### 4.4 Distanza e contesto
- Le azioni verbali hanno un **raggio** (la voce arriva lontano ma l'effetto decresce).
- Il **contesto** conta: "prendi" vicino a una birra → birra; vicino a una moneta → moneta; vicino al nulla → il barbone si china e prende aria (gag).
- Mostra sopra il bersaglio un piccolo indicatore (cerchietto/freccia) quando un oggetto o passante è "agganciato" come bersaglio probabile.

---

## 5. Stato del barbone: Ebbrezza

- Barra **Ebbrezza** 0–100 (visibile in HUD, stile bottiglia che si riempie).
- Ogni birra bevuta: +12 circa. Scende lentamente col tempo e molto con "vomito".
- Effetti progressivi:
  - **0–25 sobrio-ish**: camminata lenta, controlli ok.
  - **26–50**: dondolio, lieve deriva laterale, la camera barcolla appena.
  - **51–75**: i controlli sinistra/destra a volte sbagliano direzione, i fumetti hanno parole storpiate, visione leggermente sfocata/doppia.
  - **76–99**: movimento molto instabile, frequenti inciampi, schermata che oscilla, il barbone a volte dice cose "da solo" (frasi casuali nel fumetto che possono scatenare eventi).
  - **100**: finale **Coma etilico** (§7).
- Non serve bilanciare: basta che sia riconoscibile e divertente.

Altre statistiche semplici: **monete** (conta), **birre in mano**, **Reputazione/Disturbo** (sale con ogni insulto/schiamazzo: alza la probabilità che arrivi la polizia).

---

## 6. Passanti e IA

Tutti sono **figure 2D animate** su piano verticale (billboard) che camminano lungo la strada in entrambe le direzioni, sui marciapiedi e ogni tanto attraversano.

### 6.1 Tipi

**Persone sole**
- *Impiegato con la borsa* (fretta, cade facilmente, si arrabbia poco)
- *Ragazza con le cuffie* (non ti sente se non urli, poi sobbalza)
- *Anziano col bastone* (lento, ti compatisce, dà monete se canti, cade rovinosamente — gag con "oh no")
- *Signora col cane* (il cane ti si avvicina e ti annusa/insegue)
- *Fattorino in bici* (cade con la bici se lo insulti)
- *Tizio col kebab* (può farti prendere il kebab se lo fai cadere)

**Coppie**
- *Coppia innamorata* (se la insulti: lui ti sfida, lei ride)
- *Coppia che litiga* (puoi aizzarli o calmarli, mini-storia)

**Gruppi (3–5 persone)**
- *Gruppo di amiche* (ridono, ti filmano, una ti dà una birra se canti bene)
- *Gruppo di ragazzi* (aggressivi: se li insulti troppo ti inseguono → finale "pestaggio")

**Speciali**
- *Poliziotti* (pattuglia o agente a piedi, sta a un'estremità; più alta la Reputazione, più si avvicina)
- *Altro barbone* (compagno di bevute, scambia birre; finale "fratellanza")
- *Gestore del bar* (esce se fai troppo casino davanti al locale)

### 6.2 Stati dei passanti
`cammina → nota → reagisce → (cade | scappa | si arrabbia | ride | dà qualcosa | chiama la polizia) → riprende`

Regole:
- 1° insulto → cade; 2° insulto allo stesso → si rialza e ti insulta o si ritira; 3° → reazione "forte" specifica del tipo (ti rincorre, chiama la polizia, ti tira qualcosa).
- Schiamazzo: chi è sensibile scappa, chi è in gruppo può ridere o filmare.
- I passanti si **respawnano** continuamente dagli estremi della strada, con densità che varia a ondate.

### 6.3 Mini-storie (eventi scriptati leggeri, ~6 tipi, pescati a caso in ogni run)
1. **La coppia che litiga**: lei lo molla in mezzo alla strada; tu puoi consolare (abbraccia), insultare lui o chiedere birra a lei.
2. **Il kebab caduto**: fai cadere il tizio, il kebab vola; "prendi" per mangiarlo (ebbrezza scende un po'), un cane lo vuole.
3. **Il gruppo delle amiche e la serenata**: canti, loro rilanciano; puoi ricevere un po' di monete o una birra.
4. **Il cane**: la signora col cane; se sei gentile il cane ti segue (apre il finale "Adottato").
5. **Il bidone fortunato**: nel cassonetto c'è una scatola di birre / un gratta e vinci (apre finale "Milionario").
6. **La pattuglia**: a metà run una pattuglia compare a un'estremità e comincia ad avvicinarsi.

---

## 7. Finali (12)

Ogni finale: titolo, schermata dedicata (illustrazione semplice 2D + testo comico), conferma sbloccato.

| # | Finale | Come si innesca |
|---|---|---|
| 1 | **Arrestato per oltraggio** | urli/insulti verso la polizia (o ne hai accumulati troppi); reputazione alta |
| 2 | **Il tombino** | cammini sul tombino aperto (nascosto da pozzanghera) oppure dici "mi butto nel tombino" |
| 3 | **Bagno in fontana** | raggiungi la fontana di una piazzetta e ti ci tuffi (volontario o da ubriaco) |
| 4 | **Coma etilico** | ebbrezza a 100 |
| 5 | **Pestaggio** | il gruppo di ragazzi aggressivi ti raggiunge dopo troppi insulti |
| 6 | **Alba / spazzini** | timeout 4:30: arrivano i netturbini e ti spazzano via con l'acqua |
| 7 | **Milionario** | trovi il gratta e vinci vincente (cassonetto) e lo "prendi" |
| 8 | **Adottato** | il cane ti segue e la signora ti porta a casa |
| 9 | **Fratellanza** | fai amicizia con l'altro barbone: condividete birre e dormite insieme |
| 10 | **Re della strada** | fai cadere o scappare 12+ passanti: tutti ti lasciano campo libero, ti incoroni con un cono stradale |
| 11 | **Vomito sul poliziotto** | vomiti mentre il poliziotto è vicino |
| 12 | **Artista di strada** | canti bene (alto volume prolungato) e accumuli 10+ monete: un talent scout ti nota |

Facilmente estendibili: tieni i finali come dati/oggetti separati (`endings.js`) con condizione e testo.

---

## 8. Mondo e grafica

### 8.1 Impostazione
- **Strada verticale** lunga (come uno scroll lungo di circa 6–8 schermate), vista **tutta insieme** o quasi: la camera segue il barbone sull'asse della strada.
- **Vista a ~30–35° rispetto alla strada** (non dall'alto, non frontale): usa una **camera prospettica 3D** inclinata. Il mondo (strada, marciapiedi, edifici, lampioni) è 3D semplice a facce piatte (low-poly/flat shaded o quasi cartoon); **personaggi e oggetti interagibili sono sprite/billboard 2D animati** (disegnati proceduralmente su canvas o SVG, nessuna dipendenza da asset esterni), sempre rivolti alla camera, con ombra a terra.
- Stile **disegno semplice**: contorni spessi, colori piatti, poca texture, palette notturna blu/viola scuro con luci calde arancioni/gialle dei lampioni e neon delle vetrine.

### 8.2 Elementi obbligatori
- **Lampioni** ai bordi, con cono di luce e alone; i passanti si illuminano passando.
- **Pozzanghere** a terra che **riflettono** lampioni e insegne (riflesso simulato: specchio sfocato con opacità/decal luminoso, anche finto va bene).
- **Vetrine** di negozi e bar con luci interne, insegne neon (alcune che sfarfallano), sagome dentro.
- Panchina, cassonetti, bidoni, tombino (aperto e chiuso), fontana in una piazzetta, auto parcheggiate, pattuglia in lontananza.
- Pioggerella leggera opzionale, a bassa intensità, solo se non pesa.
- Effetto "ubriaco": oscillazione camera, leggero blur/doppia immagine.

### 8.3 Animazioni minime
Camminata/trascinata del barbone, caduta dei passanti, fuga a corsa, bevuta, vomito, seduta/sdraiata, urlo (bocca aperta + onde sonore stilizzate), ridere, arrabbiarsi. Anche poche frame o animazione tramite deformazione (squash & stretch, bobbing) vanno benissimo: **priorità alla leggibilità e al comico**.

---

## 9. HUD e UI

- Barra **Ebbrezza** (bottiglia), contatore **monete**, **birre in mano**, indicatore **mic + volume**, **ultima frase** (fumetto sopra il personaggio), timer discreto (opzionale, può restare nascosto).
- **Suggerimenti contestuali** a comparsa ("prova a dire: prendi", "urla!") nei primi 40 secondi o quando il giocatore è bloccato.
- **Home page**: titolo grande **DRUNK**, sottotitolo comico, bottone **START**, avviso "Serve il microfono — usa Chrome", conteggio finali sbloccati, breve legenda dei comandi.
- **Pausa** con Esc.
- Tutti i testi in **italiano**.

---

## 10. Struttura tecnica richiesta (guida per Claude Code)

- **Sito statico, zero backend**, apribile con un semplice server locale e pubblicabile tramite **Cloudflare** (tunnel `cloudflared` oppure Cloudflare Pages). Serve HTTPS: il microfono nel browser funziona solo in contesto sicuro, quindi il link Cloudflare va benissimo.
- Nessun asset esterno scaricato a runtime se evitabile: grafica generata nel codice. Librerie via npm/bundle locale (Three.js consigliato), build semplice (es. Vite) o file statici puri: scegli la via più robusta.
- Codice organizzato in moduli: `voice` (riconoscimento + volume), `commands` (matching), `world` (strada, luci, pozzanghere), `npc` (passanti e IA), `player`, `events` (mini-storie), `endings`, `ui`.
- Dizionari di insulti, sinonimi e testi in file dati separati, facili da estendere.
- Deve girare fluido su un laptop normale: limita il numero di passanti attivi (~10–15) e di luci dinamiche.
- Fornisci `README.md` con: come avviare in locale, come esporre via Cloudflare (comando esatto), browser supportati.

---

## 11. Criteri di accettazione del prototipo

1. Dal link si apre la home con scritto **DRUNK** e un bottone **START**.
2. START chiede il microfono e avvia la partita.
3. Mi muovo su/giù con le frecce su una strada notturna vista a ~30–35°, con lampioni, pozzanghere con riflessi e vetrine.
4. Passano persone sole, coppie e gruppi, come figure 2D animate.
5. Se urlo/insulto, i passanti cadono o scappano **in modo chiaramente visibile**.
6. "Prendi" raccoglie birre; "bevi" le beve e l'ebbrezza cambia il modo in cui cammino.
7. Esistono **almeno 8 dei 12 finali** funzionanti (idealmente tutti), ognuno con schermata dedicata.
8. Una run dura 3–5 minuti al massimo.
9. Se il microfono non funziona, il campo di testo (`T`) permette comunque di giocare.
10. Nessun crash su comandi non riconosciuti.

Priorità se serve tagliare: (1) voce che funziona e reazioni visibili, (2) atmosfera notturna, (3) finali, (4) mini-storie, (5) rifiniture.

---

## 12. Limiti sui contenuti

Insulti e volgarità da "ubriaco da strada" italiano sono ok. **Niente** insulti razzisti, omofobi, sessisti o verso gruppi protetti nel dizionario, né nei testi del gioco: il comico è sull'ubriacone e sulla situazione, non sull'odio. Niente violenza esplicita o gore: le cadute e il pestaggio sono slapstick, con stelline e fumetti.
