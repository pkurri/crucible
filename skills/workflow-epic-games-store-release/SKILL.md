---
name: workflow-epic-games-store-release
description: >
  End-to-end pipeline from an Unreal (or any Windows/macOS) game to live on the
  Epic Games Store: account and payout preflight, requirements check, Shipping
  build and smoke test, BuildPatchTool upload, store page and offer, ratings,
  review submission, launch and patches. Every one-way portal action is prepared
  by the agent and performed by a person.
triggers:
  - 'release on Epic Games Store'
  - 'ship to EGS'
  - 'Epic store launch'
  - 'patch an Epic build'
  - 'upload and submit to Epic'
---

# Epic Games Store Release Pipeline

Built on [epic-games-store-publisher](../epic-games-store-publisher/SKILL.md)
(facts and commands), [unreal-game-builder](../unreal-game-builder/SKILL.md)
(build and test) and the
[epic-store-release-manager](../../agents/epic-store-release-manager.md) agent.
Inside the `gamedev-playbook` this is the Epic target of `/ship`.

## Who does what

| Agent prepares and checks                  | Person performs                        |
| ------------------------------------------ | -------------------------------------- |
| build, smoke test, version, checksums      | sign in to the portal                  |
| the exact BPT command with env-var names   | set the secret env var, run the upload |
| store text, media list, IARC answers draft | paste and submit forms, pay the fee    |
| review checklist and evidence              | Submit for Review, Push to Live        |

## Companion skills

- `eos-integration`: achievements, crossplay sessions, launcher login, DLC
  ownership.
- `unreal-performance-optimization`: budgets, shader stutter, package and patch
  size.
- `unreal-build-automation`: the CI pipeline that produces the build and
  prepares the upload.
- `epic-store-growth`: Coming Soon page, wishlists, launch pricing and the
  discount calendar.

## Phase 0: Preflight (start weeks before release)

1. Organisation exists, distribution agreement accepted, fee paid.
2. Trader verification done, tax profile and Hyperwallet payout active. This
   blocks review submission and can take over two weeks.
3. BPT credentials created for the product; the secret lives in a password
   manager and is loaded into `EGS_BPT_CLIENT_SECRET` only for the upload shell.
   Confirm no credential file is tracked in git.
4. Record org, product, artifact and sandbox ids in `release/epic.md` (ids are
   not secrets; the client secret is).

## Phase 1: Requirements check

From the game itself, not from the plan:

- Online multiplayer: crossplay with every PC storefront it ships on, and a
  crossplay build ready 4 weeks before launch.
- Achievements on another PC store (5 or more): matching EGS achievements.
- Anti-tamper, own launcher or out-of-store updates: Advanced Item Config
  requested from Epic.
- Not a VR-only product, mod kit, bundle or non-game.

A failing item stops the pipeline until it is fixed or the plan changes.

Months before launch, publish the Coming Soon page and start the launch calendar
(`epic-store-growth`). At least one week before launch the product needs a
Specific date and a binary.

## Phase 2: Build

1. Shipping build from a clean checkout of the release commit (see
   `unreal-game-builder`). Record the exact command.
2. Run the automation suite and the bot playtest on that commit; paste the
   summary.
3. Launch the packaged game on a clean Windows machine or VM: first launch, new
   game, save, quit, reload, uninstall leftovers.
4. For a patch, run `BinaryDeltaOptimise` against the live build several days
   before release (`unreal-performance-optimization`).
5. Choose `BuildVersion` = `<semver>-win64-<short commit>`; check with
   `ListBinaries` that it is unused.

## Phase 3: Upload

1. Write the full `UploadBinary` command into `release/epic.md` with
   `-ClientSecretEnvVar` and the build path. Show it to the person.
2. The person runs it (or approves running it in this session after setting the
   env var themselves). Capture the tool's output in `release/epic.md`.
3. Run `ListBinaries` to confirm the build is there.
4. Self-service organisation: the person sets platform and active binary in
   Artifacts and Binaries. Otherwise prepare the `LabelBinary` command.
   Unlabelled binaries are deleted after about 7 days.

## Phase 4: Store presence

1. Draft store text: name, short description (280 characters max), about
   section, up to 3 genres, system requirements matching the device the budgets
   were measured on.
2. Media from the release build at the specs in `epic-games-store-publisher`.
   Each file in the asset ledger.
3. Offer: price tier and release date. Remember the 30-day price lock.
4. IARC answers drafted from what the game contains (violence, language, user
   interaction, purchases). The person submits the questionnaire.

## Phase 5: Review and launch

1. Push to Stage, then the person clicks Submit for Review.
2. Budget 3-5 business days for final review. On "issues found", copy the
   findings into `release/epic.md`, fix as slices, rebuild, re-upload with a new
   BuildVersion.
3. On approval the person pushes to Live, now or scheduled.
4. Keep the previous Live binary labelled Archive (do not delete) until the new
   one has been live for a week without a critical issue.

## Phase 6: Patches

- Bugfix (no new content): can go live without review via Make live update,
  upload, Set as active binary, Bugfix.
- Minor, Major, Expansion: reviewed. Major and Expansion need content notes or a
  new IARC rating.
- Every patch: saves from the previous Live build still load (hardening save
  pass), new BuildVersion, release notes from the merged slices.

## Never

- Type or store the BPT client secret, card, bank, tax or identity details.
- Click Submit for Review, Push to Live, Make live update or Delete Binary.
- Reuse a BuildVersion or delete the previous Live binary on launch day.
