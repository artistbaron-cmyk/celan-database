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
  const jump=get("raftJump");
  const chapterButtons = raftStory.map(({title}, i) => {
    const option=document.createElement("option");
    option.value=String(i);
    option.textContent=(i+1)+" · "+title;
    jump.appendChild(option);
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
    button.addEventListener("click", () => window.celanNavigate(()=>jumpTo(i)));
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

  const player=window.raftPlayer;
  const root=get("storiesView");
  const listening=()=>get("storyListen").checked;
  let rendered=false, coverIndex;
  function cover(i){
    if(coverIndex===i)return;
    coverIndex=i;
    get("storyArt").innerHTML=raftArt.landscape(i);
    get("storyHeading").textContent=raftStory[i].celanTitle;
    get("raftEnglishTitle").textContent=raftStory[i].title;
    get("storyIntro").textContent=raftStory[i].intro;
  }

  function renderBook(){
    if(rendered)return;
    get("storyLines").innerHTML=raftStory.map(({title,celanTitle,intro,lines},i)=>{
      // The original scenes share gradient names when displayed individually.
      const scene=i?raftArt.landscape(i).replace(/(id="|url\(#)(sky|light)/g,"$1raft-"+i+"-$2"):"";
      const opening=i?`<header class="story-cover raft-cover">
          <div class="raft-scene">${scene}</div>
          <div class="story-titles"><small>Chapter 0${i+1}</small>
            <h4 id="raftHeading${i}" tabindex="-1" lang="x-celan">${escapeMarkup(celanTitle)}</h4><p>${escapeMarkup(title)}</p>
          </div>
        </header><p class="raft-intro">${escapeMarkup(intro)}</p>`:"";
      const content=lines.map(([celan,english],j)=>{
        const speaker=speakers[i][j];
        const voice=speaker?'<div class="story-voice">'+raftArt.portrait(speaker)+speaker+'</div>':'';
        const ce=player.hasAudio(i)?player.wrap(i,j,"celan",linkedPassage):linkedPassage(celan);
        const en=player.hasAudio(i)?player.wrap(i,j,"english",escapeMarkup):escapeMarkup(english);
        return '<div class="story-passage">'+voice+'<p class="story-celan" lang="x-celan">'+ce+'</p><p class="story-translation" lang="en">'+en+'</p></div>';
      }).join("");
      return `<section class="raft-chapter" id="raftChapter${i}" aria-labelledby="${i?'raftHeading'+i:'storyHeading'}" style="--scene:${raftArt.scenes[i][6]}">${opening}${content}</section>`;
    }).join("");
    rendered=true;
  }

  player.onChapter=i=>{
    index=i;
    cover(listening()?i:0);
    jump.value=String(i);
    get("raftCurrent").textContent=(i+1)+" · "+raftArt.scenes[i][0];
    root.style?.setProperty("--scene",raftArt.scenes[listening()?i:0][6]);
    chapterButtons.forEach((button,n)=>button.setAttribute("aria-current",n===i?"step":"false"));
    get("storyCount").textContent=(i+1)+" / "+raftStory.length;
    get("storyPrev").disabled=i===0;
    get("storyNext").disabled=i===raftStory.length-1;
    get("storyPrevTitle").textContent=raftStory[i-1]?.title||"";
    get("storyNextTitle").textContent=raftStory[i+1]?.title||"";
    remember();
  };

  function scrollToChapter(i){
    const section=get("raftChapter"+i);
    if(!i||listening())root.scrollIntoView({block:"start"});
    else {
      const controls=get("storyPlayer").getBoundingClientRect?.().height||0;
      section.style?.setProperty("--raft-clearance",controls+24+"px");
      section.scrollIntoView({block:"start"});
    }
  }
  function jumpTo(i){
    if(!raftStory[i])return;
    player.show(i);
    scrollToChapter(i);
    get(i&&!listening()?"raftHeading"+i:"storyHeading").focus({preventScroll:true});
  }
  jump.addEventListener("change",()=>window.celanNavigate(()=>jumpTo(Number(jump.value))));
  get("raftTop").addEventListener("click",()=>window.celanNavigate(()=>jumpTo(0)));

  // Scrolling selects the chapter for the next play. An active recording owns
  // the player until paused, so browsing ahead cannot interrupt the narrator.
  let framePending=false;
  function followScroll(){
    framePending=false;
    if(!rendered||root.classList.contains("hidden")||root.classList.contains("serdel-active")
      ||listening()||player.playing||get("storyGloss").open)return;
    const edge=Math.max(get("storyPlayer").getBoundingClientRect().bottom+32,window.innerHeight*.3);
    let visible=0;
    for(let i=1;i<raftStory.length;i++){
      if(get("raftChapter"+i).getBoundingClientRect().top>edge)break;
      visible=i;
    }
    if(index!==visible)player.show(visible);
  }
  window.addEventListener("scroll",()=>{
    if(!framePending&&rendered){
      framePending=true;
      window.requestAnimationFrame(followScroll);
    }
  },{passive:true});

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
    if(get("storiesView").classList.contains("serdel-active"))return;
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
  get("storyPrev").addEventListener("click", () => window.celanNavigate(()=>jumpTo(index - 1)));
  get("storyNext").addEventListener("click", () => window.celanNavigate(()=>jumpTo(index + 1)));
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
    renderBook();
    player.show(raftStory[requested]?requested:index);
    setMode(mode);
    if(page.scrollY==null&&index&&!listening())window.requestAnimationFrame(()=>{
      if(!root.classList.contains("hidden")&&!root.classList.contains("serdel-active"))scrollToChapter(index);
    });
    if(page.gloss===":saved") showSaved();
    else if(page.gloss) showWord(appHeadwords.get(page.gloss));
  }
  window.CelanStories = {open, snapshot:()=>({
    key:String(index+1),storyMode:mode,
    gloss:get("storyGloss").open ? (get("storySave").hidden ? ":saved" : currentWord) : null
  })};
})();
