# Celan Language Engine — working roadmap

**Updated 18 December 2026 · Addressing the first release acceptance gaps**

Use the [sentence composition engineering roadmap](engineering-roadmap.md) for implementation milestones, acceptance checks and the division between engineering and language review.

See the [scope map](scope-map.html) for the proposed first release, coverage by topic and longer-term options.

Read the [design philosophy](design-philosophy.md) for the reasoning behind the engine, Baron’s creative examples and the boundaries of contemporary canon.

Build an offline Phrase Builder that helps someone express a thought in contemporary Celan, understand why the wording fits, and choose among genuinely different readings. Keep the language knowledge reusable across the app. Start with ordinary conversations on a phone.

**Current work** — The Phrase Builder now asks where the village gate and Nara’s lamp are using the same `possessor-ka` rule. The acceptance rerun now returns wording for the lamp question (E509). [Village gate review](../raft-story-review.md) · [Acceptance exercise](acceptance-review.md)

“Nara has Dalen’s six coins with her” (E503) now yields *rinaen Dalen-ka senar shena an Nara.* The builder reads “with her” as referring to the named holder, while keeping Dalen as the owner and six as the count. It also offers *ser Nara* for accompaniment. [Holder and owner review](review.md#f04--the-holder-and-the-owner)

Two people can now propose a meeting at an explicit place. The acceptance prompt “Shall we meet at the market tomorrow?” (E602) yields *Ra rinaen Inko servok an evan nor shalkinn?* The fixed benchmark still has 101 direct results in 120 prompts. [Meeting review](review.md#22-availability-readiness-meeting-and-missing-items)

“Will you all be free tomorrow morning?” (E601) now opens with *Ra nor-rinaen nor an Yalin nor shalkinn nor kinnmor?* A second option asks specifically about being free of duties. Both keep the group, the day, and the morning. [Availability review](review.md#22-availability-readiness-meeting-and-missing-items)

**Next** — Continue with the remaining ownership and plans gaps. The December 16 acceptance snapshot recorded 37 provisional fits on 60 prompts, with ownership and plans each at five of ten.

**Latest results** · [48 unfamiliar sentences and five learner reports](transfer-audit.html) · [All 50 workbook answers](workbook-review.md) · [Request audit](request-audit.md) · [Creator rulings](review.md#16-knowledge-certainty-and-comprehension) · [Repetition audit](repetition-audit.md) · [Offers and permission audit](offer-audit.md) · [Turn review](turn-review.md)

[First experiment results](intent-audit.md) · [Baron’s rulings](review.md#8-requests-and-invitations)

## The first experiment

| Current conversation | Change one detail | What the engine should preserve |
|---|---|---|
| In [The door](../../dictionary/app_data/conversations.js#L688), Toren asks “Can you open the door?” because it is stuck. | “Can you open the window?” | A request for help remains plausible. Asking whether someone is able to do it is a second reading. |
| In [Learn the song](../../dictionary/app_data/conversations.js#L735), Toren asks “Will you sing with me?” | “Will you sing with me tomorrow?” | The invitation remains plausible alongside a question about future plans. Both readings must retain tomorrow. |

The builder now offers purpose before listener count for the reviewed patterns. It preserves exact conversation turns and labels new combinations as built from rules. The window and tomorrow variations remain outside the lookup table. See the [audit](intent-audit.md) for scope, tests and limitations.

## Decisions to carry forward

| Area | Working decision |
|---|---|
| Language standard | Default to contemporary Celan and its VSO grammar. The Decree is Old Celan. Its subtitles can be interpretive. The songs’ verbless constructions are artistic liberties. Neither establishes an everyday rule. Retired development material stays retired, including the earlier app’s expressions. |
| Authority | Use Baron’s explicit decisions and [current app sources](../../dictionary/app_data/README.md). Surface conflicts with examples. Generated text, historical material, research notes and passing tests cannot establish canon by themselves. |
| Multiple wordings | Preserve legitimate alternatives. Check personal possession, participant number, inclusivity, negation, aspect and time separately. [Creator clarifications](review.md) and [relative days](days.md) cover decisions already made. |
| Word formation | Prefer established whole words and senses. Explain supported roots and affixes. Keep proposed compounds outside learner results until reviewed. |
| National voice | Consider culture when interpreting context and choosing supported wording. Preserve the speaker’s purpose. Label a cultural comparison separately when the image, address or meaning changes. Avoid assumptions about an individual based on nationality. |
| Learning experience | Recover the earlier app’s strongest teaching features. Put the answer first, then offer word breakdown, derivation, a brief explanation of nuance and relevant national comparisons. Make detail optional on a phone. |
| Technology | Keep core translation, explanations and validation local. Keep editable knowledge separate from presentation. An optional AI Scholar remains an idea for later evaluation. No runtime AI dependency is planned. |

## Baseline and priorities

The original [everyday audit](everyday-audit.md) returned **66 answers in 120 prompts**. The first result came from a source 13 times and from rules 53 times. The other 54 were declined. Ten of 15 targeted checks flagged risks. These figures measure behavior on chosen prompts. They do not establish accuracy.

**Priorities and progress**

1. **Correct misleading answers.** The [latest audit](workbook-review.md) cleared all 15 targeted controls. Continue testing for other cases. Catch farewells becoming commands, capitalized states becoming names, and orders to act yesterday. Preserve direct requests like “Trust me” and explicit introductions. Track these alongside the intent work.
2. **Recover current evidence.** PE-UHEI1-0015 and six timed turns are now available. Review equivalent glosses such as “I need help” in PE-UHEI1-0015. Keep distinct turns, alternate glosses and longer recordings separate.
3. **Expand everyday coverage.** Prioritize repetition and clarification, then needs, possession, time and plans. Change one speaker, object or modifier at a time. Test unfamiliar combinations before expanding further.
4. **Deepen explanations and national voice.** Start with documented contrasts. Show what the wording means, why someone would choose it and where the evidence ends.
5. **Reassess scope.** Let independent results guide any investment in reverse translation, grammar checking, game integration, creative registers or an optional Scholar. These are possible future uses.

## How to continue without the chat

Use the [engine](../../dictionary/app_data/phrase_builder_content.js), [page controller](../../dictionary/script.js) and [runtime checks](../../dictionary/phrase_engine_checks.cjs) for present behavior. Read the [protocol comparison](protocol-review.md) for the experiment, the [architecture](architecture.md) for design detail and the [grammar map](rules.md) for coverage. Earlier reports are dated evidence. This page tracks direction.

Run from the project root.

```sh
node dictionary/app_runtime.test.cjs
node dictionary/app_runtime.test.cjs --everyday-audit
```

The second command prints JSON for the 120 prompts, 15 controls and 360 conversation turns. Review changed meanings as well as counts. Compare the same inputs before and after each change. Keep new challenge cases separate so the baseline stays comparable.

**Update this page at the end of each milestone.** Change the status and next action, record any creator decisions with their evidence, and link the latest test results. Keep detailed investigations in separate files.

| Date | Completed | Next decision |
|---|---|---|
| 15 Dec 2026 | Runtime checks passed for 2,188 documented sentence IDs, 96 combinations and 49 focused checks. Everyday baseline reproduced. No intent changes shipped in this review. | Determine which parts of the door request and singing invitation can vary while retaining their conversational purpose. |
| 15 Dec 2026 | [First intent experiment](intent-audit.md) passed. Baron confirmed the roles of *lianeth*, unmarked invitations and explicit *nor-*. | Separate farewells from commands. |
| 15 Dec 2026 | [Four offers of help](review.md#9-offering-help) now use the same question frame. [Checks passed](conversation-families.md#decisions-for-baron). | Confirm the reversed roles in an immediate request for help. |
| 15 Dec 2026 | [Everyday requests for help](review.md#10-everyday-requests-for-help) now preserve the same neutral wording for three English cues. [Regression checks passed](conversation-families.md#decisions-for-baron). | Compare volunteering and seeking permission to carry a bowl. |
| 15 Dec 2026 | [Carrying offers and permission](offer-audit.md) share plain Ra. Explicit ability uses lianeth. All targeted controls passed. | Compare aen and kel for repetition. |
| 15 Dec 2026 | [Repetition and register](repetition-audit.md) · Baron confirmed the contrast between wording and breath. The builder offers two reviewed excerpts. | Preserve courtesy and question form. |
| 15 Dec 2026 | [Request type and address](repetition-audit.md#follow-up-after-the-address-ruling) vary independently for repetition. 68 of 120 prompts answered. | Compare acknowledgment, sight and understanding. |
| 15 Dec 2026 | [Response wording](review.md#14-acknowledgment-comprehension-and-affirmation) distinguishes acknowledgment, comprehension, affirmation and sight. The audit matched 162 of 360 conversation turns and 27 with scene lookup disabled. The 120 everyday prompts and 15 controls were unchanged. | Compare asking what a word means with requesting an explanation. |
| 15 Dec 2026 | [Meaning questions and repair](review.md#15-asking-about-meaning) distinguish a word, a speaker’s point and a new explanation. The audit matched 163 of 360 turns and 28 with scene lookup disabled. The fixed 120 prompts still yield 68 direct answers, with a new clarification choice for “What does that mean?” All 15 controls stayed clear. | Review uncertainty and saying “I don’t know.” |
| 15 Dec 2026 | [Knowledge and requests](request-audit.md) · 70 of 120 prompts answered and 164 of 360 turns reproduced. Shared request rules cover selected controllable actions. | Compare needing, wanting, having and requesting water. |
| 15 Dec 2026 | [Everyday workbook](workbook-review.md) · 24 additional direct results. The 120 prompts now yield 94 direct answers, 10 clarifications and 16 declines with related choices. The engine matches 166 of 360 turns, including 32 without scene lookup. | Review exact counts, additional amounts, sharing and possession. |
| 15 Dec 2026 | [F01–F05](review.md#18-counting-extra-water-sharing-and-possession) distinguish counting, addition, sharing, holding, owning and two possessives for a friend. 94 direct, 12 clarifications and 14 declines. All 15 targeted controls stayed clear. | Check new situations with changed participants. |
| 15 Dec 2026 | [48 unfamiliar prompts](transfer-audit.html) produced 29 constructions and 19 declines. Review found 28 provisional fits and one uncertain command. Five separate [learner prompts](transfer-audit.html#reports) now produce rule-built answers for transport or guidance, meal preparation, joint travel and dual accompaniment. | Check the dinner wording and recipient rules. |
| 16 Dec 2026 | [Participant tracking](engineering-roadmap.md#first-milestone) keeps the listener explicit in the negative book command and retains the beneficiary in the lamp offer. The 48-sentence set now returns 30 constructions. The 94 everyday answers are unchanged. | Generalize holders and owners across noun phrases and pronouns. |
| 16 Dec 2026 | [Possession and availability](engineering-roadmap.md#second-milestone) use shared roles for names, pronouns and groups. The 48-sentence set returns 33 constructions. The 94 everyday answers are unchanged. | Combine existing clause patterns with time, place and quantity. |
| 16 Dec 2026 | [Sentence composition](engineering-roadmap.md#third-milestone) preserves both parts of a time phrase and combines quantity with delivery roles. The 48-sentence set returned 35 constructions and one clarification. | Improve choices for ambiguous intent and reference. |
| 16 Dec 2026 | [Clarification](engineering-roadmap.md#fourth-milestone) distinguishes a sharing proposal from permission and nearby objects from distant ones. The 48-sentence set returned 36 constructions and two clarifications. | Check candidates for lost or changed details. |
| 16 Dec 2026 | [Candidate validation](engineering-roadmap.md#fifth-milestone) rejected 17 deliberately altered candidates. Interface checks confirmed the explanation shown when a beneficiary or negation changes. The 94 everyday answers and 36 unfamiliar constructions are retained. | Explain the selected meaning and grammatical choices. |
| 16 Dec 2026 | [Explanations](engineering-roadmap.md#sixth-milestone) connect the selected delivery or possession meaning to its Celan forms. Interface and engine checks passed. Both audits retained their scores. | Review fresh situations and their clarification paths. |
| 16 Dec 2026 | [60 fresh prompts](engineering-review.html) returned 36 direct constructions and two clarifications. Engineering review counted 37 provisional useful outcomes. One feedback defect was fixed and a [six-question creator review](creator-review.txt) is ready. | Improve greeting composition and equivalent quantity phrases, then review the remaining 120 gaps. |
| 16 Dec 2026 | [Creator review](review.md#19-creator-review-of-six-fresh-sentences) corrected group overlap and the third-person carrying favor, approved the elder request and extra-water wording, and clarified custody versus physical holding. The 60-prompt rerun returns 35 direct results and two clarifications. | Improve greeting composition and equivalent quantity phrases. |
| 16 Dec 2026 | [Follow-up batch](engineering-review.html) combines greetings with address, treats “no more than” as an upper bound and preserves a moment in taking requests. The 60 set now returns 40 direct constructions. The original everyday set retains 94. | Work through the remaining everyday clarification paths and wording gaps. |
| 16 Dec 2026 | [Kadzhiren](brother-proposal.md) adds an everyday word for brother, with the creator's Braon pronunciation and two Ayinde examples. The fixed set reaches 95 direct results. | Follow the learner choices on the other 25 prompts. |
| 16 Dec 2026 | [Clarification paths](clarification-audit.md) preserve destinations, additional water and the requested kind of explanation. The 95 direct results remain. | Review open wording in one [offline batch](next-language-review.md). |
| 16 Dec 2026 | [Borrowing, sharing and bowls of water](engineering-roadmap.md#ninth-milestone) combine the new rulings with the existing request and time patterns. Coverage rises to 96/120 everyday prompts and 37/48 transfer prompts. | Continue with the unsettled meanings on the [offline review sheet](next-language-review.md). |
| 16 Dec 2026 | [Desire, pace and social replies](engineering-roadmap.md#tenth-milestone) add two direct answers and six new context paths. | Keep L2 and L3 together on the [offline review sheet](next-language-review.md). |
| 16 Dec 2026 | [Availability, readiness, meeting and missing items](engineering-roadmap.md#eleventh-milestone) finish the wording review. The fixed benchmark reaches 101 direct results. | Check the wider experience with fresh prompts and review the answers for meaning. |
| 16 Dec 2026 | [Acceptance exercise](acceptance-review.md) checks 60 new prompts through the form and its follow-up choices. The rerun reaches 37 provisional fits. | Improve the ownership and plans cases, then assess a fresh set. |
