# Animal Town 1.4.0 — Release Status

## Build base and integration
Continued from v1.3.0, while comparing the uploaded v1.0.0 Release Candidate. The latest source remains the base; relevant v1.0 systems (daily quests, calendar, seasons, deterministic weather, daily shop stock, validated buy/sell and discovery) are retained. Older source files were not blindly copied over newer zone/NPC/character/multiplayer implementations.

## Added in v1.4.0
- 16 achievements covering exploration, farming, fishing, social activity, zone unlocks, secrets, regional quests, and level milestones.
- Achievement progress reads saved game progression, so progress survives reloads.
- One-time coin and XP rewards with duplicate-claim protection.
- New Achievements toolbar panel and progress bars.
- Backward-compatible `achievementClaims` save field.

## Retained from v1.3.0
- Ten zones, zone unlocks, landmarks, region resources, secret caches, story and regional side quests.
- Animal-only playable species/NPCs, Character Studio, NPC schedules/dialogue/gifts.
- Farming, fishing, mining, woodcutting, crafting/cooking, livestock, home/furniture/chest/furnace.
- Save slots, backup/recovery, local progression, WebSocket presence/movement/emotes/chat, reconnect and 50-connection admission cap.

## Release boundary
Development build, not a hosted public MMO. The 50-player value is an admission cap only. No sustained 50-player load test, public WSS deployment, production authentication, authoritative cloud inventory/economy/home persistence, physical Android test, or full browser visual QA is claimed. See `TEST_REPORT.md` and `tests/NOT_TESTED.txt`.
