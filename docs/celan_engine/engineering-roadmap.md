# Sentence composition engineering roadmap

16 December 2026 · First release acceptance exercise run and reviewed

[Product roadmap](roadmap.md) · [Architecture](architecture.md) · [Language decisions](review.md) · [48-sentence review](transfer-audit.html)

**Goal.** Let a learner change one part of a sentence and trust the builder to preserve everything else. Start with people, objects and ownership. Keep the current offline Phrase Builder usable throughout.

## What success looks like

Imagine Nara hands Toren two coins. He still has them when she asks for them back.

| What Toren says | Who holds the coins | Who owns them | What the builder should do |
|---|---|---|---|
| I have Nara’s two coins with me. | Toren | Nara | Keep the name and the count. Offer the supported presence and accompaniment forms. |
| She has my two coins. | She | Toren | Change both roles independently. Keep the count. |
| I have two coins with me. | Toren | Unspecified | Leave ownership open. |
| I own two coins. | Unspecified | Toren | Leave the location open. |
| I have two coins. | Depends on reading | Depends on reading | Offer having them on hand and owning them as distinct readings. |

These are meaning checks. [F04](review.md#f04--the-holder-and-the-owner) supplies the language decision behind them. A new combination can be built from rules while the exact wording still needs a speaker’s review.

## Starting point

These results record the starting point of the first seven-milestone cycle. Count a prompt once, even if the builder offers several wordings. See the eighth milestone for the current run.

| Check | Result at start | Use |
|---|---|---|
| [Everyday prompts](workbook-review.md) | 94 of 120 direct, including 15 from sources and 79 built. Another 12 ask for context and 14 decline. | Detect lost coverage and changed meanings on familiar inputs. |
| [Unfamiliar sentences](transfer-audit.html) | 29 of 48 returned Celan before the change. The first review found 28 provisional fits and one uncertain command. The milestone rerun returned 30 of 48. | Diagnose weak spots. These cases are now known to the team. |
| Conversation turns | 166 of 360 matched, 32 with scene lookup disabled. | Track source recall separately from construction. |
| Targeted controls | 0 of 15 flagged. | Preserve specific safeguards and add a check for each discovered failure. |

None of these scores estimates accuracy across Celan. Keep the proposed 60-prompt release exercise separate.

## Milestones

Each milestone should leave a working builder. Start with a single family of sentences, run the proposed behavior beside the existing behavior in tests, and review the differences before switching that family over. Validation and explanation begin with the first change.

| Order | Engineering work | Evidence of completion |
|---|---|---|
| **1 · Identify participants** | Trace the actor, item, owner, recipient and beneficiary in requests and offers. Preserve negation and listener count. | E4 and E7 below have role checks, accurate learner feedback and a regression test for each contrast. |
| **2 · Represent meaning once** | Give names, pronouns and noun phrases the same representation for holder, owner, quantity and reference. Preserve the original spelling of names. | [Implemented for the reviewed possession family](#second-milestone). A4, A5 and A7 use a shared construction. |
| **3 · Combine rules** | Build noun phrases, participant roles, place and time independently. Let the selected verb sense determine which combinations it accepts. | [Implemented for the first composition cases](#third-milestone). Destination, recipient, amount and time have separate checks. |
| **4 · Resolve ambiguity** | Keep plausible readings separate. Ask a short question only when the answer affects the output. | [Implemented for the first clarification cases](#fourth-milestone). Purpose and reference choices preserve the other details. |
| **5 · Check the result** | Compare every candidate with the input roles, number, polarity, scope, time and source evidence before ranking it. | [Implemented for simple active clauses and possession](#fifth-milestone). Tests reject altered participants, counts, negatives and time. |
| **6 · Explain the wording** | Use the same meaning and evidence to show what changed, why a choice matters and where a rule stops. | [Implemented for delivery and possession](#sixth-milestone). Explanations follow the selected purpose, participant and time. |
| **7 · Test independent use** | Give a reviewer fresh situations with the intended meanings recorded before the run. Include unfamiliar combinations and deliberate near misses. | [First 60-prompt engineering run completed](#seventh-milestone). The implementing assistant assessed the results. Creator review remains open. |
| **8 · Test the paths after clarification** | Follow every suggested choice. Keep the original details and distinguish supported readings from related rewrites and open wording gaps. | [Implemented and audited](#eighth-milestone). Directions share a construction, extra water stays extra through all choices, and price and quantity have separate outcomes. |
| **9 · Combine the reviewed wording** | Express borrowing, permission to share and the distinction between measuring water and carrying its containers. | [Implemented and verified](#ninth-milestone) through the whole delivery request and the everyday and transfer audits. |
| **10 · Apply contextual wording** | Keep the roles in a wish explicit, express preference and speech pace, and help the learner choose social wording that fits the exchange. | [Implemented and verified](#tenth-milestone) in the app and through every everyday follow-up path. |
| **11 · Complete the wording review** | Ask about availability and readiness, propose a meeting and report a missing item. | [Implemented and verified](#eleventh-milestone). Availability, meeting and loss add direct results. Readiness offers contextual choices. |
| **12 · Exercise everyday use on fresh prompts** | Give each of the six situations ten new prompts and assess wording reached through the app. | [First pass completed](#twelfth-milestone). The first run found 34 provisional fits. Five prompts improved after targeted fixes, and the same set reached 37 provisional fits. |

## First milestone

**Deliverable.** A tested path for giving and carrying that can tell who acts, who benefits, what moves and what must stay unchanged. The first change belongs in the planner and its tests. The dictionary and app layout can stay in place.

| Case | Before | After |
|---|---|---|
| [E4](transfer-audit.html#E4) · “Don’t give him my book.” | The result was *va ver tal I-ka lianbelrin var La!* The addressed person was implicit. | *Va ver tal Ya I-ka lianbelrin var La.* The planner carries the actor, item, owner and recipient into the result. |
| [E7](transfer-audit.html#E7) · “Can I carry the lamp for you?” | The builder recommended a single item. The input already had one lamp. | *Ra vekaen I shalkor an Ya?* The learner can also choose the explicit ability reading. Both retain the person the carrying is for. |

### First implementation checklist

- [x] Capture E4 and E7 and their nearby contrasts in [engine tests](../../dictionary/phrase_engine_checks.cjs). Assert roles and feedback as well as text.
- [x] Parse transfer roles before choosing the request wording. Carry them from the [planner](../../dictionary/app_data/phrase_builder_content.js) into the rendered candidate.
- [x] Test changes of owner, recipient and listener count. Include a request, an explicit ability check and a destination question with the same Celan surface form.
- [x] Verify in the [simulated interface](../../dictionary/app_runtime.test.cjs) that both readings retain the beneficiary and that an unsupported relationship gets a specific message.
- [x] Rerun both audits. E4 and E7 were the only changed prompts in the 48-sentence set. The 120 everyday results, 15 controls and 360 conversation results match the prior run.

**Done when** neither case can silently lose a participant, E7 no longer gives irrelevant advice, and every unresolved wording is visibly held for review. Track a safe decline separately from a successful translation.

### Wording and review

Baron confirmed *an Ya* for carrying on someone’s behalf. For the negative book command, the implementation uses explicit *Ya* from the established negative command pattern and retains *var La*. Whether a shorter negative command sounds natural remains open. Arbitrary named beneficiaries and carrying offers with additional time phrases remain outside this change. [Language decisions](review.md#11-carrying-an-object)

Use the existing decisions for routine implementation. Collect any remaining meaning or naturalness questions into one review when there is enough material to assess together.

## Second milestone

The same possession pattern now tracks the item, quantity, demonstrative, holder, owner and relation. It applies to counted coins and selected everyday items such as books, lamps and water. Named people retain their spelling. “We” can be an inclusive group, a pair or an exclusive group, and an explicit group size narrows the wording.

| Prompt | Result |
|---|---|
| [A4](transfer-audit.html#A4) · “He has my two coins.” | *Rinaen I-ka del shena an La.* The speaker owns two coins and another person holds them. The accompaniment form uses *ser La*. |
| [A5](transfer-audit.html#A5) · “We have three coins with us.” | Offers *an* and *ser* with *Ilin*, *Inko* and *Imen*. Ownership is left open. |
| [A7](transfer-audit.html#A7) · “Do you have a book with you?” | Offers the same availability readings as “Do you have a book?” and retains the listener-count choices. |
| [A6](transfer-audit.html#A6) · “I don’t own these coins.” | Declines with a specific explanation. Denying ownership needs a construction that leaves their presence and location open. |

The 48-prompt rerun yielded 33 constructions, up from 30. The 94 direct everyday answers, 12 clarifications, 14 declines and 15 targeted controls matched the last run. Independent review of naturalness is distinct from these construction checks.

## Third milestone

The planner reads the day and time of day separately. For delivery requests, it builds the item and recipient before adding the time. The request and explicit ability readings share the same item, count, recipient and time. The bowl plural uses the consonant-final rule in GR-V2-0001. The recipient uses the pattern in the [flower exchange](../../dictionary/app_data/conversations.js#L57).

| Prompt | Result |
|---|---|
| [F2](transfer-audit.html#F2) · “Will you two go to the market tomorrow morning?” | *Ra nor-var Yako an evan nor shalkinn nor kinnmor?* Both parts of the time and the dual listener remain explicit. |
| [E1](transfer-audit.html#E1) · “Will you bring my sister a book?” | *Ra vekaen Ya lianbelrin an I-ka serilin?* One listener is shown here. The builder offers the other listener counts too. |
| [C6](transfer-audit.html#C6) · “I need some more water.” | Offers the reviewed ways to ask for an additional portion or to explain a purpose. An explicit request for some more water uses *som dren sera*. A little more uses *felin dren sera*. |
| “Can you two bring three bowls to my sister tomorrow morning?” | *Ra vekaen Yako tren drenvorin an I-ka serilin nor shalkinn nor kinnmor?* The explicit ability reading adds *lianeth*. |

The unfamiliar set returned 35 of 48 constructions, up from 33, with one clarification for C6. The 120 everyday results and 15 targeted controls matched the last run. The scene-disabled check matched one more turn, “Will you help me with the bowls?”, for 33 matches. Normal scene recall stayed at 166 of 360.

## Fourth milestone

The builder asks what the speaker means before choosing a sharing construction. Giving requests with an ambiguous “that” ask where the object is while retaining the recipient, listener count, tone and time.

| Prompt | What happens |
|---|---|
| “Can we share?” | Choose a proposal or a request for permission. For a proposal, choose the meal or point to the item. |
| [D5](transfer-audit.html#D5) · “May we share your bread?” | The builder identifies permission from the bread’s owner. It explains the missing construction. |
| [D6](transfer-audit.html#D6) · “Can we split this?” | Choose sharing or dividing into portions. The sharing path retains “this”. The separate portions reading remains unsupported. |
| [D7](transfer-audit.html#D7) · “Shall we share that over there?” | *Ra welaen Inko denla?* uses the established demonstrative for an item away from both people. |
| “Can you two give that to her tomorrow morning?” | Choose *denya* or *denla*. Each result keeps *Yako*, the recipient and both parts of the time. |

The unfamiliar set returned 36 of 48 direct constructions, with two clarifications and ten declines. The everyday set still has 94 direct answers, 12 clarifications and 14 declines. All 15 targeted controls and both scene recall totals were unchanged.

## Fifth milestone

The planner retains an immutable record of the selected grammatical roles and required wording before presenting a candidate. The display path compares the final text with that record in role order. It checks the question form, negation, predicate, participants, quantity, modifiers, day and time of day. A mismatch returns a specific explanation to the learner. Existing checks also verify that the referenced sense and rule identifiers exist.

The checks allow the approved alternatives *ser-ian* and *I-ka ser*. They preserve the original spelling of names. When the input distinguishes a holder from an owner, the validator checks both the wording and those separate assignments.

Seventeen mutation tests deliberately change the actor, recipient, beneficiary, owner, count, day, time of day, question form and negation, or add an unplanned phrase. Each changed candidate is rejected. Two interface tests simulate corruption immediately before the display check and verify that the learner receives an explanation.

The validation covers simple active clauses and the reviewed possession patterns. Passives, governing verbs, compound sentences and manually supplied constructions continue through their existing regression checks. Independent linguistic review still assesses whether the parsed meaning and chosen Celan rule fit the input.

Both audits retained their results, with 94 direct everyday answers and 36 direct constructions in the unfamiliar set. The runtime suite and offline data check passed.

## Sixth milestone

Generated giving, carrying and delivery results now offer a collapsed “What this says” section. It maps the selected purpose, actor, item, recipient or beneficiary and time to their Celan forms. Each part includes a short explanation. Negatives identify *ver*. Ability questions explain *lianeth*. The engine builds these explanations from the same clause and participant records used for generation.

Possession results identify the item, owner and holder. A stated owner is distinct from the person holding the item. Availability leaves the owner unspecified when the input does. An ownership statement leaves the location unspecified.

The existing “Words and grammar used” section supplies the word meanings and rule references. Source quotations retain their source display and matching audio. The explanation carries its sense and rule identifiers for testing.

Tests inspect the explanations for a timed delivery, its ability reading, a personal favor, a negative request and several ownership contrasts. Interface checks verify that each explanation sits inside its result card, begins collapsed, preserves names and retains the audio behavior.

The runtime and offline data checks passed. Both sentence audits retained their results, with 94 direct everyday answers and 36 direct constructions in the unfamiliar set. The new explanation section covers giving, carrying, delivery and possession patterns. Other constructions continue to use their existing notes.

## Seventh milestone

The [60-sentence review](engineering-review.html) uses ten fresh prompts in each proposed everyday situation. Each goal was saved before testing. A normalized novelty check compared the prompts against 43 source, test and documentation files. Two known examples were replaced before the run.

The first run returned 36 direct constructions, two clarifications and 22 declines. Engineering review found provisional fits for the 36 direct results. One clarification resolves the reference, and one partly supports a sharing proposal while its permission branch remains open. This gives 37 provisional useful outcomes out of 60. Every situation is below the proposed eight-per-ten target.

R104 exposed misleading feedback for a respectful name question. The builder treated it as a command and suggested malformed rewrites. The fix applies that advice only to inputs parsed as commands. The two saved snapshots show the response before and after that change.

Baron’s [six rulings](review.md#19-creator-review-of-six-fresh-sentences) corrected the inclusive-group seeing reading and the third-person favor. They also approved the elder request, extra-water wording and two past states, and distinguished custody from physical holding. The resulting run returns 35 direct constructions and two clarifications, including one fully resolved reference. The original first-run snapshot remains available for comparison.

The next batch implemented greetings with names or honorifics, the upper-bound phrase “no more than” and a moment in permission to take an item. That 60-prompt run returned 40 direct constructions and two clarifications. The original 120 retained 94 direct results, and seven more conversation turns matched with scene lookup disabled, bringing that comparison to 40 of 360.

## Eighth milestone

The [clarification audit](clarification-audit.md) follows every choice from the 25 everyday inputs without a direct result. It records 31 paths ending in a wording after clarification, 30 ending in related wording after a decline, and two explicit stops. These counts are mechanical paths, not a language accuracy score.

The routes use existing rules for directions, place, addition and cooking. The review distinguishes neutral liking from praise or affection, and a quantity question from a price question. The fixed 120 now return 95 direct results, 11 clarifications and 14 declines. The 48 transfer prompts retain 36 direct results; 360 conversation comparisons and 15 controls stay unchanged. The [creator review sheet](next-language-review.md) collects the remaining decisions for one offline pass.

## Ninth milestone

The [three creator rulings](review.md#20-borrowing-permission-to-share-and-bowls-of-water) now drive the borrowing choices, permission for a pair to share and the bowl phrases. The borrowing result can promise return explicitly. The sharing result keeps the listener’s ownership and lets context identify the speaker’s companion.

“Can you bring my sister two bowls of water tomorrow morning?” asks the learner to choose a measure of water or two actual bowls containing water. The physical reading produces *Ra vekaen Ya del drenvorin ser dren an I-ka serilin nor shalkinn nor kinnmor?* The measure reading uses *del drenvorin dren*. Both keep the count, the recipient and tomorrow morning. The request and explicit ability readings use the same selected item.

The fixed set now has 96 of 120 direct answers, including the book loan. The transfer set has 37 direct answers of 48, including permission to share the listener’s bread. All 15 controls and both 360-turn comparisons retained their results.

## Tenth milestone

The [creator rulings](review.md#21-desire-speaking-pace-and-social-replies) add direct wording for liking tea and asking someone to speak slowly. A learner expressing a desire for the listener to help can choose a request, wish or the explicit two-clause form. The social prompts lead to context choices, including a separate path for apology and sympathy.

For the bowl delivery, both readings use the reviewed *nor shalkinn an kinnmor*. The sentence, time explanation and validation agree on that wording. The fixed set now has 98 direct answers, 17 clarifications and five declines. The 48- and 60-prompt sets retained their results. [Current path audit](clarification-audit.md)

## Eleventh milestone

The [last rulings](review.md#22-availability-readiness-meeting-and-missing-items) complete the eight-item wording review. Availability keeps today explicit and distinguishes having time from having duties. Readiness offers separate questions for alignment, starting and finished preparations. The meeting proposal commits to tomorrow without naming travel or a destination. The missing-shoes report uses *vrak*.

The everyday set returns 101 direct answers of 120, with 18 context choices and one decline. Progress toward the release target still depends on fresh prompts with independently assessed meanings.

## Twelfth milestone

The [acceptance exercise](acceptance-review.md) recorded the intended meaning of 60 new prompts before running them through the offline interface. The first run had 34 provisional fits. The rerun, after targeted fixes, had 33 direct fits and four fits after a clarification. One additional path preserves the bowls and their contents while still assuming the listener is in the receiving group.

The rerun reaches seven usable results per ten prompts for meeting, repair and help, six for refreshments, and five each for ownership and plans. The original 120 still return 101 direct answers. Continue the release work with new results for ownership and plans, then have another reader assess meaning before the phone check.

## How to measure each change

Run these from the project root before and after each implementation.

```sh
node dictionary/app_runtime.test.cjs
node dictionary/app_data.test.cjs
node dictionary/app_runtime.test.cjs --everyday-audit
node dictionary/app_runtime.test.cjs --clarification-audit
node dictionary/app_runtime.test.cjs --transfer-audit
node dictionary/app_runtime.test.cjs --acceptance-audit
```

Compare the exact answers, notes and follow-up choices. A direct answer can still mislead. A clarification counts as useful only when it resolves a real ambiguity and preserves the original intent. Record results separately for documented wording, constructed wording, clarification, safe decline and misleading output.

For the [proposed release exercise](scope-map.html#route), reserve ten fresh prompts in each of six situations. Aim for at least eight usable outcomes per situation after necessary clarification. Review every role reversal, lost negation, omitted essential detail and mismatched recording before release. These are proposed targets, not achieved scores.
