# Offers, permission and ability

15 December 2026 · [Creator decision](review.md#11-carrying-an-object) · [Previous baseline](everyday-audit.md)

## What changes for the learner

| Question | Before | Now |
|---|---|---|
| Can I carry the bowl? | Only explicit ability | *Ra vekaen I drenvor?* first, with *Ra vekaen I drenvor lianeth?* for ability |
| May I carry the bowl? | Added *rethlian*, suggesting possibility | *Ra vekaen I drenvor?* |
| Shall I carry the bowl? | Declined | *Ra vekaen I drenvor?* |
| Am I able to carry the bowl? | Declined | *ra vekaen I drenvor lianeth?* only |

The [planner](../../dictionary/app_data/phrase_builder_content.js) checks the actor, verb sense, recipient or object, and English cue before selecting an exchange. Volunteering and asking permission share a single wording. Explicit ability uses GR-V4-0002. Original source matching remains separate.

The carrying rule uses a reviewed bowl example and an engineering selection of portable objects. It preserves possession and demonstratives. Tests varied the lamp, toolkit and book across all three cues. These extensions are built from rules. No variant inherits a scene recording. Negative questions, unnamed objects and extra modifiers are outside this offer rule. The independent pronoun variation for “May I speak with him?” follows [My sister, turn 3](turn-review.md#volume-01-scene-02). Other unverified first-person permission questions can now decline instead of inserting *rethlian*. Statements of possibility remain available.

## Fixed audit comparison

Run `node dictionary/app_runtime.test.cjs` and `node dictionary/app_runtime.test.cjs --everyday-audit` from the project root. The comparison starts after the two help rulings.

| Measure | Before | After |
|---|---:|---:|
| Everyday first answers from sources | 13 | 14 |
| Everyday first answers from rules | 53 | 52 |
| Everyday declines | 54 | 54 |
| Flagged controls out of 15 | 10 | 0 |
| Whole turns matched out of 360 | 152 | 158 |
| Whole turns matched with scenes disabled | 24 | 25 |

- PE-UHEI1-0015 now accepts both reviewed glosses, including “I need help”. The original source and recording ID remain intact.
- “See you tomorrow” no longer commands someone to see themselves. The learner can select “Farewell!” or “See you soon!” with a warning about lost detail. Neither establishes a translation for tomorrow. “Love you” offers the documented full sentence for confirmation.
- The remaining changed everyday outputs were messages for “I’m fine”, “I’m scared”, “I’m on my way” and “I’m sorry”. A finite set of likely states and locations protects against mistaken names. Unknown capitalized words can still be ambiguous. Explicit introductions, May and “Trust me” passed.
- Commands and present ongoing clauses referring to yesterday now decline. Passing these controls measures only the targeted failures.
- The scene filter now distinguishes “this morning”, “this afternoon” and “this evening” from unresolved references. Six complete turns returned, including both timed help questions. With scenes disabled, “May I speak with her?” matched through the permission pattern. These counts measure wording recall.
- The runtime suite passed 2,188 documented sentence IDs, 96 combinations, 49 existing focused checks and additional intent, boundary, source and simulated interface assertions. No visual device check was performed.
