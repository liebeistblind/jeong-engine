# Pillars Core 0.12.0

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

The base calendar returns four pillars, visible phases, and the Yin–Yang tally. Rule layers are reported separately. No person-level score or timing cycle is provided. English names appear first; the canonical Chinese characters identify the same signs.

```sh
npm ci
npm test
```

```js
import { chart } from './index.mjs';
const example = chart({ birthDate: '1994-03-18', birthTime: '10:10', zone: 'Asia/Seoul' });
console.log(example.pillars.day.pillar, example.pillars.day.characters);
```

Supported inputs: Gregorian civil date, 1901–2099; seven named time zones; optional 24-hour birth time; midnight and late Rat day boundaries. A repeated clock time requires an explicit offset choice. An unknown hour is withheld; if a boundary changes the possible chart, the engine returns alternatives rather than guessing. No lunar conversion or apparent solar time correction is applied. The phase counts cover the known visible stem and branch positions, not Hidden Stems or seasonal strength.

Solar terms are computed with [Astronomy Engine](https://github.com/cosinekitty/astronomy) and the tested 2024 Spring Commences reference comes from the [Hong Kong Observatory almanac](https://www.hko.gov.hk/en/gts/astron2024/files/2024cal02.pdf). Time-zone conversion uses the runtime's IANA-backed Intl data. The day-cycle anchor and day boundary are declared conventions; different conventions may disagree. The source is limited to the independently implemented public core; it does not load any earlier private engine or table.

Package is kept private in npm metadata only to prevent accidental registry publication; the code is publicly available in this repository under MIT. Use Node 22 or newer.

Run `npm run build` here to regenerate the GitHub Pages calculator bundle. Astronomy Engine's license notice is retained in the bundle.
