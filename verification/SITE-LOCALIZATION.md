# Site localization verification

English is the default. Korean (`ko`) and Japanese (`ja`) are the other supported site languages. Page navigation, explanatory copy and tool output are separate coverage surfaces.

- `site-locale-core.mjs` matches normalized visible text or reviewed message templates. Translations are written as text, not HTML. Captured dynamic values must not be passed through translation again.
- Localize the display, not form values, calendar inputs, links, source quotations, recorded onset symbols or calculated signs.
- Preserve route-specific translations for ambiguous terms. Do not expose a third-party translation endpoint to birth dates, names or notes.
- `python verification/check-site-localization.py <site-dir> <report-file> --strict` inventories every root HTML page and fails when mapped static UI text is missing in either locale. The runtime catalog must be at `<site-dir>/site-locale-data.json`. Intentional sign names, references and existing complete bilingual guide templates are tracked separately. It does not assert that tool results are translated.
- Browser tests must independently check the shared language control, language retention across navigation, unchanged input values and calculation results, visible translated result/error/empty states, and narrow/mobile layouts. Keep an untranslated-language fallback explicit in development; do not treat a visible switch as proof of full coverage.

For prose with links, emphasis or controls, author complete Korean and Japanese paragraphs in the route's `nativeBlocks`. Keep the links and controls in the same order and preserve their original attributes. Verify that switching languages leaves the same controls in place. Do not use punctuation, noun substitution or per-word translation to imitate a native paragraph.

For computed output, audit ordinary, partial and empty states in addition to the static scan. Use the synthetic examples to exercise Calculator, Timing, Relationships, Date Selection and Naming. Check text after expanding result details, then switch English → Korean → Japanese → English while keeping the same input and chart. ISO/UTC timestamps, IANA zone IDs, phonetic notation and user-entered names are not untranslated prose.
