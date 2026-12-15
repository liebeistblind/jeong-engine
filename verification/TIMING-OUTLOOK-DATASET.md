# Timing outlook replay set

The [versioned fixture](fixtures/timing-outlook.v1.json) contains three synthetic model replays. The nominal birth date is the cycle anchor used in the calendar checks, not a person's record. Times are UTC. The two timed observations bracket the engine's 2027 Ipchun cutover; the third reuses the later observation and withholds the birth time under the Late Rat convention.

Run `node --test packages/pillars-core/timing-outlook-replay.test.mjs` from the repository root to compare expected and calculated results.

The first comparison keeps the modeled decade and daily pillar unchanged while the solar year and month switch. Their stem relations and structural cues can therefore change without a corresponding change to every layer. The third case checks that chart-based role interpretations remain withheld even when annual and monthly labels and some structural signs are still known. The boundary record also fixes which themes are retained, which are newly read, and which role slots support a retained theme. The same boundary must replay both from before and after it. An unresolved Day Stem is not an indication of a neutral outlook.

These rows let other researchers reproduce the rule behavior and look for counterexamples. They are not training data, observed life events, a calibration study, or evidence that any outcome is predictable. Keep the model/profile labels when extending the set; do not insert real or private birth records.
