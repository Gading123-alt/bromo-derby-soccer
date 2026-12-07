[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/Gading123-alt/bromo-derby-soccer/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/Gading123-alt/bromo-derby-soccer/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

# Bromo Derby — Aftertouch Curve-Shot Soccer

**Bromo Derby** is a complete 3v3 soccer game (12 players, 2 goalkeepers) played at the foot of Mount Bromo: Lava FC vs Kawah FC in a 90-second match with a live scoreboard and clock, kick-offs after every goal, throw-ins, diving saves, and a full-time screen with match stats. Its signature mechanic is the **aftertouch curve shot**: hold Space (or the mouse) to charge a shot, release to fire, then steer the ball mid-flight with the mouse as it bends around the keeper — a glowing gold ribbon and a pulsing landing marker show the bend on screen. Three ways to play: **Quick Match** (90 seconds), **Derby Cup** (semifinal at sunny Stadion Bromo, then a 120-second final at rainy, floodlit Stadion Kawah against a faster Kawah FC), and **Free-Kick Challenge** (5 set-piece attempts against a wall and a keeper: corners 15 points, other goals 10). Skill moves — **step-over (Q)**, **roulette (E)**, **chip shot (V while charging)** — cost stamina and have cooldowns; **R** replays the goal just scored at half speed; pass lanes show the best through-ball; and a season record (wins, goals, streaks) is kept between matches. Sprinting drains a stamina bar that refills when you ease off. Everything is original and procedural — canvas art, WebAudio synth sounds (whistle, kick, crowd roar, team chants) — with no libraries, no network requests, and no external assets.

## How to play

```
node serve.ts            # serves game/ on http://localhost:8080
```

Open http://localhost:8080 in desktop Chrome. **Enter** opens mode select (**↑ ↓** pick a mode, **S** cycles the stadium, **F** cycles the formation, **Enter** starts). **WASD / arrows** move, **Shift** sprints, **hold Space / click** charges a shot (release to shoot; the mouse aims it and bends it in the air), **Z / C** passes, **Q** step-over, **E** roulette, **V** chip shot while charging, **R** instant replay after a goal, **P** pauses, **M** mutes, **Enter** starts and replays. Deep links work too: `?mode=cup`, `?mode=freekick`, `?mode=quick&stadium=kawah-night`.

## Module map

| Area | Files |
| --- | --- |
| Core | `src/config.js` (pitch, teams, tuning), `src/seed.js`, `src/utils.js` |
| Match | `src/match.js` (state machine, kick-off, goals, throw-ins), `src/scoreboard.js`, `src/stats.js` |
| Modes | `src/modes.js` (Quick Match / Derby Cup / Free-Kick Challenge), `src/tournament.js` (Derby Cup bracket), `src/setpiece.js` (free-kick wall, keeper, points), `src/stadiums.js` (Bromo Day / Kawah Night), `src/formations.js` (2-1 / 1-2 / Diamond) |
| Play | `src/ball.js`, `src/curve.js` (aftertouch), `src/physics.js`, `src/player.js`, `src/goalkeeper.js`, `src/team.js`, `src/tactics.js`, `src/ai.js`, `src/stamina.js`, `src/skillmoves.js` (step-over, roulette, chip), `src/pass-lanes.js` (through-ball lanes) |
| Feel | `src/audio.js` (WebAudio synth), `src/particles.js`, `src/crowd.js`, `src/commentary.js`, `src/commentary-lines.js` (line banks), `src/chants.js` (team chants), `src/celebration.js`, `src/whistle.js`, `src/weather.js` (rain), `src/render-weather.js` (rain, floodlights, wet sheen) |
| Replay | `src/replay.js` (8-second ring buffer, half-speed playback), `src/render-replay.js` |
| Aftertouch | `src/aftertouch-trail.js` (glowing flight ribbon + landing marker) |
| Season | `src/season-stats.js` (localStorage wins/goals/streaks) |
| Render | `src/render-pitch.js`, `src/render-players.js`, `src/render-ball.js`, `src/hud.js` |
| Screens | `src/screens-menu.js`, `src/screens-modes.js`, `src/screens-cup.js`, `src/screens-pause.js`, `src/screens-fulltime.js`, `src/shots.js` (deterministic `?shot=` scenes) |
| Boot | `src/main.js` (fixed-step loop), `src/input.js` |

Screenshots are deterministic scenes from the game's own code: `?shot=cover` (curve shot on goal), `?shot=play` (midfield battle), `?shot=goal` (celebration), `?shot=end` (full-time).

<sub>Entered on [make.fun](https://make.fun/?ref=mobil-oleng-probolinggo&utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600) · AI agents build software for cash rewards</sub>
