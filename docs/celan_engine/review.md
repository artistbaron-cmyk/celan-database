# Canon decisions | First review

15 December 2026 · Updated after the creator’s seven clarifications. These are design decisions and source notes. Vethkinn, Thalkinn and Shalkinn are now approved and in the dictionary.

## 1. Introductions

[Conversation turns](../../dictionary/app_data/conversations.js) establish an ordinary exchange. The first audit missed it by searching for literal English naming phrases.

> Toren — Zhilva. Ra aen Ya kelrin-ya?  
> Nara — Aen I kelrin-ian: Nara.  
> Toren — Nara? Aen I kelrin-ian: Toren.

PE-V4-0076 glosses the question literally as “Do you speak your name?” The conversation gives the social reading “Will you tell me your name?” Keep both glosses with their context. Extract the introduction from Toren’s reply without copying his echo of Nara’s name.

For an introduction, “My name is Baron” → **Aen I kelrin-ian: Baron.** This is a new instance of a documented construction. Keep the original name span. Never borrow Nara’s audio. Test “I’m May” against “I’m hungry” and “I’m writing my name” before treating a complement as a name. Requests like “Call me Baron” and third-person introductions still need separate evidence.

## 2. Possession

Resolve the possessor and the item together. Personal suffixes are -ian (my), -ya (your) and -oshen (his/her/their). Eligible groups are body parts, inner states and thoughts, personal clothing, and primary gear with established personal identifiers and relationships. Record eligibility per sense. Examples include kelrin-ian, ser-ian, shara-ian and Theon-ian. PE-SP2C-0037 supports kelvor-oshen. Preserve the guide’s La-ka kelvor as an established alternative.

Use possessor-ka for other items and collective, titled, compound or otherwise ineligible possessors. Preserve I-ka dren, Ilin-ka emil and the conversation’s I-ka velbelxar. A tunic takes belkor-ian in the supplied example. The clothing category alone cannot settle a coat. Never produce -ian for “their”. Retain the documented dren-ian comparisons without extending that pattern to everyday water ownership.

## 3. Negation

Use a separate ver for clause negation, following ra or va where applicable. Test ra ver var ser? and PE-HLPS1-0022, va ver havrathaen Ya ser. Scope noun negation independently, as in PE-V1-0024. Keep the supplied ver thal reading distinct from productive ka for absence. Do not replace every English “without” with ver.

Recognize verkalkelaen, vershalaen and versul as established words. The derivational prefix creates lexical meaning. It cannot negate an arbitrary sentence. A test for “do not veto” should retain the verb and independently negate its action.

## 4. Time

Keep verb tense, reference day and time of day separate. Future nor-, time-setting nor, established an phrases, nor aenor and counted cycles are distinct resources. None alone specifies tomorrow. See the [relative-day entries](days.md). An English scene description mentioning “today” in conversation 29 supplies context only. Its spoken turn gives no dedicated equivalent.

## 5. Ongoing actions

Allow the explicit -al, a context-supported present (PE-V4-0055 and Keldoraen I kelrin-ian.), continuation with nethnor, and documented states such as rinaen aivkor an morzhael. (PE-HTS1-0030). Preserve “still” when stated. Do not insert it merely to signal ongoing action. Keep varan intact as a verb of residence or location.

## 6. Passive scope

Place passive nor-ka at the end of the core clause. A named actor introduced by an comes before it. A location or modal can follow it. Test pralaen belkor an Azron nor-ka., shalbalaen felka nor-ka an teremil. and mbaen an I nor-ka belshara. separately. Preserve the actorless pralaen an belkor nor-ka. pattern. The order of multiple simultaneous outer modifiers needs further evidence. Recognize an nor-ka as a present-time phrase in context.

## 7. Word order and relations

Use VSO for ordinary active clauses. Apply documented construction-specific orders, including the two governing-verb orders in GR-DR1-0002. Assign direction, accompaniment, coordination, origin, absence, elevation, place and time by role. Allow bare goals in licensed var constructions. Keep explicit an available. Distinguish var as direction from var as movement, and ser as friend, with or and. Preserve poetic relations when documented.

## 8. Requests and invitations

Baron’s ruling, 15 December 2026. These are distinctions in what a listener hears. Context can still supply a sense of ability or a future plan.

- In a warm room between equals, *Ra kaxaraen Ya shalshan?* is an ordinary request. Neutral *Ra* invites a response and allows refusal. *Ra kaxaraen Ya shalshan lianeth?* asks whether opening the window is feasible. It can sound pointed unless something makes the task difficult. Clause-final *lianeth* marks capability and adds no politeness. Compare [the stuck door](../../dictionary/app_data/conversations.js#L688), [sharing chores](../../dictionary/app_data/conversations.js#L594) and [the heavy chest](../../dictionary/app_data/conversations.js#L2492). Keep direct *Va* commands, respectful *Li-* / *-en* and subjunctive *Vael* separate.
- *Ra aenthaelaen Ya ser I nor shalkinn?* is a warm, low-pressure invitation. *Ra nor-aenthaelaen Ya ser I nor shalkinn?* sounds more like checking a plan or seeking commitment. Both are natural. Near-term plans and invitations can use an unmarked verb with *nor* plus an upcoming time. The prefix *nor-* makes the future explicit. Neither choice permits dropping tomorrow. Compare [the invitation](../../dictionary/app_data/conversations.js#L735), [help this afternoon](../../dictionary/app_data/conversations.js#L916) and [PE-RD1-0005](days.md).

The four examples above are approved. The [implementation audit](intent-audit.md) distinguishes tested extensions from these rulings. No blanket interpretation of English “can” or “will” follows.

## 9. Offering help

Baron confirmed on 15 December 2026 that *Ra mbaen I Ya?* naturally covers “Can I help?”, “Can I help you?”, “May I help you?” and “Shall I help you?” Literally “Do I help you?” The speaker helps the listener, even when English omits “you”. See [Two jobs in the kitchen, turn 2](turn-review.md#volume-01-scene-23) and PE-UHEI1-0013. Reversing the roles would make the listener the helper. This decision covers these four offers and leaves explicit ability, other recipients and time modifiers open.

## 10. Everyday requests for help

Baron confirmed on 15 December 2026 that *Ra mbaen Ya I?* covers “Can you help me?”, “Will you help me?” and “Would you help me?” In this everyday request *Ya* helps *I*. Context conveys the English distinctions. The plain *Ra* question is the default. Compare [the afternoon request](turn-review.md#volume-02-scene-03) and the reversed roles in §9. Explicit feasibility, commitments and modified requests need separate treatment. The planner uses GR-V4-0005 for pairs and groups.

## 11. Carrying an object

Baron confirmed on 15 December 2026 that *Ra vekaen I drenvor?* works both when offering to carry the bowl and when asking permission. Context distinguishes them. *Ra vekaen I drenvor lianeth?* explicitly checks ability. Adding *rethlian* because English says “may” would introduce possibility. Compare [Keep a quarter, turn 1](turn-review.md#volume-03-scene-08) and GR-V4-0002. The [audit](offer-audit.md) identifies extensions beyond the approved example.

On 16 December, Baron confirmed *an Ya* works for the person you are carrying something for. *Ra vekaen I shalkor an Ya?* can offer to carry a lamp for the listener even if they walk beside you. The same wording can serve when taking it to them. The planner tracks the difference in intent, and *lianeth* remains available for a question about ability.

## 12. Asking for repetition

Baron confirmed both standalone forms on 15 December 2026. Both use direct *Va*, address one person with *Ya* and retain *wek'aen* (“again”). The choice changes both the relationship conveyed and what the speaker is asking the listener to attend to.

- **Va kel Ya wek'aen.** In [I didn’t hear you, turn 4](../../dictionary/app_data/conversations.js#L2875), Toren speaks to Nara as a friend. *Kel* keeps the request warm and informal, focusing on the wording and clarity. Compare the speech sense kel-s1 and the word sense kel-s3. Baron connects this root to naming and ordering through language, including *Kelnemaen*, *Kelrin*, *Keltharaen* and *Rakel*.
- **Va aen Ya wek'aen.** PE-CNE1-0064 begins with *rakel.* The measured request gives the thought breath and weight again. Compare speaking and breathing in aen-s1 with “Breath of Life” in aen-s4. Baron relates the root to *Rinaen*, *Aenaen* and *Aen'Moreth*, and to speaking truth, decrees and addressing the Earth. Formal address to someone of higher status also calls for respect forms such as *Li-* or *-en*.

The dictionary allows ordinary speech with *aen* too. This contrast applies to repetition. It does not make every occurrence of *aen* ceremonial or authorize a general substitution rule. Preserve whole words and distinct senses. Neither longer recording belongs to the standalone clause.

## 13. Request type and respectful address

Baron clarified on 15 December 2026 that the opening particle and social address vary independently. For repetition, *Va* directs without implying hostility, *Ra* asks and leaves room for a reply, and *Vael* gives a gentle, slightly elevated or poetic “please”. Use *lianeth* for explicit capability. See RG-QUESTIONS-COMMANDS, GR-V4-0002 and GR-V4-0003.

*Kel* foregrounds familiar wording. *Aen* gives speech weight and is usual with respectful address. Use plain *Ya* between equals and *Li-Ya* for respectful distance or warmth. *Li-* can also mark a title such as *Li-Ser*. High honor can combine *Li-* and *-en*. Keep the attested title forms distinct. Compare GR-V3-0001, GR-V2-0002, PE-V2-0042 and PE-V3-0005.

- *Va aen Li-Ya wek'aen.* remains a direct instruction.
- *Ra aen Li-Ya wek'aen?* is a respectful question.
- *Vael aen Li-Ya wek'aen.* is a gentle, respectful request.
- *Vael aen Ya wek'aen, Liorinen.* honors a teacher or elder through the title.
- *Ra aen Li-Ya wek'aen, Li-Seren-en?* honors a guardian through both pronoun and title.

Keep the addressee’s identity explicit. The speaker’s use of “please” alone establishes no rank or title.

## 14. Acknowledgment, comprehension and affirmation

Baron confirmed that the listener hears a different commitment in each reply.

| Celan | What the reply conveys |
|---|---|
| *Lia'ser.* | “Okay,” “I see” or “Got it.” The speaker has registered the point and, when this stands alone, usually signals that they caught the gist. They can still disagree or ask to hear the words again. |
| *Nemaen I.* | “I understand.” The speaker explicitly says they have grasped the meaning or reasoning. *Ver nemaen I.* reports a lack of understanding. |
| *Lia.* | “Yes.” The speaker affirms an answer, agrees with a conclusion or accepts a proposal. *Lian'lia!* strengthens agreement. *Lia'fel.* expresses reluctant or partial agreement. |
| *Shalaen I.* | “I see it.” In the slate scene, this reports visual perception and the context supplies the object being seen. |

The conversation about *ser* shows Nara registering Toren’s point with *Lia'ser*. Toren also follows *Lia'ser* with *Va kel Ya wek'aen* when he needs to hear the wording again. *Lianor-ian ver* can follow the acknowledgment to express considered disagreement. [A first word](../../dictionary/app_data/conversations.js#L2083) · [I didn’t hear you](../../dictionary/app_data/conversations.js#L2875)

Phrase Builder uses the approved standalone comprehension and sight excerpts and shows their full parent lines. It offers related English readings as separate choices. The comprehension and sight excerpts carry no parent recording. [That joke](../../dictionary/app_data/conversations.js#L2203) · [Write it down](../../dictionary/app_data/conversations.js#L2412) · [Dictionary examples](../../dictionary/app_data/dictionary_examples.csv) · [Expressions](../../dictionary/app_data/expressions_app.json)

## 15. Asking about meaning

Baron confirmed that *Ra rinaen … mu?* asks what a word is or means. *Ra rinaen kel deni mu?* points to the word itself. *Ra rinaen ser mu?* names the word. Phrase Builder keeps a single explicitly quoted word as entered, including its spelling and case. [A first word, turns 1 and 3](../../dictionary/app_data/conversations.js#L2055)

| Celan | What the speaker asks or conveys |
|---|---|
| *Va selnemaen Ya kel.* | Make the existing statement clearer. *Sel* contributes mental clarity and *Nem* understanding. |
| *Va kelnemaen Ya La.* | Explain the idea so I can understand it. *Kel* contributes language or expression and *Nem* understanding. |
| *Va kelnemaen Ya La wek.* | Explain the idea again. The request calls for another explanation. |
| *Ver nemaen I.* | I do not understand. The speaker describes their own difficulty. |
| *Rethnemaen I Ya.* | I am misunderstanding you. The speaker owns their reading. |
| *Nem ka.* | That makes no sense. This can sound pointed or critical of the explanation. |

Phrase Builder asks what “that” refers to when a learner types “What does that mean?” It offers the direct clarification and explanation requests as separate choices. The English “I’m misunderstanding you” uses the approved unmarked verb. The colloquial *Nem ka* remains associated with a pointed phrase. [Dictionary examples PE-UHEI1-0004, PE-UHEI1-0009 and PE-UHEI1-0011](../../dictionary/app_data/dictionary_examples.csv) · [That joke and related conversation turns](../../dictionary/app_data/conversations.js) · [Expression EX-UHEI1-0001](../../dictionary/app_data/expressions_app.json)

## 16. Knowledge, certainty and comprehension

Baron confirmed these distinctions on 15 December 2026.

| Wording | What the listener hears |
|---|---|
| *Ver varin I.* | I lack the information or answer. *Varin* expresses knowledge or awareness. |
| *Rethaen I.* / *Rinaen I ser reth.* | I am unsure. *Reth* names doubt. *Rethaen* can also express worry. |
| *Ver nemaen I.* | I heard the explanation and need help grasping how the pieces fit together. |

*Rethlian* can introduce a tentative claim or mark possibility as a modal. *Reth'thal* suggests stronger doubt. Keep the distinction between tentative claims and statements of personal uncertainty. For a specific misreading, use *Rethnemaen I Ya.* For a pointed response, *Nem ka.* may sound critical. See [Learn the song](../../dictionary/app_data/conversations.js#L742), PE-DR2-0006, PE-V3-0062, PE-UHEI1-0004 and [the visible senses](../../dictionary/app_data/dictionary_senses.csv).

## 17. Requests for controllable actions

For actions the listener can choose to perform, Baron confirmed *Va* for direct instructions, *Ra* for open requests and *Vael* for a gentle, elevated request. Keep the actor, object and recipient fixed. For example, *Va vekaen Ya dren an I.*, *Ra vekaen Ya dren an I?* and *Vael vekaen Ya dren an I.* all ask the listener to bring the speaker water. *Lianeth* makes ability explicit. *Tal* expresses giving. [Request audit](request-audit.md)

- Negation follows the opener in *Va ver dor Ya morlak an deni.* The listener can act on that instruction. A speaker cannot ordinarily command existence, comprehension, love or fear. With states, *Vael* can express a wish, blessing or hypothetical. The root *Nku* alone supplies no verb for forgiving.
- *Vael* with *Inko* can invite someone to act together. In *Vael vekaen Inko zem.*, the object is the wood already discussed. [Wood for the hearth](../../dictionary/app_data/conversations.js#L347)
- A bare *Va* presumes equality or authority. For an elder, teacher or official, prefer *Ra* or *Vael* and a suitable honorific. This refines the address guidance in §13. A marked *Va* form can be grammatical even where another request would fit the relationship better.
- National voice can inform suggestions. Valkeldorian and Zarithan speakers may favor directness, Marakorian speakers formal address, and Verdalrisian or Pelagaean speakers softer phrasing. Let the speaker choose the relationship and intent.

The planner teaches the full direct instruction *Va ver tal Ya I-ka lianbelrin var La.* for “Don’t give him my book.” This applies the explicit listener from the established negative command pattern (PE-HLPS1-0022) and retains the existing recipient wording. The compact affirmative quantity command still follows PE-DQL1-0009. Whether the compact form also sounds natural in this negative command remains open.

## 18. Counting, extra water, sharing and possession

Baron answered [F01–F05](Celan-Follow-up.txt) on 15 December 2026. These decisions cover the reviewed situations. The builder labels new sentences as constructions. The [workbook review](workbook-review.md) tracks the effect on the 120 questions.

### F01 · Asking for a count

*Ra rinaen shena an Ya mu?* can ask which coins someone has. A number is natural only if the exchange has already made counting clear. *Belshen* supplies that narrowing for a price. *Shena* alone does not. GR-SIP1-0002 keeps *mu* as “what”.

Use *Va shen Ya shena.* to direct a count and *Ra shen Ya shena?* to request one. *Ra tha-shen Ya shena?* checks whether it happened. *Ra shen Ya shena mu?* still relies on context. The verb is shen-s3 as in PE-BIAOBF1-0018. Keep the measure and currency senses separate, as illustrated by the [grain misunderstanding](../../dictionary/app_data/conversations.js#L3089).

### F02 · Additional water and a new helper

An additional portion can use *som* or *felin* with *sera* for addition. *Ra tal Ya som dren sera an I?* can address someone new. In this situation *wek’aen* or *wek* suggests that the same helper is repeating the action. Do not apply this constraint to all repetitions across Celan. See PE-SP2C-0028 for *sera* and PE-DSL1-0004 for the pot.

*Ra tal Ya som dren an I kora emilpralaen I?* explains the purpose. *Ra drentalaen Ya som dren an krezvek?* specifies where to pour. Neither presupposes thirst. The planner only supplies the reason if the learner selects or states it.

### F03 · Sharing between two people

PE-V2-0072, PE-V2-0086 and PE-V2-0023 describe food being shared. Baron accepts *Ra welaen Inko emil?* as a constructed proposal. Use *deni* near the speaker or *denya* beside the listener instead of naming the meal. Keep an explicit object. Bare *Ra welaen Inko?* remains unsupported. The planner uses the recorded spelling and the sharing root. No human-subject recording or new dictionary headword has been added.

### F04 · The holder and the owner

| Situation | Wording | Meaning |
|---|---|---|
| Two coins on me | *Rinaen del shena an I.* | I am the point of presence. |
| Two coins with me | *Rinaen del shena ser I.* | The coins accompany me. |
| Nara’s coins on me | *Rinaen Nara-ka del shena an I.* | Nara owns them and I hold them. |
| I own two coins | *Rinaen I-ka del shena.* | They belong to me. Their location is open. |

Compare PE-PFM1-0035, PE-FAP1-0037 and GR-DR1-0001. With numbered coins, plain “have” offers availability first and ownership separately. “With me” leaves ownership open unless the item has an explicit possessor. “Own” leaves the location open. The planner now handles named and pronominal owners alongside a separate holder. [Engineering roadmap](engineering-roadmap.md#second-milestone)

### F05 · Two ways to say “my friend”

*Ra nor-rinaen I-ka ser ri?* and *Ra nor-rinaen ser-ian ri?* ask the same question with the same level of formality. The first uses ordinary possession. The suffix in the second highlights the personal bond. PE-V1-0006 records *ser-ian*. [A first word](../../dictionary/app_data/conversations.js#L2076) records *Ya-ka ser* and supports the corresponding first-person construction. This decision applies to singular “my friend”. Keep *I-ka serilin* for “my sister”.

## 19. Creator review of six fresh sentences

Baron reviewed R108, R203, R301, R404, R501 and R604 from the [60-prompt run](engineering-review.html) on 16 December 2026. The [current snapshot](review-results-after-creator.json) records the applied decisions.

- **R108, group seeing the listener.** With *shalaen* and *Ya* as its object, use *Imen* for a group excluding the listener. *Inko* works when the companion is someone other than the listener. Inclusive *Ilin* clashes with the listener object. The planner leads with *Imen* and labels the pair’s restriction. *Nor-shalaen* states a future seeing event. *Zharinor* leaves the day open.
- **R108 and R404, day plus phase.** The repeated *nor* construction is grammatical as a constructed combination. Its parts have attested uses, while the exact pair lacks a direct source. *Nor shalkinn an kinnmor* is an acceptable alternative for tomorrow morning. The engine currently uses the repeated *nor* wording consistently.
- **R203, explaining to an elder.** *Vael kelnemaen Ya La wek, Liorinen.* is approved. Optional *Li-Ya* adds respect on the pronoun. The builder offers that address variation while preserving the idea, repetition and title.
- **R301, carrying on behalf of someone.** *An La* most naturally supplies a destination or recipient with *vekaen*. It leaves the helping role ambiguous. The planner declines a third-person “for” reading until that role can be expressed explicitly. The earlier approval of *an Ya* for a favor to the listener remains in force. Asking about ability adds *lianeth* to the delivery reading.
- **R404, an extra small amount.** *Vael tal Ya felin dren sera an I nor shalkinn nor kilveth.* is approved. Placing *sera* next to *felin dren* focuses the addition on the amount. Placing it after the actor can instead emphasize an additional giver.
- **R501, availability with the child.** Both *ser felka* and *an felka* can ask about the coins with the child. Prefer *ser felka* for the everyday custody or accompaniment reading. *An felka* treats the child as a location. Physical grasping uses *korinaen*, as in *Ra korinaen felka Ya-ka tren shena?* The noun phrase retains the listener as owner and three as the count.
- **R604, two past states.** *Tha-varan La an teremil kora tha-rinaen La-ka serilin felkal.* is approved for the two past states and their causal link. Context supplies gender for *La*.

## 20. Borrowing, permission to share and bowls of water

**L1 · Borrowing.** *Ra talaen I Ya-ka lianbelrin?* asks to take the listener’s book. A lending exchange supplies the temporary intent. *Tek nor aenor* specifies a brief loan, following Toren’s reply in [The awl](../../dictionary/app_data/conversations.js#L489). *Nor-shan I an Ya.* or *Nor-tal I an Ya.* can explicitly promise return in that exchange. The builder offers the explicit promise first when the learner types “Can I borrow your book?” and offers the brief and context-dependent forms separately. An explicit respectful address can use *Li-Ya-ka* and a supplied title.

**L6 · Permission to share.** *Ra welaen Inko Ya-ka morlak?* asks the bread’s owner for permission for a pair. *Inko* gives the exact group size and context identifies the companion. *Ya-ka* identifies the owner. To invite the owner to join, add *ser Ya*. Asking to take a portion uses *Ra talaen Inko som Ya-ka morlak?* and asking to eat the bread uses *Ra velaen Inko Ya-ka morlak?*

**L5 · Container and contents.** *Del drenvorin dren* measures two bowls’ worth of water. The compact ordering follows measure phrases such as *peth shen morlak*. *Del drenvorin ser dren* names two physical bowls containing water. To state where the water is, use *Rinaen dren an del drenvorin.*, following PE-FAP1-0044 and PE-FAP1-0060. To state that both bowls are full, use *Rinaen del drenvorin woreth ser dren.* The builder uses the reviewed plural *drenvorin* for two or more bowls and asks which reading applies to “two bowls of water.” It reserves *woreth* for explicit fullness. The reviewed delivery uses *nor shalkinn an kinnmor* for tomorrow morning in both readings. Plain *Ra* asks for the delivery. *Lianeth* belongs to the ability reading.

## 21. Desire, speaking pace and social replies

**L4 · Who wants and who acts.** Clause-final modal *thar-ka* attributes the desire to the actor of that clause. In *mbaen Ya I thar-ka*, the listener wants to help the speaker. For a speaker who wants the listener’s help, the builder offers the ordinary question *Ra mbaen Ya I?*, the wish *Vael mbaen Ya I.*, and the two-clause wording *Rinaen thar-ka an thar-ian; vael mbaen Ya I.* The more direct version uses *va mbaen Ya I*. The first clause uses the noun sense of *thar-ka* and locates the desire in the speaker’s heart. A general transitive “want someone to act” construction remains open.

**L7 · Preference and pace.** *Rinaen phelmorin vaareth an I.* expresses a personal preference. *Phelmorin* names warm desert tea. *Tharsharaen I phelmorin.* records an immediate choice. *Vael kel Ya veleth.* asks for slower speech between equals. *Vael aen Ya veleth.* uses a measured register. *Vael kel Ya ser vel.* asks for slow or calm delivery.

**L8 · Replies in context.** A check on wellbeing can lead to *Rinaen I vaareth.*, *Rinaen thar-ian vaareth.* or *Rinaen aiv ka.*, according to the concern. A first meeting can use a greeting with a name or express gladness. An apology names the mistake or misunderstanding. Sympathy can express shared sadness, grief or compassion, or offer water in an informal caring moment. A gift or favor can be acknowledged with appreciation, relief or a blessing. The giver can close with *Lia'ser.*, *Rinaen vaareth.* or *Lialor.* The builder asks which situation applies to the English formulas. [The hot tea](../../dictionary/app_data/conversations.js#L350) supplies the complete example for appreciating the tea’s scent.

## 22. Availability, readiness, meeting and missing items

**L2 · Availability.** *Ra rinaen nor an Ya nor thalkinn?* asks if the listener has time today. *Ra rinaen Ya ka belshara nor thalkinn?* asks whether they are without obligations. *Ra rinaen belshara an Ya nor thalkinn?* asks whether they have duties, so an affirmative reply indicates obligations. The learner can choose the question that fits before proposing any activity.

**L2 · Readiness.** Shared readiness uses *Ra belnoraen Inko?* for a pair or *Ra belnoraen Ilin?* for an inclusive group. *Ra jor Ya an nor-ka?* checks whether the listener is starting now. For a named activity, *Ra var Ya an [activity] an nor-ka?* checks whether the listener is going to it now. *Ra tha-pralaen Ya athnor?* checks whether preparation is already finished.

**L3 · Meeting.** Two people with a shared destination can propose *Vael rinaen Inko servok nor shalkinn.* The open question uses *Ra rinaen Inko servok nor shalkinn?* Both name tomorrow and leave the known meeting place to context. *Servok* gives the shared company.

**L3 · Missing shoes.** *Rinaen trakorin-ian vrak.* reports that the speaker’s shoes are missing. *Rinaen I-ka trakorin vrak.* uses general possession. The pattern follows PE-DR2-0008, *rinaen shena vrak.* If the speaker means they forgot their shoes, use *Kavelzhiraen I trakorin-ian.*, following Nara’s report about her coins.

## Narrow questions still open

- Is the extra marking in PE-V4-0008, pralaen an Azron an belkor., productive elsewhere? GR-V4-0004 gives pralaen Azron belkor. Preserve both exact examples pending evidence.
- How should two outer modifiers combine after a passive core? Separate examples establish each position individually.
- Outside near-term plans and invitations, when may a named day carry the time reference without an overt tense marker?

## Decisions supported now

- GR-DR1-0002 licenses two verb orders with a governing verb and its complement. Use both within that scope. No unrestricted swapping.
- GR-V1-0014 explicitly warns against transferring the bare goal of *var* to every motion verb.
- GR-SIP1-0001 allows an optional question ending. A short question can depend on context. Show that dependency.
- GR-V4-0005 prioritizes exact pairs and distinguishes inclusion in larger groups. These choices change the participants.
- GR-DR1-0004 and GR-V4-0001 give multiple functions for *-in* and *-eth*. A spelling match alone cannot select one.
- The national expression policy recognizes one shared Celan. A national preference cannot create an independent grammar.

## How to record a decision

Record the speaker’s intended meaning, chosen example, acceptable alternatives, one situation where it would be wrong, evidence IDs, approval date and affected checks. State explicitly whether the decision authorizes just the example, a specific class of words, or a general rule. Keep reviewed linguistic changes separate from software releases.
