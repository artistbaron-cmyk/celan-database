# Celan Markdown pack for NotebookLM

Prepared 2026-12-09 from current Dictionary App sources. Upload the **10 Markdown files in `sources/`** together to one notebook. The ZIP contains the same ten files; extract it to access them.

This reading edition removes internal database IDs. Meaning-specific examples name the meaning, and grammar references use rule titles. All grammatical markers are preserved. The original export with IDs is retained in `reference_with_ids/` as superseded project history; it also predates the 2026-12-09 language-framework retirement. Upload the current clean edition only.

Start with `00_Source_Guide.md`, then grammar, all six dictionary parts, expressions, and conversations. Dictionary parts follow alphabetical order and keep each headword together with all its visible meanings and examples.

Included: 1,499 headwords, 1,571 visible senses, 210 optional variants, 9,273 current example placements, 61 grammar records, 107 canon expressions, and 70 conversations. Example placements repeat when the app places the same sentence under multiple words.

Pronunciations, word types, meanings, aliases, variants and their recorded pronunciations, usage, visible word-building information, related words, and national origin/usage are retained where recorded. No missing pronunciation is invented. Five historical example placements and one provisional expression are kept in `excluded_material.json` outside the upload folder. Hidden senses, obsolete source material, and draft proposals are excluded.

`verification.json` records counts, coverage checks, file sizes, and source hashes. `build_pack.py` regenerates the pack from the local app files with Python 3 and Node; no app content changes. Rebuild after future language updates with:

```sh
python3 outputs/notebooklm/build_pack.py
```

Suggested notebook instruction: “Use these current Celan sources. Preserve spelling, pronunciation choices, word types, and distinctions between meanings. Cite source evidence. Label proposed translations and unestablished rules clearly.”
