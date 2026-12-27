# Pillars Core

The public JavaScript API is designed to run under Node.js 24 without the website or build tooling. The npm distribution contains the runtime modules and the MIT license. The full source, tests, browser build, and contributing guide remain available in the [GitHub repository](https://github.com/liebeistblind/jeong-engine).

From a source checkout, create a local installable archive with `npm pack ./packages/pillars-core`; consumers can install the resulting tarball with `npm install ./jeong-engine-pillars-core-<version>.tgz`. A registry release is available only when it has actually been published. The build and test commands below apply to the source checkout, not the runtime-only installed package.

`solarMonthSequenceFor(cycleYear)` returns the twelve contiguous Ipchun-to-Ipchun intervals. `chartAtSolarMonth(input, annual, ordinal)` opens a validated monthly overlay for a Seun result without mutating the original input.

`periodPillarFields` describes a period pillar against the known natal anchors. The annual, monthly and daily overlays expose it as `fields`; the hidden roster does not depend on a resolved natal Day pillar. Ten Gods and Twelve Stages require a confirmed Day stem, and the two Branch Markers require their own branch anchors.

`cheonjuFor(stem)` follows the day stem's same-polarity output to its fixed Geollok branch. Its trace also names the intermediate output stem.

`cheonuiFor(monthBranch)` selects the preceding solar-month branch, including the Ja-to-Hae wrap.

`chart(...).pillarPairMarkers` separates Baekho, the named Gwaegang roster and its day comparison, and the Hyeonchim pair and visible-sign profiles. An unknown hour is never recorded as a negative match.

`woldeokFor(monthBranch)` maps the solar month group to a visible Yang stem target.

`cheondeokFor(monthBranch)` computes a typed Cheondeok target from the solar month.

`hongyeomFor(stem)` traces the fixed Korean single-target table without merging expanded variants.

`geumyeoFor(stem)` moves forward two branch positions from the fixed Geollok target.

`geollokFor(stem)` applies the fixed day-stem table, independently of the selected Twelve Stages view.

`taegukFor(stem)` applies the named paired-Earth convention. It includes Jin for both Mu and Gi.

`mungokFor(stem)` derives Mungok from the pinned Fire–Earth Twelve Stages profile.

`hakdangFor(stem)` derives Hakdang from the pinned Fire–Earth Twelve Stages profile.

`cheoneulFor(stem)` returns two branch targets under the named Korean day-stem profile. `chart(...).dayStemMarkers` contains independent matches by known position for Cheoneul and Munchang. `munchangFor(stem)` returns the single target for Munchang under its separate Korean profile. Neither marker is scored.

`voidBranchesFor(stem, branch)` derives the two unpaired branches in a sexagenary block. `chart(...).voidBranches` returns year and day views plus per-position matches; unknown positions remain null.

`chart(...).natalInteractions` reports matches, participant positions, adjacency and missing positions under `kr-natal-interactions@3`. `natalInteractionRulesFor(kind, ...signs)` looks up a pair or trio. Wonjin and Gwimun are reported as symbolic markers alongside, but distinct from, structural matches. Named hidden combinations expose hiddenEvidence and its roster, the two Nets are branch-pair flags, and Three Wonders matches unordered sets of three visible stems. Matches do not imply transformation or carry scores.

`twelveStageFor(stem, branch, profile)` gives the start, direction, offset and stage. `chart(...).twelveStages` compares both Earth conventions using the day stem; other layers and unknown positions are unchanged.

`twelveSpiritFor(anchorBranch,targetBranch)` returns a Korean cycle marker, the anchor group, its opening branch and the zero-based distance from it. The chart exposes `twelveSpirits.views.day` and `twelveSpirits.views.year` without combining them. The day anchor is the display default; no event predictions or Twelve Stages follow from this lookup.

`tenGodFor(dayStem,targetStem)` returns a classification with two stems, relationship direction and polarity agreement. `chart(...).tenGods` records the named profile, day-stem anchor, visible targets and each hidden slot separately. The visible day stem is the reference, not counted again as a target. A missing position or an ambiguous chart is not guessed.

`hiddenStemsFor(branch)` returns stem identities and named roster roles. The optional chart layer `hiddenStems` includes the profile, branch by position, and stems by position; unknown positions stay null and ambiguous charts have no selected layer. This does not modify `summary`; the separate Ten Gods layer reads these identities without weighing them.

The base calendar returns four pillars, visible phases, and the Yin–Yang tally. Rule layers are reported separately. The optional period inputs do not modify the selected natal pillars:

| Input | Independent layer |
| --- | --- |
| `daeunDirection` | Ten decade pillars, with an estimated starting age when birth time supports it. |
| `seunYear` | One year beginning at Ipchun. |
| `wolunYear`, `wolunOrdinal` | A numbered solar-month interval within an Ipchun cycle, with precise inclusive start and exclusive end. |
| `ilunDate`, optional `ilunTime`, `ilunFold` | The day pillar at an observation in the selected zone and day convention. A blank time is stated local noon; repeated clocks require an occurrence. |

The period Cheonbok comparison uses the natal day stem and period branch. It is not added to the natal list. Seun, Wolun, and Ilun retain a separate confirmedCheonbok result if candidate charts agree on the day stem, even when another natal pillar differs. If the day stem differs, that comparison is withheld. Observed cycles, named rules, and traditional terms do not score a person or predict an outcome. English names appear first; the original characters identify the same signs.

```sh
npm ci
npm test
```

```js
import { chart } from './index.mjs';
const example = chart({ birthDate: '1994-03-18', birthTime: '10:10', zone: 'Asia/Seoul' });
console.log(example.pillars.day.pillar, example.pillars.day.characters);
```

Supported `chart()` inputs: Gregorian civil date, 1901–2099; the [supported IANA time zones](chart-zones.mjs), including Kolkata, Kathmandu and Adelaide; optional 24-hour birth time; midnight and late Rat day boundaries. A repeated clock time requires an explicit offset choice. An unknown hour is withheld. If a boundary changes the possible chart, the engine returns alternatives rather than guessing; `unknownClock` lists the in-date solar term or chosen Late Rat boundary that can change a pillar. For a recorded Korean lunar date, run the separate [Korean lunar date converter](#korean-lunar-date-converter) first, then pass the converted Gregorian date to `chart()`. With a recorded birth time and explicit longitude, the optional mean-solar clock convention may adjust the Day and Hour pillars only. Year and Month still use the recorded instant. This is a longitude correction, not apparent solar time. The phase counts cover the known visible stem and branch positions, not Hidden Stems or seasonal strength.

### Calendar sources and checks

**Chart convention.** The Korean Saju chart changes year at Ipchun (Start of Spring) and month at one of twelve designated solar terms. The civil day boundary defaults to midnight, with a separate 23:00 Late Rat option.

**Implementation.** Astronomy Engine computes solar-longitude crossings; Jeong Engine chooses which crossings set pillar boundaries. The runtime’s `Intl` data converts the selected civil time zone, which defaults to Asia/Seoul. Neither tool supplies the Saju rules.

**Verification.** The Korea Astronomy and Space Science Institute’s [2024 almanac](https://www.kasi.re.kr/file/1698036056805_1.pdf#page=8) supplies independently printed minute-resolution reference times. The [almanac test](kasi-solar-terms.test.mjs) checks each of the twelve month-setting terms against its published minute (less than 60 seconds apart), then compares the month branch in real Seoul charts one minute on either side of each printed time. Only Ipchun also changes the year pillar. The almanac is a check, not a runtime data source; the tolerance is not a claim of exact published seconds or of the same result every year.

Run `npm run build` here to regenerate the Calculator, Clash Context and Naming bundles along with their generated site assets; Astronomy Engine's license notice is retained. The test suite checks reproducibility of the Lab bundle and includes actual calendar dates for positive, competing, absent and unknown evidence. The Lab's `studyClashContext(pillars, first, second)` is defined in [clash-context.mjs](clash-context.mjs). It does not alter a calculated chart, assigns no score and returns a separate prompt only when its narrow structural profile allows it.

### Korean lunar date converter

`koreanLunarToGregorian("2020-04-01", {leap: true})` returns `2020-05-23`, while the regular fourth month begins on April 23. This API uses the runtime’s Korean Dangi civil calendar with an explicit leap-month flag. It rejects missing days and does not use the browser locale, device zone, or the selected birth zone to choose the Gregorian date. Call the chart engine with the returned Gregorian date and the recorded local time separately.

The converter accepts related lunar years 1901–2050. It is checked against individual published dates, not a complete official almanac replacement. Verification examples include the [2020 Korean almanac](https://astro.kasi.re.kr/file/astro_almanac_pdf/20200624134708539.pdf#page=8) and the [2023 calendar](https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2023).


### Fractional offsets and daylight-saving checks

The time-zone choices use IANA identifiers, as implemented by the browser or Node runtime. Kolkata and Kathmandu exercise half-hour and quarter-hour offsets. The Adelaide tests cover both UTC instants of a repeated autumn clock time and reject the nonexistent spring time. Calendar tests check the same Ipchun instant on both sides of each local fractional-offset minute. These are known civil-clock cases, not a guarantee of second-level fidelity for every historic local time.

Reference: [IANA Asia time-zone rules](https://github.com/eggert/tz/blob/main/asia) and the [South Australia daylight-saving rule](https://governmentgazette.sa.gov.au/2024/July/2024_053.pdf#page=9).


### Historical civil offsets

The time entry remains minute-resolution, but the engine keeps the runtime's offset seconds when that minute is mapped to UTC. In the [historical IANA Asia records](https://data.iana.org/time-zones/tzdb/asia), 12:00 local in Kolkata in 1901 maps to 06:38:50 UTC; in Kathmandu in 1910 it maps to 06:18:44 UTC. Modern zones with integral-minute offsets are unaffected. The input field does not assert that a historical record supplied seconds.

### Daeun with an unresolved birth day

If every chart candidate has the same month pillar, Daeun returns one shared sequence even when the natal chart is unresolved. When the exact birth time is unavailable but all valid clock minutes use the same term, firstAgeRange gives a minimum and maximum; firstAgeYears and each exact period start remain null. At a month cutover, chart-unresolved has no single period list. Optional conditionalSequences separates the selectable UTC minute bounds, month pillar, term distance estimates, and ten periods before the term and on or after it. These alternatives do not establish natal comparisons. For a shared sequence, agreed natal positions can be compared separately. When candidate day stems differ, the periods have no Cheonbok marker and dayStemUnavailable is true.

### Locate annual, monthly and daily periods together

timingAt({date, time, zone, dayRule, fold}) returns the solar-cycle year, designated solar-month interval, and civil day pillar for one observation. A blank observation time means local noon and is labeled as such; it is not used to infer a birth time. This locates periods only, independently of the birth chart or any interpretation. Use alignedNatalPeriods(input) to compare those periods with a specified birth chart while leaving independently selected manual overlays alone. compareTimingEndpoints(birth, A, B) accepts two observations of the form {date, time?, fold?}, both in the birth record's selected time zone. It compares annual, solar-month and day pillars by named natal position.

Each compared row separates retained evidence, checks only at A, and checks only at B. A match is retained only when the rule, sign type, natal sign, and period sign agree. A withheld or unknown position is not a zero. sameInstant compares the actual UTC instants, not the clock labels printed on screen. These are endpoint comparisons, not events or forecasts between the endpoints.

### Run the two-observation example

From this package directory, install dependencies with npm ci, then run:

~~~sh
node examples/compare-observations.mjs
~~~

The example compares 17:26 and 17:28 in Seoul on February 4, 2024. The annual pillar changes from Gye Myo to Gap Jin; the day remains Mu Sul. Read “both” as the same evidence at the two endpoints, not evidence of an uninterrupted state between them. The script makes no network calls and uses an illustrative birth chart.

### Confirmed positions on an unresolved date

When several natal charts remain possible, candidateAgreement marks whole positions as confirmed only if every candidate contains the same complete pillar; its signs entries also report stem and branch agreement independently. It distinguishes conflicting values from a missing hour. The Seun, Wolun and Ilun output retains natal-unresolved and byPillar:null while adding confirmedByPillar and positionStatus; a missing position is never reported as a nonmatch. Each separate confirmed layer requires its own named inputs. Whole-chart totals and interpretations are not inferred from partial evidence.

### Shared-position study

The experimental compareSharedPositions helper accepts two calculated chart records and one named position from each. It lists matches supported by those signs, keeping symbolic markers separate. A confirmed candidate position can be compared, but choosing an ambiguous or absent position yields withheld rather than a nonmatch. There is no compatibility score, no assumed roles, and no judgement about the two people.

For the four equivalent positions rather than one chosen pair, call compareParallelPositions(a, b). Each row is independent. An ambiguous position can list the distinct candidate labels without choosing one or evaluating either as settled; an unknown hour is not assigned a label.

~~~sh
node examples/compare-chart-positions.mjs
~~~

The local example keeps a Jin/Sul year clash and a Jin/Yu day harmony side by side, without adding them up. It withholds the disputed month and missing hour. The date values are illustrative; the example does not read or send any personal data.

### Compare two day boundaries without changing either record

~~~js
import { compareDayBoundaryPolicies } from './index.mjs';

const a = { birthDate: '1994-03-18', birthTime: '23:15', zone: 'Asia/Seoul' };
const b = { birthDate: '1994-03-12', birthTime: '10:10', zone: 'Asia/Seoul' };
const { rows } = compareDayBoundaryPolicies(a, b, 'A');
console.log(rows.day.midnightOnly, rows.day.lateRatOnly);
~~~

Pass the original birth inputs, not the calculated charts. The target is A or B. The other chart keeps its own selected convention. Each row reports the two compared positions and separates retained evidence from exact matches unique to one boundary. The match identity includes sign type, rule and both signs, not just the displayed label. A day whose possibilities still disagree has null evidence-change lists, not empty lists that might imply a settled nonmatch. A changed Hour can have empty change lists when no supported rule changed.

### Run one observation against two separate natal charts

~~~js
import { compareChartsAtObservation } from './index.mjs';

const a = { birthDate: '1994-03-18', birthTime: '10:10', zone: 'Asia/Seoul' };
const b = { birthDate: '2024-03-05', zone: 'Asia/Seoul' };
const clock = { date: '2024-02-04', time: '17:28', zone: 'Asia/Seoul' };
const { timing, a: chartA, b: chartB } = compareChartsAtObservation(a, b, clock);
console.log(timing.observationUtc, chartA.layers.seun.year, chartB.layers.seun.year);
~~~

The clock has its own zone and boundary, independent of either birth. A repeated local clock requires an explicit earlier or later occurrence; a skipped clock is rejected. Leaving just the observation time blank uses local noon, not an assumed birth hour. The same timing data drives both sets of evidence. A withheld position (candidates disagree), an unknown position, and a known position with no supported match are never merged. No joint score or prediction follows from either set.

The comparisons member groups same-position evidence within each shared observation period. Each row keeps aStatus and bStatus. Known endpoints get common, onlyA and onlyB arrays. A rule is common only when the kind, rule identifier, natal sign and period sign all match. If either position is unresolved, all three groups are null; the individual chart reports still retain their own evidence. Two empty compared rows are never treated as agreement about the people.

An individual withheld row may carry distinct candidates and candidateBoundaries. The boundary record names the solar term or 23:00 day convention, keeps its UTC instant, and states the birth zone. It is not the shared observation instant. Neither calendar metadata nor candidate labels settle the comparison. An unknown hour has empty candidate and boundary arrays.

### Compare the two Daeun directions from the same input

Call compareDaeunDirections(birth) with the birth input and its calendar convention already selected. The result keeps two independent sequences. Rows line up by sequence order, and each direction retains its own term, estimated age and eligible natal rules. A missing birth time can give a shared anchor with an age range rather than an exact age. Where the birth month itself can change, the conditional arrays share only matched clock intervals and withhold natal comparisons. No favorable direction or outcome is selected. Each row's Forward and Reverse entries expose `startsAtAgeYears` when the time is known, or `startAgeRange` with modeled `minYears` and `maxYears` when bounded. The older `range` field still describes the first period only. Run `node packages/pillars-core/examples/compare-daeun-directions.mjs` from the repository root to contrast a known clock with an unknown clock on a term date.

### Read the Gongmang block explicitly

Each Gongmang view includes blockPairs, the ten stem–branch pairings in order, alongside the anchor's zero-based step and the two branches not used by that block. The year and day remain separate references, even when they point to the same block. A match does not remove a branch or change the chart.

For an unresolved chart, confirmedVoidBranches keeps the old full voidBranches result unset. Its views contain agreed exact year/day anchors. confirmedBlocks may retain the ten-pairing block when all candidates share it, but it gives neither a selected anchor nor a selected offset. An agreed target branch can be checked without a settled target stem. positionStatus and targetStatus distinguish candidate disagreement from a missing clock.

Partial Hidden Stems use a separate confirmedHiddenStems result for unresolved charts. A roster requires only the visible branch, so the engine supplies it when all chart candidates agree on that branch. It does not infer the stem, whole-chart phase counts, or Ten Gods for an ambiguous chart.

When a chart is unresolved, confirmedTwelveStages returns an optional partial view only if the day stem is agreed across all candidates. Each target branch must also be agreed to receive a stage. If the day stem changes, no stage view is inferred. The original full twelveStages result remains null until the chart is resolved.

Partial Ten Gods need a confirmed day stem. The engine compares a visible target stem only if that stem is shared by every candidate, and compares its hidden targets only if the branch is shared. The separate confirmedTenGods result keeps the original full view unset and does not supply family counts.

The optional confirmedBranchMarkers layer uses a day or year branch only when all candidates share it. Targets also need an agreed branch. A known year view remains available even if the day branch varies; it is not substituted for the missing day view.

### The same modeled age in both directions

`daeunPeriodsAtAge(compareDaeunDirections(birth), 15)` checks the same numerical age against the two exact-clock period lists. Results can be active at different orders, before the first period, or after the supplied ten periods. Coverage is half-open: the exact next start belongs to the next period. Missing birth time yields `birth-time-required` rather than an assumed clock or the midpoint of an age range.

For each single solar-term bracket, Forward measures to the next term and Reverse measures from the previous term. The two first ages for one possible birth instant add up to the full time between those terms under the same conversion. The earliest clock pairs a high Forward age with a low Reverse age; the latest pairs the other way around. The bounds describe dependent possibilities, not two independently chosen numbers.

### Day-stem rooting evidence

`chart(input).dayStemRoots` compares a confirmed day stem with each agreed branch's hidden-stem roster under `kr-day-stem-hidden-roster-evidence@1`. The output preserves the branch, hidden slot, stem polarity and rule source. `same-stem` records an exact repetition; `same-phase` here records the other polarity in that phase. A known branch with no match returns an empty array. An unknown or disputed branch returns null evidence, and an unresolved day stem withholds all comparisons. `monthContext` reports a separate principal-stem observation, not a strength rating and not an active-stem schedule. The guide's equal-count charts show why none of these observations should be substituted for the visible tally or a deterministic interpretation.

### Visible counterparts of Hidden Stems

`chart(input).hiddenStemVisibility` lists confirmed visible positions for each exact stem in a known branch's hidden roster. With at least one known match it returns `visible`, even if other positions are unresolved. Without a match it returns `not-visible` only when all four visible stem identities are known; otherwise it returns `undetermined`. A disputed branch withholds its entire roster. All positions come from the same chart; an Hour left blank or disputed Day Stem is not replaced with a default. This is an identity observation for studying tuchul, not a universal activation rule.

### Compare two charts' day-stem rooting evidence

`compareParallelRoots(a,b)` takes two calculated chart results. The four rows compare like positions. A shared entry means the same stem, hidden slot and relation to its chart's own Day Stem; it does not mean that the charts are alike overall. If either row is unresolved, the three difference arrays are null while any known side remains available. The separate phase tally returns equal or different only if both charts have all eight visible signs. This study does not require stored birth data or calculate compatibility.

### Birth dates and the recorded clock

`gregorianToKoreanLunar(date)` returns the Korean lunar date for a Gregorian civil label. It does not use the birth time zone to change that label. Regular and leap months differ; an unavailable lunar label does not remove a valid Gregorian chart. The runtime's Dangi calendar convention is recorded and the lunar range is 1901 through 2050.

`chart(input).birthClock` records the entered civil date and time, zone, resolved UTC instant and exact offset when known, and the selected occurrence of a repeated time. The 23:00 convention can advance the date used for the Day Pillar without changing the birth date on either calendar. A blank time does not produce a guessed instant or UTC offset. The zone offset relies on historical civil time records; no longitude or apparent-solar correction is applied.

### Daily pillar calendar

`dailyCalendarFor({year,month,zone,dayRule,natalDayStem})` creates the ordered Gregorian civil days of a month. Each row contains a weekday, any available Korean lunar label (including the leap flag) and the day pillar at a unique local noon. A missing or repeated noon is disclosed rather than resolved by guessing. Solar terms are placed by their actual local dates and marked as a solar-month boundary or middle term; displaying the middle terms has no effect on natal month calculation. If a confirmed natal stem is provided, the day stem and the branch principal hidden stem can each be compared with it for separate Ten Gods labels.

`chartAtCalendarDay(chartInput,calendar,day)` takes a selected day from that calendar result and reproduces its unique local-noon Ilun in the same zone and day-boundary convention. It rejects a stale zone, a day not from that calendar, or an unavailable noon.

The Ilun result's `fields` adds the period branch's hidden stems, named natal anchors, visible and hidden Ten Gods, both Twelve Stages conventions, and Day- and Year-anchored Twelve Branch Markers. An unsettled natal Day Stem withholds the Ten Gods and Twelve Stages. Missing Day or Year branch separately withholds its marker. These are named comparison fields, not a composite interpretation.

`conditionalGroupPatternCoverage(timing)` derives group coverage from an existing timing analysis without modifying it. It reports only represented feasible natal route patterns and independently checked timing witnesses; a missing birth clock or recorded-minute uncertainty does not select a birth time.

`relationshipNamedRoleRoutes(rootExposure)` derives named structural Ten-God paths for each independent Day reference. `prepareRelationshipNamedRoleCandidates` and `queryRelationshipNamedRoleCandidates` compare exact source conditions on the same supplied feasible whole A/B charts without changing the natal result or compatibility temperature.

### Experimental climate vector

`natalClimateVectorFor(reading)` returns the proposed `jeong-climate-vector-beta@1` profile as numeric symbolic coordinates, not weather measurements. The existing qualitative membership API remains unchanged. Each confirmed visible sign contributes +1 or −1 on its assigned axis, zero on an unassigned axis; the Month Branch supplies an additional proposed seasonal contribution of twice its membership. The distance is the sum of absolute coordinates; bands are small (0–6), intermediate (7–12), and large (13+). The weights and bands are modeling decisions rather than attested quantitative doctrine or empirical predictions. A withheld witness prevents an overall vector. `natalClimateVectorPossibilitiesFor(input)` preserves actual feasible whole-chart recorded-minute candidates and their windows; identical joint vectors can be grouped, but candidate counts are not likelihoods. Separate axes are never cross-paired and unrecorded seconds are not inferred. Balancing-sign efficacy, actual root interactions and clinical interpretations are outside this profile.

`natalGeokgakFor(reading)` (also `chart(...).geokgak`) applies the documented Korean Day-Branch anchor convention: two positions forward in the twelve-branch cycle, checked independently at Year, Month, Hour and incoming period branches. Missing or conditional target positions are withheld. `periodPillarFields(...).symbolic.geokgak` uses the same confirmed birth Day Branch; no score or outcome is inferred.

`natalClimateSupportFor(reading)` attaches physical exact/same-phase root and exposed-stem evidence to the proposed climate vector. `natalClimateSupportPossibilitiesFor(input)` binds evidence to each feasible whole recorded-minute chart. A detected stem combination or clash permits an explicit hypothetical removal of one physical visible unit (not a claim of binding); roots at detected clashing positions can be excluded in a separate hypothetical retention view. Existing supporting stems are already counted, not added again. Neither establishes actual damage, rescue, strength, useful god or prediction.


`natalStructuralStrengthFor(reading)` returns a proposed structural-strength baseline, physical branch and visible-stem contributions, and explicit single-contact hypotheses. Season remains independent; the Day Stem is not a weighted contributor to its own strength. `natalStructuralStrengthPossibilitiesFor(input,{activeProfile})` compares the observed grades at a fixed proposed weighting across feasible complete birth charts and separately across weights within each chart. Missing cells do not establish stability, and counts are not probabilities. The proposed ordinal thresholds and weights are model assumptions, not validated strengths or forecasts.

`natalStemAllocationFor(reading)` exposes observed heavenly-stem combination contacts and explicit one-position-capacity hypotheses. It retains each competing pair, adjacent-only and all-contact optimal allocations, and coexisting stem clashes. `natalStemAllocationPossibilitiesFor(input)` retains each feasible complete birth chart separately. `jointStemAllocation(domain, ids, {model})` checks whether requested physical pairs can occur together in one optimal allocation of one complete chart; incomplete charts remain withheld. These are structural hypotheses, not established binding, transformation, or clash priority.

### Experimental timed stem allocation

`@jeong-engine/pillars-core/timing-stem-allocation` exposes `timingStemAllocationFor(birth, observation, { direction, order })` and `queryTimingStemAllocation(view, ids, { model })`. The models (`natal`, `cross`, `all`) retain all maximum disjoint assignments across the recorded birth positions and checked timing positions. Each whole possible birth chart is kept separate; a checked subset cannot establish an optimal assignment across unknown active periods. The query must use the original immutable prepared view, not detached or fabricated results. This is a proposed finite capacity constraint, not a claim of actual binding, transformation, or predictive accuracy.

### Experimental timed stem exclusion sensitivity

`@jeong-engine/pillars-core/timing-stem-effects` exposes `timingStemEffectsFor(view, { model })`, `queryTimingStemEffects(view, { required, contacts })`, and `createTimingStemEffectsSession(birth, { direction, model })`. It operates on the original trusted timed stem allocation view and groups distinct physically maximal assignments only when their hypothetical omitted non-Day natal positions are identical. Recompute the existing symbolic climate and structural strength model without those physical contributions; branches, roots, season and Day anchor are unchanged. This is a transparent counterfactual, not proof of actual binding, transformation or life outcomes. The same-birth session compares two observations without conflating different chart candidates or unverified periods.

### Experimental relationship stem allocation

`@jeong-engine/pillars-core/relationship-stem-allocation` provides `relationshipStemAllocationFor(birthA,birthB)` and `queryRelationshipStemAllocation(view,ids,{ model })`. Choose cross-chart, within-chart, or joint scope. Every maximum assignment uses each physical heavenly-stem position at most once; the same condition can be individually possible yet impossible together in one chart pair. Each feasible whole A/B birth-chart pair and actual position is preserved; an unknown birth clock is not guessed. The within-person maximum uses independent disjoint rosters, without changing directional Ten Gods or combining the participants into a compatibility score. This proposed model is not evidence of real transformation or relationship outcomes.
