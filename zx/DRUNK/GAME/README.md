# DRUNK – Come pubblicare il gioco

Il gioco è una pagina web che gira tutta nel browser. Non ha bisogno di server, di database né di passaggi di build. Funziona su qualsiasi hosting di file statici, come GitHub Pages.

## Cosa serve a chi pubblica (Giovanni)
Questi file, da tenere con la stessa struttura:

```
index.html                  il gioco
audio/menu.mp3              musica (menu principale)
audio/citta.mp3             musica (la città, sottofondo)
audio/musicista.wav         musica (musicista di strada)
audio/indagine.wav          musica
audio/sbronza.wav           musica
audio/sfx/rutto.mp3         effetto sonoro
audio/sfx/singhiozzo.mp3    effetto sonoro
```

Il peso totale è circa 20 MB (`moscia.wav` e `musicista_allegro.wav` non sono più usati: si possono non caricare).

Nella cartella `audio/sfx` ci sono anche due file con il nome lungo (gli originali scaricati). **Non servono online**: si possono non caricare.

`README.md` (queste istruzioni) non serve online.

`index.html` e la cartella `audio` devono restare uno accanto all'altra.

## Pubblicare su GitHub Pages
1. Nel repository della pagina (`giovannialtamore00-create.github.io`) creare una cartella, per esempio `drunk`.
2. Copiare dentro quella cartella `index.html` e la cartella `audio`.
3. Fare commit e push.
4. Dopo un minuto circa il gioco è online su:
   `https://giovannialtamore00-create.github.io/drunk/`

Per metterlo come pagina principale del sito, copiare `index.html` e `audio` nella radice del repository (`index.html` sostituisce quello esistente).

## Cose da sapere
- **Musica ed effetti:** partono dopo il click su Start. È una regola dei browser: l'audio può partire solo dopo un'azione di chi gioca.
- **Font:** il gioco carica due font da Google Fonts (Press Start 2P e VT323). Se non si caricano, usa un carattere di riserva e funziona lo stesso.
- **Salvataggi:** i finali raggiunti si salvano nel browser di ciascun giocatore (localStorage). Non c'è nessun dato sul sito.
- **Compendio e traguardi:** i 9 traguardi del Compendio si sbloccano giocando e si salvano nel browser (`drunk_comp`). Restano «???» finché non sono fatti.
- **Giornale:** con il «Giornale di ieri» in mano compare il pulsante «Leggi», che apre il giornale a schermo (si chiude con click, Esc, Invio, Spazio o E). È tutto dentro `index.html`, nessun file in più.
- **Salvataggio della partita:** il gioco salva da solo nel browser (`drunk_save`); Start riprende dal risveglio sulla panchina.
- **Prova in locale:** basta aprire `index.html` con un doppio clic. Se serve un server, dalla cartella: `python -m http.server`.
- **Tasti di prova:** nel codice, in cima, il blocco `CFG` contiene `debug: false`. Con `true` si attivano J (giacca), K (+5 spicci) e L (nomi dei luoghi). Lasciarlo su `false` online.
- **Valori da tarare:** sempre nel blocco `CFG` (velocità, frequenza dei passanti, tempi dei fumetti, grandezza dei personaggi, buio della sera, volumi, frequenza del rutto).

## Audio
- **Menu:** nel menu principale (Capitoli, Compendio e Opzioni compresi).
- **Città:** in loop mentre si cammina per la città, la musica che si sente di più.
- **Indagine:** parte nell'area degli sbirri e in tutte le scene con Dante, poi lascia il posto a Città.
- **Sbronza:** parte quando si beve una birra o la bottiglia, poi torna Città.
- **Rutto:** uno ogni 30 secondi.
- **Singhiozzo:** per 15 secondi dopo ogni birra bevuta.
- **Passi, fontana e cassonetto:** sono generati dal gioco, non ci sono file.
- Nel menu di pausa il cursore "Musica" regola i brani, il cursore "Effetti" regola passi, rutto, singhiozzo e gli altri suoni.
- I tre brani in `audio/` sono versioni più leggere (mono, 22 kHz) di quelli originali, che restano nella cartella `SOUNDTRACK`.

## Comandi
- W A S D: muoversi
- Click del mouse: scegliere
- I: inventario
- Esc: pausa (o chiudere il giornale quando lo si sta leggendo)
