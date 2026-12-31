# Void Carder notes

- Source: private repo `PlatypusInc-Archivist/Archivio-Platypus`, folder `VOID_CARDER` (v1.8, commit `63da3e4`, 2026-12-29). Only `assets/web/` and `treno/` (the 3D Train) are copied; the game does not load the other pictures.
- Our changes (redo them when a new version is delivered): online play block "rete peer-to-peer", `doHost`, `doJoin`, `leave`, `claim`, `checkOpen`, `resume`, `boot`; saved-data names `lc_*` became `vcg_*` so it never mixes with Luke Carder on the same site. For the Train: `trainHost`, `trainJoin`, `trainStart`, `trainClose`; `treno/treno.js` `SAVE_KEY`; `treno/audio.js` `VOL` (30%, was 85%).
- Two separate online rooms (`mkRoom`): `P2P` for the match, `P2T` for the Train, which stays open while a match is played on its table. Train room ids start `voidcarder-platypus-train-`.
- Local online tests must use `http://localhost:<port>`; the Workers refuse `127.0.0.1`.
- Online: the room lives in the host's browser. Meeting point `bu-bus-peer` and relay `bu-bus-turn` are BU BUS's Cloudflare Workers. `?relay=1` forces the relay for tests. Room ids start `voidcarder-platypus-`.
- Reloading the page or a short line drop: both players rejoin by themselves.
- 1 v 1 left by closing the tab: the leaver loses when they come back; the other can claim the win after 90 s.

## Known issues
- Accounts, cards and coins are saved only in each player's browser, with no real password protection; a player can cheat with browser tools (see LEGGIMI_SERVER.md in the source repo). Needs a server, not built.
- If one player's opponent vanishes and they also close the tab before 90 s, they count as the leaver.
- The Train downloads about 36 MB (one bonsai model is 16 MB): slow on weak connections.
- If the Train's host closes the tab, the friend only sees that they are waiting and must get off with the button. Reloading the page does not bring a player back onto the Train.
- The Train has no volume dial (house rule wants one, down to 0.1%). Not built yet.
- The author's "REGIA" director panel (Tab key) is open to every player on the Train.

Luke Carder's page (`luke-carder/`) is still online but no longer on the Platypus list (2026-12-29).

## Train in VR (step 1 built 2026-12-31: walk and sit; Meta Quest 3)
- `treno/vr.js` does it all: "ENTRA IN VR" button, shown only when the browser has a headset. Left stick walks (grip or stick click = run), right stick turns 30 degrees, A/X or trigger sits and stands, B/Y recentres. Comfort numbers are at the top of the file.
- The headset on its own (`LIGHT`) loads the lighter models in `treno/assets/vr/` (5 MB instead of 31), cheaper materials, 6 lights instead of 12 and slower window scenery. A headset linked to a PC gets the full train. `?light=1` forces the light one.
- A match starting, or the Train being paused, closes VR: the match is played on the flat screen until step 2.
- Test without a headset: `treno/test/vr.html` (add `?light=1`), a fake Quest 3 with no sound; drive it with `FINTO.head`, `FINTO.left/right`, `FINTO.step(n)`.
- New version from the source repo: redo the `vr.js` lines in `treno.js`, `divano.js` and `treno.html`, the iframe's `xr-spatial-tracking` in `index.html`, then rerun `treno/tools/modelli-leggeri.mjs`.
- Known issues: real smoothness and comfort are not measured on a Quest 3 (heaviest spot: the bathroom, about 580 draws and 455,000 triangles for both eyes); a friend's challenge request is flat page text, so it can't be seen in VR.

## Ideas (not built yet)
- 2026-12-31, VR step 2: play the card match on the table in VR. Hand of cards in 3D with point/grab, on-screen text and buttons moved into the 3D world, challenge request visible in VR. Login, decks and match setup stay flat pages at first.
