# Celan Language Engine | Offline Phrase Builder

Start with [What we’re building with Celan](project-guide.md) for the purpose, people, worked example, progress and release path.

**Phrase Builder development** · [Start with the working roadmap](roadmap.md) for current decisions, the next experiment and verification.

The [60-sentence engineering review](engineering-review.html) records the first seven-milestone test cycle. The [offline creator review](creator-review.txt) collects the outstanding naturalness checks.

Follow the [engineering roadmap](engineering-roadmap.md) for sentence composition milestones and the first implementation checklist.

Read the [design philosophy](design-philosophy.md) for the reasoning behind the engine, Baron’s creative examples and the boundaries of contemporary canon.

15 December 2026 · Offline Phrase Builder · First integrated version

**The first success is a learner changing one part of a thought and seeing exactly what that changes in Celan.** Start with “I am hungry.” Change the speaker, ask the question, then deny it. This tests three reusable operations in a familiar setting. It also tests whether the learner can trust the answer.

Read the [architecture](architecture.md), [52-entry grammar map](rules.md), [canon decisions](review.md) and [57-input baseline](baseline.json). The baseline records what the current app returned, including mistakes. Do not import it as correct answers.

See the [seven updated design decisions](review.md) and [approved relative-day additions](days.md). The diagnostic snapshot predates these clarifications.

## What runs in the app

Open [Phrase Builder](../../dictionary/index.html#forge) or refresh the app and select Phrase Builder. Try “My name is Baron”, “Are we going home tomorrow?” and “I try to make the hearth.” Use **Compare all** to return to the complete set after selecting a person.

[The local engine](../../dictionary/app_data/phrase_builder_content.js) builds indexes from the visible dictionary senses, selected bilingual Grammar Guide examples, dictionary examples, canon expressions and individual conversation turns. It runs in memory. It never sends user input to an external service. [The page controller](../../dictionary/script.js) handles the form, source disclosures, national comparisons and playback. Only documented clips can play. Generated wording does not enter the dictionary or game scoring.

The English parser handles a bounded vocabulary of action frames and state words. It shares operations for subject number, possession, questions, negation, verb forms, time, location, quantity and some combinations of clauses. It can show alternatives for subjects and governing verbs. Newly assembled lines need linguistic review. The guide map remains a design inventory, not a claim of unrestricted translation or an implementation of every grammar rule.

**Interpretive choices.** Going somewhere tomorrow is treated as a future plan. Standalone “you” as an object uses singular Ya and “our” defaults to inclusive Ilin. A direct imperative can lose the courtesy of “please” and the interface warns about that. The national selector shows the guide’s eight documented treatments of a movement question and background on a selected voice elsewhere. It does not invent national rewrites.

## Verification

Run `node dictionary/app_runtime.test.cjs` from the project root. It loads [the engine checks](../../dictionary/phrase_engine_checks.cjs) using the app’s offline content. The tests check source retrieval and exercise 96 subject, action, time and polarity combinations, 49 focused constructions, unsupported inputs, audio and speaker selection.

Of 57 baseline inputs, the first result was documented for 25, constructed for 28, and withheld for four. This measures responses on a diagnostic set, not independent accuracy. Third-person naming, a negated desire, asking for clock time, and wanting someone else to leave tomorrow need more evidence or a broader parser. Unsupported combinations can include other verbs, unrestricted names, time phrases, relative clauses, ambiguity in modal scope, and unlicensed stacking. Preserve these limits until reviewed patterns cover them.

## How the builder worked at baseline

[The controller](../../dictionary/script.js) tries whole-meaning matches and narrow movement patterns, then uses keyword scenarios, word lookup and suggested components. [The scenario code](../../dictionary/app_data/phrase_builder_content.js) and [builder data](../../dictionary/app_data/phrase_builder.json) contain useful examples but also assumptions about speaker intent. The search tokenizer removes *my*, *is*, *with*, *from* and *please*. Exact matches and specialized patterns run before that tokenizer. Adding words to its stopword exceptions alone would still leave no representation of who owns what.

The existing app is local and already has a build process for embedded data. Preserve that advantage. Keep the [app as the linguistic authority](../../knowledgebase/11_editorial_canon_policy.md) and follow its [data relationships](../../dictionary/app_data/README.md). Older material may explain a discrepancy. It cannot settle it automatically.

## What I measured

I ran the existing app scripts using the in-memory DOM setup from [the runtime test](../../dictionary/app_runtime.test.cjs), calling analyzeForgeTerm with the neutral lens. I saved the input, result mode, candidate text and evidence in baseline.json in test order. The snapshot omits UI notes, audio, and unselected alternatives. It is a diagnostic sample selected to expose differences, not an accuracy estimate.

| Probe | Result | Implication |
|---|---|---|
| First 22 inputs | 9 returned wording | Reproduces the earlier sample |
| All 57 inputs | 30 comparison results, 9 scenario responses, 18 without a phrase | Of the 30, the first choice used a dictionary record in 22 and rules in 8. Two scenario responses put an English fallback into the Celan field |
| Items 23–27 | “Go away”, “Please go away” and “Do not go away” returned the same command. Both desire statements returned the same affirmative line | Capture negation scope and courtesy before lookup |
| Items 28–31 | A departure-time question became a clock question. “Where is my path?” returned ra var ya? | Require the subject, predicate and requested information to survive |
| Items 43–44 | The positive question succeeded. Its negative failed despite an exact example in RG-QUESTIONS-COMMANDS | Index approved grammar examples as well as dictionary sentences |
| Items 46–47 | Each governing verb example returned just its recorded order | GR-DR1-0002 explicitly licenses two orders. A second derived form needs a different evidence label |
| Items 56–57 | Different teas and different images of grief | Explain differences in reference and imagery before inviting substitution |

A separate sweep of “Please go away” used the same call with all nine selector values. Neutral, Mechuman, Marakorian and Nivveilian returned *va var thal I.* Pelagaean returned *va shalil thal I.* Verdalrisian and Jasaran returned *va lorin thal I.* Zarithan returned *va min thal I, rath.* Valkeldorian returned *va var thal I, rath.* The scenario explicitly adds the enemy address for those last two. Remove that behavior during implementation. Do not infer that the other versions are equivalent just because they omit the address.

## Source inventory before Relative Days 1

| Source | Findings | Consequence |
|---|---|---|
| [Entries](../../dictionary/app_data/dictionary_entries.csv) and [senses](../../dictionary/app_data/dictionary_senses.csv) | 1,499 headwords, 1,571 visible senses. 66 headwords have multiple visible senses. The lexical audit also reports 210 stored variants | Select a sense and grammatical role. Keep aliases attached to the headword |
| [Examples](../../dictionary/app_data/dictionary_examples.csv) | 9,278 placements, 2,310 distinct entry IDs, 2,327 distinct exact Celan and English pairs. Only 298 placements carry a sense ID | Repetition across pages is not independent support. A missing sense link is not a missing translation |
| Placement types | 8,668 sentence, 288 related, 200 phrase, 79 teaching, 33 idiom, 5 historical, 4 related phrase, 1 related idiom | Review related examples for eligibility. Keep history and teaching illustrations out of ordinary sentence results |
| Example identity | 25 entry IDs have multiple exact text pairs, including case variations. PE-V4-0055 glosses pralaen I krezor. as both “I make a hearth” and “I am making a hearth” | Preserve alternate glosses, source placement and spelling. Do not interpret every difference as a new rule |
| [Grammar](../../dictionary/app_data/grammar_guide.csv) | 52 rows of type rule include seven lesson overviews, a cultural page and four teaching illustration rows. The file also contains eight lesson records and one companion record | Key by record type plus ID. Several IDs recur across types. Review prose before turning it into operations |
| Builder data | 213 forge parts, 236 root lookup keys, nine retrieval packs and nine lens settings including neutral | Counts describe different things. The full dictionary is already searchable, but search does not supply predicate behavior |

**A concrete missed opportunity.** “I go to the water” retrieves *var I an dren.* and *var I var dren.* The guide also documents *var I dren.* For ongoing movement the index retrieves *Varal I dren.* and omits the related placement *varal I an dren.* (PE-109B1-0033). A complete evidence search should surface these distinctions without treating every location phrase as optional.

## What to measure as the engine develops

Keep separate counts for documented retrieval, genuinely new compositions, useful questions, unsupported inputs and wrong answers. For each supported construction test a new subject, a changed polarity, and a modifier outside its current scope. Reserve unseen combinations before implementation. Record failures by cause. Do not reward an engine for asking on every input or for generating many alternatives.

Run the same checks after each dictionary rebuild. Report changes in wording, source references, and the reasons for newly unsupported results. Avoid silently freezing current mistakes into expected outputs.
