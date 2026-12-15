# CELAN Database

**Phrase Builder development** · [Start with the working roadmap](docs/celan_engine/roadmap.md) for current decisions, the next experiment and verification.

This project contains the working Celan language database and local browser app.

The app currently includes:

- Dictionary
- Expressions
- Conversations (seven collections with seventy bilingual scenes)
- Grammar Guide
- Phrase Builder

The broader project also includes structured data files, phrase builder support materials, concept notes, evaluation prompts, and project documentation.

## Language Design

- [Celan Language Design Lineage](docs/celan_language_design_lineage.md)
  - Creator-facing explanation of the real-world linguistic, musical, contact-language, and anthropological systems that informed Celan.

## Main Folders

- `dictionary/`
  - The browser app.

- `dictionary/app_data/`
  - The app's approved content source folder. Edit its headword, sense, and example files; see its README for the grammar, expressions, and Phrase Builder files.

- `audio/`
  - Active word, variant, and expression recordings with manifests. The dictionary app links to approved clips by stable ID.

- `dictionary/exports/`
  - The generated full dictionary export. The app does not read it.

- `data/`
  - Preserved source and working CSV data. The current browser app reads `dictionary/app_data/` instead.

- `docs/`
  - App-wide project documentation.

- `phrase_builder/`
  - Phrase Builder support layer, including phrasebank, retrieval packs, concepts, evaluation, and local docs.

- `knowledgebase/`
  - Project knowledge and source tracking notes.

- `source_pdfs/` and `source_texts/`
  - Source material used to support the language database.

## Local Use

Open:

```text
dictionary/index.html
```

in a browser to use the current local app.

The five app views are available as horizontal tabs across the top. The theme switch stays at the upper right.

The **Grammar Guide** opens with a searchable directory of learner questions. Select a chapter to try a short example, or select a question to jump to the relevant explanation. Each chapter contains its overview, rules, examples, and related dictionary links in one continuous page. Use the outline on larger screens or the topic picker on phones to jump within the chapter. **All topics** returns to your search and scroll position. The introductory questions and shortcuts live in `grammarStarts` in `dictionary/script.js`. The rule text comes from `dictionary/app_data/grammar_guide.csv`.

**Expressions** is a phrasebook with situation buttons for greetings, conversation, reactions, care, indirect sayings, cultural voices, and strong language. Each card shows the existing Celan wording, English meaning, and a Listen control. **Use & tone** opens a dialog with pronunciation, usage, tone, literal meaning when recorded, and dictionary links. Close it or press Escape to return to the cards. Common greetings and responses appear first; twelve cards load at a time, with every expression accessible through Show more. A typed search covers all situations, while type and nation filters still apply. Clear filters restores the whole collection. Offensive and provisional wording labels remain visible.

Choose **Conversations** to explore seventy scenes across **People and connection**, **Everyday needs**, **Asking for help**, **Plans and invitations**, **Finding things and places**, **Amounts and sharing**, and **Clarifying and correcting**, with Celan and English together. Each scene has a learning goal, and the current speaker's turn highlights as the recording plays. Select a line to jump to it, replay or loop a line, slow playback, or hide English for listening practice. Every category has at least ten conversations; ten is the minimum, rather than a limit. See [conversation player notes](dictionary/CONVERSATIONS.md) for timing and scope.

The dictionary now shows **Listen** controls for recorded headwords, listed variants, examples, and expressions. Audio loads when you press a control. Keep the `dictionary/` and `audio/` folders together so the local links resolve. See [audio integration notes](dictionary/AUDIO_INTEGRATION.md) for catalog rebuilding, coverage, and hosting the files if the app is published.

Choose **English → Celan** beside the dictionary search box and enter an English
word or phrase. Exact recorded meanings appear first, followed by definitions
containing that word or phrase. Each result shows the matching meaning and word
type. The word-type filter applies to the matching sense; the Celan A–Z filter
is hidden in this mode. Choose **All dictionary fields** to search Celan spellings,
notes, categories, and other fields as before.

Results initially show 100 matches, with a “Showing X of Y results” count.
Use **Load more** to reveal the next 100. Changing a search or filter starts a
fresh batch; all matches remain accessible in their original ranked order.

English lookup covers the app's approved senses, including vocabulary
expansions, roots, morphology, supplemental entries, and creatures. Capitalization,
punctuation, and an initial “to” in verb meanings are normalized. It does not infer
unrecorded synonyms or invent translations. New entries are indexed when the app
loads; edit `dictionary/app_data/` and regenerate its embedded data after CSV edits.

Run `node dictionary/app_data.test.cjs` to check source links and offline-bundle parity.
