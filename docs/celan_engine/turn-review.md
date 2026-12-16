# Conversational functions by turn

Working interpretation of the [70 scenes](../../dictionary/app_data/conversations.js) for the [architecture review](conversation-families.md). IDs give volume, scene and turn. Tags describe salient functions in speaking order, including implied readings. They are editorial hypotheses. A turn can count in several rows. “Match” means the audit found the recorded Celan among the choices, ignoring case and final punctuation. “Other” means a different answer was offered. No scene lookup still includes the dictionary, grammar and expressions.

| Function | Turns | Matches | Matches without scene lookup |
|---|---:|---:|---:|
| Social | 11 | 8 | 1 |
| Ask | 48 | 21 | 5 |
| Inform | 120 | 49 | 8 |
| Clarify | 19 | 15 | 2 |
| Permission | 7 | 6 | 0 |
| Accept | 37 | 4 | 2 |
| Direct | 50 | 8 | 0 |
| Correct | 24 | 3 | 0 |
| Invite | 7 | 5 | 2 |
| Commit | 39 | 8 | 0 |
| Offer | 12 | 7 | 2 |
| Acknowledge | 30 | 1 | 0 |
| Propose | 19 | 8 | 0 |
| Request | 9 | 6 | 1 |
| Check ability | 2 | 0 | 0 |
| Warn | 1 | 0 | 0 |
| Decline | 5 | 0 | 0 |
| Tease | 6 | 3 | 0 |

## volume-01-scene-01

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Hello. Will you tell me your name? | Zhilva. Ra aen Ya kelrin-ya? | Social → Ask | Declined | Declined |
| 2 | I'm Nara. | Aen I kelrin-ian: Nara. | Inform | Match | Match |
| 3 | Nara? I'm Toren. | Nara? Aen I kelrin-ian: Toren. | Clarify → Inform | Declined | Declined |
| 4 | Hello, Toren. | Zhilva, Toren. | Social | Match | Declined |

## volume-01-scene-02

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is she your sister? | Ra rinaen La Ya-ka serilin? | Ask | Match | Other |
| 2 | Yes. She's my sister. | Lia. Rinaen La I-ka serilin. | Inform | Declined | Declined |
| 3 | May I speak with her? | Ra aen I ser La? | Permission | Match | Other |
| 4 | Yes. Go and speak with her. | Lia. Va aen Ya ser La. | Accept → Direct | Declined | Declined |

## volume-01-scene-03

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Hello, honored teacher. | Zhilva, Liorinen. | Social | Match | Declined |
| 2 | Hello, Nara. | Zhilva, Nara. | Social | Match | Declined |
| 3 | May I write my name on the slate? | Ra keldoraen I kelrin-ian an kelpral? | Permission | Match | Declined |
| 4 | Yes. Write it. | Lia. Va keldoraen Ya. | Accept → Direct | Declined | Declined |
| 5 | I'm writing my name. | Keldoraen I kelrin-ian. | Inform | Match | Other |

## volume-01-scene-16

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Are you giving the flower to my sister? | Ra tal Ya zhaelin an I-ka serilin? | Ask | Match | Declined |
| 2 | No. I'm giving it to you. | Ka. Tal I zhaelin an Ya. | Correct | Declined | Declined |
| 3 | To me? | An I? | Clarify | Match | Declined |
| 4 | Yes. To you. | Lia. An Ya. | Inform | Declined | Declined |

## volume-01-scene-30

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Good evening, Nara. | Tlosen, Nara. | Social | Match | Declined |
| 2 | Good evening. Are you singing? | Tlosen. Ra aenthaelaen Ya aenthael? | Social → Ask | Declined | Declined |
| 3 | Yes. Will you sing with me? | Lia. Ra aenthaelaen Ya ser I? | Accept → Invite | Declined | Declined |
| 4 | Yes. We'll sing together. | Lia. Aenthaelaen Inko. | Accept → Commit | Declined | Declined |
| 5 | Good night, friend. | Jexhaer, Ser. | Social | Match | Declined |
| 6 | Good night. | Jexhaer. | Social | Match | Match |

## volume-01-scene-04

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is this your tunic? | Ra rinaen belkor deni Ya-ka? | Ask | Declined | Declined |
| 2 | No. Mine is blue. | Ka. Rinaen I-ka belkor Lunor. | Correct | Declined | Declined |
| 3 | Is that one yours? | Ra rinaen belkor denya Ya-ka? | Ask | Declined | Declined |
| 4 | Yes. Pass me that tunic. | Lia. Va shan Ya belkor denya an I. | Accept → Direct | Declined | Declined |
| 5 | Here you go. | Shan I belkor an Ya. | Inform | Match | Declined |

## volume-01-scene-05

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | It's a cold morning. | Rinaen kinnmor veleth. | Inform | Declined | Declined |
| 2 | Are you wearing a coat? | Ra belxaraen Ya velbelxar? | Ask | Match | Declined |
| 3 | No. My coat is at home. | Ka. Rinaen I-ka velbelxar an teremil. | Inform | Declined | Declined |
| 4 | Take my coat. | Va talaen Ya I-ka velbelxar. | Offer | Match | Declined |
| 5 | Are you cold? | Ra rinaen Ya veleth? | Ask | Match | Match |
| 6 | No. I'm warm. | Ka. Rinaen I feneth. | Inform | Declined | Declined |

## volume-01-scene-06

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is this your glove? | Ra rinaen korinxar deni Ya-ka? | Ask | Declined | Declined |
| 2 | No. Mine is red. | Ka. Rinaen I-ka korinxar Krelek. | Correct | Declined | Declined |
| 3 | This one is blue. | Rinaen korinxar deni Lunor. | Inform | Declined | Declined |
| 4 | Right. This one is yours. | Lia. Rinaen korinxar deni Ya-ka. | Acknowledge → Inform | Declined | Declined |
| 5 | Got it. | Lia'ser. | Acknowledge | Declined | Declined |

## volume-01-scene-07

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I washed the shirt. | Drenselaen I belkor. | Inform | Match | Declined |
| 2 | Is it dry? | Ra rinaen belkor kadreneth? | Ask | Declined | Declined |
| 3 | No. It's wet. | Ka. Rinaen belkor dreneth. | Inform | Declined | Declined |
| 4 | Take my shirt. | Va talaen Ya I-ka belkor. | Offer | Match | Declined |
| 5 | Yes. I'll wear yours. | Lia. Nor-belxaraen I Ya-ka belkor. | Accept → Commit | Declined | Declined |

## volume-01-scene-20

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I hear the wind. | Aenaen I eshlor. | Inform | Match | Declined |
| 2 | It's a cold wind. | Rinaen eshlor veleth. | Inform | Declined | Declined |
| 3 | Close the window. | Va xaraen Ya shalshan. | Direct | Match | Other |
| 4 | I'll close it. | Xaraen I shalshan. | Commit | Declined | Declined |

## volume-01-scene-22

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is there enough wood at the hearth? | Ra rinaen zem worlian an krezor? | Ask | Declined | Declined |
| 2 | No. There's only a little wood. | Ka. Rinaen felin zem. | Inform | Declined | Declined |
| 3 | I'll carry wood to the hearth. | Nor-vekaen I zem an krezor. | Commit | Match | Declined |
| 4 | Let's carry it together. | Vael vekaen Inko zem. | Propose | Declined | Declined |

## volume-01-scene-24

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Here's your tea. | Tal I phelmorin an Ya. | Inform | Match | Declined |
| 2 | It's hot. | Rinaen phelmorin feneth. | Inform | Declined | Declined |
| 3 | Wait a moment. | Va dar Ya nor aenor. | Direct | Match | Declined |
| 4 | It smells good. | Nolaen I phelmorin. Rinaen vaareth. | Inform | Declined | Declined |

## volume-01-scene-25

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'm tasting the stew. It isn't good. | Jelaen I jorvak. Ver rinaen jorvak vaareth. | Inform | Declined | Declined |
| 2 | Add the root spice. | Va dor Ya belmor an jorvak. | Direct | Match | Declined |
| 3 | I'll add it and taste again. | Dor I belmor an jorvak. Jelaen I wek'aen. | Commit | Declined | Declined |
| 4 | Is it good now? | Ra rinaen vaareth? | Ask | Declined | Declined |
| 5 | Yes. It's good. | Lia. Rinaen vaareth. | Inform | Declined | Declined |

## volume-01-scene-23

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'm cutting root vegetables. | Pelaen I teravin. | Inform | Match | Declined |
| 2 | Can I help? | Ra mbaen I Ya? | Offer | Match | Declined |
| 3 | Yes. Wash the herbs. | Lia. Va drenselaen Ya fennil. | Accept → Direct | Declined | Declined |
| 4 | I'm washing the herbs. | Drenselaen I fennil. | Inform | Match | Declined |
| 5 | Then we'll cook together. | Nor-emilpralaen Inko. | Commit | Match | Declined |

## volume-02-scene-08

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | May I take your awl? | Ra talaen I Ya-ka pelkorin? | Permission | Match | Declined |
| 2 | Is the leather here? | Ra rinaen mekrask an deni? | Ask | Match | Declined |
| 3 | Yes. Just for a moment. | Lia. Tek nor aenor. | Inform | Declined | Declined |
| 4 | All right. Stay here. | Lia'ser. Va varan Ya an deni. | Accept → Direct | Declined | Declined |

## volume-02-scene-09

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Help me here. | Va mbaen Ya I an deni. | Direct | Match | Declined |
| 2 | This is heavy. | Rinaen deni maganeth. | Inform | Declined | Declined |
| 3 | This is small. | Rinaen deni feleth. | Inform | Declined | Declined |
| 4 | Small, but heavy. | Feleth, thalka maganeth. | Correct | Match | Declined |
| 5 | Right. Put this on the floor. | Lia'ser. Va dor Ya deni an morlpral. | Acknowledge → Direct | Declined | Declined |

## volume-02-scene-10

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Will you help me with the bowls? | Ra mbaen Ya I ser drenvor? | Request | Match | Declined |
| 2 | I can wash the bowls. Can you carry the bowls? | Drenselaen I drenvor lianeth. Ra vekaen Ya drenvor lianeth? | Inform → Check ability | Declined | Declined |
| 3 | Yes. I'll carry the bowls to the water. | Lia. Nor-vekaen I drenvor an dren. | Accept → Commit | Declined | Declined |
| 4 | All right. Put the bowls here. | Lia'ser. Va dor Ya drenvor an deni. | Accept → Direct | Declined | Declined |
| 5 | Here? | Deni? | Clarify | Match | Declined |
| 6 | Yes. | Lia. | Accept | Match | Match |

## volume-02-scene-24

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | The chair moves when I sit. | Var nethor sernor nethaen I. | Inform | Match | Declined |
| 2 | Don't sit there again. | Va ver nethaen Ya an deni wek'aen. | Warn | Declined | Declined |
| 3 | Will you repair the chair? | Ra zhaelpralaen Ya nethor? | Request | Match | Declined |
| 4 | Yes. Wait. I'll repair the chair. | Lia. Va dar Ya. Nor-zhaelpralaen I nethor. | Accept → Direct → Commit | Declined | Declined |
| 5 | All right. I'll stand. | Lia'ser. Moraen I. | Commit | Declined | Declined |

## volume-02-scene-25

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Can you open the door? | Ra kaxaraen Ya vorkor? | Request | Match | Match |
| 2 | The door opened earlier. Now it doesn't open. | Tha-kaxaraen vorkor. An nor-ka ver kaxaraen vorkor. | Inform | Declined | Declined |
| 3 | Shall we repair the door this evening? | Ra zhaelpralaen Inko vorkor nor kilveth? | Propose | Declined | Declined |
| 4 | Shall we try again now? | Ra siv Inko wek'aen an nor-ka? | Propose | Match | Declined |
| 5 | Well. Pass the toolkit. | Elan. Va shan Ya karvek. | Direct | Declined | Declined |

## volume-01-scene-12

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Will you sing with me? | Ra aenthaelaen Ya ser I? | Invite | Match | Match |
| 2 | I don't know the song. | Ka. Ver varin I aenthael. | Decline | Declined | Declined |
| 3 | Listen to me. | Va aenaen Ya I. | Direct | Match | Declined |
| 4 | All right. Then I'll sing with you. | Lia. Nor-aenthaelaen I ser Ya. | Accept → Commit | Declined | Declined |

## volume-01-scene-13

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Will you dance with me? | Ra thaelaen Ya ser I? | Invite | Match | Declined |
| 2 | No. I don't dance. | Ka. Ver thaelaen I. | Decline | Declined | Declined |
| 3 | Will you play with me? | Ra dovaen Ya ser I? | Invite | Match | Match |
| 4 | Yes. Let's play together. | Lia. Vael dovaen Inko. | Accept → Propose | Declined | Declined |

## volume-01-scene-14

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Shall we play a game? | Ra dovaen Inko dovath? | Propose | Match | Declined |
| 2 | Yes. I'll win. | Lia. Nor-shalnakaen I. | Accept → Tease | Declined | Declined |
| 3 | No. I'll win. | Ka. Nor-shalnakaen I. | Tease | Declined | Declined |
| 4 | I'm teasing you. | Dovkelaen I Ya. | Tease | Match | Declined |
| 5 | All right. Let's play. | Lia'ser. Vael dovaen Inko. | Accept → Propose | Declined | Declined |

## volume-02-scene-02

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'll go to the market. Coming with me? | Nor-min I an evan. Ra min Ya ser I? | Commit → Invite | Declined | Declined |
| 2 | Bread? | Morlak? | Clarify | Match | Declined |
| 3 | Thread. | Zhir. | Correct | Match | Declined |
| 4 | And bread. | Ser morlak. | Inform | Match | Declined |
| 5 | You're teasing me. | Dovkelaen Ya I. | Tease | Match | Declined |
| 6 | No. I'm hungry. | Ka. Rinaen I emilrav. | Correct | Declined | Declined |

## volume-02-scene-03

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Will you help me this afternoon? | Ra mbaen Ya I nor kilvthal? | Request | Declined | Declined |
| 2 | No. I must head home. | Ka. Min I an teremil belshara. | Decline | Declined | Declined |
| 3 | Just for a moment? | Tek nor aenor? | Request | Match | Declined |
| 4 | Shall I help you this evening? | Ra mbaen I Ya nor kilveth? | Offer | Declined | Declined |
| 5 | Certainly. | Lialor. | Accept | Match | Declined |

## volume-02-scene-04

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Shall we two go to the market at noon? | Ra min Inko an evan nor kinnlin? | Propose | Match | Declined |
| 2 | It's raining. | Rinaen drenalor. | Inform | Declined | Declined |
| 3 | Right. Shall we go this afternoon? | Lia'ser. Ra min Inko nor kilvthal? | Acknowledge → Propose | Declined | Declined |
| 4 | Maybe. Let's wait. | Rethlian. Dar Inko. | Propose | Declined | Declined |
| 5 | Yes. Tell me this afternoon. | Lia. Va aen Ya I nor kilvthal. | Accept → Direct | Declined | Declined |

## volume-02-scene-27

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Shall we stop? | Ra dar Inko? | Propose | Match | Declined |
| 2 | Almost home. | Felath an teremil. | Inform | Match | Declined |
| 3 | I'm tired. Shall we sit? | Rinaen I felkal. Ra nethaen Inko? | Inform → Propose | Declined | Declined |
| 4 | I see. Let's sit here. | Lia'ser. Vael nethaen Inko an deni. | Acknowledge → Propose | Declined | Declined |
| 5 | Let's wait a moment. | Dar Inko nor aenor. | Propose | Match | Declined |

## volume-02-scene-30

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Are you walking home with me? | Ra min Ya ser I an teremil? | Ask | Match | Other |
| 2 | Yes. | Lia. | Accept | Match | Match |
| 3 | It's night now. | Rinaen noral an nor-ka. | Inform | Declined | Declined |
| 4 | Because it's night, I'm walking with you. | Kora noral, min I ser Ya. | Inform | Declined | Declined |
| 5 | Did you buy bread? | Ra tha-anvanesh Ya morlak? | Ask | Match | Match |
| 6 | No. I bought berries. Why did you go to the market? | Ka. Tha-anvanesh I vilor. Ra tha-min Ya an evan zhe? | Inform → Ask | Declined | Declined |

## volume-01-scene-18

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | The sun is hot. | Rinaen kreznyel feneth. | Inform | Match | Declined |
| 2 | There's a tree here. | Rinaen verdmarin an deni. | Inform | Declined | Declined |
| 3 | Shall we sit beneath it? | Ra nethaen Inko morl verdmarin? | Propose | Declined | Declined |
| 4 | Yes. Let's sit. | Lia. Vael nethaen Inko. | Accept → Propose | Declined | Declined |

## volume-02-scene-05

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Where is Varadan's stall? | Ra rinaen Varadan-ka eshvan lo? | Ask | Match | Declined |
| 2 | On the right. | An sora. | Inform | Match | Declined |
| 3 | I went right. I didn't see the stall. | Tha-min I sora. Ver shalaen I eshvan. | Inform | Declined | Declined |
| 4 | Um. On the left. | Em. An naku. | Correct | Declined | Declined |
| 5 | Pardon? | Rakel? | Clarify | Match | Match |
| 6 | Left. | Naku. | Correct | Match | Declined |

## volume-02-scene-06

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is this our door? | Ra rinaen deni Ilin-ka vorkor? | Ask | Declined | Declined |
| 2 | No. Our door is blue. | Ka. Rinaen Ilin-ka vorkor Lunor. | Correct | Declined | Declined |
| 3 | Is that one our door? | Ra rinaen denya Ilin-ka vorkor? | Ask | Declined | Declined |
| 4 | Yes. Why did we come here? | Lia. Ra tha-min Inko an deni zhe? | Inform → Ask | Declined | Declined |
| 5 | You led me. | Tha-noraen Ya I. | Inform | Match | Declined |
| 6 | Oh. Right. | Em. Lia'ser. | Acknowledge | Declined | Declined |

## volume-02-scene-07

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Have you seen my small knife? | Ra shalaen Ya I-ka peleth feleth? | Ask | Match | Declined |
| 2 | Your knife is on the table with the bread. | Rinaen Ya-ka peleth an pralor ser morlak. | Inform | Match | Declined |
| 3 | Is it here? | Ra rinaen an deni? | Ask | Declined | Declined |
| 4 | Look behind the bread. | Va shalaen Ya vethvar morlak. | Direct | Match | Declined |
| 5 | Really. Here it is. | Lialor'ka. Rinaen an deni. | Acknowledge | Declined | Declined |

## volume-02-scene-21

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Pardon? Are we going to the bridge? | Rakel? Ra min Inko an njor? | Clarify → Ask | Declined | Declined |
| 2 | No. We're taking the road. | Ka. Min Inko an mekshara. | Correct | Declined | Declined |
| 3 | I'm not hearing you here. | Ver aenaen I Ya an deni. | Clarify | Match | Declined |
| 4 | The road. We're not going to the bridge. | Mekshara. Ver min Inko an njor. | Correct | Declined | Declined |
| 5 | Got it. The road. | Lia'ser. Mekshara. | Acknowledge | Declined | Declined |

## volume-03-scene-16

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Pass me that hammer by you. | Va shan Ya kareth denya an I. | Direct | Declined | Declined |
| 2 | This is the toolkit. | Rinaen deni karvek. | Inform | Declined | Declined |
| 3 | No. Behind the toolkit. | Ka. Vethvar karvek. | Correct | Declined | Declined |
| 4 | Got it. The hammer. Hold on. | Lia'ser. Kareth. Va dar Ya. | Acknowledge → Direct | Declined | Declined |
| 5 | The shelf is heavy. Come here. | Rinaen eshpral maganeth. Va min Ya an deni. | Inform → Direct | Declined | Declined |

## volume-03-scene-17

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Put that chest by you on the table. | Va dor Ya xarvek denya an pralor. | Direct | Declined | Declined |
| 2 | The one by you? | Denya? | Clarify | Match | Declined |
| 3 | No. The one by you. This one is full. | Ka. Denya. Rinaen deni woreth. | Correct | Declined | Declined |
| 4 | I misunderstood you. This one by me is empty. | Tha-rethnemaen I Ya. Rinaen deni zun. | Acknowledge → Inform | Declined | Declined |
| 5 | Yes. Put that one here. | Lia. Va dor Ya denya an deni. | Accept → Direct | Declined | Declined |

## volume-03-scene-19

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Go left. | Va var Ya naku. | Direct | Match | Declined |
| 2 | Pardon? The table is on my left. | Rakel? Rinaen pralor naku I. | Clarify | Declined | Declined |
| 3 | My left. The door is on your right. | Naku I. Rinaen vorkor sora Ya. | Correct | Declined | Declined |
| 4 | Right. I'll go to the door. | Lia'ser. Nor-var I an vorkor. | Acknowledge → Commit | Declined | Declined |
| 5 | Wait here. I'll open the door. | Va dar Ya an deni. Nor-kaxaraen I vorkor. | Direct → Commit | Declined | Declined |

## volume-03-scene-26

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | How far is the village from here? | Ra rinaen theren arin thal deni sha? | Ask | Match | Match |
| 2 | The village is near here. | Rinaen theren nevu thal deni. | Inform | Match | Match |
| 3 | I'll carry the lamp to the village this afternoon. | Nor-vekaen I shalkor an theren nor kilvthal. | Commit | Declined | Declined |
| 4 | Do you see the road? | Ra shalaen Ya mekshara? | Ask | Match | Declined |
| 5 | Yes. It's on the right. | Lia. Rinaen an sora. | Inform | Declined | Declined |
| 6 | Good. Take the road. | Lia'ser. Va min Ya an mekshara. | Acknowledge → Direct | Declined | Declined |

## volume-01-scene-17

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Three seeds. | Tren balvek. | Inform | Match | Declined |
| 2 | May I take one? | Ra talaen I unar balvek? | Permission | Match | Declined |
| 3 | Yes. I'll give you one. | Lia. Tal I unar balvek an Ya. | Accept → Commit | Declined | Declined |
| 4 | I'll put my seed in the garden. | Dor I balvek an verdsov. | Commit | Match | Declined |
| 5 | I'll put the other two in the garden. | Dor I del balvek an verdsov. | Commit | Match | Declined |

## volume-02-scene-12

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is this your water? | Ra rinaen deni Ya-ka dren? | Ask | Declined | Declined |
| 2 | Yes. Are you thirsty? | Lia. Ra rinaen Ya drorav? | Inform → Ask | Declined | Declined |
| 3 | I can wait. | Dar I lianeth. | Inform | Match | Other |
| 4 | There's enough water. | Rinaen dren worlian. | Inform | Declined | Declined |
| 5 | Well. A little water. | Elan. Felin dren. | Request | Declined | Declined |
| 6 | Take some water. | Va talaen Ya dren. | Offer | Match | Declined |

## volume-02-scene-14

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | What's the price? | Ra rinaen belshen mu? | Ask | Match | Declined |
| 2 | Three coins. | Tren shena. | Inform | Match | Match |
| 3 | All the berries? | Ilinor vilor? | Clarify | Match | Declined |
| 4 | No. One berry. | Ka. Unar vilor. | Correct | Declined | Declined |
| 5 | Really? | Lialor'ka? | Clarify | Match | Match |
| 6 | I'm teasing you. All the berries, three coins. | Dovkelaen I Ya. Ilinor vilor, tren shena. | Tease → Correct | Declined | Declined |
| 7 | All right. I'll take all the berries. | Lia'ser. Nor-talaen I ilinor vilor. | Accept → Commit | Declined | Declined |

## volume-02-scene-20

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Do you want to eat this bread? | Ra velaen Ya morlak deni thar-ka? | Offer | Match | Match |
| 2 | You take it. | Va talaen Ya deni. | Offer | Declined | Declined |
| 3 | You didn't eat. | Ver tha-velaen Ya. | Inform | Match | Match |
| 4 | I ate on the road. | Tha-velaen I an mekshara. | Inform | Match | Declined |
| 5 | Then why are you looking at the bread? | Vara ra shalaen Ya morlak zhe? | Ask | Match | Declined |
| 6 | I smell the bread. It's good. | Nolaen I morlak. Rinaen vaareth. | Inform | Declined | Declined |

## volume-03-scene-04

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Three flasks. All right. | Tren drenkavvekin. Lia'ser. | Inform | Declined | Declined |
| 2 | Four friends are here. | Rinaen quen serin an deni. | Inform | Match | Declined |
| 3 | Um. I counted the flasks. I didn't count the friends. | Em. Tha-shen I drenkavvekin. Ver tha-shen I serin. | Correct | Declined | Declined |
| 4 | One flask for each friend. | Ekor ser, unar drenkavvek. | Propose | Match | Declined |
| 5 | One friend has no water. | Rinaen unar ser ka dren. | Inform | Match | Declined |
| 6 | My flask is in the cupboard. | Rinaen I-ka drenkavvek an xarvek. | Inform | Match | Declined |
| 7 | Pass it to me. I'll put water in it. | Va shan Ya deni an I. Nor-dor I dren an deni. | Direct → Commit | Declined | Declined |

## volume-03-scene-07

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I give one bowl to you. One to Meva. | Tal I unar drenvor an Ya. Tal I unar an Meva. | Inform | Declined | Declined |
| 2 | This one is small. That one by you is full. | Rinaen deni feleth. Rinaen denya woreth. | Inform | Declined | Declined |
| 3 | You said one-half. | Tha-aen Ya unar thal del. | Clarify | Match | Declined |
| 4 | The water. Half of it. | Dren. Unar thal del. | Correct | Declined | Declined |
| 5 | I see. I'll measure the water. | Lia'ser. Nor-shen I dren. | Acknowledge → Commit | Declined | Declined |

## volume-03-scene-08

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Shall I carry all the grain? | Ra vekaen I ilinor morlak? | Offer | Match | Declined |
| 2 | No. One-quarter. | Ka. Unar thal quen. | Correct | Declined | Declined |
| 3 | Why are you putting grain in the cupboard? | Ra dor Ya morlak an xarvek zhe? | Ask | Match | Declined |
| 4 | There is little grain here. The friends will be hungry this evening. | Rinaen felin morlak an deni. Nor-rinaen serin emilrav nor kilveth. | Inform | Declined | Declined |
| 5 | Right. Put this grain in the cupboard. I won't carry it. | Lia'ser. Va dor Ya morlak deni an xarvek. Ver vekaen I deni. | Acknowledge → Direct → Commit | Declined | Declined |
| 6 | Yes. Take the grain by you. | Lia. Va talaen Ya morlak denya. | Accept → Direct | Declined | Declined |

## volume-03-scene-28

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | At least five flasks. There are four here. | Mbetu peth drenkavvekin. Rinaen quen an deni. | Inform | Declined | Declined |
| 2 | Water is dripping from that flask by you. | Feldrenaen dren thal drenkavvek denya. | Inform | Declined | Declined |
| 3 | I see. I'll repair the flask. | Lia'ser. Nor-zhaelpralaen I drenkavvek. | Acknowledge → Commit | Declined | Declined |
| 4 | Will you repair the flask before I go? | Ra zhaelpralaen Ya drenkavvek shalnor min I? | Request | Match | Declined |
| 5 | Yes. Wait a moment. | Lia. Va dar Ya nor aenor. | Accept → Direct | Declined | Declined |
| 6 | Is water dripping from the flask now? | Ra feldrenaen dren thal drenkavvek an nor-ka? | Ask | Match | Declined |
| 7 | No. Water isn't dripping. Pass the flask to Meva. | Ka. Ver feldrenaen dren. Va shan Ya drenkavvek an Meva. | Inform → Direct | Declined | Declined |
| 8 | Five flasks. I'll go. | Peth drenkavvekin. Nor-min I. | Inform → Commit | Declined | Declined |

## volume-03-scene-29

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'll carry no more than two chests. | Nor-vekaen I senu del xarvekin. | Commit | Match | Declined |
| 2 | There are three chests. Bread is in that chest over there. | Rinaen tren xarvekin. Rinaen morlak an xarvek denla. | Inform | Declined | Declined |
| 3 | Will you go to the village with me? | Ra min Ya ser I an theren? | Invite | Match | Other |
| 4 | Yes. I'll carry one chest. I'll check the lamp in the village. | Lia. Nor-vekaen I unar xarvek. Nor-shalaen I shalkor an theren. | Accept → Commit | Declined | Declined |
| 5 | Good. I'll carry two. | Lia'ser. Nor-vekaen I del. | Commit | Declined | Declined |
| 6 | Yes. Wait. I'll count the chests again. | Lia. Va dar Ya. Nor-shen I xarvekin wek'aen. | Accept → Direct → Commit | Declined | Declined |
| 7 | Three. Don't put that chest over there with me. | Tren. Va ver dor Ya xarvek denla an I. | Inform → Direct | Declined | Declined |

## volume-01-scene-08

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | What is this word? | Ra rinaen kel deni mu? | Ask | Declined | Declined |
| 2 | Friend. | Ser. | Inform | Match | Match |
| 3 | What is a friend? | Ra rinaen ser mu? | Ask | Match | Match |
| 4 | I'm your friend. | Rinaen I Ya-ka ser. | Inform | Match | Other |
| 5 | I see. | Lia'ser. | Acknowledge | Match | Declined |

## volume-01-scene-26

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Hello, honored teacher. | Zhilva, Liorinen. | Social | Match | Declined |
| 2 | Hello, Nara. | Zhilva, Nara. | Social | Match | Declined |
| 3 | May I sing for you? | Ra aenthaelaen I an Ya? | Permission | Match | Declined |
| 4 | Of course. Sing. | Lialor. Va aenthaelaen Ya. | Accept → Direct | Declined | Declined |
| 5 | I'll sing a song. | Aenthaelaen I aenthael. | Commit | Match | Declined |

## volume-01-scene-27

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | My sister is singing a song. | Aenthaelaen I-ka serilin aenthael. | Inform | Match | Declined |
| 2 | Can I hear her? | Ra aenaen I La? | Permission | Match | Declined |
| 3 | Yes. Listen. | Lia. Va aenaen Ya. | Accept → Direct | Declined | Declined |
| 4 | I hear her. It's a good song. | Aenaen I La. Rinaen aenthael vaareth. | Inform | Declined | Declined |

## volume-01-scene-28

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'm teasing you. | Dovkelaen I Ya. | Tease | Match | Declined |
| 2 | I'm not laughing. | Ver havaen I. | Inform | Match | Other |
| 3 | Pardon. I understand. | Rakel. Nemaen I. | Social → Acknowledge | Declined | Declined |
| 4 | Shall we play instead? | Ra dovaen Inko? | Propose | Match | Declined |
| 5 | Yes. Let's play. | Lia. Vael dovaen Inko. | Accept → Propose | Declined | Declined |

## volume-02-scene-26

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | You haven't touched your food. | Ver tovaenath Ya Ya-ka velrin. | Inform | Match | Declined |
| 2 | My stomach aches. | Aivaen emiltash-ian. | Inform | Match | Declined |
| 3 | Do you want to drink water? | Ra drenaen Ya dren thar-ka? | Offer | Match | Match |
| 4 | No. Will you stay with me for a moment? | Ka. Ra nor-varan Ya ser I nor aenor? | Decline → Request | Declined | Declined |
| 5 | Of course. I'll stay with you. | Lialor. Nor-varan I ser Ya. | Accept → Commit | Declined | Declined |

## volume-02-scene-13

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Is there bread here? | Ra rinaen morlak an deni? | Ask | Declined | Declined |
| 2 | No. There will be bread this evening. | Ka. Nor-rinaen morlak nor kilveth. | Inform | Declined | Declined |
| 3 | We're hungry now. | Rinaen Inko emilrav an nor-ka. | Inform | Match | Declined |
| 4 | There are berries. | Rinaen vilor. | Inform | Declined | Declined |
| 5 | Are there enough berries? | Ra rinaen vilor worlian? | Ask | Declined | Declined |
| 6 | Yes. Take the berries. | Lia. Va talaen Ya vilor. | Accept → Offer | Declined | Declined |

## volume-02-scene-16

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | What ingredients are in this stew? | Ra rinaen pralfel an jorvak deni mu? | Ask | Declined | Declined |
| 2 | Root vegetables and herbs. | Teravin ser fennil. | Inform | Match | Declined |
| 3 | Are there nuts in it? | Ra rinaen brenvor an deni? | Ask | Declined | Declined |
| 4 | No. There are no nuts in this stew. | Ka. Ver rinaen brenvor an jorvak deni. | Inform | Declined | Declined |
| 5 | Okay. May I see the stew before I eat? | Lia'ser. Ra shalaen I jorvak shalnor velaen I? | Acknowledge → Permission | Declined | Declined |
| 6 | Yes. Look. | Lia. Va shalaen Ya. | Accept → Direct | Declined | Declined |

## volume-01-scene-09

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Write this word on the slate. | Va keldoraen Ya kel deni an kelpral. | Direct | Declined | Declined |
| 2 | I'm writing **ser** on the slate. | Keldoraen I ser an kelpral. | Inform | Match | Declined |
| 3 | Can you see the word? | Ra shalaen Ya kel? | Ask | Match | Declined |
| 4 | Yes. I see it. | Lia. Shalaen I. | Inform | Declined | Declined |

## volume-02-scene-17

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | These berries are spoiled. | Rinaen vilor deni ruvaneth. | Inform | Match | Declined |
| 2 | You bought berries this morning. | Tha-anvanesh Ya vilor nor kinnmor. | Inform | Declined | Declined |
| 3 | Yes. These were beneath the good berries. | Lia. Tha-rinaen deni morl vilor vaareth. | Inform | Declined | Declined |
| 4 | I see. Take these berries. | Lia'ser. Va talaen Ya vilor deni. | Acknowledge → Offer | Declined | Declined |
| 5 | Are these good? | Ra rinaen deni vaareth? | Ask | Match | Declined |
| 6 | Look at them before you go. | Va shalaen Ya deni shalnor min Ya. | Direct | Declined | Declined |

## volume-03-scene-14

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | This chest is heavy. | Rinaen xarvek deni maganeth. | Inform | Declined | Declined |
| 2 | Can you carry it? | Ra vekaen Ya deni? | Check ability | Declined | Declined |
| 3 | No. Where are the small tools? | Ka. Ra rinaen karmekin feleth lo? | Decline → Ask | Declined | Declined |
| 4 | In the toolkit by you. | An karvek denya. | Inform | Match | Declined |
| 5 | All right. I'll carry the toolkit. Wait with the chest. | Lia'ser. Nor-vekaen I karvek. Va dar Ya ser xarvek. | Commit → Direct | Declined | Declined |

## volume-03-scene-21

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Where is the lamp? | Ra rinaen shalkor lo? | Ask | Match | Match |
| 2 | Behind the heavy chest. | Vethvar xarvek maganeth. | Inform | Match | Declined |
| 3 | I can't take the lamp from here. | Ver talaen I shalkor an deni. | Inform | Match | Declined |
| 4 | Wait. I'll put the chest here. | Va dar Ya. Nor-dor I xarvek an deni. | Direct → Commit | Declined | Declined |
| 5 | Got it. The lamp is here. | Lia'ser. Rinaen shalkor an deni. | Acknowledge → Inform | Declined | Declined |

## volume-02-scene-15

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I forgot my coins at home. | Kavelzhiraen I I-ka shena an teremil. | Inform | Match | Declined |
| 2 | The berries will be here this evening. | Nor-rinaen vilor an deni nor kilveth. | Inform | Declined | Declined |
| 3 | Will the berries be here until evening? | Ra nor-rinaen vilor an deni varnor kilveth? | Ask | Match | Declined |
| 4 | Yes. Go home. | Lia. Va min Ya an teremil. | Inform → Direct | Declined | Declined |
| 5 | I'll come here again. | Nor-min I an deni wek'aen. | Commit | Match | Declined |

## volume-03-scene-25

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I'll go to the village before the market. | Nor-min I an theren shalnor evan. | Commit | Match | Declined |
| 2 | The market is nearer than the village. | Rinaen evan nevu ther theren. | Inform | Match | Match |
| 3 | I'll carry this toolkit to the village before noon. | Nor-vekaen I karvek deni an theren shalnor kinnlin. | Commit | Declined | Declined |
| 4 | I see. I'll hand you this toolkit. | Lia'ser. Nor-shan I karvek deni an Ya. | Acknowledge → Commit | Declined | Declined |
| 5 | Good. I'll go to the market after the village. | Elan. Nor-min I an evan vethnor theren. | Commit | Declined | Declined |

## volume-01-scene-19

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I see a bird. | Shalaen I eshlin. | Inform | Match | Declined |
| 2 | Where is it? | Ra rinaen eshlin lo? | Ask | Declined | Declined |
| 3 | At the window. | An shalshan. | Inform | Match | Declined |
| 4 | I see it now. | Shalaen I eshlin an nor-ka. | Inform | Declined | Declined |
| 5 | It flew away. | Tha-eshvaraen eshlin. | Inform | Declined | Declined |

## volume-03-scene-10

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | There is enough bread. | Rinaen morlak worlian. | Inform | Declined | Declined |
| 2 | Two friends are outside. | Rinaen del serin an thalor. | Inform | Match | Declined |
| 3 | Really? Are they hungry? | Lialor'ka? Ra rinaen Lalin emilrav? | Clarify → Ask | Declined | Declined |
| 4 | Yes. There is little bread here. | Lia. Rinaen felin morlak an deni. | Inform | Declined | Declined |
| 5 | I see. I'll give my bread. | Lia'ser. Nor-talaen I I-ka morlak. | Acknowledge → Commit | Declined | Declined |

## volume-01-scene-29

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | I've forgotten the word. What is it? | Kavelzhiraen I kel. Ra rinaen kel mu? | Inform → Ask | Declined | Declined |
| 2 | Friend. | Ser. | Inform | Match | Match |
| 3 | Friend! I remember now. | Ser! Velzhiraen I an nor-ka. | Acknowledge | Declined | Declined |
| 4 | I'm your friend. | Rinaen I Ya-ka ser. | Inform | Match | Other |

## volume-02-scene-22

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Put the cooking pot on the floor. | Va dor Ya krezvek an morlpral. | Direct | Match | Declined |
| 2 | On the fire? | An krez? | Clarify | Match | Declined |
| 3 | No. On the floor. Don't put the pot on the fire. | Ka. An morlpral. Va ver dor Ya krezvek an krez. | Correct → Direct | Declined | Declined |
| 4 | Here? | An deni? | Clarify | Match | Declined |
| 5 | Yes. Here. | Lia. An deni. | Inform | Declined | Declined |

## volume-02-scene-28

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Did you hear me? | Ra tha-aenaen Ya I? | Ask | Match | Declined |
| 2 | No. I didn't hear you. | Ka. Ver tha-aenaen I Ya. | Inform | Declined | Declined |
| 3 | I was worried. I misunderstood you. | Tha-rethaen I. Tha-rethnemaen I Ya. | Inform | Declined | Declined |
| 4 | I see. Say it again. | Lia'ser. Va kel Ya wek'aen. | Acknowledge → Direct | Declined | Declined |
| 5 | Will you go with me? | Ra var Ya ser I? | Invite | Match | Other |
| 6 | Of course. | Lialor. | Accept | Match | Declined |

## volume-02-scene-29

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Shall we talk outside? | Ra kel Inko thalor? | Propose | Match | Declined |
| 2 | Is there a problem? | Ra rinaen belreth? | Ask | Declined | Declined |
| 3 | No. The child is sleeping. | Ka. Vethoraenal felka. | Inform | Declined | Declined |
| 4 | I see. Lead me. | Lia'ser. Va noraen Ya I. | Acknowledge → Direct | Declined | Declined |

## volume-03-scene-02

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | This chest is empty. Did you forget the bread? | Rinaen xarvek deni zun. Ra kavelzhiraen Ya morlak? | Inform → Ask | Declined | Declined |
| 2 | No. Meva will put wheat in this one. | Ka. Nor-dor Meva saren an deni. | Correct | Declined | Declined |
| 3 | Shall I put the bread in that chest by you? | Ra dor I morlak an xarvek denya? | Offer | Declined | Declined |
| 4 | Yes. Don't put bread in this one. | Lia. Va ver dor Ya morlak an deni. | Accept → Direct | Declined | Declined |
| 5 | Got it. This one will stay empty. | Lia'ser. Nor-varan deni zun. | Acknowledge → Inform | Declined | Declined |

## volume-03-scene-03

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | There are six tools here. We said five. | Rinaen senar karmekin an deni. Tha-aen Inko peth. | Inform | Declined | Declined |
| 2 | I put this hammer here. | Tha-dor I kareth deni an deni. | Inform | Declined | Declined |
| 3 | Will you carry the hammer? | Ra vekaen Ya kareth? | Request | Match | Other |
| 4 | All right. Take the five tools. | Lia'ser. Va talaen Ya peth karmekin. | Accept → Direct | Declined | Declined |
| 5 | Yes. My hands are full now. | Lia. Rinaen I-ka korinin woreth an nor-ka. | Inform | Declined | Declined |

## volume-03-scene-11

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | The rope is six handspans long. | Rinaen zhirin senar korineth. | Inform | Match | Declined |
| 2 | No. Six strides. | Ka. Senar shar. | Correct | Declined | Declined |
| 3 | You said handspans. | Tha-aen Ya korineth. | Clarify | Match | Declined |
| 4 | You're right. I said handspans. | Lia'ser. Tha-aen I korineth. | Acknowledge | Declined | Declined |
| 5 | Pass me that rope by you. We'll measure again. | Va shan Ya zhirin denya. Nor-shen Inko wek'aen. | Direct → Commit | Declined | Declined |

## volume-03-scene-13

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | Five measures of grain, Meva. | Peth shen morlak, Meva. | Inform | Match | Declined |
| 2 | Five coins? | Peth shena? | Clarify | Match | Declined |
| 3 | No. Measures of grain. The coins are in the chest. | Ka. Shen morlak. Rinaen shena an xarvek. | Correct | Declined | Declined |
| 4 | Got it. I almost took the coins. | Lia'ser. Talaen I shena felath. | Acknowledge | Declined | Declined |
| 5 | Yes. Take five measures of grain. | Lia. Va talaen Ya peth shen morlak. | Accept → Direct | Declined | Declined |

## volume-03-scene-15

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | The shelf is three handspans from the door. | Rinaen eshpral tren korineth thal vorkor. | Inform | Match | Declined |
| 2 | I measured from the table. | Tha-shen I thal pralor. | Inform | Match | Declined |
| 3 | Did I say door? | Tha-aen I vorkor? | Clarify | Match | Declined |
| 4 | No. | Ka. | Inform | Match | Match |
| 5 | Right. Pass the ruler. We'll measure from the door. | Lia'ser. Va shan Ya shenzhir. Nor-shen Inko thal vorkor. | Acknowledge → Direct → Commit | Declined | Declined |

## volume-03-scene-18

| Turn | English | Celan | Reading | App | Without scenes |
|---|---|---|---|---|---|
| 1 | This rope is small. | Rinaen zhirin deni feleth. | Inform | Declined | Declined |
| 2 | Look at that rope over there. | Va shalaen Ya zhirin denla. | Direct | Declined | Declined |
| 3 | The one by you? | Denya? | Clarify | Match | Declined |
| 4 | No. That one yonder, behind the table. | Ka. Denla, vethvar pralor. | Correct | Declined | Declined |
| 5 | Got it. Pass me that rope over there. | Lia'ser. Va shan Ya zhirin denla an I. | Acknowledge → Direct | Declined | Declined |
