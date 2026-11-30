# Memory Match and Floodline

Web Programming team project by Sudip, Sondor, Eric, and Abinash.

| Game | Description | Play |
| --- | --- | --- |
| [Memory Match](index.html) | Match cards in timed, practice, or local two-player duel mode. | [Open Memory Match](https://sudip09-sys.github.io/WebProgramming/teamproject/) |
| [Floodline](floodline/README.md) | A three-chapter 3D rescue campaign with checkpoints and Time Trial. | [Open Floodline](https://sudip09-sys.github.io/WebProgramming/teamproject/floodline/) |

Both games run in the browser. For local play, serve this repository with a local HTTP server and open `teamproject/`. Floodline can also be opened directly from `teamproject/floodline/index.html` in a WebGL-capable browser.

[Open the arcade](arcade.html) for the Daily Challenge, personal records, and four-card tutorial. The daily board is shared by UTC date and uses eight pairs, a 100-second timer, and no peeks. Records are saved in the current browser. Finished rounds have a copyable result.

## One-minute peer review

1. [Open Memory Match at the game controls](https://sudip09-sys.github.io/WebProgramming/teamproject/#play).
2. Choose **Warm-up** and **No-pressure practice**, then start a round. After the preview, reveal two matching cards and check that the pair count and score increase.
3. Switch to **Two-player duel** and select **Restart round**. Reveal two different cards and watch the turn indicator pass to Player 2.
4. On a phone, select **Expert** and restart. Check that all 24 cards fit without horizontal scrolling. With a keyboard, use Tab and Enter to start and reveal cards.

## Memory Match

Choose a difficulty and mode, then select **Let's play**. Each round starts with a three-second preview. The timed clock begins after the preview and continues in background tabs. In local duel, a match keeps your turn and a mismatch passes play to the other player. Practice mode gives you time to learn the board.

| Difficulty | Pairs | Time | Hints |
| --- | ---: | ---: | ---: |
| Easy | 6 | 120 s | 3 |
| Medium | 8 | 100 s | 2 |
| Hard | 12 | 90 s | 1 |

A match earns 100 points plus 25 for each consecutive previous match, capped at 200. A mismatch resets the streak. Peek reveals the cards for one second and deducts up to 50 points.

The rules live in `engine.mjs`, and `game.mjs` handles the controls, timers, and card rendering. `index.html` defines the board and scoreboard. `portfolio-theme.css` defines the shared black-and-red visual style. Two matching cards update the score immediately. A mismatch temporarily locks the board until `settle()` hides the cards. Restart clears the previous timers before starting a round.

## Online rooms and backend

[Online Rooms](rooms.html) is the two-device Memory Match duel. The Node.js API creates rooms, authorizes each seat, validates flips and turns, and writes completed matches to SQLite. Players share an invite code, and each browser displays the same server-owned board.

See [backend source and setup](backend/README.md) for the database schema, API routes, and a two-browser demo. The online player page needs the Node.js server. From the repository root, start it with `node teamproject/backend/server.mjs` and open [the local room page](http://127.0.0.1:4174/teamproject/rooms.html).

## Floodline

Cross the rooftops to the evacuation tram, drain the pump station, and signal a rescue helicopter from the broadcast tower. Play Story to unlock the chapters in order. Replay an unlocked chapter in Time Trial to improve its record. Chapter unlocks and records are saved in the current browser.

The [Floodline README](floodline/README.md) covers the maps, controls, and source layout. Its `assets/`, `src/`, and `tests/` folders contain the shared arcade theme, game code, and mission checks.

## Test and demonstrate

From the repository root, run:

```sh
node --test teamproject/engine.test.mjs
node --test teamproject/backend/server.test.mjs
node teamproject/floodline/tests/mission.mjs
node teamproject/floodline/tests/campaign.mjs
```

For Memory Match, demonstrate a match, a mismatch, Peek, and a turn change in Duel. For Floodline, show the route split, the pump controls lowering the water, and the rescue signal above the helipad.

## Team presentation

- [Browser presentation and slides](presentation.html)
- [Project report and contribution table](report.html)
- [Submission guide and demo checklist](submission.html)
- [Recorded presentation](index.html#recording)

Open the presentation through GitHub Pages for fullscreen, keyboard navigation, and Print / Save as PDF. Allow about 20 minutes for the presentation and live demo. Use the contribution table to record the team's agreed roles and completed work.

