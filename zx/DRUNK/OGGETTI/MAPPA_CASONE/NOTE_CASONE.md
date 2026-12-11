# Mappa del casone — stato dei lavori (1 novembre 2026)

Lavoro **in pausa**: si riprende quando il casone verrà inserito nel gioco (fine capitolo 1, dopo i dialoghi in strada).

## File
- `casone_interno.html` — pagina autonoma (si apre nel browser). Generata, non modificarla a mano.
- `casone.tpl.html` — **sorgente vero**. Contiene i segnaposto `/*@@HERO@@*/` e `/*@@DANTE@@*/`.
- `build_casone.ps1` — ricostruisce `casone_interno.html` copiando gli sprite di Arold e Dante da `GAME\index.html` (righe 0-based: Arold 763..861, Dante 2524..2567; da ricalibrare se si cambia il gioco sopra quelle righe).
- Artefatto pubblicato: https://claude.ai/artifact/T1CJuVV6AQGLP4xVdNTqSh (versione 30). Pubblicare `casone_fragment.html` (output del build, senza wrapper) sullo stesso URL.

## Cosa c'è
Pixel art, tile 16 px, mappa 30x23, strato di buio, modalità luce solo `lamp2` (lampadine), `trans` (transizione) e `moon2` (luna). Rimossi: faretti, scientifica, luna vecchia, torcia come modalità, slider buio, tasto T/1-5/E.

## Lo "Script" degli eventi (da portare nel gioco)
1. **Scena iniziale**: Dante Romano accompagna Arold per il casone (arriva dopo aver parlato con tutti in strada e tornato da lui).
2. **Esplorazione libera**: scaffali cercabili (50% di trovare una moneta ciascuno); il biglietto dell'assassino è sullo scaffale in alto a destra.
3. **Consegna**: vicino a Dante appare il pulsante giallo «Consegna il biglietto» e un «!» sopra la sua testa. Dialogo di consegna: battute ancora segnaposto «...».
4. **Transizione** lampadine → luna (le candele si spengono).
5. **Dialogo dopo la luna** (bozza mia, da correggere): Dante nota che la luce lunare cade sul corpo e si chiede come l'assassino potesse prevederlo.
6. Fine, il controllo torna al giocatore.

Regole: i dialoghi avanzano **solo con il click** (mai da soli); pulsanti gialli solo col mouse, come nel gioco; la casella mostra «Dante Romano» (mai «DR»); Arold è «Arold» perché si è già presentato.

## Biglietto (testo definitivo di Daniele)
«Ti ricorda qualcosa? / Era una sera come questa. Ti ho permesso di posare di nuovo i tuoi occhi su qualcosa di meraviglioso. / L'altra sera forse non era stato chiaro e quindi ti ho lasciato questo messaggio. / Non sai da quanto aspettavo di incontrarti. / Cerca il triangolo. Se lo troverai, saprai cosa fare. / Non distogliere lo sguardo». Restano i tre puntini rossi a triangolo.

## Da fare all'inserimento nel gioco
- Scrivere i dialoghi veri (consegna e dopo-luna), ora segnaposto/bozza.
- Decidere vittima, significato del triangolo, retroscena del prologo.
- Togliere i residui di debug: tasto C (attiva/disattiva script), cartiglio dei tasti, stato iniziale.
- Riusare le caselle di dialogo del gioco (ora identiche) e i pulsanti gialli di `#choices`.
- Collegare lo script allo stato del gioco (fine dialoghi in strada → ingresso nel casone).
