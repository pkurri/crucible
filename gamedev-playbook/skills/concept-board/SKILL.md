---
name: concept-board
description:
  Generate 3-6 game concepts from game.md, record evidence, score each on fun
  potential and buildability with a fixed evidence-cited rubric, render
  concept/board.md with the quadrant ranking and open questions, and stop for a
  person's approval. Used by /concept.
---

# Concept board

A concept is placed by evidence, not by enthusiasm. The board makes the choice
explainable and makes the person, not the agent, approve it.

## Step 1: evidence

Write `concept/evidence.jsonl`, one object per line:

```json
{
  "id": "E-1",
  "type": "fact|taste|constraint|market|tech",
  "quote": "...",
  "source": "game.md#L12"
}
```

Seed it from every known fact, reference and constraint in `game.md`. Add market
or tech evidence only with a URL or a command output you ran. A tech claim such
as "Godot 4.4+ has Jolt built in" needs its source.

## Step 2: concepts

Write 3 to 6 concepts. Each has a `hook` (one sentence a stranger would repeat)
and a `first_slice`: the smallest playable thing that tests the hook, buildable
in about 15% of the hours budget. Include the asker's own idea as a concept even
if you expect it to score low; the board must show why.

Concepts must be original. Genre, mechanics and mood can come from references.
Names, characters, art, music and levels of a specific existing game cannot.

## Step 3: score

Copy the shape of `${CLAUDE_PLUGIN_ROOT}/templates/concepts.json`. Score 1-5,
each score citing evidence ids. **Omit a criterion when there is no evidence**;
the script turns it into an open question. Never fill a gap with 3.

Fun potential:

- `hook`: is the one-sentence idea something the stated player wants?
- `loop_depth`: does the core loop give decisions that stay interesting after
  ten repeats? For learning games, does winning need the skill?
- `audience_fit`: session length, input and difficulty match the player.
- `differentiation`: what the player gets here that their current games lack.

Buildability (for the first slice and the shipped scope, inside the budget):

- `scope_fit`: content volume against hours. Open worlds, MMOs, narrative with
  branching and hand-made levels score low for small teams.
- `engine_fit`: the chosen or likely engine does this natively or with a
  maintained addon.
- `asset_load`: how much art and audio is needed before it is playable, and
  whether licensed or generated assets cover it.
- `tech_risk`: multiplayer, physics-heavy, procedural or AI-driven systems.
- `testability`: can a headless bot play it and measure progress?
- `platform_fit`: package size, input and store rules of the target platform.

Anchors: 5 strong stated evidence, 3 mixed, 1 evidence against.

## Step 4: render and stop

Run `node "${CLAUDE_PLUGIN_ROOT}/scripts/score_concepts.mjs" games/<slug>`. Fix
every validation problem it prints and run it again. Quadrants: **Make it** (fun
and buildable), **Big bet** (fun, hard: prove the risky part first), **Filler**
(easy, not fun: avoid), **Pass**.

Fill `recommendation`: `make_first`, `not_now`, and `prove` (the one risk the
prototype must answer). Then stop. Never tick the boxes or set approval.
Changing `concepts.json` later resets the gate by hash.
