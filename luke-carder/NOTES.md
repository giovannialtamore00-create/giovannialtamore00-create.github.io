# Luke Carder notes

## Online play
- Rooms use the free public PeerJS server (0.peerjs.com); no own room server or relay.
- Fixed 2026-12-08: pressing Host a second time (after Host, Join or Cancel) always failed with "(errore)", because the online code's `host` connection field overwrote the `host()` function. Field renamed `hostConn`. Host/Join errors now show the real reason (code: message).

- 2026-12-15: rooms now use BU BUS's own Cloudflare Workers (shared, no new deploy): matchmaking `bu-bus-peer` and relay `bu-bus-turn` (`.giovanni-altamore-00.workers.dev`; they already allow the Platypus site). Code: `P2P_SERVER`, `P2P_TURN`, `p2pOpts()` in index.html; waits at most 3 s for relay passes, else direct only. Rooms always use the Cloudflare room server (no fallback to the public PeerJS one: host and guest must share a server, so if `bu-bus-peer` is down Host and Join fail; a fallback would need Join to try both servers, not built). `?relay=1` forces the relay for tests. Room ids start `lukecarder-platypus-`, so no clash with BU BUS. If a Worker is redeployed or its allowed sites change, check Luke Carder still works. Not live until pushed (use /push update).

## Gio Test mode (v0.49, published 2026-12-15)
- No cards left = you are passed over, the match goes on. One Pass per player per match.
- It still ends on a full board, or when neither player can play.
- Bot Pass: `BOT.skipCost` is a placeholder.

## Merge with Desktop version (v0.54, 2026-12-15)
- The Desktop `index.html` (v0.53, artifact line) and the site (v0.49) had both grown from v0.47. Merged into v0.54.
- Kept from Desktop: card/engine changes 0.48-0.53 (freeze rework, red aura circle, Parasite, Computer, no false green bonus) and its `L(it,en)` English system + language button.
- Kept from site: PeerJS online play (host fix, readable errors) and Gio Test mode. The site's old `T()` dictionary English was dropped (the Desktop's covers everything).
- Checked headless: 40 bot-vs-bot games each in IT/EN, Classic/Gio Test, no engine errors. Online play not tested (needs two browsers + network).

## Beta branch (2026-12-15)
- New card updates (Desktop v0.53 merge, v0.54) live on the page `luke-carder/beta/` ("Beta branch"). The live game `luke-carder/index.html` has a "Beta branch" link in its menu.
- 2026-12-16: v0.58 approved and moved to live; both pages are now the same game. To promote again: copy the beta file over live, set the title to "Luke Carder" and keep the "Beta branch" link in the menu.

## Merge with Desktop v0.57 (Beta v0.58, 2026-12-16)
- The Desktop `index.html` (v0.57) has no online play or Gio Test, so it was merged into `luke-carder/beta/`, not copied over it.
- From Desktop: phone layout (one screen, upright and sideways), Compendium, move log button and end-of-game card list, Hopeless Boy explodes at the end of the game.
- Fixed in the merge: on upright phones the Gio Test Pass button did not fit next to the hand; it now sits top right of the table.
- Next Desktop update: start from the Beta file (v0.59), or it needs merging again.

## Rules split by mode (v0.59, 2026-12-16)
- Request: "put all new changes of beta branch into classic only keep gio test as separate."
- Classic = all new card rules (0.48-0.58). Gio Test = card rules of v0.49 + its own skip/Pass rules. Layout, Compendium, move log and language are shared.
- Gio Test differences: frozen cards still take auras and keep earlier bonuses; Annoying Parasite is worth 1 and stops only when one of the two cards is destroyed; Hopeless Boy does not explode at the end of the game.
- In the code: `g.gio` switches the rules, `GIO_PT`/`GIO_FX` + `setRules()` switch card points and texts. A new rule change must be put behind `!g.gio` (and the old text in `GIO_FX`) to stay Classic only.
- Checked against the old engines on the same moves: Gio Test = v0.49 (400 games), Classic = v0.58 (200 games), 0 differences.
