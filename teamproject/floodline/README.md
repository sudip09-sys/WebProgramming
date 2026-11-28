# Floodline — The Evacuation Campaign

An original third-person browser game for the Web Programming team project. You play Ji-won, a courier trying to bring her brother Min-jun to safety as a flood cuts through the city.

[Play Floodline](https://sudip09-sys.github.io/WebProgramming/teamproject/floodline/) or open `index.html` in a WebGL-capable browser.

## Campaign

| Chapter | Objective | Story | Time Trial |
| --- | --- | --- | --- |
| 1. The Last Tram | Cross the market rooftops and ride the crane hoist to the last tram. | 2:30 | 1:15 |
| 2. Kill the Current | Start both pumps, wait for the spillway to drain, and cross to the tower access door. | 2:25 | 1:20 |
| 3. Last Signal | Climb the broadcast tower, hold the rescue signal, and board the helicopter when it lands. | 2:35 | 1:25 |

**Story** unlocks chapters in order and includes a retry checkpoint in each chapter. After clearing a chapter, use **Continue** to advance or **Main menu** to select a chapter. The browser saves chapter unlocks and the best time for each chapter and mode. Times earned after a checkpoint retry are ineligible for records. **Time Trial** is available on unlocked chapters and uses one continuous run per chapter.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Shift | Sprint |
| Space | Jump or climb |
| E | Operate a control or board a vehicle |
| Hold E | Transmit the rescue signal at the beacon |
| Esc or P | Pause |

Touch-first devices display equivalent on-screen controls. Use **Sound on** to mute or unmute the storm and effects.

## Source

- `src/campaign.js` defines chapter maps, objectives, timers, and dialogue.
- `src/simulation.js` updates the player, water, hoist, pumps, beacon, and checkpoint state at a fixed time step.
- `src/renderer.js` draws the original WebGL city, industrial pump deck, broadcast tower, and vehicles.
- `src/sound.js` synthesizes ambience, footsteps, controls, and vehicle sounds with Web Audio.
- `src/main.js` connects controls, menus, mission feedback, campaign progression, and local records.

Run `node tests/mission.mjs` for the original rooftop routes, then `node tests/campaign.mjs` for the pump station and tower routes. The tests use Node.js and its standard library.
