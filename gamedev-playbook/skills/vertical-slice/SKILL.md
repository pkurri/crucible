---
name: vertical-slice
description:
  Build one acceptance criterion end to end in the game repo - slice plan,
  failing test first, minimal implementation, headless playtest, fun-critic and
  asset check, simplify, build-verifier, PR - and stop for a person to merge.
  Used by /build.
---

# Vertical slice

One acceptance criterion per slice, from input to screen to save. A slice is
small enough to review in one sitting.

## Steps

1. **Plan.** Write `slices/<AC-id>/plan.md`: the AC text, the files to touch,
   the test that will fail first, the playtest seeds that cover it, assets
   needed (with ledger rows), and what is out of the slice.
2. **Branch.** `slice/<AC-id>-<short-name>` from the default branch.
3. **Failing test first.** Rules, scoring, state transitions and save data get
   unit tests. Run it and see it fail for the right reason.
4. **Implement** the smallest change that passes. Game rules stay out of
   rendering and UI code so they can be tested headless.
5. **Assets.** Placeholder or ledgered. Every new file gets a row in
   `assets/ledger.csv` in the same commit.
6. **Playtest.** Run the full seed suite (`headless-playtest`). Add a seed that
   exercises the new behaviour.
7. **Review.** Send the diff and PILLARS.md to `fun-critic`. Fix findings that
   break a pillar or non-negotiable; list the rest in the PR.
8. **Simplify** the diff: remove dead code and duplication without changing
   behaviour, then re-run tests and the suite.
9. **Verify.** Run `build-verifier`. Do not open the PR on FAIL. On BLOCKED,
   report the blocked command to the person.
10. **PR.** Title `<AC-id>: <what the player can now do>`. Body: plan link, test
    and suite output, verifier verdict, fun-critic open findings, ledger rows
    added. Stop. A person merges.

## Never

- Change a threshold in playtest/plan.md or budgets.json inside a slice.
- Delete or skip a failing test or seed to get green.
- Add an engine addon or dependency without asking.
