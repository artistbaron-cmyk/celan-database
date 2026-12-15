# Grammar coverage and proposed checks

Source order from [grammar_guide.csv](../../dictionary/app_data/grammar_guide.csv), 15 December 2026. These are design assignments, not new grammar. Map rows organize teaching. Illustration rows provide fixtures. Review rows need narrower decisions before productive use. The other areas describe responsibilities, not implemented capabilities.

| Source ID | Guide entry | Area | Proposed behavior | Check or limit |
|---|---|---|---|---|
| LESSON-PRONUNCIATION | Pronunciation | Map | Route to approved readings | Do not infer a recording from spelling |
| LESSON-SENTENCE-SHAPE | Sentence Shape: How Celan Moves | Map | Group action and clause operations | Separate a question from a command |
| LESSON-WORD-BUILDING | Word Building: How Celan Grows Words | Map | Link root families and established derivatives | Require licensed formation |
| LESSON-POSSESSION-RELATION | Possession and Relation | Map | Separate ownership, bond and absence | Contrast ka and -ka |
| LESSON-NUMBER-MEASURE | Number and Measure: How Celan Counts the World | Map | Route number and measurement requests | Keep units with values |
| LESSON-GENDER-ADDRESS-SOCIAL | Gender, Address, and Social Use: How Celan Connects People | Map | Link identities, titles and address | Respect is independent of gender |
| LESSON-WRITING-CONVENTIONS | Writing Conventions: How Celan Appears on the Page | Map | Retain meaningful case | No automatic sentence title case |
| PAGE-CULTURAL-VOICE | Cultural Voice: How Ohnosha Speaks Celan Differently | Voice | Index eight national contexts and quote source examples | Distinguish a command from a destination question |
| RG-PRONUNCIATION | The Celan Phonetic Guide | Sound | Use approved pronunciation and stored variants | I retains its Celan reading, not English eye |
| RG-NUMBERS-MATH | Numbers and Basic Math | Quantity | Represent value before spelling numbers | Check zero, teens and tens boundaries |
| RG-PREPOSITIONS | The Architecture of Relation: Prepositions, Place, and Time | Core | Assign relations before choosing a preposition | Distinguish nor time from nor- future and established an kinnmor |
| RG-VSO | Action-First Sentence Structure | Core | Start with verb, subject and licensed complements | Bare goal is documented for var only within its supported uses |
| RG-QUESTIONS-COMMANDS | Questions and Commands | Core | Compose ra, scoped ver and predicate or issue va command | Does the friend not go to the water? |
| RG-CAPS | Capitalization and Emphasis | Writing | Render case using semantic role and proper names | Distinguish terra and Terra |
| GR-V1-0006 | Personal Pronouns | Core | Resolve person and number with advanced pronouns | Do not infer gender from La |
| GR-V1-0008 | Relational and Poetic Focus | Voice | Locate figurative uses by relationship | Do not replace literal descriptions by default |
| GR-V1-0009 | Contextual Flexibility | Voice | Keep identity nouns separate from descriptive uses | Never infer identity from a name |
| GR-V1-0010 | Cultural Variations | Voice | Offer contextual usage notes only | Nationality cannot determine identity |
| GR-V1-0011 | Gender-Neutral Address | Voice | Support explicitly requested neutral address | Do not silently assign a title |
| GR-V1-0012 | Combining Qualities | Review | Limit layered identity terms to established combinations | Kadron-Azon does not license arbitrary hyphenation |
| GR-V1-0014 | Tenses and Aspects | Core | Separate past and future from habitual, continuous and perfective | Test tha-var, nor-var, varal, varas, varath independently |
| GR-V1-0015 | Negation | Core | Scope negation to the predicate or noun | Opposite polarities cannot yield one unqualified result |
| GR-V1-0017 | Conditionals: future and past | Clause | Resolve reference time inside each condition | Distinguish hypothetical future from counterfactual |
| GR-V2-0001 | Pluralization | Form | Pluralize eligible nouns by final sound/spelling class | Test Serin and vowel-final forms against lexical exceptions |
| GR-V2-0002 | Derivation and Word Formation | Review | Separate inflection from lexical derivation and honorifics | Do not silently alternate ver and ver- |
| GR-V2-0003 | Compounding | Form | Read approved compounds primary root first | Do not generate every possible pair of roots |
| GR-V2-0004 | Articles (Definite/Indefinite) | Core | Preserve specificity internally even without a separate article | Do not lose the referent in a multi-person sentence |
| GR-V2-0005 | Quantifiers | Quantity | Place quantifier before its noun | Prevent a quantity from attaching to the wrong noun |
| GR-V3-0001 | Levels of Politeness | Voice | Model familiar, respectful and high honorific separately | Do not add Li- solely because of a nation |
| GR-V3-0003 | Relative Clauses | Clause | Attach Lior clause to its head noun | Keep clause subject distinct from main subject |
| GR-V3-0004 | Comparatives and Superlatives | Clause | Represent comparison target or superlative set | Preserve dren-ian example without universalizing it |
| GR-V3-0005 | Conditionals: if–then sentences | Clause | Build rath condition and main clause independently | Do not read conditional rath as foe |
| GR-V4-0001 | The Adjectival Suffix -eth | Form | Distinguish quality from ritual noun before selecting -eth | Compare shaleth and ceremonial nouns |
| GR-V4-0002 | Verb Mood and Modality | Clause | Bind modality to its clause and intended scope | Ability differs from necessity and desire |
| GR-V4-0003 | Subjunctive Mood | Clause | Identify wish or unreal suggestion before using vael | Contrast direct command va |
| GR-V4-0004 | Passive Voice: nor-ka | Review | Keep patient, optional actor and passive marker distinct | Check nor-ka with modality and present-time an nor-ka |
| GR-V4-0005 | Advanced Pronouns: Dual Number and Clusivity | Core | Resolve exact pairs before larger inclusive or exclusive groups | Inko, Ilin and Imen must be explained separately |
| GR-V4-0006 | Essential Conjunctions | Clause | Recognize coordination by role | Distinguish ser friend, with and and |
| GR-SIP1-0001 | Optional content-question tails | Core | Select optional content tail for requested information | Without context prefer explicit lo for where |
| GR-SIP1-0002 | Asking open questions | Core | Track missing information separately from the known clause | ri covers who and whom, never append by keyword alone |
| GR-DR1-0001 | Possession: spacing and suffix hierarchy | Core | Classify possessor and owned item before rendering | I-ka dren, doran-ian and La-ka kelvor have different licenses |
| GR-DR1-0002 | Two permitted orders for a governing verb and its complement | Clause | Allow both orders with a governing verb and its complement | Keep actor and object identical in the two readings |
| GR-DR1-0003 | Varan and the universal continuous suffix | Form | Form ongoing actions with -al and protect lexical varan | Going and residing are different predicates |
| GR-DR1-0004 | Plural and participant senses of -in | Form | Select participant or plural reading by lexical sense | Shalor-in is not automatically plural |
| GR-ER2-0001 | Number building examples | Illustration | Use number demonstrations as tests | Ten-del is not a complete sentence |
| GR-ER2-0002 | Sound smoothing examples | Illustration | Keep documented euphonic alternatives | Voknor variants do not authorize arbitrary vowel insertion |
| GR-ER2-0003 | Pronunciation examples | Illustration | Exercise pronunciation lookup | Do not train a translation rule on a word list |
| GR-ER2-0004 | Capitalization examples | Illustration | Verify contrastive capitalization | Preserve Rathor versus rathor |
| GR-DQL1-0001 | Near, far, and the reference point | Relation | Separate object from optional thal reference point | Near here and near the market differ |
| GR-DQL1-0002 | Asking how far | Relation | Ask degree of distance with final sha | Do not interpret as general method |
| GR-DQL1-0003 | At least and at most | Quantity | Preserve inclusive bounds and units | Five is valid at both five-unit limits |
| GR-FRAC-0001 | Fractions of a stated whole | Quantity | Track numerical parts and the stated whole | Reject a zero denominator and distinguish fractional thal from spatial thal |
