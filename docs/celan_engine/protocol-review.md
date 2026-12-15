# What to keep from the earlier translator

15 December 2026 · Design review for the offline engine

The earlier app asked a language model to interpret English. Its most useful idea was to ask what the speaker wanted to accomplish. The current app already contains examples of speakers doing that work. Start with those examples. All earlier expressions and wordings are excluded from this review and from proposed imports.

## A small experiment with the current app

I ran these pairs through the offline runtime. The table shows the one-listener reading where available. “Built” means the engine assembled the text. It does not establish canon.

| English | What the app returned | What a learner needs to know |
|---|---|---|
| Can you open the door? | *Ra kaxaraen Ya vorkor?* from [The door](../../dictionary/app_data/conversations.js#L688), plus a built version ending in *lianeth* | Toren is asking for help. The version with *lianeth* explicitly asks about ability. |
| Can you open the window? | Only built readings with *lianeth* | Changing the object should leave the request interpretation available for consideration. |
| Will you sing with me? | *Ra aenthaelaen Ya ser I?* from [Learn the song](../../dictionary/app_data/conversations.js#L735), plus built readings with *nor-* | The scene is an invitation. English “will” can also ask about a future plan. |
| Will you sing with me tomorrow? | Only built readings with *nor-* and *nor shalkinn* | An invitation can specify a day. Keep the day even when the learner chooses the invitation reading. |
| See you soon | Documented farewell, PE-SP2C-0009 | The social function is clear. |
| See you tomorrow | A command with *Ya* as both subject and object | Block that reading. A farewell meaning “soon” cannot supply the missing day. |
| I need help | No result | PE-UHEI1-0015 already gives this meaning alongside “I must be helped.” |
| I must be helped | Built wording matching the same source | A reviewed English alias can restore the source link for both readings. |

The first two pairs reveal a problem with the order of choices. The app can ask how many people are listening before the learner knows what the alternatives mean. Show **Ask for help** and **Ask about ability** first when the distinction matters. Then resolve how many people the speaker addresses. Keep one step when the context already settles the other.

## Seven decisions

The historical references below refer to the earlier project's index.tsx. They identify design ideas only. All examples and evidence for wording come from the current project.

| Earlier method | Decision for the offline engine | Check before release |
|---|---|---|
| Intent, lines 28–33 | Recognize conventional uses of an entire phrase before assuming a command. Keep competing readings when both fit. | “See you tomorrow” cannot become a command. “Trust me” can. |
| Semantic mapping, lines 34–53 | Use [concepts](../../phrase_builder/concepts/concept_map.csv) to find candidates. Require a matching sense, participants and context before generating text. | “Where do you live?” can refer to residence. Do not infer residence from “I feel alive.” |
| Figurative language, lines 54–68 | Prefer current approved expressions with the same function, tone and meaning. If only a related example exists, label it separately. | A related farewell cannot silently replace a specified time. |
| Justification, lines 69–76 | Link each candidate to its current sense, rule or exact turn. Preserve the difference between observed and constructed wording. | Changing a noun removes the claim that the new line was recorded. |
| Invention, lines 77–87 | Retire automatic invention. Describe what is missing and keep proposals outside learner results. | A plausible combination of known roots cannot become a dictionary entry through use. |
| Cultural voice, lines 88–96 | Rank supported alternatives within the chosen meaning. Separate any shift in speaker relationship, imagery or purpose. | Switching national voice must preserve who is invited and when. |
| Explanation, lines 97–110 | Explain the one difference affecting the choice. Keep detailed evidence available on demand. | “Use this when you want someone to help you open it” is more useful here than a scene title alone. |

The earlier reverse translator also checked whole words before splitting them (lines 780–800). Preserve that order for word explanations. The current dictionary already treats *varan* as a verb of residence or location, LX-DR1-0003. A plausible split alone does not establish a grammatical rule.

The earlier challenge feature (lines 1594–1606) can become an editing workflow. Save a disputed input, selected reading, cited evidence and expected outcome as a test after review. A learner challenging a result should never change the shared language automatically.

## What the present sources can support

- **Conversations.** All 70 scenes have a focus, goal and situation. The [current index](../../dictionary/app_data/phrase_builder_content.js#L55) admits 151 of 360 turns under its standalone-line filter, keeping the scene title as a note. This count measures eligible turns, before deduplication. The [audit](everyday-audit.md) counted 152 matching turns across all sources. Use scene metadata to guide review. In the singing scene the first turn invites and the reply explains hesitation. They need different labels.
- **Concepts.** The 17 broad fields organize related words. They do not say which words can replace one another. The [boundaries notes](../../phrase_builder/retrieval/boundaries.md) already distinguish refusal, warning, distance and limits.
- **Phrasebank.** Of 30 rows, 28 have matching Celan at a cited ID in the app dictionary examples and 17 match both languages at the same cited ID. I split the source IDs on semicolons, trimmed the text and ignored case, retaining punctuation. Differences need review and can reflect legitimate paraphrases. [Rows 19 and 20](../../phrase_builder/phrasebank/phrasebank.csv#L19) illustrate a proposed line and a command with a different destination marker. A blank review field does not establish approval.
- **National voice.** The [current interface](../../dictionary/script.js#L1115) already separates national examples from the main translation. Keep that separation when a national example changes meaning.

## First implementation experiment

Use the door scene and singing scene as two reviewed examples. For each, annotate the specific turn with its purpose, speaker, listener, action, required participants, permitted substitutions, and source ID. Keep English clues such as “can you” separate from the Celan construction. A clue suggests a reading, while the construction determines which words may change.

Test with the window and tomorrow variants held back. Do not add those variants as lookup entries. Require the engine to preserve the new object or day, distinguish purpose from listener count, and show the origin of each reading. If a construction cannot be justified, explain the missing support. Do not borrow the source recording.

Then rerun the [everyday audit](everyday-audit.md). Count changes in meaning, requests for clarification, safe declines and supported new answers separately. A higher answer count alone cannot show that the engine improved.
