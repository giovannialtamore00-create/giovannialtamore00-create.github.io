# DRUNK – Note di lavoro (stato al 12/10/2026)

## Documenti del progetto
- `PROMPT.md`, `DESIGN.md`, `SPRITES.md` in questa cartella (non modificati).

## Moodboard (approvata)
- Artefatto online (versione 10): https://claude.ai/artifact/C4JJTM3buw57bLTcgi1cs8
- Cinque tavole: Main (copertina), Personaggi, Luoghi, Mappa, Interfaccia.
- Le copie di lavoro sono in una cartella temporanea, non qui. Se servono, si ricostruiscono dall'artefatto online.

## Scelte già fatte
- La via è **a ciottoli**, come una strada pedonale del centro di un comune italiano (non asfalto).
- I **luoghi sono appena a lato della strada**, non dentro stanze.
- La **piazza con le panchine è quadrata, al centro della via** (non laterale).
- **Margaret** ha capelli neri, folti e voluminosi.
- Ambientazione serale.

## Protagonista (sprite della moodboard)
- Griglia 12×16 pixel. Berretto rosso-bruno, barba, maglia verde militare, pantaloni scuri grigio-blu.
- Versione con giacca beige con due toppe.
- Viste: fronte, schiena, lato (la destra è lo specchio della sinistra).
- Pose extra: beve, vomita, cade, si siede, dorme.

## Prossimo passo: prototipo del movimento
Ancora da avviare: serve il via libera di Daniele. Costo stimato: circa 20–30 mila token.

Cosa farà:
- Una pagina sola nel browser con la via a ciottoli e la piazza al centro.
- Il protagonista si muove con **WASD**, in 4 direzioni.
- Passo a **3 fotogrammi** e **ciondolare** fatto nel codice (non cambia con l'ubriachezza).
- La camera segue il protagonista.
- Per prova, un tasto per cambiare la giacca.
- **Niente** passanti e **niente** interazioni.

Proporzioni nuove (scala unica):
- Protagonista alto circa 1 casella.
- Luoghi larghi 3–5 caselle.
- Piazza circa 8 caselle.
- Via circa 6 caselle.

Avvertenza tecnica: il tipo di artefatto "Design" potrebbe non gestire bene i tasti da tastiera. Va verificato prima di costruire.

## In sospeso
- GitHub: parcheggiato ("lasciamo perdere github per ora"). Se si riprende, repository **privato**. Git è installato, ma nessun repository è stato creato in questa cartella.
- Domanda aperta: togliere l'auto della polizia dalla vista "Sbirri" sulla via pedonale?
