---
name: game-brief
description:
  Turn a raw game ask (an idea, a pitch, reference links, a learning topic, a
  client request) into games/<slug>/game.md with the ask in the asker's words,
  player, platform, budget, sourced known facts, references and unknowns. Used
  by /brief.
---

# Game brief

The brief records what is known before anyone designs. It stops two failures:
designing for a platform nobody asked for, and a scope that does not fit the
hours.

## Steps

1. Create `games/<slug>/` and copy `${CLAUDE_PLUGIN_ROOT}/templates/game.md`
   into it.
2. **The ask.** Quote the asker. If they said "like Vampire Survivors but about
   chemistry", keep that sentence. Do not upgrade it into a pitch.
3. **Player and platform.** Fill only from what was said or shown. A missing
   platform is an unknown, not a guess. Platform changes everything downstream:
   a Douyin or WeChat mini game needs a Chinese entity and has a small package
   budget; a Steam game needs controller support; a web portal needs a fast
   first load.
4. **Budget.** Hours per week, calendar window and money (assets, tools, model
   usage). Split the hours into phase budgets. A first-time solo project gets
   most of its hours in prototype and build, not concept.
5. **Known facts.** One line each, with its source (`asker, chat 2026-12-14`,
   `reference video at 0:42`). Numbers keep the asker's units.
6. **References.** For each game, video or repo the asker gave, write what they
   liked about it. A reference is evidence of taste. Never plan to copy a
   specific game's name, characters, art, music or levels.
7. **Unknowns.** Everything the concept step would need and does not have. Ask
   the asker at most three questions now: the ones that change platform, scope
   or audience. Record the rest.

## Learning games

If the ask is "a game that teaches X", write in Known facts what the player must
be able to do after playing. The rules of the game must need that skill to win;
a quiz with a game skin fails this. Concept scoring checks it under
`loop_depth`.

## Done when

`game.md` has no TODO in The ask, Player and platform, and Budget. Unknowns may
remain. Next: `/gamedev-playbook:concept`.
