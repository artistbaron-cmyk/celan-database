# Celan beginner course — source document

**Handoff snapshot: 16 November 2026.** This is the starting document for continuing the self-paced, 12-week Celan course in another chat. It records the direction agreed with the course owner, the assets that actually exist, the ideas still being explored, and the directions set aside. Read this before changing course content or designing a Learning Center screen.

## The decision in one minute

Build a **self-paced beginner course inside the Celan app**. It has **12 distinct weeks and three authored lessons per week**. Each week helps a learner do something with Celan in a human situation, then brings the three lessons together in review and a short weekly check. The experience is led by **prerecorded guide narration** and existing **recorded Celan conversations**. An illustrated host—the Black woman with a rounded afro, glasses, gold earrings, yellow top, and dark trousers supplied by the owner—welcomes the learner back, introduces a week, and closes it. She is an avatar and course identity, **not a live instructor and not a character who must remain visibly present throughout lessons**. There are no live sessions.

The learner should feel that they are taking a course, not browsing 36 unrelated links. The course needs a home, a substantial page for each week, a focused lesson room, weekly vocabulary with audio, practice and feedback, progress that persists, and an end-of-week use of what was learned. The app's Dictionary, Expressions, Conversations, Grammar Guide, and Phrase Builder should support this route. The course should help people learn Celan *and* give them a reason to care about Ohnosha.

## Authority and how to use this file

This document is the **current product and experience brief**. The [guided-immersion curriculum map](GUIDED_IMMERSION_COURSE_V2.md) is the current source for the 12-week teaching sequence and the 36 named lessons. The [Master Grammar Guide](../docs/CELAN_MASTER_GRAMMAR_GUIDE.md) and approved current Dictionary App data are the language references. The [conversation scripts](everyday_conversations_volume_01.md) and audio are the source for the selected encounters. The [guide personality](narrated_lessons/GUIDE_PERSONALITY.md) governs spoken writing style. The [Lesson 1A script](narrated_lessons/week_01_lesson_a_script.md) is a pilot, not a template to repeat mechanically.

The [narrator scripting guide](narrated_lessons/NARRATOR_SCRIPTING_GUIDE.md) is the current writing source for turning that curriculum into a paced, scene-led episode. It specifies when Nicola speaks, when the learner acts, how a replay adds understanding, and how to keep the host avatar distinct from the prerecorded lesson voice.

The [older master briefing](12_WEEK_COURSE_MASTER_BRIEFING.md), [original outline](12_week_course.md), [original 36 lesson packs and PDF](lessons/README.md), and [learning app build manual](../docs/celan_learning_app_build_manual.md) preserve useful thinking but predate later decisions. Where they conflict with this source document about the **product experience**, follow this document. Where they conflict with the current course map about **lesson order**, follow the course map. Do not rewrite an approved Celan form based on an old draft.

This is a snapshot, not a claim that every exercise, weekly game, check, narration recording, or application feature has already been made. Keep the status distinctions below current as work progresses.

**Week 1 written-content update · 16 November 2026:** the [Week 1 content index](lessons_v2/README.md) now links an authored eight-word vocabulary selection, 1B/1C recording scripts and narration-only text, two short returns, an expanded version of the existing six-item check, and host welcome/closing scripts. A [content manifest](lessons_v2/week_01_content.json) preserves stable IDs, exact scene turns, dictionary sense IDs, and verified existing audio references. New content is ready for owner/editorial review; guide recording, course-context listening review, app assembly, and beginner testing remain. This update does not approve the week-end game, final UI, assessment threshold, or account behavior.

**Experience pass · 16 November 2026:** the [narrator scripting guide](narrated_lessons/NARRATOR_SCRIPTING_GUIDE.md) and [Week 1 experience map](lessons_v2/week_01_experience_map.md) now govern the revised episode rhythm. The 1A first listen asks before revealing Toren, 1B centers on the instruction that gets Nara writing, and 1C gives Toren's friendship answer room before the learner replies. A [connected closing prototype](lessons_v2/week_01_closing_experience.md) uses only attested recorded turns. It is a reviewable content proposal; a fresh-situation playable encounter and its Celan dialogue remain unapproved.

## Why the course exists

No established audience is asking for Celan yet. The product must build both the ability and the desire to learn. Ohnosha's people, relationships, care, work, place, humor, respect, and eight cultural voices can make the language worth returning to. A rule is taught when it helps the learner understand or respond to a person. An attractive scene still has to teach something verifiable.

The learner is an English-speaking beginner. After 12 weeks, the target is a **bounded beginning competence**: hear and understand familiar exchanges; respond in short useful Celan; read a supported connected passage; recognize why selected language choices matter; and manage a limited new encounter. Do not promise unrestricted fluency. The working pace is three lessons of roughly 20–30 minutes, plus short reviews, per week. **Self-paced** means learners may take longer or move faster; week numbers provide structure, not calendar deadlines.

## Decisions already made

### Format and delivery

- **Thirty-six authored lessons, three per week.** The 12 weeks need individual identities and outcomes. The lessons are not simply the 90 conversations repackaged, and the three conversation volumes remain a browsable library.
- **Prerecorded narration, not generated teaching on the fly.** The owner intends to record actual scripts with a chosen voice. Nicola is the chosen voice reference, stored at [the guide voice sample](narrated_lessons/reference/nicola_guide_voice_sample.mp3). The sample is not a finished lesson recording. The guide's spoken segments and the character conversations are separate audio assets.
- **Illustrated host at meaningful course moments.** The supplied character art defines the visual host. She can welcome, orient, encourage return, introduce the week's purpose, and close a week. The lesson room can focus on audio, transcript, situation, and response without keeping her avatar visible. The two art references were supplied in the chat, but an approved copy has **not yet been added to this project**; import it before implementation. The “teacher” mentioned *inside* Volume 1 scenes is a story character, not automatically this course host.
- **No live teacher and no live classes.** No scheduled attendance, instructor grading queue, live video, or cohort requirement is part of the chosen product.
- **Inside the existing Celan app.** The course belongs beside the current Dictionary, Expressions, Conversations, Grammar Guide, and Phrase Builder. The [live site](https://celan-database.vercel.app/) is the visual product reference. It was viewed on 15 November 2026: light, spacious, with a yellow Celan mark and pale blue collection panels. Recheck the live site when designing because its deployment can change.

### Teaching and language

- **Human purpose first; Celan explanation second.** Start with what a speaker wants, what changes, and what the listener needs to understand. Then show the word, sound, sentence move, or cultural choice that makes the exchange work.
- **English must be recoverable from the Celan.** Natural English is welcome, but it must not invent a different action, person, time, quantity, negation, or relationship. A learner should be able to point to the Celan evidence.
- **Canonical written Celan on screen.** Pronunciation spellings and ElevenLabs mood tags are production tools only. Written **`I`** is spoken **“ee”**. Do not display a phonetic replacement as though it were Celan orthography.
- **Use approved language.** Treat the Dictionary App and current grammar guide as the language backbone. In particular, the personal possession form is **`-oshen`**, distinct from relational **`-esh`**. New learning scenarios must use attested lines or carefully verified new Celan, not plausible-looking inventions.
- **Teach why choices matter with evidence.** Celan's action-first order, pronouns, possession, respect, quantities, euphony, and national voices can be explained when the source actually shows the choice. Do not turn a structural observation into an unsupported claim about all Ohnoshans.
- **Progress from support to use.** A beginner may hear a form before formally studying it; the transcript and close English can carry that encounter. The independent task should only require the target move and earlier taught material.

## The learning experience, as currently intended

These are **product requirements and a working architecture**, not an approved pixel-level design. The owner has not provided a final course-page layout to copy. Visual work should be based on the current site and the owner's forthcoming reference, rather than the rejected mock-up.

### 1. Course home

Show **where the learner is now**. The host can welcome them back and name the current week's human task. The main action is to resume the next meaningful step. Show progress through the 12-week journey, a compact view of the weeks, and access to practice and saved vocabulary. Do not place all 36 lesson blocks in a dense board or keep 12 week links in a cramped permanent left rail. Make the 12-week structure felt through chapter transitions and room for each week's identity.

### 2. A page or space for each week

Each week deserves an introduction and a clear outcome: “By the end, you can...” It contains the **three lessons**, **This Week's Vocabulary**, a small review opportunity, and an **end-of-week check** that draws on all three lessons. The learner can see what was completed, what is next, and what was learned. A closing from the host should name a real ability gained and point to the next week. Because the course is self-paced, a “week” is a chapter, not a mandatory seven-day window.

**This Week's Vocabulary** is a distinct, useful section, not a long pre-course word dump. An entry should include canonical Celan spelling, plain English meaning, approved pronunciation help, a button for existing word audio, and a faithful example or link to the line where it was heard. The list can reveal or mark words as lessons introduce them, then remain available for replay, saving, and later review. Vocabulary selected for a week should be manageable and tied to the week's scenes; the full Dictionary remains available for exploration. The weekly check should use those words in context, not merely ask for flashcard recall.

### 3. A focused lesson room

The authored script gives the lesson its rhythm. The learner hears a scene or line, understands the situation, notices one language move, practices, answers with a purpose, and hears the scene again with more understanding. The screen should show only what serves the current moment: audio controls, speaker/scene illustration where useful, canonical transcript, optional close English, response controls, and a path to a word or grammar explanation. Playback should support full scene and specific turn replay; slower playback is a useful option when it preserves intelligibility. A response may be selected, built, typed, or spoken depending on the objective. Do not make live speech recognition a prerequisite for an otherwise accessible lesson.

The host's **voice** may guide a lesson through prerecorded segments. The **avatar need not remain on screen**. The dialogue characters keep their own recorded voices; the host does not reperform them. Recording scripts should separate spoken lines from silent UI/editing cues, and leave time for the learner to answer.

### 4. Practice, feedback, and memory

The learner can replay, save a word, revisit a conversation, retry a missed move, and resume where they left off. Feedback points to the evidence: the relevant sound, word, or scene turn. A wrong answer should usually lead to a replay or short hint and a fresh attempt. Automatic praise that plays regardless of the answer is not useful. Reviews should return a skill after a delay and in a different context. Completion of a screen is not proof of mastery.

**Build Words** and **Fix Sentences** remain useful practice forms when the lesson objective supports them. They are not two competing courses or mandatory mini-games in every episode. Both lead toward a response a person might actually make.

### 5. Weekly encounter and check

An end-of-week **check is intended**; Week 1 already has a six-item [listening and use check](lessons_v2/week_01_check.md). A week needs a close that asks the learner to recognize, retrieve, and use the three lessons together. The current proposal is a **short playable encounter** with a practical objective in Ohnosha, followed or accompanied by a brief check. The situation responds to the learner's choice; the response makes a misunderstanding apparent, allows replay, and helps them repair it. This is stronger than a word-matching exercise with a game label.

The **specific game system and all 12 scenarios are not yet approved**. The owner found early generic game ideas underwhelming. The improved direction—one purposeful encounter per week—was proposed, but should be proven with a complete Week 1 prototype before being multiplied. Candidate situations discussed: a first meeting in Week 1, returning an object in Week 4, correcting a place in Week 5, making supplies reach everyone in Week 8, and resolving a measure in Week 9. These are English situation concepts, **not approved new Celan scripts**. A timer may be an optional later replay mode; it should not rush a beginner's first listening attempt.

## The current 12-week route

The detailed scene choice, language move, explanation, and outcome for each lesson live in the [curriculum map](GUIDED_IMMERSION_COURSE_V2.md#the-36-lessons). This table is the quick handoff view; it is not a substitute for those paragraphs.

| Week | Human task | Three lessons |
| --- | --- | --- |
| **1 · Meet a voice** | Meet someone; hear who speaks and what they do. | **1A** A name offered · **1B** Hear the action · **1C** The first small exchange |
| **2 · Find the person** | Follow speaker, listener, and a third person; ask before assuming. | **2A** Whose voice? · **2B** Ask before assuming · **2C** Ask what is missing |
| **3 · Make a real choice** | Accept, refuse, negate, and repair a misunderstanding. | **3A** No, this one · **3B** I cannot do that now · **3C** Repair what someone heard |
| **4 · Say whose and how close** | Show whose thing or name is meant; choose respectful address. | **4A** Return the right thing · **4B** My name, your name · **4C** Address the teacher |
| **5 · Put people and things in place** | Distinguish here, there, destination, and a hidden object. | **5A** The wrong door · **5B** Put it where? · **5C** Find what is hidden |
| **6 · Change a plan in time** | Tell what happened, what will happen, and who will go. | **6A** Earlier or now? · **6B** Later instead · **6C** We two can wait |
| **7 · Hear how words grow** | Recognize an approved word family, plural, or compound. | **7A** A word family · **7B** One and many in a real count · **7C** A compound has a life of its own |
| **8 · Count what matters** | Count people and things; decide whether there is enough. | **8A** One, two, three, four · **8B** We said five · **8C** Enough for whom? |
| **9 · Be precise** | Correct a unit, distance judgment, or quantity limit. | **9A** The wrong unit · **9B** Near is not first · **9C** Limits change the load |
| **10 · Speak to a person, not a worksheet** | Fit a request to a relationship and notice cultural voice choices. | **10A** The teacher again · **10B** Help as a social choice · **10C** Eight voices, one language |
| **11 · Read connected thought** | Follow a condition, identify which person, and read a passage. | **11A** If this, then that · **11B** Which friend? · **11C** Read more than one thought |
| **12 · Live in the language** | Listen, choose, explain, and handle a bounded new exchange. | **12A** Hear, choose, explain · **12B** Rehearse a new encounter · **12C** Capstone |

The course map deliberately brings **respectful address into Week 4**, rather than waiting until late in the course, because learners encounter a teacher early. Numbers may be *heard* before Week 8, while Week 8 asks for independent use. The 90 standalone scenes do not have to become a sequential fictional plot.

## Week 1 as the proof of concept

Week 1 should demonstrate the whole system before broad implementation.

1. The host welcomes a returning or new learner and explains the human goal: meet someone and follow the voices in a short exchange.
2. **1A · A name offered** uses Nara and Toren's recorded [Volume 1 scene 1](../audio/conversations/volume_01/scene_01_take_01.mp3). The learner first hears the people and chooses who asks before Nicola confirms it, then hears and sees **`I`** as **ee** and gives a supported name response. The revised [production script](narrated_lessons/week_01_lesson_a_script.md) and [practice pack](lessons_v2/week_01_lesson_a.md) exist; the narration-only copy follows the revised spoken text.
3. **1B · Hear the action** teaches the action-before-person shape and an attested **Va** instruction, using its [pack](lessons_v2/week_01_lesson_b.md) and newly authored [recording script](narrated_lessons/week_01_lesson_b_script.md).
4. **1C · The first small exchange** returns to a word and friendship in a real conversation, using its [pack](lessons_v2/week_01_lesson_c.md) and newly authored [recording script](narrated_lessons/week_01_lesson_c_script.md).
5. The [authored vocabulary selection](lessons_v2/week_01_vocabulary.md) contains eight core words with current dictionary senses, pronunciation fields, approved existing word audio, and scene evidence. The selection is ready for owner/editorial review; it is not yet an owner-approved final list. Longer supplied responses remain supported whole lines rather than extra vocabulary requirements.
6. The [two short returns](lessons_v2/week_01_review.md) bring back listening after a delay and use an attested scene 3 line for recognition transfer. The [Week 1 check](lessons_v2/week_01_check.md) retains its six targets, with expanded accepted variants, feedback, repairs, and accessible response guidance. Its provisional five-of-six pass is a draft setting to test with beginners, not a permanent lockout rule. Private spoken practice is not automatically scored.
7. A proposed playable meeting lets the learner use what they learned. Its interaction and Celan lines still need to be authored and validated. The [host welcome and closing script](narrated_lessons/week_01_orientation_and_closing_script.md) is now authored; its closing varies with the evidence rather than claiming success regardless of answers.

## What exists today, and what does not

| Asset or capability | Status at this snapshot |
| --- | --- |
| Current grammar backbone | [Master Grammar Guide](../docs/CELAN_MASTER_GRAMMAR_GUIDE.md) and [PDF](../docs/CELAN_MASTER_GRAMMAR_GUIDE.pdf) exist. |
| Approved dictionary and existing app tools | In the project and live app. The app currently has Dictionary, Expressions, Conversations, Grammar Guide, and Phrase Builder; a Learning Center course interface has **not** been built. |
| Conversation library | [Three volumes of 30 written scenes](everyday_conversations_volume_01.md) and matching [audio guides](../audio/conversations/README.md) exist. The current `dictionary/app_data/conversations.js` has **70 app scene entries** at this snapshot; the course map was adjusted to reference scenes available there. Recheck counts when building. Recordings remain first takes for pronunciation/performance review. |
| Word and expression audio | A large recorded set exists in the dictionary project. Use approved current files; verify a clip before binding it to a vocabulary item. |
| Old 36 lesson packs | [All 36 drafts](lessons/README.md) and a PDF exist. They are **not** the final narrated course. |
| Rebuilt 36-lesson curriculum | [All 36 lesson intentions](GUIDED_IMMERSION_COURSE_V2.md#the-36-lessons) are mapped to scenes and outcomes. This is a map, not 36 full scripts. |
| Rebuilt detailed packs | [Week 1 A, B, C and a check](lessons_v2/README.md) exist. Weeks 2–12 have not been rewritten to this standard. |
| Guide writing reference | [Guide personality](narrated_lessons/GUIDE_PERSONALITY.md) and [Nicola sample](narrated_lessons/reference/nicola_guide_voice_sample.mp3) exist. The sample is a voice reference. |
| Narrated scripts/audio | The [Week 1 recording index](narrated_lessons/README.md) links the existing 1A pilot plus newly authored 1B, 1C, and host welcome/closing scripts and narration-only text. Guide recording, listening review, and assembly remain; these are written assets, not completed narrated audio. |
| Host artwork | Two reference images were supplied in the chat. They are not currently stored in the project, so a future implementer must obtain the owner's approved in-project copies. |
| Weekly vocabulary and 12 checks | The pattern is decided. Week 1 now has an [authored eight-word selection](lessons_v2/week_01_vocabulary.md), source/audio bindings, [delayed review](lessons_v2/week_01_review.md), and expanded [six-item check](lessons_v2/week_01_check.md), ready for owner/editorial review. Later lists and checks remain to make. |
| Games/weekly encounters | A purposeful weekly encounter is a promising **proposal**. There is no approved 12-game design or built game engine. |
| UI mock-up | [Earlier HTML mock-up](mockups/36_lessons.html) exists as a **rejected exploration**. It uses the wrong visual style and presents the course as dense lesson blocks. Do not use it as a design source or carry it into the app. |

## Directions set aside or explicitly rejected

- **The rejected 36-lesson HTML draft.** The owner called it atrocious. It used a dark design that did not match the live site, a crowded 12-week rail, and rows of three small lesson cards. It made a course feel like 36 lessons piled together. Do not revise that layout incrementally; begin from the actual course experience and the owner's design reference.
- **A syllabus presented as the product.** The user wants an online learning center feel: orientation, a lesson room, weekly vocabulary, practice, a week ending, and clear progress. Thirty-six clickable titles alone do not deliver that.
- **Live teaching or scheduled cohorts.** This is self-paced. The illustrated host is an avatar for welcome, weekly orientation, and closing; there are no live sessions.
- **A visible talking avatar throughout every lesson.** Prerecorded narration can teach while the lesson focuses visually on conversation, transcript, and learner action.
- **Video as a required course medium.** The chosen approach is scripted, recorded audio with interactions and illustrations. A later visual asset can earn its place by clarifying a situation; there is no plan to film lectures.
- **Generic drills marketed as games.** Matching, choosing, or rushing a timer by itself did not meet the owner's bar. Any game should give a situated purpose, a consequence the learner can understand, a chance to repair, and a connection to the three lessons of that week.
- **Stiff Celan-first dialogue and loose English translation.** Conversations should originate in a natural human need, then be rendered in faithful approved Celan. The English must not drift into interpretation that contradicts the Celan.
- **A 90-scene plot or Volume 1 as a disguised copy of Volume 2.** The volumes are useful standalone conversations with different jobs: ordinary relationships (1), plans and problems (2), and practical precision (3).
- **Treating draft thresholds, badges, timers, or app accounts as the learning goal.** Progress and rewards may help, but the learner's ability to understand and respond is the standard. Optional timing comes after untimed understanding.

## Open decisions: do not silently mark these approved

1. **Final course visual design.** The owner said they will show the design to copy. The live site sets the app context, but the course screen composition is still open.
2. **Host identity and art integration.** The character's appearance is supplied. A public name, on-screen expressions/poses, animation, and the exact relationship between the illustration and Nicola's voice have not been finalized. Do not invent a biography or nation.
3. **Week-end game format.** A meaningful encounter was proposed, but no specific gameplay, number of branches, scoring, or set of twelve scenarios is approved.
4. **Progress and account rollout.** Design stable learner, lesson, skill, and attempt IDs so accounts can be added cleanly. The user considers accounts useful, but exact sign-in, sync, gating, privacy, and migration behavior is undecided. Do not enforce hard week locks without a product decision.
5. **Assessment thresholds and speaking input.** Week 1's pass suggestion is provisional. Typed or selected responses must support learners who cannot use a microphone; any speech recognition needs testing against Celan pronunciation before it grades.
6. **Vocabulary selection and pronunciation presentation.** Each week needs a curated list, definitions, audio links, scene evidence, and reviewed pronunciation hints. The format, set sizes, and audio quality bar need an actual production pass.
7. **Later course assets.** Weeks 10–11 need some dedicated national-voice/grammar-line audio; Weeks 11–12 need graded passages and a capstone exchange. The current map identifies these needs but does not supply every final asset.

## The production and quality standard

Every rebuilt lesson pack should retain the requested substance: **model, short explanation, practice, independent task, hint, answer key, and source links**. Use both **Build Words** and **Fix Sentences** where the objective supports both. Add the exact scene and audio, faithful Celan/English turns, one target move, a short explanation of why it matters, accepted answer variants, common-error feedback, and a next-day review. The learner must be able to answer with material actually taught.

Each narrated script must be recordable: spoken guide segments separated from playback, screen, and learner-response cues. Use natural, specific speech rather than synthetic enthusiasm. Mood cues are production directions, not dialogue content. Before release, check spelling and translation against the approved sources, inspect audio for pronunciation and pacing, test every cue point by ear, confirm words link to the intended sound, and watch a true beginner attempt the lesson without coaching. Revise where they fail to understand or use a line.

The course should remember **what the learner can do**, not just which pages they opened. Record lesson completion, response attempts, skills practiced, review due, saved vocabulary, and last position in a way that can later sync to an account. Do not have free-form Phrase Builder output grade a course answer until its Celan generation and evaluation are reliable enough to explain and verify variants.

## Next concrete build sequence

1. **Finish Week 1 production as a learner experience.** Review the now-authored vocabulary, 1B/1C narration, review, check guidance, and host segments; record and listen-check Nicola's segments; verify the existing scene replay cuts by ear; assemble the three lessons, review, and check. The [content index](lessons_v2/README.md) and [manifest](lessons_v2/week_01_content.json) are the production entry points. Draft the proposed weekly encounter only after its human task and approved Celan lines are established.
2. **Map the screens before styling.** Show the owner's desired course layout reference. Design the course home, one week page, one lesson room, vocabulary area, end-of-week check, and closing as a connected journey. Use the live site as visual context. Do not extrapolate 36 cards from a syllabus.
3. **Implement the Week 1 vertical slice in the existing app.** Add stable content IDs, an account-ready progress model, audio playback/replay, transcript reveal, accessible response controls, evidence-based feedback, and resume. Keep the host as welcome/orientation/closing art rather than a forced presence inside every lesson.
4. **Pilot with real beginners.** Test whether they can return later and handle a related scene. Use confusion about speakers, spelling, translation, or timing to revise the teaching and UI.
5. **Expand in audited batches.** Produce Weeks 2–4, then 5–8, then 9–12; write each week's curated vocabulary, check, guide scripts, review, and any approved encounter. Create the graded readings and final capstone before those weeks ship.

## Resume prompt for a new chat

> We are building a self-paced, audio-led 12-week beginner Celan course inside the existing Celan app. Please read `learning_center/12_WEEK_COURSE_SOURCE_DOCUMENT.md` first, then the specific files it links for the task. Preserve the difference between approved decisions, working proposals, and existing assets. The course has 36 narrated lessons in 12 meaningful weeks; the illustrated host welcomes, orients, and closes but is not a live teacher or permanently visible in lessons. Use the current live site and my supplied design reference for UI; the old `learning_center/mockups/36_lessons.html` was rejected. Continue from the current state rather than starting a new generic syllabus.
