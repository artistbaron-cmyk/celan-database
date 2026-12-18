# Dictionary App content

This folder contains **everything the current app reads to display dictionary entries, examples, grammar, expressions, stories, and Phrase Builder responses**. Edit these files to change what students see. The older lexicon and working files are preserved in `../source_history/` and the project `data/` folder; the app does not read them.

`audio_catalog.js` is a generated link map for approved MP3s in the project `audio/` folder. It is not a dictionary content source. After adding or replacing an active recording, update its volume manifest and run `python3 dictionary/build_audio_catalog.py` from the project root. The builder checks file hashes and source IDs and leaves `ERROR_` clips out. See [audio integration notes](../AUDIO_INTEGRATION.md).

| Edit this file | What it controls |
| --- | --- |
| `dictionary_entries.csv` | One row per headword: spelling, pronunciation, word-origin metadata, source IDs, and headword display settings |
| `dictionary_senses.csv` | Every sense, word type, meaning, and usage note; `visible=Yes` means the sense appears to students. `sense_id` is a permanent link key for that meaning, separate from its display order |
| `dictionary_examples.csv` | Every placed example, with Celan, English, source, placement, display kind, and any established link to a meaning |
| `dictionary_families.json` | Built-from components, roots, affixes, related words, and family notes |
| `grammar_guide.csv` | The complete Grammar Guide: one row per rule, lesson card, or companion page |
| `expressions_app.json` | Every entry in the Expressions view |
| `raft_story.js` | The bilingual story in the Stories view |
| `phrase_builder.json` | Phrase Builder root data, word parts, culture descriptions, and retrieval packs |
| `phrase_builder_content.js` | Phrase Builder's conditional example responses and explanation text |

`dictionary_entries.csv` is the headword list the app reads. Meanings are in `dictionary_senses.csv`, and all examples are in `dictionary_examples.csv` so no example has to be squeezed into a fixed number of columns. The `override_json` and `metadata_json` cells in the headword file hold the few structured display details that do not fit a simple text field. The app builds result previews and all-fields search from the current visible senses and metadata; there are no separate preview or search-text cells to keep in sync. The export also reads word-origin details from `metadata_json`.

`grammar_guide.csv` is the app's **only current Grammar Guide source**. It contains 52 rule rows, 8 lesson rows, and 1 companion-page row. The `record_type` column identifies each kind. Ordinary wording and examples are in their named columns. `guideSections`, `relatedHeadwords`, and `childRuleIds` contain JSON in a CSV cell where the guide needs a list or a structured section. Keep those cells as valid JSON when editing them. A guide section can also contain `practice` items with `prompt` and `answer` fields; answers appear in collapsed “Show explanation” disclosures and both fields are searchable. The `_fields` and `_types` columns preserve which original fields were empty, absent, or structured; ordinary wording edits do not require changing those two columns. Grammar search is rebuilt from the current wording, so the older `searchText` cell does not need editing. The previous JSON is archived at `../source_history/grammar_guide_before_csv_2026-10-05.json` and is not read by the app.

When adding or reordering meanings, keep each existing `sense_id` with its meaning. Assign a new ID only to a new meaning. The ID is for data links and is not printed on the reader's page.

In `dictionary_examples.csv`, `section` records the placement as direct usage, a related form, or a teaching illustration. `display_kind` lets the page separate sentences, phrases, idioms, teaching illustrations, and historical material. `sense_id` links an example to one visible meaning **only when that link has been reviewed**. Leave it blank when the example belongs to the word generally or its exact meaning has not been established. Do not fill it by matching English keywords alone. Keep `display_order` stable within each section.

There are currently 1,503 headwords, 1,575 visible senses, and 9,286 placements of examples across entries. A sentence can appear under several words, so placements outnumber distinct sentences.

## Rebuild after an edit

From the project root:

```sh
node dictionary/build_embedded_data.js
python3 dictionary/build_audio_catalog.py
node dictionary/export_dictionary_csv.js
node dictionary/app_data.test.cjs
node dictionary/edit_rebuild.test.cjs
```

`embedded_data.js` is generated from the seven CSV/JSON content files so the app also works offline. The app reads the same source content whether it loads these files directly or uses that bundle. Do not edit the bundle by hand.

`../exports/dictionary_entries.csv` is a generated spreadsheet export. The app does **not** read it. It has one row per visible meaning. Its five preview slots contain ordinary sentence examples appropriate to that row: meaning-linked examples on their own row, plus unassigned word-level examples once on the first row. Each preview includes its `sense_id` if it has one. The count columns distinguish meaning-linked sentences, unassigned sentences, phrases, idioms, and related examples. `example_count` is the total number of direct placements, including phrases, idioms, and teaching illustrations; it repeats on every meaning row for that headword. The full set of examples remains in `dictionary_examples.csv`.

The app's layout and interaction code are `../index.html`, `../styles.css`, and `../script.js`.

## Learner display details

`override_json.displayLabel` can give an existing record a clearer displayed title
without changing its ID or old links. `override_json.combiningForms` separates a
record's combining forms into individual definitions; each item has `form`,
`meaning`, and an existing dictionary `headword` to link to. These fields do not
make the forms interchangeable aliases.

Usage notes may contain line breaks, for example separate Habitat, Description,
and Cultural role lines. The app preserves those line breaks in the word page.

Expressions with `canon_status=Proposed` display a Provisional wording label in
the index and detail page. An older ambiguity or terminology-review flag on a
Canon expression does not by itself make the expression provisional.
