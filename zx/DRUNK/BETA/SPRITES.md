# DRUNK — Elenco sprite

Stile: pixel-art stile Pokémon, visuale dall'alto leggermente inclinata. Sprite dei personaggi 32×32 pixel, 4 direzioni (su, giù, sinistra, destra), camminata a 3 frame per direzione (fermo, passo sinistro, passo destro). Per il prototipo le sprite si generano dal codice come segnaposto (forme colorate semplici in pixel-art); devono poter essere sostituite da file PNG senza toccare la logica del gioco. Molte sprite sono ricolorazioni.

## Protagonista (due versioni: senza giacca e con la giacca di Fausto)
- Camminata nelle 4 direzioni, 3 frame ciascuna (il ciondolare è gestito dal codice).
- Fermo mentre parla, 1 frame per direzione.
- Beve (2 frame), vomita (2), cade a terra (1), si rialza (1).
- Si siede (1), si sdraia e dorme (1).
- Si sciacqua alla fontana (2), si sporge e cade nella fontana (2), esce dalla fontana (1).
- Salta nel cassonetto (2 frame, poi scompare).
- Si china a baciare le scarpe (1), balla (3), fuma (2), prende un oggetto da terra (1).
- Accasciato con la testa sul parapetto della fontana (1, risveglio dopo l'ubriacatura).

## ggNPC (10 tipi, ricolorabili in 2-3 varianti)
- Camminata su e giù, 3 frame per direzione. Camminano solo in verticale; le direzioni laterali servono solo a chi si sposta di lato.
- Per tutti: spaventato/sobbalza (1), cade (1), caduto (1). Chi scappa riusa la camminata, più veloce.
- Tipo 1 (di fretta): camminata a passo veloce.
- Tipo 2 (cuffie): sobbalzo marcato.
- Tipo 3 (anziana): camminata lenta e curva.
- Tipo 4 (ferma ad aspettare): fermo con guardare intorno (2), si sposta di lato (3 frame laterali).
- Tipo 5 (coppia affiatata): camminata abbracciati, scappano abbracciati.
- Tipo 6 (coppia che discute): camminata, gesticolano (2).
- Tipo 7 (amiche): camminata in gruppo, ridono (2).
- Tipo 8 (ragazzi rumorosi): camminata in gruppo, ridono (2), una parte cade.
- Tipo 9 (elegante): camminata, espressione di schifo (1).
- Tipo 10 (corre): corsa, inciampa (1).

## Personaggi (pg)
- Fausto: sdraiato sul materasso, fermo (1), beve la birra (2), si gira dall'altra parte (1).
- Bruno: in piedi che si guarda intorno (4 direzioni da fermo), dà la botta (2).
- Venditore snob: in piedi in posa altezzosa (2).
- Venditore del chiosco: nella finestrella, fermo (1), serve (2).
- Musicista di strada: seduto che suona (3), si alza (2), tira il calcio (2), torna seduto (1).
- Ragazzi spocchiosi (gruppo di 3-4): fermi (2), uno lancia la sigaretta (2).
- Sbirri (2): fermi con braccia conserte (1), avvertimento (2), arresto con presa (3).
- Margaret: seduta sulla panchina (1), parla (2), porge l'accendino (1), guarda la strada (1).

## Capitolo 1 (progettazione, vedi CAPITOLO_1.md)
- Dante Romano, vicequestore: impermeabile lungo e chiaro, capelli scuri e corti. Camminata nelle 4 direzioni (3 frame ciascuna), fermo mentre parla (1 per direzione), esce dalla porta e si ferma davanti agli agenti (come la camminata). Palette e rettangoli della sprite in `CAPITOLO_1.md`; moodboard online.
- Porta dell'edificio degli sbirri che si apre (2 frame: chiusa, aperta con luce gialla).
- Macchina della polizia parcheggiata in verticale a sinistra dell'edificio, con luci lampeggianti blu e rosse (2 frame).

## Ambiente
- Asfalto, marciapiede, pozzanghera (riflesso animato di 2 frame), tombino.
- Facciate di negozi e bar con vetrine illuminate (varianti), muri dei prolungamenti.
- Lampioni (spento, acceso con leggero tremolio di 2 frame).
- Panchina (libera e con Margaret), cassonetto (chiuso e aperto), fontana (acqua animata 3 frame), chiosco bar tabacchi con finestrella, materasso di Fausto.

## Oggetti e icone
- A terra: gratta e vinci, birra extra.
- Icone dell'inventario: birra, birra per Fausto, singola sigaretta, pacchetto di sigarette, bottiglia rarissima, tappo, gratta e vinci.
- Icona delle monete per il contatore degli spicci.

## Effetti e interfaccia
- Fumetto di parola e fumetto di pensiero, con coda su 4 lati.
- Evidenziazione leggera del personaggio con cui si può interagire (alone o piccola freccia).
- Icona dell'inventario, icona del menù di pausa.
- Effetti: vomito, fumo, polvere della caduta, stelline della botta in testa.
- Titolo DRUNK per la home.

La chiusura a cerchio dei finali e il testo delle schermate sono fatti dal codice: non servono sprite.

Priorità per la demo: protagonista, tre o quattro tipi di ggNPC, oggetti della strada; il resto si aggiunge man mano.
