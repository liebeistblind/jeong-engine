# Timing outlook replay set

The [versioned fixture](fixtures/timing-outlook.v1.json) contains three synthetic model replays. The nominal birth date is the cycle anchor used in the calendar checks, not a person's record. The three main boundary replays use UTC. The separate daily and horizon contrasts below use Seoul civil time. The two timed observations bracket the engine's 2027 Ipchun cutover; the third reuses the later observation and withholds the birth time under the Late Rat convention.

Run `node --test packages/pillars-core/timing-outlook-replay.test.mjs` from the repository root to compare expected and calculated results.

The first comparison keeps the modeled decade and daily pillar unchanged while the solar year and month switch. Their stem relations and structural cues can therefore change without a corresponding change to every layer. The third case checks that chart-based role interpretations remain withheld even when annual and monthly labels and some structural signs are still known. The boundary record also fixes which themes are retained, which are newly read, and which role slots support a retained theme. The same boundary must replay both from before and after it. An unresolved Day Stem is not an indication of a neutral outlook.

These rows let other researchers reproduce the rule behavior and look for counterexamples. They are not training data, observed life events, a calibration study, or evidence that any outcome is predictable. Keep the model/profile labels when extending the set; do not insert real or private birth records.

## Connected and separated horizon evidence

Each replay records two independent comparisons alongside its four layer summaries. `expectedCrossSlot` lists a theme that is present in adjacent horizons through different stem positions. `expectedReturning` lists a theme supported in two non-adjacent horizons, the intervening horizons that were checked without finding it, and the exact role IDs and slots at both ends.

Before Ipchun, allocation appears in the decade and month, not in the checked year. After Ipchun it appears in the decade and year through different slots. The unresolved birth-clock replay supports neither claim. These are four concurrent layers at one observation, not a forecast that a topic will disappear and then return over time.

## Exact daily overlaps

`dailyRepeatContrast` is a separate synthetic July observation in Seoul. Ilun and Wolun repeat two rules with the same observed branch and the same checked natal locations. The June counterexample has recurring rules among the longer layers but no exact Ilun repeat. Replaying July without the birth time also checks that a missing Hour or decade is marked as incomplete, rather than guessed. These are concurrent matches, not accumulated weight.

## Similar rules and partially shared support

`similarDailyEvidence` uses the same synthetic Seoul birth chart as the July repeat, with a June 3, 2026 observation. Daily Sin and monthly Sa both contribute a punishment-trio pair against Year In, but the replay must not count them as an exact repeat. The year and month use their principal hidden stems to support the same output theme, but those stems differ, and only the year also supports that theme through its visible stem. They are concurrent horizons, not events or confidence weights. Removing the birth hour must leave the established year-anchor comparison intact and disclose the missing coverage.

## Exact daily boundary and longer context

`dailyCutoffContextContrast` keeps the same fictional chart. It reads one Midnight boundary from both observation sides. The dated day changes at the boundary while the confirmed decade, year and month stay fixed; leaving the birth time blank still retains the checked solar periods but withholds the modeled decade.

A separate July replay changes the direction of the interpretation at natal Day Ja even though the natal position and longer periods are unchanged. A June replay retains an interpretation at natal Month Myo but changes the rule evidence supporting it. These are assertions about rule behavior, not retrospective outcome labels or accuracy measurements.

## Civil days at a clock change

The [civil-day regressions](../packages/pillars-core/timing-civil-day-length.test.mjs) use a fixed synthetic Seoul chart, while the observation takes place in another time zone. New York's spring and autumn transitions make the observed local day 23 or 25 hours long. Lord Howe uses a 30-minute change: the two occurrences of 01:45 refer to different instants but have the same Ilun pillar and day boundaries. A nonexistent 02:15 is rejected, rather than shifted to a nearby time. These cases check when the local day begins and ends; they do not change the birth chart or ascribe significance to the clock change.
