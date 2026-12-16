# Conversational intent · 15 December 2026

[Baron’s decisions](review.md#8-requests-and-invitations) establish the two contrasts. The [engine](../../dictionary/app_data/phrase_builder_content.js) builds variants from the parsed action, participants, object and time. The first reading is selected initially. Learners can compare both and filter by listener count.

| Prompt | Before, one listener | Additional reading now |
|---|---|---|
| Can you open the window? | *ra kaxaraen Ya shalshan lianeth?* checks ability | *ra kaxaraen Ya shalshan?* asks for help |
| Will you sing with me tomorrow? | *ra nor-aenthaelaen Ya ser I nor shalkinn?* checks plans | *ra aenthaelaen Ya ser I nor shalkinn?* offers an invitation |

The [door](../../dictionary/app_data/conversations.js#L688) and [song](../../dictionary/app_data/conversations.js#L735) retain their original wording, turn IDs and source labels. The modified lines have no borrowed recording. Neither was added to source lookup.

## Scope and checks

- Affirmative “can you” with open or close and a door or window, without a time modifier. Affirmative “will you” with sing or play and “with me”, optionally tomorrow or at noon. The listener acts in both patterns. Explicit pairs and groups skip the count picker.
- Held-out combinations “Can you two close this door?” and “Will you all play with me at noon?” each produced two readings with the correct roles and modifiers. These are engineering extensions from the reviewed patterns, including [play](../../dictionary/app_data/conversations.js#L789). They have no independent creator ruling.
- Negative requests, other companions, and broader schedules remain outside these choices. “Can you not open the window?” still asks for clarification about negation. A missing intent choice elsewhere does not establish that the alternate meaning is impossible.
- The [runtime suite](../../dictionary/app_runtime.test.cjs) passed for 2,188 documented sentence IDs, 96 combinations, 49 focused checks and the added intent, source, audio and filter assertions. UI checks used the simulated DOM.

## Same-input comparison

Running the [everyday audit](everyday-audit.md) before and after gave identical results for all 120 prompts (13 source, 53 built, 54 declined) and all 15 controls (10 risks remain). No new failures appeared in these checks. The two changed prompts above were tested separately.

| 360 turns | Match | Other wording | Declined |
|---|---:|---:|---:|
| Normal, before and after | 152 | 0 | 208 |
| Scene lookup disabled, before | 20 | 15 | 325 |
| Scene lookup disabled, after | 23 | 12 | 325 |

The three gains were the door, singing and playing turns used to design the rules. They show that generation can reproduce the examples. They provide no independent estimate of accuracy.
