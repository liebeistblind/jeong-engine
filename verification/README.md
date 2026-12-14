# Formal rule verification

This optional Lean 4 reference formalizes the public Ten Gods convention (`ziping-phase-polarity@1`). It is separate from the JavaScript calculator and has no Mathlib dependency.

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
| Structural product | 60 year pairs × 12 months of a fixed year × 60 day pairs × 12 double hours of a fixed day = 518,400 structural candidates before imposing any chronological constraints. |
| JavaScript parity | Public Pillars Core results agree with Lean on 60 year pairs, 60 day pairs, all 120 year-stem/month-index mappings, and all 120 day-stem/double-hour mappings. |

The parity script locates ordinary sample instants inside real calendar months and compares the engine's actual public chart result to the independent finite reference. It does not verify astronomical solar-term accuracy, every civil timestamp, the number of distinct charts historically realized, or any interpretation about a person. Two Daeun directions are optional views over the same structure, not additional birth charts.

Run it from the repository root with the same pinned Lean toolchain:

    node verification/check-calendar-cycle.mjs

If the two implementations disagree, the script fails on the named chart date or time. The calculator does not embed the Lean runtime.


## Six Clash: opposite branches

[BranchClash.lean](BranchClash.lean) defines the opposite branch independently as walking six places forward on the twelve-branch ring. Lean checks that each branch has exactly one opposite, that going twice returns to the starting branch, that no branch clashes with itself, and that the relation is symmetric. Counting each pair only once produces six matches. The JavaScript parity check tests all 144 ordered branch pairs against the calculator's structural match.

    node verification/check-branch-clash.mjs

This only checks the fixed relation. It does not count duplicated appearances in a chart as stronger, prove that two coexisting rules cancel out, attach advice, or validate the Lab's reflective prompts. Sign relationships and position-level context remain different layers.
