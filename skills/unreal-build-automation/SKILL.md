---
name: unreal-build-automation
description: >
  Automate an Unreal Engine 5 pipeline from commit to an Epic Games Store
  upload: BuildCookRun and BuildGraph commands, Turnkey SDK setup, shared
  derived data cache, a self-hosted CI runner layout, test and bot-playtest
  stages, artifact naming, and a gated BuildPatchTool upload stage that never
  exposes the client secret.
triggers:
  - 'Unreal CI'
  - 'BuildGraph'
  - 'automate Unreal builds'
  - 'Unreal GitHub Actions'
  - 'build and upload to Epic automatically'
---

# Unreal Build Automation

Epic documents BuildGraph, Turnkey, Horde and Zen DDC; it does not document a
GitHub Actions setup. The CI layout below is this skill's recommendation, marked
as such. Commands are cited.

## Commands

- **Package** (`RunUAT.sh` on Mac and Linux):

  ```bash
  Engine/Build/BatchFiles/RunUAT.bat BuildCookRun -project=<abs>.uproject -clientconfig=Shipping
  ```

  Epic's page shows only `-project` and `-clientconfig`; get the full flag list
  from `RunUAT BuildCookRun -help` on your engine and pin the exact command in
  the repo (`Build/package.ps1` or similar).
  [Build operations](https://dev.epicgames.com/documentation/en-us/unreal-engine/build-operations-cooking-packaging-deploying-and-running-projects-in-unreal-engine)

- **BuildGraph** for multi-step graphs:
  `RunUAT.bat BuildGraph -Script=<xml> -Target="<node>" -Set:<Prop>=<Value>`;
  `-ListOnly` prints the plan, `-SingleNode=` runs one node,
  `-SharedStorageDir=` with `-WriteToSharedStorage` passes outputs between
  machines.
  [BuildGraph](https://dev.epicgames.com/documentation/en-us/unreal-engine/how-to-use-buildgraph-for-unreal-engine)
- **SDKs:** `RunUAT.bat turnkey -command=InstallSdk -platform=<P>`; Epic prefers
  AutoSDK on build machines.
  [Turnkey](https://dev.epicgames.com/documentation/en-us/unreal-engine/using-the-turnkey-commandline-for-unreal-engine)
- **Tests** (see `unreal-game-builder`):

  ```bash
  UnrealEditor-Cmd <Project>.uproject -ExecCmds="Automation RunTest MyGame;Quit" -ReportExportPath=<dir>
  ```

## Shared derived data cache

Zen is the default local DDC from UE 5.4. A shared Zen server has no
authentication: run it only on a trusted network, never on the internet. Without
a shared DDC, every clean CI build recompiles shaders.
[Zen shared DDC](https://dev.epicgames.com/documentation/en-us/unreal-engine/set-up-zen-storage-server-as-shared-ddc-for-unreal-engine)

## Horde

Epic's build farm uses BuildGraph and needs Perforce with UE 5.4+; Git is not
supported. Worth it for teams already on Perforce; otherwise use the layout
below.
[Horde](https://dev.epicgames.com/documentation/en-us/unreal-engine/horde-build-automation-for-unreal-engine)

## Recommended CI layout (this skill's recommendation)

Hosted CI runners are too small for Unreal; use a **self-hosted Windows runner**
with the engine installed at a fixed path, Git LFS, enough disk for the DDC, and
no secrets on disk.

Stages, each failing the pipeline on a non-zero exit:

1. **Compile** editor and game targets.
2. **Test:** automation tests, then the bot playtest with the committed seeds.
   Upload reports as artifacts.
3. **Package** Shipping with the pinned command; archive to `Build/<Platform>/`;
   record size and checksum.
4. **Budget check:** fail if size or measured budgets regress past
   `budgets.json` (`node <gamedev-playbook>/scripts/gate.mjs build <game>` when
   using the playbook).
5. **Upload (manual approval):** a protected environment that a person approves.
   It sets `EGS_BPT_CLIENT_SECRET` from the CI secret store, generates the
   command with the `bpt-command.mjs` script in `epic-games-store-publisher`
   (mode `upload`), runs it, then `ListBinaries`. Never on every push.

Name builds `<semver>-<platform>-<short sha>` so BuildVersion is unique and
traceable to a commit.

## Licensing

Engine container images (`ghcr.io/epicgames/unreal-engine`) need a GitHub
account linked to Epic, and distributing development images is governed by the
Unreal EULA. Keep images private.
[Containers](https://dev.epicgames.com/documentation/en-us/unreal-engine/overview-of-containers-in-unreal-engine)

## Never

- Store the BPT secret in the repo, a runner disk, or a log line.
- Auto-upload or auto-label from an unreviewed branch.
- Expose the shared DDC to the internet.

## Related

`unreal-game-builder`, `unreal-performance-optimization`,
`epic-games-store-publisher`, `workflow-epic-games-store-release`,
`ci-cd-orchestrator`.
