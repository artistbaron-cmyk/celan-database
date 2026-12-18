# What we’re building with Celan

**A project guide for Baron**  
Project snapshot · 16 December 2026

We’re building an offline app that helps someone **take a thought they want to express and say it in contemporary Celan**. The dictionary gives them the words and their histories. Phrase Builder helps them put those words together for a particular speaker, listener and situation. The explanations help them understand the choice so they can make the next sentence more confidently.

Imagine Nara wants Toren to bring her sister two bowls of water tomorrow morning. She may mean two actual bowls with water in them, or enough water to fill two bowls. She may be asking Toren to do it or checking whether he can manage it. The app’s job is to notice which of those choices matter, keep her sister and tomorrow morning in the sentence, and help her say what she intended. Nearly every piece of work we’ve done connects to some part of that exchange.

## Why this project exists

The dictionary can tell someone that *vekaen* means to carry or bring, that *serilin* means sister, and that *shalkinn* means tomorrow. A learner still has to know where each piece belongs and what the listener will understand. To say “bring it to my sister,” the speaker needs to put the sister in the recipient role. To say “ask whether you’re able to carry it,” the speaker needs the wording for ability. Looking up the words is the beginning of that work.

Celan also makes some distinctions English leaves to context. “We” might mean exactly two people, a group including the listener, or a group excluding the listener. On the other hand, the same plain *Ra* question can carry several English shades of “can,” “will” or “would” in a request. These decisions come from how Celan is spoken in Ohnosha. A useful builder should let people learn Celan’s way of making those distinctions.

The purpose is practical and creative. A learner should be able to express an ordinary thought, hear an appropriate recording when one exists, and understand why the wording fits. For the world of Ohnosha, that gives the language more room to live in greetings, favors, meals, misunderstandings and plans. [Design philosophy](design-philosophy.md)

## What belongs to the project

| Part | What it does |
|---|---|
| **The language and its canon** | Establishes Celan’s meanings, grammatical patterns, registers and use in Ohnosha. The project records which material represents contemporary everyday Celan, historical Celan or artistic usage. |
| **The dictionary, grammar guide and conversations** | Give the learner definitions, examples, word families, expressions and speech in context. The app has 1,503 dictionary headwords in this snapshot. |
| **Phrase Builder** | Takes a short English input, finds suitable documented wording or builds a sentence from supported rules, and offers relevant choices when meaning depends on context. |
| **The tests and review records** | Preserve the language decisions, show where the app still struggles, and check that changes keep working examples usable. |

The dictionary and builder already run as a local app. The first release goal is a reliable experience for short everyday thoughts, one turn at a time, on a phone. Richer conversation practice, literary interpretation and Celan-to-English analysis are possible later projects with their own requirements. [Open the current app](../../dictionary/index.html#forge) · [Release scope](scope-map.html)

## Who does what

**You settle the language.** You establish what an expression means in Celan, what a listener would understand, and which choices sound natural in a given relationship. Some rulings settle a general construction, and others settle a word or an example in a narrow setting. That scope matters whenever the builder tries a new combination.

**I do the engineering.** I trace the source evidence, turn settled decisions into software and tests, and check the results against the intended meaning. If an existing decision can answer a question, I can implement it directly. If several new language decisions are needed, they belong in one review batch so you can see how they fit together.

**The learner supplies the situation.** They know who “we” includes, which item they are pointing to, or whether they have a question about price or quantity. The app can ask for that missing piece. A reviewer can then check whether the answer still says what the learner wanted. The release exercise also calls for someone other than the implementer to assess meaning.

**Conversations supply evidence.** Toren and Nara help us see what a line means in use. A sentence said between friends can show the shape of a request as well as its register. The next speaker’s response can reveal whether they heard an invitation, a question about ability or an instruction. [Recorded language rulings](review.md)

## One request from beginning to end

**“Can you bring my sister two bowls of water tomorrow morning?”**

We can follow this example through the whole project.

1. **Identify what must survive.** The listener does the bringing. The speaker’s sister receives it. The count is two. Both tomorrow and morning matter.
2. **Resolve the ambiguity that affects the item.** *Del drenvorin dren* gives two bowls’ worth of water. *Del drenvorin ser dren* gives two physical bowls containing water. The app offers both readings. The learner chooses the one they mean.
3. **Use the chosen request form.** For one listener, a plain request to bring the physical bowls produces the line below. An explicit ability check has its own *lianeth* reading.
4. **Check the result and show why it works.** The delivery checks retain the count, recipient and time. The app can show what each part says.

> **Ra vekaen Ya del drenvorin ser dren an I-ka serilin nor shalkinn an kinnmor?**

| Part | What it contributes |
|---|---|
| *Ra vekaen Ya* | An open request for one listener to carry or bring something. |
| *del drenvorin ser dren* | Two physical bowls containing water. |
| *an I-ka serilin* | The speaker’s sister as recipient. |
| *nor shalkinn an kinnmor* | Tomorrow morning. |

This is where the small tasks add up. The rules for a dual listener, a counted item, a recipient and a time setting were checked separately first. When those parts are combined, the test can tell us which one was lost or changed. Change the sister to a brother, or morning to evening, and we can check that the other details survive. [The delivery ruling and its implementation](engineering-roadmap.md#ninth-milestone) · [The reviewed morning wording](engineering-roadmap.md#tenth-milestone)

## How a language decision becomes something the app can do

**Start with a real distinction.** “I have Nara’s coins with me” assigns custody to the speaker and ownership to Nara. “I own two coins” assigns ownership to the speaker and leaves the location open. We need to keep those fields separate before we can handle either sentence consistently.

**Record the wording and its scope.** You might say that a construction works for ordinary ownership, or that a phrase only sounds natural in a borrowing exchange. When you reviewed “May we share your bread?”, you settled that plain *Ra* works for permission, *Inko* names the pair, and *Ya-ka morlak* identifies the listener as the bread’s owner.

**Build the pattern into the app.** The code can then compose related sentences for supported objects and people. It distinguishes a permission question from a proposal to share. The tests check the chosen pattern and nearby inputs that need a different reading.

**Try it again in an unfamiliar combination.** An everyday request such as “give us two bowls” looks easy once giving and counting are available. Our fresh exercise exposed a problem at that seam. The parser could read “us two” as the recipient pair and lose the count of bowls. Fixing it meant teaching the software to keep the item quantity and recipient group separate.

Sometimes the work is editorial as well as technical. *Kadzhiren* had to be approved as the word for brother, given a proper dictionary entry and examples, and made available to the builder. The audio went through its own check. You supplied Braon for the standalone word and Ayinde for the two examples. The lesson is visible in the finished app. A word has a meaning, a place in the dictionary, a role in sentences and a way for the learner to hear it. [Kadzhiren review and integration](brother-proposal.md) · [Acceptance exercise](acceptance-review.md)

## How the software runs

The app reads organized dictionary and grammar files and builds searchable indexes in the browser. Its JavaScript recognizes supported English patterns and uses reviewed Celan constructions to assemble an answer. Content files, the builder and the interface each have a job. The content supplies meaning and evidence. The builder decides which rules fit the input. The interface presents the result, lets the learner choose a reading and plays a matching local recording where one exists.

The reviewed data and the app run locally. A learner can use the core builder offline. The engine works with a bounded vocabulary and a set of supported constructions, which is why we test the joins between them so closely. Work on a new grammar family often adds a combination the app could previously only handle in pieces. [Architecture](architecture.md) · [App content](../../dictionary/app_data/README.md)

The learner can encounter four outcomes.

| Outcome | What the learner sees |
|---|---|
| **Documented wording** | A line from a current example, expression or conversation. The source helps explain where it fits. |
| **Built from rules** | A new combination assembled from supported words and patterns. The app labels its basis and shows the available explanation. |
| **Clarification** | A choice that matters to the wording, such as price versus quantity, a proposal versus permission, or a greeting versus a check on wellbeing. |
| **Coverage gap** | A plain account of the part the builder cannot express confidently. A related option can help when the learner understands what changes. |

Playback belongs to the recorded wording it matches. A new sentence with a changed object or time gets its own text and explanation. It can have audio once there is a matching recording.

## What the milestones have accomplished

| Stage | What changed for the learner |
|---|---|
| **Establish the material** | Put dictionary meanings, grammar examples, conversations and recordings within reach of the same app. |
| **Start composing** | Build short questions, statements and requests by combining the speaker, action, negation and time. |
| **Keep roles straight** | Preserve who owns, holds, brings or receives something when the other pieces change. |
| **Handle context** | Give the learner a meaningful choice when “can,” “we,” “that,” or an English social formula leaves something important open. |
| **Test whole exchanges one turn at a time** | Find out whether a new input and its follow-up choices still reach useful wording. |

That progression explains the switch from a word and its audio to a question about ownership, then to a test of all six situations. They are different kinds of work on the same learner experience. [Detailed milestone history](engineering-roadmap.md)

## Where we are and what the numbers mean

| Measure | Latest result | What we use it for |
|---|---|---|
| **The fixed 120 prompts** | 101 direct answers, 18 asking for context, one decline. | A regression check. We rerun these familiar prompts after changes to catch something that stopped working. |
| **The fresh 60-prompt exercise** | 34 provisional fits on the first run. The same prompts reached 37 after fixes, including four that fit after a clarification. | A check on how the software handles new inputs. The first run shows what happened on unfamiliar prompts. The rerun shows which fixes worked on those cases. |
| **Acceptance target** | At least eight usable outcomes out of ten in each of six situations, after any necessary clarification. | A goal for a consistent first release experience. The latest rerun was strongest at seven out of ten. Ownership and plans were each five out of ten. |

The six release situations are **meeting and parting, understanding and repair, help and permission, needs and refreshments, ownership and quantities, and plans and household conversation**. They give the work a practical boundary. In the current exercise I assessed meaning in the simulated app. Independent judgment and actual phone use are separate checks in the release plan. [Latest acceptance review](acceptance-review.md) · [Fixed benchmark](remaining-everyday.md)

## What happens from here

1. **Improve the weakest everyday situations.** Start with the ownership and plan gaps the fresh exercise found. Can the learner ask where a named person’s lamp is? Can two people agree to meet at a named place tomorrow? Each improvement should cover a useful pattern and leave a test that protects it.
2. **Use a new set to see whether those improvements carry over.** Keep the 120 as the regression check and set aside fresh prompts for acceptance. Count a clarification when its final wording satisfies the learner’s goal. Have an independent reader assess the meaning.
3. **Test the offline experience on a phone.** Check startup, typing, the visibility of choices, readable explanations and matching audio. Try the six situations from the learner’s point of view.
4. **Use a small beta to find the next useful work.** Real learners can show where an answer was helpful, where a choice was confusing, or where they had to give up. Those moments can guide the next language or engineering batch.

These are readiness steps. We move forward when the experience meets the intended goal. The 120 remain useful throughout, and new conversation tasks supply the next evidence. [Working roadmap](roadmap.md)
