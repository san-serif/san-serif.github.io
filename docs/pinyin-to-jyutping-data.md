## Pinyin-to-Jyutping data provenance

The browser converter includes a deliberately limited selection of 23 word-level pairs. The `sourceId` fields in `src/data/tools/pinyin-jyutping-pairs.js` refer to entries in Yinpin’s `cedict.sqlite`.

- Mandarin headwords and Pinyin are adapted from [CC-CEDICT](https://cc-cedict.org/wiki/), licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Jyutping values come only from rows marked `jyutping_source = 'cccanto'`, matched to CC-CEDICT by headword and Pinyin. The app’s migration describes this matching, and the bundled source files identify [CC-Canto and CC-CEDICT Cantonese Readings](https://cantonese.org/download.html) as copyright Pleco Software Inc. and licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/).
- Character-level Unihan fallbacks are excluded because they do not resolve word-context pronunciation and can be ambiguous.
- The selected dataset is distributed under CC BY-SA 4.0, with both upstream sources credited. The page links to the upstream projects and displays every supported pair; it contains no definitions or general dictionary data.
- A small set of untoned Pinyin keys is accepted only when the full source database had one direct Jyutping output for that key. Ambiguous keys are rejected; Pinyin entries are never converted by letter substitution.