# Ember & the Last Lantern

[![Make the best point and click game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/jesyeth77/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/jesyeth77/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/c/best-point-and-click-game-20261206-2000)

Ember, apprentice to Old Bram, keeper of the Gullrock lighthouse. On the
night of the great storm the lamp goes out. Relight it before dawn, or no
ship finds the shore.

## How to play

Click a hotspot and Ember walks to it, then the action fires. Click an
inventory object, then a hotspot, to use it. The cursor always says what
answers back (Look / Take / Talk / Use).

The chain: talk to Bram (he needs his spectacles) → take the Brass Key from
the hook by the door → open the cabinet → take the Spectacles and the Flint
→ give the Spectacles to Bram → catch fireflies at the round window with the
jar → use Flint and fireflies on the lantern → the lamp relights, dawn
breaks, the ships will see it.

- **M** mutes the storm. **R** plays again after the win. Click a dialogue
  line to skip it. Wrong pairings get a gentle story line, never a dead end.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Static files only, no network requests. All art is drawn in code; all sound
is synthesised with WebAudio. Screenshots are real renders of the game:
`?shot=start|key|fireflies|dawn&seed=1`.

Made for the make.fun bounty
[best-point-and-click-game-20261206-2000](https://make.fun/c/best-point-and-click-game-20261206-2000).
