(() => {
  const get = id => document.getElementById(id);
  const menu = get("storyChapter");
  let index = 0;
  const chapterButtons = raftStory.map(({title}, i) => {
    const option = document.createElement("option");
    option.value = String(i);
    option.textContent = (i + 1) + ". " + title;
    menu.appendChild(option);

    const row = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    const number = document.createElement("span");
    number.className = "story-chapter-number";
    number.textContent = String(i + 1).padStart(2, "0");
    number.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.textContent = title;
    button.append(number, name);
    button.addEventListener("click", () => renderChapter(i));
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
    menu.value = String(i);
    chapterButtons.forEach((button, chapter) => button.setAttribute("aria-current", chapter === i ? "step" : "false"));
    const {title, intro, lines} = raftStory[i];
    get("storyHeading").textContent = title;
    get("storyIntro").textContent = intro;
    get("storyCount").textContent = (i + 1) + " / " + raftStory.length;
    get("storyPrev").disabled = i === 0;
    get("storyNext").disabled = i === raftStory.length - 1;
    get("storyPrevTitle").textContent = raftStory[i - 1]?.title || "";
    get("storyNextTitle").textContent = raftStory[i + 1]?.title || "";
    get("storyLines").innerHTML = lines.map(([celan, english]) =>
      '<div class="story-passage"><p class="story-celan" lang="x-celan">' + linkedPassage(celan)
      + '</p><p class="story-translation" lang="en">' + escapeMarkup(english) + '</p></div>').join("");
    if (move) {
      get("storyHeading").focus({preventScroll:true});
      get("storyReader").scrollIntoView({block:"start"});
    }
  }

  get("storyLines").addEventListener("click", event => {
    if (event.target.tagName !== "BUTTON") return;
    const group = entry(event.target.textContent);
    get("storyTerm").textContent = group.term;
    get("storyMeanings").innerHTML = displayUses(group).map(s =>
      '<p><span class="story-word-type">' + escapeMarkup(s.type) + '</span> '
      + escapeMarkup(s.meaning) + '</p>').join("");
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
