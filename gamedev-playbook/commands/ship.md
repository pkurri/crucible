---
description: Audit the asset licence ledger, prepare the store or portal release, and stop for a person to approve the release checklist
argument-hint: [game-path] [target]
---

Run the build gate. If it is closed, print the reasons and stop. Load
`asset-ledger` and `release-targets` and follow them for: $ARGUMENTS. Run the
`asset-auditor` subagent before writing release/checklist.md. Never upload,
submit for review or publish. Those are one-way actions the person performs or
explicitly approves in this conversation. Finish with the ship gate output.
