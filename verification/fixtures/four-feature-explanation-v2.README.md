# Four-feature rule explanation regression fixtures

This source-only corpus exercises the canonical Fortune, Naming, Date Selection and Relationship explanation interface. It contains fictional calendar and symbolic-name inputs, not records of people, life events, observed outcomes or model training.

The JSONL contains 6 development fixtures, 21 balanced evaluation fixtures (7 each of modeled supported, excluded and unresolved states), and 6 additional exclusion challenge fixtures. The development and evaluation selected-owner natal chart signatures are disjoint. The balanced evaluation contains matched controls within each of seven synthetic calendar families: independently checked support, a withheld symbolic direction, and a checked incompatible symbolic relation. The metadata records the exact data digest.

The counterpart family is shared between development and all 27 evaluation rows, including time-unknown and adjacent-minute variants. This is a seen-counterpart regression split, **not** an independent unseen-participant holdout. No row in this evaluation split may support a claim of generalization to unseen participants.

The source test recalculates all 33 stored explanations and independently checks every millisecond of each entered birth minute against the original four canonical feature outputs. This establishes deterministic rule-explanation parity only. It is not a sample of a population and must not be used to claim the accuracy of life predictions, relationship outcomes, or a trained model.
