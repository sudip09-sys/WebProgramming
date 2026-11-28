# Floodline — The Last Tram

Floodline is an original third-person rooftop escape for the Web Programming team project. You play Ji-won, a courier trying to reach her brother Min-jun before the last evacuation tram leaves a flooded district.

## Play

Open [Floodline](https://sudip09-sys.github.io/WebProgramming/teamproject/floodline/) or open `index.html` in a WebGL-capable browser. The game uses browser JavaScript and WebGL with all code and assets in this folder.

| Control | Action |
| --- | --- |
| WASD or arrow keys | Move |
| Shift | Sprint |
| Space | Jump or climb a ledge |
| E | Send the hoist or board the tram |
| Esc or P | Pause |

Touch controls appear on touch-first devices. Use **Sound on** to mute or unmute the storm and effects.

## Mission

Climb onto the market roof. Take the marked jump on the left or the scaffold on the right. At the orange gantry, step onto the hoist and press **E** to cross the washout. Climb through the maintenance roofs to the station and board at the open tram door.

- **Story** has a 2:30 departure window and a retry checkpoint at the crane dock.
- **Time Trial** has a 1:15 window and runs from the first roof to the tram.
- The game stores the fastest full clear in each mode on the current browser. Using a checkpoint makes that run ineligible for a record.

## Source and verification

- `src/simulation.js` defines the level, fixed-step player movement, flood, hoist, and mission state.
- `src/renderer.js` generates and renders the city, moving hoist, water, and animated characters in WebGL.
- `src/sound.js` synthesizes storm ambience, footsteps, radio cues, and vehicle sounds with Web Audio.
- `src/main.js` connects the input, mission HUD, pause and retry menus, and records.
- `tests/mission.mjs` runs both routes in both modes and checks the checkpoint, returning hoist, flood, deadline, and boarding rules.

Run the mission checks from this folder with `node tests/mission.mjs`. They require Node.js and use its standard library.
