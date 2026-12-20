# aurora-post

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/websitedesignidn-dot/aurora-post/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/websitedesignidn-dot/aurora-post/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

**Aurora Post — Night Mail over the Ice Isles** is an original flight game flown under the aurora. Five island villages — Brinewick, Gullspire, Ternfall, Aurora Cay and Lastlight — are waiting for their letters, and you are the night mail pilot in the little teal ski-plane AP-07. Follow the compass diamond to each glowing gold drop ring, descend into the drop window and press SPACE to parachute the satchel in; perfect drops and beating par time pay extra. Six floating star charts off the direct line are worth points and a splash of fuel. Gusts shove the airframe around, slow flight stalls and drops the nose, fuel burns faster at full throttle and on boost, and the run only counts when you bring her home to the Lastlight ice strip — skis down, slow, and gentle, with fuel, hull and time bonuses for a clean arrival. The HUD is a real cockpit: compass strip with target diamond, airspeed and altitude tapes, artificial horizon, throttle / fuel / hull bars, a mission card with delivery pips, and an Ice Isles chart. Press C to swap between the chase view (nav lights, mail satchel, snow-dusted wings) and a lit cockpit with working gauges, yoke and frosted corners. Keyboard (A/D or arrows to bank, ↑/↓ pitch, W/S throttle, SPACE drop, SHIFT boost, G gear, C camera, P pause, M mute, R restart) and mouse-drag steering both work; engine, slipstream, stall horn and chimes are procedural WebAudio with no audio files. The game is static files under `game/`, split by job (`config`, `physics`, `world`, `aircraft`, `hud`, `audio`, `main`), and plays offline in desktop Chrome with zero network requests.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

To produce the make.fun hand-in output (copies `game/` and `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=6znvc008&utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>
