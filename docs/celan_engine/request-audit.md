# Knowledge and requests · 15 December 2026

The [creator rulings](review.md#16-knowledge-certainty-and-comprehension) cover the three kinds of uncertainty and the request pattern. The [engine](../../dictionary/app_data/phrase_builder_content.js) uses the selected verb sense, its required participants and the learner’s cue to choose the opening particle.

## Fixed prompts

| Measure | Before | After |
|---|---:|---:|
| Direct answers across 120 prompts | 68 | 70 |
| First answer from a source | 15 | 15 |
| First answer built from rules | 53 | 55 |
| Targeted risks flagged out of 15 | 0 | 0 |
| Whole turns matched out of 360 | 163 | 164 |
| Matches with scene lookup disabled | 28 | 31 |

“I don’t know” and “Please sit down” gained answers. “Please help me” and “Please give me water” now use *Vael*. “Hold my hand” and “Open the door” now name *Ya*. The extra whole-turn match is the invitation in Wood for the hearth. With scene lookup disabled, closing the window, waiting a moment and carrying the hammer now match. The song response lacks the introductory *Ka* and the visual check adds *lianeth* in that run. The figures measure matching and coverage.

## Tests and limits

The [runtime suite](../../dictionary/app_runtime.test.cjs) passed 2,188 sentence IDs, 96 combinations, 49 existing focused checks and the added tests. The [request checks](../../dictionary/phrase_engine_checks.cjs) cover four English cues across nine actions, explicit ability, timed plans, joint invitations, negation and social address. Simulated interface tests cover uncertainty, respectful address, cultural guidance and audio. Physical phone testing remains open.

The request pattern uses selected actions and complements. The engineering extensions include a book or lamp in place of water, selected time and possession changes, and a respectful-address option. These are built from rules and need independent review for naturalness. The planner supports bringing an item to the speaker. Further recipients, references such as “it” outside a known scene and more complex conditions still need review. Unknown wording may be declined. The greater certainty of a statement still depends on the context the learner supplies.
