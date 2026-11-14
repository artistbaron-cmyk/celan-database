# Celan app audit: feedback on all 135 flags

Reviewed November 13, 2026. **Scope: the learner-facing Celan app. No dictionary content, application code, audio, or publication settings were changed.**

The audit found worthwhile cleanup, but several rows treat hidden senses, unused fields, or legitimate language patterns as current app defects. My recommendation is selective editing. Keep established words unless the app provides evidence of an actual inconsistency.

## Recommendations

| Recommendation | Tracker rows |
| --- | ---: |
| Update | 47 |
| Review | 24 |
| No app change | 53 |
| Optional polish | 8 |
| Product decision | 3 |

These counts refer to tracker rows, not independent bugs or individual words. Several rows overlap. “Update” means a learner-facing correction is warranted; it does not authorize every suggested fix in the tracker. “Review” means the app alone cannot settle the intended linguistic or historical answer. “No app change” is about the named field/display issue; some retained internal records could still be cleaned up later.

## What I would prioritize

1. Correct the visible euphony formula (#82), the unsupported Nys’aleth example (#66), and the Proposed affirmation being presented without qualification (#76).
2. Remove visible editing-history notes (#1–25, except #9; also #45, #53, #105–106). Preserve useful language explanations and clearly separate conjectural origins.
3. Distinguish water spring from spring season (#118), align Alor/Bros labels and examples (#57–58), and review Mek/Tham/Wel before choosing a correction (#59, #62–63).
4. Clean visible morphology glosses and root/suffix family conflation (#27–29, #84–85, #129). Treat #130 as a relationship review.
5. Handle punctuation, creature-note formatting, repeated nation labels, and example capitalization as a smaller copy/presentation pass.

## Where I disagree with the audit

- **Metha and Nem already display as nouns.** Their old Verb root records are hidden (#60–61). Sixteen of the quoted root notes in #36–52 are also in hidden senses.
- **The number examples are already correct:** Mel-unar = 1,000; Fen-unar = 10,000; Hek-Mel-unar = 100,000 (#65).
- **The two broken grammar-preview strings are unused by the current result cards.** The live app shows intact purpose text instead (#80–81).
- **Aen/PH/etymology questions need linguistic evidence.** Do not automatically add -aen, reinterpret every final aen as a suffix, invent component meanings, or treat Reth and Rethvok as interchangeable aliases.
- **Review flags are not the same as rejection.** Most flagged expressions are recorded as Canon with an ambiguity/overlap flag. #76 is different: its record explicitly says Proposed and explains that the wording was composed for the app.
- **Blank nation and a second voice are product choices.** Blank origin does not establish Universal, and different narrators do not prove incorrect pronunciation (#134–135).

## How this was checked

I inspected the supplied Issues CSV, the complete supplied workbook, and the current project’s app files. No archived lexicon, historical source tables, broader lore documents, or unrelated personal files were used to adjudicate the flags. The trackers’ Suggested fix columns and procedural wording were treated as proposals to evaluate, not as instructions to apply changes.

The review used the app’s current headwords, visible senses, examples, families, grammar, expressions, and audio catalog, together with its actual display functions. A read-only check confirmed all seven app content sources match the embedded offline bundle. Counts: 1,499 headwords; 1,571 visible senses; 9,278 example placements; 108 expressions.

Live checks in the [deployed app](https://celan-database.vercel.app/) covered the visible Aen- editing note; Metha and Nem noun pages; Fen-unar’s 10,000 translation; the pronunciation/euphony lesson; both allegedly broken grammar result cards; expression index/origin tags; and the proposed affirmation page. The other row assessments were checked against current app data and the functions that decide visibility. This was not a page-by-page live test of all 135 flags, a full deployment/source parity check, or a listening audit.

The workbook contains three visible tabs: Issues, Missing commas, and What was checked, plus one hidden Dropdown options support tab. Its 135 Issues match the CSV substantively; 17 rows differ only by a leading text-escape apostrophe. The 142 comma candidates are a separate list, with #83 as their umbrella issue. Claims about the separate ohnoshaworld.com homepage were not part of this app-only review.

App references: [display code](/Users/admin/Documents/CELAN_DATABASE/dictionary/script.js), [sense data](/Users/admin/Documents/CELAN_DATABASE/dictionary/app_data/dictionary_senses.csv), [examples](/Users/admin/Documents/CELAN_DATABASE/dictionary/app_data/dictionary_examples.csv), [word families](/Users/admin/Documents/CELAN_DATABASE/dictionary/app_data/dictionary_families.json), [grammar](/Users/admin/Documents/CELAN_DATABASE/dictionary/app_data/grammar_guide.csv), and [expressions](/Users/admin/Documents/CELAN_DATABASE/dictionary/app_data/expressions_app.json).

## What the other workbook tabs add

**Missing commas:** 142 candidate clauses, all matched to visible app meanings. I recommend punctuation in 139. Lun, Eshkrezaen, and Lesh have ordinary two-part alternatives rather than missing list commas. The [comma-by-comma review](/Users/admin/Documents/CELAN_DATABASE/outputs/app_cleanup_review_2026_11_13/missing_commas_review.md) supplies all proposed clauses, preserving every original word. Njor needs a small interpretation check: “people groups” might be one compound term or two items.

**What was checked:** useful documentation of the auditor’s claimed scope, rather than independent confirmation that every result is correct. Its 1,499 headwords, 9,278 example placements, 108 expressions, 15 flagged expression statuses, and 100% headword audio coverage agree with current app data. Its count of 1,661 visible senses does not: the app explicitly displays 1,571. The claim that hidden notes were skipped also conflicts with the hidden-note cases found here. The 1,000-citizens conflict and two broken public previews are not present in the current app behavior checked for this review. Those discrepancies could reflect an older snapshot or a visibility/counting mistake; this review cannot establish which.

**Dropdown options:** administrative validation choices only; it adds no lexical or app-content finding.

## Feedback by tracker row

### Rows 1–35

| # | Entry | Recommendation | Feedback |
| ---: | --- | --- | --- |
| 1 | Aen- | **Update** | The editing note is visible, including “no resolution applied.” Remove the process history; explain the existing speaking/breathing and complementizer uses only if that helps a learner. |
| 2 | Bel- | **Update** | “Conceptual layer preserved” is visible and teaches nothing. Remove it; retain the definition and family links. |
| 3 | Dren- | **Update** | Remove the visible record-creation/process note. Explain any actual water-related combining use in ordinary language instead. |
| 4 | Esh- | **Update** | Remove the visible “Conceptual layer preserved” note. No change to the word itself is indicated. |
| 5 | Kel- | **Update** | The audit/refinement note is visible. Replace it with a concrete explanation of the existing Aen/Kel distinction; do not imply that the underlying words must be merged. |
| 6 | Krez- | **Update** | The editing-history note is visible. The app already teaches Krezthal/Krezathal as euphonic alternatives; use that learner explanation if a note is needed. |
| 7 | Lian- | **Update** | Remove the visible preservation/Volume 4 note. An explanation of the existing Lian/Lianeth relationship would be useful only if stated directly. |
| 8 | Morl- | **Update** | Replace the visible source-linking commentary with a learner explanation of the root or its sound-smoothing example. |
| 9 | Nor- | **No app change** | The quoted Nor- refinement note belongs to a hidden sense. The current display does not show it. Keep this separate from the genuinely visible notes in the neighboring rows. |
| 10 | Pralaen- | **Update** | Remove the visible “Conceptual layer preserved” note. The established crafting meaning can stay. |
| 11 | Rath- | **Update** | Remove the visible “no resolution applied” commentary. Explain the existing enemy/conditional uses without implying a new lexical decision. |
| 12 | Rin- | **Update** | Remove the visible statement about what an earlier edit changed. Retain useful guidance about Rin and identity if it can be expressed directly. |
| 13 | Ser- | **Update** | Remove the visible refinement/audit note. A direct explanation of the friend, with, and and uses would help more. |
| 14 | Shal- | **Update** | Remove the visible preservation/non-replacement commentary. Keep the current senses. |
| 15 | Shara- | **Update** | Remove the visible “Conceptual layer preserved” note. No spelling or meaning change is established. |
| 16 | Var- | **Update** | Replace the visible source-linking note with a direct distinction between the current verb and prepositional uses, if needed. |
| 17 | Vok- | **Update** | Remove the visible “no merge or correction applied” note. Any unity/betrayal distinction requires an actual usage explanation rather than editing history. |
| 18 | Zhir- | **Update** | The comparison/audit note is visible. Explain the existing distinctions between Bel, Ohm, and Zhir only where the app supplies enough support; remove the process wording. |
| 19 | Ven | **Update** | The correction history is visible. Replace it with “Place Ven between number forms to mean minus,” following the app’s number lesson. |
| 20 | Vaneshem | **Update** | The speculative -em explanation is visible, including “perhaps.” Keep the established word and meaning; remove the guess or clearly label it as a possible origin. |
| 21 | Kora | **Update** | Keep the useful fact that Kora introduces a reason clause. Remove “might need careful handling”; any clause pattern shown as guidance should be settled and illustrated. |
| 22 | Thalaneshen | **Update** | Two competing etymologies are visible in the usage note even though the morphology box is hidden. Remove that unresolved analysis from ordinary usage guidance; do not choose an origin automatically. |
| 23 | Vellian | **Update** | The uncertain Vel gloss is visible. Keep the current quality/value meaning and replace the speculative note with useful usage guidance, or label the origin as tentative. |
| 24 | Vaaranoraen | **Update** | The hypothetical Vaaranor derivation is visible. Retain the verb and its example; remove or label the conjecture. This does not justify creating a Vaaranor entry. |
| 25 | Vaar'kelaen | **Update** | The “hypothetical kel (arrive)” claim is visible, while the app’s Kel entry records speaking/naming/text uses. Remove or label that conjecture; do not teach arrive as an established Kel sense. |
| 26 | Zhenlor / Zharak / Lorynth | **Optional polish** | These three entries are sparse, but “Legendary Figure” and “Mythic / Rumored” can be intentional. Add a distinguishing description if established information is available; do not invent lore or hide them solely because the beings are uncertain. |
| 27 | Ilinor | **Update** | The speculative Ilin + -or wording really appears in Morphology. Present it as a possible origin, or omit that analysis until settled. The quantifier meaning and examples can remain. |
| 28 | Melen | **Update** | The speculative Mel- + -en wording appears in Morphology. Separate possible etymology from the established many/much meaning; do not turn a guess into a rule. |
| 29 | Vellian | **Update** | The uncertainty and whole-word definition contaminate the visible component glosses. Shorten each gloss and label unresolved origin separately. This overlaps #23 and #84. |
| 30 | Aen Terra Thal-ka. | **Update** | The parenthetical speculation is visible. The expression already has a Verdalris tag, so a new nation assignment is not needed to remove the editorial aside. Preserve or review the existing tag separately. |
| 31 | Lorin Dren Morl. | **Update** | The parenthetical speculation is visible. The expression already has a Nivveil tag. Remove the aside without arbitrarily choosing a different nation. |
| 32 | Lian'lia | **Review** | The app includes this expression with merged “Approved / Needs Human Review” metadata. Reconcile which meaning/use the review concerns. A merged source-review status alone does not prove the expression is invalid or require hiding it. |
| 33 | Verka an dral! | **Review** | The expression is visible and its review reason is terminology overlap. Review the idiom as a whole, then reconcile its status. The audit supplies no evidence that the translation itself is wrong. The separate homepage was outside this app review. |
| 34 | Lia‘ser | **Update** | Standardize the displayed apostrophe consistently, preserving the existing identity and links. The dictionary already normalizes curly apostrophes, so the claimed dictionary-search break is overstated; Expressions search currently uses literal text and would benefit from the same normalization. |
| 35 | Reth‘thal | **Update** | Use consistent apostrophes in the dictionary and expression display, and normalize expression queries. Dictionary lookup already handles this character; avoid unnecessary ID changes or broken old links. |

### Rows 36–66

| # | Entry | Recommendation | Feedback |
| ---: | --- | --- | --- |
| 36 | Dresh | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 37 | Gora | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 38 | Gorm | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 39 | Hir | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 40 | Mara | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 41 | Naku | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 42 | Nderu | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 43 | Njor | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 44 | Noka | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 45 | Phelvin | **Update** | The Phelvin note is visible. Keep the useful warm/herbal-drink guidance and remove “approved food use.” A list of derived words is unnecessary here. |
| 46 | Rema | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 47 | Sadar | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 48 | Saren | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 49 | Sora | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 50 | Sura | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 51 | Tash | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 52 | Tir | **No app change** | The quoted wording exists only in a hidden sense. It is excluded from the current word page and search index. Do not add a public Builds list merely to “fix” text learners do not see. |
| 53 | Vaar'a! | **Update** | Remove “Approved” from the visible note. “Exclamation formed from Vaar with emphatic -a” already supplies useful information; no new Builds list is needed. |
| 54 | Zhaelphel | **Review** | The app mixes ph and f in pronunciation respellings and does not explain PH in the pronunciation lesson. Clarify the intended sound/accepted alternatives before normalizing the respelling. This is a documentation inconsistency, not proof that the spelling or recording is wrong. |
| 55 | Reth- / Rethvok- | **Update** | The slash heading is awkward, but Reth and Rethvok have different recorded meanings and already have separate entries. Put the combining information with the appropriate entries or show clearly separated forms. Do not make them interchangeable aliases. |
| 56 | terra- / Terra- | **Update** | Move the combining-form explanation into the existing Terra entry or clearly separate its uses. Preserve the meaningful terra/Terra capitalization distinction; these are not merely interchangeable spellings. |
| 57 | Alor | **Update** | Alor is used as the main verb in “alor eshvelor …” translated as snow falls. Reword the displayed verb gloss as “To fall; to descend.” Do not reclassify it as a noun just because its current English gloss is nominal. |
| 58 | Bros | **Update** | Both direct examples use Bros as a layer/stratum noun, whereas the only visible sense is Verb. Align the displayed sense with that evidence; if a separate layering verb is intended, establish and illustrate it separately. |
| 59 | Mek | **Review** | The displayed Verb label conflicts with examples using Mek for a machine, mechanism, or tool. Decide which standalone uses are intended before changing the type or mechanically rewriting the gloss as “to forge.” |
| 60 | Metha | **No app change** | Metha currently displays a Noun sense for flesh/soft bodily tissue. The quoted Verb root sense is hidden. This was also checked in the live app. |
| 61 | Nem | **No app change** | Nem currently displays a Noun sense for understanding/comprehension, with Nemaen as the verb. The quoted Verb root sense is hidden. This was also checked in the live app. |
| 62 | Tham | **Review** | Tham is labeled Verb, but the attached illustration uses the derived Felthamaen rather than standalone Tham. Confirm standalone usage before deciding between a verb gloss and a conceptual root/noun label. |
| 63 | Wel | **Review** | Wel’s direct examples translate flowing continuously or spreading, while its gloss says sharing/unity. Resolve that meaning/example mismatch. Adding “to” to sharing would not by itself fix the learner problem. |
| 64 | Var serilín dren Theren. | **Update** | Use Serilin consistently in these four placements unless an accented variant is intentionally established. The current app headword is Serilin. Preserve the sentence’s intended national/poetic register separately. |
| 65 | rinaen Mel-unar / Fen-unar / Hek-Mel-unar welrinin an Varthas. | **No app change** | All three current examples already differ correctly: Mel-unar = 1,000; Fen-unar = 10,000; Hek-Mel-unar = 100,000. The grammar agrees. Fen-unar was checked in the live app. Do not apply the tracker’s claimed correction again. |
| 66 | Nys'aleth | **Update** | Nys’aleth has no current app entry/alias and occurs in three placements of one sentence. Prefer an established expression using Thal after checking the intended trust/belief reading. Do not add a new word solely to make token matching pass; Seraen is currently glossed trust/ally with. |

### Rows 67–87

| # | Entry | Recommendation | Feedback |
| ---: | --- | --- | --- |
| 67 | Drenkaesh | **Review** | Drenkaesh is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 68 | Eshreth | **Review** | Eshreth is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 69 | Ka | **Review** | Ka is visible with a terminology-overlap review flag. Distinguish the free response “No” from bound -ka and other uses. An overlap is not by itself grounds to remove an established response or mark it approved without review. |
| 70 | Ka-dren! | **Review** | Review the fixed exclamation and its terminology overlap with Ka/-ka. Its existing Zarithan/oath context should remain if confirmed; do not automatically hide it merely because a review flag survives. |
| 71 | Kora | **Review** | Review the causative discourse use against the existing Kora dictionary entry and clause guidance. This overlaps #21 and #104. Resolve the actual ambiguity rather than simply replacing Source Ambiguity with Approved. |
| 72 | Krez-verin | **Review** | Krez-verin is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 73 | Lia'ka! | **Review** | Review the fixed interjection and the recorded terminology overlap. Idiomatic confirmation need not equal a literal sum of every component; the flag alone does not establish an incorrect expression. |
| 74 | Morl-karash | **Review** | Morl-karash is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 75 | Rathorkinash | **Review** | Rathorkinash is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 76 | Rinaen kadren an rin-ian. | **Update** | This is the strongest publication-status concern: the app record is explicitly Proposed, with wording composed for the app and Pending lexical review, yet the live page presents it without that qualification. Complete review of the Celan wording or make its provisional status clear before presenting it as settled learner material. |
| 77 | Tharfah | **Review** | Tharfah is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 78 | Varkareth | **Review** | Varkareth is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 79 | Vethordrenka | **Review** | Vethordrenka is recorded as Canon with Source Ambiguity; it is also visibly labeled as a slur with explanatory context. Review the ambiguous derivation/meaning or origin. Ambiguity metadata alone does not establish that publication is an error; keep its existing register/context if retained. |
| 80 | Contextual Flexibility | **No app change** | The stored preview is cut at e.g., but the current result-card renderer does not use that preview. The live search card shows the intact purpose “How social tone and cultural nuance shape this form.” A future preview-generator cleanup is separate from an existing display defect. |
| 81 | The Adjectival Suffix -eth | **No app change** | The stored preview is truncated, but the live result card shows the intact purpose “How parts combine to build new meaning.” Do not count this as a current broken app preview. |
| 82 | Pronunciation › The Rule of Euphony | **Update** | Confirmed in the live pronunciation lesson and the app’s sound-smoothing illustrations. Vowel insertion cannot change Thal into Thar. If balance is intended, the illustrated output should be Vokathal; if Vokathar must remain, review the intended second root. Correct both appearances together. |
| 83 | Missing commas (142 entries) | **Optional polish** | The workbook supplies 142 clauses, all found in current visible app senses. I recommend punctuation edits for 139; Lun, Eshkrezaen, and Lesh do not need list commas. The separate comma review gives a proposed clause for every row. Confirm whether Njor’s “people groups” is one compound term before applying that particular suggestion. |
| 84 | Jorkal, Arthlor, Serenkal, Rathvethor, Lianaen, Talrin, Rinvarash, Belshen, Vaneshem, Thalaneshen, Ka-Shen, Vellian | **Update** | Whole-word “/ Meaning:” text is present in visible component glosses, so cleaning it is worthwhile. Arthlor and Thalaneshen already have their morphology hidden; the other ten named entries show a breakdown. Fix the displayed cases first rather than treating all twelve as equally exposed. |
| 85 | Belrin, Belar, Belmor, Drobel, Zhelbel, Belzhir, Belwek, Belverd, Dralbelaen, Thalbel, Belreth, Lianbel, Belvelrathor, Belkoraen | **Update** | These fourteen visible Bel breakdowns combine several glosses into an oversized component description. Use one concise, context-appropriate gloss per component and retain the full root senses on the root entry. No lexical merge is needed. |
| 86 | Harven, Zharrel, Tharokh, Velshen, Shavrek, Mossquill, Rynarth, Vroshan, Brinnek, Thravic, Fennlur, Vexflit, Grivol, Rethal, Lumora, Thryssal, Braskal, Selkari | **Optional polish** | The creature usage notes visibly concatenate habitat, description, and cultural role. Separate them into readable labeled lines or sentences. This is presentation cleanup; it does not establish incorrect creature content. |
| 87 | Ser- | **Optional polish** | Quote the English words: “Friend, ally; also ‘with’ and ‘and’.” The current meaning is understandable but awkward. Coordinate this wording change with #13. |

### Rows 88–117

| # | Entry | Recommendation | Feedback |
| ---: | --- | --- | --- |
| 88 | Fahaen | **No app change** | Fahaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 89 | Krezaen | **No app change** | Krezaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 90 | Nkathalaen | **No app change** | Nkathalaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 91 | Ohmaen | **No app change** | Ohmaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 92 | Rathaen | **No app change** | Rathaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 93 | Ravokhaen | **No app change** | Ravokhaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 94 | Rethaen | **No app change** | Rethaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 95 | Seraen | **No app change** | Seraen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 96 | Thaalaen | **No app change** | Thaalaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 97 | Theraen | **No app change** | Theraen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 98 | Vialaen | **No app change** | Vialaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 99 | Vokaen | **No app change** | Vokaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 100 | Vershalaen | **No app change** | Vershalaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 101 | Veth'tharaen | **No app change** | Veth’tharaen’s malformed parsed breakdown is already explicitly marked open and hidden. The stored parts are a real internal cleanup opportunity, but the app does not teach “From” as a root. Repair only from supported components if this becomes a later data-maintenance task. |
| 102 | Vaar'kelaen | **No app change** | The malformed morphology is already hidden. Its visible hypothetical Kel explanation is a separate issue addressed by #25. Do not restore a breakdown that silently establishes arrive as a Kel sense. |
| 103 | Vaaranoraen | **No app change** | The malformed morphology is already hidden. Its visible conjectural origin is addressed by #24. A hidden parser record does not justify creating the hypothetical noun. |
| 104 | Kora | **No app change** | Kora’s Usage/Reason pseudo-components are already hidden. They should not become Root + suffix: the app does not establish such an analysis. Improve the visible usage guidance under #21 and review #71 separately. |
| 105 | Morlak | **Update** | The broken morphology is hidden, but “unchanged; Mor + lak = earthy substance” is still visible as usage text. Remove the editing residue and review the analysis before teaching it. The morphology repair itself can remain internal. |
| 106 | Velrin | **Update** | The broken morphology is hidden, but “general; unchanged; Vel + rin = sustenance essence” is visible in the note. Remove the process residue; do not assume an unqualified etymology from the parser output. |
| 107 | Ekor | **No app change** | Ekor’s speculative parsed parts are already hidden; its visible note correctly says it precedes the noun. Do not establish a hypothetical Ek root merely to repair an unused breakdown. |
| 108 | Lorlivok | **No app change** | Lorlivok’s breakdown is already hidden. A missing li gloss is insufficient evidence to add a new morpheme meaning or delete letters. Leave it hidden until a supported analysis is available. |
| 109 | Arthlor | **Review** | Arthlor’s morphology is hidden, but the shorter Arth + -or analysis still appears in its usage note. Review whether it is incomplete or historically contracted; do not rename the word or invent an l component to satisfy concatenation. |
| 110 | Maganeth | **Review** | Maganeth’s morphology is hidden, but Mag- + -eth remains in the visible note. Review the extra an and any established base/derivation; keep unsupported analysis out of learner guidance. Do not alter the headword from a string test alone. |
| 111 | Selineth | **Review** | Selineth’s morphology is hidden, but Sel- + -eth remains in the visible note. Review whether an intermediate base or historical formation explains in; do not mechanically shorten the word. |
| 112 | Thalaneshen | **Review** | The mixed analysis is already hidden as morphology but still visible in the usage note. This is the same unresolved-origin problem as #22. Review one supported analysis rather than combining alternatives. |
| 113 | Vershara | **Review** | Vershara’s box is hidden, but Verdor + Shara is still visible in the note. The app defines a deer-like prey animal, so changing Verdor to the negation prefix Ver- could distort its intended meaning. Review possible shortening/origin; do not apply that suggested replacement automatically. |
| 114 | Morl + Thar -> Morlathar | **No app change** | The current formula placements are already display_kind=teaching, not ordinary sentences; there are two placements in the current app data. A formula can have an explanatory recording. An optional dedicated formula presentation is reasonable, but the tracker’s proposed reclassification is already in place. |
| 115 | Arth Vel vaar. | **Optional polish** | The Nivveil tag already supplies the nation. Removing the repeated parenthetical makes the conventional meaning cleaner without changing content. |
| 116 | Tal Krez vaar. | **Optional polish** | The Zarithan tag already supplies the nation. Removing the repeated parenthetical is a small readability improvement. |
| 117 | Pronunciation › The Rule of Euphony | **Optional polish** | Yes: change “an euphonic choice” to “a euphonic choice.” This is a straightforward English copy edit, unrelated to any change in Celan phonology. |

### Rows 118–135

| # | Entry | Recommendation | Feedback |
| ---: | --- | --- | --- |
| 118 | Awek / Zhaelor | **Update** | The app itself resolves the distinction: its pronunciation lesson explicitly calls Awek a water spring, and Zhaelor’s note calls it the blooming season. Use “Spring; a natural water source” and “Spring; the blooming season” in the definitions so result lists distinguish them immediately. |
| 119 | Anvanesh | **No app change** | Anvanesh is already used directly as the verb buy in two examples and has a recorded An + Vanesh analysis. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 120 | Thalvanesh | **No app change** | Thalvanesh is already used directly as the verb sell in several examples and has a recorded Thal + Vanesh analysis. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 121 | Lorzhiranshan | **No app change** | Lorzhiranshan is already used directly as the verb import in its two examples, with an explicit compound analysis. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 122 | Lorzhirthalshan | **No app change** | Lorzhirthalshan is already used directly as the verb export in its two examples, with an explicit compound analysis. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 123 | Shentalzhael | **No app change** | Shentalzhael deliberately has both noun and verb senses, with examples for triage and to triage. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 124 | Thalesh | **No app change** | Thalesh deliberately has both noun and verb senses, including an example of performing a balance rite. The app describes -aen as verb-forming, not compulsory on every verb. Frequency and word length do not justify renaming this established form. A general grammar note about existing exceptions would be optional. |
| 125 | Ohmbaen | **No app change** | Ohmbaen is consistently a noun in the app. Final letters aen do not prove the verb suffix is present. Keep the form; do not invent an Aen/breath etymology just to explain it. A supported historical note would be optional. |
| 126 | Thaen | **No app change** | Thaen is an independent noun/root for spirit-breath. Treating its last letters as a mandatory suffix is a false positive. Keep it unchanged. |
| 127 | Velthaen | **No app change** | The app explicitly analyzes Velthaen as Vel + Thaen, not a stem plus -aen. Its noun type Winter is consistent with that record. |
| 128 | Vaar'a! | **No app change** | Vaar’a! is intentionally an interjection; the exclamation mark is appropriate. The dictionary already strips terminal !/? when normalizing identity. Keep it unless a separate display-style policy is desired. |
| 129 | Aen- family; Esh family | **Update** | Separate root families from suffix families where the app currently conflates them. Ending in -aen or -esh does not by itself establish descent from Aen (speech/breath) or Esh (sky). Preserve genuine root-derived links and route suffix examples to the suffix entries. |
| 130 | Velpralim, Zhelvek, Liorin | **Review** | The recorded component lists do not explain SHAN→Velpralim or MEK→Zhelvek; Liorin→LOR may need historical evidence. Review these as relationships, not spelling errors. Keep semantic associations only under a clearly labeled Related by meaning section if they are not derivational family links. |
| 131 | Var/Var-, Ser/Ser-, Thal/Thal-, Ka/-ka, Nor/Nor-, Esh/-esh/Esh-, Morl/Morl-, Dren/Dren-, Shal/Shal-, Krez/Krez-, Thar/Thar-, Shara/Shara-, Lian/Lian-, Aen/-aen/Aen-, Kal/Kal-, Rath/Rath-, Kel/Kel-, Pralaen/Pralaen-, Vok/Vok-, Eth/-eth, Rin/Rin-, Bel/Bel-, Ohm/Ohm-, Zhir/Zhir-, Khum/Khum-, Tla/Tla-, Nk/Nk-, Nku/Nku-, Mb/Mb-, Rav/Rav-, Ver/Ver- | **Product decision** | Separate roots and combining forms are a valid editorial design, not duplicate-word corruption. Recommend one learner lookup with clearly distinguished standalone and combining uses, while preserving stable identities behind it. Do not merge senses or all 31 pairs automatically. |
| 132 | All example sentences | **Optional polish** | Normalize ordinary learner examples toward the app’s existing lowercase-opening convention, keeping names, pronouns, sacred contrasts, and established ceremonial uses. The app already states a convention; a new all-uppercase/all-lowercase decision is unnecessary. Avoid blanket lowercasing. |
| 133 | Mechuma, Jasara, Pelagae, Kaikoa | **No app change** | Proper names in examples do not require dictionary headwords. A small Names and Places reference could help learners, but missing entries for these names are not token-coverage errors. |
| 134 | 79 of 108 expressions | **Product decision** | The 79/108 count is correct. A missing national origin does not prove universal use. Offer “Shared/common” only when established and “Origin unspecified” for the remainder; keep specific national tags where supported. Do not assign all blanks to Universal. |
| 135 | 69 headwords (‑as, ‑ath, Aenthael, Amthaen, An, La, Min, Mb …) | **Product decision** | The catalog confirms 1,430 Ehshara and 69 Taiwo headword clips, with all 1,499 headwords covered. Two voices are not inherently an error. Decide whether uniform narration matters, and listen for actual pronunciation inconsistency before regenerating approved audio; this review did not assess the recordings by ear. |

## Concrete wording examples for a later edit

These illustrate the scale of cleanup. They are recommendations, not applied changes.

| Entry | Suggested learner wording |
| --- | --- |
| Ven | Place Ven between number forms to mean “minus.” |
| Alor | To fall; to descend. |
| Awek | Spring; a natural water source. |
| Zhaelor | Spring; the blooming season. |
| Ser- | Friend, ally; also “with” and “and.” |
| Vaar’a! usage note | Exclamation formed from Vaar with emphatic -a. |
| Phelvin usage note | A comforting warm herbal drink. |

Leave uncertain derivations unresolved until supported; remove or label the conjecture without changing established meanings. If text with a Listen control is later changed, review the corresponding recording and its text/alias links at that time. This does not call for a blanket rerecording.
