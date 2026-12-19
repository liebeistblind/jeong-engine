# Engine design and update policy

**Status: implemented foundations, evolving contracts.** The current calendar and interpretation modules live in `packages/pillars-core/`. The worked output surfaces below are implemented; the longer-term repository and profile split remain design targets.

## Layer boundaries

| Layer | Takes in | Returns | Changes independently when |
|---|---|---|---|
| Calendar kernel | Civil time, birthplace/time zone, optional birth hour, convention | A normalized timestamp or uncertainty range; natal pillars and boundary trace | Time-zone data, solar-term references, or the conversion procedure changes |
| Traditional rule packs | An immutable chart plus a named school profile | Structured observations with supporting and excluding facts | A text, edition, commentary, exception or convention is clarified |
| Timing | Natal chart plus chosen date or date range | Decade/year/month/day overlays, start boundaries and changes from a prior state | A timing convention or versioned calculation changes |
| Applications | Traces from natal/timing modules, user-selected context | Relationship, date-selection, or reflection views | An interpretation changes; these updates do not silently recalculate a birth chart |
| Editorial vocabulary | Stable IDs plus locale or glossary level | Human-facing text, source glosses, and explanatory prompts | Wording changes; language is not allowed to change rule results |

A rule observes a relationship before it interprets it. Detection, applicability, and interpretation are distinct outcomes. For example, a branch combination can be detected but fail a transformation rule. Missing facts produce an explicit unknown or contested result, not a fabricated condition or an artificial zero.

## Versioning and replay

- Version the **core API**, **rule packs**, **school profiles**, **source data**, and **editorial text** separately. Every output carries these version identifiers. A published profile is an immutable pin to specific versions, not a live pointer to whatever happens to be latest.
- Give each source passage and rule a stable ID. Keep revision, source edition or passage, prerequisites, exclusions, jurisdiction or school, and terminology metadata separate from the decision function. Declare dependency order and conflicts explicitly; renaming or reordering a rule must not silently change priority.
- Changing a result for the same inputs is a **behavior change**, including when it is a warranted bug fix. Record expected differences, affected date or rule ranges, the reason, and which version first included the fix. Keep the previous profile available for replay. An alternate school is not a corrective patch to an existing school.
- Save run metadata for a user's locally exported chart only. Public CI fixtures use synthetic examples and published calendar references, not a user's birth data or relationship notes. If time is unknown, output the supported alternatives instead of defaulting to noon.
- Use release tags and published profiles. Do not rewrite old tags after a release. Deprecate an output field by publishing an explicit compatibility window and migration note.

Example result envelope (illustrative):

```json
{
  "engineVersion": "0.2.0-example",
  "profile": "kr-saju-demo@0.1.0",
  "calendarData": { "tzdb": "version-pinned", "ephemeris": "reference-pinned" },
  "packs": { "natal": "0.2.0-example", "timing": "0.1.0-example" },
  "interpretationPolicy": "reflection-only",
  "trace": [
    {
      "ruleId": "example.combination.transformation",
      "ruleRevision": 2,
      "status": "not-applicable",
      "supports": ["combination-detected"],
      "excludes": ["seasonal-precondition-not-met"],
      "claimType": "traditional-rule"
    }
  ]
}
```

## Evidence returned by the comparison engine

The engine does not select a canned reading from a zodiac sign. It compares a specific natal chart against the active timing signs, then returns the relationships that a reading can cite. The visible stem and the principal hidden stem remain different pieces of evidence.

| Entry point | Inspectable comparison | What remains separate |
|---|---|---|
| `analyzeTimingLayers` | `natalRoleContext.at` ties each observed Ten God to tested natal positions. `contextualRolePairs` joins a Ten God match and a structural rule only at the same position and corresponding sign axis. | Exact Ten God versus different Ten God in the same Five-Phase direction; selected reference Daeun versus the active decade. |
| `comparePersonalTimingObservations` | `natalRoleChanges` records retained, added, removed, changed-kind and withheld evidence per period and natal position. | A repeated theme can have different supporting roles. Only-in-scope can exclude an unrequested Daeun; a requested but unresolved slot still withholds an absence claim. |
| `compareRelationshipTimingObservations` | `cueCoverage.before` and `cueCoverage.after` record which periods carry the same signs for each chart separately. | A sign repeated at three scales is still one sign. A different sign satisfying the same rule is not an exact repeat. The natal relationship reading is unchanged. |
| `compareReviewedDateEvidence` | `cueCoverage` names the timing scales where the same checked sign-and-rule pair is still observed across both candidates. | Office hours, travel and other scheduling constraints are evaluated separately. An excluded date or an unavailable period does not disprove a traditional match. |

For consumers building a reading or comparison UI, keep availability separate from a checked negative. Personal timing exposes `layers[level].periodCoverage.before` and `.after`: `available` describes the period pillar, even if an unresolved natal Day Stem prevents a Ten God reading; `outside-modeled-period`, `not-selected`, and `unresolved` carry distinct reasons. In a relationship comparison, `layers.daeun.periods` keeps each chart's decade order and pillar under each observation without changing the natal temperature. In a date review, a `period-not-available` axis can still contain a checked `first` or `second` snapshot. Display that snapshot as one-sided evidence; the empty difference lists do not mean no rule matched on the unchecked side.

For a minimal replay, the synthetic chart dated **1994-03-18 10:10 in Asia/Seoul** has the same annual Direct Officer parallel and Six Clash at its Year branch on both **2024-07-05** and **2024-07-07**. On July 7 the month adds a different Ten God in the same Five-Phase direction at that position, accompanied by a different pair of structural rules. Changing the birth hour alone can also change the supporting natal positions without changing broad daily themes. Regression fixtures test both cases, an unconfirmed birth hour, and an unrelated rule at another birth position that must not be joined. These are repeatable tests of the model, not evidence about future outcomes.

### Replay the three comparison tools from Node

From a checkout with the package dependencies installed, run:

~~~sh
node packages/pillars-core/examples/compare-personal-evidence.mjs
~~~

The synthetic example emits JSON without reading personal data. It shows a daily Ten God and sign-rule change at one birth position, a new observation-specific group that requires the active decade and month, an unchanged relationship Ten God after the original sign-rule match ends, and a date's added monthly evidence without a change to practical fit.

### Request a birth-year decade direction

Timing accepts an explicit `direction: 'birth-rule'` option when the supplied birth record also contains a traditional `daeunSex` rule input. This is not a substitute for an unknown birth clock. The result separates the confirmed year-stem rule from the active decade. The explicit `forward` and `reverse` modes still use the selected direction; leaving the option absent still skips the decade.

~~~js
import { analyzeTimingLayers } from './packages/pillars-core/timing-analysis.mjs';

const birth = {
  birthDate: '1994-03-18',
  birthTime: '10:10',
  zone: 'Asia/Seoul',
  daeunSex: 'male',
};
const observation = { date: '2024-07-07', zone: 'Asia/Seoul' };
const { layers } = analyzeTimingLayers(birth, observation, { direction: 'birth-rule' });
console.log(layers.daeun.directionBasis, layers.daeun.observationPeriod);
~~~

If the local birth date spans Ipchun and the birth clock is unknown, the result can show the available year stems and their opposite directions without choosing either one. If the direction is common to all possible charts, it can still be known while the active decade is withheld. In the Relationship API, `daeunDirections.a` and `daeunDirections.b` opt in independently and each rule input belongs to its own chart. A manual direction or an unavailable clock in one chart does not change the other chart.

## Updating a rule or fixing a calculation

1. **Describe the change.** Cite the passage or reference value, pin the affected profile, and classify the change as correction, alternate school, editorial revision, or research hypothesis.
2. **Create a reproducible case.** Supply one affected fixture, one unaffected case, and an opposing or ambiguous case where relevant. Compare old and proposed outputs. For a calendar fix, include published reference timestamps and boundary cases; do not use the same implementation to generate and verify expected values.
3. **Review the rule separately from its interpretation.** Check stable IDs, version changes, precedence, the reason trace, and source rights. Do not add unsupported personality or outcome claims as if they were deterministic calculations.
4. **Ship with an impact note.** Update the changelog, publish the version, list changed cases, and document how to re-run the old profile. For a regression, repoint the recommended profile to the last verified release without erasing the historical record.

### Verification gates for the first implementation

- Conversion tests: exact solar-term transitions, time-zone offsets, DST gaps and folds, leap-day dates, 23:00 versus midnight, and unknown birth hours.
- Traditional rule tests: independent small fixtures per module; Cartesian invariants where appropriate; explain why competing conditions lose rather than relying on a hidden order.
- Timing tests: edges where decade and yearly overlays change close together; compare an intact natal trace before and after each overlay.
- Editorial checks: explanations refer to observed facts in the trace and identify hypotheses; no rule assigns an attachment style, inner motive, diagnosis or guarantee.
- Research checks: a preregistered question, baseline model, separate validation data, uncertainty, and disclosure of negative results. Treat this as an optional future track, not evidence supplied by the engine.

## Planned repository layout

- `docs/` — public site, written for a general English-speaking audience
- `spec/` — source catalog, glossary, rule notes, profile contracts
- `packages/calendar/`, `packages/rules/`, `packages/timing/` — versioned implementations
- `fixtures/` — synthetic and reference cases with provenance; no private user data

This is the target split, not the current tree. The working modules are in `packages/pillars-core/`, regression and research fixtures in `verification/fixtures/`, and public guides in `docs/`.
