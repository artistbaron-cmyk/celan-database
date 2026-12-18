# Phrase Builder acceptance exercise

16 December 2026 · Engineering assessment of 60 newly recorded prompts

On the first run, **34 of 60 prompts provisionally fit the intended meaning**, including three that reached wording through a choice. After fixes, the same set reached **37 of 60 provisional fits**. Each situation remains below the target of eight usable outcomes out of ten. The most exposed areas were everyday plans and ownership.

| Situation | First run fits | Direct fits after fixes | Fits after a choice | Total after fixes |
|---|---:|---:|---:|---:|
| Meeting and parting | 7/10 | 7 | 0 | 7/10 |
| Understanding and repair | 5/10 | 6 | 1 | 7/10 |
| Help and permission | 7/10 | 7 | 0 | 7/10 |
| Needs and refreshments | 6/10 | 5 | 1 | 6/10 |
| Ownership and quantities | 5/10 | 5 | 0 | 5/10 |
| Plans and household conversation | 4/10 | 3 | 2 | 5/10 |
| Total | 34/60 | 33 | 4 | 37/60 |

The rerun returned 33 direct answers, five prompts with choices and 22 declines. Four of those five choice paths fit the goal. The fifth, E405, keeps the number of bowls and their contents after the fix but assumes the giver is part of the receiving group. It stays outside the usable total.

## What changed

- An explicit group requesting repetition keeps *Yako* or *Yalin* and can select the register.
- “What does it mean?” offers the existing word, clarification and explanation choices.
- “Give us two bowls” counts the bowls. “Give the two of us” still identifies a pair of recipients.
- “Will you two be home tomorrow evening?” keeps the listener pair, their location and both time details.
- “I’m glad to see you again” withholds wording and gives feedback about the feeling. The first run gave name-entry advice.

The largest remaining group of gaps includes meeting at an explicitly named place, availability outside today, and location questions about a named person’s belongings. The quantity and gift prompts also exposed questions about plural reference and whether the receiving group includes the listener.

## How the exercise was run

The intended meanings were recorded before running the app. A normalized comparison against 76 project files found two previously used prompts, which were replaced before the first run. The set includes common requests and wordings with additional details that matter to the learner. [Prompts and intended meanings](acceptance-prompts.json)

The audit loads the offline app in its simulated interface, submits each prompt through its normal handler, clicks each reported follow-up and compares the rendered controls and cards with the engine result. All five audio controls in the rerun matched the written line in the project’s recording manifests. These checks cover the app’s rendering and linkage. Phone use and pronunciation need their own checks. The provisional meaning assessments below are my engineering review of this run and still need an independent reader for release signoff.

The assessment counts a choice path when its final wording preserves the learner’s intended meaning. It records related rewrites as declines when they leave out an essential detail. The first snapshot measures these prompts before any fixes; the second snapshot measures those repairs on the same now-known set. [First run](acceptance-results.json) · [Rerun](acceptance-results-after-fixes.json)

```sh
node dictionary/app_runtime.test.cjs --acceptance-audit
```

## Assessment by prompt

### Meeting and parting

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E101 · Good night, Tavi. | Direct fit | The night greeting keeps the addressee’s name. |
| E102 · Good morning, honored guardian. | Direct fit | The morning greeting keeps the guardian’s honorific. |
| E103 · My name is Éna Vell. | Direct fit | The introduction preserves the name and its accent. |
| E104 · Will you tell me your name, honored elder? | Direct fit | The open name question retains the elder’s title. |
| E105 · Nice to meet you, Idris. | Direct fit | The first-meeting greeting keeps Idris as the addressee. |
| E106 · I’m glad to see you again. | Decline | The feeling, the person seen and the repetition are still open together. The first run incorrectly gave name-entry advice. |
| E107 · We’ll see you tomorrow evening. | Direct fit | The exclusive group wording keeps the listener outside the group and preserves tomorrow evening. The pair option carries a context note. |
| E108 · See you at noon tomorrow. | Decline | The farewell alternatives leave noon and tomorrow unspecified. |
| E109 · Say hello to your sister for me. | Decline | The greeting would need an intermediary and an explicit person to greet. |
| E110 · Hello, Maïa Elan. | Direct fit | The greeting preserves both parts of the name. |

### Understanding and repair

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E201 · What does “velkavor” mean? | Direct fit | The case asks for a definition and keeps the quoted word. |
| E202 · Please explain it again, honored guardian. | Direct fit | The guardian’s title, gentle request and repetition all appear. |
| E203 · Can you all repeat that? | Direct fit | Both register choices address the whole group with Yalin. |
| E204 · Did you understand the word? | Direct fit | The question preserves past understanding and the word as its object. |
| E205 · I heard you but I still don’t understand. | Decline | The hearing and continued lack of understanding need a connected response. |
| E206 · What does it mean? | Fit after a choice | Choose “Clarify what was said” to ask the speaker to make the point clearer. |
| E207 · Please speak a little more slowly. | Decline | The approved slower-speech request leaves “a little more” unresolved. |
| E208 · Will you clarify what you said? | Direct fit | Selnemaen applies to the existing statement. |
| E209 · I feel ashamed about my mistake. | Decline | The available shame expression covers a mistake. This wording also specifies that it is the speaker’s mistake. |
| E210 · Please say that again, honored teacher. | Direct fit | The request keeps the teacher’s title and asks for repetition. |

### Help and permission

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E301 · Please bring me a bowl containing water tomorrow evening. | Direct fit | The request preserves one physical bowl, its contents, the speaker as recipient and tomorrow evening. |
| E302 · Can I borrow your awl just for a moment, honored teacher? | Direct fit | The request keeps the teacher’s awl, short duration and title. |
| E303 · Don’t give me your lamp. | Direct fit | The command retains the negative, the lamp’s owner and the recipient. |
| E304 · May we share your bread with you? | Direct fit | Inko keeps the pair, Ya-ka keeps ownership and ser Ya invites the listener to join. |
| E305 · Can I help you open the window? | Decline | The offer combines helping the listener with another action. |
| E306 · Can I carry your book to the village? | Decline | The offer cannot yet attach the village as the destination in this construction. |
| E307 · Please tell the child to wait here. | Decline | The listener would pass an instruction to a separate actor. |
| E308 · Can you two bring the lamp to my brother tomorrow? | Direct fit | The request keeps the two listeners, brother, lamp and tomorrow. The ability option is separately labeled. |
| E309 · May I take this lamp for a moment? | Direct fit | The take request preserves the pointed lamp and short duration. |
| E310 · Would you all help me? | Direct fit | Yalin addresses the group. |

### Needs and refreshments

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E401 · Can I have a little more water for cooking? | Fit after a choice | Choose giving the small extra portion with the cooking reason. |
| E402 · I’m tired because I walked to the beach. | Direct fit | The speaker is tired now and the walk is marked as past. |
| E403 · Please pour water into the cooking pot as well. | Direct fit | Sera adds a pour into the cooking pot. |
| E404 · I like this tea. | Decline | The general preference rule has no supported demonstrative branch for this particular tea. |
| E405 · Can you give us two bowls of water? | Qualified | The physical-bowl branch keeps two bowls and their contents. The result uses Ilin for the recipient, so it assumes the giver belongs to the receiving group. |
| E406 · I don’t want this bread. | Decline | The negative scope and particular bread are both essential. |
| E407 · The child is hungry, so I’ll give her some food. | Decline | The causal link, tense and pronoun referring back to the child remain outside the combined construction. |
| E408 · We two ate some bread yesterday. | Direct fit | The line keeps the pair, unspecified portion, bread and yesterday. |
| E409 · Will you give me a little more water because I’m cooking? | Direct fit | The request keeps the small extra portion, recipient and explicit cooking reason. |
| E410 · I’m thirsty and I’m tired. | Direct fit | Both states apply to the same speaker. |

### Ownership and quantities

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E501 · Do you two have her lamp with you? | Direct fit | The question keeps two holders and the lamp’s separate owner. |
| E502 · The child is holding my three coins. | Direct fit | The progressive holding verb and first-person ownership both survive. |
| E503 · Nara has Dalen’s six coins with her. | Decline | The builder declines this combination of a named holder, a named owner and a matching holder pronoun. |
| E504 · I lost the book you lent me. | Decline | The missing-book wording would need the lending clause that identifies the book. |
| E505 · Are these coins yours? | Decline | This asks ownership of the pointed plural set. |
| E506 · Please give me no more than eight coins. | Direct fit | Eight remains an upper bound and the speaker remains the recipient. |
| E507 · How many bowls do we have? | Decline | A general question about an unknown count is still open. |
| E508 · I have one bowl with me. | Direct fit | Both variants state availability with the speaker and leave the owner open. |
| E509 · Where is Nara’s lamp? | Decline | The named owner of the lamp must stay in the location question. |
| E510 · I own six coins. | Direct fit | The first-person possessive keeps ownership and leaves location open. |

### Plans and household conversation

| Prompt | Result after fixes | Engineering assessment |
|---|---|---|
| E601 · Will you all be free tomorrow morning? | Decline | The calendar question needs the addressed group and both parts of the later time. |
| E602 · Shall we meet at the market tomorrow? | Decline | The pair’s meeting construction needs to compose with the explicitly named market. |
| E603 · Are you two ready for the meal? | Fit after a choice | Choose going to the meal now. The result keeps both listeners and the meal. |
| E604 · I’m staying here because my brother is coming. | Decline | The causal clause would require a separate arriving actor. |
| E605 · Will you bring my brother two bowls of water tomorrow evening? | Fit after a choice | Choose the physical bowls. The count, water, brother as recipient and both time details survive. |
| E606 · Let’s not go to the shop tomorrow evening. | Direct fit | The proposal keeps negation, the shop and tomorrow evening. |
| E607 · Before we eat, can you help me? | Decline | The request needs a separate event to define when the help is wanted. |
| E608 · I’ll go home with you two tomorrow morning. | Direct fit | The plan keeps the speaker, two companions, destination and tomorrow morning. |
| E609 · Will you two be home tomorrow evening? | Direct fit | The question keeps the listener pair, location and both future time details. |
| E610 · Are we ready to start now? | Decline | The input combines shared readiness with starting now. |
