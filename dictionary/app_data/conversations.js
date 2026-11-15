/* Written text: each recording volume's CELAN_AND_ENGLISH.md.
   Turn boundaries follow pauses in each existing recording. See CONVERSATIONS.md.
   These are approximate turn timings, not word alignments. */
window.CELAN_CONVERSATION_CATEGORIES = [
  { id: "people-connection", title: "People and connection", description: "Meet someone, talk about family, show respect, and share a friendly moment." },
  { id: "everyday-needs", title: "Everyday needs", description: "Talk about food, clothing, weather, and the things you need each day." },
  { id: "asking-help", title: "Asking for help", description: "Borrow something, ask for a hand, and work together." },
  { id: "plans-invitations", title: "Plans and invitations", description: "Invite someone, find a time, and adjust a plan together." },
  { id: "things-places", title: "Finding things and places", description: "Find what you need and understand how to get there." },
  { id: "amounts-sharing", title: "Amounts and sharing", description: "Count, measure, and work out how much there is to share." },
  { id: "clarifying-correcting", title: "Clarifying and correcting", description: "Ask again, clear up a misunderstanding, and make your meaning understood." }
];
window.CELAN_CONVERSATIONS = [
  {
    id: "volume-01-scene-01", categoryId: "people-connection", title: "Your name",
    focus: "Greetings and names", goal: "Greet someone and exchange names.",
    situation: "Nara and Toren meet for the first time.",
    audioPath: "conversations/volume_01/scene_01_take_01.mp3", duration: 10.187755102040816,
    turns: [
      { speaker: "Toren", start: 0, end: 2.67, celan: "Zhilva. Ra aen Ya kelrin-ya?", english: "Hello. Will you tell me your name?" },
      { speaker: "Nara", start: 2.67, end: 5.25, celan: "Aen I kelrin-ian: Nara.", english: "I'm Nara." },
      { speaker: "Toren", start: 5.25, end: 8.77, celan: "Nara? Aen I kelrin-ian: Toren.", english: "Nara? I'm Toren." },
      { speaker: "Nara", start: 8.77, end: 10.187755102040816, celan: "Zhilva, Toren.", english: "Hello, Toren." }
    ]
  },
  {
    id: "volume-01-scene-02", categoryId: "people-connection", title: "My sister",
    focus: "Family and introductions", goal: "Ask about a family relationship and ask to speak with someone.",
    situation: "Toren sees Nara with another person and asks who she is.",
    audioPath: "conversations/volume_01/scene_02_take_01.mp3", duration: 8.437551020408163,
    turns: [
      { speaker: "Toren", start: 0, end: 2.39, celan: "Ra rinaen La Ya-ka serilin?", english: "Is she your sister?" },
      { speaker: "Nara", start: 2.39, end: 4.85, celan: "Lia. Rinaen La I-ka serilin.", english: "Yes. She's my sister." },
      { speaker: "Toren", start: 4.85, end: 6.56, celan: "Ra aen I ser La?", english: "May I speak with her?" },
      { speaker: "Nara", start: 6.56, end: 8.437551020408163, celan: "Lia. Va aen Ya ser La.", english: "Yes. Go and speak with her." }
    ]
  },
  {
    id: "volume-01-scene-03", categoryId: "people-connection", title: "The teacher",
    focus: "Respectful address", goal: "Greet a teacher respectfully and ask permission.",
    situation: "Nara greets an elder teacher and asks to use the writing slate.",
    audioPath: "conversations/volume_01/scene_03_take_01.mp3", duration: 9.482448979591837,
    turns: [
      { speaker: "Nara", start: 0, end: 1.55, celan: "Zhilva, Liorinen.", english: "Hello, honored teacher." },
      { speaker: "Liorin", start: 1.55, end: 2.93, celan: "Zhilva, Nara.", english: "Hello, Nara." },
      { speaker: "Nara", start: 2.93, end: 5.77, celan: "Ra keldoraen I kelrin-ian an kelpral?", english: "May I write my name on the slate?" },
      { speaker: "Liorin", start: 5.77, end: 7.49, celan: "Lia. Va keldoraen Ya.", english: "Yes. Write it." },
      { speaker: "Nara", start: 7.49, end: 9.482448979591837, celan: "Keldoraen I kelrin-ian.", english: "I'm writing my name." }
    ]
  },
  {
    id: "volume-01-scene-16", categoryId: "people-connection", title: "This one is for you",
    focus: "Giving and receiving", goal: "Offer a gift and make clear who it is for.",
    situation: "Toren mistakes a flower Nara is offering for a gift to someone else.",
    audioPath: "conversations/volume_01/scene_16_take_01.mp3", duration: 7.627755102040816,
    turns: [
      { speaker: "Toren", start: 0, end: 2.71, celan: "Ra tal Ya zhaelin an I-ka serilin?", english: "Are you giving the flower to my sister?" },
      { speaker: "Nara", start: 2.71, end: 4.95, celan: "Ka. Tal I zhaelin an Ya.", english: "No. I'm giving it to you." },
      { speaker: "Toren", start: 4.95, end: 5.98, celan: "An I?", english: "To me?" },
      { speaker: "Nara", start: 5.98, end: 7.627755102040816, celan: "Lia. An Ya.", english: "Yes. To you." }
    ]
  },
  {
    id: "volume-01-scene-30", categoryId: "people-connection", title: "A song before good night",
    focus: "Company and farewells", goal: "Greet a friend in the evening, invite them to sing, and say good night.",
    situation: "The two friends end an evening by singing together.",
    audioPath: "conversations/volume_01/scene_30_take_02.wav", duration: 12.434285714285714,
    turns: [
      { speaker: "Toren", start: 0, end: 1.69, celan: "Tlosen, Nara.", english: "Good evening, Nara." },
      { speaker: "Nara", start: 1.69, end: 4.75, celan: "Tlosen. Ra aenthaelaen Ya aenthael?", english: "Good evening. Are you singing?" },
      { speaker: "Toren", start: 4.75, end: 7.32, celan: "Lia. Ra aenthaelaen Ya ser I?", english: "Yes. Will you sing with me?" },
      { speaker: "Nara", start: 7.32, end: 9.68, celan: "Lia. Aenthaelaen Inko.", english: "Yes. We'll sing together." },
      { speaker: "Toren", start: 9.68, end: 11.37, celan: "Jexhaer, Ser.", english: "Good night, friend." },
      { speaker: "Nara", start: 11.37, end: 12.434285714285714, celan: "Jexhaer.", english: "Good night." }
    ]
  },
  {
    "id": "volume-01-scene-04",
    "categoryId": "everyday-needs",
    "title": "The blue tunic",
    "focus": "Clothing and colours",
    "goal": "Ask which tunic belongs to someone and pass the right one.",
    "situation": "Nara holds up the wrong garment while helping Toren get ready.",
    "audioPath": "conversations/volume_01/scene_04_take_01.mp3",
    "duration": 11.650612244897959,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.29,
        "celan": "Ra rinaen belkor deni Ya-ka?",
        "english": "Is this your tunic?"
      },
      {
        "speaker": "Toren",
        "start": 2.29,
        "end": 5.12,
        "celan": "Ka. Rinaen I-ka belkor Lunor.",
        "english": "No. Mine is blue."
      },
      {
        "speaker": "Nara",
        "start": 5.12,
        "end": 7.25,
        "celan": "Ra rinaen belkor denya Ya-ka?",
        "english": "Is that one yours?"
      },
      {
        "speaker": "Toren",
        "start": 7.25,
        "end": 9.87,
        "celan": "Lia. Va shan Ya belkor denya an I.",
        "english": "Yes. Pass me that tunic."
      },
      {
        "speaker": "Nara",
        "start": 9.87,
        "end": 11.650612244897959,
        "celan": "Shan I belkor an Ya.",
        "english": "Here you go."
      }
    ]
  },
  {
    "id": "volume-01-scene-05",
    "categoryId": "everyday-needs",
    "title": "A coat for the cold",
    "focus": "Cold weather and clothing",
    "goal": "Explain that you need a coat and offer one to a friend.",
    "situation": "Nara has left a coat at home. Toren offers one.",
    "audioPath": "conversations/volume_01/scene_05_take_01.mp3",
    "duration": 14.36734693877551,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.06,
        "celan": "Rinaen kinnmor veleth.",
        "english": "It's a cold morning."
      },
      {
        "speaker": "Toren",
        "start": 2.06,
        "end": 4.99,
        "celan": "Ra belxaraen Ya velbelxar?",
        "english": "Are you wearing a coat?"
      },
      {
        "speaker": "Nara",
        "start": 4.99,
        "end": 8.04,
        "celan": "Ka. Rinaen I-ka velbelxar an teremil.",
        "english": "No. My coat is at home."
      },
      {
        "speaker": "Toren",
        "start": 8.04,
        "end": 10.74,
        "celan": "Va talaen Ya I-ka velbelxar.",
        "english": "Take my coat."
      },
      {
        "speaker": "Nara",
        "start": 10.74,
        "end": 12.44,
        "celan": "Ra rinaen Ya veleth?",
        "english": "Are you cold?"
      },
      {
        "speaker": "Toren",
        "start": 12.44,
        "end": 14.36734693877551,
        "celan": "Ka. Rinaen I feneth.",
        "english": "No. I'm warm."
      }
    ]
  },
  {
    "id": "volume-01-scene-06",
    "categoryId": "everyday-needs",
    "title": "The blue glove",
    "focus": "Clothing and belongings",
    "goal": "Use colours to work out whose glove is whose.",
    "situation": "Toren helps Nara sort out whose glove is whose.",
    "audioPath": "conversations/volume_01/scene_06_take_01.mp3",
    "duration": 11.650612244897959,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.56,
        "celan": "Ra rinaen korinxar deni Ya-ka?",
        "english": "Is this your glove?"
      },
      {
        "speaker": "Toren",
        "start": 2.56,
        "end": 5.69,
        "celan": "Ka. Rinaen I-ka korinxar Krelek.",
        "english": "No. Mine is red."
      },
      {
        "speaker": "Nara",
        "start": 5.69,
        "end": 7.96,
        "celan": "Rinaen korinxar deni Lunor.",
        "english": "This one is blue."
      },
      {
        "speaker": "Toren",
        "start": 7.96,
        "end": 10.48,
        "celan": "Lia. Rinaen korinxar deni Ya-ka.",
        "english": "Right. This one is yours."
      },
      {
        "speaker": "Nara",
        "start": 10.48,
        "end": 11.650612244897959,
        "celan": "Lia'ser.",
        "english": "Got it."
      }
    ]
  },
  {
    "id": "volume-01-scene-07",
    "categoryId": "everyday-needs",
    "title": "The wet shirt",
    "focus": "Washing and getting dressed",
    "goal": "Ask whether clothing is dry and offer a spare shirt.",
    "situation": "Nara's shirt is still wet after washing. Toren offers another.",
    "audioPath": "conversations/volume_01/scene_07_take_01.mp3",
    "duration": 11.96408163265306,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.86,
        "celan": "Drenselaen I belkor.",
        "english": "I washed the shirt."
      },
      {
        "speaker": "Toren",
        "start": 1.86,
        "end": 4.29,
        "celan": "Ra rinaen belkor kadreneth?",
        "english": "Is it dry?"
      },
      {
        "speaker": "Nara",
        "start": 4.29,
        "end": 6.73,
        "celan": "Ka. Rinaen belkor dreneth.",
        "english": "No. It's wet."
      },
      {
        "speaker": "Toren",
        "start": 6.73,
        "end": 9.15,
        "celan": "Va talaen Ya I-ka belkor.",
        "english": "Take my shirt."
      },
      {
        "speaker": "Nara",
        "start": 9.15,
        "end": 11.96408163265306,
        "celan": "Lia. Nor-belxaraen I Ya-ka belkor.",
        "english": "Yes. I'll wear yours."
      }
    ]
  },
  {
    "id": "volume-01-scene-20",
    "categoryId": "everyday-needs",
    "title": "The wind and the window",
    "focus": "Weather and comfort",
    "goal": "Notice a cold wind and ask someone to close the window.",
    "situation": "A cold wind comes through the open window.",
    "audioPath": "conversations/volume_01/scene_20_take_01.mp3",
    "duration": 6.922448979591837,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 1.58,
        "celan": "Aenaen I eshlor.",
        "english": "I hear the wind."
      },
      {
        "speaker": "Nara",
        "start": 1.58,
        "end": 3.4,
        "celan": "Rinaen eshlor veleth.",
        "english": "It's a cold wind."
      },
      {
        "speaker": "Toren",
        "start": 3.4,
        "end": 5.26,
        "celan": "Va xaraen Ya shalshan.",
        "english": "Close the window."
      },
      {
        "speaker": "Nara",
        "start": 5.26,
        "end": 6.922448979591837,
        "celan": "Xaraen I shalshan.",
        "english": "I'll close it."
      }
    ]
  },
  {
    "id": "volume-01-scene-22",
    "categoryId": "everyday-needs",
    "title": "Wood for the hearth",
    "focus": "Keeping warm",
    "goal": "Check whether there is enough firewood and offer to carry more.",
    "situation": "They check their wood before the hearth goes cold.",
    "audioPath": "conversations/volume_01/scene_22_take_01.mp3",
    "duration": 8.82938775510204,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.7,
        "celan": "Ra rinaen zem worlian an krezor?",
        "english": "Is there enough wood at the hearth?"
      },
      {
        "speaker": "Toren",
        "start": 2.7,
        "end": 4.7,
        "celan": "Ka. Rinaen felin zem.",
        "english": "No. There's only a little wood."
      },
      {
        "speaker": "Nara",
        "start": 4.7,
        "end": 6.97,
        "celan": "Nor-vekaen I zem an krezor.",
        "english": "I'll carry wood to the hearth."
      },
      {
        "speaker": "Toren",
        "start": 6.97,
        "end": 8.82938775510204,
        "celan": "Vael vekaen Inko zem.",
        "english": "Let's carry it together."
      }
    ]
  },
  {
    "id": "volume-01-scene-24",
    "categoryId": "everyday-needs",
    "title": "The hot tea",
    "focus": "Drinks and temperature",
    "goal": "Offer tea, describe its temperature, and wait for it to cool.",
    "situation": "Nara receives tea that needs a moment to cool.",
    "audioPath": "conversations/volume_01/scene_24_take_01.mp3",
    "duration": 9.482448979591837,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 1.96,
        "celan": "Tal I phelmorin an Ya.",
        "english": "Here's your tea."
      },
      {
        "speaker": "Nara",
        "start": 1.96,
        "end": 4.66,
        "celan": "Rinaen phelmorin feneth.",
        "english": "It's hot."
      },
      {
        "speaker": "Toren",
        "start": 4.66,
        "end": 6.58,
        "celan": "Va dar Ya nor aenor.",
        "english": "Wait a moment."
      },
      {
        "speaker": "Nara",
        "start": 6.58,
        "end": 9.482448979591837,
        "celan": "Nolaen I phelmorin. Rinaen vaareth.",
        "english": "It smells good."
      }
    ]
  },
  {
    "id": "volume-01-scene-25",
    "categoryId": "everyday-needs",
    "title": "Taste it again",
    "focus": "Food and seasoning",
    "goal": "Taste food, suggest seasoning, and check the result.",
    "situation": "The stew needs a little seasoning, and Nara checks it twice.",
    "audioPath": "conversations/volume_01/scene_25_take_01.mp3",
    "duration": 13.479183673469388,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 3.76,
        "celan": "Jelaen I jorvak. Ver rinaen jorvak vaareth.",
        "english": "I'm tasting the stew. It isn't good."
      },
      {
        "speaker": "Toren",
        "start": 3.76,
        "end": 6.22,
        "celan": "Va dor Ya belmor an jorvak.",
        "english": "Add the root spice."
      },
      {
        "speaker": "Nara",
        "start": 6.22,
        "end": 9.69,
        "celan": "Dor I belmor an jorvak. Jelaen I wek'aen.",
        "english": "I'll add it and taste again."
      },
      {
        "speaker": "Toren",
        "start": 9.69,
        "end": 11.41,
        "celan": "Ra rinaen vaareth?",
        "english": "Is it good now?"
      },
      {
        "speaker": "Nara",
        "start": 11.41,
        "end": 13.479183673469388,
        "celan": "Lia. Rinaen vaareth.",
        "english": "Yes. It's good."
      }
    ]
  },
  {
    "id": "volume-01-scene-23",
    "categoryId": "asking-help",
    "title": "Two jobs in the kitchen",
    "focus": "Sharing kitchen tasks",
    "goal": "Offer help with a meal and divide the tasks.",
    "situation": "Nara gives Toren a different job while preparing a meal.",
    "audioPath": "conversations/volume_01/scene_23_take_01.mp3",
    "duration": 9.717551020408163,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.94,
        "celan": "Pelaen I teravin.",
        "english": "I'm cutting root vegetables."
      },
      {
        "speaker": "Toren",
        "start": 1.94,
        "end": 3.55,
        "celan": "Ra mbaen I Ya?",
        "english": "Can I help?"
      },
      {
        "speaker": "Nara",
        "start": 3.55,
        "end": 5.79,
        "celan": "Lia. Va drenselaen Ya fennil.",
        "english": "Yes. Wash the herbs."
      },
      {
        "speaker": "Toren",
        "start": 5.79,
        "end": 7.56,
        "celan": "Drenselaen I fennil.",
        "english": "I'm washing the herbs."
      },
      {
        "speaker": "Nara",
        "start": 7.56,
        "end": 9.717551020408163,
        "celan": "Nor-emilpralaen Inko.",
        "english": "Then we'll cook together."
      }
    ]
  },
  {
    "id": "volume-02-scene-08",
    "categoryId": "asking-help",
    "title": "The awl",
    "focus": "Borrowing a tool",
    "goal": "Ask permission to borrow an awl and agree where to use it.",
    "situation": "Toren asks to borrow Nara's awl.",
    "audioPath": "conversations/volume_02/scene_08_vernacular_take_01.mp3",
    "duration": 8.986122448979591,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.51,
        "celan": "Ra talaen I Ya-ka pelkorin?",
        "english": "May I take your awl?"
      },
      {
        "speaker": "Nara",
        "start": 2.51,
        "end": 4.74,
        "celan": "Ra rinaen mekrask an deni?",
        "english": "Is the leather here?"
      },
      {
        "speaker": "Toren",
        "start": 4.74,
        "end": 6.44,
        "celan": "Lia. Tek nor aenor.",
        "english": "Yes. Just for a moment."
      },
      {
        "speaker": "Nara",
        "start": 6.44,
        "end": 8.986122448979591,
        "celan": "Lia'ser. Va varan Ya an deni.",
        "english": "All right. Stay here."
      }
    ]
  },
  {
    "id": "volume-02-scene-09",
    "categoryId": "asking-help",
    "title": "The heavy end",
    "focus": "Moving something heavy",
    "goal": "Ask for a hand with a heavy object and decide where to put it.",
    "situation": "Nara and Toren move a heavy object.",
    "audioPath": "conversations/volume_02/scene_09_vernacular_take_01.mp3",
    "duration": 12.199183673469388,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.17,
        "celan": "Va mbaen Ya I an deni.",
        "english": "Help me here."
      },
      {
        "speaker": "Toren",
        "start": 2.17,
        "end": 4.58,
        "celan": "Rinaen deni maganeth.",
        "english": "This is heavy."
      },
      {
        "speaker": "Nara",
        "start": 4.58,
        "end": 6.64,
        "celan": "Rinaen deni feleth.",
        "english": "This is small."
      },
      {
        "speaker": "Toren",
        "start": 6.64,
        "end": 8.84,
        "celan": "Feleth, thalka maganeth.",
        "english": "Small, but heavy."
      },
      {
        "speaker": "Nara",
        "start": 8.84,
        "end": 12.199183673469388,
        "celan": "Lia'ser. Va dor Ya deni an morlpral.",
        "english": "Right. Put this on the floor."
      }
    ]
  },
  {
    "id": "volume-02-scene-10",
    "categoryId": "asking-help",
    "title": "Bring the bowls here",
    "focus": "Sharing the work",
    "goal": "Offer to wash bowls, ask someone to carry them, and clarify where they go.",
    "situation": "Nara and Toren share the work of washing and carrying bowls.",
    "audioPath": "conversations/volume_02/scene_10_vernacular_take_01.mp3",
    "duration": 14.36734693877551,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.35,
        "celan": "Ra mbaen Ya I ser drenvor?",
        "english": "Will you help me with the bowls?"
      },
      {
        "speaker": "Nara",
        "start": 2.35,
        "end": 7.16,
        "celan": "Drenselaen I drenvor lianeth. Ra vekaen Ya drenvor lianeth?",
        "english": "I can wash the bowls. Can you carry the bowls?"
      },
      {
        "speaker": "Toren",
        "start": 7.16,
        "end": 9.88,
        "celan": "Lia. Nor-vekaen I drenvor an dren.",
        "english": "Yes. I'll carry the bowls to the water."
      },
      {
        "speaker": "Nara",
        "start": 9.88,
        "end": 12.8,
        "celan": "Lia'ser. Va dor Ya drenvor an deni.",
        "english": "All right. Put the bowls here."
      },
      {
        "speaker": "Toren",
        "start": 12.8,
        "end": 13.46,
        "celan": "Deni?",
        "english": "Here?"
      },
      {
        "speaker": "Nara",
        "start": 13.46,
        "end": 14.36734693877551,
        "celan": "Lia.",
        "english": "Yes."
      }
    ]
  },
  {
    "id": "volume-02-scene-24",
    "categoryId": "asking-help",
    "title": "The chair",
    "focus": "Asking for a repair",
    "goal": "Describe an unstable chair and ask someone to repair it.",
    "situation": "Nara asks Toren to repair a chair that moves when someone sits.",
    "audioPath": "conversations/volume_02/scene_24_vernacular_take_01.mp3",
    "duration": 11.885714285714286,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.57,
        "celan": "Var nethor sernor nethaen I.",
        "english": "The chair moves when I sit."
      },
      {
        "speaker": "Toren",
        "start": 2.57,
        "end": 5.63,
        "celan": "Va ver nethaen Ya an deni wek'aen.",
        "english": "Don't sit there again."
      },
      {
        "speaker": "Nara",
        "start": 5.63,
        "end": 7.49,
        "celan": "Ra zhaelpralaen Ya nethor?",
        "english": "Will you repair the chair?"
      },
      {
        "speaker": "Toren",
        "start": 7.49,
        "end": 10.1,
        "celan": "Lia. Va dar Ya. Nor-zhaelpralaen I nethor.",
        "english": "Yes. Wait. I'll repair the chair."
      },
      {
        "speaker": "Nara",
        "start": 10.1,
        "end": 11.885714285714286,
        "celan": "Lia'ser. Moraen I.",
        "english": "All right. I'll stand."
      }
    ]
  },
  {
    "id": "volume-02-scene-25",
    "categoryId": "asking-help",
    "title": "The door",
    "focus": "Solving a problem together",
    "goal": "Ask for help opening a stuck door and discuss repairing it.",
    "situation": "Nara and Toren try to open a stuck door.",
    "audioPath": "conversations/volume_02/scene_25_vernacular_take_01.mp3",
    "duration": 13.949387755102041,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 1.87,
        "celan": "Ra kaxaraen Ya vorkor?",
        "english": "Can you open the door?"
      },
      {
        "speaker": "Nara",
        "start": 1.87,
        "end": 6.16,
        "celan": "Tha-kaxaraen vorkor. An nor-ka ver kaxaraen vorkor.",
        "english": "The door opened earlier. Now it doesn't open."
      },
      {
        "speaker": "Toren",
        "start": 6.16,
        "end": 9.08,
        "celan": "Ra zhaelpralaen Inko vorkor nor kilveth?",
        "english": "Shall we repair the door this evening?"
      },
      {
        "speaker": "Nara",
        "start": 9.08,
        "end": 11.4,
        "celan": "Ra siv Inko wek'aen an nor-ka?",
        "english": "Shall we try again now?"
      },
      {
        "speaker": "Toren",
        "start": 11.4,
        "end": 13.949387755102041,
        "celan": "Elan. Va shan Ya karvek.",
        "english": "Well. Pass the toolkit."
      }
    ]
  },
  {
    "id": "volume-01-scene-12",
    "categoryId": "plans-invitations",
    "title": "Learn the song",
    "focus": "An invitation to sing",
    "goal": "Invite someone to sing and give them a chance to listen first.",
    "situation": "Toren invites Nara to sing, then gives Nara a chance to listen first.",
    "audioPath": "conversations/volume_01/scene_12_take_01.mp3",
    "duration": 9.404081632653062,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.27,
        "celan": "Ra aenthaelaen Ya ser I?",
        "english": "Will you sing with me?"
      },
      {
        "speaker": "Nara",
        "start": 2.27,
        "end": 5.2,
        "celan": "Ka. Ver varin I aenthael.",
        "english": "I don't know the song."
      },
      {
        "speaker": "Toren",
        "start": 5.2,
        "end": 6.92,
        "celan": "Va aenaen Ya I.",
        "english": "Listen to me."
      },
      {
        "speaker": "Nara",
        "start": 6.92,
        "end": 9.404081632653062,
        "celan": "Lia. Nor-aenthaelaen I ser Ya.",
        "english": "All right. Then I'll sing with you."
      }
    ]
  },
  {
    "id": "volume-01-scene-13",
    "categoryId": "plans-invitations",
    "title": "Dance or play?",
    "focus": "Suggesting another activity",
    "goal": "Offer an activity, accept a refusal, and suggest an alternative.",
    "situation": "Nara suggests dancing. Toren has another idea.",
    "audioPath": "conversations/volume_01/scene_13_take_01.mp3",
    "duration": 6.844081632653062,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.58,
        "celan": "Ra thaelaen Ya ser I?",
        "english": "Will you dance with me?"
      },
      {
        "speaker": "Toren",
        "start": 1.58,
        "end": 3.2,
        "celan": "Ka. Ver thaelaen I.",
        "english": "No. I don't dance."
      },
      {
        "speaker": "Nara",
        "start": 3.2,
        "end": 5.0,
        "celan": "Ra dovaen Ya ser I?",
        "english": "Will you play with me?"
      },
      {
        "speaker": "Toren",
        "start": 5.0,
        "end": 6.844081632653062,
        "celan": "Lia. Vael dovaen Inko.",
        "english": "Yes. Let's play together."
      }
    ]
  },
  {
    "id": "volume-01-scene-14",
    "categoryId": "plans-invitations",
    "title": "Who will win?",
    "focus": "A playful invitation",
    "goal": "Invite someone to play and exchange a little friendly teasing.",
    "situation": "A playful argument starts before the game does.",
    "audioPath": "conversations/volume_01/scene_14_take_01.mp3",
    "duration": 10.187755102040816,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.13,
        "celan": "Ra dovaen Inko dovath?",
        "english": "Shall we play a game?"
      },
      {
        "speaker": "Nara",
        "start": 2.13,
        "end": 4.11,
        "celan": "Lia. Nor-shalnakaen I.",
        "english": "Yes. I'll win."
      },
      {
        "speaker": "Toren",
        "start": 4.11,
        "end": 6.17,
        "celan": "Ka. Nor-shalnakaen I.",
        "english": "No. I'll win."
      },
      {
        "speaker": "Nara",
        "start": 6.17,
        "end": 8.04,
        "celan": "Dovkelaen I Ya.",
        "english": "I'm teasing you."
      },
      {
        "speaker": "Toren",
        "start": 8.04,
        "end": 10.187755102040816,
        "celan": "Lia'ser. Vael dovaen Inko.",
        "english": "All right. Let's play."
      }
    ]
  },
  {
    "id": "volume-02-scene-02",
    "categoryId": "plans-invitations",
    "title": "Coming along",
    "focus": "Inviting someone along",
    "goal": "Invite someone to the market and talk about what you need.",
    "situation": "Nara invites Toren to the market, and they discuss what to buy.",
    "audioPath": "conversations/volume_02/scene_02_vernacular_take_01.mp3",
    "duration": 9.325714285714286,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.71,
        "celan": "Nor-min I an evan. Ra min Ya ser I?",
        "english": "I'll go to the market. Coming with me?"
      },
      {
        "speaker": "Toren",
        "start": 2.71,
        "end": 3.73,
        "celan": "Morlak?",
        "english": "Bread?"
      },
      {
        "speaker": "Nara",
        "start": 3.73,
        "end": 4.53,
        "celan": "Zhir.",
        "english": "Thread."
      },
      {
        "speaker": "Toren",
        "start": 4.53,
        "end": 5.86,
        "celan": "Ser morlak.",
        "english": "And bread."
      },
      {
        "speaker": "Nara",
        "start": 5.86,
        "end": 7.54,
        "celan": "Dovkelaen Ya I.",
        "english": "You're teasing me."
      },
      {
        "speaker": "Toren",
        "start": 7.54,
        "end": 9.325714285714286,
        "celan": "Ka. Rinaen I emilrav.",
        "english": "No. I'm hungry."
      }
    ]
  },
  {
    "id": "volume-02-scene-03",
    "categoryId": "plans-invitations",
    "title": "Not this afternoon",
    "focus": "Finding another time",
    "goal": "Decline a proposed time and offer an alternative.",
    "situation": "Nara asks for help in the afternoon; Toren suggests the evening instead.",
    "audioPath": "conversations/volume_02/scene_03_vernacular_take_01.mp3",
    "duration": 9.404081632653062,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.39,
        "celan": "Ra mbaen Ya I nor kilvthal?",
        "english": "Will you help me this afternoon?"
      },
      {
        "speaker": "Toren",
        "start": 2.39,
        "end": 4.68,
        "celan": "Ka. Min I an teremil belshara.",
        "english": "No. I must head home."
      },
      {
        "speaker": "Nara",
        "start": 4.68,
        "end": 6.0,
        "celan": "Tek nor aenor?",
        "english": "Just for a moment?"
      },
      {
        "speaker": "Toren",
        "start": 6.0,
        "end": 8.1,
        "celan": "Ra mbaen I Ya nor kilveth?",
        "english": "Shall I help you this evening?"
      },
      {
        "speaker": "Nara",
        "start": 8.1,
        "end": 9.404081632653062,
        "celan": "Lialor.",
        "english": "Certainly."
      }
    ]
  },
  {
    "id": "volume-02-scene-04",
    "categoryId": "plans-invitations",
    "title": "A better time",
    "focus": "Leaving a plan open",
    "goal": "Suggest a time, respond to the weather, and leave a plan open.",
    "situation": "Nara and Toren discuss when to go to the market while it is raining.",
    "audioPath": "conversations/volume_02/scene_04_vernacular_take_01.mp3",
    "duration": 12.120816326530612,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.35,
        "celan": "Ra min Inko an evan nor kinnlin?",
        "english": "Shall we two go to the market at noon?"
      },
      {
        "speaker": "Nara",
        "start": 2.35,
        "end": 4.02,
        "celan": "Rinaen drenalor.",
        "english": "It's raining."
      },
      {
        "speaker": "Toren",
        "start": 4.02,
        "end": 6.8,
        "celan": "Lia'ser. Ra min Inko nor kilvthal?",
        "english": "Right. Shall we go this afternoon?"
      },
      {
        "speaker": "Nara",
        "start": 6.8,
        "end": 9.29,
        "celan": "Rethlian. Dar Inko.",
        "english": "Maybe. Let's wait."
      },
      {
        "speaker": "Toren",
        "start": 9.29,
        "end": 12.120816326530612,
        "celan": "Lia. Va aen Ya I nor kilvthal.",
        "english": "Yes. Tell me this afternoon."
      }
    ]
  },
  {
    "id": "volume-02-scene-27",
    "categoryId": "plans-invitations",
    "title": "Let's sit",
    "focus": "Agreeing to rest",
    "goal": "Suggest a rest and agree where to sit.",
    "situation": "Toren wants to rest before reaching home.",
    "audioPath": "conversations/volume_02/scene_27_vernacular_take_01.mp3",
    "duration": 11.546122448979592,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 1.85,
        "celan": "Ra dar Inko?",
        "english": "Shall we stop?"
      },
      {
        "speaker": "Nara",
        "start": 1.85,
        "end": 3.84,
        "celan": "Felath an teremil.",
        "english": "Almost home."
      },
      {
        "speaker": "Toren",
        "start": 3.84,
        "end": 6.83,
        "celan": "Rinaen I felkal. Ra nethaen Inko?",
        "english": "I'm tired. Shall we sit?"
      },
      {
        "speaker": "Nara",
        "start": 6.83,
        "end": 9.52,
        "celan": "Lia'ser. Vael nethaen Inko an deni.",
        "english": "I see. Let's sit here."
      },
      {
        "speaker": "Toren",
        "start": 9.52,
        "end": 11.546122448979592,
        "celan": "Dar Inko nor aenor.",
        "english": "Let's wait a moment."
      }
    ]
  },
  {
    "id": "volume-02-scene-30",
    "categoryId": "plans-invitations",
    "title": "The walk home",
    "focus": "Walking home together",
    "goal": "Invite someone to walk home with you and ask about a recent errand.",
    "situation": "Nara and Toren arrange to walk home together and discuss the market.",
    "audioPath": "conversations/volume_02/scene_30_vernacular_take_01.mp3",
    "duration": 12.826122448979591,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.1,
        "celan": "Ra min Ya ser I an teremil?",
        "english": "Are you walking home with me?"
      },
      {
        "speaker": "Toren",
        "start": 2.1,
        "end": 3.1,
        "celan": "Lia.",
        "english": "Yes."
      },
      {
        "speaker": "Nara",
        "start": 3.1,
        "end": 5.08,
        "celan": "Rinaen noral an nor-ka.",
        "english": "It's night now."
      },
      {
        "speaker": "Toren",
        "start": 5.08,
        "end": 7.16,
        "celan": "Kora noral, min I ser Ya.",
        "english": "Because it's night, I'm walking with you."
      },
      {
        "speaker": "Nara",
        "start": 7.16,
        "end": 8.99,
        "celan": "Ra tha-anvanesh Ya morlak?",
        "english": "Did you buy bread?"
      },
      {
        "speaker": "Toren",
        "start": 8.99,
        "end": 12.826122448979591,
        "celan": "Ka. Tha-anvanesh I vilor. Ra tha-min Ya an evan zhe?",
        "english": "No. I bought berries. Why did you go to the market?"
      }
    ]
  },
  {
    "id": "volume-01-scene-18",
    "categoryId": "things-places",
    "title": "Under the tree",
    "focus": "Finding shade",
    "goal": "Describe a place and suggest sitting beneath a tree.",
    "situation": "The sun is hot. Toren notices a shady place for them both.",
    "audioPath": "conversations/volume_01/scene_18_take_01.mp3",
    "duration": 9.874285714285714,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.98,
        "celan": "Rinaen kreznyel feneth.",
        "english": "The sun is hot."
      },
      {
        "speaker": "Toren",
        "start": 2.98,
        "end": 5.49,
        "celan": "Rinaen verdmarin an deni.",
        "english": "There's a tree here."
      },
      {
        "speaker": "Nara",
        "start": 5.49,
        "end": 7.99,
        "celan": "Ra nethaen Inko morl verdmarin?",
        "english": "Shall we sit beneath it?"
      },
      {
        "speaker": "Toren",
        "start": 7.99,
        "end": 9.874285714285714,
        "celan": "Lia. Vael nethaen Inko.",
        "english": "Yes. Let's sit."
      }
    ]
  },
  {
    "id": "volume-02-scene-05",
    "categoryId": "things-places",
    "title": "Which stall?",
    "focus": "Asking for directions",
    "goal": "Ask for directions and confirm left or right.",
    "situation": "Nara asks Toren for directions to Varadan's stall.",
    "audioPath": "conversations/volume_02/scene_05_vernacular_take_01.mp3",
    "duration": 11.154285714285715,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.4,
        "celan": "Ra rinaen Varadan-ka eshvan lo?",
        "english": "Where is Varadan's stall?"
      },
      {
        "speaker": "Toren",
        "start": 2.4,
        "end": 3.69,
        "celan": "An sora.",
        "english": "On the right."
      },
      {
        "speaker": "Nara",
        "start": 3.69,
        "end": 7.12,
        "celan": "Tha-min I sora. Ver shalaen I eshvan.",
        "english": "I went right. I didn't see the stall."
      },
      {
        "speaker": "Toren",
        "start": 7.12,
        "end": 8.9,
        "celan": "Em. An naku.",
        "english": "Um. On the left."
      },
      {
        "speaker": "Nara",
        "start": 8.9,
        "end": 9.87,
        "celan": "Rakel?",
        "english": "Pardon?"
      },
      {
        "speaker": "Toren",
        "start": 9.87,
        "end": 11.154285714285715,
        "celan": "Naku.",
        "english": "Left."
      }
    ]
  },
  {
    "id": "volume-02-scene-06",
    "categoryId": "things-places",
    "title": "The wrong door",
    "focus": "Identifying the right place",
    "goal": "Use colour and this or that to identify the right door.",
    "situation": "Nara and Toren try to identify their door.",
    "audioPath": "conversations/volume_02/scene_06_vernacular_take_01.mp3",
    "duration": 14.210612244897959,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.46,
        "celan": "Ra rinaen deni Ilin-ka vorkor?",
        "english": "Is this our door?"
      },
      {
        "speaker": "Toren",
        "start": 2.46,
        "end": 5.05,
        "celan": "Ka. Rinaen Ilin-ka vorkor Lunor.",
        "english": "No. Our door is blue."
      },
      {
        "speaker": "Nara",
        "start": 5.05,
        "end": 7.43,
        "celan": "Ra rinaen denya Ilin-ka vorkor?",
        "english": "Is that one our door?"
      },
      {
        "speaker": "Toren",
        "start": 7.43,
        "end": 9.94,
        "celan": "Lia. Ra tha-min Inko an deni zhe?",
        "english": "Yes. Why did we come here?"
      },
      {
        "speaker": "Nara",
        "start": 9.94,
        "end": 12.08,
        "celan": "Tha-noraen Ya I.",
        "english": "You led me."
      },
      {
        "speaker": "Toren",
        "start": 12.08,
        "end": 14.210612244897959,
        "celan": "Em. Lia'ser.",
        "english": "Oh. Right."
      }
    ]
  },
  {
    "id": "volume-02-scene-07",
    "categoryId": "things-places",
    "title": "The missing knife",
    "focus": "Finding a missing object",
    "goal": "Ask where something is and follow a relative-position clue.",
    "situation": "Nara looks for a small knife near the bread.",
    "audioPath": "conversations/volume_02/scene_07_vernacular_take_01.mp3",
    "duration": 14.106122448979592,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 3.86,
        "celan": "Ra shalaen Ya I-ka peleth feleth?",
        "english": "Have you seen my small knife?"
      },
      {
        "speaker": "Toren",
        "start": 3.86,
        "end": 7.36,
        "celan": "Rinaen Ya-ka peleth an pralor ser morlak.",
        "english": "Your knife is on the table with the bread."
      },
      {
        "speaker": "Nara",
        "start": 7.36,
        "end": 9.14,
        "celan": "Ra rinaen an deni?",
        "english": "Is it here?"
      },
      {
        "speaker": "Toren",
        "start": 9.14,
        "end": 11.93,
        "celan": "Va shalaen Ya vethvar morlak.",
        "english": "Look behind the bread."
      },
      {
        "speaker": "Nara",
        "start": 11.93,
        "end": 14.106122448979592,
        "celan": "Lialor'ka. Rinaen an deni.",
        "english": "Really. Here it is."
      }
    ]
  },
  {
    "id": "volume-02-scene-21",
    "categoryId": "things-places",
    "title": "The road, not the bridge",
    "focus": "Confirming the route",
    "goal": "Clarify a destination when road and bridge are confused.",
    "situation": "Nara and Toren clarify which route they are taking.",
    "audioPath": "conversations/volume_02/scene_21_vernacular_take_01.mp3",
    "duration": 14.680816326530612,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 3.23,
        "celan": "Rakel? Ra min Inko an njor?",
        "english": "Pardon? Are we going to the bridge?"
      },
      {
        "speaker": "Toren",
        "start": 3.23,
        "end": 6.54,
        "celan": "Ka. Min Inko an mekshara.",
        "english": "No. We're taking the road."
      },
      {
        "speaker": "Nara",
        "start": 6.54,
        "end": 9.24,
        "celan": "Ver aenaen I Ya an deni.",
        "english": "I'm not hearing you here."
      },
      {
        "speaker": "Toren",
        "start": 9.24,
        "end": 12.9,
        "celan": "Mekshara. Ver min Inko an njor.",
        "english": "The road. We're not going to the bridge."
      },
      {
        "speaker": "Nara",
        "start": 12.9,
        "end": 14.680816326530612,
        "celan": "Lia'ser. Mekshara.",
        "english": "Got it. The road."
      }
    ]
  },
  {
    "id": "volume-03-scene-16",
    "categoryId": "things-places",
    "title": "Behind the toolkit",
    "focus": "Behind another object",
    "goal": "Distinguish a tool from the toolkit and locate it behind another object.",
    "situation": "Savi holds up a shelf while Dalen reaches toward the wrong tool.",
    "audioPath": "conversations/volume_03/scene_16_vernacular_take_01.mp3",
    "duration": 11.885714285714286,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 2.35,
        "celan": "Va shan Ya kareth denya an I.",
        "english": "Pass me that hammer by you."
      },
      {
        "speaker": "Dalen",
        "start": 2.35,
        "end": 4.48,
        "celan": "Rinaen deni karvek.",
        "english": "This is the toolkit."
      },
      {
        "speaker": "Savi",
        "start": 4.48,
        "end": 6.14,
        "celan": "Ka. Vethvar karvek.",
        "english": "No. Behind the toolkit."
      },
      {
        "speaker": "Dalen",
        "start": 6.14,
        "end": 8.26,
        "celan": "Lia'ser. Kareth. Va dar Ya.",
        "english": "Got it. The hammer. Hold on."
      },
      {
        "speaker": "Savi",
        "start": 8.26,
        "end": 11.885714285714286,
        "celan": "Rinaen eshpral maganeth. Va min Ya an deni.",
        "english": "The shelf is heavy. Come here."
      }
    ]
  },
  {
    "id": "volume-03-scene-17",
    "categoryId": "things-places",
    "title": "The one by you",
    "focus": "This one and that one",
    "goal": "Use this and that to identify which chest to move.",
    "situation": "One chest is beside Meva; another is beside Savi. Savi has no free hand to point again.",
    "audioPath": "conversations/volume_03/scene_17_vernacular_take_01.mp3",
    "duration": 11.38938775510204,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 2.7,
        "celan": "Va dor Ya xarvek denya an pralor.",
        "english": "Put that chest by you on the table."
      },
      {
        "speaker": "Meva",
        "start": 2.7,
        "end": 3.65,
        "celan": "Denya?",
        "english": "The one by you?"
      },
      {
        "speaker": "Savi",
        "start": 3.65,
        "end": 6.12,
        "celan": "Ka. Denya. Rinaen deni woreth.",
        "english": "No. The one by you. This one is full."
      },
      {
        "speaker": "Meva",
        "start": 6.12,
        "end": 9.05,
        "celan": "Tha-rethnemaen I Ya. Rinaen deni zun.",
        "english": "I misunderstood you. This one by me is empty."
      },
      {
        "speaker": "Savi",
        "start": 9.05,
        "end": 11.38938775510204,
        "celan": "Lia. Va dor Ya denya an deni.",
        "english": "Yes. Put that one here."
      }
    ]
  },
  {
    "id": "volume-03-scene-19",
    "categoryId": "things-places",
    "title": "Whose left?",
    "focus": "Whose point of view?",
    "goal": "Clarify whose left or right a direction refers to.",
    "situation": "Meva faces Dalen while he carries a chest past the table.",
    "audioPath": "conversations/volume_03/scene_19_vernacular_take_01.mp3",
    "duration": 13.244081632653062,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 1.85,
        "celan": "Va var Ya naku.",
        "english": "Go left."
      },
      {
        "speaker": "Dalen",
        "start": 1.85,
        "end": 4.91,
        "celan": "Rakel? Rinaen pralor naku I.",
        "english": "Pardon? The table is on my left."
      },
      {
        "speaker": "Meva",
        "start": 4.91,
        "end": 7.69,
        "celan": "Naku I. Rinaen vorkor sora Ya.",
        "english": "My left. The door is on your right."
      },
      {
        "speaker": "Dalen",
        "start": 7.69,
        "end": 10.07,
        "celan": "Lia'ser. Nor-var I an vorkor.",
        "english": "Right. I'll go to the door."
      },
      {
        "speaker": "Meva",
        "start": 10.07,
        "end": 13.244081632653062,
        "celan": "Va dar Ya an deni. Nor-kaxaraen I vorkor.",
        "english": "Wait here. I'll open the door."
      }
    ]
  },
  {
    "id": "volume-03-scene-26",
    "categoryId": "things-places",
    "title": "How far from here?",
    "focus": "Distance and directions",
    "goal": "Ask how far a village is and identify the road to it.",
    "situation": "Dalen considers taking a repaired lamp to the village himself.",
    "audioPath": "conversations/volume_03/scene_26_vernacular_take_01.mp3",
    "duration": 14.288979591836735,
    "turns": [
      {
        "speaker": "Dalen",
        "start": 0,
        "end": 2.57,
        "celan": "Ra rinaen theren arin thal deni sha?",
        "english": "How far is the village from here?"
      },
      {
        "speaker": "Meva",
        "start": 2.57,
        "end": 5.01,
        "celan": "Rinaen theren nevu thal deni.",
        "english": "The village is near here."
      },
      {
        "speaker": "Dalen",
        "start": 5.01,
        "end": 8.09,
        "celan": "Nor-vekaen I shalkor an theren nor kilvthal.",
        "english": "I'll carry the lamp to the village this afternoon."
      },
      {
        "speaker": "Meva",
        "start": 8.09,
        "end": 9.79,
        "celan": "Ra shalaen Ya mekshara?",
        "english": "Do you see the road?"
      },
      {
        "speaker": "Dalen",
        "start": 9.79,
        "end": 11.57,
        "celan": "Lia. Rinaen an sora.",
        "english": "Yes. It's on the right."
      },
      {
        "speaker": "Meva",
        "start": 11.57,
        "end": 14.288979591836735,
        "celan": "Lia'ser. Va min Ya an mekshara.",
        "english": "Good. Take the road."
      }
    ]
  },
  {
    "id": "volume-01-scene-17",
    "categoryId": "amounts-sharing",
    "title": "Three seeds",
    "focus": "Counting and dividing",
    "goal": "Count three seeds and divide them between two people.",
    "situation": "Nara shares the seeds before they both place them in the garden.",
    "audioPath": "conversations/volume_01/scene_17_take_01.mp3",
    "duration": 11.075918367346938,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.39,
        "celan": "Tren balvek.",
        "english": "Three seeds."
      },
      {
        "speaker": "Toren",
        "start": 1.39,
        "end": 3.51,
        "celan": "Ra talaen I unar balvek?",
        "english": "May I take one?"
      },
      {
        "speaker": "Nara",
        "start": 3.51,
        "end": 6.09,
        "celan": "Lia. Tal I unar balvek an Ya.",
        "english": "Yes. I'll give you one."
      },
      {
        "speaker": "Toren",
        "start": 6.09,
        "end": 8.56,
        "celan": "Dor I balvek an verdsov.",
        "english": "I'll put my seed in the garden."
      },
      {
        "speaker": "Nara",
        "start": 8.56,
        "end": 11.075918367346938,
        "celan": "Dor I del balvek an verdsov.",
        "english": "I'll put the other two in the garden."
      }
    ]
  },
  {
    "id": "volume-02-scene-12",
    "categoryId": "amounts-sharing",
    "title": "Just a little water",
    "focus": "A little or enough",
    "goal": "Discuss thirst and agree how much water to take.",
    "situation": "Toren hesitates to take some of Nara's water.",
    "audioPath": "conversations/volume_02/scene_12_vernacular_take_01.mp3",
    "duration": 11.96408163265306,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 3.51,
        "celan": "Ra rinaen deni Ya-ka dren?",
        "english": "Is this your water?"
      },
      {
        "speaker": "Nara",
        "start": 3.51,
        "end": 5.62,
        "celan": "Lia. Ra rinaen Ya drorav?",
        "english": "Yes. Are you thirsty?"
      },
      {
        "speaker": "Toren",
        "start": 5.62,
        "end": 7.15,
        "celan": "Dar I lianeth.",
        "english": "I can wait."
      },
      {
        "speaker": "Nara",
        "start": 7.15,
        "end": 8.94,
        "celan": "Rinaen dren worlian.",
        "english": "There's enough water."
      },
      {
        "speaker": "Toren",
        "start": 8.94,
        "end": 10.42,
        "celan": "Elan. Felin dren.",
        "english": "Well. A little water."
      },
      {
        "speaker": "Nara",
        "start": 10.42,
        "end": 11.96408163265306,
        "celan": "Va talaen Ya dren.",
        "english": "Take some water."
      }
    ]
  },
  {
    "id": "volume-02-scene-14",
    "categoryId": "amounts-sharing",
    "title": "Three coins",
    "focus": "What the price covers",
    "goal": "Ask the price and clarify whether it covers one item or the whole group.",
    "situation": "Toren asks Varadan how many berries the price covers.",
    "audioPath": "conversations/volume_02/scene_14_vernacular_take_01.mp3",
    "duration": 13.714285714285714,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 1.96,
        "celan": "Ra rinaen belshen mu?",
        "english": "What's the price?"
      },
      {
        "speaker": "Varadan",
        "start": 1.96,
        "end": 3.06,
        "celan": "Tren shena.",
        "english": "Three coins."
      },
      {
        "speaker": "Toren",
        "start": 3.06,
        "end": 4.32,
        "celan": "Ilinor vilor?",
        "english": "All the berries?"
      },
      {
        "speaker": "Varadan",
        "start": 4.32,
        "end": 5.86,
        "celan": "Ka. Unar vilor.",
        "english": "No. One berry."
      },
      {
        "speaker": "Toren",
        "start": 5.86,
        "end": 7.16,
        "celan": "Lialor'ka?",
        "english": "Really?"
      },
      {
        "speaker": "Varadan",
        "start": 7.16,
        "end": 10.6,
        "celan": "Dovkelaen I Ya. Ilinor vilor, tren shena.",
        "english": "I'm teasing you. All the berries, three coins."
      },
      {
        "speaker": "Toren",
        "start": 10.6,
        "end": 13.714285714285714,
        "celan": "Lia'ser. Nor-talaen I ilinor vilor.",
        "english": "All right. I'll take all the berries."
      }
    ]
  },
  {
    "id": "volume-02-scene-20",
    "categoryId": "amounts-sharing",
    "title": "The last bread",
    "focus": "Offering what remains",
    "goal": "Offer the remaining bread and discuss who has eaten.",
    "situation": "Nara and Toren offer each other the remaining bread.",
    "audioPath": "conversations/volume_02/scene_20_vernacular_take_01.mp3",
    "duration": 12.277551020408163,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.42,
        "celan": "Ra velaen Ya morlak deni thar-ka?",
        "english": "Do you want to eat this bread?"
      },
      {
        "speaker": "Toren",
        "start": 2.42,
        "end": 4.12,
        "celan": "Va talaen Ya deni.",
        "english": "You take it."
      },
      {
        "speaker": "Nara",
        "start": 4.12,
        "end": 5.71,
        "celan": "Ver tha-velaen Ya.",
        "english": "You didn't eat."
      },
      {
        "speaker": "Toren",
        "start": 5.71,
        "end": 7.53,
        "celan": "Tha-velaen I an mekshara.",
        "english": "I ate on the road."
      },
      {
        "speaker": "Nara",
        "start": 7.53,
        "end": 9.53,
        "celan": "Vara ra shalaen Ya morlak zhe?",
        "english": "Then why are you looking at the bread?"
      },
      {
        "speaker": "Toren",
        "start": 9.53,
        "end": 12.277551020408163,
        "celan": "Nolaen I morlak. Rinaen vaareth.",
        "english": "I smell the bread. It's good."
      }
    ]
  },
  {
    "id": "volume-03-scene-04",
    "categoryId": "amounts-sharing",
    "title": "One for each",
    "focus": "One for every person",
    "goal": "Match the number of flasks to the number of friends and give each one water.",
    "situation": "Four people wait for water. Savi counts the flasks and nearly sends them on their way.",
    "audioPath": "conversations/volume_03/scene_04_vernacular_take_01.mp3",
    "duration": 19.408979591836733,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 2.53,
        "celan": "Tren drenkavvekin. Lia'ser.",
        "english": "Three flasks. All right."
      },
      {
        "speaker": "Dalen",
        "start": 2.53,
        "end": 4.74,
        "celan": "Rinaen quen serin an deni.",
        "english": "Four friends are here."
      },
      {
        "speaker": "Savi",
        "start": 4.74,
        "end": 8.7,
        "celan": "Em. Tha-shen I drenkavvekin. Ver tha-shen I serin.",
        "english": "Um. I counted the flasks. I didn't count the friends."
      },
      {
        "speaker": "Dalen",
        "start": 8.7,
        "end": 10.84,
        "celan": "Ekor ser, unar drenkavvek.",
        "english": "One flask for each friend."
      },
      {
        "speaker": "Savi",
        "start": 10.84,
        "end": 13.01,
        "celan": "Rinaen unar ser ka dren.",
        "english": "One friend has no water."
      },
      {
        "speaker": "Dalen",
        "start": 13.01,
        "end": 15.56,
        "celan": "Rinaen I-ka drenkavvek an xarvek.",
        "english": "My flask is in the cupboard."
      },
      {
        "speaker": "Savi",
        "start": 15.56,
        "end": 19.408979591836733,
        "celan": "Va shan Ya deni an I. Nor-dor I dren an deni.",
        "english": "Pass it to me. I'll put water in it."
      }
    ]
  },
  {
    "id": "volume-03-scene-07",
    "categoryId": "amounts-sharing",
    "title": "Half the water",
    "focus": "Half of an amount",
    "goal": "Distinguish half the water from one bowl for each person.",
    "situation": "Dalen gives Savi one small bowl and puts a larger, full bowl with Meva's supplies.",
    "audioPath": "conversations/volume_03/scene_07_vernacular_take_01.mp3",
    "duration": 13.871020408163265,
    "turns": [
      {
        "speaker": "Dalen",
        "start": 0,
        "end": 3.96,
        "celan": "Tal I unar drenvor an Ya. Tal I unar an Meva.",
        "english": "I give one bowl to you. One to Meva."
      },
      {
        "speaker": "Savi",
        "start": 3.96,
        "end": 7.98,
        "celan": "Rinaen deni feleth. Rinaen denya woreth.",
        "english": "This one is small. That one by you is full."
      },
      {
        "speaker": "Dalen",
        "start": 7.98,
        "end": 9.85,
        "celan": "Tha-aen Ya unar thal del.",
        "english": "You said one-half."
      },
      {
        "speaker": "Savi",
        "start": 9.85,
        "end": 11.96,
        "celan": "Dren. Unar thal del.",
        "english": "The water. Half of it."
      },
      {
        "speaker": "Dalen",
        "start": 11.96,
        "end": 13.871020408163265,
        "celan": "Lia'ser. Nor-shen I dren.",
        "english": "I see. I'll measure the water."
      }
    ]
  },
  {
    "id": "volume-03-scene-08",
    "categoryId": "amounts-sharing",
    "title": "Keep a quarter",
    "focus": "A quarter of an amount",
    "goal": "Discuss a quarter of the grain and distinguish the part to carry from the part to store.",
    "situation": "Meva reaches for all the grain. Savi draws one measured share back.",
    "audioPath": "conversations/volume_03/scene_08_vernacular_take_01.mp3",
    "duration": 20.114285714285714,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 2.59,
        "celan": "Ra vekaen I ilinor morlak?",
        "english": "Shall I carry all the grain?"
      },
      {
        "speaker": "Savi",
        "start": 2.59,
        "end": 4.65,
        "celan": "Ka. Unar thal quen.",
        "english": "No. One-quarter."
      },
      {
        "speaker": "Meva",
        "start": 4.65,
        "end": 7.18,
        "celan": "Ra dor Ya morlak an xarvek zhe?",
        "english": "Why are you putting grain in the cupboard?"
      },
      {
        "speaker": "Savi",
        "start": 7.18,
        "end": 12.62,
        "celan": "Rinaen felin morlak an deni. Nor-rinaen serin emilrav nor kilveth.",
        "english": "There is little grain here. The friends will be hungry this evening."
      },
      {
        "speaker": "Meva",
        "start": 12.62,
        "end": 17.38,
        "celan": "Lia'ser. Va dor Ya morlak deni an xarvek. Ver vekaen I deni.",
        "english": "Right. Put this grain in the cupboard. I won't carry it."
      },
      {
        "speaker": "Savi",
        "start": 17.38,
        "end": 20.114285714285714,
        "celan": "Lia. Va talaen Ya morlak denya.",
        "english": "Yes. Take the grain by you."
      }
    ]
  },
  {
    "id": "volume-03-scene-28",
    "categoryId": "amounts-sharing",
    "title": "At least five",
    "focus": "A minimum quantity",
    "goal": "Work toward a minimum of five usable flasks and coordinate a repair.",
    "situation": "Savi checks the flasks Meva is taking to the village.",
    "audioPath": "conversations/volume_03/scene_28_vernacular_take_01.mp3",
    "duration": 25.31265306122449,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 3.98,
        "celan": "Mbetu peth drenkavvekin. Rinaen quen an deni.",
        "english": "At least five flasks. There are four here."
      },
      {
        "speaker": "Meva",
        "start": 3.98,
        "end": 7.22,
        "celan": "Feldrenaen dren thal drenkavvek denya.",
        "english": "Water is dripping from that flask by you."
      },
      {
        "speaker": "Dalen",
        "start": 7.22,
        "end": 10.19,
        "celan": "Lia'ser. Nor-zhaelpralaen I drenkavvek.",
        "english": "I see. I'll repair the flask."
      },
      {
        "speaker": "Meva",
        "start": 10.19,
        "end": 12.97,
        "celan": "Ra zhaelpralaen Ya drenkavvek shalnor min I?",
        "english": "Will you repair the flask before I go?"
      },
      {
        "speaker": "Dalen",
        "start": 12.97,
        "end": 15.37,
        "celan": "Lia. Va dar Ya nor aenor.",
        "english": "Yes. Wait a moment."
      },
      {
        "speaker": "Savi",
        "start": 15.37,
        "end": 18.67,
        "celan": "Ra feldrenaen dren thal drenkavvek an nor-ka?",
        "english": "Is water dripping from the flask now?"
      },
      {
        "speaker": "Dalen",
        "start": 18.67,
        "end": 23.25,
        "celan": "Ka. Ver feldrenaen dren. Va shan Ya drenkavvek an Meva.",
        "english": "No. Water isn't dripping. Pass the flask to Meva."
      },
      {
        "speaker": "Meva",
        "start": 23.25,
        "end": 25.31265306122449,
        "celan": "Peth drenkavvekin. Nor-min I.",
        "english": "Five flasks. I'll go."
      }
    ]
  },
  {
    "id": "volume-03-scene-29",
    "categoryId": "amounts-sharing",
    "title": "No more than two",
    "focus": "A maximum quantity",
    "goal": "State a limit of two chests and agree how to divide three.",
    "situation": "Three chests are ready. Meva can carry only two today.",
    "audioPath": "conversations/volume_03/scene_29_vernacular_take_01.mp3",
    "duration": 22.517551020408163,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 2.9,
        "celan": "Nor-vekaen I senu del xarvekin.",
        "english": "I'll carry no more than two chests."
      },
      {
        "speaker": "Savi",
        "start": 2.9,
        "end": 7.63,
        "celan": "Rinaen tren xarvekin. Rinaen morlak an xarvek denla.",
        "english": "There are three chests. Bread is in that chest over there."
      },
      {
        "speaker": "Meva",
        "start": 7.63,
        "end": 9.69,
        "celan": "Ra min Ya ser I an theren?",
        "english": "Will you go to the village with me?"
      },
      {
        "speaker": "Dalen",
        "start": 9.69,
        "end": 14.35,
        "celan": "Lia. Nor-vekaen I unar xarvek. Nor-shalaen I shalkor an theren.",
        "english": "Yes. I'll carry one chest. I'll check the lamp in the village."
      },
      {
        "speaker": "Meva",
        "start": 14.35,
        "end": 16.57,
        "celan": "Lia'ser. Nor-vekaen I del.",
        "english": "Good. I'll carry two."
      },
      {
        "speaker": "Savi",
        "start": 16.57,
        "end": 19.51,
        "celan": "Lia. Va dar Ya. Nor-shen I xarvekin wek'aen.",
        "english": "Yes. Wait. I'll count the chests again."
      },
      {
        "speaker": "Meva",
        "start": 19.51,
        "end": 22.517551020408163,
        "celan": "Tren. Va ver dor Ya xarvek denla an I.",
        "english": "Three. Don't put that chest over there with me."
      }
    ]
  },
  {
    "id": "volume-01-scene-08",
    "categoryId": "people-connection",
    "title": "A first word",
    "focus": "Learning a word together",
    "goal": "Ask what a word means and connect it with a friendship.",
    "situation": "Nara points to a word on the slate. Toren explains it through their friendship.",
    "audioPath": "conversations/volume_01/scene_08_take_01.mp3",
    "duration": 9.482448979591837,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.92,
        "celan": "Ra rinaen kel deni mu?",
        "english": "What is this word?"
      },
      {
        "speaker": "Toren",
        "start": 2.92,
        "end": 4.21,
        "celan": "Ser.",
        "english": "Friend."
      },
      {
        "speaker": "Nara",
        "start": 4.21,
        "end": 6.0,
        "celan": "Ra rinaen ser mu?",
        "english": "What is a friend?"
      },
      {
        "speaker": "Toren",
        "start": 6.0,
        "end": 8.25,
        "celan": "Rinaen I Ya-ka ser.",
        "english": "I'm your friend."
      },
      {
        "speaker": "Nara",
        "start": 8.25,
        "end": 9.482448979591837,
        "celan": "Lia'ser.",
        "english": "I see."
      }
    ]
  },
  {
    "id": "volume-01-scene-26",
    "categoryId": "people-connection",
    "title": "A song for the teacher",
    "focus": "Respect and an offer",
    "goal": "Greet a teacher respectfully and offer to sing.",
    "situation": "Nara offers a song to an honored teacher.",
    "audioPath": "conversations/volume_01/scene_26_take_01.mp3",
    "duration": 10.109387755102041,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.7,
        "celan": "Zhilva, Liorinen.",
        "english": "Hello, honored teacher."
      },
      {
        "speaker": "Liorin",
        "start": 1.7,
        "end": 3.18,
        "celan": "Zhilva, Nara.",
        "english": "Hello, Nara."
      },
      {
        "speaker": "Nara",
        "start": 3.18,
        "end": 5.79,
        "celan": "Ra aenthaelaen I an Ya?",
        "english": "May I sing for you?"
      },
      {
        "speaker": "Liorin",
        "start": 5.79,
        "end": 8.13,
        "celan": "Lialor. Va aenthaelaen Ya.",
        "english": "Of course. Sing."
      },
      {
        "speaker": "Nara",
        "start": 8.13,
        "end": 10.109387755102041,
        "celan": "Aenthaelaen I aenthael.",
        "english": "I'll sing a song."
      }
    ]
  },
  {
    "id": "volume-01-scene-27",
    "categoryId": "people-connection",
    "title": "My sister sings",
    "focus": "Sharing a family moment",
    "goal": "Talk about a family member and ask to listen to her song.",
    "situation": "Toren draws Nara's attention to a familiar voice.",
    "audioPath": "conversations/volume_01/scene_27_take_01.mp3",
    "duration": 9.560816326530611,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.95,
        "celan": "Aenthaelaen I-ka serilin aenthael.",
        "english": "My sister is singing a song."
      },
      {
        "speaker": "Nara",
        "start": 2.95,
        "end": 4.75,
        "celan": "Ra aenaen I La?",
        "english": "Can I hear her?"
      },
      {
        "speaker": "Toren",
        "start": 4.75,
        "end": 6.59,
        "celan": "Lia. Va aenaen Ya.",
        "english": "Yes. Listen."
      },
      {
        "speaker": "Nara",
        "start": 6.59,
        "end": 9.560816326530611,
        "celan": "Aenaen I La. Rinaen aenthael vaareth.",
        "english": "I hear her. It's a good song."
      }
    ]
  },
  {
    "id": "volume-01-scene-28",
    "categoryId": "people-connection",
    "title": "That joke",
    "focus": "Repairing a social moment",
    "goal": "Recognize that a joke missed its mark and agree on another activity.",
    "situation": "Nara notices a joke did not land and changes course.",
    "audioPath": "conversations/volume_01/scene_28_take_01.mp3",
    "duration": 8.82938775510204,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.96,
        "celan": "Dovkelaen I Ya.",
        "english": "I'm teasing you."
      },
      {
        "speaker": "Toren",
        "start": 1.96,
        "end": 3.47,
        "celan": "Ver havaen I.",
        "english": "I'm not laughing."
      },
      {
        "speaker": "Nara",
        "start": 3.47,
        "end": 5.2,
        "celan": "Rakel. Nemaen I.",
        "english": "Pardon. I understand."
      },
      {
        "speaker": "Toren",
        "start": 5.2,
        "end": 6.78,
        "celan": "Ra dovaen Inko?",
        "english": "Shall we play instead?"
      },
      {
        "speaker": "Nara",
        "start": 6.78,
        "end": 8.82938775510204,
        "celan": "Lia. Vael dovaen Inko.",
        "english": "Yes. Let's play."
      }
    ]
  },
  {
    "id": "volume-02-scene-26",
    "categoryId": "people-connection",
    "title": "Stay a moment",
    "focus": "Offering company",
    "goal": "Ask someone to stay and offer company when they are unwell.",
    "situation": "Toren has a stomach ache and asks Nara to stay for a moment.",
    "audioPath": "conversations/volume_02/scene_26_vernacular_take_01.mp3",
    "duration": 11.885714285714286,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.63,
        "celan": "Ver tovaenath Ya Ya-ka velrin.",
        "english": "You haven't touched your food."
      },
      {
        "speaker": "Toren",
        "start": 2.63,
        "end": 4.88,
        "celan": "Aivaen emiltash-ian.",
        "english": "My stomach aches."
      },
      {
        "speaker": "Nara",
        "start": 4.88,
        "end": 7.09,
        "celan": "Ra drenaen Ya dren thar-ka?",
        "english": "Do you want to drink water?"
      },
      {
        "speaker": "Toren",
        "start": 7.09,
        "end": 9.74,
        "celan": "Ka. Ra nor-varan Ya ser I nor aenor?",
        "english": "No. Will you stay with me for a moment?"
      },
      {
        "speaker": "Nara",
        "start": 9.74,
        "end": 11.885714285714286,
        "celan": "Lialor. Nor-varan I ser Ya.",
        "english": "Of course. I'll stay with you."
      }
    ]
  },
  {
    "id": "volume-02-scene-13",
    "categoryId": "everyday-needs",
    "title": "No bread yet",
    "focus": "Finding food now",
    "goal": "Ask what food is available now and consider an alternative.",
    "situation": "Nara and Toren are hungry, but the stall has berries before it has bread.",
    "audioPath": "conversations/volume_02/scene_13_vernacular_take_01.mp3",
    "duration": 12.66938775510204,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 1.98,
        "celan": "Ra rinaen morlak an deni?",
        "english": "Is there bread here?"
      },
      {
        "speaker": "Varadan",
        "start": 1.98,
        "end": 4.51,
        "celan": "Ka. Nor-rinaen morlak nor kilveth.",
        "english": "No. There will be bread this evening."
      },
      {
        "speaker": "Nara",
        "start": 4.51,
        "end": 6.99,
        "celan": "Rinaen Inko emilrav an nor-ka.",
        "english": "We're hungry now."
      },
      {
        "speaker": "Varadan",
        "start": 6.99,
        "end": 8.6,
        "celan": "Rinaen vilor.",
        "english": "There are berries."
      },
      {
        "speaker": "Nara",
        "start": 8.6,
        "end": 10.5,
        "celan": "Ra rinaen vilor worlian?",
        "english": "Are there enough berries?"
      },
      {
        "speaker": "Varadan",
        "start": 10.5,
        "end": 12.66938775510204,
        "celan": "Lia. Va talaen Ya vilor.",
        "english": "Yes. Take the berries."
      }
    ]
  },
  {
    "id": "volume-02-scene-16",
    "categoryId": "everyday-needs",
    "title": "What's in it?",
    "focus": "Checking ingredients",
    "goal": "Ask what is in a stew and request a look before eating.",
    "situation": "Nara asks Varadan about the stew ingredients.",
    "audioPath": "conversations/volume_02/scene_16_vernacular_take_01.mp3",
    "duration": 16.35265306122449,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 3.02,
        "celan": "Ra rinaen pralfel an jorvak deni mu?",
        "english": "What ingredients are in this stew?"
      },
      {
        "speaker": "Varadan",
        "start": 3.02,
        "end": 5.72,
        "celan": "Teravin ser fennil.",
        "english": "Root vegetables and herbs."
      },
      {
        "speaker": "Nara",
        "start": 5.72,
        "end": 7.81,
        "celan": "Ra rinaen brenvor an deni?",
        "english": "Are there nuts in it?"
      },
      {
        "speaker": "Varadan",
        "start": 7.81,
        "end": 10.86,
        "celan": "Ka. Ver rinaen brenvor an jorvak deni.",
        "english": "No. There are no nuts in this stew."
      },
      {
        "speaker": "Nara",
        "start": 10.86,
        "end": 14.59,
        "celan": "Lia'ser. Ra shalaen I jorvak shalnor velaen I?",
        "english": "Okay. May I see the stew before I eat?"
      },
      {
        "speaker": "Varadan",
        "start": 14.59,
        "end": 16.35265306122449,
        "celan": "Lia. Va shalaen Ya.",
        "english": "Yes. Look."
      }
    ]
  },
  {
    "id": "volume-01-scene-09",
    "categoryId": "asking-help",
    "title": "Write it down",
    "focus": "Help with writing",
    "goal": "Ask someone to write a word and check that it can be seen.",
    "situation": "Toren asks Nara to put the new word on a slate.",
    "audioPath": "conversations/volume_01/scene_09_take_01.mp3",
    "duration": 8.907755102040817,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 3.3,
        "celan": "Va keldoraen Ya kel deni an kelpral.",
        "english": "Write this word on the slate."
      },
      {
        "speaker": "Nara",
        "start": 3.3,
        "end": 5.94,
        "celan": "Keldoraen I ser an kelpral.",
        "english": "I'm writing **ser** on the slate."
      },
      {
        "speaker": "Toren",
        "start": 5.94,
        "end": 7.47,
        "celan": "Ra shalaen Ya kel?",
        "english": "Can you see the word?"
      },
      {
        "speaker": "Nara",
        "start": 7.47,
        "end": 8.907755102040817,
        "celan": "Lia. Shalaen I.",
        "english": "Yes. I see it."
      }
    ]
  },
  {
    "id": "volume-02-scene-17",
    "categoryId": "asking-help",
    "title": "The spoiled berries",
    "focus": "Seeking a remedy",
    "goal": "Describe a problem with a purchase and check the replacement.",
    "situation": "Toren brings spoiled berries to Varadan and examines the offered replacement.",
    "audioPath": "conversations/volume_02/scene_17_vernacular_take_01.mp3",
    "duration": 16.848979591836734,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.99,
        "celan": "Rinaen vilor deni ruvaneth.",
        "english": "These berries are spoiled."
      },
      {
        "speaker": "Varadan",
        "start": 2.99,
        "end": 5.87,
        "celan": "Tha-anvanesh Ya vilor nor kinnmor.",
        "english": "You bought berries this morning."
      },
      {
        "speaker": "Toren",
        "start": 5.87,
        "end": 8.92,
        "celan": "Lia. Tha-rinaen deni morl vilor vaareth.",
        "english": "Yes. These were beneath the good berries."
      },
      {
        "speaker": "Varadan",
        "start": 8.92,
        "end": 11.67,
        "celan": "Lia'ser. Va talaen Ya vilor deni.",
        "english": "I see. Take these berries."
      },
      {
        "speaker": "Toren",
        "start": 11.67,
        "end": 13.94,
        "celan": "Ra rinaen deni vaareth?",
        "english": "Are these good?"
      },
      {
        "speaker": "Varadan",
        "start": 13.94,
        "end": 16.848979591836734,
        "celan": "Va shalaen Ya deni shalnor min Ya.",
        "english": "Look at them before you go."
      }
    ]
  },
  {
    "id": "volume-03-scene-14",
    "categoryId": "asking-help",
    "title": "Too heavy",
    "focus": "Choosing a manageable task",
    "goal": "Say that a load is too heavy and agree on a manageable task.",
    "situation": "Meva lifts a chest of tools and sets it back down.",
    "audioPath": "conversations/volume_03/scene_14_vernacular_take_01.mp3",
    "duration": 13.08734693877551,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 3.06,
        "celan": "Rinaen xarvek deni maganeth.",
        "english": "This chest is heavy."
      },
      {
        "speaker": "Dalen",
        "start": 3.06,
        "end": 4.94,
        "celan": "Ra vekaen Ya deni?",
        "english": "Can you carry it?"
      },
      {
        "speaker": "Meva",
        "start": 4.94,
        "end": 7.37,
        "celan": "Ka. Ra rinaen karmekin feleth lo?",
        "english": "No. Where are the small tools?"
      },
      {
        "speaker": "Savi",
        "start": 7.37,
        "end": 8.84,
        "celan": "An karvek denya.",
        "english": "In the toolkit by you."
      },
      {
        "speaker": "Meva",
        "start": 8.84,
        "end": 13.08734693877551,
        "celan": "Lia'ser. Nor-vekaen I karvek. Va dar Ya ser xarvek.",
        "english": "All right. I'll carry the toolkit. Wait with the chest."
      }
    ]
  },
  {
    "id": "volume-03-scene-21",
    "categoryId": "asking-help",
    "title": "Behind the load",
    "focus": "Making something accessible",
    "goal": "Explain that an object is blocked and coordinate moving the obstacle.",
    "situation": "Meva searches the crowded workroom for a lamp as the light fades.",
    "audioPath": "conversations/volume_03/scene_21_vernacular_take_01.mp3",
    "duration": 12.35591836734694,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 2.42,
        "celan": "Ra rinaen shalkor lo?",
        "english": "Where is the lamp?"
      },
      {
        "speaker": "Dalen",
        "start": 2.42,
        "end": 4.52,
        "celan": "Vethvar xarvek maganeth.",
        "english": "Behind the heavy chest."
      },
      {
        "speaker": "Meva",
        "start": 4.52,
        "end": 6.91,
        "celan": "Ver talaen I shalkor an deni.",
        "english": "I can't take the lamp from here."
      },
      {
        "speaker": "Dalen",
        "start": 6.91,
        "end": 9.8,
        "celan": "Va dar Ya. Nor-dor I xarvek an deni.",
        "english": "Wait. I'll put the chest here."
      },
      {
        "speaker": "Meva",
        "start": 9.8,
        "end": 12.35591836734694,
        "celan": "Lia'ser. Rinaen shalkor an deni.",
        "english": "Got it. The lamp is here."
      }
    ]
  },
  {
    "id": "volume-02-scene-15",
    "categoryId": "plans-invitations",
    "title": "At the stall",
    "focus": "Planning a return",
    "goal": "Explain a forgotten item and arrange to return later.",
    "situation": "Nara has forgotten the coins and checks how long the berries will remain at the stall.",
    "audioPath": "conversations/volume_02/scene_15_vernacular_take_01.mp3",
    "duration": 14.027755102040816,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 3.38,
        "celan": "Kavelzhiraen I I-ka shena an teremil.",
        "english": "I forgot my coins at home."
      },
      {
        "speaker": "Varadan",
        "start": 3.38,
        "end": 6.16,
        "celan": "Nor-rinaen vilor an deni nor kilveth.",
        "english": "The berries will be here this evening."
      },
      {
        "speaker": "Nara",
        "start": 6.16,
        "end": 9.3,
        "celan": "Ra nor-rinaen vilor an deni varnor kilveth?",
        "english": "Will the berries be here until evening?"
      },
      {
        "speaker": "Varadan",
        "start": 9.3,
        "end": 11.81,
        "celan": "Lia. Va min Ya an teremil.",
        "english": "Yes. Go home."
      },
      {
        "speaker": "Nara",
        "start": 11.81,
        "end": 14.027755102040816,
        "celan": "Nor-min I an deni wek'aen.",
        "english": "I'll come here again."
      }
    ]
  },
  {
    "id": "volume-03-scene-25",
    "categoryId": "plans-invitations",
    "title": "The nearer stop",
    "focus": "Ordering errands",
    "goal": "Compare distances and decide which errand comes first.",
    "situation": "Meva has deliveries for the village and the market. Dalen sorts the two toolkits.",
    "audioPath": "conversations/volume_03/scene_25_vernacular_take_01.mp3",
    "duration": 14.915918367346938,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 2.81,
        "celan": "Nor-min I an theren shalnor evan.",
        "english": "I'll go to the village before the market."
      },
      {
        "speaker": "Dalen",
        "start": 2.81,
        "end": 5.25,
        "celan": "Rinaen evan nevu ther theren.",
        "english": "The market is nearer than the village."
      },
      {
        "speaker": "Meva",
        "start": 5.25,
        "end": 8.85,
        "celan": "Nor-vekaen I karvek deni an theren shalnor kinnlin.",
        "english": "I'll carry this toolkit to the village before noon."
      },
      {
        "speaker": "Dalen",
        "start": 8.85,
        "end": 11.79,
        "celan": "Lia'ser. Nor-shan I karvek deni an Ya.",
        "english": "I see. I'll hand you this toolkit."
      },
      {
        "speaker": "Meva",
        "start": 11.79,
        "end": 14.915918367346938,
        "celan": "Elan. Nor-min I an evan vethnor theren.",
        "english": "Good. I'll go to the market after the village."
      }
    ]
  },
  {
    "id": "volume-01-scene-19",
    "categoryId": "things-places",
    "title": "The bird at the window",
    "focus": "Locating what someone sees",
    "goal": "Ask where a bird is and identify its position at a window.",
    "situation": "Both friends catch a brief glimpse of a bird.",
    "audioPath": "conversations/volume_01/scene_19_take_01.mp3",
    "duration": 9.639183673469388,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.24,
        "celan": "Shalaen I eshlin.",
        "english": "I see a bird."
      },
      {
        "speaker": "Toren",
        "start": 2.24,
        "end": 4.31,
        "celan": "Ra rinaen eshlin lo?",
        "english": "Where is it?"
      },
      {
        "speaker": "Nara",
        "start": 4.31,
        "end": 5.45,
        "celan": "An shalshan.",
        "english": "At the window."
      },
      {
        "speaker": "Toren",
        "start": 5.45,
        "end": 7.82,
        "celan": "Shalaen I eshlin an nor-ka.",
        "english": "I see it now."
      },
      {
        "speaker": "Nara",
        "start": 7.82,
        "end": 9.639183673469388,
        "celan": "Tha-eshvaraen eshlin.",
        "english": "It flew away."
      }
    ]
  },
  {
    "id": "volume-03-scene-10",
    "categoryId": "amounts-sharing",
    "title": "Enough for whom?",
    "focus": "Enough for the group",
    "goal": "Reconsider whether there is enough food when more people arrive.",
    "situation": "Dalen closes the food cupboard. Savi sees two more people coming toward the room.",
    "audioPath": "conversations/volume_03/scene_10_vernacular_take_01.mp3",
    "duration": 13.557551020408162,
    "turns": [
      {
        "speaker": "Dalen",
        "start": 0,
        "end": 2.29,
        "celan": "Rinaen morlak worlian.",
        "english": "There is enough bread."
      },
      {
        "speaker": "Savi",
        "start": 2.29,
        "end": 4.59,
        "celan": "Rinaen del serin an thalor.",
        "english": "Two friends are outside."
      },
      {
        "speaker": "Dalen",
        "start": 4.59,
        "end": 7.92,
        "celan": "Lialor'ka? Ra rinaen Lalin emilrav?",
        "english": "Really? Are they hungry?"
      },
      {
        "speaker": "Savi",
        "start": 7.92,
        "end": 10.75,
        "celan": "Lia. Rinaen felin morlak an deni.",
        "english": "Yes. There is little bread here."
      },
      {
        "speaker": "Dalen",
        "start": 10.75,
        "end": 13.557551020408162,
        "celan": "Lia'ser. Nor-talaen I I-ka morlak.",
        "english": "I see. I'll give my bread."
      }
    ]
  },
  {
    "id": "volume-01-scene-29",
    "categoryId": "clarifying-correcting",
    "title": "The forgotten word",
    "focus": "Recovering a forgotten word",
    "goal": "Ask for a forgotten word and confirm that you remember it.",
    "situation": "Nara points at Toren while searching for a familiar word.",
    "audioPath": "conversations/volume_01/scene_29_take_01.mp3",
    "duration": 10.52734693877551,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 4.04,
        "celan": "Kavelzhiraen I kel. Ra rinaen kel mu?",
        "english": "I've forgotten the word. What is it?"
      },
      {
        "speaker": "Toren",
        "start": 4.04,
        "end": 5.07,
        "celan": "Ser.",
        "english": "Friend."
      },
      {
        "speaker": "Nara",
        "start": 5.07,
        "end": 8.37,
        "celan": "Ser! Velzhiraen I an nor-ka.",
        "english": "Friend! I remember now."
      },
      {
        "speaker": "Toren",
        "start": 8.37,
        "end": 10.52734693877551,
        "celan": "Rinaen I Ya-ka ser.",
        "english": "I'm your friend."
      }
    ]
  },
  {
    "id": "volume-02-scene-22",
    "categoryId": "clarifying-correcting",
    "title": "The cooking pot",
    "focus": "Correcting a location",
    "goal": "Correct a misheard instruction and confirm where to put an object.",
    "situation": "Toren confuses the floor with the fire when Nara asks where to put the cooking pot.",
    "audioPath": "conversations/volume_02/scene_22_vernacular_take_01.mp3",
    "duration": 9.247346938775511,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.36,
        "celan": "Va dor Ya krezvek an morlpral.",
        "english": "Put the cooking pot on the floor."
      },
      {
        "speaker": "Toren",
        "start": 2.36,
        "end": 3.26,
        "celan": "An krez?",
        "english": "On the fire?"
      },
      {
        "speaker": "Nara",
        "start": 3.26,
        "end": 6.89,
        "celan": "Ka. An morlpral. Va ver dor Ya krezvek an krez.",
        "english": "No. On the floor. Don't put the pot on the fire."
      },
      {
        "speaker": "Toren",
        "start": 6.89,
        "end": 7.7,
        "celan": "An deni?",
        "english": "Here?"
      },
      {
        "speaker": "Nara",
        "start": 7.7,
        "end": 9.247346938775511,
        "celan": "Lia. An deni.",
        "english": "Yes. Here."
      }
    ]
  },
  {
    "id": "volume-02-scene-28",
    "categoryId": "clarifying-correcting",
    "title": "I didn't hear you",
    "focus": "Asking for repetition",
    "goal": "Explain that you did not hear and ask someone to say it again.",
    "situation": "Nara and Toren clear up an unheard invitation.",
    "audioPath": "conversations/volume_02/scene_28_vernacular_take_01.mp3",
    "duration": 12.93061224489796,
    "turns": [
      {
        "speaker": "Nara",
        "start": 0,
        "end": 2.47,
        "celan": "Ra tha-aenaen Ya I?",
        "english": "Did you hear me?"
      },
      {
        "speaker": "Toren",
        "start": 2.47,
        "end": 4.63,
        "celan": "Ka. Ver tha-aenaen I Ya.",
        "english": "No. I didn't hear you."
      },
      {
        "speaker": "Nara",
        "start": 4.63,
        "end": 7.8,
        "celan": "Tha-rethaen I. Tha-rethnemaen I Ya.",
        "english": "I was worried. I misunderstood you."
      },
      {
        "speaker": "Toren",
        "start": 7.8,
        "end": 10.32,
        "celan": "Lia'ser. Va kel Ya wek'aen.",
        "english": "I see. Say it again."
      },
      {
        "speaker": "Nara",
        "start": 10.32,
        "end": 11.74,
        "celan": "Ra var Ya ser I?",
        "english": "Will you go with me?"
      },
      {
        "speaker": "Toren",
        "start": 11.74,
        "end": 12.93061224489796,
        "celan": "Lialor.",
        "english": "Of course."
      }
    ]
  },
  {
    "id": "volume-02-scene-29",
    "categoryId": "clarifying-correcting",
    "title": "Speak outside",
    "focus": "Clarifying an intention",
    "goal": "Ask why someone wants to move a conversation and understand the reason.",
    "situation": "Toren suggests talking outside because a child is sleeping.",
    "audioPath": "conversations/volume_02/scene_29_vernacular_take_01.mp3",
    "duration": 8.124081632653061,
    "turns": [
      {
        "speaker": "Toren",
        "start": 0,
        "end": 2.05,
        "celan": "Ra kel Inko thalor?",
        "english": "Shall we talk outside?"
      },
      {
        "speaker": "Nara",
        "start": 2.05,
        "end": 3.9,
        "celan": "Ra rinaen belreth?",
        "english": "Is there a problem?"
      },
      {
        "speaker": "Toren",
        "start": 3.9,
        "end": 5.91,
        "celan": "Ka. Vethoraenal felka.",
        "english": "No. The child is sleeping."
      },
      {
        "speaker": "Nara",
        "start": 5.91,
        "end": 8.124081632653061,
        "celan": "Lia'ser. Va noraen Ya I.",
        "english": "I see. Lead me."
      }
    ]
  },
  {
    "id": "volume-03-scene-02",
    "categoryId": "clarifying-correcting",
    "title": "Leave this one empty",
    "focus": "Correcting an assumption",
    "goal": "Explain why an empty chest should stay empty and clarify where food belongs.",
    "situation": "Savi has put food beside an empty storage chest. Dalen moves the chest away from it.",
    "audioPath": "conversations/volume_03/scene_02_vernacular_take_01.mp3",
    "duration": 15.64734693877551,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 4.49,
        "celan": "Rinaen xarvek deni zun. Ra kavelzhiraen Ya morlak?",
        "english": "This chest is empty. Did you forget the bread?"
      },
      {
        "speaker": "Dalen",
        "start": 4.49,
        "end": 7.05,
        "celan": "Ka. Nor-dor Meva saren an deni.",
        "english": "No. Meva will put wheat in this one."
      },
      {
        "speaker": "Savi",
        "start": 7.05,
        "end": 9.39,
        "celan": "Ra dor I morlak an xarvek denya?",
        "english": "Shall I put the bread in that chest by you?"
      },
      {
        "speaker": "Dalen",
        "start": 9.39,
        "end": 13.15,
        "celan": "Lia. Va ver dor Ya morlak an deni.",
        "english": "Yes. Don't put bread in this one."
      },
      {
        "speaker": "Savi",
        "start": 13.15,
        "end": 15.64734693877551,
        "celan": "Lia'ser. Nor-varan deni zun.",
        "english": "Got it. This one will stay empty."
      }
    ]
  },
  {
    "id": "volume-03-scene-03",
    "categoryId": "clarifying-correcting",
    "title": "One too many",
    "focus": "Correcting a count",
    "goal": "Point out an extra tool and agree which tools to take.",
    "situation": "Meva counts the tools Dalen has laid out for her.",
    "audioPath": "conversations/volume_03/scene_03_vernacular_take_01.mp3",
    "duration": 14.759183673469387,
    "turns": [
      {
        "speaker": "Meva",
        "start": 0,
        "end": 3.88,
        "celan": "Rinaen senar karmekin an deni. Tha-aen Inko peth.",
        "english": "There are six tools here. We said five."
      },
      {
        "speaker": "Dalen",
        "start": 3.88,
        "end": 6.74,
        "celan": "Tha-dor I kareth deni an deni.",
        "english": "I put this hammer here."
      },
      {
        "speaker": "Meva",
        "start": 6.74,
        "end": 8.62,
        "celan": "Ra vekaen Ya kareth?",
        "english": "Will you carry the hammer?"
      },
      {
        "speaker": "Dalen",
        "start": 8.62,
        "end": 11.47,
        "celan": "Lia'ser. Va talaen Ya peth karmekin.",
        "english": "All right. Take the five tools."
      },
      {
        "speaker": "Meva",
        "start": 11.47,
        "end": 14.759183673469387,
        "celan": "Lia. Rinaen I-ka korinin woreth an nor-ka.",
        "english": "Yes. My hands are full now."
      }
    ]
  },
  {
    "id": "volume-03-scene-11",
    "categoryId": "clarifying-correcting",
    "title": "The wrong unit",
    "focus": "Correcting a unit",
    "goal": "Clarify a measurement unit and agree to measure again.",
    "situation": "The rope Dalen asked Savi to cut falls far short of the gap.",
    "audioPath": "conversations/volume_03/scene_11_vernacular_take_01.mp3",
    "duration": 12.51265306122449,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 2.67,
        "celan": "Rinaen zhirin senar korineth.",
        "english": "The rope is six handspans long."
      },
      {
        "speaker": "Dalen",
        "start": 2.67,
        "end": 4.21,
        "celan": "Ka. Senar shar.",
        "english": "No. Six strides."
      },
      {
        "speaker": "Savi",
        "start": 4.21,
        "end": 6.39,
        "celan": "Tha-aen Ya korineth.",
        "english": "You said handspans."
      },
      {
        "speaker": "Dalen",
        "start": 6.39,
        "end": 9.14,
        "celan": "Lia'ser. Tha-aen I korineth.",
        "english": "You're right. I said handspans."
      },
      {
        "speaker": "Savi",
        "start": 9.14,
        "end": 12.51265306122449,
        "celan": "Va shan Ya zhirin denya. Nor-shen Inko wek'aen.",
        "english": "Pass me that rope by you. We'll measure again."
      }
    ]
  },
  {
    "id": "volume-03-scene-13",
    "categoryId": "clarifying-correcting",
    "title": "Which five?",
    "focus": "Distinguishing similar words",
    "goal": "Distinguish measures of grain from coins and confirm the intended quantity.",
    "situation": "Meva hears “five” and reaches for the coins. Savi stops her.",
    "audioPath": "conversations/volume_03/scene_13_vernacular_take_01.mp3",
    "duration": 12.66938775510204,
    "turns": [
      {
        "speaker": "Savi",
        "start": 0,
        "end": 2.72,
        "celan": "Peth shen morlak, Meva.",
        "english": "Five measures of grain, Meva."
      },
      {
        "speaker": "Meva",
        "start": 2.72,
        "end": 3.74,
        "celan": "Peth shena?",
        "english": "Five coins?"
      },
      {
        "speaker": "Savi",
        "start": 3.74,
        "end": 7.01,
        "celan": "Ka. Shen morlak. Rinaen shena an xarvek.",
        "english": "No. Measures of grain. The coins are in the chest."
      },
      {
        "speaker": "Meva",
        "start": 7.01,
        "end": 9.8,
        "celan": "Lia'ser. Talaen I shena felath.",
        "english": "Got it. I almost took the coins."
      },
      {
        "speaker": "Savi",
        "start": 9.8,
        "end": 12.66938775510204,
        "celan": "Lia. Va talaen Ya peth shen morlak.",
        "english": "Yes. Take five measures of grain."
      }
    ]
  },
  {
    "id": "volume-03-scene-15",
    "categoryId": "clarifying-correcting",
    "title": "Start at the door",
    "focus": "Agreeing on a reference point",
    "goal": "Identify a different measuring reference and agree to start from the door.",
    "situation": "Savi and Dalen have measured a place for a shelf from different starting points.",
    "audioPath": "conversations/volume_03/scene_15_vernacular_take_01.mp3",
    "duration": 12.826122448979591,
    "turns": [
      {
        "speaker": "Dalen",
        "start": 0,
        "end": 3.33,
        "celan": "Rinaen eshpral tren korineth thal vorkor.",
        "english": "The shelf is three handspans from the door."
      },
      {
        "speaker": "Savi",
        "start": 3.33,
        "end": 5.63,
        "celan": "Tha-shen I thal pralor.",
        "english": "I measured from the table."
      },
      {
        "speaker": "Dalen",
        "start": 5.63,
        "end": 7.18,
        "celan": "Tha-aen I vorkor?",
        "english": "Did I say door?"
      },
      {
        "speaker": "Savi",
        "start": 7.18,
        "end": 8.11,
        "celan": "Ka.",
        "english": "No."
      },
      {
        "speaker": "Dalen",
        "start": 8.11,
        "end": 12.826122448979591,
        "celan": "Lia'ser. Va shan Ya shenzhir. Nor-shen Inko thal vorkor.",
        "english": "Right. Pass the ruler. We'll measure from the door."
      }
    ]
  },
  {
    "id": "volume-03-scene-18",
    "categoryId": "clarifying-correcting",
    "title": "Beyond the table",
    "focus": "Clarifying which object",
    "goal": "Distinguish a nearby object from one farther away and confirm the intended rope.",
    "situation": "The two short ropes on the table will not reach. Meva sees another rope across the room.",
    "audioPath": "conversations/volume_03/scene_18_vernacular_take_01.mp3",
    "duration": 10.997551020408164,
    "turns": [
      {
        "speaker": "Dalen",
        "start": 0,
        "end": 2.59,
        "celan": "Rinaen zhirin deni feleth.",
        "english": "This rope is small."
      },
      {
        "speaker": "Meva",
        "start": 2.59,
        "end": 4.57,
        "celan": "Va shalaen Ya zhirin denla.",
        "english": "Look at that rope over there."
      },
      {
        "speaker": "Savi",
        "start": 4.57,
        "end": 5.37,
        "celan": "Denya?",
        "english": "The one by you?"
      },
      {
        "speaker": "Meva",
        "start": 5.37,
        "end": 7.4,
        "celan": "Ka. Denla, vethvar pralor.",
        "english": "No. That one yonder, behind the table."
      },
      {
        "speaker": "Dalen",
        "start": 7.4,
        "end": 10.997551020408164,
        "celan": "Lia'ser. Va shan Ya zhirin denla an I.",
        "english": "Got it. Pass me that rope over there."
      }
    ]
  }
];
