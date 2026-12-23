// Home draws on the same entries, recordings and destinations as the readers.
(() => {
  const get = id => document.getElementById(id);
  const games = [
    ["pop", "Word Pop", "Pop ten words in a row without a miss."],
    ["flow", "Celan Flow", "Build five sentences without a hint."],
    ["rush", "Celan Rush", "Get ten right in a row without hints to start Golden Rush."],
    ["turn", "Your Turn", "See where a different reply takes you."]
  ];
  // Pair each short gloss with a specific sense in a recorded example.
  const picks = [
    ["dren","Water","PE-V1-0001"], ["thar","Heart","PE-V3-0076"],
    ["shalkinn","Tomorrow","PE-RD1-0005"], ["morldren","Waterfall","PE-AUD104-0004"],
    ["vaar","Peace","PE-S3-0014"], ["shara","Path","PE-ER2-0018"],
    ["morlak","Bread","PE-V4-0058"], ["kinnshal","Dawn","PE-V2-0001"],
    ["ser","Friend","PE-V1-0002"], ["mahrpral","Raft","PE-TVO1-0029"],
    ["verdor","Forest","PE-DR2-0001"], ["vethkinn","Yesterday","PE-RD1-0001"],
    ["krezor","Hearth","PE-V4-0055"], ["phel","Warmth","PE-ER2-0045"],
    ["shal","Light","PE-V1-0034"], ["shalkor","Lamp","PE-V4-0025"],
    ["lun","Moon","PE-LPC1-0001"], ["thalkinn","Today","PE-RD1-0004"]
  ];
  const storageKey = "celan.home.v1";
  let recent, dailyWord, game, resume, conversation, rendered;
  try {
    recent = JSON.parse(localStorage.getItem(storageKey));
    if (!recent) {
      const reader = JSON.parse(localStorage.getItem("celan.raft.reader.v1"));
      if (Number.isInteger(reader?.chapter)) recent = {view:"stories", key:String(reader.chapter+1)};
    }
  } catch {} // Storage can be unavailable when the app is opened from disk.

  function destination({view,key}={}) {
    if (view === "stories" && raftStory[Number(key)-1]) {
      return "Stories · " + raftStory[Number(key)-1].title;
    }
    if (view === "conversations") {
      const scene = window.CELAN_CONVERSATIONS.find(item=>item.id===key);
      if (scene) return "Conversations · " + scene.title;
    }
    if (view === "rules" && key) {
      const topic = grammarTargets(viewerRuleEntries()).find(item=>item.key===key);
      if (topic) return "Grammar Guide · " + (topic.section ? topic.label : topic.rule.rule_name);
    }
    return games.find(([id])=>id===view)?.[1];
  }

  function remember(page) {
    const {view,key} = page;
    if (recent?.view===view && recent?.key===key) return;
    if (!destination(page)) return;
    recent = {view,key};
    try {localStorage.setItem(storageKey,JSON.stringify(recent))} catch {}
  }

  function showResume() {
    const title = destination(recent || {});
    resume = title ? recent : {view:"rules",key:"GR-V1-0008"};
    get("resumeLabel").textContent = title ? "Pick up where you left off" : "Start here";
    get("resumeTitle").textContent = title || "How Celan makes meaning";
    get("resumeAction").textContent = !title ? "Explore" : games.some(([id])=>id===resume.view) ? "Open game" : "Continue";
  }

  function greeting(hour) {
    if (hour>=5 && hour<12) return ["Nekvar","Good morning"];
    if (hour>=12 && hour<17) return ["Kelithor","Good afternoon"];
    if (hour>=17 && hour<22) return ["Tlosen","Good evening"];
    return ["Zhilva","Hello"];
  }

  function dailyExample(day) {
    for (let i=0;i<picks.length;i++) {
      const [id,meaning,entry] = picks[(day+i)%picks.length];
      const group = appHeadwords.get(id);
      const example = group?.canonicalExamples.direct.find(row=>row.entry_id===entry);
      if (example && exampleRecording(example)?.path && audioCatalog.headwords[id]?.path) {
        return {group,meaning,example};
      }
    }
  }

  function showWord(day) {
    const item = dailyExample(day);
    get("homeWord").hidden = !item;
    if (!item) return;
    const {group,meaning,example} = item;
    dailyWord = group.term;
    const term = escapeMarkup(displayHeadword(group));
    get("homeWord").innerHTML = `
      <div class="today-term"><strong lang="x-celan">${term}</strong>${audioButton(audioCatalog.headwords[group.id],group.term)}</div>
      <div class="today-meaning">${escapeMarkup(meaning)}</div>
      <div class="today-line"><span lang="x-celan">${escapeMarkup(example.celan_text)}</span>${audioButton(exampleRecording(example),example.celan_text,true)}</div>
      <div class="today-translation">${escapeMarkup(example.translation)}</div>`;
    attachAudioButtons(get("homeWord"));
  }

  function showDiscovery(day) {
    // When Continue already leads to the raft, offer another way into Ohnosha.
    const scenes = window.CELAN_CONVERSATIONS;
    conversation = resume.view==="stories" && scenes[day%scenes.length];
    get("homeStoryTitle").textContent = conversation ? conversation.title : "A Day’s Journey with the Raft";
    get("homeStoryAction").textContent = conversation ? "Open conversation" : "Read and listen";
    if (conversation) {
      const art = conversation.id==="volume-02-scene-06" ? "doors" : "chat";
      get("homeStoryArt").innerHTML = `<img src="./conversation-${art}.svg" alt="">`;
    } else {
      // Keep the preview's paint IDs distinct from those in the full reader.
      get("homeStoryArt").innerHTML = raftArt.landscape(0).replace(/(id="|#)(sky|light)\b/g,"$1home-$2");
    }
  }

  function render(now=new Date()) {
    if (!state.groupedEntries.length) return;
    showResume();
    const day = Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000;
    const [term,meaning] = greeting(now.getHours());
    const stamp = day + term + (resume.view==="stories");
    if (stamp === rendered) return;
    const entry = state.expressions.find(item=>item.celan_expression===term);
    const clip = audioCatalog.phrases[entry?.expression_id];
    get("homeGreeting").innerHTML = `<span lang="x-celan">${term}!</span>${audioButton(clip,term)}`;
    get("homeEnglish").textContent = meaning + "!";
    attachAudioButtons(get("homeGreeting"));
    showWord(day);
    game = games[day%games.length];
    get("homeGameName").textContent = game[1];
    get("homeChallenge").textContent = game[2];
    get("homeGameArt").innerHTML = get(game[0]+"ViewBtn").querySelector("svg")?.outerHTML || "";
    showDiscovery(day);
    rendered = stamp;
  }

  get("homeSearch").addEventListener("submit", event=>{
    event.preventDefault();
    const query = get("homeQuery").value.trim();
    const word = query && appHeadwords.get(normalizeHeadword(query));
    if (word) return jumpToHeadword(word.term);
    const exactMeaning = query && state.groupedEntries.some(group=>
      group.englishSenses.some(sense=>englishMeaningScore(sense.meaning,query)===3));
    navigatePage(()=>{
      displayPage({view:"dictionary", query,mode:exactMeaning ? "english" : "all",listScroll:0});
      els.searchInput.focus({preventScroll:true});
    });
  });
  get("homeResume").addEventListener("click",()=>{
    if (resume) navigatePage(()=>displayPage(resume));
  });
  get("homeGame").addEventListener("click",()=>openView(game[0]));
  get("homeStory").addEventListener("click",()=>{
    if (!conversation) return openView("stories");
    navigatePage(()=>displayPage({view:"conversations",key:conversation.id,scrollY:0}));
  });
  get("homeEntry").addEventListener("click",()=>dailyWord ? jumpToHeadword(dailyWord) : openView("dictionary"));
  window.addEventListener("focus",()=>{if (state.activeView==="home") render()});
  window.CelanHome = {render,remember};
})();
