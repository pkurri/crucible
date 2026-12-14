---
name: greybox-prototype
description:
  Build the throwaway greybox that answers the chosen concept's one risky
  question with placeholder shapes and no polish, run it through the bot
  playtest, and hand it to a person for the fun verdict. Used by /prototype.
---

# Greybox prototype

The prototype answers one question: is the core loop fun? Everything else is
out.

## Rules

- Placeholder shapes, colours and stock sounds only. If art is needed to make it
  fun, the loop is not fun yet.
- Build only the first slice from the concept. No menus, no save, no settings,
  no second level.
- Time box: the prototype hours in game.md. At the limit, stop and get the
  verdict on what exists.
- Code may be thrown away. Keep the deterministic seams anyway; the bot needs
  them.
- Tuning values (speed, gravity, timers) live in one data file so the person can
  change them while playing.

## Steps

1. Write `prototype/question.md`: the one question, copied from the board's
   `prove` recommendation.
2. Build the greybox in `prototype/` or a `prototype` branch.
3. Add the simplest bot that plays it (see `headless-playtest`) and run 20
   seeded runs. Paste the literal output into the verdict's Bot result.
4. Ask the `fun-critic` subagent to review the build against PILLARS.md.
   Summarise its findings for the person; do not act on them yet.
5. Write `prototype/verdict.md` from the template with `fun: undecided` and
   stop. Tell the person how to run the build and what to watch for.

The person writes `fun: yes | no | pivot`, What I saw, ticks the boxes and
approves. `no` returns to /concept with what was learned added as evidence.
`pivot` names one change and repeats this skill.
