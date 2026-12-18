<a href="https://liebeistblind.github.io/jeong-engine/"><img src="docs/readme-banner.svg" alt="Jeong Engine: Korean Saju, with an illustration of the four pillars" width="1120"></a>

# Jeong Engine

**An open-source engine and English field guide to Korean Saju.**

[![Pages deployment](https://github.com/liebeistblind/jeong-engine/actions/workflows/publish-pages.yml/badge.svg?branch=main)](https://github.com/liebeistblind/jeong-engine/actions/workflows/publish-pages.yml) &nbsp; [MIT License](LICENSE)

**[Open the site](https://liebeistblind.github.io/jeong-engine/)** · [Try the tools](#use-the-tools) · [Read the theory](https://liebeistblind.github.io/jeong-engine/theory.html) · [Run locally](#run-and-contribute)

## <img src="docs/readme-icons/tools.svg" width="24" height="24" alt=""> &nbsp;Use the tools

<table>
<tr>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/calculator.html"><img src="docs/readme-icons/calculator.svg" width="72" height="72" alt=""><br><strong>Four Pillars calculator</strong></a></p><p>Cast a chart using a Gregorian or Korean lunar birth date, with the selected clock and calendar conventions visible.</p></td>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/timing.html"><img src="docs/readme-icons/timing.svg" width="72" height="72" alt=""><br><strong>Timing</strong></a></p><p>Compare two observation dates and see what changes, what remains in place, and what could not be checked.</p></td>
</tr>
<tr>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/relationship.html"><img src="docs/readme-icons/relationship.svg" width="72" height="72" alt=""><br><strong>Relationship</strong></a></p><p>Compare two charts and explore how the evidence changes with the kind of relationship question you ask.</p></td>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/date-selection.html"><img src="docs/readme-icons/calendar.svg" width="72" height="72" alt=""><br><strong>Date Selection</strong></a></p><p>Compare candidate dates while keeping practical availability separate from chart interpretation.</p></td>
</tr>
<tr>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/naming.html"><img src="docs/readme-icons/naming.svg" width="72" height="72" alt=""><br><strong>Naming</strong></a></p><p>Explore how a name&#x27;s sound or meaning is represented alongside a chart. This feature is experimental.</p></td>
<td width="50%" valign="top"><p align="center"><a href="https://liebeistblind.github.io/jeong-engine/library.html"><img src="docs/readme-icons/library.svg" width="72" height="72" alt=""><br><strong>English theory and reading room</strong></a></p><p>Read the underlying concepts and worked examples in English, with source notes for further reading.</p></td>
</tr>
</table>

Jeong Engine computes a Korean Saju birth chart and shows how it can be read. The calculator gives you the chart; the interpretation tools let you follow why a reading changes across dates, why the same two charts can be read differently depending on the question, and what cannot be concluded from the information you entered. It also gives Korean Saju a public reference in English, so readers can encounter the tradition on its own terms as AI becomes a common way to learn about other cultures.

The calculator runs in the browser without sending birth inputs to a server. The [published commit](https://liebeistblind.github.io/jeong-engine/site-commit.txt) identifies the live snapshot; the source repository can be ahead of it.

## <img src="docs/readme-icons/roots.svg" width="24" height="24" alt=""> &nbsp;Why Korean Saju?

Saju is Korea's Four Pillars tradition. A chart represents the year, month, day, and hour of birth as pairs of signs from a repeating calendar. The work of reading the relationships between those signs is called *myeongrihak*. It draws on a shared East Asian lineage, but Korean practitioners have developed their own conventions, vocabulary, and ways of teaching it. An English search for Four Pillars often starts with BaZi; that can be an entry point, but it does not explain which choices a Korean reading makes or why.

K-pop and K-dramas have made parts of Korean culture familiar internationally. Saju remains a visible part of everyday life in Korea, practiced in saju cafés and traditional consultation offices known as *cheolhagwon*. The [listings on Naver Map](https://map.naver.com/p/search/%EC%82%AC%EC%A3%BC%EC%B9%B4%ED%8E%98) offer a glimpse of that presence. Yet the material that explains how Korean Saju is practiced and interpreted is still much harder to find in English. The gap is not a shortage of material. There are centuries of texts, commentaries, and later Korean teaching to work through. The challenge is to make enough of that material readable and usable without flattening distinct readings into a single English formula. An English-speaking reader should be able to learn what a Korean practitioner means, see the rule applied to a worked example, and tell where another school might read it differently. A glossary alone cannot do that.

The site writes its own English explanations and uses the original terminology where it helps readers connect to Korean material. The [history](https://liebeistblind.github.io/jeong-engine/history.html) explains what these East Asian calendar methods have in common and how they differ from familiar Western astrological methods. The [reading room](https://liebeistblind.github.io/jeong-engine/library.html) offers longer explanations and sources for readers who want to go further.

### Why I started Jeong Engine

I started Jeong Engine after losing my job to AI. The same technology made it possible for me to take on work I could not have done alone: comparing sources, building the software, and writing explanations that a reader can follow without already knowing Korean. That experience left me with a question: as AI changes what we make and how we find things out, what knowledge will still be there for the next person to find?

Much of the conversation about AI in software is about writing code faster and keeping it secure. Both matter. But there is another job we should be doing at the same time: keeping cultural knowledge available in its own terms. A tradition can still be familiar at home and all but invisible to someone asking about it in another language. When AI becomes a first stop for those questions, it is easy for a widely available English account to stand in for several distinct traditions. A reader may never learn which tradition the answer came from, or that a different reading was possible.

Korean Saju is one place where we can do something about that. I want an English-speaking reader to encounter the reasoning Korean practitioners use, including where they disagree, and a Korean reader to be able to recognize and correct what made it into English. The point of using AI here is to help do the work of documenting and checking that material. The result should stand on its own in public, where it can be read and questioned without asking a model to reconstruct it.

### What *jeong* brings to the project

The name comes from [*jeong*](https://folkency.nfm.go.kr/en/topic/detail/12143), a Korean word for the attachment that develops through shared time and experience. It gives the project a point of view: human relationships have a history that a birth chart cannot know.

East Asian philosophy gives this work a vocabulary for contrast, change, and context. Contemporary writing about expectations, perspective, and practical judgment gives an English-speaking reader a way to engage with it. The project brings those ways of thinking into conversation without treating them as interchangeable. An old interpretation can tell us how people once read a chart; it does not oblige us to repeat old assumptions about gender, family, or status. Where Jeong Engine offers a modern reading, it says so.

## <img src="docs/readme-icons/evidence.svg" width="24" height="24" alt=""> &nbsp;How to read the results

A chart gives you the starting information. A reading depends on what the question is, which part of the chart matters for it, and what longer and shorter periods are doing at the same time. Jeong Engine checks those pieces separately and keeps the reasons attached to the result.

For example, changing the date of a reading may change one part of the explanation while the longer context stays the same. Change the question as well and the same chart may bring a different part of the evidence into focus. In a two-person reading, the evidence for one person can differ from the evidence for the other. The goal is to make those differences traceable, rather than serving the same forecast to everyone who shares a birth sign or reducing a relationship to a single verdict.

One distinction is easy to miss in translation: when a traditional reading starts from a different part of the birth chart, it can assign a different meaning to the same sign. That is a choice about how to read the chart, not conflicting calendar data. The guide explains which approach this engine uses, where Korean practice varies, and how to try another supported convention. It also distinguishes a birth time that was never recorded from a calendar result that has actually been checked.

The engine names the conventions it uses. When a birth time is missing, the parts that can be calculated stay available; the parts that depend on the missing time are marked separately. Where the available information supports more than one calculation, the engine can show alternatives without choosing a birth time on the reader's behalf.

### What can be verified

- **Calculated:** The result follows from specified inputs and a stated rule. Calendar boundaries, historical clock changes, and other edge cases can be tested against known results.
- **Attested:** A rule or reading is documented in a named source or school. Sources may disagree, so provenance is recorded rather than presented as a universal rule.
- **Proposed:** A contemporary interpretation is offered for readers to examine. A traditional rule, a software test, and a long history of use do not establish predictive accuracy.

The [engine design](ENGINE_DESIGN.md) explains how rules and conventions are kept separate. The [verification suite](verification/README.md) includes synthetic regression cases and optional Lean 4 proofs for selected formal rules. Those checks can show whether a calculation follows the rules; they cannot validate a prediction about someone's life.

## <img src="docs/readme-icons/maintenance.svg" width="24" height="24" alt=""> &nbsp;What open maintenance makes possible

Finishing the calendar is only one part of the work. The difficult part is handling rules that point in different directions, preserving genuine disagreement between sources, and writing clearly about the cases where a reading should stop. An open implementation lets someone reproduce a result, challenge a translation, or show exactly where a rule fails. That is the part worth maintaining over time. A closed calculator can produce the right answer and still leave a reader with no way to discover which rule it used. Publishing the rules alongside the code and explanations gives people something they can question and improve, even if they never use the site as a personal reading tool.

Jeong Engine is a young, independently maintained project. The project already provides an MIT-licensed calculation engine, a browser demo, English lessons with worked examples, and public tests that record the behavior at difficult boundaries. A developer can reuse the calculation without adopting the interpretation; a translator can follow a term into an example; and a practitioner can challenge a reading without having to dispute the underlying calendar.

The calendar and the documented rules are the foundation. The harder work is to combine them in context: explain when a shorter period adds something new, when it leaves a longer influence unchanged, and when two rules can both apply without one canceling the other. We need examples that differ by just one input, as well as cases that reveal how several changes interact. That makes it possible to see whether the engine is giving a more specific reading or merely producing more text.

Open source lets this improve through review. Developers can rerun a calculation; readers and translators can challenge how the English changes the meaning; and practitioners can point to a convention the example missed. We keep evidence for those changes in the source and tests. If the project ever makes a claim about real-world outcomes, evaluating that claim will require separate data and a defined comparison. A passing software test is not that evidence.

### Priorities for the next round of work

The work I want to continue has three practical priorities:

1. **Make readings more specific without hiding their reasoning.** Improve how longer and shorter periods interact in a timing reading, and how a two-person reading changes with the question and whose perspective it takes. Publish paired examples that show which input or convention made the difference, including examples where the available evidence does not support a conclusion.
2. **Build a reusable set of verification cases.** Turn clock changes, boundary dates, incomplete birth records, and disagreements between documented conventions into small cases that others can rerun. Using synthetic charts means contributors can reproduce and report errors without sharing private birth information.
3. **Make review easier across languages and disciplines.** Connect English explanations to the rules and examples they describe so a Korean reader can flag a misleading translation, a developer can test the proposed correction, and a newcomer can see why different interpretations are possible.

As a solo maintainer, I use coding assistants to compare implementations, generate edge-case candidates, and review changes that touch both code and explanations. The lasting benefit is the work that remains in public: reviewed rules, reproducible tests, and English material that another contributor can improve without relying on the original author or on access to any particular AI tool.

## <img src="docs/readme-icons/contribute.svg" width="24" height="24" alt=""> &nbsp;Run and contribute

Use Node.js 24 to match the verification workflow.

```sh
npm --prefix packages/pillars-core ci
npm --prefix packages/pillars-core test
npm --prefix packages/pillars-core run build
python -m http.server --bind 127.0.0.1 --directory docs 8000
```

Open [localhost:8000](http://127.0.0.1:8000/) after starting the server. See the [core documentation](packages/pillars-core/README.md) for calendar details and the [changelog](CHANGELOG.md) for project changes.

### Contribute a case or correction

Useful contributions include a reproducible edge case, a correction to a Korean term, or a pair of examples that shows where two readings diverge. For a rule change, name the convention and include a counterexample where possible. Synthetic charts are enough for most reports; do not include anyone's private birth information.

### Tools and license

The project uses JavaScript, HTML and CSS, with Node.js, esbuild, and Astronomy Engine. [Codex](https://openai.com/codex/) assists with implementation and testing; it is not a runtime dependency or an OpenAI affiliation. The original source is MIT-licensed; referenced texts retain their own rights.
