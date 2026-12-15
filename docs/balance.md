# Tuning and playtests

The three difficulty settings share the same layouts, costs, enemy abilities and wave schedules. Each room has its own starting budget and health multiplier. These runs check that each stage can be won, that weak coverage can cost a run and that the bell matters.

## Results

The initial 4,180 simulated attempts used the checked-in engine. A win means one stage or all 100 waves of the fair. The counts measure these scripts only. Human difficulty, pacing and enjoyment still need player feedback.

| Difficulty | Campaign wins | Win rate | Fair wins | Win rate |
| --- | ---: | ---: | ---: | ---: |
| Relaxed | 1,211/1,250 | 96.9% | 60/60 | 100.0% |
| Classic | 935/1,250 | 74.8% | 49/60 | 81.7% |
| Committee | 469/1,250 | 37.5% | 27/60 | 45.0% |

### Campaign

Each cell is wins out of 50. The same seeded loadouts were attempted on each difficulty. The Starter line deliberately combines imprecise placement with no bell. The other four crews ring the bell when a guest passes 57% of the route, waiting for the Committee to pass that point if he is present.

#### Relaxed

| Room | Starter | Mixed | Rush | Ranged | Income |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lobby | 50 | 50 | 50 | 50 | 50 |
| Sanctuary | 50 | 50 | 50 | 50 | 50 |
| Fellowship Hall | 50 | 50 | 50 | 50 | 50 |
| Parking Lot | 48 | 50 | 50 | 50 | 50 |
| Youth Lounge | 13 | 50 | 50 | 50 | 50 |

#### Classic

| Room | Starter | Mixed | Rush | Ranged | Income |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lobby | 44 | 46 | 36 | 50 | 50 |
| Sanctuary | 22 | 50 | 49 | 47 | 50 |
| Fellowship Hall | 1 | 45 | 43 | 38 | 48 |
| Parking Lot | 0 | 48 | 40 | 45 | 40 |
| Youth Lounge | 0 | 47 | 25 | 35 | 36 |

#### Committee

| Room | Starter | Mixed | Rush | Ranged | Income |
| --- | ---: | ---: | ---: | ---: | ---: |
| Lobby | 23 | 41 | 17 | 48 | 47 |
| Sanctuary | 3 | 48 | 19 | 36 | 42 |
| Fellowship Hall | 0 | 30 | 12 | 5 | 20 |
| Parking Lot | 0 | 26 | 7 | 13 | 0 |
| Youth Lounge | 0 | 22 | 1 | 6 | 3 |

### Bell timing

An additional 250 Classic attempts used the Mixed script without ringing. They use the same starting seeds. A leak can change earnings and later spending, so the teams can diverge after the first different outcome.

| Room | With bell | Without bell |
| --- | ---: | ---: |
| Lobby | 46/50 | 40/50 |
| Sanctuary | 50/50 | 45/50 |
| Fellowship Hall | 45/50 | 42/50 |
| Parking Lot | 48/50 | 16/50 |
| Youth Lounge | 47/50 | 21/50 |

### Ludicrous Mode

Each crew ran seeds 1–20. Numbers in parentheses count runs without a single leak.

| Difficulty | Mixed | Ranged | Income |
| --- | ---: | ---: | ---: |
| Relaxed | 20 (17) | 20 (20) | 20 (18) |
| Classic | 13 (10) | 18 (16) | 18 (14) |
| Committee | 5 (2) | 11 (4) | 11 (3) |

## What to watch

- **Classic** rewards coverage and support. The Starter crew struggles after the second room. The final boss takes the plate even when the earlier waves were perfect. A retry lets the player try a different order, focus the boss or ring later.
- **Relaxed** gives extra Spirit, slower guests and more cookies. A final boss takes half the full plate, rounded up. In these runs, the last room still caused trouble for teams ignoring support and the bell.
- **Committee** rewards crowd control before buying income. The tested Income opener went 0 for 50 in the Parking Lot. Investing in the Organizer as the third hire can leave the junction undefended. Buying the same volunteers in a different order changed the outcome in the follow-up below.
- **Fair** gives a perk every five waves up to wave 95 and restores one retry at each ten-wave boundary. Attackers can train through level 16. Extra-health groups and races apply pressure between boss waves. The three tested builds all finished the fair on all three difficulties.

## Follow-up on income timing

The third hire in the Income script is the Organizer. In 300 additional Committee attempts the script delayed him until hire four, five or six, keeping the other volunteers in their original order. All 300 cleared wave two. The original third-hire column comes from the first batch. The table shows full stage wins.

| Stage | Third | Fourth | Fifth | Sixth |
| --- | ---: | ---: | ---: | ---: |
| Parking Lot | 0/50 | 16/50 | 14/50 | 21/50 |
| Youth Lounge | 3/50 | 21/50 | 15/50 | 25/50 |

This is why the game suggests covering both entrances before hiring for income. To repeat one cell, use `MAP=parking MODE=committee SAMPLES=50 BUILD=income ORGANIZER_AT=6 node scripts/playtest.mjs`.

## Method

[The simulation](../src/engine.js) advances in 1/30-second steps. The [test player](../tests/player.js) uses the same recruitment, upgrade, perk, bell and start functions as the interface. It buys between waves. It never sells, retries, marks guests or changes its default targeting. It picks specialties and perks with a seeded generator. Repeating an identical input sequence reproduces combat.

| Script | Opening plan |
| --- | --- |
| Starter | Handout, Greeter, Coffee. More variation in placement and no bell. |
| Mixed | Handout, Hype-Man, Coffee, Talker, then support. |
| Rush | Short-range high fives, handshakes and pushes. |
| Ranged | Alternating Handout and Coffee, then Talker and support. |
| Income | Third hire is the Organizer. Try to reinvest his earnings. |

The placement score samples path points every 12 board units, accounts for nearby attackers when placing support, and adds up to 9 points of seeded variation, or 44 for Starter. All seeds start at 1 in each combination. A single seed should never stand in for the whole table.

## Reproduce

Run these from the repository root on Node 20 or newer. Each line prints wins, flawless clears, average cookies, waves cleared and simulated seconds.

```sh
MODE=relaxed,classic,committee SAMPLES=50 BUILD=starter,mixed,rush,ranged,income node scripts/playtest.mjs
MODE=classic SAMPLES=50 BELL=no BUILD=mixed node scripts/playtest.mjs
MAP=ludicrous MODE=relaxed,classic,committee SAMPLES=20 BUILD=mixed,ranged,income node scripts/playtest.mjs
```

Use `MAP=parking BUILD=mixed MODE=classic SAMPLES=1 TRACE=1 npm run balance` for a wave-by-wave record. Run `npm test` after tuning. Then run `npm run test:browser` to replay a winning team through the interface and compare the plate and wallet after every wave. The replay advances the browser frame clock to shorten waits. It uses seed 2, except for the Committee Youth Lounge run which uses seed 7. The separate interaction checks use actual clicks, drags, touches and key presses.

For a human playtest, start a fresh Lobby without explaining the controls. Watch where the player places Handout and when they discover upgrades and the bell. After a loss, ask what they would change. Record the room, difficulty, wave and crew. A player who sees no good response to the last wave is a useful signal even if the scripts can beat it.
