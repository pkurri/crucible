---
name: release-targets
description:
  Prepare a release for the target in game.md - web portal or itch.io, Steam,
  Epic Games Store, Google Play, App Store, or Douyin and WeChat mini games -
  and fill release/checklist.md. Never uploads or submits. Used by /ship.
---

# Release targets

The agent prepares; the person uploads, submits and publishes.

## Every target

1. Release build from a clean checkout with the command in game.md. Record the
   commit and the artifact's checksum.
2. Copy `${CLAUDE_PLUGIN_ROOT}/templates/release-checklist.md` to
   `release/checklist.md` and fill it with evidence paths.
3. Store text and screenshots come from this build. No feature in the text that
   the build does not have.
4. Content and age questionnaires answered from what the game does, including
   ads, purchases, chat and data collected.

## Per target

- **Web portal or itch.io:** check the portal's size and file-count limits in
  its current docs; serve compressed assets; test in the browsers in game.md.
- **Steam:** controller support level stated honestly; minimum spec matches the
  reference device the budgets were measured on.
- **Epic Games Store:** use the `workflow-epic-games-store-release` skill and
  the `epic-store-release-manager` agent. Build upload and binary labelling are
  prepared as commands for the person to run.
- **Google Play:** use the `workflow-play-store-release` skill and the
  `play-store-release-manager` agent.
- **App Store:** use the `workflow-app-store-release` skill and the
  `app-store-release-manager` agent.
- **Douyin mini game:** use the `douyin-mini-games` skill. It needs a Mainland
  China entity or a publishing partner, filings and real-name verification; plan
  these before the build, not at release.

Finish with the ship gate. The person ticks the checklist, sets approval and
publishes.
