# How much conversational Celan can the engine already support?

15 December 2026 · Editorial investigation following the [first experiment](intent-audit.md)

**Start with who is offering help to whom.** The current sources give three English openings for the same act, an opportunity to change the speaker and listener, and clear cases where a modal changes the meaning.

## What the learner faces

A beginner can reuse a small frame. In *Ra mbaen I Ya?*, the speaker offers help. In *Ra mbaen Ya I nor kilvthal?*, the listener is asked to help this afternoon. Read the person after *mbaen* to find the helper. Switching the two pronouns changes the direction of help. The second sentence also adds time.

A harder skill is hearing what the question does in context. *Ra* introduces an ordinary question. The actor, activity, relationship and likely reply help distinguish a request, an offer, permission and a genuine check. English speakers also have to learn verb-first order, exact pairs and whether “we” includes the listener. This is a judgment about teaching written examples. We have no measured learning times or learner data here.

## Evidence and limits

The [turn review](turn-review.md) gives a working reading for each of 360 turns across 70 scenes. Its 18 overlapping functions are interpretations for review. “Ask” covers information and confirmation, “Clarify” covers resolving a misunderstanding, and “Direct” covers instructions. A reply can serve several purposes. For example, “I don't know the song” reads as hesitation or an indirect decline in context.

- The [visible vocabulary](../../dictionary/app_data/dictionary_senses.csv) contains 281 verb senses among 1,574 senses. The [planner](../../dictionary/app_data/phrase_builder_content.js#L62) explicitly registers English verb forms and argument patterns for 35 distinct verb senses. Other paths handle states and exact examples. This figure measures one part of the parser.
- The [guide](../../dictionary/app_data/grammar_guide.csv) contains 52 rules, eight lessons and a companion. Start with RG-VSO and RG-QUESTIONS-COMMANDS for clause form, GR-V4-0002 for modality, GR-V1-0014 for tense, GR-V4-0003 for suggestions and GR-V4-0005 for participants.
- Among 2,188 distinct [sentence IDs](../../dictionary/app_data/dictionary_examples.csv), 47 contain a Celan question mark. Among conversation turns, 102 contain one, including 87 with a standalone *Ra*. These are punctuation and token counts, not classifications of purpose.
- The runtime audit reproduced 152 turns normally and 23 without conversation lookup. For the 102 turns containing questions the figures are 60 and 12. Matching checks any candidate against the whole recorded line. It cannot measure conversational appropriateness.
- All 151 turns with sentence punctuation followed by whitespace and more Celan text were declined. The lookup deliberately excludes multi-sentence lines. Of the remaining 209 turns, 152 matched and 57 were declined. Preserve full turns and recordings while annotating individual clauses for meaning. A source fragment needs independent review before reuse.

## What transfers across families?

| Family | Evidence | Useful boundary |
|---|---|---|
| Offers and requests | [Kitchen](turn-review.md#volume-01-scene-23) turn 2 and PE-UHEI1-0013 share *Ra mbaen I Ya?* for “Can I help?” and “May I help you?” [Afternoon](turn-review.md#volume-02-scene-03) turns 1 and 4 reverse helper and recipient. | Bind the helper and beneficiary before deciding whether English “can” expresses skill. Keep any time or task. |
| Permission and possibility | [Teacher](turn-review.md#volume-01-scene-03) turn 3 asks to write. [Awl](turn-review.md#volume-02-scene-08) turn 1 asks to borrow. PE-V4-0003 uses *rethlian* for “might”. | “May I” alone cannot justify adding possibility. A listener who can authorize the action is a useful clue. |
| Ability and perception | [Heavy chest](turn-review.md#volume-03-scene-14) turn 2 and [written word](turn-review.md#volume-01-scene-09) turn 3 both use unmarked questions. [Bowls](turn-review.md#volume-02-scene-10) turn 2 explicitly marks ability. | Even a capability check can rely on context. Also distinguish *lianeth-s3* “reliable” in PE-SRD1-0010 from the modal. |
| Invitations, proposals and plans | [Going together](turn-review.md#volume-02-scene-28) turn 5 uses *Ya ser I*. [Market](turn-review.md#volume-02-scene-04) turn 1 uses *Inko*. [Stay a moment](turn-review.md#volume-02-scene-26) turn 4 uses *nor-varan* in a personal request. | Distinguish inviting someone, proposing a joint action and seeking a commitment. A future prefix alone cannot classify the act. |
| Directions, offers and responses | [Coat](turn-review.md#volume-01-scene-05) turn 4 offers clothing. [Window](turn-review.md#volume-01-scene-20) turn 3 directs action. Both use *Va*. | Keep imperative form separate from the social purpose. |
| Clarification and acknowledgment | PE-CNE1-0064 uses *aen* for repetition. [Hearing](turn-review.md#volume-02-scene-28) turn 4 uses *kel*. PE-SP2C-0033 gives *Lia'ser.* for “Understood.” | Keep acknowledgment distinct from visual *shalaen-s2*. Check register before treating the two repetition forms as interchangeable. |

## First change to investigate

The [current parser](../../dictionary/app_data/phrase_builder_content.js#L191) assigns a modal or tense early. The [first experiment](../../dictionary/app_data/phrase_builder_content.js#L389) then removes it for selected actions. Instead, retain the English cue until roles and possible purposes are known.

1. Represent the action sense, actor, beneficiary, companion, object, polarity, number and time. Mark which details were inferred. Keep clause references within a turn and the speaker of each reply.
2. Use reviewed sense properties to suggest possible acts. An offer needs a speaker volunteering an action. Permission needs someone able to grant it. A visual check may simply ask what the listener sees. Allow overlapping readings.
3. Authorize wording separately using the guide, creator rulings and cited constructions. Preserve exact source text and recording scope. If two readings share one wording, explain it once. Ask only when the choice changes the result.
4. Compare first results and all alternatives. Track role reversals, dropped details and unsupported modal additions separately from coverage. Keep the [existing audit](everyday-audit.md) fixed.

### First results before the offer ruling

| Input | Current result | Review |
|---|---|---|
| Can I help? | Ra mbaen I Ya? | Kitchen turn |
| May I help you? | ra mbaen I Ya? | PE-UHEI1-0013 |
| Can I help you? | ra mbaen I Ya lianeth? | Explicit ability takes over from a possible offer |
| Shall I help you? | Declined | Compare the evening offer |
| Can you help me? | ra mbaen Ya I lianeth? | The ordinary request is missing |
| Will you help me? | ra nor-mbaen Ya I? | Compare the unmarked afternoon request |
| May I speak with her? | Ra aen I ser La? | Without scenes the builder adds *rethlian* |
| Say it again. | Declined | Two longer source lines contain a version |

### Decisions for Baron

1. [Resolved for all four offers](review.md#9-offering-help). The planner uses the same neutral question frame and keeps exact source matches separate. Runtime checks passed for all four offers and four boundary cases. The 120 everyday prompts and 15 controls were unchanged. Across 360 turns only “Can I help?” changed with scene lookup disabled, bringing matches from 23 to 24. Normal matches stayed at 152. The turn review above preserves the earlier baseline.
2. [Resolved for everyday requests](review.md#10-everyday-requests-for-help). The runtime suite passed for all three cues and four boundary cases. Only “Can you help me?” changed in the 120 prompts. The ordinary request now omits *lianeth* for each listener count. All 15 controls and 360 turns stayed unchanged relative to the offer update.
3. [Resolved for the bowl](review.md#11-carrying-an-object). The plain question covers both offering and permission. [Results and extensions](offer-audit.md).

These are proposed readings. Reserve other actions, new recipients, negative questions and new times for independent testing. Do not store the probes as new lookup answers.
