---
name: game-hardening
description:
  Measure every budget in budgets.json on the reference device and record the
  source, fix what breaks them, and run the save-integrity, input,
  accessibility, localisation and crash passes before release. Used by /harden.
---

# Hardening

## Budgets

For each budget, measure on the reference device in budgets.json, with a release
build, and write `measured` and `source` (the command, profiler capture or
file). A number from a dev build or the builder's fast machine is not a
measurement.

- **Frame rate:** p5 fps (the slow frames), not the average, over a scripted run
  of the heaviest scene. Use the bot to drive it.
- **Load:** cold start to first input accepted.
- **Size:** the artifact the player downloads.
- **Memory:** peak during the heaviest scene.

Over budget: profile, fix the biggest cost, re-measure. For Unreal, follow
`unreal-performance-optimization` (traces, PSO caches, scalability, package
size). Common wins: texture compression and atlases, object pooling, fewer draw
calls, streaming instead of preloading, audio as compressed streams.

## Passes

1. **Save integrity:** save, kill the process mid-save, reload. Load saves from
   the previous public build. Corrupt a save file and confirm the game recovers
   without losing other slots.
2. **Input:** every action works with each input in game.md; rebinding if
   promised; pause on focus loss and on controller disconnect.
3. **Accessibility floor:** text scale, colour-blind-safe signals (never colour
   alone), subtitles for speech, reduced motion option, no flashing above safe
   thresholds, remappable controls where the platform expects them.
4. **Localisation readiness** if any non-English market is in scope: no text in
   images, strings in tables, layouts tolerate 30% longer text.
5. **Crashes:** error reporting reaches a named person. Run the seed suite in
   the release build.

Record each pass in `release/hardening.md` with the evidence path. Finish with
the build gate.
