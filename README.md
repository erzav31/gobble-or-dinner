[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/erzav31/gobble-or-dinner/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/erzav31/gobble-or-dinner/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble or Dinner — 3 stages, 6 missions, 3 bosses, 18 upgrades

A turkey escape game for [make.fun's turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01).
You are Tom the turkey. Thanksgiving is coming, Farmer Hank wants you on the table —
run the farmyard, sneak the barn, and break out of the kitchen before the oven and the
carving knife catch you.

## How to play

- **Move:** WASD / arrow keys, or click-to-move with the mouse. **Sprint:** hold Shift (drains stamina).
- **Hide:** press E (or click a haystack) to duck into hay — the farmer loses your scent.
- **Dash:** Space for a short feather-burst dash (brief invulnerability).
- **Goal per stage:** eat the corn, finish the mission checklist, then reach the glowing exit gate.
- **3 stages:** 1 Farmyard (Farmer Hank), 2 Barn (Rex the dog), 3 Kitchen (Chef Brutus + the Oven).
- **6 missions:** corn hoard, free the hens, steal the gravy boat, dodge 20 knives, outrun the farmer for 30 s, reach the smokehouse.
- **3 bosses:** each stage ends with a boss chase — outrun Hank, outsmart Rex, and dodge Brutus's knife storm + the oven's heat waves.
- **18 upgrades:** spend corn-coins between stages on speed, stamina, feathers, decoys, and more.
- **Lives:** 3 hearts. Knives, the oven, and a caught-by-the-farmer cost one. Score, distance, combo, and a minimap are always on the HUD.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

The game is plain static files under `game/` — no network requests, no build step.
`main.ts` (Node 22, standard library only) copies `game/` + `screenshots/` to `/output`
and writes `/output/dossier.json` with the kit's vendored library.

## Screenshots

`1-kitchen-boss.jpg` is the cover: the stage-3 boss fight at full HUD. Then the farmyard
chase, the title screen, and the caught end screen with its final report — all real renders of this game's own code.

## License

MIT — see [LICENSE](LICENSE).
