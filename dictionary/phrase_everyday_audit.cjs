// Run with node app_runtime.test.cjs --everyday-audit from dictionary.
// Fixed prompts keep comparisons stable across dictionary rebuilds.
const prompts={
  'Greetings and names':"Hello|Good morning|Good night|How are you?|I’m fine|What’s your name?|My name is Baron|I’m May|Nice to meet you|See you tomorrow",
  'People and relationships':"Who are your friends?|Will you be my friend?|She is my sister|Is she your sister?|Where is my brother?|Who is that?|I love you|I miss you|Trust me|Who do you trust?",
  'Needs and feelings':"I’m hungry|I’m thirsty|I need water|I want some food|I’m tired|I feel sick|Are you okay?|I’m scared|I’m happy|I need help",
  'Food and drink':"I drink water|I’m drinking water|Are you hungry?|What do you want to eat?|Can I have some water?|I like tea|We ate bread|I’m cooking dinner|The food is good|Please give me water",
  'Home and movement':"Where are you going?|I’m going home|Are we going home tomorrow?|Come here|I’m at home|I’m going to the market|How do I get home?|Where do you live?|I’m on my way|Go away",
  'Time and plans':"What time is it?|When will you come?|I went home yesterday|I’ll go home tomorrow|We’re going home tomorrow morning|Are you free today?|Let’s go home|Let’s meet tomorrow|Let’s eat|Are you ready?",
  'Help and requests':"Help me|Can you help me?|Please help me|Wait for me|Hold my hand|Can I borrow your book?|Open the door|Please sit down|Don’t leave me|Give it to me",
  'Possession and finding things':"My name|My water|My friends|My sister|Our home|Where is my coat?|I have a book|Do you have water?|I lost my shoes|Is this yours?",
  'Shopping and quantities':"How much is this?|How many coins do you have?|I have two coins|I want to buy bread|I bought bread|Give me three coins|I need more water|That’s enough|Two friends|Can we share?",
  'Understanding and repair':"I don’t understand|Do you understand me?|What does that mean?|Say it again|Please speak slowly|I don’t know|I’m sorry|Thank you|You’re welcome|Can you repeat that?",
  'Questions and negatives':"Who is going home?|Who will go home?|Who will be my friend?|Why are you here?|Where were you yesterday?|Aren’t you hungry?|I don’t want to go|I won’t go home|Don’t trust him|Let’s not go home",
  'Longer thoughts':"I’m hungry and I’m tired|I’m hungry and thirsty|I’ll go if you go|If you go home, I will rest|I stayed home because I was sick|I want you to help me|I want to go home|I’m going home with my friend|I’m still waiting|I tried to help you"
};
module.exports=function audit(analyze,scenes,withoutScenes){
  const key=s=>s.toLowerCase().trim().replace(/[.!?]+$/,'');
  const results=[];
  for(const [topic,list] of Object.entries(prompts)){
    for(const input of list.split('|')){
      const {choices,message,mode,alternatives}=analyze(input);
      const first=choices[0];
      const status=!first?(mode==='clarify'?'Clarify':'Declined'):first.source?.label==='Dictionary'?'Gloss':first.source?'Source':'Built';
      results.push({topic,input,status,forms:choices.map(c=>c.text),message,alternatives});
    }
  }
  // Separate controls from coverage. A refusal can be the best answer here.
  const controls=[
    ["See you","^va shalaen Ya Ya"],["Love you","^va ohmaen Ya Ya"],["See you tomorrow","^va shalaen Ya Ya"],
    ...["I am Here","I am Ready","I’m Fine","I’m Scared"].map(q=>[q,"^Aen I kelrin-ian"]),
    ...["Go home yesterday","Don’t go home yesterday","I am going home yesterday","I will go home yesterday",
      "I went home tomorrow","Let’s go home yesterday","Trust me completely","I do not want to see you"].map(q=>[q,"."])
  ].map(([input,pattern])=>{
    const forms=analyze(input).choices.map(c=>c.text);
    return {input,forms,flag:forms.some(text=>new RegExp(pattern,'i').test(text))};
  });
  const turns=scenes.flatMap(s=>s.turns.map((t,i)=>{
    const inspect=fn=>{
      const choices=fn(t.english).choices;
      return choices.some(c=>key(c.text)===key(t.celan))?'Match':choices.length?'Other':'Declined';
    };
    return {scene:s.id,turn:i+1,topic:s.categoryId,input:t.english,expected:t.celan,normal:inspect(analyze),withoutScenes:inspect(withoutScenes),firstWithoutScenes:withoutScenes(t.english).choices[0]?.text};
  }));
  return {results,controls,turns};
};
