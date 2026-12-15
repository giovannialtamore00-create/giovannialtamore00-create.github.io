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
