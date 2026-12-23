(() => {
  const get = id => document.getElementById(id);
  const storageKey="celan.raft.reader.v1";
  let memory={};
  try {memory=JSON.parse(localStorage.getItem(storageKey))||{}} catch {}
  let index=Number.isInteger(memory.chapter)&&raftStory[memory.chapter]?memory.chapter:0;
  const saved=new Set(Array.isArray(memory.words)?memory.words:[]);
  const modes=["Book","Parallel","Immersion"];
  let mode=modes.includes(memory.mode)?memory.mode:"Book";
  let currentWord;
  const speakers=[
    [null,"Savi","Meva",null,"Dalen","Toren","Dalen","Nara"],
    ["Dalen","Nara",null,"Toren","Nara","Meva","Savi","Toren"],
    [null,"Dalen",null,"Toren","Meva",null,"Nara","Dalen"],
    [null,"Dalen","Nara",null,"Toren",null,"Toren",null],
    ["Toren",null,null,null,"Meva","Nara","Toren","Savi"]
  ];
  function remember(){
    try{localStorage.setItem(storageKey,JSON.stringify({chapter:index,mode,words:[...saved]}))}catch{}
    get("storySaved").textContent="Saved words · "+saved.size;
  }
  function setMode(next){
    mode=next;
    if(mode==="Immersion")window.raftPlayer.celan();
    get("storiesView").classList.toggle("celan-only",mode==="Immersion");
    get("storiesView").classList.toggle("parallel",mode==="Parallel");
    modes.forEach(m=>get("story"+m).setAttribute("aria-pressed",String(m===mode)));
    remember();
  }
  modes.forEach(m=>get("story"+m).addEventListener("click",()=>setMode(m)));
  const chapterButtons = raftStory.map(({title}, i) => {
    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const number = document.createElement("span");
    number.className = "story-chapter-number";
    number.textContent = String(i + 1).padStart(2, "0");
    number.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = raftArt.scenes[i][0];
    button.title=title;
    button.setAttribute("aria-label",name.textContent+" · "+title);
    button.append(number, name);
    button.addEventListener("click", () => window.celanNavigate(()=>renderChapter(i)));
    row.appendChild(button);
    get("storyContents").appendChild(row);
    return button;
  });

  const variants = new Map();
  function entry(word) {
    const key = normalizeHeadword(word);
    const base = key.replace(/^(tha|nor)-/, "").replace(/-(ya|ka)$/, "");
    return appHeadwords.get(key) || appHeadwords.get(base) || variants.get(base)
      || (base.endsWith("in") && appHeadwords.get(base.slice(0, -2)));
  }

  function linkedPassage(celan) {
    return celan.split(/(\s+)/).map(chunk => {
      const parts = chunk.split(/([a-zA-Z]+(?:['’-][a-zA-Z]+)*)/);
      const markup = parts.map((token, i) => i % 2 && entry(token)
        ? '<button type="button" aria-haspopup="dialog">' + escapeMarkup(token) + '</button>'
        : escapeMarkup(token)).join("");
      return parts.length === 3 && (parts[0] || parts[2])
        ? '<span class="story-word-with-punctuation">' + markup + '</span>' : markup;
    }).join("");
  }

  function renderChapter(i, move = true) {
    if (!raftStory[i]) return;
    index = i;
    window.raftPlayer.show(i);
    get("storyArt").innerHTML=raftArt.landscape(i);
    get("storiesView").style?.setProperty("--scene",raftArt.scenes[i][6]);
    setMode(mode);
    chapterButtons.forEach((button, chapter) => button.setAttribute("aria-current", chapter === i ? "step" : "false"));
    const {title, intro, lines} = raftStory[i];
    get("storyHeading").textContent = title;
    get("storyIntro").textContent = intro;
    get("storyCount").textContent = (i + 1) + " / " + raftStory.length;
    get("storyPrev").disabled = i === 0;
    get("storyNext").disabled = i === raftStory.length - 1;
    get("storyPrevTitle").textContent = raftStory[i - 1]?.title || "";
    get("storyNextTitle").textContent = raftStory[i + 1]?.title || "";
    const hasAudio = window.raftPlayer.hasAudio(i);
    get("storyLines").innerHTML = lines.map(([celan, english],j) => {
      const speaker=speakers[i][j];
      const voice=speaker?'<div class="story-voice">'+raftArt.portrait(speaker)+speaker+'</div>':'';
      return '<div class="story-passage">'+voice+'<p class="story-celan" lang="x-celan">' + (hasAudio?window.raftPlayer.wrap(j,"celan",linkedPassage):linkedPassage(celan))
        + '</p><p class="story-translation" lang="en">' + (hasAudio?window.raftPlayer.wrap(j,"english",escapeMarkup):escapeMarkup(english)) + '</p></div>';
    }).join("");
    if (move) {
      get("storyHeading").focus({preventScroll:true});
      get("storiesView").scrollIntoView({block:"start"});
    }
  }

  get("storyLines").addEventListener("click", event => {
    if (event.target.tagName !== "BUTTON") return;
    window.celanNavigate(()=>showWord(entry(event.target.textContent)));
  });
  function showWord(group){
    if(!group)return;
    window.raftPlayer.pause();
    currentWord=normalizeHeadword(group.term);
    const parts=state.familyIndex?.get(group.id)?.components||[];
    get("storyTerm").textContent=group.term;
    get("storyMeanings").innerHTML='<div class="story-sound">'+audioButton(audioCatalog.headwords[group.id],group.term)
      +escapeMarkup(group.pronunciation||"")+'</div>'+displayUses(group).map(s =>
        '<p><span class="story-word-type">' + escapeMarkup(s.type) + '</span> '
        + escapeMarkup(s.meaning) + '</p>').join("")
      +(parts.length>1?'<h5>Inside the word</h5>'+parts.map(p=>'<p><b>'+escapeMarkup(p.form)+'</b> '+escapeMarkup(p.meaning||"")+'</p>').join(""):"");
    attachAudioButtons(get("storyMeanings"));
    get("storySave").hidden=false;
    get("storySave").textContent=saved.has(currentWord)?"Remove from saved words":"Save word";
    if(!get("storyGloss").open)get("storyGloss").showModal();
  }
  get("storySave").addEventListener("click",()=>{
    if(saved.has(currentWord))saved.delete(currentWord);
    else saved.add(currentWord);
    remember();
    get("storySave").textContent=saved.has(currentWord)?"Remove from saved words":"Save word";
  });
  get("storySaved").addEventListener("click",()=>window.celanNavigate(showSaved));
  function showSaved(){
    window.raftPlayer.pause();
    get("storyTerm").textContent="Saved words";
    get("storySave").hidden=true;
    const list=get("storyMeanings");
    list.innerHTML=saved.size?"":"<p>Tap a Celan word in the story and choose Save word to keep it here.</p>";
    for(const key of saved){
      const group=appHeadwords.get(key);
      if(!group)continue;
      const btn=document.createElement("button");
      btn.type="button";btn.textContent=group.term;
      btn.addEventListener("click",()=>window.celanNavigate(()=>showWord(group)));
      list.appendChild(btn);
    }
    get("storyGloss").showModal();
  }
  get("storyTrack").addEventListener("change",()=>{
    if(mode==="Immersion"&&get("storyTrack").value!=="celan")setMode("Book");
  });
  get("storyPrev").addEventListener("click", () => window.celanNavigate(()=>renderChapter(index - 1)));
  get("storyNext").addEventListener("click", () => window.celanNavigate(()=>renderChapter(index + 1)));
  function open(page={}) {
    if (!variants.size) {
      for (const group of appHeadwords.values()) {
        for (const variant of group.canonicalMetadata?.variants || []) {
          if (variant.form) variants.set(normalizeHeadword(variant.form), group);
        }
      }
    }
    const requested = Number(page.key)-1;
    if(modes.includes(page.storyMode)) mode=page.storyMode;
    renderChapter(raftStory[requested] ? requested : index, false);
    if(page.gloss===":saved") showSaved();
    else if(page.gloss) showWord(appHeadwords.get(page.gloss));
  }
  window.CelanStories = {open, snapshot:()=>({
    key:String(index+1),storyMode:mode,
    gloss:get("storyGloss").open ? (get("storySave").hidden ? ":saved" : currentWord) : null
  })};
})();
