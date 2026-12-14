---
name: eos-integration
description: >
  Integrate Epic Online Services into an Unreal Engine 5 game for the Epic Games
  Store: Dev Portal product, sandboxes, deployments and client policies, the
  Online Subsystem EOS plugin and DefaultEngine.ini, launcher exchange-code
  login, Dev Auth Tool testing, achievements and stats, crossplay sessions, P2P,
  free Anti-Cheat, and DLC ownership checks.
triggers:
  - 'Epic Online Services'
  - 'EOS Unreal'
  - 'Epic achievements'
  - 'crossplay Epic'
  - 'Online Subsystem EOS'
  - 'EOS login exchange code'
---

# EOS Integration

Facts from dev.epicgames.com on 2026-12-14. EOS changes often; confirm on the
page for your engine version before shipping.

## Do you need it?

The store does not require EOS. You need something like it when:

- the game has **online multiplayer**: the store requires crossplay across all
  PC storefronts, and EOS sessions with "Use Crossplay Sessions" is the
  Epic-native way;
- the game has **achievements** elsewhere (5 or more): EGS achievements are
  required, and they are EOS achievements;
- the game sells **DLC** and must check ownership.

A single-player game with no achievements can ship without it.

## 1. Dev Portal objects

- Product, then sandboxes (a public one plus private Dev and Stage; on an
  Epic-managed product, Dev and Stage appear after the achievements onboarding
  steps), then a deployment per sandbox. Player data lives per deployment.
- Product Settings tabs: SDK Download & Credentials, Sandboxes, Identity
  Providers, Clients, Player Groups (testers for private sandboxes: up to 20
  groups, 500 users each).
- **Client policies:** `GameClient` (shipped in the game),
  `GameClient /w UnlockAchievements` (needed to unlock achievements),
  `Peer2Peer`, `TrustedServer`, or custom.
- **Secrets:** shipping a GameClient's ClientId and ClientSecret inside the game
  is the normal setup; treat the client as untrusted. **Never ship credentials
  of a TrustedServer client.** The Client Encryption Key is a 64-character hex
  string you choose; if you use Player or Title Storage, keep it private.

Record product, sandbox, deployment and artifact ids per environment in
`release/epic.json`; ids are not secrets.

## 2. Unreal setup

Epic: the newer Online Services (EOS) plugins are "not tested in production", so
**ship on Online Subsystem EOS**.

1. Edit > Plugins: enable **Online Subsystem EOS** (it enables EOS Plus, EOS
   Shared, EOS Voice Chat). EOS Plus is not needed when shipping only on EGS.
2. Project Settings > Plugins > Online Subsystem EOS: add an artifact with
   Artifact Name (must match the store artifact), Client ID, Client Secret,
   Product ID, Sandbox ID, Deployment ID, Client Encryption Key.
3. `DefaultEngine.ini`:

```ini
[OnlineSubsystem]
DefaultPlatformService=EOS

[OnlineSubsystemEOS]
bEnabled=true

[/Script/Engine.Engine]
!NetDriverDefinitions=ClearArray
+NetDriverDefinitions=(DefName="GameNetDriver",DriverClassName="/Script/SocketSubsystemEOS.NetDriverEOSBase",DriverClassNameFallback="/Script/OnlineSubsystemUtils.IpNetDriver")
```

- Login flags: `bUseEAS` (Epic Account Services: friends, presence, overlay) and
  `bUseEOSConnect` (game services: achievements, stats, sessions). Most EGS
  games enable both.
- Multiplayer: enable **Use Crossplay Sessions**; optionally
  `[/Script/SocketSubsystemEOS.NetDriverEOSBase] bIsUsingP2PSockets=true`.
- Overlay options: Enable Overlay, Enable Social Overlay.
- On EGS the launcher always passes `-epicapp`, and Default Artifact Name is
  ignored. Lookup order: `-EOSArtifactNameOverride`, `-EpicApp`, then the
  default. Since UE 5.5, `-epicsandboxid` and `-epicdeploymentid` from the
  command line always win.

## 3. Login

- **From the Epic launcher (shipping):** the launcher passes
  `-AUTH_TYPE=exchangecode`, `-AUTH_PASSWORD=<exchange code>`, `-epicapp`,
  `-epicsandboxid` and `-epicdeploymentid`. Log in with the Exchange Code
  credential type; never log or persist the code.
- **Outside the launcher:** Account Portal, with persistent auth for the next
  start.
- **Development:** run the Dev Auth Tool (EOS SDK `SDK/Tools`), log in once,
  name the credential, then launch with:

  ```bash
  -AUTH_TYPE="developer" -AUTH_LOGIN="localhost:<port>" -AUTH_PASSWORD="<credential name>"
  ```

- Steam accounts: external auth through EOS Plus.

## 4. Achievements and stats

1. Create a client with the `GameClient /w UnlockAchievements` policy.
2. Define stats first, then achievements (Epic Online Services > Player & Game
   Data > Achievements), with or without a stat threshold.
3. Limits: 1,000 achievements, 3 stats per achievement, ids up to 256
   characters. Icons PNG/JPG/BMP/static GIF, up to 1024x1024 and 256 KB, 256x256
   recommended.
4. **Use uppercase stat names**: Online Subsystem EOS uppercases them.
5. Test in the Dev sandbox (stats must be in that sandbox's deployment). Reset
   through Player Lookup. Achievements pushed to Stage cannot be deleted, so
   finalise ids before pushing.
6. Add a bot-playtest assertion that each achievement unlocks on its intended
   path and not before.

## 5. Multiplayer

- Sessions: set the bucket id attribute (`OSSEOS_BUCKET_ID_ATTRIBUTE_KEY`) on
  create, and search with the same bucket.
- P2P relay control: allow relays (default), no relays, or force relays. Relays
  need UDP.
- **Anti-Cheat is free** (paid enterprise extras exist). It is not DRM and does
  not help offline or solo play. Its client policy needs a signed agreement.

## 6. DLC ownership

Use `EOS_Ecom_QueryOwnership` for durable items such as DLC; `QueryEntitlements`
is for consumables only. For a backend, verify an ownership token
(`EOS_Ecom_QueryOwnershipToken`) server-side.

## Never

- Ship TrustedServer credentials or put the Encryption Key in a public repo when
  using Player or Title Storage.
- Log the exchange code, auth tokens or account ids at info level.
- Push achievements to Stage before their ids are final.

## Related

`unreal-game-builder`, `multiplayer-game-networking`,
`epic-games-store-publisher`, `workflow-epic-games-store-release`.
