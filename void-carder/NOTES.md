# Void Carder notes

- Source: private repo `PlatypusInc-Archivist/Archivio-Platypus`, folder `VOID_CARDER` (v1.4, 2026-12-29). Only `assets/web/` is copied; the game does not load the other pictures.
- Our changes (redo them when a new version is delivered): online play block "rete peer-to-peer", `doHost`, `doJoin`, `leave`, `claim`, `checkOpen`, `resume`, `boot`; saved-data names `lc_*` became `vcg_*` so it never mixes with Luke Carder on the same site.
- Online: the room lives in the host's browser. Meeting point `bu-bus-peer` and relay `bu-bus-turn` are BU BUS's Cloudflare Workers. `?relay=1` forces the relay for tests. Room ids start `voidcarder-platypus-`.
- Reloading the page or a short line drop: both players rejoin by themselves.
- 1 v 1 left by closing the tab: the leaver loses when they come back; the other can claim the win after 90 s.

## Known issues
- Accounts, cards and coins are saved only in each player's browser, with no real password protection; a player can cheat with browser tools (see LEGGIMI_SERVER.md in the source repo). Needs a server, not built.
- If one player's opponent vanishes and they also close the tab before 90 s, they count as the leaver.

Luke Carder's page (`luke-carder/`) is still online but no longer on the Platypus list (2026-12-29).
