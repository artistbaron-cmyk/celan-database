# Kinnshara ser Mahrpral training data

- [Submitted story](submitted.json) preserves the five chapter titles, introductions and 40 bilingual passages in the wording they had on import.
- [Full editorial review](../raft-story-review.md) documents the back-translations, findings and proposed fixes against the app’s dictionary, grammar guide and examples.
- [Revision records](revisions.jsonl) contains 45 records, one per passage or chapter introduction. IDs such as `2.2` indicate chapter and passage. Each passage includes the submitted Celan and English, the review’s independent back-translation and findings, the revised pair, topic tags and a note explaining the change. Introduction records describe continuity edits in English.
- [Revised story](../../dictionary/app_data/raft_story.js) is the edition loaded by the app.

For exercises, use `submitted` as the input, `revised` as the reference answer and `revision_note` as feedback. `review_note` records the original editorial judgment and may include several options. `back_translation` is a diagnostic reading of the submitted text. These are editorial examples for this story and its contexts.

Run the following from the project root. The first check compares the original, review, training records and reader data, then checks vocabulary and selected edits. The second exercises navigation, the English toggle and dictionary lookups in the app runtime. The last checks the complete app data and script list.

```sh
python3 dictionary/raft_story_checks.py
node dictionary/app_runtime.test.cjs
node dictionary/app_data.test.cjs
```
