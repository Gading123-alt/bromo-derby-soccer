[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Gading123-alt/bromo-derby-soccer/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Gading123-alt/bromo-derby-soccer/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Bromo Derby — Aftertouch Curve-Shot Soccer

**Bromo Derby** is a complete 3v3 soccer game played at the foot of Mount Bromo, built around one signature mechanic: the **aftertouch curve shot** — hold Space (or the mouse) to charge, release to fire, then steer the ball mid-flight with the mouse as it bends around the keeper, a glowing gold ribbon and a pulsing landing marker showing the bend on screen. A full league surrounds it: **8 clubs** (Lava, Kawah, Semeru, Arjuno, Ijen, Penanjakan, Savana, Cemara FC) with **24 named, rated players** — every footballer has a name you can read over his boots on the pitch and pace / power / curve ratings that genuinely bend the AI: quick wingers outrun you, strong keepers dive faster, high-curve shooters place the ball tighter. Pick your club on the mode screen and the scoreboard, chants, commentary and goal calls all speak the real fixture's names, including the scorer's. **Four ways to play:** **Quick Match** (90 seconds), **Derby Cup** (semifinal at sunny Stadion Bromo, then a 120-second final at rainy, floodlit Stadion Kawah against a faster side), **Free-Kick Challenge** (5 set pieces against a wall and a keeper: corners 15 points, other goals 10), and **Penalty Shootout** (5 kicks each way, then sudden death — bend your penalties past the keeper, then guard your own goal with the mouse and dive on the click). **Three difficulty levels** (Santai / Derby / Legenda) scale AI speed, keeper reaction and AI aim; **three stadiums** (Bromo Day dry and grippy, Kawah Night slick in the rain, Tengger Dusk heavy under a low orange sun) change how far the ball slides. Skill moves — **step-over (Q)**, **roulette (E)**, **chip shot (V while charging)** — cost stamina and have cooldowns; **R** replays the goal just scored at half speed; pass lanes show the best through-ball; a season record (wins, goals, streaks) persists between matches; sprinting drains a stamina bar that refills when you ease off. Everything is original and procedural — canvas art, WebAudio synth sounds (whistle, kick, crowd roar, team chants) — with no libraries, no network requests, and no external assets.

## How to play

```
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. **Enter** opens mode select (**↑ ↓** pick a mode, **T** cycles your club, **S** the stadium, **F** the formation, **D** the difficulty, **Enter** starts). **WASD / arrows** move, **Shift** sprints, **hold Space / click** charges a shot (release to shoot; the mouse aims it and bends it in the air), **Z / C** passes, **Q** step-over, **E** roulette, **V** chip shot while charging, **R** instant replay after a goal, **P** pauses, **M** mutes. In a shootout, steer your keeper with the mouse and hold Space / click to dive. Deep links work too: `?mode=shootout`, `?mode=cup`, `?mode=quick&club=3&difficulty=2`, `?mode=quick&stadium=tengger-dusk`.

## Module map

| Area | Files |
| --- | --- |
| Core | `src/config.js` (pitch, teams, tuning), `src/seed.js`, `src/utils.js` |
| League | `src/clubs.js` (8 clubs, 24 named rated players), `src/difficulty.js` (Santai / Derby / Legenda) |
| Match | `src/match.js` (state machine, kick-off, goals, throw-ins), `src/scoreboard.js`, `src/stats.js` |
| Modes | `src/modes.js` (Quick Match / Derby Cup / Free-Kick Challenge / Penalty Shootout), `src/tournament.js` (Derby Cup bracket), `src/setpiece.js` (free-kick wall, keeper, points), `src/shootout.js` (penalties both ways, sudden death, parry zone), `src/stadiums.js` (Bromo Day / Kawah Night / Tengger Dusk), `src/formations.js` (2-1 / 1-2 / Diamond) |
| Play | `src/ball.js`, `src/curve.js` (aftertouch), `src/physics.js`, `src/player.js`, `src/goalkeeper.js`, `src/team.js`, `src/tactics.js`, `src/ai.js`, `src/stamina.js`, `src/skillmoves.js` (step-over, roulette, chip), `src/pass-lanes.js` (through-ball lanes) |
| Feel | `src/audio.js` (WebAudio synth), `src/particles.js`, `src/crowd.js`, `src/commentary.js`, `src/commentary-lines.js` (line banks), `src/chants.js` (team chants), `src/celebration.js`, `src/whistle.js`, `src/weather.js` (rain), `src/render-weather.js` (rain, floodlights, wet sheen) |
| Replay | `src/replay.js` (8-second ring buffer, half-speed playback), `src/render-replay.js` |
| Aftertouch | `src/aftertouch-trail.js` (glowing flight ribbon + landing marker) |
| Season | `src/season-stats.js` (localStorage wins/goals/streaks) |
| Render | `src/render-pitch.js`, `src/render-players.js` (kits, numbers, name labels), `src/render-ball.js`, `src/hud.js` |
| Screens | `src/screens-menu.js`, `src/screens-modes.js`, `src/screens-cup.js`, `src/screens-pause.js`, `src/screens-fulltime.js`, `src/shots.js` (deterministic `?shot=` scenes) |
| Boot | `src/main.js` (fixed-step loop), `src/input.js` |

Screenshots are deterministic scenes from the game's own code, rendered at 1920×1080: `?shot=cover` (curve shot at rainy Kawah Night), `?shot=play` (midfield battle), `?shot=goal` (celebration), `?shot=shootout` (the deciding fifth penalty, 3-3).

<sub>Entered on [make.fun](https://make.fun/?ref=mobil-oleng-probolinggo&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
