---
name: epic-store-growth
description: >
  Grow a game on the Epic Games Store before and after launch: Coming Soon page
  timing and wishlists, pre-purchase and pre-register, demos and betas, store
  page conversion (carousel, text, languages, ratings), Dev Portal analytics,
  discount and campaign rules, introductory offers, Epic First Run, and
  post-launch updates. Produces a dated launch calendar that respects every
  rule.
triggers:
  - 'Epic store marketing'
  - 'wishlists on Epic'
  - 'Epic discount rules'
  - 'Epic store page optimization'
  - 'Epic launch plan'
  - 'Epic Mega Sale'
---

# Epic Store Growth

Rules read from dev.epicgames.com/docs/epic-games-store on 2026-12-14. Items
marked [unverified] came from search summaries only. Store rules change; confirm
dates and percentages in the Developer Portal before committing.

## Output: `release/epic-launch-plan.md`

A dated calendar from announcement to the first sale, with each date checked
against the rules below, plus the store page checklist and the metrics to watch.
The person schedules everything in the portal.

## Check the plan

Write the planned launch, intro offer and discounts to
`release/epic-discounts.json` and run:

```bash
node skills/epic-store-growth/scripts/check-discounts.mjs release/epic-discounts.json
```

It reports intro-offer limits, blackouts after launch, the intro offer and price
changes, overlaps, cooldowns, and the 46-days-in-90 limit.

## 1. Before launch

- **Publish the Coming Soon page when you announce the game.** Set the Viewable
  date to the announcement. Page review takes 2 or more days, and a published
  page is web-indexable even before its viewable date.
- A Coming Soon page needs supported platforms, not a binary. **At least one
  week before launch** the product needs a Specific date and a binary.
- Available date: `Specific`, `Estimated` (for example a month) or unknown
  (shows Coming Soon). Non-specific dates need a second review; an Estimated
  date that passes reverts the page to Coming Soon.
- **Wishlists** notify players within 24 hours on Coming Soon to pre-purchase,
  pre-purchase or Coming Soon to Buy Now, and any discount above 10%. Wishlists
  also feed the Top Upcoming Wishlisted collection and algorithmic featuring.
  Every channel (trailer, social, newsletter) should point at the store page.
- **Pre-purchase** (PC, select offers): set up 24 hours to 90 days ahead; the
  date cannot be removed after Stage; the binary is due before pre-purchase
  starts; pre-purchase price equals the launch price; an optional 5-40%
  pre-purchase discount runs until launch. Refundable any time before release.
  Release slipping over 30 days auto-refunds buyers. Preload (up to 120 hours
  before release) is opt-in through support and needs BPT 1.8+ and an encrypted
  build. Free games use **Pre-Register** instead.
- **Demo:** an offer of type Demo with its own artifact; demos cannot be
  discounted. Use it to collect wishlists before launch.
- **Betas:** Closed or Open Beta launches (crossplay not required) and Access
  Keys for testers and press.

## 2. Store page conversion

- **Carousel:** at least 5 assets, at least 1 video, **video first**, plus
  screenshots (Epic says missing either hurts purchase rate). Little text on
  images. Refresh with each update. Videos need a legal notice. Sizes are in
  `epic-games-store-publisher`.
- **Short description:** 280 characters maximum, about 200 recommended. Lead
  with the core loop, not the setting.
- **Genres:** up to 3. **Features:** only those working at launch.
- **About:** up to 12 blocks, 10,000 characters; 1-6 additional images.
- **Languages:** 31 store languages. Epic recommends at launch at least English,
  French, German, Russian and Spanish.
- **Specifications:** system requirements matching the device the budgets were
  measured on.
- **Ratings:** Adults Only games are not allowed; unrated is treated as mature
  and shows adults a warning; user-generated content counts as unrated. Answer
  IARC to avoid the warning.

Check the page against the pillars: the first video's first five seconds show
the core loop.

## 3. Launch pricing and discounts

| Rule                    | Value                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------- |
| Introductory offer      | starts exactly at release, 5-40% off, up to 14 days                                     |
| Pre-purchase plus intro | 5-95%, same percentage on both                                                          |
| Regular discount        | 5-95%, one at a time                                                                    |
| Length                  | up to 30 consecutive days; up to 46 days in any 90                                      |
| Cooldown                | 7 days after a 1-7 day discount; otherwise as long as the discount                      |
| Blackouts               | none within 30 days of launch, of an intro offer ending, or of a price or region change |
| Cancel                  | a live discount cannot be cancelled                                                     |
| Eligible                | Live sandbox, not a demo, not free, Specific date                                       |
| EU display              | EU players see the lowest price of the last 30 days, including free promotions          |

Price changes: at most once per 30 days and not within 30 days of launch. Pick a
USD tier; Epic fills 43 currencies.

## 4. Campaigns

- Tentpoles (MEGA Sale, Holiday Sale, about 4 weeks), seasonal sales, 2-week
  Epic Savings, franchise events, and Deals of the Week (Tuesday to Tuesday).
- Campaigns appear in the Discount Management Tool 1.5 to 2 months ahead; join
  at least 7 days before the campaign ends (marketing deadlines are earlier).
- Plan the first discount for the first tentpole that clears the 30-day launch
  blackout and the intro-offer blackout.
- A limited-time free promotion is a 100% discount you can create. Epic's
  curated free-games programme is by application [unverified].

## 5. Epic First Run

Opt-in 6-month exclusivity for 100% revenue share, for new games never on
another PC store, launched on or after 2023-10-16. After exclusivity the game
needs EGS achievements and crossplay. Enrol under Agreements, Epic First Run.
Without it: 100% of the first USD 1M per product per year, then 88/12. Decide
before announcing on other stores.

## 6. Measure

Developer Portal, Epic Games Store, Analytics:

- **Wishlist** by country and offer: watch weekly from announcement.
- **Monetization:** sales, net revenue after refunds and chargebacks,
  Support-A-Creator payouts.
- **Campaigns:** traffic (unique landing sessions) and purchase conversion.

Page-view analytics outside campaigns were not found. Opted-in purchaser emails
can be requested for live products.

## 7. After launch

- Major updates need English patch notes (name up to 250 characters, description
  up to 2,000). Updates and DLC feed the Recently Updated blade.
- Achievements get their own page on the store; cloud saves are a player opt-in
  in the launcher.
- Player ratings and polls are prompted after about 2 hours of play
  [unverified]; fix the first-session problems before launch.

## Never

- Schedule a discount inside a blackout or cancel one already live.
- Show a feature, language or platform on the page that the build lacks.
- Promise a release date on the page that the build gate has not cleared.

## Related

`epic-games-store-publisher`, `workflow-epic-games-store-release`,
`eos-integration`, `marketing-plan`, `launch`, `pricing`.
