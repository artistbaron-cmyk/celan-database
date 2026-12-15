# Celan Language Engine — Design Philosophy

15 December 2026 · Companion to the [working roadmap](roadmap.md)

**What would someone in Ohnosha say here, and what would another person understand?**

That question should guide the engine. A learner brings a thought, often in English. The app helps them express it in contemporary Celan and discover something about the people who speak it. A successful answer leaves them better equipped to form their next sentence.

Read this document for the reasoning behind the project. Use the roadmap for the current milestone, [creator decisions](review.md) for grammar and [current app sources](../../dictionary/app_data/README.md) for language evidence. This is a design document. It grants no new wording canon status.

## 1. Begin with a speaker and a listener

In [Learn the song](../../dictionary/app_data/conversations.js#L735), Toren asks Nara *Ra aenthaelaen Ya ser I?* The English is “Will you sing with me?” Nara replies that she does not know the song. Her answer helps us hear the question as an invitation.

Add one word to the English. “Will you sing with me **tomorrow**?” The invitation still makes sense. So does a question about plans. A system that always converts “will” into a future prefix can lose the invitation. A system that recognizes the invitation and drops tomorrow loses the appointment.

This is our first design test. **Keep the speaker’s purpose and every detail that changes the meaning.** The listener, action, accompaniment and day all matter. Present a choice if the readings lead to different Celan. When one wording serves both, explain the difference only if it helps.

A scene offers evidence about a particular exchange. Its title, situation and goal help an editor interpret each turn. The reply about knowing the song is not itself an invitation. Assign meaning at the level where it is actually expressed.

## 2. Give Celan room to make its own distinctions

English can leave information unstated that a Celan speaker needs. It can also demand distinctions that Celan speakers express through context. The engine has to work in both directions.

- **“Are we going home tomorrow?”** The pair *Inko*, a group including the listener *Ilin*, and a group excluding the listener *Imen* give different answers to “Who’s going?” In “Let’s go home” the invitation already includes the listener. Offering *Imen* would change the thought.
- **“What’s your name?”** The documented *Ra aen Ya kelrin-ya?* has the literal reading “Do you speak your name?” The greeting scene establishes its social purpose. These two explanations teach different things about the same words.
- **“I’m writing my name.”** An ongoing action can be apparent from the scene. The documented *Keldoraen I kelrin-ian.* gives us reason to resist mechanically adding *-al* to every English progressive.
- **“My tunic” and “my coat.”** A broad clothing category cannot settle possession. The evidence supports *belkor-ian* and *I-ka velbelxar*. Keep the rule, its scope and its exceptions together.

The same care applies to word stacking. Check a known whole word and its sense before taking it apart. *Varan* has an established meaning of residence or location. Its spelling supplies no general rule for ongoing action. Distinguish an established compound, a productive grammatical form, a poetic experiment and a proposed new word. The [root laboratory](../../knowledgebase/17_root_relationship_laboratory.md) is a place to investigate possibilities.

## 3. Keep the histories separate

Baron settled three boundaries that future sessions should preserve.

| Material | How to use it |
|---|---|
| Contemporary Celan | The default for learners. Use VSO for ordinary active clauses and honor documented construction-specific patterns. |
| Old Celan | The Decree is a historical work within Ohnosha. Its subtitles allow interpretation. They cannot establish a word-for-word alignment by themselves. |
| Retired development material | Exclude the earlier translator’s retired expressions. An abandoned development choice acquires no historical standing through age. |

**Artistic liberty is a separate question from historical period.** Baron identified the verbless constructions discussed in the songs as artistic liberties. That settles their use as evidence for ordinary grammar. It leaves the date, dialect and status of other forms in each work open.

### What the creative works taught us

These are readings of works Baron shared, with specific uncertainties preserved. They are neither official translations nor a set of training answers.

| Work | What to pay attention to | Boundary of the evidence |
|---|---|---|
| Wedding poem | The sustained *Yako* keeps the couple present as a pair. The closing moves from the Decree’s *var lian nor* to *var ohm nor*. | The echo is visible. Whether it is deliberate allusion is open. Review each *-yako* construction before generalizing it. |
| SHENAKAR | The speaker contrasts the sea and something small, then withholds the final word of the hook. Delivery carries the taunt. | A lyric fragment or pause can carry meaning that a complete everyday sentence would express differently. |
| Jasaran song | Repeated references to Jasara, water, strength and currency give the speaker a distinctive way to express pride. | The association is a reading of this song. It establishes no universal equivalence between water and money. |
| MORL-KARASH | The dictionary marks the title as a slur directed at Valkeldorians. The speaker appears to claim it proudly. | Self-description may reverse the force of an insult in performance. Preserve the warning for someone addressing another person. |
| The Decree | Parallel clauses and the interpretive subtitles invite a distinction between a literal gloss and the significance of a passage. | Label a literary rendering as such. Keep historical evidence separate from everyday generation. |

If a living corpus is developed later, preserve the original wording, speaker, audience, period, genre, intended meaning and editorial status separately. Keep an author’s gloss distinct from an editor’s interpretation. No corpus import is part of the current milestone.

## 4. Culture can shape the question itself

The eight national treatments of a movement question in the [Grammar Guide](../CELAN_MASTER_GRAMMAR_GUIDE.md) illustrate how speakers can change imagery, directness, address and even what they are asking. A question about whether someone’s path is right carries a judgment that a request for their destination may lack.

Consider national context while interpreting the situation. When choosing a result, check again that the wording preserves the requested meaning. If a national example asks a different question, show its English alongside it as a cultural comparison. Where evidence supports only the neutral form, say so briefly.

Nationality, relationship, personality, register, genre and historical period can vary independently. A Jasaran artist and a Jasaran officiant can draw on the same image of water for different purposes. A selected national voice gives the engine no license to invent a personality, add an insult or presume intimacy.

## 5. Recover the pleasure of discovery

The earlier translator used Gemini to produce **Revelation**, **Breakdown** and **Nuance**. Its enduring lesson is the sequence of discovery. A learner gets something useful immediately, then can ask why it works and what it means in Ohnosha.

A proposed phone result for “Will you sing with me?” might read like this.

> **Ra aenthaelaen Ya ser I?**  
> *Will you sing with me?*  
> From Conversations · Learn the song
>
> **Why this wording?** Toren is inviting Nara to join him. Here *ser I* means “with me.” In another sentence, *ser* can mean “friend.”
>
> **Explore** · Hear the scene · See the words · Compare a future plan

Only offer actions with supporting material. Label a scene recording as a scene. Never play it as though it were a new sentence with an added day or a different speaker. Keep sources and derivations available on demand. A full scholarly explanation should be optional.

The old “This is a dangerous place” screenshot is a useful caution. The response explained *faheth* as dangerous. Today’s dictionary gives black or dark. Its explanation of “here” also relied on a proposed form, while current example PE-SRD1-0008 documents *an deni*. A fluent explanation can make a weak inference sound settled. Every displayed meaning needs its own evidence.

## 6. What intelligence means for this project

The immediate goal is a useful offline system for supported everyday language. Put the linguistic knowledge in maintained data and reusable rules so the interface can change without rewriting the language. Keep the [architecture](architecture.md) independent of any particular AI provider.

The [seven earlier principles](protocol-review.md) translate into practical decisions. Recognize the speaker’s intent. Use concepts to find candidate senses. Check figurative language against documented usage. Explain the choice. Keep invention in editorial review. Respect national context. Speak plainly to the learner.

For each candidate, distinguish four outcomes.

| Outcome | What the learner can trust |
|---|---|
| Documented | A current source supplies this wording in the stated context. |
| Built from rules | The engine assembled the line from supported parts. The exact sentence may be new. |
| Clarify | A material difference is unresolved. Ask the shortest useful question, such as “Are you asking for help or checking whether they can do it?” |
| Unsupported | Identify the missing detail. Offer a related example or a shorter alternative with the difference visible. |

An optional AI Scholar remains a future experiment. If considered, compare it with the offline explanations on the same unfamiliar inputs. Check for unsupported cultural claims and changes in meaning. The core app must remain usable offline. An AI interpretation cannot amend shared canon.

## 7. Keep the engine accountable

A translator can pass every test its author wrote and still teach the wrong language. Keep the source of a linguistic decision separate from the code that implements it.

| Blind spot | Practical safeguard |
|---|---|
| English habits shaping Celan | Start from an attested exchange. Ask what answer a listener could reasonably give. |
| Overly rigid rules or unrestricted stacking | Record where a construction works, one variation, and a nearby case where it fails. |
| Treating related words as interchangeable | Record what separates senses. Longing, missing someone and needing something make different claims. |
| Conflicting evidence | Show both sources, their context and the consequence of choosing either. Record Baron’s resolution once. |
| Too many clarification prompts | Ask only when the answer affects meaning or acceptable wording. Explain consequential defaults. |
| Memorizing the test set | Hold back unfamiliar combinations. Count misleading outputs, useful clarifications and safe declines separately from coverage. |
| Validating our own guesses | Ask Baron to judge representative linguistic choices. Preserve corrections as tests of a family of sentences. |

**How we work with Baron.** Before a new language capability, show one concrete finding, the evidence, the proposed behavior and the unresolved question. Explain what changed your mind when the evidence changes. Handle routine engineering independently. When Baron says a grammatical sentence feels wrong, investigate the context and the limits of the rule.

At the end of a milestone, update the [roadmap](roadmap.md) with results and the next action. Record linguistic rulings in the [decision notes](review.md) and relevant current sources. Revise this philosophy when a guiding principle changes. Keep test logs in the [audit](everyday-audit.md) or a dated successor.

**The measure of progress:** a learner changes one part of a thought, sees what changes in Celan, and understands why the rest stayed the same.
