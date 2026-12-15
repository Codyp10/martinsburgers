# The Martinsburgers

A church tower defense game about ten volunteers, one plate of cookies and a very hungry Committee.

![The title screen with the Coffee Tosser, Greeter and Pastor’s Kid](screenshots/revamp-desktop-title.jpg)

## Play

**On this computer**, open `dist/The Martinsburgers.html` in a browser. The file includes the complete game, artwork, fonts, music and sound effects. You can copy it anywhere. When the build is present, double-clicking `index.html` also opens the portable copy.

**From a fresh clone**, run `npm start` with Node.js 20 or newer, then visit [the local game](http://127.0.0.1:8765/). The server uses Node’s built-in modules and listens on the loopback address. Set `PORT` to use a different port.

**To build the website and a new portable copy**, run the following from the repository root.

```sh
npm ci
npm run build
```

Vercel runs `npm run build` and serves `dist/site/` as configured in [vercel.json](vercel.json). Its `index.html` loads the bundled game, stylesheet, artwork and fonts from the same site. Other static hosts can serve this directory too. The separate `dist/The Martinsburgers.html` includes all resources for offline play. Both outputs are ignored by Git.

## Save the cookies

1. Pick **Classic** and **The Lobby**. Choose Handout and place him on the gold ring. Spend the remaining 150 Spirit on Coffee to cover another bend.
2. Start the wave. Tap a guest or the boss meter to direct everyone in range toward that guest. Tap it again to clear the order.
3. Ring the bell once the crowd is near several volunteers. Guests freeze for 1.8 seconds. Your team attacks 60% faster for 5 seconds.
4. Tap a volunteer on the board to specialize, train or change targets. Select **Plan** during a wave for unlimited thinking time. A purchase you undo before it sees a wave is fully refundable. Used purchases return 70%, rounded down.
5. Cover both entrances before hiring the Organizer. He pays after each full wave served. Sound Booth Guy and Snack Runner work well together. Of two matching support bonuses only the strongest applies.

Keep at least one cookie to clear the stage. A final Committee boss takes the whole plate on Classic or Committee and half on Relaxed. Keep at least half the plate for two stars. For three stars, stop every guest, even if you have a way to replace missing cookies.

![Fellowship Hall in action](screenshots/revamp-fellowship-wave-9.jpg)

### Campaign and fair

The Lobby, Sanctuary and Fellowship Hall are open from the start. Clear Fellowship Hall to unlock the Parking Lot. Clear the Parking Lot to enter the Youth Lounge. The five rooms contain **45 campaign waves**. Beat them in any order. Unlocks carry across difficulties, while stars and runs are tracked separately.

**Ludicrous Mode** at the fair is always available. Survive 100 waves with a boss every fifth wave and train attackers up to level 16. The Organizer and other support volunteers stop at level 3. You have one failed-wave retry per campaign stage or per ten fair waves. Retrying restores the original wave budget and crew.

Find the **12 optional trophies** beside the star count. Try a no-bell win, a four-person crew or a full ten-person team. Your trophy case and best combo survive restarts.

[See the stages](screenshots/revamp-desktop-maps.jpg) · [Phone title screen](screenshots/revamp-phone-title.jpg) · [Youth Lounge finale](screenshots/revamp-vbs-wave-11.jpg)

## Controls

You can select a recruit and a spot in either order, or drag the recruit onto a spot. The wave name opens the scouting report. Use the pause menu for settings or **Save & exit**.

| Key | Action |
| --- | --- |
| 1 through 9, then 0 | Pick volunteers in shop order |
| Arrow keys and Enter | Move between spots and place or inspect |
| Space | Start, pause to plan or resume from the board |
| B | Ring the bell |
| F | Cycle focus through guests, nearest the plate first |
| S | Switch between 1×, 1.5×, 2× and 3× |
| P | Toggle the pause menu |
| Escape | Close, cancel, clear focus or pause |

The settings include independent sound and music switches, extra motion, damage numbers and a five-second auto-start option. Taking a planning action cancels the countdown. Leaving the tab pauses an active wave.

### Saves

The game keeps a separate local save for each stage and difficulty. A live wave loads paused. Saves include guests, projectiles, upgrades, perks, the bell and any remaining retry. The Continue button opens the most recent run. Other runs are available on the stage screen.

Progress belongs to the current browser and location. A local server, another browser and a moved HTML file can each have separate storage. Clearing site data can erase progress. If the browser blocks storage, play continues for the session. There is no account, server-side save or analytics service.

## Development and checks

| Command | What it checks |
| --- | --- |
| `npm test` | Simulation, economy, timing, unlocks, trophies, save validation and winning routes |
| `npm run balance` | Deterministic team strategies on the campaign |
| `npm run test:layout` | Inspect eight screens at 36 viewport sizes in installed Chrome, including wave 100 |
| `npm run test:browser` | Test the Vercel output and offline copy, including inputs, saves, retries and a 145-wave Classic replay in installed Chrome |
| `SOURCE=1 npm run test:browser` | Run the same checks against the development server and offline copy |
| `MODE=committee PHONE=1 PORTABLE=1 npm run test:browser` | Replay the harder setting on the portable build at a phone viewport |

The browser checks use `playwright-core` with a temporary profile. For WebKit, run `npx playwright-core install webkit`, then `ENGINE=webkit npm run test:browser` or `ENGINE=webkit npm run test:layout`. Use `PHONE=1 DPR=3` to replay at a high-density phone viewport. Set `SMOKE_ONLY=1` for interaction checks or `REPLAY_ONLY=1` for a campaign and fair replay. Set `PREVIEWS=1` on the default run to refresh the five screenshots above.

- [Maps](src/maps.js), [waves](src/waves.js) and [crew, guests and perks](src/roster.js) hold the game data.
- [Simulation](src/engine.js) advances at 30 steps per simulated second. [Rendering](src/board.js), [audio](src/audio.js) and [input](src/main.js) consume it.
- [Balance report](docs/balance.md) includes seeded results, limitations, tuning commands and a human playtest outline.
- [Art and prompts](docs/artwork.md) lists the 12 game images and their generation inputs. The original portraits and reference uploads remain in the repository.
- Lilita One, Nunito and Bangers are bundled locally. Their licenses are in [assets/fonts](assets/fonts) and included in the portable copy.
