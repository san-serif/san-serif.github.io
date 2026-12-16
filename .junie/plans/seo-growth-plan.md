---
sessionId: session-261215-070847-og9n
---

# Requirements

### Goal
Add a few fast, single-purpose CJK browser utilities to the existing tools area. These should handle focused tasks—such as showing common conjugations or converting supported Pinyin entries to Jyutping—not become comprehensive dictionaries or reference products.

### Initial Tool Roadmap
- **Korean quick conjugator:** Enter a verb or adjective in dictionary form and see a limited set of common forms with short labels or rule notes, based on the app's basic/free conjugation behavior.
- **Japanese quick conjugator:** Enter a supported verb or adjective and see a bounded set of common forms, including only irregular cases verified against the app implementation.
- **Japanese kana-to-romaji output:** Extend the kana converter to offer hiragana, katakana, and Hepburn-style romaji output; preserve kanji rather than guessing readings, and make clear that romaji input is not converted back to kana.
- **Pinyin-to-Jyutping quick converter:** Convert supported Mandarin Pinyin words or short phrases to verified Cantonese Jyutping for a small, explicit set of paired entries. This is a pronunciation converter, not a Chinese dictionary or general Hanzi romanizer; ambiguous or unsupported input must be clearly reported rather than guessed.

### Scope and Constraints
- Build on the current static Astro tools area and keep normal processing in the visitor's browser; no new API or server is planned.
- Inspect the corresponding app repositories and behavior before porting any algorithm. The website checkout contains source-path references, not the native app source itself; do not infer implementation details or invent parity if the relevant source is unavailable.
- Keep each utility quick to use, narrowly scoped, explicit about its limits, and connected to relevant lessons/app pages. Do not rewrite curated lesson explanations or add pages merely to increase tool count.
- Do not build a full dictionary, broad vocabulary search, or arbitrary Chinese-character romanizer. Pinyin and Jyutping are not direct letter substitutions: the converter requires verified paired word/phrase data. Keep that data small and redistributable; defer this tool if suitable data cannot be inspected and legally reused.
- Defer Korean spacing restoration unless its source, runtime/model requirements, and browser-side accuracy are verified; it may require a model rather than a quick local rule set.
- Keep kana-to-romaji conversion limited to supported kana transliteration; do not infer kanji readings or imply dictionary coverage.
- Search Console access is unavailable, so tool demand is a hypothesis; do not claim measured search volume or ranking gains.

### Success Signals
- Each shipped utility produces outputs verified against the companion app or authoritative source data, and clearly handles unsupported input.
- Tools run without sending user-entered text to a server, have accessible input/output controls, are linked from `/tools/`, and appear in the generated sitemap.
- Search impressions and visits are reviewed only when first-party analytics access is provided; success is not inferred from page count.

# Technical Design

### Current Implementation
- The site is a static Astro project using `@astrojs/sitemap` (`astro.config.mjs`). `/tools/` already exists at `src/pages/tools/index.astro`, and the Japanese kana converter is at `src/pages/tools/kana-converter.astro`.
- `src/components/tools/ToolPage.astro` is the shared metadata/layout wrapper. `src/components/tools/kana-converter.js` demonstrates local browser logic, and `scripts/kana-converter.test.mjs` demonstrates Node test coverage.
- The tools hub now lists the Korean and Japanese quick conjugators and the bounded Pinyin-to-Jyutping converter. The latter uses a 23-pair CC-CEDICT/CC-Canto selection; TokeiTango, Kaku, and Tsugi now share the verified Japanese conjugator fixes with regression coverage. The kana converter offers hiragana, katakana, and kana-based romaji output without guessing kanji readings.
- `src/data/app-features.ts` documents app behavior and source references: Sajeon's free basic conjugations and premium full conjugator (`KDict/WordDetailView.swift`, `KDict/KoreanConjugator.swift`); TokeiTango's `JapaneseConjugator.swift`; and Yinpin's Mandarin Pinyin/Cantonese Jyutping display preferences and dictionary-backed vocabulary. The app repositories are siblings of this website checkout in the parent workspace (`../Sajeon-Source`, `../TokeiTango-Source`, `../Kaku-Source`, `../Tsugi-Source`, and `../Yinpin-Source`); the Japanese conjugator is maintained in all three TokeiTango, Kaku, and Tsugi codebases, so keep them aligned.
- Existing contextual destinations include `/learn/japanese/`, language lesson routes under `/notes/`, and app pages such as `/portfolio/kaku/`, `/portfolio/sajeon/`, `/portfolio/tsugi/`, and `/portfolio/yinpin/`.

### Key Decisions
- Reuse the shared `ToolPage.astro` wrapper and static route convention; implement each utility as a small, separate browser module rather than a combined language engine. Keep the kana converter local and limited to script conversion plus explicitly labeled kana romanization.
- Inspect the named native implementations and their tests/data before porting behavior. Add source-derived golden cases so each JavaScript implementation is checked against actual app behavior.
- When source inspection reveals an incorrect common form, correct and test each native app copy that exposes the conjugator before porting; do not reproduce a known error in the browser utility.
- The Pinyin/Jyutping converter may use only a small selection of paired CC-CEDICT and CC-Canto entries with direct word-level readings; exclude character-level fallback data, preserve source attribution/share-alike terms, and reject ambiguous spellings.
- Keep conjugators focused on common, validated forms. The Pinyin-to-Jyutping idea is a bounded converter over a small set of verified paired words/phrases, not dictionary search: Pinyin syllables cannot reliably be transformed into Cantonese readings by simple spelling rules. Do not ship it without inspectable, legally reusable source pairs.
- Keep explanatory static text and ordinary internal links in each Astro page so the purpose and limitations remain clear when JavaScript is unavailable.

### Proposed Changes
Add focused pages and small local logic modules for the Korean and Japanese quick conjugators, then add a Pinyin-to-Jyutping converter only if a compact set of verified, redistributable word/phrase pairs exists. Update the tools directory with clear language/task labels and link each utility to relevant lessons and portfolio apps. Do not create a dictionary UI, definitions database, or broad search index.

### Architecture Diagram
```mermaid
graph LR
  H[Tools hub] --> P[Static Astro tool page]
  P --> W[Shared ToolPage shell]
  P --> J[Small browser utility]
  J --> D[Verified paired data if needed]
  P --> L[Related lessons]
  P --> A[Relevant app page]
```

### File Structure
- Update `src/pages/tools/index.astro` to list each released quick utility.
- Add focused pages under `src/pages/tools/`, initially `korean-conjugator.astro`, `japanese-conjugator.astro`, and `pinyin-to-jyutping.astro`; each uses `src/components/tools/ToolPage.astro`.
- Add separate browser modules under `src/components/tools/` and source-derived tests under `scripts/`. Keep the small CC-CEDICT/CC-Canto pair table in `src/data/tools/pinyin-jyutping-pairs.js`; do not bundle a general dictionary or persist visitor queries.

### Risks
- The native app repositories are outside this website checkout in the parent workspace; defer a tool rather than approximating behavior if the relevant sibling source or test data cannot be inspected.
- Swift behavior may depend on platform APIs or proprietary resources that cannot be reused in a static browser tool; validate portability and rights before implementation.
- Conjugation exceptions and Chinese pronunciation ambiguity can make an output misleading. Label supported forms, preserve only source-verified alternatives, and explain when an input is unsupported.
- A Pinyin-to-Jyutping mapping can grow into a dictionary or imply unsupported coverage. Keep the dataset deliberately small and disclose its coverage; defer it if suitable pairs cannot be legally reused.

# Testing

### Validation Approach
- Compare JavaScript outputs with representative results from the corresponding native app implementation or authoritative source data; do not approve a port based only on hand-written examples.
- Cover regular and irregular Korean/Japanese forms, unsupported inputs, and known/unknown or ambiguous Pinyin-to-Jyutping pairs. Confirm the converter does not claim general Chinese text coverage.
- Run the relevant Node test files and `npm run build`; inspect generated tool pages for unique metadata, valid internal links, and sitemap inclusion.
- Check keyboard access, labels and live status messages, mobile layout, and explanatory content when JavaScript is unavailable. Confirm user input stays in the browser.

### Test Changes
- Add one focused test file per utility module under `scripts/`, following `scripts/kana-converter.test.mjs`.
- Add Pinyin/Jyutping golden cases only for source-verified pairs; do not release that tool if data provenance, redistribution permission, or coverage boundaries are unresolved.

# Delivery Steps

### ✓ Step 1: Add a source-verified Korean quick conjugator
A visitor can enter a Korean verb or adjective and get a compact set of accurate, clearly labeled basic forms in the browser.

- Before porting, inspect `../Sajeon-Source/KDict/KoreanConjugator.swift` and the UI exposing free/basic forms; the source paths are also referenced by `src/data/app-features.ts`.
- Implement only the validated basic forms in a small local module and page using `src/components/tools/ToolPage.astro`; show concise ending notes and identify unsupported inputs.
- Add tests for representative regular and irregular forms against app outputs, then link the page from `src/pages/tools/index.astro` and relevant Korean lessons/Sajeon page.

### ✓ Step 2: Add and refine source-verified Japanese quick tools
A visitor can enter a supported Japanese verb or adjective and see a concise, accurate set of common forms.

- Inspect `../TokeiTango-Source`'s `JapaneseConjugator.swift` and relevant Kaku behavior before choosing supported forms; use `JapaneseDeinflector.swift` only if a separate reverse-lookup utility is explicitly scoped.
- Fix the verified i-adjective polite-present and ある negative-form defects in the native `JapaneseConjugator.swift` copies for TokeiTango, Kaku, and Tsugi, with regression cases, and confirm the correction applies to all three apps.
- Implement supported verb classes and adjective patterns as a small browser module; test irregulars and clearly reject unsupported cases rather than implying full coverage.
- Add source-derived tests, create the static tool page, and connect it to Japanese lessons and relevant Kaku/Tsugi app pages.
- Remove TokeiTango-specific wording from the browser conjugator's automatic class option and separate Japanese display forms from their kana readings for readability.
- Extend the existing kana converter with a third output target for Hepburn-style romaji; test common kana, digraphs, small-tsu doubling, and syllabic ん while preserving kanji and other non-kana text.

### ✓ Step 3: Add a bounded Pinyin-to-Jyutping quick converter
A visitor can convert supported Mandarin Pinyin words or short phrases to verified Cantonese Jyutping without using a full dictionary or sending text to a server.

- Inspect `../Yinpin-Source`'s data and pronunciation-selection behavior to determine whether a compact set of paired readings can be reused and redistributed; the website checkout itself only contains source references.
- Include only direct CC-Canto readings matched to CC-CEDICT Pinyin, keep a visible attribution/license notice, and distinguish verified, ambiguous, and unsupported Pinyin without guessing.
- Implement a small, explicitly bounded conversion table for verified pairs only; do not add definitions, general vocabulary search, or arbitrary Hanzi romanization.
- Show a clear no-match/unsupported state for unknown or ambiguous input, add golden tests for the included pairs, and link the tool from `src/pages/tools/index.astro` and relevant Yinpin/Chinese learning pages.
- Display Jyutping tone numbers as superscripts in conversion results so lexical tone is legible without changing the source data's numeric notation.
- If no compact, reliable, legally reusable data exists, defer this tool rather than expanding into a dictionary or guessing the conversion.