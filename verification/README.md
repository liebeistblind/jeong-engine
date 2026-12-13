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
