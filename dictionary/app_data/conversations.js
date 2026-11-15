/* Written text: audio/conversations/volume_01/CELAN_AND_ENGLISH.md.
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
  }
];
