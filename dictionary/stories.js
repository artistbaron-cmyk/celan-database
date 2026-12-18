(() => {
  const get = id => document.getElementById(id);
  const menu = get("storyChapter");
  let index = 0;
  raftStory.forEach(({title}, i) => {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = (i + 1) + ". " + title;
    menu.appendChild(option);
  });

  const variants = new Map();
  function entry(word) {
    const key = normalizeHeadword(word);
    const base = key.replace(/^(tha|nor)-/, "").replace(/-(ya|ka)$/, "");
    return appHeadwords.get(key) || appHeadwords.get(base) || variants.get(base)
      || (base.endsWith("in") && appHeadwords.get(base.slice(0, -2)));
  }

  function renderChapter(i, move = true) {
    if (!raftStory[i]) return;
    index = i;
    menu.value = String(i);
    const {title, intro, lines} = raftStory[i];
    get("storyHeading").textContent = title;
    get("storyIntro").textContent = intro;
    get("storyCount").textContent = (i + 1) + " / " + raftStory.length;
    get("storyPrev").disabled = i === 0;
    get("storyNext").disabled = i === raftStory.length - 1;
    get("storyLines").innerHTML = lines.map(([celan, english]) => {
      const words = celan.split(/([a-zA-Z]+(?:['’-][a-zA-Z]+)*)/).map(token =>
        entry(token) ? '<button type="button" aria-haspopup="dialog">' + escapeMarkup(token) + '</button>'
          : escapeMarkup(token)).join("");
      return '<p>' + words + '</p><p class="story-translation">' + escapeMarkup(english) + '</p>';
    }).join("");
    if (move) {
      get("storyHeading").focus({preventScroll:true});
      menu.scrollIntoView({block:"start"});
    }
  }

  get("storyLines").addEventListener("click", event => {
    if (event.target.tagName !== "BUTTON") return;
    const group = entry(event.target.textContent);
    get("storyTerm").textContent = group.term;
    get("storyMeanings").innerHTML = displayUses(group).map(s =>
      '<p>' + escapeMarkup(s.type) + ' · ' + escapeMarkup(s.meaning) + '</p>').join("");
    get("storyGloss").showModal();
  });
  get("storyEnglish").addEventListener("change", event =>
    get("storiesView").classList.toggle("celan-only", !event.target.checked));
  menu.addEventListener("change", () => renderChapter(Number(menu.value)));
  get("storyPrev").addEventListener("click", () => renderChapter(index - 1));
  get("storyNext").addEventListener("click", () => renderChapter(index + 1));
  get("storiesViewBtn").addEventListener("click", () => {
    if (!variants.size) {
      for (const group of appHeadwords.values()) {
        for (const variant of group.canonicalMetadata?.variants || []) {
          if (variant.form) variants.set(normalizeHeadword(variant.form), group);
        }
      }
    }
    state.activeView = "stories";
    renderActiveView();
    renderChapter(index, false);
  });
})();
