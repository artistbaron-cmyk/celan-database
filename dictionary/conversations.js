(() => {
  "use strict";
  const navigate = window.celanNavigate || (change => change());
  const scenes = window.CELAN_CONVERSATIONS || [];
  const categories = window.CELAN_CONVERSATION_CATEGORIES || [];
  let scene = scenes[0];
  const byId = id => document.getElementById(`conversation${id}`);
  const audio = byId("Audio");
  if (!scene || !audio || typeof audio.play !== "function") return;

  const transcript = byId("Transcript");
  const playButton = byId("Play");
  const seek = byId("Seek");
  const loopButton = byId("Loop");
  const status = byId("Status");
  const categoryGrid = byId("Categories");
  const collection = byId("Collection");
  const sceneList = byId("SceneList");
  const picker = byId("Picker");
  const narrowScreen = window.matchMedia?.("(max-width: 950px)");
  let categoryId = scene.categoryId;
  let turnButtons = [];
  let sceneButtons = [];
  const escape = text => String(text).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
  const clock = seconds => {
    const whole = Math.floor(Math.max(0, seconds));
    return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
  };
  let frame = null;
  let loopIndex = null;
  let stopAt = null;
  let pendingSeek = null;
  let request = 0;
  let wantsPlayback = false;
  let lastPlaying = null;
  const setText = (element, text) => {
    if (element.textContent !== text) element.textContent = text;
  };
  const duration = () => Number.isFinite(audio.duration) ? audio.duration : scene.duration;
  const turnAt = time => Math.max(0, scene.turns.findLastIndex(turn => time >= turn.start));
  const position = () => pendingSeek ?? audio.currentTime;

  const categoryScenes = () => scenes.filter(item => item.categoryId === categoryId);

  function closeBrowse() {
    collection.classList.remove("is-browsing");
    byId("BrowseToggle").setAttribute("aria-expanded", "false");
    byId("BrowseToggle").textContent = "Browse";
  }

  function resetReadingOptions() {
    byId("Context").open = !narrowScreen?.matches;
    byId("PlaybackOptions").open = !narrowScreen?.matches;
    // Move the actual element so keyboard and reading order match the layout.
    const afterPlayer = byId(narrowScreen?.matches ? "TranscriptHelp" : "Navigation");
    afterPlayer.before(byId("Player"));
  }
  narrowScreen?.addEventListener?.("change", () => {
    resetReadingOptions();
    closeBrowse();
  });

  function renderTranscript() {
    transcript.innerHTML = scene.turns.map((turn, index) => `
    <li class="conversation-turn">
      <button type="button" class="conversation-turn-button" data-turn="${index}" aria-label="Play line ${index + 1}, ${escape(turn.speaker)}: ${escape(turn.celan)}">
        <span class="conversation-speaker"><span class="speaker-dot speaker-dot--${turn.speaker.toLowerCase()}" aria-hidden="true"></span>${escape(turn.speaker)}</span>
        <span><span class="conversation-celan">${escape(turn.celan)}</span><span class="conversation-english">${escape(turn.english)}</span></span>
        <span class="conversation-line-icon" aria-hidden="true">▶</span>
      </button>
    </li>`).join("");
    turnButtons = [...transcript.querySelectorAll("[data-turn]")];
    turnButtons.forEach((button, index) => button.addEventListener("click", () => {
      stopAt = null;
      if (loopIndex !== null) loopIndex = index;
      moveTo(scene.turns[index].start);
      play();
    }));
  }

  function showScene(id) {
    const next = categoryScenes().find(item => item.id === id);
    if (!next) return;
    pause();
    pendingSeek = null;
    stopAt = null;
    loopIndex = null;
    audio.removeAttribute("src");
    audio.load();
    scene = next;
    closeBrowse();
    resetReadingOptions();
    lastPlaying = null;
    status.textContent = "";
    byId("Title").textContent = scene.title;
    byId("Situation").textContent = scene.situation;
    byId("Goal").innerHTML = `<span>Practise</span> ${escape(scene.goal)}`;
    byId("Speakers").innerHTML = [...new Set(scene.turns.map(turn => turn.speaker))].map(speaker => `<span><span class="speaker-dot speaker-dot--${speaker.toLowerCase()}" aria-hidden="true"></span>${escape(speaker)}</span>`).join("");
    sceneButtons.forEach(button => {
      const current = button.dataset.scene === id;
      button.classList.toggle("active", current);
      if (current) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
    picker.value = id;
    const currentScenes = categoryScenes();
    const index = currentScenes.findIndex(item => item.id === id);
    const previous = currentScenes[index - 1];
    byId("Previous").disabled = !previous;
    byId("PreviousTitle").textContent = previous?.title || "First conversation";
    byId("Previous").setAttribute("aria-label", previous ? `Previous conversation: ${previous.title}` : "Previous conversation, first in this collection");
    const following = currentScenes[index + 1];
    byId("NextLabel").textContent = following ? "Next →" : "All categories →";
    byId("NextTitle").textContent = following?.title || "Choose another collection";
    byId("Next").setAttribute("aria-label", following ? `Next conversation: ${following.title}` : "All categories, choose another collection");
    renderTranscript();
    update();
    if (narrowScreen?.matches) {
      byId("Title").focus({preventScroll:true});
      byId("Title").scrollIntoView({block:"start"});
    }
  }

  function showCategory(id, selectedId) {
    const category = categories.find(item => item.id === id);
    if (!category || !scenes.some(item => item.categoryId === id)) return;
    categoryId = id;
    byId("Intro").classList.add("hidden");
    categoryGrid.classList.add("hidden");
    collection.classList.remove("hidden");
    byId("CollectionTitle").textContent = category.title;
    byId("CollectionDescription").textContent = category.description;
    sceneList.innerHTML = categoryScenes().map(item => `<button class="conversation-scene" type="button" data-scene="${escape(item.id)}" aria-controls="conversationTranscript"><span><strong>${escape(item.title)}</strong><small>${escape(item.focus)}</small></span><span aria-hidden="true">→</span></button>`).join("");
    sceneButtons = [...sceneList.querySelectorAll("[data-scene]")];
    sceneButtons.forEach(button => button.addEventListener("click", () => navigate(()=>showScene(button.dataset.scene))));
    picker.innerHTML = categoryScenes().map(item => `<option value="${escape(item.id)}">${escape(item.title)}</option>`).join("");
    showScene(selectedId || categoryScenes()[0].id);
    if (!narrowScreen?.matches) byId("CollectionTitle").focus({preventScroll:true});
  }

  function showCategories(focus = false) {
    pause();
    stopAt = null;
    loopIndex = null;
    closeBrowse();
    byId("Intro").classList.remove("hidden");
    categoryGrid.classList.remove("hidden");
    collection.classList.add("hidden");
    if (focus) categoryGrid.querySelector("[data-category]")?.focus();
  }

  const icons = {
    "people-connection":"M3 20v-2a6 6 0 0 1 12 0v2M9 4a3 3 0 1 0 .01 0M16 5a3 3 0 0 1 0 6m1 2q5 1 5 7",
    "everyday-needs":"M3 8h15v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-7-7ZM18 9h1a3 3 0 0 1 0 6h-1M8 2v3m5-3v3",
    "asking-help":"M2 14h4l3-2h6a2 2 0 0 1 0 4h-4m5 0 4-3q4-1 2 2l-6 5H8l-6-2M12 10C1 4 10 0 12 5c3-5 10-1 0 5Z",
    "plans-invitations":"M4 5h16v16H4ZM4 10h16M8 3v4m8-4v4M9 15l2 2 4-4",
    "things-places":"M12 22S4 14 4 10a8 8 0 1 1 16 0q0 4-8 12ZM12 7a3 3 0 1 0 .01 0",
    "amounts-sharing":"M12 3v18M4 6h16M4 6l-3 9h6L4 6Zm16 0-3 9h6l-3-9ZM8 21h8",
    "clarifying-correcting":"M3 3h18v14H9l-6 5ZM9 8a3 3 0 1 1 5 2l-2 1m0 3v.1"
  };
  const icon = path=>`<svg class="scene-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${path}"/></svg>`;
  let feature=scenes.find(item=>item.id==='volume-02-scene-06') || scenes[0];
  function renderFeature(){
    byId('FeatureTitle').textContent=feature.title;
    byId('FeatureLine').textContent=feature.situation;
    byId('FeatureLabel').textContent='Listen in · '+clock(Math.round(feature.duration));
    byId('FeatureArt').src=feature.id==='volume-02-scene-06'?'./conversation-doors.svg':'./conversation-chat.svg';
  }
  function playScene(item){
    navigate(()=>showCategory(item.categoryId,item.id));
    play();
  }
  renderFeature();
  byId('FeatureNext').addEventListener('click',()=>{
    feature=scenes[(scenes.indexOf(feature)+1)%scenes.length];
    renderFeature();
  });
  byId('FeaturePlay').addEventListener('click',()=>playScene(feature));
  categoryGrid.innerHTML = categories.map(category => {
    const count = scenes.filter(item => item.categoryId === category.id).length;
    const content = `${icon(icons[category.id]||icons["people-connection"])}<span class="conversation-category-title">${escape(category.title)}</span><span class="conversation-category-copy">${escape(category.description)}</span>`;
    return count ? `<button class="conversation-category" type="button" data-category="${escape(category.id)}" aria-controls="conversationCollection">${content}<span class="conversation-category-footer"><span class="scene-sr">Explore collection</span><span aria-hidden="true">→</span></span></button>` : `<article class="conversation-category conversation-category--upcoming" aria-label="${escape(category.title)}"><h3 class="conversation-category-title">${escape(category.title)}</h3><p class="conversation-category-copy">${escape(category.description)}</p><span class="conversation-category-status">Not added yet</span></article>`;
  }).join("");
  categoryGrid.innerHTML+=`<button type="button" class="conversation-category scene-shuffle" id="conversationShuffle">
    ${icon("M3 6h3q3 0 6 6t6 6h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3")}
    <span class="conversation-category-title">Surprise me</span>
    <span class="conversation-category-copy">Play a conversation from any collection.</span></button>`;
  byId("Shuffle").addEventListener("click",()=>playScene(scenes[Math.floor(Math.random()*scenes.length)]));
  categoryGrid.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => navigate(()=>showCategory(button.dataset.category))));
  byId("CategoriesBack").addEventListener("click", () => navigate(()=>showCategories(true)));
  byId("BrowseToggle").addEventListener("click", () => {
    const open = collection.classList.toggle("is-browsing");
    byId("BrowseToggle").setAttribute("aria-expanded", String(open));
    byId("BrowseToggle").textContent = open ? "Close browse" : "Browse";
    if (open) picker.focus();
  });
  picker.addEventListener("change", () => navigate(()=>showScene(picker.value)));
  byId("Previous").addEventListener("click", () => {
    const index = categoryScenes().findIndex(item => item.id === scene.id);
    if (index > 0) { navigate(()=>showScene(categoryScenes()[index - 1].id)); byId("Title").focus(); }
  });
  byId("Next").addEventListener("click", () => {
    const index = categoryScenes().findIndex(item => item.id === scene.id);
    const following = categoryScenes()[index + 1];
    if (following) { navigate(()=>showScene(following.id)); byId("Title").focus(); }
    else navigate(()=>showCategories(true));
  });

  function update() {
    const time = position();
    const index = turnAt(time);
    const playing = !audio.paused && !audio.ended;
    // Keep the button's children stable while the audio clock advances, including
    // between pointer-down and pointer-up when someone clicks Pause.
    if (playing !== lastPlaying) {
      playButton.innerHTML = `<span aria-hidden="true">${playing ? "❚❚" : "▶"}</span><span>${playing ? "Pause" : "Play"}</span>`;
      playButton.setAttribute("aria-label", playing ? "Pause conversation" : "Play conversation");
      lastPlaying = playing;
    }
    seek.max = String(duration());
    seek.value = String(time);
    seek.setAttribute("aria-valuetext", `${clock(time)} of ${clock(duration())}`);
    setText(byId("Time"), `${clock(time)} / ${clock(duration())}`);
    setText(byId("Position"), audio.ended ? "Finished" : `${scene.turns[index].speaker} · ${index + 1} / ${scene.turns.length}`);
    setText(loopButton, loopIndex === null ? "Loop line" : `Looping line ${loopIndex + 1}`);
    loopButton.setAttribute("aria-pressed", String(loopIndex !== null));
    turnButtons.forEach((button, i) => {
      button.classList.toggle("is-current", i === index);
      button.classList.toggle("is-speaking", i === index && playing);
      if (i === index) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
      setText(button.querySelector(".conversation-line-icon"), i === index && playing ? "♪" : "▶");
    });
  }

  function ensureSource() {
    if (audio.getAttribute("src")) return;
    const base = (window.CELAN_AUDIO_BASE || "../audio").replace(/\/+$/, "");
    audio.src = `${base}/${scene.audioPath}`;
  }

  function moveTo(time) {
    ensureSource();
    const target = Math.min(Math.max(0, time), duration());
    pendingSeek = audio.readyState === 0 ? target : null;
    audio.currentTime = target;
    update();
  }

  function pause() {
    wantsPlayback = false;
    request++;
    audio.pause();
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    update();
  }

  async function play() {
    ensureSource();
    wantsPlayback = true;
    status.textContent = "";
    const currentRequest = ++request;
    try { await audio.play(); }
    catch (error) {
      if (currentRequest !== request || error.name === "AbortError") return;
      wantsPlayback = false;
      status.textContent = "The recording could not play. Check that the audio folder is beside the dictionary, then try Play again.";
      update();
    }
  }

  function checkBoundary() {
    if (audio.paused || audio.seeking || pendingSeek !== null) return;
    if (loopIndex !== null && audio.currentTime >= scene.turns[loopIndex].end) {
      moveTo(scene.turns[loopIndex].start);
    } else if (stopAt !== null && audio.currentTime >= stopAt) {
      // Hold just inside the replayed turn so Replay line still targets that turn.
      const end = stopAt;
      stopAt = null;
      pause();
      moveTo(Math.max(0, end - .01));
    }
  }

  function tick() {
    frame = null;
    checkBoundary();
    update();
    if (!audio.paused && !audio.ended) frame = requestAnimationFrame(tick);
  }

  playButton.addEventListener("click", () => {
    if (!audio.paused) { pause(); return; }
    stopAt = null;
    if (audio.ended || position() >= duration() - .02) moveTo(loopIndex === null ? 0 : scene.turns[loopIndex].start);
    play();
  });
  byId("Replay").addEventListener("click", () => {
    const index = loopIndex ?? turnAt(position());
    stopAt = loopIndex === null ? scene.turns[index].end : null;
    moveTo(scene.turns[index].start);
    play();
  });
  loopButton.addEventListener("click", () => {
    loopIndex = loopIndex === null ? turnAt(position()) : null;
    stopAt = null;
    update();
  });
  seek.addEventListener("input", () => {
    stopAt = null;
    moveTo(Number(seek.value));
    if (loopIndex !== null) loopIndex = turnAt(position());
  });
  function restart() {
    stopAt = null;
    if (loopIndex !== null) loopIndex = 0;
    moveTo(0);
  }
  byId("Restart").addEventListener("click", restart);
  byId("Speed").addEventListener("change", event => {
    audio.playbackRate = Number(event.target.value);
  });
  byId("English").addEventListener("click", () => {
    const hidden = transcript.classList.toggle("is-english-hidden");
    byId("English").setAttribute("aria-pressed", String(!hidden));
    byId("English").textContent = hidden ? "Show English" : "Hide English";
  });
  audio.addEventListener("loadedmetadata", () => {
    if (!audio.getAttribute("src")) return;
    if (pendingSeek !== null) {
      const target = pendingSeek;
      pendingSeek = null;
      audio.currentTime = target;
    }
    // Apply the selected speed after loading, including a retry after an error.
    audio.playbackRate = Number(byId("Speed").value);
    update();
  });
  audio.addEventListener("play", () => {
    // A queued end/play event must not restart a line after an intentional pause.
    if (!wantsPlayback) { audio.pause(); return; }
    if (frame === null) frame = requestAnimationFrame(tick);
    update();
  });
  audio.addEventListener("pause", () => {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    update();
  });
  audio.addEventListener("timeupdate", () => { checkBoundary(); update(); });
  audio.addEventListener("seeked", update);
  audio.addEventListener("ended", () => {
    if (loopIndex !== null && wantsPlayback) { moveTo(scene.turns[loopIndex].start); play(); }
    else { wantsPlayback = false; stopAt = null; update(); }
  });
  audio.addEventListener("error", () => {
    if (!audio.getAttribute("src")) return;
    pendingSeek = null;
    pause();
    // Reset the source so the next Play retries the file rather than a failed element.
    audio.removeAttribute("src");
    audio.load();
    status.textContent = "The recording is unavailable. Check that the audio folder is beside the dictionary, then try Play again.";
  });
  window.addEventListener("pagehide", pause);
  window.CelanConversations = {
    pause, showCategories,
    current:()=>collection.classList.contains("hidden") ? null : scene.id,
    restore(id){
      const item=scenes.find(s=>s.id===id);
      if (item) showCategory(item.categoryId,id);
      else showCategories();
    }
  };
  showCategories();
})();
