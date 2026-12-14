---
name: live-ops
description:
  After release, turn crash reports, reviews and telemetry into reproduced,
  seeded problems, fix them as slices, and plan patches without breaking saves.
  Used by /liveops.
---

# Live ops

## Intake

For each signal (crash log, store review export, analytics file), group by
cause. Count each group. Rank by players affected, not by how loud the report
is.

## Reproduce first

A problem is real when it reproduces: a seed and input sequence, or a save file,
that causes it in the current build. Add it to `playtest/seeds.txt` or
`playtest/saves/`. A problem that will not reproduce stays in the log with what
was tried.

## Fix

Each fix is a slice (`vertical-slice`) whose failing test or seed is the
reproduction. Patches never break saves from the previous public build; the
hardening save pass runs every patch.

## Patch plan

Write `release/patch-<version>.md`: problems fixed with their counts, the
evidence that each is fixed, balance changes with the data behind them, and the
rollback path. Then /ship again.

## Tuning from data

Change a balance number only with data from more than one player cohort. Record
the before and after in design.md Decisions.
