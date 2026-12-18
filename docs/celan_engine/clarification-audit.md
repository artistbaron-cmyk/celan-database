# Clarification paths in Phrase Builder

16 December 2026 · Tested on the 25 everyday prompts without a direct answer

The clarification milestone returned **95 of the fixed 120 prompts directly**. It asked for context on 11 and withheld a direct answer on 14. “I like tea” moved from clarification to related wording only because praise and affection do not express neutral liking.

| What the learner needs | What the builder now preserves |
|---|---|
| Directions or a location | “How do I get to the market?” can lead to “Will you tell me the way to the market?” or “Where is the market?” The direction request uses *shara an evan an I*. The location question uses *lo*. Home, the market, village, beach, shop, city and mountain use the same pattern. An explicit “you two” or “you all” stays explicit. |
| More water, with or without a stated purpose | The added amount retains *sera* in the giving request, the request with an explicit cooking reason, and the pour into the pot. “A little more” retains *felin* throughout. For example, *Ra tal Ya som dren sera an I kora emilpralaen I?* retains the recipient, addition and reason. |
| A definition, clarification or explanation | “What does that mean?” names three choices explicitly. A word definition uses *rinaen … mu*, clarification of what was said uses *selnemaen*, and a new explanation uses *kelnemaen*. The first two choices keep their matching source lines. |
| Price or amount | The price branch supplies wording. The amount branch explains that a general quantity question remains unsupported. |
| A proposal to share or permission to share | A joint proposal can continue to a named or pointed-at object. A permission request ends with a specific explanation of the gap. |

The audit follows the choices to their last response. At that milestone, **31 paths ended in a wording after clarification**, **30 ended in a related rewrite after a decline**, and **two ended without wording**, covering permission to share and asking an unrestricted quantity. Counts here are paths, so one input can contribute several. Before the changes there were 34, 27 and one respectively. Moving the three tea rewrites into the second group accounts for the difference in wording counts. The new quantity path accounts for the additional explicit stop.

These are checks on what the app returns. They do not establish that every wording fits every conversation. The [remaining prompt inventory](remaining-everyday.md) records where a choice changes the meaning, and the [creator review sheet](next-language-review.md) collects decisions that would extend coverage.

Compared with the previous engine, five responses in the fixed 120 changed. The 48-prompt transfer set still has 36 direct constructions, two clarifications and ten declines. Only its extra-water prompt changed, with the added portion now preserved in its follow-ups. All 15 controls and both versions of the 360 conversation-turn results were unchanged.

In the separate 60-prompt run, [R406](engineering-review.html#R406) was the only changed outcome. “I need a little more water for cooking” previously stopped with generic advice. It now offers two requests that preserve the small additional amount. The run has 40 direct constructions, three clarifications and 17 declines.

After the [borrowing and sharing rulings](review.md#20-borrowing-permission-to-share-and-bowls-of-water), the fixed 120 return **96 direct answers**, 11 clarifications and 13 declines. The current path audit gives 34 wordings after clarification, 29 related rewrites and one explicit stop for a general quantity question. The 48-prompt set gains one direct answer for permission to share the listener’s bread. In the 60-prompt set, R606 now reaches a permission result while still keeping the item by the listener.

The [rulings on desire, pace and social replies](review.md#21-desire-speaking-pace-and-social-replies) bring the fixed set to **98 direct answers**, 17 clarifications and five declines. The path audit now has 59 wordings after clarification, 12 related rewrites and one explicit stop for a general quantity question. The 48- and 60-prompt outputs and all 15 controls retained their results.

With the [last four rulings](review.md#22-availability-readiness-meeting-and-missing-items) applied, the fixed set returns **101 direct answers**, 18 clarifications and one decline, “How many coins do you have?” The path audit has 63 wordings after clarification, five related rewrites and one explicit stop for a general quantity question. Results for all 48 transfer prompts, all 60 review prompts and the 360 conversation turns retained their prior counts. All 15 controls passed.

To replay the path check offline:

```sh
node dictionary/app_runtime.test.cjs --clarification-audit
```

The output gives each final English choice, the preceding steps, and the Celan wording or reason to stop. The runtime suite also clicks the revised water, directions and quantity choices and checks the displayed answer.
