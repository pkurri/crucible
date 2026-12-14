---
description:
  Take a game from packaged build to live on the Epic Games Store, stopping
  before every upload, submission and publish for a person to perform
argument-hint: [game path or build folder]
---

Load the `workflow-epic-games-store-release` skill
(`skills/workflow-epic-games-store-release/SKILL.md`) and follow it for:
$ARGUMENTS

Delegate the preparation to the `epic-store-release-manager` agent. Never run an
upload, label, submit, push or publish action unless the person asks for that
exact action in this conversation.
