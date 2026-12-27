# Formal rule verification

These optional Lean 4 modules formalize selected rules in Jeong Engine's public Korean Saju profiles. They are separate from the JavaScript calculator and have no Mathlib dependency. The proofs check consequences of explicit rules; the parity scripts check whether the actual engine implements those rules.

The [14 December 2026 replay](REPLAY-2026-12-14.md) records a pinned checkout, the Lean toolchain and the comparison results for that pinned checkout.

## Run the full suite

With the pinned Lean version installed through Elan, run from the repository root:

    npm --prefix packages/pillars-core ci
    node verification/check-all.mjs

Use the optional --json flag for a report with the toolchain version, the exit code and captured output from each check. A nonzero suite exit means at least one check failed or Lean was unavailable. This command is opt-in and is not part of the Pages workflow.

## Ten Gods

The stem comparison uses the public Ten Gods convention (`ziping-phase-polarity@1`).

| Check | What it establishes |
| --- | --- |
| `tenGods_bijection` | For any day stem, comparing against all ten stems produces each role exactly once. |
| `swap_reverses_direction` | Swapping the two stems reverses the direction in the five-phase cycle and preserves whether their polarities match. |
| JavaScript parity check | The public engine and the Lean reference return the same role ID, phase direction and polarity comparison for all 100 ordered pairs. |

The Lean kernel checks both theorems using exhaustive decision procedures on the finite stem domain. The parity script is a separate executable comparison, not a proof of the JavaScript engine as a whole. Neither establishes that the traditional rules predict outcomes. The birth-time conversion, chart layout and interpretation layers are outside this proof.

## Run it

Install Node.js 22 or newer and [Elan](https://lean-lang.org/install/), the Lean toolchain manager. The `lean-toolchain` file pins the Lean version. Run from the repository root:

```sh
npm --prefix packages/pillars-core ci
node verification/check-ten-gods.mjs
```

For background, see the [Ten Gods derivation and worked chart](https://liebeistblind.github.io/jeong-engine/ten-gods.html#derive).

## Calendar cycle and structural choices

[CalendarCycle.lean](CalendarCycle.lean) checks the finite sexagenary mappings independently of the birth-date converter:

| Check | What it establishes |
| --- | --- |
| Legal stem–branch pairs | The sixty cycle indices cover each same-polarity stem–branch pair exactly once; opposite-polarity pairs never occur. |
| Month and double-hour choices | For a fixed anchor stem, each generated pair has legal polarity. The twelve choices are distinct. |
| Daeun sequence | For any month pillar, the ten forward or reverse steps are distinct and exclude the month anchor. Retracing any step in the opposite direction returns to the same anchor. |
| Structural product | 60 year pairs × 12 months of a fixed year × 60 day pairs × 12 double hours of a fixed day = 518,400 structural candidates before imposing any chronological constraints. |
| JavaScript parity | Public Pillars Core results agree with Lean on 60 year pairs, 60 day pairs, all 120 year-stem/month-index mappings, and all 120 day-stem/double-hour mappings. The same script uses all sixty month anchors to compare ten Daeun pillars in each direction (1,200 comparisons). |

The parity script locates ordinary sample instants inside real calendar months and compares the engine's actual public chart result to the independent finite reference. It does not verify astronomical solar-term accuracy, every civil timestamp, the number of distinct charts historically realized, or any interpretation about a person. Daeun checks the order of the sequence, not the starting-age convention or luck. Two Daeun directions are optional views over the same structure, not additional birth charts.

Run it from the repository root with the same pinned Lean toolchain:

    node verification/check-calendar-cycle.mjs

If the two implementations disagree, the script fails on the named chart date or time. The calculator does not embed the Lean runtime.


## Six Clash: opposite branches

[BranchClash.lean](BranchClash.lean) defines the opposite branch independently as walking six places forward on the twelve-branch ring. Lean checks that each branch has exactly one opposite, that going twice returns to the starting branch, that no branch clashes with itself, and that the relation is symmetric. Counting each pair only once produces six matches. The JavaScript parity check tests all 144 ordered branch pairs against the calculator's structural match.

    node verification/check-branch-clash.mjs

This only checks the fixed relation. It does not count duplicated appearances in a chart as stronger, prove that two coexisting rules cancel out, attach advice, or validate the Lab's reflective prompts. Sign relationships and position-level context remain different layers.

## When branch relations coexist

[BranchRelations.lean](BranchRelations.lean) represents the twelve Earthly Branches as positions on a ring and defines Six Harmony, Six Clash, Six Harm, and Six Break for the `kr-natal-interactions@3` profile.

| Lean result | What it establishes |
| --- | --- |
| Symmetry | Reversing the order of a pair does not change any of the four detections. |
| Harmony and Clash | No branch pair meets both rules in this profile. |
| Harmony and Break | In–Hae and Sa–Sin meet both rules; no other pair does. |
| Harm | A pair meets the Harm rule exactly when replacing its second branch by the opposite branch produces Harmony. |

    node verification/check-branch-relations.mjs

The script compares four detections for each of the 144 ordered branch pairs against Pillars Core (576 comparisons). It also checks a synthetic Seoul example (1994-03-08, 16:10) where Sa and Sin occupy the day and hour positions: the calculator retains both Harmony and Break. With the hour withheld, it reports no hour-level detection.

Two labels appearing together is a property of the rules, not evidence of cancellation, a net score, or a particular outcome in anyone's life. This check does not cover three-branch rules or interpretive claims.

## Twelve Stages: a cycle, not a forecast

[TwelveStages.lean](TwelveStages.lean) separates the start branch from the direction around the twelve-branch ring. The start always gives Growth. Each of the twelve stages appears exactly once for a fixed stem and profile, and moving one branch in the declared direction advances one stage. Switching the Earth convention shifts Mu and Gi by six positions and leaves all other stems unchanged.

    node verification/check-twelve-stages.mjs

The parity script checks the anchor branch, direction and stage index for every stem/branch pair in both named profiles (240 rows). It checks the encoded roster, not which convention to prefer or what any stage means for a person.

## Twelve Branch Markers: one row per harmony group

[BranchMarkers.lean](BranchMarkers.lean) describes the Korean branch-to-branch profile. Anchors in the same three-harmony group have identical marker rows. Exactly the opening, middle and closing branches of that group occupy steps 0, 4 and 8. The twelve target branches use each index once.

    node verification/check-branch-markers.mjs

The script compares the opening branch and marker index for every ordered anchor/target pair (144 rows). This is distinct from the stem-to-branch Twelve Stages rule. It does not attach a prediction to any marker.

## Gongmang: the two unpaired branches

[VoidBranches.lean](VoidBranches.lean) starts from the indexed sixty-pair ring. In a ten-pair block, the two void branches are exactly the complement of the ten branches used by that block. Each branch is void in exactly one block. The anchor itself cannot belong to its own block's void pair.

    node verification/check-void-branches.mjs

The parity script checks the opening branch and both void branches for all sixty legal stem–branch pairs in the named Korean profile. It does not dismiss a visible sign or assign a life outcome.

## Hidden Stems and visible counterparts

[HiddenStemRoster.lean](HiddenStemRoster.lean) is a finite reference for `kr-seasonal-roster@1`. It preserves the carryover, intermediate and principal slots, including blank intermediate slots. The kernel checks that there are 33 occupied entries, only the three named intermediate blanks, and no repeated stem within a branch.

The visibility check distinguishes a confirmed exact stem, confirmed absence, and unresolved evidence. A missing visible position cannot erase a known exact match. Absence can be confirmed only when no positions are unresolved and no stem matches. These statements follow from the model for any list of positions, not only a selection of birth charts.

    node verification/check-hidden-stem-roster.mjs

The executable comparison checks 36 slots against the JavaScript roster. For each of the 33 occupied slots it also compares all 81 possible arrangements of four visible positions classified as different, exact or unresolved, for 2,673 states. The comparison checks which locations matched, not just a yes/no flag. This does not certify the roster as universal across traditions, the birth-time converter, or the interpretation of tuchul.

## Date review at the boundary of the solar range

[Date review solar-edge fixture](fixtures/date-review-solar-edge.v1.json) fixes two synthetic candidate windows on either side of the first supported solar cycle. It uses UTC for the candidate clock, independent of the practice birth zone. Run `node --test packages/pillars-core/date-review-solar-edge.test.mjs` from the repository root.

In the `jeong-candidate-dates@4` profile, `partial-timing` means the selected clock can still be compared against the birth chart for Ilun, but solar year and solar month are unavailable. The start and finish still describe a 60-minute schedule, and only the day pillar can be checked at both endpoints where the solar layers are out of range. This is not a full three-layer or all-day comparison. Removing the practice birth chart must leave the same scheduling shortlist. This is reproducible behavior at a model boundary, not a claim about events on those dates.
**Paired dates.** `PairedDateRule.lean` proves that a shared hit needs one candidate branch satisfying both checks. The JavaScript parity check evaluates all four outcomes. It verifies the rule partition, not the validity of date-selection predictions.

The rendered worked-example audit includes Naming links and their localized return controls alongside the calendar, Timing, Relationship, and Date Selection.


## Seasonal Five-Phase state

[SeasonalPhase.lean](SeasonalPhase.lean) and the separate JavaScript comparison check the baseline relationship between the Month Branch phase and the Day Stem phase (`kr-seasonal-five-state@1`). The five categories are wang, sang, hyu, su and sa. The reference enumerates each target phase for every monthly phase; the production calculation derives it from the phase cycle. Lean checks that all five categories occur for every month branch and that matching phases give wang.

    node verification/check-seasonal-phase.mjs

The parity script checks all 120 ordered Day Stem / Month Branch pairs. JavaScript regression tests separately check known, withheld and minute-sensitive calendar anchors. These observations are not a full strength rating: rooting, hidden stems, month command, other supporting or limiting evidence and conditional interactions require separate reasoning.


## Visible surrounding support bounds

[NatalSupportBounds.lean](NatalSupportBounds.lean) checks all 243 patterns of five supporting, non-supporting or withheld visible positions. It verifies that the reported minimum and maximum are both attained among possible completions of each abstract pattern, that every completion is within the bounds, and that the category (none, one, multiple, unresolved) follows the same possible counts.

    node verification/check-natal-support-bounds.mjs
    node verification/check-natal-climate-membership.mjs
    node verification/check-natal-climate-vector.mjs
    node verification/check-timing-climate-comparison.mjs

The reference checks combinatorial uncertainty for the five specified positions only. It does not estimate the probability of a birth time or the likelihood of any actual chart configuration. The API returns Month and Day visible support separately; hidden stems, root strength, competing interactions and full strength are not substituted for the visible-slot count.

- `node verification/check-natal-balance-routes.mjs`: independent finite verification of conditional evidence conjunction and the directed Five-Phase mechanism identities against actual chart evidence. The proof concerns rule consistency only, not predictive accuracy.

- `node verification/check-timing-balance-routes.mjs`: finite source-scope classification and endpoint evidence states. The already verified natal Five-Phase direction identities are reused; unavailable observation sources cannot yield an appeared/ended claim.

- `node verification/check-naming-balance-routes.mjs`: independent finite enumeration of 216 explicitly declared phase assignments across 125 three-sound patterns, with 199 distinct joint role-family/ordered-flow states. The verified model does not invent a stem or polarity, bridge an unresolved sound, or combine independent hypothetical assignments. It verifies the declared symbolic logic, not naming efficacy.

- `node verification/check-natal-root-exposure.mjs`: compares all 121 physical-stem and unresolved-stem pairs against a finite Lean rule model, separating exact roots, same-phase counterparts, directional resource support and exposure. No strength or prediction claim.

## Period roots and exposure

The period coverage check distinguishes a checked calendar pillar from assignment of the Day Stem’s Ten Gods. It compares 16 combinations of period status and independently checked natal visible and hidden positions against the engine. Absent or invalid physical evidence remains withheld; checked physical evidence does not imply a known role or a continuous interval.

## Independent roots across two charts

All nine combinations of observed, withheld and checked-absent own-root and counterpart evidence have distinct checked implications. The counterpart-only condition requires checked absence in the reference chart and a confirmed corresponding stem in the other chart. The Lean reference and engine are compared for these finite states; neither treats counterpart evidence as an own natal root or a relationship score.

## Occupied physical-root evidence

For each category independently, two classified elapsed intervals allocate their combined time exactly once to observed, checked-absent or withheld. The finite executable reference covers 81 assignments of states and positive lengths. The proof is about duration accounting, not the empirical relevance of the category or the desirability of a date.

The naming-root-exposure parity check compares 1,600 bounded whole-chart candidate-set combinations; mismatched, duplicate or incomplete chart sets cannot share a physical witness basis. It verifies the set contract, not the empirical validity of symbolic name phases.

The meeting-overlap parity checks all 28,561 four-position natal known/unknown branch tuples. Complete three harmony and complete seasonal meeting cannot both be supported by four natal branch positions; group membership does not determine transformation. Additional timing positions are outside this finite contract.

The route-contact scope parity checks all 16 known/selected endpoint combinations and proves symmetry, withholding when one endpoint is unknown, exclusion of outside-only pairs, and distinction between two selected positions and one selected position. These are structural evidence rules, not measures of strength or predictive accuracy.

- GroupSlotBound.lean verifies that an unresolved physical position can furnish at most one missing distinct branch. check-group-slot-bound.mjs compares all 27 nonzero missing-sign and unknown-slot bounds with the occupied group projector.

- AlternativeSufficiency.lean proves that either substitute source is sufficient for one missing sign, whereas another distinct missing sign requires its own source. All twelve Boolean source masks are compared with the implemented classifier.

- Run `node verification/check-group-source-oracle.mjs` to independently enumerate all 390,625 abstract eight-slot assignments (three target branches, one other checked branch, or an unresolved slot). The subset oracle checks minimum sufficient routes, mandatory layers, uncertainty bounds and status classifications. It verifies the symbolic rule contract, not prediction accuracy or the probabilities of actual birth charts.

### Joint group origins

`JointOriginVector.lean` checks the three-branch origin relation and the preservation of joint whole-chart witnesses. `check-joint-origin-vector.mjs` compares all 64 base/partner masks with the engine. No inferred birth time or empirical prediction is implied.

### Occupied branch route continuity

The Lean check distinguishes full timing-completion membership from continuity of one identical checked branch route and verifies exact elapsed-duration partitions. The JS parity runner independently checks an actual four-hour interval. No root continuity or date ranking is inferred.

- Joint symbolic name/group queries: `check-joint-name-phase-presence.mjs` checks all 800 phase-presence transitions against Lean, and `check-naming-joint-group-oracle.mjs` independently enumerates real synthetic chart/name alternatives and directional relations. One sound cannot supply two incompatible alternatives.

- Conditional timing group coverage: `check-pattern-requirement.mjs` checks 256 route-roster cases against Lean. `check-timing-conditional-group-oracle.mjs` independently enumerates all checked period subsets for actual synthetic natal/timing inputs. Deduplicated route patterns are neither probabilities nor counts of birth charts.

- Directional named relationship-role paths: `check-relationship-role-product.mjs` checks the exact candidate-pair product intersection contract against Lean. `check-relationship-named-role-oracle.mjs` independently reconstructs the two role rosters and verifies exact pair membership for observed candidate conditions. No candidate count is a probability or relationship outcome.

- Occupied named Ten God paths: `check-occupied-named-role-union.mjs` checks the exact union of overlapping path durations against Lean. `check-date-named-role-oracle.mjs` independently reconstructs the role roster and actual interval paths, including separate repeated-clock alternatives. The structural observations do not determine date rankings or event outcomes.

- Named roles in Naming: `check-naming-structural-paths-oracle.mjs` independently reconstructs physical Ten God paths and exhaustively enumerates symbolic phase assignments; `check-naming-structural-phase.mjs` compares the existing Lean phase-presence theorem against the Naming engine’s new implementation. A name does not supply a natal stem, polarity or root.

- Timing occupied named-role paths: `check-timing-named-role-interval-merge.mjs` verifies the intersection of checked time partitions against Lean. `check-timing-occupied-named-role-oracle.mjs` independently reconstructs each physical role roster and exact path durations, including actual handoffs and Date Selection parity.

- Relationship exact multi-condition query: `check-relationship-role-conjunction.mjs` verifies the membership of an arbitrary finite conjunction and high-bit mask intersections. `check-relationship-named-conjunction-oracle.mjs` independently enumerates actual whole-chart pair membership and every subset, including pairwise-compatible but jointly impossible conditions.

### Bounded conditional monthly Timing study

`WeightedDurationConjunction.lean` proves that a shared interval's weighted duration cannot exceed any required path's duration. `SharedPathDictionary.lean` proves that injective path renumbering preserves candidate-local lookup and conjunction, including independent candidates and distinct-key reorderings. The JavaScript checks compare 512 weight cases and 512 dictionary cases, explicitly withholding globally unavailable paths. Run `node verification/check-extended-ilun-calendar-oracle.mjs` and `node verification/check-timing-conditional-month-oracle.mjs` for independent civil-day and actual whole chart path verification across historical transitions. The separate optional monthly query supports up to 32 days, leaves Daeun unconfirmed when birth time is unknown, and does not change the 72-hour legacy comparison. These are logical and calendar checks, not empirical forecast validation.

The beta monthly study uses a direct accumulator in 0.632. Run `node verification/check-timing-direct-index-oracle.mjs` for exact parity against complete validated timing paths over diverse whole civil candidate charts and real calendar intervals. The older detailed route API remains available and unchanged. Both paths share the named mechanism rule definition.

- Naming exact multi-condition study: `NamingStructuralConjunction.lean` proves union of phase requirements is equivalent to testing every requirement under the same assignment and a missing physical candidate cannot satisfy the query. `check-naming-structural-conjunction.mjs` compares the actual JavaScript query predicates against 4,096 Lean cases; `check-naming-structural-conjunction-oracle.mjs` independently enumerates whole natal charts and symbolic assignments. No name is a new natal root, and counts are not probabilities.

## Known recorded-minute Daeun stability

[KnownMinuteDaeunStability.lean](KnownMinuteDaeunStability.lean) proves agreement at endpoints of a monotone or antitone period interval, and that checked portions and the uncertain boundary partition add to the full duration exactly once. The independent JavaScript parity check compares 576 endpoint-state combinations against the actual stable/conditional/withheld classifier. Before-first and outside finite modeled coverage remain distinct. The proof does not establish a precise birth second, an empirical prediction, or coverage outside the modeled range.

`NatalClimateVector.lean` proves that distance does not uniquely identify a two-coordinate vector, that a missing witness is distinct from a checked zero, and that the explicitly proposed distance bands have the expected boundaries. `check-natal-climate-vector.mjs` compares 441 distinct vector results with the executable core. These properties establish the arithmetic contract, not the validity of a prediction or quantitative historical doctrine.

`Geokgak.lean` and `check-geokgak.mjs` compare a directed two-step Day-Branch lookup over all 144 ordered pairs, prove the target is unique and not symmetric, and distinguish withheld inputs from a non-match.

`ConditionalClimateSupport.lean` and `check-conditional-climate-support.mjs` prove physical-root partition and duplicate contact invariants and compare 192 exact synthetic cases with the executable conditional model. A detected contact does not establish damage.


`StructuralStrengthSpectrum.lean` compares all 661 candidate numerators and the middle band with the executable strength threshold model. `StrengthUncertaintyAxes.lean` checks 1,555 finite observation states, including that a partially missing axis cannot establish stability. They test the proposed modeling rules, not their empirical validity.

## Proposed heavenly-stem allocation

`StemCombinationMatching.lean` enumerates every finite graph over four positions and every disjoint allocation. Adjacent-only and all-contact maximum allocations are compared to the actual JavaScript solver with `node verification/check-stem-allocation.mjs`. These consequences of a one-position-capacity assumption do not prove actual binding, transformation, or priority over a clash.

### Timed stem allocation

`TimedStemMatching.lean` enumerates all 764 matchings of eight physical positions, proves the disjointness and capacity bound, and checks 192 finite comparisons against the three actual JavaScript model scopes. The rules are model assumptions and do not establish real-world effects. Run `node verification/check-timed-stem-allocation.mjs`.

`TimedStemExclusionArithmetic.lean` proves five general arithmetic properties and independently evaluates 8,640 finite cases. No claim about actual transformation or measured strength is made. Run `node verification/check-timed-exclusion-arithmetic.mjs`.

### Relationship physical stem scope

`RelationshipStemScope.lean` independently enumerates 764 disjoint matchings of eight physical positions and compares entire optimal assignment sets across the three scopes. `WithinMatchingProduct.lean` proves that the independent within-chart optimum is the product of the two maxima on disjoint rosters. The relationship guard separately checks physical repeated stems and directional Ten Gods; it does not treat a combined assignment as an empirical relationship measure.
