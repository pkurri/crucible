---
name: epic-games-store-publisher
description: >
  Epic Games Store publishing reference: Developer Portal organisation and
  product setup, fees and revenue share, trader, tax and payout verification,
  Dev/Stage/Live sandboxes, store page media specs, pricing and ratings rules,
  crossplay and achievement requirements, and BuildPatchTool for uploading,
  listing and labelling binaries. Read by the Epic release workflow.
triggers:
  - 'Epic Games Store'
  - 'publish on Epic'
  - 'BuildPatchTool'
  - 'Epic Developer Portal'
  - 'upload build to Epic'
  - 'EGS store page'
---

# Epic Games Store Publisher

Facts read from dev.epicgames.com/docs on 2026-12-14. Fees, shares and rules
change; re-check the linked section before acting on a number.

## Accounts and money (one-time, slow)

- Portal: `https://dev.epicgames.com/portal`. Epic account, then an
  organisation, then a product. Publishers must be 18 or older.
- Accept the Epic Games Store Distribution agreement, pay the submission fee,
  fill the preliminary questionnaire. Onboarding can take up to 10 business
  days.
- **Fee:** USD 100 (or local equivalent plus taxes) per product, non-refundable,
  recouped once the product earns USD 1,000.
- **Revenue share:** 100% to the developer on the first USD 1M net revenue per
  product per calendar year, then 88/12 (in effect since 2025-06-01).
- **Trader verification:** trader status, phone, then an ID document. Status
  "Undeclared" blocks EU sales.
- **Tax and payout:** tax profile (W-9 or W-8BEN) and a Hyperwallet account. Can
  take over two weeks; **you cannot submit for review until it is done.** Start
  this on day one of the project, not at release.

The agent never enters identity, tax, bank or payment details. The person does
these in the portal.

## Product setup

- **Sandboxes:** Dev, Stage, Live. Items move Draft, Ready for Stage, Push to
  Stage, Submit for Review, Ready for Live, Push to Live.
- **What to configure:** Artifacts and Binaries, Store settings, Offers (price
  and dates), Pages.
- **Platforms:** Windows and macOS. Linux distribution was not found.
- **Ratings:** IARC questionnaire is free in the portal. Required for Australia,
  Brazil, Germany, Indonesia, Russia, Saudi Arabia, Taiwan; South Korea needs
  GRAC. Unrated means treated as the highest maturity.
- **Pricing:** pick a price tier, Epic fills regional prices. No price change
  within 30 days of launch or more than once per 30 days. Free in one region
  means free everywhere.

## Store page media

| Asset             | Spec                                                  |
| ----------------- | ----------------------------------------------------- |
| Logo              | 960x540 PNG, max 1 MB                                 |
| Offer images      | landscape 2560x1440, portrait 1200x1600               |
| Carousel video    | 1920x1080 MP4, up to 300 MB, 30 or 60 fps, AAC 48 kHz |
| Carousel images   | 1920x1080, max 4 MB                                   |
| Social preview    | 1200x1200                                             |
| Short description | max 280 characters                                    |
| About section     | up to 10,000 characters or 30 images                  |
| Genres            | up to 3                                               |

Every image and clip comes from the real build and has a row in the asset
ledger.

## Requirements that change the design

- **Crossplay:** games with online multiplayer must support crossplay across all
  PC storefronts (any solution, EOS or not). A crossplay build goes to Epic 4
  weeks before launch. Demos and betas are exempt.
- **Achievements:** required if the game has achievements on another PC store
  (fewer than 5 exempt).
- **Not allowed:** non-games, VR-only, mod kits, bundles, hardware-only input
  without keyboard and mouse.
- **Needs Epic's approval** (Advanced Item Config): anti-tamper such as Denuvo,
  your own launcher, updating outside the store.
- EOS and Epic account login are recommended, not required.

## BuildPatchTool (BPT 1.8.8)

- Download from the portal (Artifacts and Binaries, "Download build patch
  tool"). A GUI front end, BuildPatch Tool Interface, also exists.
- Credentials: Product Settings, "BPT credentials" tab (Owner, Admin or Store
  role). SDK credentials do not work. Artifact ID: Artifacts and Binaries, the
  artifact, Edit Details.
- Keep the client secret in an environment variable and pass its **name** with
  `-ClientSecretEnvVar`. Never write the secret into a file, a command line or a
  log.

Upload:

```bash
BuildPatchTool -mode=UploadBinary \
  -OrganizationId="$EGS_ORG_ID" -ProductId="$EGS_PRODUCT_ID" \
  -ArtifactId="$EGS_ARTIFACT_ID" -ClientId="$EGS_BPT_CLIENT_ID" \
  -ClientSecretEnvVar="EGS_BPT_CLIENT_SECRET" \
  -BuildRoot="<packaged build folder>" -BuildVersion="<unique version>" \
  -AppLaunch="<exe path relative to BuildRoot>" -AppArgs=""
```

- `BuildVersion`: 1-100 characters from `a-zA-Z0-9.+-_`, unique per artifact
  across all platforms. Use `<semver>-<platform>-<commit>`.
- Mac: `-AppLaunch="Game.app/Contents/MacOS/Game"`. DLC: `-AppLaunch=""`.
- Optional: `-CloudDir`, `-FileIgnoreList`, `-PrereqIds`, `-PrereqPath`,
  `-PrereqArgs`, `-MetadataOutput`. Run any mode with `-help`.

### Generate commands instead of typing them

`scripts/bpt-command.mjs` builds the BPT command from `release/epic.json` (copy
`scripts/epic.example.json`) and refuses a bad config before anything runs: a
secret value in the file, a BuildVersion that is malformed or already used, a
missing build folder, or an `AppLaunch` that is not inside it. It prints the
command; it never runs it.

```bash
node skills/epic-games-store-publisher/scripts/bpt-command.mjs release/epic.json upload --used release/uploaded-versions.txt
node skills/epic-games-store-publisher/scripts/bpt-command.mjs release/epic.json list
```

Append each uploaded BuildVersion to `release/uploaded-versions.txt`. Before a
release, also run
`-mode=BinaryDeltaOptimise -BuildVersionA=<live> -BuildVersionB=<next>` several
days ahead, as Epic advises, to shrink the patch players download.

Other modes: `ListBinaries` (`-OnlyLabeled -Num -OutputFile`), `LabelBinary` /
`UnlabelBinary`
(`-BuildVersion -Label=Live|Archive -Platform=Windows|Win32|Mac`, optional
`-SandboxId`), `DeleteBinary`, `CopyBinary`, `DiffBinaries`,
`GetBinaryMetadata`.

- **Self-service organisations cannot label with BPT.** Set the platform and the
  active binary in the portal; that applies the Live label.
- Unlabelled binaries are deleted after about 7 days.

## Review and release

- Release Management, Stage tab, Submit for Review. Can be rescinded until
  review starts. Published targets: final review 3-5 business days, build
  testing 2-3, multiplayer 3-5.
- Release: Push to Live, now or scheduled.
- **Patches:** a Bugfix update can go live without review (Make live update,
  upload, Set as active binary, Bugfix). Minor, Major and Expansion updates are
  reviewed; Major and Expansion need content notes or a new IARC rating.
  Changing platforms forces a review.
- **Rollback:** no documented procedure. Keep the previous binary uploaded and
  labelled Archive so it can be set active again; confirm with Epic support
  before relying on it.

## Related

`workflow-epic-games-store-release`, `unreal-game-builder`.
