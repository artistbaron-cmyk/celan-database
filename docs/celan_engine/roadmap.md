# Celan Language Engine — working roadmap

**Updated 15 December 2026 · Current milestone: conversational intent · Implementation pending**

Read the [design philosophy](design-philosophy.md) for the reasoning behind the engine, Baron’s creative examples and the boundaries of contemporary canon.

Build an offline Phrase Builder that helps someone express a thought in contemporary Celan, understand why the wording fits, and choose among genuinely different readings. Keep the language knowledge reusable across the app. Start with ordinary conversations on a phone.

**Next session:** Read the two scenes below and reproduce the four prompts. Show Baron what the current sources establish, what the engine assumes, and which distinctions need a language decision. Then implement the smallest reusable change that preserves intent when one detail changes. No additional app redesign or AI integration is needed for this milestone.

## The first experiment

| Current conversation | Change one detail | What the engine should preserve |
|---|---|---|
| In [The door](../../dictionary/app_data/conversations.js#L688), Toren asks “Can you open the door?” because it is stuck. | “Can you open the window?” | A request for help remains plausible. Asking whether someone is able to do it is a second reading. |
| In [Learn the song](../../dictionary/app_data/conversations.js#L735), Toren asks “Will you sing with me?” | “Will you sing with me tomorrow?” | The invitation remains plausible alongside a question about future plans. Both readings must retain tomorrow. |

Today, the second prompt in each pair loses the conversational reading. All 70 scenes include context, but the builder uses the scene title as a note and indexes selected lines by English wording. A single scene can contain an invitation, a refusal and a suggestion. Assign the purpose to the **individual turn**.

1. **Reproduce and review.** Compare the documented line with the built alternatives. Check the speaker, listener, action, object, time and evidence. Reserve the changed prompts for testing.
2. **Represent the meaning.** Record the turn ID, intent, roles, required details and allowed substitutions. Keep English clues such as “will you” separate from the Celan rule that licenses a wording.
3. **Give the learner a choice when it matters.** For example, offer “Ask for help” and “Ask about ability” before asking about listener count. Skip questions the input already answers.
4. **Verify independently.** Review a representative construction with Baron where the sources leave a real gap. Test fresh inputs that were never added as lookup entries.

### Done when

- [ ] Both original prompts retain their documented Celan and source links.
- [ ] The changed prompts preserve the intended roles, object and time. An unverified reading gets a specific explanation or clarification.
- [ ] A new verb or object and a negative or time variation test the same rule. No exact-answer shortcut passes for generalization.
- [ ] A learner can tell which result is documented, which is built and what changes between readings. Only a matching recording plays.
- [ ] Existing tests pass. The audit records new errors, corrected meanings and remaining gaps. Baron can review a concrete before-and-after example.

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

The [everyday audit](everyday-audit.md) returned **66 answers in 120 prompts**. The first result came from a source 13 times and from rules 53 times. The other 54 were declined. Ten of 15 targeted checks flagged risks. These figures measure behavior on chosen prompts. They do not establish accuracy.

**Proposed sequence after the first experiment**

1. **Correct misleading answers.** Catch farewells becoming commands, capitalized states becoming names, and orders to act yesterday. Preserve direct requests like “Trust me” and explicit introductions. Track these alongside the intent work.
2. **Recover current evidence.** Review equivalent glosses such as “I need help” in PE-UHEI1-0015. Keep distinct turns, alternate glosses and longer recordings separate.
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
