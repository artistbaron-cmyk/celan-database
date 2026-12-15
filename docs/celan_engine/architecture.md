# Proposed architecture | One thought, several possible wordings

The builder should work from the local HTML file on a phone with no account, server, model or runtime network request. Reuse the current embedded data build. The interface can change independently of the language rules.

## The interaction to design for

A learner types **Are we going home tomorrow?**

1. Recognize a yes/no question, a first-person group, movement toward home, and a future day. Keep the distinction between scheduled future movement and an action in progress.
2. Resolve tomorrow to Shalkinn. Preserve the day even if the learner changes the subject. For an unsupported modifier, identify it and offer a shorter question only with the learner’s consent.
3. Ask **“Who’s going?”** Offer **Just two of us**, **A group including you**, **A group without you**. The exact pair takes precedence over plural clusivity. Skip the question when the user has already specified two.
4. For two people planning their return, PE-RD1-0006 supplies the statement *nor-var Inko an teremil nor shalkinn.* Turning it into a question would produce the rule-built candidate *ra nor-var Inko an teremil nor shalkinn?* Do not attach the statement’s audio to the question.

## Data and responsibilities

| Component | Input → output | Boundary |
|---|---|---|
| Source compiler | Current approved files + reviewed annotations → versioned local indexes | Validate IDs and conflicts at build time. Preserve hand-edited sources and regenerate derived assets only |
| English reader | Original characters → tokens, spans and possible clause analyses | Preserve spelling, apostrophes, diacritics, names, function words, punctuation and negation. Normalize a separate search copy |
| Meaning resolver | Analyses + sense index → one or more interpretations | Bind each argument to the predicate. Keep alternatives when differences matter. Resolve multiword expressions before splitting them |
| Evidence finder | Interpretation + exact English → documented candidates | Search eligible dictionary, grammar and expression examples. Check dialogue speaker and context before admitting conversational lines |
| Celan planner | Resolved interpretation + licensed constructions → candidate structures | Assign argument order, possession, clause relations and grammatical features before spelling |
| Form renderer | Structure + approved forms → text and aligned word groups | Apply affixes, spacing, capitalization and documented alternatives. Keep original quotations intact |
| National voice | Chosen language context + evidence → compatible wording or separate cultural example | A preference may rank equivalents. An example that changes purpose, imagery, reference or address must disclose that difference |
| Validator | Candidate + input obligations + rule evidence → accepted, clarify, conflict or unsupported | Compare roles and meaning, not just matching tokens. Reject unsupported loss, additions and invalid combinations |
| Presenter | Validated results → Phrase Builder, later games and teaching views | No grammar decisions in HTML. A game accepts only answers meeting its particular learning objective |

**Storage proposal.** Keep curated annotations separate from generated indexes. Start with a small reviewed inventory of predicates, noun classes, markers and clause constructions. Store English aliases against sense IDs and argument roles against predicate senses. A rule records its guide ID, applicability, exceptions, output operation, supported combinations, examples and counterexamples. Use explicit feature constraints, not generated JavaScript extracted from prose. A changed source should flag dependent annotations for review.

For evidence, retain source type, ID, exact paired text and placement references. Group identical pairs for display while retaining all sources. Never infer a sense link from English keyword overlap. An exact reviewed quotation may still be available when the engine cannot generalize it.

## A worked representation

For “My name is Baron”, keep these fields before choosing Celan words.

| Field | Value |
|---|---|
| Speech act | Statement, likely self-introduction |
| Relation | Speaker’s personal name has the value Baron |
| Possessor | First person, singular |
| Noun | kelrin, noun sense. Exclude kel, the act of naming |
| Name | Original span “Baron”, preserved verbatim. Do not translate as a title |
| Construction | Resolved for self-introduction by the Nara and Toren conversation. See the review. |
| Evidence | PE-V4-0076 supports kelrin-ya in a question. It does not establish the full introduction |

A verified self-introduction construction should work with Baron, May, Ana-María, O’Neal and multiword names. A change to “Her name is Nova” changes the owner. “I named her Nova” changes the predicate. Never transfer the same construction merely because all three contain *name*.

**Result contract.** A request contains original text, optional national context, and explicit clarification choices. A response carries status, interpreted meaning, unresolved spans, choices, and candidates. Each candidate carries surface text, English reading, differences from other choices, construction and sense IDs, exact evidence, and optional matching clip ID. A message about missing coverage belongs in status text. It can never occupy the Celan field.

## Validate before ranking

- Mark every meaningful span as expressed, recoverable under an identified Celan convention, explicitly resolved by the speaker, or unresolved. An English article may have no separate Celan token. A missing time modifier cannot get the same exemption.
- Compare predicate, participants, number, polarity and scope, question type, time, aspect, modality, ownership, quantifier, social intent and names. Some distinctions collapse in Celan. Explain a documented neutralization such as singular La when it matters.
- Group alternatives by meaning first. Within one group prefer a verified contextual fit, then a supported construction. Distinguish **Documented** from **Built from rules** per candidate. Keep changed meanings under a separate choice. A quoted line can be documented and still inappropriate for the requested meaning.
- Keep formation conservative. Recognize stored compounds and alternate readings before segmenting them. Apply productive inflection only where licensed. Hold proposed new roots, compounds and unverified affix sequences outside normal translation.
- A conflict blocks generalization of that operation, not retrieval of the underlying examples. Use explicit rule permissions for combinations. Avoid a global “newest wins” policy.
- Keep rendering deterministic. Limit expansion by resolving material ambiguities first. Cache local indexes per data version and load the engine on the first Phrase Builder visit. Measure first-use time and memory on a phone before choosing further optimization.

## Implementation sequence after approval

1. **Protect meaning.** Capture the baseline cases as regression tests. Block polarity reversals, fabricated hostility, and English text in Celan results. Build the evidence index and audit report. Leave dictionary search independent.
2. **Prove reuse.** Start with hunger, movement, and self-introduction. Share subject resolution, polarity, questions, tense and quantity where licensed. Hold out vocabulary combinations that were never in the original examples. A new supported destination should require a lexical annotation, not a new sentence matcher.
3. **Expand alternatives.** Add possession classes, complements, scope, temporal expressions, social address, and documented national preferences. Check both orders in GR-DR1-0002 with the same actors and object. Keep the short question option contextual.
4. **Introduce richer clauses.** Test coordination, modality, comparison, relative clauses, passives, conditionals and quantities separately before combining them. Review uncertain interactions from the decision log.
5. **Integrate cautiously.** Run proposed results beside the existing builder in local tests, review differences, then switch the UI. Retain the previous test baseline. Test keyboard, screen readers, long words, dark mode, small screens, disconnected use and rebuilds. Defer scoring changes to Celan Flow until accepted-answer sets have independent review.

**Release checks for each supported family.** No known polarity reversals, silent dropped names or modifiers, invented social relationships, unlabeled alterations to quotations, or unmatched playback. Require positive controls as well as deliberate refusals. A rule family must produce correct unseen combinations and identify unsupported neighboring cases. Test data updates by changing a test fixture and checking that only dependent results change. Keep a separate list of constructions still awaiting canon decisions.
