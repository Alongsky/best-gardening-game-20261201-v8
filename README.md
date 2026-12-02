# Sunny Patch — a gardening game

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v8/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Alongsky/best-gardening-game-20261201-v8/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Sunny Patch** is a complete gardening game for the [best-gardening-game-20261201-2200](https://make.fun/bounty/best-gardening-game-20261201-2200) bounty on make.fun. Twelve beds, eight shop crops plus a rare Winter-hardy Moonmelon and three bred hybrids, across a 28-day season — Spring, Summer, Autumn, Winter — played with mouse and keyboard in any desktop browser. No build step, no network: open `game/index.html` and play.

## How it plays

- **Plant, water, harvest.** Seeds go in the pouch, the watering can waters a row (Tin 1 bed, Brass 3, Golden 5), ripe crops glow READY. Water carries between days: a dry bed stalls.
- **Seasons matter.** Every crop has its seasons; out-of-season planting crawls, in-season crops grow 1.5× and yield one extra. The **greenhouse** (new in v8) shelters beds 9–12 so any crop grows there in any season.
- **Watering cans wear out** (new in v8). Every bed watered costs one use; a broken can must be repaired in the shop before it waters again. Repair or upgrade — a real choice.
- **Quality stars.** Rich soil, a watering streak, fertiliser, the lantern and growing in season earn stars: Normal, Gold (×2), Perfect (×3).
- **Soil carries.** Compost from every harvest becomes fertiliser; planting the same family twice drains a bed, rotating feeds it back.
- **The market moves.** Prices fluctuate daily and one favourite crop pays double — sell on the right day.
- **Breed hybrids.** Adjacent budding pairs cross overnight into Sunberry, Pumpcorn and Sunroot seeds; the beehive doubles the odds, pollinates three beds a day and fills a honey jar every third day.
- **Mara the trader** visits days 5, 12, 19 and 26 with barter — the only way to get Moonmelon seed.
- **The kitchen** cooks two crops of one group overnight into jam, pickles or pie, priced at cook time (×1.5).
- **The garden journal** (new in v8) records every harvest and pays one-time milestones for collecting all eight shop crops, all three hybrids, and five Perfect harvests.
- **Days to aim for:** the day-14 Harvest Festival (harvest 6) and the day-28 Grand Harvest finale (harvest 8). Daily neighbour quests, garden visitors (bee, ladybug, bird), pests to squash, decorations that change the beds around them, a 3-day forecast with planning hints, and a scarecrow and gnome to guard against birds.

## Run it

Serve `game/` with any static server, for example:

```sh
cd game && python3 -m http.server 8080   # open http://localhost:8080
```

Screenshots in `screenshots/` are real renders of this code in headless Chrome: the cover shows beds at all five growth stages, the Brass watering can in hand, the seed and harvest inventory, and the 28-day season calendar.
