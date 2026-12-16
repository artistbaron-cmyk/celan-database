# Everyday Celan · Review of all 50 answers

15 December 2026 · [Scope map](scope-map.html) · [Five follow-up questions](Celan-Follow-up.txt) · [Previous audit](request-audit.md)

The completed workbook matches all 50 prompts that previously had no direct result. **24 gained a direct construction, 10 ask the learner for context and 16 offer related wording only.** A follow-up that changes the meaning earns no direct credit. No dictionary entries, recorded dialogue, grammar guide rows or audio were changed.

| Running engine | Before | After |
|---|---:|---:|
| Direct results on the fixed 120 | 70 (58.3%) | 94 (78.3%) |
| First result from a source | 15 | 15 |
| First result built from rules | 55 | 79 |
| No direct result | 50 | 26 |
| Targeted risks flagged out of 15 | 0 | 0 |
| Whole turns matched out of 360 | 164 | 166 |
| Matches with scene lookup disabled | 31 | 32 |

All 70 previously answered inputs retained direct results. The first wording changed for “My sister” and “She is my sister” to match the dialogue. Two newly admitted complete turns ask about a problem and water ownership. Without scene lookup, “Is she your sister?” now matches the dialogue. No gain here establishes independent translation accuracy. These examples informed implementation.

## The same water, four intentions

| What the speaker means | Example | What to preserve |
|---|---|---|
| I need to drink water | *drenaen I dren belshara.* | An action is necessary. |
| I want to drink water | *drenaen I dren thar-ka.* | The speaker wants the action. |
| Do you have water? | *Ra rinaen dren an Ya?* or *Ra rinaen dren ser Ya?* | Availability with one listener. |
| Can I have some water? | *Ra tal Ya som dren an I?* or *Ra talaen I som dren?* | The listener gives it or the speaker asks to take it. |

“I need water” alone leaves the intended action open. The learner can also choose thirst or a request. This distinction matters if the water is for someone else.

## Conflicts and limits

- **C15, count.** The prompt says two and the worked answer explicitly describes three. The [number guide](../../dictionary/app_data/grammar_guide.csv) and the [three-coin exchange](../../dictionary/app_data/conversations.js#L1656) settle the numeral. The constructed ownership sentence uses *del*. No number was redefined.
- **C38 and C44, possession.** Kinship examples support *I-ka serilin*. PE-V1-0006 supports *ser-ian*. Applying either rule to every relationship would lose the other pattern. Keep eligibility per word. Ask whether *I-ka ser* is an additional choice.
- **C14 and C18, evidence gaps.** The question particle *mu* can ask for missing information, but a number and an identity can both be unknown. The examples with *welaen* describe food being shared. There is no visible standalone verb sense under that spelling. Hold the open count question and active sharing pattern pending review.
- **C07 and C35, incomplete or ambiguous wording.** C07 ends mid-example. C35’s negative reassurance raises the question of whether a statement can function as a command. No missing text or exception was supplied by the planner.
- **C08, C09–10, C15, C19, C21, C40 and C41, interpretation.** The time of cooking, physical availability, counted ownership, current-time question, combined day and morning, strength of loneliness and route request need naturalness checks. The engine marks these constructions as built. The source examples illustrate components and related situations.

## Question register

“Built” shows the first current result. The builder may offer other participants or readings. “Clarify” asks about intended meaning. “Related only” explains a change in meaning and offers a different input. The numbered references in the returned text had no accompanying bibliography. Evidence below uses identifiers in the current [examples](../../dictionary/app_data/dictionary_examples.csv), [senses](../../dictionary/app_data/dictionary_senses.csv), [grammar](../../dictionary/app_data/grammar_guide.csv), [expressions](../../dictionary/app_data/expressions_app.json) and [conversations](../../dictionary/app_data/conversations.js).

| ID | Prompt | Result | Evidence and scope |
|---|---|---|---|
| C01 | I need water | Clarify | GR-V4-0002 and PE-V4-0002 put necessity after an action. Drinking water, asking for water and stating thirst (PE-DSL1-0071) have different consequences. |
| C02 | I want some food | Clarify | Offer eating with or without *som*, hunger, or receiving food. GR-V2-0005 licenses the quantifier. PE-DSL1-0069 covers hunger. |
| C03 | I feel sick | Built · *rinaen I maveth.* | PE-DSL1-0075 supplies illness. A separate nausea option uses *nar* as in PE-BIAOBF1-0072. It makes no claim about vomiting. |
| C04 | Are you okay? | Clarify | Use the recorded problem check, offer help or check hearing. The conversation [Is there a problem?](../../dictionary/app_data/conversations.js#L2915) now works on its own. |
| C05 | I’m scared | Built · *fahaen I.* | PE-V3-0009 supplies the intense form with *ar*. The builder omits the intensifier for ordinary fear. Anxiety remains distinct. |
| C06 | Can I have some water? | Built · *Ra tal Ya som dren an I?* | Choose who acts. The host gives the water or the guest takes it with permission. Compare PE-FAP1-0058, PE-V2-0126 and the [awl request](../../dictionary/app_data/conversations.js#L500). |
| C07 | I like tea | Clarify | General praise, praise for this tea and strong affection are separate options. The answer ends mid-example after “as in”. No missing line was inferred. |
| C08 | I’m cooking dinner | Built · *emilpralaenal I emil nor kilveth.* | Interpret dinner as a meal cooked in the evening using *emil* and the time phrase in PE-RC1-0004. This can mislead if the speaker is preparing dinner earlier. |
| C09 | I have a book | Built · *rinaen lianbelrin an I.* | Having the book with you allows the two proposed relations *an* and *ser*. PE-PFM1-0041 illustrates *an* for an abstract state. Extending it to a physical object comes from C09. |
| C10 | Do you have water? | Built · *Ra rinaen dren an Ya?* | Availability follows C09. Compare the [ownership question](../../dictionary/app_data/conversations.js#L1595) and a [location question](../../dictionary/app_data/conversations.js#L2283). |
| C11 | I lost my shoes | Related only | “Where are my shoes?” now keeps *trakorin-ian*. See PE-ER2-0007, PE-CWM2-0007 and PE-BIAOBF1-0034. A search question omits the loss event. |
| C12 | Is this yours? | Built · *Ra rinaen deni Ya-ka?* | Drop the named item from the [tunic example](../../dictionary/app_data/conversations.js#L91). *Deni* keeps the object near the speaker. |
| C13 | How much is this? | Clarify | The [recorded price question](../../dictionary/app_data/conversations.js#L1649) works when pointing. The prompt could also ask for quantity. |
| C14 | How many coins do you have? | Related only | GR-SIP1-0002 supplies *mu* for missing information. A count and an identity can differ. Checking a proposed number leaves the open count unresolved. |
| C15 | I have two coins | Built · *rinaen I-ka del shena.* | The example states three. Use *del* for two, *tren* for three, *unar* for one and invariant *shena*. The ownership frame comes from C15. |
| C16 | I need more water | Related only | GR-V3-0004 marks comparison. Asking for some water or saying you are still thirsty loses the explicit additional amount. |
| C17 | That’s enough | Clarify | PE-CNE1-0043 covers sufficient water. EX-LC1C-0001 pauses an exchange. Neither applies to every use of “enough”. |
| C18 | Can we share? | Related only | PE-V2-0072 has shared food as its subject. Active *welaen* with two participants needs a verb-sense decision. Eating together need not mean sharing one portion. |
| C19 | What time is it? | Built · *Ra rinaen nor an nor-ka mu?* | C19 combines *nor* (time), *an nor-ka* (now, nor-ka-s2) and *mu* under GR-SIP1-0002. A constructed question with no fixed idiom assumed. |
| C20 | When will you come? | Built · *ra nor-var Ya an deni nu?* | PE-SRD1-0008 supplies the goal “here” and PE-SIP1-0003 supplies the time question. Keep explicit *nu* and the future prefix. |
| C21 | We’re going home tomorrow morning | Built · *nor-var Ilin an teremil nor shalkinn nor kinnmor.* | Use PE-RD1-0006 for going home and PE-SBD1-0007 for morning. The double *nor* follows C21. Keep Inko, Ilin and Imen separate. No general tense requirement follows. |
| C22 | Are you free today? | Related only | Asking about a particular activity today narrows the question. Do not infer a general free-time idiom from *nor*. |
| C23 | Let’s meet tomorrow | Related only | Specifying a meeting place adds information. A shared journey to the market remains a related suggestion. |
| C24 | Are you ready? | Related only | The food sense of *emilpraleth* does not establish readiness for people. Suggesting an activity asks for action. |
| C25 | Wait for me | Built · *Va dar Ya I.* | PE-CNE1-0017 and PE-TVO1-0017 take the waited-for person or thing directly. The request rules still select Va, Ra or Vael. |
| C26 | Can I borrow your book? | Related only | The [tool scene](../../dictionary/app_data/conversations.js#L500) supports permission to take the book. A promise to give it back is extra. |
| C27 | Don’t leave me | Clarify | Staying with someone and staying here carry different requests. Neither expresses fear of abandonment on its own. |
| C28 | Give it to me | Built · *Va tal Ya La an I.* | Use *La* only for a known item in this request. PE-ICAES1-0021 supports an inanimate object. PE-FAP1-0058 marks the recipient with *an I*. |
| C29 | What does that mean? | Clarify | Keep [review §15](review.md#15-asking-about-meaning). Ask about a word, the point or a new explanation. This clarification already existed. |
| C30 | Please speak slowly | Related only | EX-LC1C-0001 pauses the exchange. Repetition and clarification differ from requesting a sustained slower pace. |
| C31 | I’m sorry | Related only | The [misunderstanding scene](../../dictionary/app_data/conversations.js#L2868) and PE-UHEI1-0007 support naming a mistake. Embarrassment, apology and sympathy differ. |
| C32 | Thank you | Related only | [Review §14](review.md#14-acknowledgment-comprehension-and-affirmation) reserves *Lia’ser* for acknowledgment. No automatic gratitude equivalent. |
| C33 | You’re welcome | Related only | *Lialor* can affirm. The evidence does not mandate a verbal reply or gesture. |
| C34 | How are you? | Clarify | A greeting and a genuine question about a problem have distinct responses. Offer *Amthaen*, *Zhilva* or a problem check. |
| C35 | I’m fine | Related only | Offer an echoed greeting or a specific reassurance. The suggested *Ver rethaen Ya* lacks the usual command opener. Keep it out of automatic imperative generation. |
| C36 | Nice to meet you | Related only | The [introduction scene](../../dictionary/app_data/conversations.js#L20) gives greetings and a name exchange without a fixed pleasure formula. |
| C37 | See you tomorrow | Built · *nor-shalaen I Ya nor shalkinn.* | Use a future statement of seeing one listener tomorrow. [Relative days](days.md) distinguishes this commitment from *Zharinor*. |
| C38 | Where is my brother? | Related only | *Zhiren* is sibling. Offer that broader wording explicitly. [My sister](../../dictionary/app_data/conversations.js#L32) supports *I-ka serilin* and *Ya-ka serilin*. |
| C39 | Who is that? | Built · *Ra rinaen denla ri?* | GR-SIP1-0002 identifies a person with *ri*. Offer *denla* for distance from both and *denya* near the listener. |
| C40 | I miss you | Built · *ravohmaen I ka Ya.* | PE-UHEI1-0037 supports loneliness without someone. Label the emotional strength. No automatic intense desire. |
| C41 | How do I get home? | Clarify | Let the learner choose a request for the route or a question about the location. The two *an* phrases in the route request come from C41. |
| C42 | Where do you live? | Built · *ra varan Ya lo?* | GR-DR1-0003 and PE-DR2-0002 support residence with *varan*. The question uses *lo*. No permanent residence is guaranteed. |
| C43 | I’m on my way | Built · *varal I.* | GR-DR1-0003 licenses movement in progress with *-al*. Assume the destination is shared. Completed departure is a different aspect. |
| C44 | Who will be my friend? | Built · *ra nor-rinaen ser-ian ri?* | Use future *nor-rinaen* and *ri*. Retain *ser-ian* under [review §2](review.md#2-possession) and PE-V1-0006. The workbook’s *I-ka ser* remains pending. |
| C45 | Why are you here? | Built · *ra varan Ya an deni zhe?* | Use *varan* for physical presence and *zhe* for the reason (PE-SIP1-0005). No automatic vocative or accusation. |
| C46 | I don’t want to go | Built · *ver var I thar-ka.* | GR-V1-0015 and PE-V4-0004 combine under C46. Apply to lack of desire to go or go home only. Other negative modal scopes remain guarded. |
| C47 | I’m hungry and thirsty | Built · *rinaen I emilrav ser rinaen I drorav.* | Repeat the subject and state verb from PE-DSL1-0069 and PE-DSL1-0071. Join the clauses with *ser* (GR-V4-0006). |
| C48 | I’ll go if you go | Built · *rath var Ya, nor-var I.* | GR-V3-0005 and PE-V3-0028 put the condition first. Keep both verbs. Preserve the listener count. |
| C49 | I stayed home because I was sick | Built · *tha-varan I an teremil kora tha-rinaen I maveth.* | PE-DR1-0005 and PE-DR1-0006 show *kora*. Each clause receives its own tense. A present reason can accompany a past stay. |
| C50 | I want you to help me | Related only | GR-V4-0002 puts *thar-ka* on the actor’s clause. Adding it to the helper’s action would switch the person who wants the help. Offer a request or a statement of need. |

## Verification

Run `node dictionary/app_runtime.test.cjs`, `node dictionary/app_runtime.test.cjs --everyday-audit` and `node dictionary/app_data.test.cjs` from the project root. The fixed inputs and controls are unchanged. The audit now separates Clarify from Declined and includes related prompts. The checks cover 2,188 documented sentence IDs, 96 combinations, 49 earlier focused pairs and 46 workbook and variation pairs. Additional checks exercise every follow-up for the 26 indirect responses and simulated interface controls. No physical phone or independent native-speaker assessment was performed.

Examples outside the workbook include “She needs to eat bread”, “Please wait for my friend”, “I’ll eat if you drink” and “I stayed home because I am sick”. Keep the proposed independent release exercise separate.
