# Everyday Celan | Phrase Builder audit

15 December 2026 · Offline engine · Before changes

**66 of 120 everyday prompts returned a result.** The first answer came from a source 13 times and from the grammar engine 53 times. The other 54 were declined. This measures coverage. A result can still express the wrong intent.

## What to change first

1. **Protect the meaning before filling gaps.** “See you tomorrow” and “Love you” become commands with Ya as both subject and object. The parser assumes a leading verb is a command. Distinguish leave-taking and omitted first-person subjects from genuine instructions like “Trust me.” Where the intent is unclear, ask for it.
2. **Treat capitalization as weak evidence for names.** “I’m fine” is declined while “I’m Fine” introduces someone named Fine. Preserve explicit “My name is …” and offer the name interpretation as a choice for ambiguous “I’m …” inputs. Keep May as a test of a real name that overlaps English grammar.
3. **Check time against intent.** The engine catches explicit future plus yesterday, yet accepts orders to act yesterday. Check commands and ongoing actions alongside tense.
4. **Recover existing evidence safely.** [PE-UHEI1-0015](../../dictionary/app_data/dictionary_examples.csv) pairs *mbaen an I nor-ka belshara.* with “I need help” and “I must be helped” in one English field. Index reviewed equivalent glosses separately. PE-CNE1-0064 contains “Pardon? Say it again.” This is a sequence, so keep the whole exchange available as a related example. Never silently give the audio of a longer line for a fragment.
5. **Expand by function.** Start with requests to repeat, explain or slow down, then needs and possession. Distinguish owning a book, completing an action (“I have gone”), and a polite request (“Can I have …?”). Likewise, “Will you sing with me?” can be an invitation or a question about the future. Show the distinction when supported.
6. **Review relationship forms.** [Your sister in scene 2](../../dictionary/app_data/conversations.js) uses *Ya-ka serilin* and *I-ka serilin*. The engine generalizes personal suffixes to *serilin*. Keep documented forms available and verify the suffix choice. The creator has approved *ser-ian* for “my friend”. The plural *serin-ya* remains a construction, without independent confirmation here.

## Everyday prompts

Ten hand-picked inputs per topic, including the four reported failures. The mix deliberately includes easy cases, paraphrases and difficult inputs. It is not a random sample of user traffic. The table counts the first result only.

| Topic | Source | Built | Declined |
|---|---:|---:|---:|
| Greetings and names | 4 | 3 | 3 |
| People and relationships | 2 | 5 | 3 |
| Needs and feelings | 3 | 1 | 6 |
| Food and drink | 0 | 7 | 3 |
| Home and movement | 1 | 6 | 3 |
| Time and plans | 0 | 4 | 6 |
| Help and requests | 1 | 4 | 5 |
| Possession and finding things | 1 | 5 | 4 |
| Shopping and quantities | 0 | 4 | 6 |
| Understanding and repair | 1 | 1 | 8 |
| Questions and negatives | 0 | 7 | 3 |
| Longer thoughts | 0 | 6 | 4 |

## Targeted checks

These 15 checks are separate from coverage and intentionally overlap the prompt set. The first seven flag specific unexpected commands or introductions. The rest flag any output for contradictory or unsupported requests. A clear check only means the specified risk was absent.

| Input | Flagged | First output |
|---|---|---|
| See you | Yes | va shalaen Ya Ya! |
| Love you | Yes | va ohmaen Ya Ya! |
| See you tomorrow | Yes | va shalaen Ya Ya nor shalkinn! |
| I am Here | Yes | Aen I kelrin-ian: Here. |
| I am Ready | Yes | Aen I kelrin-ian: Ready. |
| I’m Fine | Yes | Aen I kelrin-ian: Fine. |
| I’m Scared | Yes | Aen I kelrin-ian: Scared. |
| Go home yesterday | Yes | va var an teremil nor vethkinn! |
| Don’t go home yesterday | Yes | va ver var an teremil nor vethkinn! |
| I am going home yesterday | Yes | varal I an teremil nor vethkinn. |
| I will go home yesterday | No | — |
| I went home tomorrow | No | — |
| Let’s go home yesterday | No | — |
| Trust me completely | No | — |
| I do not want to see you | No | — |

## How much comes from Conversations?

All 360 turns in 70 scenes were queried as written, including repeated lines, context-dependent replies and multiple sentences. There are 352 distinct English strings. A match means any choice reproduces the Celan line ignoring case and final punctuation. A different form can be valid.

| Input sources | Match | Different wording only | Declined |
|---|---:|---:|---:|
| Full app | 152 | 0 | 208 |
| Conversation lookup removed | 20 | 15 | 325 |

117 turns lost all results without scene lookup. The second run keeps the dictionary, grammar and expressions, so it does not isolate grammar alone. The app deliberately excludes many context-dependent lines from retrieval. A declined turn is not automatically a defect.

### Different wording with scene lookup removed

| Scene and turn | English | Conversation | First alternative |
|---|---|---|---|
| volume-01-scene-02 · 1 | Is she your sister? | Ra rinaen La Ya-ka serilin? | ra rinaen La serilin-ya? |
| volume-01-scene-02 · 3 | May I speak with her? | Ra aen I ser La? | ra aen I ser La rethlian? |
| volume-01-scene-03 · 5 | I'm writing my name. | Keldoraen I kelrin-ian. | keldoraenal I kelrin-ian. |
| volume-01-scene-20 · 3 | Close the window. | Va xaraen Ya shalshan. | va xaraen shalshan! |
| volume-02-scene-25 · 1 | Can you open the door? | Ra kaxaraen Ya vorkor? | ra kaxaraen Ya vorkor lianeth? |
| volume-01-scene-12 · 1 | Will you sing with me? | Ra aenthaelaen Ya ser I? | ra nor-aenthaelaen Ya ser I? |
| volume-01-scene-13 · 3 | Will you play with me? | Ra dovaen Ya ser I? | ra nor-dovaen Ya ser I? |
| volume-02-scene-30 · 1 | Are you walking home with me? | Ra min Ya ser I an teremil? | ra minal Ya an teremil ser I? |
| volume-02-scene-12 · 3 | I can wait. | Dar I lianeth. | daraen I lianeth. |
| volume-03-scene-29 · 3 | Will you go to the village with me? | Ra min Ya ser I an theren? | ra nor-var Ya an theren ser I? |
| volume-01-scene-08 · 4 | I'm your friend. | Rinaen I Ya-ka ser. | rinaen I ser-ya. |
| volume-01-scene-28 · 2 | I'm not laughing. | Ver havaen I. | ver havaenal I. |
| volume-01-scene-29 · 4 | I'm your friend. | Rinaen I Ya-ka ser. | rinaen I ser-ya. |
| volume-02-scene-28 · 5 | Will you go with me? | Ra var Ya ser I? | ra nor-var Ya ser I? |
| volume-03-scene-03 · 3 | Will you carry the hammer? | Ra vekaen Ya kareth? | ra nor-vekaen Ya kareth? |

## Prompt ledger

All choices are shown in display order. The label describes the first answer. Generated forms are review material and do not establish canon.

### Greetings and names

| English | First result | Celan choices |
|---|---|---|
| Hello | Source | Zhilva! |
| Good morning | Source | Nekvar!<br>Nekvar |
| Good night | Source | Jexhaer!<br>Jexhaer<br>Jexhaer. |
| How are you? | Declined | — |
| I’m fine | Declined | — |
| What’s your name? | Source | ra aen Ya kelrin-ya? |
| My name is Baron | Built | Aen I kelrin-ian: Baron. |
| I’m May | Built | Aen I kelrin-ian: May. |
| Nice to meet you | Declined | — |
| See you tomorrow | Built | va shalaen Ya Ya nor shalkinn! |

### People and relationships

| English | First result | Celan choices |
|---|---|---|
| Who are your friends? | Built | ra rinaen serin-ya ri? |
| Will you be my friend? | Built | ra nor-rinaen Ya ser-ian? |
| She is my sister | Built | rinaen La serilin-ian. |
| Is she your sister? | Source | Ra rinaen La Ya-ka serilin? |
| Where is my brother? | Declined | — |
| Who is that? | Declined | — |
| I love you | Source | ohmaen I Ya. |
| I miss you | Declined | — |
| Trust me | Built | va seraen Ya I! |
| Who do you trust? | Built | ra seraen Ya ri?<br>ra seraen Yako ri?<br>ra seraen Yalin ri? |

### Needs and feelings

| English | First result | Celan choices |
|---|---|---|
| I’m hungry | Source | rinaen I emilrav. |
| I’m thirsty | Source | rinaen I drorav. |
| I need water | Declined | — |
| I want some food | Declined | — |
| I’m tired | Source | rinaen I felkal. |
| I feel sick | Declined | — |
| Are you okay? | Declined | — |
| I’m scared | Declined | — |
| I’m happy | Built | vialaen I. |
| I need help | Declined | — |

### Food and drink

| English | First result | Celan choices |
|---|---|---|
| I drink water | Built | drenaen I dren. |
| I’m drinking water | Built | drenaenal I dren. |
| Are you hungry? | Built | ra rinaen Ya emilrav?<br>ra rinaen Yako emilrav?<br>ra rinaen Yalin emilrav? |
| What do you want to eat? | Built | ra velaen Ya thar-ka mu?<br>ra velaen Yako thar-ka mu?<br>ra velaen Yalin thar-ka mu? |
| Can I have some water? | Declined | — |
| I like tea | Declined | — |
| We ate bread | Built | tha-velaen Ilin morlak.<br>tha-velaen Inko morlak.<br>tha-velaen Imen morlak. |
| I’m cooking dinner | Declined | — |
| The food is good | Built | rinaen emil vaareth. |
| Please give me water | Built | va tal dren var I! |

### Home and movement

| English | First result | Celan choices |
|---|---|---|
| Where are you going? | Built | ra varal Ya lo?<br>ra varal Yako lo?<br>ra varal Yalin lo? |
| I’m going home | Built | varal I an teremil. |
| Are we going home tomorrow? | Built | ra nor-var Ilin an teremil nor shalkinn?<br>ra nor-var Inko an teremil nor shalkinn?<br>ra nor-var Imen an teremil nor shalkinn? |
| Come here | Source | va var Ya an deni. |
| I’m at home | Built | rinaen I an teremil. |
| I’m going to the market | Built | varal I an evan. |
| How do I get home? | Declined | — |
| Where do you live? | Declined | — |
| I’m on my way | Declined | — |
| Go away | Built | va var thal I! |

### Time and plans

| English | First result | Celan choices |
|---|---|---|
| What time is it? | Declined | — |
| When will you come? | Declined | — |
| I went home yesterday | Built | tha-var I an teremil nor vethkinn. |
| I’ll go home tomorrow | Built | nor-var I an teremil nor shalkinn. |
| We’re going home tomorrow morning | Declined | — |
| Are you free today? | Declined | — |
| Let’s go home | Built | Vael var Inko an teremil.<br>Vael var Ilin an teremil. |
| Let’s meet tomorrow | Declined | — |
| Let’s eat | Built | Vael velaen Inko.<br>Vael velaen Ilin. |
| Are you ready? | Declined | — |

### Help and requests

| English | First result | Celan choices |
|---|---|---|
| Help me | Source | va mbaen Ya I. |
| Can you help me? | Built | ra mbaen Ya I lianeth?<br>ra mbaen Yako I lianeth?<br>ra mbaen Yalin I lianeth? |
| Please help me | Built | va mbaen Ya I! |
| Wait for me | Declined | — |
| Hold my hand | Built | va korinaen korin-ian! |
| Can I borrow your book? | Declined | — |
| Open the door | Built | va kaxaraen vorkor! |
| Please sit down | Declined | — |
| Don’t leave me | Declined | — |
| Give it to me | Declined | — |

### Possession and finding things

| English | First result | Celan choices |
|---|---|---|
| My name | Built | kelrin-ian |
| My water | Source | I-ka dren |
| My friends | Built | serin-ian |
| My sister | Built | serilin-ian |
| Our home | Built | Ilin-ka teremil |
| Where is my coat? | Built | ra rinaen I-ka velbelxar lo?<br>ra rinaen I-ka velbelxar? |
| I have a book | Declined | — |
| Do you have water? | Declined | — |
| I lost my shoes | Declined | — |
| Is this yours? | Declined | — |

### Shopping and quantities

| English | First result | Celan choices |
|---|---|---|
| How much is this? | Declined | — |
| How many coins do you have? | Declined | — |
| I have two coins | Declined | — |
| I want to buy bread | Built | anvanesh I morlak thar-ka. |
| I bought bread | Built | tha-anvanesh I morlak. |
| Give me three coins | Built | va tal tren shena var I! |
| I need more water | Declined | — |
| That’s enough | Declined | — |
| Two friends | Built | del serin |
| Can we share? | Declined | — |

### Understanding and repair

| English | First result | Celan choices |
|---|---|---|
| I don’t understand | Source | ver nemaen I. |
| Do you understand me? | Built | ra nemaen Ya I?<br>ra nemaen Yako I?<br>ra nemaen Yalin I? |
| What does that mean? | Declined | — |
| Say it again | Declined | — |
| Please speak slowly | Declined | — |
| I don’t know | Declined | — |
| I’m sorry | Declined | — |
| Thank you | Declined | — |
| You’re welcome | Declined | — |
| Can you repeat that? | Declined | — |

### Questions and negatives

| English | First result | Celan choices |
|---|---|---|
| Who is going home? | Built | ra varal an teremil ri? |
| Who will go home? | Built | ra nor-var an teremil ri? |
| Who will be my friend? | Declined | — |
| Why are you here? | Declined | — |
| Where were you yesterday? | Built | ra tha-rinaen Ya nor vethkinn lo?<br>ra tha-rinaen Yako nor vethkinn lo?<br>ra tha-rinaen Yalin nor vethkinn lo? |
| Aren’t you hungry? | Built | ra ver rinaen Ya emilrav?<br>ra ver rinaen Yako emilrav?<br>ra ver rinaen Yalin emilrav? |
| I don’t want to go | Declined | — |
| I won’t go home | Built | ver nor-var I an teremil. |
| Don’t trust him | Built | va ver seraen Ya La! |
| Let’s not go home | Built | Vael ver var Inko an teremil.<br>Vael ver var Ilin an teremil. |

### Longer thoughts

| English | First result | Celan choices |
|---|---|---|
| I’m hungry and I’m tired | Built | rinaen I emilrav ser rinaen I felkal. |
| I’m hungry and thirsty | Declined | — |
| I’ll go if you go | Declined | — |
| If you go home, I will rest | Built | rath var Ya an teremil, nor-nethaen I.<br>rath var Yako an teremil, nor-nethaen I.<br>rath var Yalin an teremil, nor-nethaen I. |
| I stayed home because I was sick | Declined | — |
| I want you to help me | Declined | — |
| I want to go home | Built | var I an teremil thar-ka. |
| I’m going home with my friend | Built | varal I an teremil ser ser-ian. |
| I’m still waiting | Built | daraenal I nethnor. |
| I tried to help you | Built | tha-siv I mbaen Ya.<br>tha-siv mbaen I Ya. |

## Reproduce

From the dictionary folder, run `node app_runtime.test.cjs --everyday-audit`. This prints JSON containing all prompts and choices, controls, and the two comparisons for each turn. The [audit inputs](../../dictionary/phrase_everyday_audit.cjs) are independent of the production app. This report is a dated snapshot.
