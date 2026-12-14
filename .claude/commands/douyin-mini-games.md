---
name: douyin-mini-games
description: >
  Plan and ship a Douyin (TikTok China) mini game - engine routes (HTML5, Cocos
  Creator, Unity), monetisation (in-app ads, virtual payments, hybrid), and the
  entity, filing, ISBN, real-name and review requirements that decide whether a
  non-Chinese team can launch at all.
triggers:
  - 'Douyin mini game'
  - 'TikTok mini game China'
  - 'China mini game launch'
  - 'Cocos mini game'
  - 'WeChat or Douyin game'
---

# Douyin Mini Games

Source: AppInChina, "The Complete Guide to Douyin Mini Games" (updated
2026-08-05). Rules change; confirm against Douyin's developer documentation and
a local partner before committing budget.

## Decide first: can you launch?

These are needed before release, and most before development spend makes sense:

- A Mainland China operating entity with entity and corporate verification.
  Foreign companies need their own Chinese entity or a publishing partner.
- A software copyright certificate per game.
- Douyin mini game filing (skipped if the game already has an ISBN).
- ICP approval for every game.
- A game ISBN before virtual payments can be turned on. Ad-only games can use
  the no-ISBN route.
- Real-name verification and anti-addiction integration.
- HTTPS/WSS domains on the allow-list.
- Submission materials in Chinese.

The guide puts total cost at tens of thousands to several hundred thousand CNY.
Put the route (own entity, partner, or not now) in the game brief before concept
work.

## Engine routes

| Starting point     | Route                             |
| ------------------ | --------------------------------- |
| HTML5 game         | usually high conversion potential |
| Cocos Creator      | usually high conversion potential |
| Unity              | possible and officially supported |
| Native iOS/Android | needs redevelopment               |

The runtime has tighter package, runtime and memory limits than a mobile app.
The guide gives no numbers; get the current limits from Douyin's docs and put
them in the game's budgets before building.

## Monetisation

- In-app advertising: rewarded video, banner, interstitial. Forced or misleading
  ads are prohibited.
- In-app purchases through virtual payments (needs the ISBN).
- Hybrid, plus branded games and creator partnerships.

Design rewarded ads into the loop (a choice the player makes), not as
interruptions.

## Release flow

Test version, then formal review, then staged or full release. First-release QA
regression takes about 1-3 working days, not counting the filings.

## Related

`workflow-gamedev-playbook` (release-targets), `game-engine-helper`,
`agency--marketing--marketing-douyin-strategist`,
`agency--marketing--marketing-china-market-localization-strategist`.
