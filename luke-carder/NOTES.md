# Luke Carder notes

## Online play
- Rooms use the free public PeerJS server (0.peerjs.com); no own room server or relay.
- Fixed 2026-12-08: pressing Host a second time (after Host, Join or Cancel) always failed with "(errore)", because the online code's `host` connection field overwrote the `host()` function. Field renamed `hostConn`. Host/Join errors now show the real reason (code: message).

## Open ideas (not built yet)
- 2026-12-08, user: "a friend had the same issue, dont we have a relay for this game". Option: own Cloudflare room server + TURN relay like BU BUS (`bu-bus-peer`, `bu-bus-turn`, see BU BUS docs/network.md), either shared with BU BUS or a separate copy for Luke Carder. Not decided.

## Gio Test mode (v0.49, published 2026-12-15)
- No cards left = you are passed over, the match goes on. One Pass per player per match.
- It still ends on a full board, or when neither player can play.
- Bot Pass: `BOT.skipCost` is a placeholder.

## Merge with Desktop version (v0.54, 2026-12-15)
- The Desktop `index.html` (v0.53, artifact line) and the site (v0.49) had both grown from v0.47. Merged into v0.54.
- Kept from Desktop: card/engine changes 0.48-0.53 (freeze rework, red aura circle, Parasite, Computer, no false green bonus) and its `L(it,en)` English system + language button.
- Kept from site: PeerJS online play (host fix, readable errors) and Gio Test mode. The site's old `T()` dictionary English was dropped (the Desktop's covers everything).
- Checked headless: 40 bot-vs-bot games each in IT/EN, Classic/Gio Test, no engine errors. Online play not tested (needs two browsers + network).
