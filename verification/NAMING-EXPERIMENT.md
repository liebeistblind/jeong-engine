# Naming: a deliberately small experiment

This module compares two independent kinds of input. The sound track reads only pronunciations supplied by the caller, one onset per syllable. The meaning track reads a meaning the caller chose and the symbolic phase they assigned to it. The sound does not determine the meaning, and neither determines a person's future.

The initial sound profile uses a small set of modern IPA consonants in a mapping inspired by the historical articulation categories in the [Hunminjeongeum Haerye, Jejahae](https://kdp.aks.ac.kr/inde/classic?id=POKS.AKS_CLS.cls.0002_001_003). Treat it as a new interpretation of those categories, not a reconstruction of Middle Korean and not a claim that English conventionally maps to Five Phases. The [IPA reference chart](https://www.internationalphoneticassociation.org/content/full-ipa-chart) is for identifying sound symbols, not for assigning phases.

Use parts in the order the person says them. An explicit empty onset means no consonant began that syllable; an absent entry means the sound was not supplied. The module does not guess pronunciation from spelling, assign values to unsupported clusters, or connect two entries across a missing one. Family names are optional, and reversing the order can change directed relations without changing any sound or meaning. Adjacent generation and restraint are descriptions, never a grade for a name.

When a name can be spoken in more than one declared way, compare the same boundary between name parts across alternatives. Do not line up syllable positions across pronunciations of different lengths. A classification is stable only when every supplied version supports the same resolved relation; a missing or unclassified sound does not become evidence of agreement. The set is only the caller’s declared alternatives, not a pronunciation dictionary. This comparison keeps the meaning notes separate.

The experiment is currently an executable research module with synthetic tests, not a live name recommender. Run `node --test packages/pillars-core/naming-review.test.mjs` from the repository root.
