# Contributing to Jeong Engine

Jeong Engine is an MIT-licensed implementation and field guide to Korean Saju (K-Saju). Contributions are welcome from software developers, practitioners, translators, researchers, and anyone who can make a result easier to reproduce or understand.

## Report a problem or propose an improvement

Open a [GitHub issue](https://github.com/liebeistblind/jeong-engine/issues) with a focused description.

- **Calendar or calculation:** include a fictional or synthetic set of inputs, the calendar convention, time zone and day boundary where relevant, the expected result, and the observed result. A source or independently reproducible example is particularly useful.
- **Interpretation:** identify the rule or relationship being discussed and explain which contextual evidence changes the reading. A counterexample is often more useful than a general claim about a person's character or future.
- **Language or interface:** identify the affected page and language (English, Korean, or Japanese), and describe the wording or interaction that would be clearer.
- **Performance or accessibility:** include reproducible conditions, the browser or Node.js version, and before/after measurements or a specific usability problem.

Please do not include real birth records, personal correspondence, medical or financial information, access tokens, or other private data. Synthetic examples are sufficient for most reports.

## Develop locally

Use Node.js 24, which matches the automated project checks.

```sh
git clone https://github.com/liebeistblind/jeong-engine.git
cd jeong-engine
npm --prefix packages/pillars-core ci
npm --prefix packages/pillars-core test
npm --prefix packages/pillars-core run build
python -m http.server --bind 127.0.0.1 --directory docs 8000
```

Open [http://localhost:8000](http://localhost:8000/). Birth inputs are processed locally by the browser.

| Area | Where to start |
| --- | --- |
| Calendar and analysis engine | [packages/pillars-core](packages/pillars-core/README.md) |
| Website and theory | [docs/](docs/) |
| Browser, localization and formal checks | [verification/](verification/README.md) |
| Architecture | [ENGINE_DESIGN.md](ENGINE_DESIGN.md) |

For UI changes, use the verification instructions and check the relevant interactions at both desktop and mobile widths in all three supported languages. Keep source and generated bundles in sync by running the build rather than editing generated JavaScript directly.

## Submit a pull request

1. Create a branch from the current main branch.
2. Make a focused change, with a reproducible regression test when it alters a calculation or interpretation rule.
3. Run the applicable test and build commands above, and note any check you could not run.
4. Explain the reason for the change, the inputs that demonstrate it, and any limitations or uncertain behavior.

The engine distinguishes calculated calendar facts from traditional rules and modern interpretation. Preserve that distinction. A software test demonstrates that the implementation follows a specified rule; it does not by itself demonstrate that the rule predicts real-world events.

Keep the Korean Saju terminology accurate and make each translation natural in its own language. Cite a source when it is necessary to establish a rule or correction; do not copy material that we cannot redistribute.

By contributing code or original documentation, you agree that your contribution may be distributed under the project's [MIT license](LICENSE). Third-party material remains subject to its own rights. Thank you for helping make Korean Saju accessible and inspectable.
