# Relationship cue coverage replay set

The [versioned fixtures](fixtures/relationship-cues.v1.json) are built around the calendar cycle anchor and nearby synthetic dates in UTC. They do not describe people, relationship quality, success, or reported outcomes.

Run `node --test packages/pillars-core/relationship-cue-replay.test.mjs` from the repository root. The runner checks both directions and keeps the qualitative tone and numeric location coverage distinct.

The first two fixtures share the same dates and differ by whether Chart B's time was entered. The third makes one axis carry both a warmth and an adjustment cue. Each track counts a location once. The two upper bounds on incomplete charts are independent bounds, not jointly attainable outcomes. Do not compare these counts as percentages or calibrate them against these invented records.
