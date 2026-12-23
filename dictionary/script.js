function parseCsv(text) {
  const rows = [];
  let i = 0;
  let cell = "";
  let row = [];
  let inQuotes = false;
  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      cell += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === ",") {
      row.push(cell);
      cell = "";
      i++;
      continue;
    }
    if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      i++;
      continue;
    }
    if (ch !== "\r") {
      cell += ch;
    }
    i++;
  }
  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

function rowsToObjects(rows) {
  const [header, ...rest] = rows;
  return rest.map((r) => {
    const obj = {};
    header.forEach((h, idx) => {
      obj[h] = (r[idx] || "").trim();
    });
    return obj;
  });
}

function splitIds(ids) {
  if (!ids) return [];
  return ids.split(";").map((v) => v.trim()).filter(Boolean);
}

const RESULT_BATCH_SIZE = 100;
const EXAMPLE_PREVIEW_LIMIT = 2;
const EXPRESSION_BATCH_SIZE = 12;
// Start the refreshed palette in light mode, then remember the chosen appearance.
const THEME_STORAGE_KEY = "celan-dictionary-theme-practice";

function setTheme(theme) {
  const light = theme === "light";
  document.documentElement.dataset.theme = light ? "light" : "dark";
  const toggle = document.getElementById("themeToggle");
  if (toggle) {
    toggle.textContent = light ? "☾ Dark" : "☀ Light";
    toggle.setAttribute("aria-label", `Switch to ${light ? "dark" : "light"} theme`);
    toggle.setAttribute("aria-pressed", String(light));
  }
  try { localStorage.setItem(THEME_STORAGE_KEY, light ? "light" : "dark"); } catch (_) {}
}

function wordTypeClass(type) {
  return `word-type--${String(type || "").trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

try { setTheme(localStorage.getItem(THEME_STORAGE_KEY) || "light"); }
catch (_) { setTheme("light"); }
document.getElementById("themeToggle")?.addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "light" ? "dark" : "light");
});
let RULE_LESSONS = [];
let RULE_COMPANIONS = [];
let CULTURAL_LENSES = {};
let RETRIEVAL_PACKS = [];
const appHeadwords = new Map();
const audioCatalog = window.CELAN_AUDIO_CATALOG || {headwords: {}, variants: {}, phrases: {}};
const audioBase = (window.CELAN_AUDIO_BASE || "../audio").replace(/\/+$/, "");
let audioPlayer = null;
let activeAudioSource = null;
let activeAudioButton = null;

function audioButton(clip, label, compact = false) {
  if (!clip?.path) return "";
  return `<button class="audio-play${compact ? ' audio-play--compact' : ''}" type="button" data-audio-path="${escapeMarkup(clip.path)}" aria-label="Play ${escapeMarkup(label)}" title="Play ${escapeMarkup(label)}">▶</button>`;
}

function resetAudioButton() {
  if (!activeAudioButton) return;
  const button = activeAudioButton;
  button.classList.remove("is-playing");
  button.textContent = "▶";
  button.setAttribute("aria-label", button.dataset.playLabel);
  activeAudioButton = null;
}

function playAudioButton(button) {
  window.CelanConversations?.pause();
  if (!audioPlayer) {
    audioPlayer = new Audio();
    audioPlayer.addEventListener("ended", resetAudioButton);
    audioPlayer.addEventListener("error", resetAudioButton);
  }
  if (activeAudioButton === button && !audioPlayer.paused) {
    audioPlayer.pause();
    resetAudioButton();
    return;
  }
  audioPlayer.pause();
  resetAudioButton();
  activeAudioButton = button;
  button.dataset.playLabel = button.getAttribute("aria-label");
  button.classList.add("is-playing");
  button.textContent = "❚❚";
  button.setAttribute("aria-label", "Pause audio");
  const nextSource = `${audioBase}/${button.dataset.audioPath}`;
  if (activeAudioSource === nextSource) audioPlayer.currentTime = 0;
  else {
    audioPlayer.src = nextSource;
    activeAudioSource = nextSource;
  }
  audioPlayer.play().catch(() => {
    if (activeAudioButton === button) {
      resetAudioButton();
      button.textContent = "Audio unavailable";
    }
  });
}

function attachAudioButtons(container) {
  container.querySelectorAll(".audio-play").forEach(button => {
    button.addEventListener("click", () => playAudioButton(button));
  });
}

const state = {
  visibleResultCount: RESULT_BATCH_SIZE,
  lexicon: [],
  wordEntries: [],
  groupedEntries: [],
  grammarRules: [],
  expandedRoots: [],
  familyIndex: new Map(),
  forgeParts: [],
  roots: [],
  phrases: [],
  expressions: [],
  filteredExpressions: [],
  filtered: [],
  filteredRules: [],
  selectedId: null,
  selectedExpressionId: null,
  expressionMoment: "all",
  expressionVisibleCount: EXPRESSION_BATCH_SIZE,
  selectedRuleId: null,
  grammarKey: null,
  grammarIndexScroll: { x: 0, y: 0 },
  activeLetter: "ALL",
  activeWordType: "ALL",
  searchMode: "all",
  activeView: "home",
  forgeLastSubmitted: ""
};

const els = {
  dictionaryViewBtn: document.getElementById("dictionaryViewBtn"),
  expressionsViewBtn: document.getElementById("expressionsViewBtn"),
  rulesViewBtn: document.getElementById("rulesViewBtn"),
  forgeViewBtn: document.getElementById("forgeViewBtn"),
  conversationsViewBtn: document.getElementById("conversationsViewBtn"),
  dictionaryView: document.getElementById("dictionaryView"),
  expressionsView: document.getElementById("expressionsView"),
  rulesView: document.getElementById("rulesView"),
  forgeView: document.getElementById("forgeView"),
  conversationsView: document.getElementById("conversationsView"),
  searchInput: document.getElementById("searchInput"),
  loadMoreResults: document.getElementById("loadMoreResults"),
  searchMode: document.getElementById("searchMode"),
  searchHelp: document.getElementById("searchHelp"),
  wordTypeFilter: document.getElementById("wordTypeFilter"),
  expressionSearchInput: document.getElementById("expressionSearchInput"),
  expressionTypeFilter: document.getElementById("expressionTypeFilter"),
  expressionNationFilter: document.getElementById("expressionNationFilter"),
  expressionResultList: document.getElementById("expressionResultList"),
  expressionResultCount: document.getElementById("expressionResultCount"),
  expressionEmptyState: document.getElementById("expressionEmptyState"),
  expressionDetailView: document.getElementById("expressionDetailView"),
  ruleSearchInput: document.getElementById("ruleSearchInput"),
  forgeForm: document.getElementById("forgeForm"),
  forgeInput: document.getElementById("forgeInput"),
  forgeCultureSelect: document.getElementById("forgeCultureSelect"),
  forgeSubmitBtn: document.getElementById("forgeSubmitBtn"),
  forgeOutput: document.getElementById("forgeOutput"),
  azBar: document.getElementById("azBar"),
  lessonStrip: document.getElementById("lessonStrip"),
  companionStrip: document.getElementById("companionStrip"),
  ruleSearchResults: document.getElementById("ruleSearchResults"),
  resultList: document.getElementById("resultList"),
  resultCount: document.getElementById("resultCount"),
  emptyState: document.getElementById("emptyState"),
  ruleEmptyState: document.getElementById("ruleEmptyState"),
  ruleDetailView: document.getElementById("ruleDetailView"),
  entryBack: document.getElementById("entryBack"),
  entryForward: document.getElementById("entryForward"),
  entryHistoryStatus: document.getElementById("entryHistoryStatus"),
  dictionaryDetailPanel: document.getElementById("dictionaryDetailPanel"),
  mobileResultsBack: document.getElementById("mobileResultsBack"),
  detailView: document.getElementById("detailView")
};
let valleyWord = 'lun';
function renderWordValley() {
  const labels = ['kreznyel','morl','verdor','morldren','lun'];
  const words = window.wordPopDecks[0].words.filter(w=>labels.includes(w.word.toLowerCase()));
  const selected = words.find(w=>w.word.toLowerCase()===valleyWord);
  const group = appHeadwords.get(valleyWord);
  if (!selected || !group) return;
  els.emptyState.innerHTML = `
    <div class="word-discovery">
      <span class="discover-label">Explore the valley</span>
      <div class="valley-title">
        <h2>${escapeMarkup(displayHeadword(group))}</h2>
        ${audioButton(audioCatalog.headwords[group.id],displayHeadword(group))}
      </div>
      <div class="valley-gloss" aria-live="polite">${escapeMarkup(selected.hint)} <span>${escapeMarkup(group.pronunciation)}</span></div>
      <button class="valley-open" type="button" data-valley-open="${group.id}">View full entry ↗</button>
      <div class="valley-map" role="group" aria-label="Choose a word to hear it">
        ${words.map(w=>{
          const id=w.word.toLowerCase();
          return `<button type="button" data-valley="${id}" aria-pressed="${id===group.id}">${escapeMarkup(w.word)}</button>`;
        }).join('')}
      </div>
    </div>`;
  attachAudioButtons(els.emptyState);
  els.emptyState.querySelectorAll('[data-valley-open]').forEach(b=>b.addEventListener('click',()=>jumpToHeadword(group.id)));
  els.emptyState.querySelectorAll('[data-valley]').forEach(b=>b.addEventListener('click',()=>{
    valleyWord=b.dataset.valley;
    renderWordValley();
    const target=[...els.emptyState.querySelectorAll('[data-valley]')].find(el=>el.dataset.valley===valleyWord);
    target?.focus({preventScroll:true});
    const listen=els.emptyState.querySelectorAll('.audio-play')[0];
    if(listen)playAudioButton(listen);
  }));
}

async function loadCsv(path) {
  const embedded = window.EMBEDDED_DATA;
  if (embedded) {
    const normalized = path.replace(/^\.{2}\//, "");
    const basename = normalized.split("/").pop();
    const embeddedText = embedded[normalized] || embedded[basename];
    if (embeddedText) {
      return rowsToObjects(parseCsv(embeddedText));
    }
  }
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return rowsToObjects(parseCsv(await res.text()));
}

async function loadJson(path) {
  const embedded = window.EMBEDDED_DATA;
  const basename = path.split('/').pop();
  const text = embedded && (embedded[path.replace(/^\.\//, '')] || embedded[basename]);
  if (text) return JSON.parse(text);
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Failed to load ${path}`);
  return JSON.parse(await response.text());
}

function grammarFromCsvRows(rows) {
  const [header, ...records] = rows;
  const guide = { rules: [], lessons: [], companions: [] };
  const destination = { rule: guide.rules, lesson: guide.lessons, companion: guide.companions };
  for (const cells of records) {
    if (!cells.some(Boolean)) continue;
    const row = Object.fromEntries(header.map((name, index) => [name, cells[index] ?? ""]));
    const target = destination[row.record_type];
    if (!target) throw new Error(`Unknown Grammar Guide row type: ${row.record_type}`);
    const fields = JSON.parse(row._fields || "[]");
    const types = JSON.parse(row._types || "{}");
    const keys = new Set([...fields, ...header.filter((name) =>
      !["record_type", "_fields", "_types"].includes(name) && row[name] !== "")]);
    const item = {};
    for (const key of keys) {
      const raw = row[key] ?? "";
      if (types[key] === "json") item[key] = JSON.parse(raw);
      else if (types[key] === "bool") item[key] = raw === "true";
      else if (types[key] === "null" && raw === "") item[key] = null;
      else item[key] = raw;
    }
    if (!item.id) throw new Error(`Grammar Guide ${row.record_type} row has no ID`);
    if (row.record_type === "rule") {
      const sectionText = (item.guideSections || []).flatMap((section) => [
        section.title, section.body,
        ...(section.list || []).flatMap((point) =>
          typeof point === "string" ? [point] : [point.title, point.copy]),
        ...(section.practice || []).flatMap((item) => [item.prompt, item.answer])
      ]);
      item.searchText = [item.rule_name, item.displayCategory, item.purpose,
        item.original_wording, item.examples,
        ...(item.relatedHeadwords || []), ...sectionText]
        .filter(Boolean).join(" ").toLowerCase();
    }
    target.push(item);
  }
  return guide;
}

async function loadGrammarGuide() {
  const path = "./app_data/grammar_guide.csv";
  const embedded = window.EMBEDDED_DATA;
  const text = embedded?.["grammar_guide.csv"] ||
    (async () => {
      const response = await fetch(path);
      if (!response.ok) throw new Error(`Failed to load ${path}`);
      return response.text();
    })();
  return grammarFromCsvRows(parseCsv(await text));
}

function azBucket(term) {
  const first = ((term || "").trim()[0] || "").toUpperCase();
  if (!first) return "";
  return /[A-Z]/.test(first) ? first : "-";
}

function renderAzBar() {
  const letters = ["ALL", "-", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  const availableLetters = new Set(
    state.groupedEntries
      .map((group) => azBucket(group.term))
      .filter(Boolean)
  );
  els.azBar.innerHTML = "";
  letters.forEach((letter) => {
    const btn = document.createElement("button");
    btn.textContent = letter;
    btn.className = state.activeLetter === letter ? "active" : "";
    const disabled = letter !== "ALL" && !availableLetters.has(letter);
    if (disabled) {
      btn.disabled = true;
      btn.classList.add("disabled");
    }
    btn.onclick = () => {
      if (disabled) return;
      state.activeLetter = letter;
      renderAzBar();
      applyFilters();
    };
    els.azBar.appendChild(btn);
  });
}

function availableWordTypes() {
  const seen = new Set();
  state.groupedEntries.forEach((group) => {
    displayUses(group).forEach((use) => {
      const type = (use.type || "").trim();
      if (type) seen.add(type);
    });
  });
  return Array.from(seen).sort((a, b) => a.localeCompare(b));
}

function renderWordTypeFilter() {
  if (!els.wordTypeFilter) return;
  const previous = state.activeWordType || "ALL";
  const options = ["ALL", ...availableWordTypes()];
  els.wordTypeFilter.innerHTML = "";
  options.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value === "ALL" ? "All word types" : value;
    els.wordTypeFilter.appendChild(option);
  });
  state.activeWordType = options.includes(previous) ? previous : "ALL";
  els.wordTypeFilter.value = state.activeWordType;
}

function renderActiveView() {
  const gameOpen = ["pop", "rush", "flow", "turn"].includes(state.activeView);
  const tab = gameOpen ? "games" : state.activeView;
  const titles = { home: "Home", stories: "Stories", games: "Games", dictionary: "Dictionary", expressions: "Expressions", conversations: "Conversations", rules: "Grammar Guide", forge: "Phrase Builder" };
  const title = document.getElementById("workspaceTitle");
  if (title) title.textContent = titles[tab] || "Dictionary";
  for (const view of Object.keys(titles)) {
    document.getElementById(view+"ViewBtn")?.setAttribute("aria-current", view === tab ? "page" : "false");
  }
  document.getElementById("homeView").classList.toggle("hidden", tab !== "home");
  if (tab === "home") window.CelanHome?.render();
  const dictionaryActive = state.activeView === "dictionary";
  const expressionsActive = state.activeView === "expressions";
  const rulesActive = state.activeView === "rules";
  const forgeActive = state.activeView === "forge";
  const conversationsActive = state.activeView === "conversations";
  if (!expressionsActive) document.getElementById("expressionDialog")?.close?.();
  els.dictionaryView.classList.toggle("hidden", !dictionaryActive);
  els.expressionsView.classList.toggle("hidden", !expressionsActive);
  els.rulesView.classList.toggle("hidden", !rulesActive);
  els.forgeView.classList.toggle("hidden", !forgeActive);
  if(tab!=="stories")window.raftPlayer?.pause();
  document.getElementById("storiesView").classList.toggle("hidden", tab !== "stories");
  document.getElementById("storiesViewBtn").classList.toggle("active", tab === "stories");
  els.conversationsView.classList.toggle("hidden", !conversationsActive);
  els.dictionaryViewBtn.classList.toggle("active", dictionaryActive);
  els.expressionsViewBtn.classList.toggle("active", expressionsActive);
  els.rulesViewBtn.classList.toggle("active", rulesActive);
  els.forgeViewBtn.classList.toggle("active", forgeActive);
  els.conversationsViewBtn.classList.toggle("active", conversationsActive);
  document.getElementById("gamesView").classList.toggle("hidden", state.activeView !== "games");
  document.getElementById("gamesViewBtn").classList.toggle("active", tab === "games");
  document.getElementById("backToGames").classList.toggle("hidden", !gameOpen);
  const playing = state.activeView === "pop";
  document.getElementById("popView").classList.toggle("hidden", !playing);
  document.getElementById("popViewBtn").classList.toggle("active", playing);
  window.WordPop?.activate(playing);
  if (!conversationsActive) window.CelanConversations?.pause();
  const rushing = state.activeView === "rush";
  document.getElementById("rushView").classList.toggle("hidden", !rushing);
  document.getElementById("rushViewBtn").classList.toggle("active", rushing);
  window.CelanRush?.activate(rushing, appHeadwords, state.familyIndex);
  const turning = state.activeView === "turn";
  document.getElementById("turnView").classList.toggle("hidden", !turning);
  window.YourTurn?.activate(turning);
  const flowing = state.activeView === "flow";
  document.getElementById("flowView").classList.toggle("hidden", !flowing);
  window.CelanFlow?.activate(flowing);
  if (tab === "games" || conversationsActive || tab === "stories") {
    audioPlayer?.pause();
    resetAudioButton();
  }
}

function escapeMarkup(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inferExpressionNation(text) {
  const source = String(text || "").toLowerCase();
  return EXPRESSION_NATIONS.find((nation) => source.includes(nation.toLowerCase())) || "";
}

function expressionKey(value) {
  return normalizeExpressionSearch(value).replace(/[.!?]+$/g, "");
}

function normalizeExpressionSearch(value) {
  return String(value || "").normalize("NFKC").replace(/[‘’ʼ]/g, "'").trim().toLowerCase();
}

function isProvisionalExpression(entry) {
  return String(entry.canon_status || "").trim().toLowerCase() === "proposed";
}

function joinExpressionValues(left, right, separator = " / ") {
  const values = [...String(left || "").split(separator), ...String(right || "").split(separator)]
    .map((value) => value.trim()).filter(Boolean);
  return [...new Set(values)].join(separator);
}

function buildExpressionEntries(expressionRows, lexiconRows, phraseRows) {
  const entries = [];

  lexiconRows.filter((row) => EXPRESSION_CATEGORY_TYPES[row.category]).forEach((row) => {
    const type = EXPRESSION_CATEGORY_TYPES[row.category];
    const isSlur = type === "Slur";
    entries.push({
      expression_id: `EX-SRC-${row.entry_id}`,
      celan_expression: row.celan_term,
      pronunciation: buildPronunciation(row.celan_term, [row]),
      natural_meaning: row.english_meaning,
      literal_meaning: "",
      expression_type: type,
      register: row.category,
      origin_nation: inferExpressionNation(`${row.source_section} ${row.usage_context}`),
      social_context: row.usage_context,
      tone_or_risk: isSlur ? "Offensive language targeting a national community. Source wording is preserved for cultural documentation." : "",
      source_entry_ids: row.entry_id,
      dictionary_headwords: row.celan_term,
      canon_status: row.canon_status,
      review_status: row.review_status,
      review_reason: row.review_reason,
      approval_batch: "Source canon",
      notes: row.notes
    });
  });

  phraseRows.filter((row) => row.example_type === "Idiom/Proverb").forEach((row) => {
    const literal = (row.analysis.match(/Literal:\s*([^;]+)/i) || [])[1] || "";
    const theme = (row.analysis.match(/Theme:\s*(.+)$/i) || [])[1] || row.source_section;
    entries.push({
      expression_id: `EX-SRC-${row.entry_id}`,
      celan_expression: row.celan_text,
      pronunciation: buildPronunciation(row.celan_text, []),
      natural_meaning: row.translation,
      literal_meaning: literal,
      expression_type: "Idiom or proverb",
      register: "Proverbial",
      origin_nation: inferExpressionNation(`${row.translation} ${row.analysis}`),
      social_context: theme,
      tone_or_risk: "",
      source_entry_ids: row.entry_id,
      dictionary_headwords: "",
      canon_status: row.canon_status,
      review_status: row.review_status,
      review_reason: row.review_reason,
      approval_batch: "Source canon",
      notes: row.notes
    });
  });

  expressionRows.forEach((row) => entries.push({ ...row }));

  const deduped = new Map();
  entries.forEach((entry) => {
    const key = expressionKey(entry.celan_expression);
    if (!deduped.has(key)) {
      deduped.set(key, { ...entry });
      return;
    }
    const existing = deduped.get(key);
    existing.natural_meaning = joinExpressionValues(existing.natural_meaning, entry.natural_meaning);
    existing.source_entry_ids = joinExpressionValues(existing.source_entry_ids, entry.source_entry_ids, "; ");
    existing.dictionary_headwords = joinExpressionValues(existing.dictionary_headwords, entry.dictionary_headwords, "; ");
    existing.review_status = joinExpressionValues(existing.review_status, entry.review_status);
    existing.review_reason = joinExpressionValues(existing.review_reason, entry.review_reason);
    existing.notes = joinExpressionValues(existing.notes, entry.notes);
    existing.tone_or_risk = joinExpressionValues(existing.tone_or_risk, entry.tone_or_risk);
  });

  return [...deduped.values()].map((entry) => ({
    ...entry,
    searchText: Object.values(entry).join(" ").toLowerCase()
  })).sort((a, b) => (a.celan_expression || "").localeCompare(b.celan_expression || ""));
}

// These collections organize existing wording; they do not add new translations.
const EXPRESSION_MOMENTS = [
  { id: "all", label: "All expressions" },
  { id: "hello", label: "Hello & goodbye" },
  { id: "talking", label: "Keep talking" },
  { id: "reacting", label: "React & respond" },
  { id: "care", label: "Care & belonging" },
  { id: "indirect", label: "Say it indirectly" },
  { id: "culture", label: "Cultural voices" },
  { id: "strong", label: "Strong language" }
];
const EXPRESSION_CARE_IDS = new Set([
  "EX-LC1C-0002", "EX-LC1C-0004", "EX-LC1C-0005", "EX-LC1C-0006",
  "EX-UHEI1-0002", "EX-APP-KADREN-0001"
]);
// Lead with useful greetings and quick responses, followed by the full collection.
const EXPRESSION_STARTER_IDS = new Map([
  "EX-SRC-LX-V2-0011", "EX-SRC-LX-V2-0012", "EX-SRC-LX-V2-0013",
  "EX-SRC-LX-V2-0015", "EX-SRC-LX-V2-0016", "EX-SRC-LX-V3-0034",
  "EX-LC1C-0001", "EX-SRC-LX-V3-0017", "EX-SRC-LX-V3-0018",
  "EX-SRC-LX-V3-0019", "EX-LC1C-0005", "EX-UHEI1-0002"
].map((id, index) => [id, index]));

function expressionMomentId(entry) {
  if (EXPRESSION_CARE_IDS.has(entry.expression_id)) return "care";
  if (entry.expression_type === "Greeting or farewell") return "hello";
  if (["Discourse expression", "Hesitation", "Colloquialism", "Affirmation"].includes(entry.expression_type)) return "talking";
  if (["Interjection", "Expressive response"].includes(entry.expression_type)) return "reacting";
  if (["Idiom", "Idiom or proverb"].includes(entry.expression_type)) return "indirect";
  if (entry.expression_type === "National expression") return "culture";
  if (["Oath or curse", "Slur"].includes(entry.expression_type)) return "strong";
  return null;
}

// English scene prompts introduce recorded phrases without changing their meanings.
const expressionScenes = [
  ["V2-0223", "It finally clicks."],
  ["V4-0088", "Send someone off with a wish from Pelagae."],
  ["V3-0032", "You can hardly believe what you just heard."],
  ["V2-0012", "You spot a friend across the street."],
  ["V4-0089", "Give a friend courage as you part."],
  ["V2-0219", "The view takes your breath away."],
  ["V3-0035", "Someone puts your thoughts into words."],
  ["V2-0013", "You’re first to the breakfast table."],
  ["V4-0090", "A friend sets out on a long journey."],
  ["V2-0018", "You’ll be meeting again soon."]
];
function initExpressionScenes(){
  const scene=document.getElementById("phraseScene");
  const line=document.getElementById("phraseLine");
  const phrases=expressionScenes.map(([id,prompt])=>({
    prompt,entry:state.expressions.find(e=>e.expression_id==="EX-SRC-LX-"+id)
  })).filter(({entry})=>entry?.canon_status==="Canon" && expressionAudioClip(entry));
  if(!phrases.length)return;
  let index=0;
  function show(){
    if(activeAudioButton && line.contains(activeAudioButton)){
      audioPlayer?.pause();
      resetAudioButton();
    }
    const {prompt,entry}=phrases[index];
    const wording=escapeMarkup(entry.celan_expression);
    line.innerHTML=`<p>${escapeMarkup(prompt)}</p>
      <div><strong>${wording}</strong>${audioButton(expressionAudioClip(entry),entry.celan_expression)}</div>
      <i>${escapeMarkup(entry.natural_meaning)}</i>`;
    attachAudioButtons(line);
  }
  const next=document.getElementById("phraseNext");
  next.hidden=phrases.length<2;
  next.addEventListener("click",()=>{
    index=(index+1)%phrases.length;
    show();
  });
  scene.hidden=false;
  show();
}

function momentIcon(id){
  const paths={
    all:"M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    hello:"M4 17h16M7 17a5 5 0 0 1 10 0M12 4v4M3 8l3 3m15-3-3 3M8 21h8",
    talking:"M3 4h15v11H9l-5 4v-4H3z M8 9h5m8 0v10h-2v3l-5-3h-3",
    reacting:"M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z",
    care:"M12 21C-7 9 6-1 12 7c6-8 19 2 0 14Z",
    indirect:"M3 5h8v7q0 6-7 7l4-7H3z M14 5h8v7q0 6-7 7l4-7h-5z",
    culture:"M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
    strong:"M14 2L4 14h7l-1 8 10-13h-7Z"
  };
  return `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[id]||paths.all}"/></svg>`;
}

function renderExpressionMoments() {
  const nav = document.getElementById("expressionMoments");
  if (!nav) return;
  nav.innerHTML = EXPRESSION_MOMENTS.map(moment => `<button type="button" data-expression-moment="${moment.id}" aria-pressed="${state.expressionMoment === moment.id}">${momentIcon(moment.id)}${escapeMarkup(moment.label)}</button>`).join("");
  nav.querySelectorAll("[data-expression-moment]").forEach(button => {
    button.addEventListener("click", () => {
      state.expressionMoment = button.dataset.expressionMoment;
      els.expressionSearchInput.value = "";
      els.expressionTypeFilter.value = "ALL";
      applyExpressionFilters();
    });
  });
}

function expressionAudioClip(entry) {
  const standalone = !/\s/.test(entry.celan_expression.trim())
    ? audioCatalog.headwords[normalizeHeadword(entry.celan_expression)] : null;
  return audioCatalog.phrases[entry.expression_id] || standalone;
}

function renderExpressionFilters() {
  const populate = (select, values, allLabel) => {
    select.innerHTML = "";
    ["ALL", ...values].forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value === "ALL" ? allLabel : value;
      select.appendChild(option);
    });
  };
  populate(els.expressionTypeFilter, [...new Set(state.expressions.map((entry) => entry.expression_type).filter(Boolean))].sort(), "All expression types");
  populate(els.expressionNationFilter, [...new Set(state.expressions.map((entry) => entry.origin_nation).filter(Boolean))].sort(), "All cultural origins");
  renderExpressionMoments();
}

function applyExpressionFilters() {
  const query = normalizeExpressionSearch(els.expressionSearchInput.value);
  const type = els.expressionTypeFilter.value || "ALL";
  const nation = els.expressionNationFilter.value || "ALL";
  // A typed search covers the full phrasebook, even after browsing a situation.
  if (query) state.expressionMoment = "all";
  state.filteredExpressions = state.expressions.filter((entry) => {
    if (state.expressionMoment === "culture") {
      // A slur's nation can identify its target, rather than the speaker's voice.
      if (!entry.origin_nation || entry.expression_type === "Slur") return false;
    } else if (state.expressionMoment !== "all" && expressionMomentId(entry) !== state.expressionMoment) return false;
    if (type !== "ALL" && entry.expression_type !== type) return false;
    if (nation !== "ALL" && entry.origin_nation !== nation) return false;
    return !query || normalizeExpressionSearch(entry.searchText).includes(query);
  }).sort((left, right) =>
    (EXPRESSION_STARTER_IDS.get(left.expression_id) ?? EXPRESSION_STARTER_IDS.size) - (EXPRESSION_STARTER_IDS.get(right.expression_id) ?? EXPRESSION_STARTER_IDS.size)
    || left.celan_expression.localeCompare(right.celan_expression));
  state.expressionVisibleCount = EXPRESSION_BATCH_SIZE;
  document.getElementById("expressionMoments").querySelectorAll("[data-expression-moment]").forEach(button=>{
    button.setAttribute("aria-pressed",String(button.dataset.expressionMoment===state.expressionMoment));
  });
  renderExpressionList();
}

function selectExpressionCard(id) {
  state.selectedExpressionId = id;
  for (const card of els.expressionResultList.children) {
    const selected = card.dataset.expressionId === id;
    card.classList.toggle("is-selected", selected);
    card.querySelectorAll("[data-expression-open]").forEach(button => {
      button.setAttribute("aria-current", selected ? "true" : "false");
    });
  }
}

function renderExpressionList(appendFrom = 0) {
  if (!appendFrom) {
    if (activeAudioButton && els.expressionResultList.contains?.(activeAudioButton)) {
      audioPlayer?.pause();
      resetAudioButton();
    }
    els.expressionResultList.innerHTML = "";
  }
  const total = state.filteredExpressions.length;
  const shown = Math.min(state.expressionVisibleCount, total);
  els.expressionResultCount.textContent = shown < total ? `${shown} of ${total} expressions` : `${total} ${total === 1 ? "expression" : "expressions"}`;
  els.expressionEmptyState.classList.toggle("hidden", total > 0);
  const more = document.getElementById("expressionLoadMore");
  if (more) more.hidden = shown >= total;
  const reset = document.getElementById("expressionReset");
  if (reset) reset.hidden = state.expressionMoment === "all" && !els.expressionSearchInput.value && ["", "ALL"].includes(els.expressionTypeFilter.value) && ["", "ALL"].includes(els.expressionNationFilter.value);
  state.filteredExpressions.slice(appendFrom, shown).forEach((entry) => {
    const item = document.createElement("li");
    item.className = "expression-result-card";
    item.dataset.expressionId = entry.expression_id;
    item.classList.toggle("is-selected", entry.expression_id === state.selectedExpressionId);
    item.addEventListener("click", () => selectExpressionCard(entry.expression_id));
    item.innerHTML = `
      <p class="expression-card-kicker">${momentIcon(expressionMomentId(entry))}${escapeMarkup([entry.expression_type, entry.origin_nation].filter(Boolean).join(" · "))}</p>
      <div class="expression-card-heading"><h3>${escapeMarkup(entry.celan_expression)}</h3>${audioButton(expressionAudioClip(entry), entry.celan_expression)}</div>
      <p class="expression-card-meaning">${escapeMarkup(entry.natural_meaning)}</p>
      ${entry.expression_type === "Slur" ? '<span class="expression-card-warning">Offensive language</span>' : ""}
      ${isProvisionalExpression(entry) ? '<span class="expression-card-warning">Provisional wording</span>' : ""}
      <button type="button" class="expression-open" data-expression-open="${escapeMarkup(entry.expression_id)}" aria-label="Use and tone for ${escapeMarkup(entry.celan_expression)}" aria-haspopup="dialog">Use &amp; tone <span aria-hidden="true">↗</span></button>`;
    item.querySelectorAll("[data-expression-open]").forEach(button => {
      button.setAttribute("aria-current", entry.expression_id === state.selectedExpressionId ? "true" : "false");
      button.addEventListener("click", () => {
        navigatePage(() => openExpression(entry));
      });
    });
    attachAudioButtons(item);
    els.expressionResultList.appendChild(item);
  });
}

function openExpression(entry) {
  selectExpressionCard(entry.expression_id);
  renderExpressionDetail(entry);
  document.getElementById("expressionDialog")?.showModal?.();
}

function expressionHeadwords(entry) {
  const listed = splitIds(entry.dictionary_headwords);
  return listed.filter((headword) => {
    const clean = headword.replace(/[.!?]+$/g, "");
    return state.groupedEntries.some((group) => group.id === normalizeHeadword(clean));
  }).map((headword) => headword.replace(/[.!?]+$/g, ""));
}

function renderExpressionDetail(entry) {
  const isSlur = entry.expression_type === "Slur";
  const headwords = expressionHeadwords(entry);
  const expressionClip = expressionAudioClip(entry);
  const tags = [entry.expression_type, entry.register, entry.origin_nation,
    isProvisionalExpression(entry) ? "Provisional wording" : ""]
    .filter(Boolean).map((value) => `<span class="expression-tag">${escapeMarkup(value)}</span>`).join("");
  els.expressionEmptyState.classList.add("hidden");
  els.expressionDetailView.classList.remove("hidden");
  els.expressionDetailView.innerHTML = `
    <div class="entry-title-row"><h2 id="expressionDetailHeading" class="entry-word">${escapeMarkup(entry.celan_expression)}</h2>${audioButton(expressionClip, entry.celan_expression)}</div>
    <p class="entry-pronunciation">${escapeMarkup(entry.pronunciation || "Pronunciation not available.")}</p>
    <div class="expression-meta">${tags}</div>
    ${isProvisionalExpression(entry) ? `<p class="expression-warning"><strong>Provisional wording:</strong> This Celan wording is still being reviewed.</p>` : ""}
    ${isSlur ? `<p class="expression-warning"><strong>Offensive language:</strong> This entry documents how national hostility appears in Celan. It should not be treated as neutral address.</p>` : ""}
    <div class="detail-grid">
      <section class="card"><h3>What it means</h3><p>${escapeMarkup(entry.natural_meaning)}</p></section>
      ${entry.social_context ? `<section class="card"><h3>When to use it</h3><p>${escapeMarkup(entry.social_context)}</p></section>` : ""}
      ${entry.tone_or_risk ? `<section class="card"><h3>How it lands</h3><p>${escapeMarkup(entry.tone_or_risk)}</p></section>` : ""}
      ${entry.literal_meaning ? `<section class="card"><h3>Behind the words</h3><p>${escapeMarkup(entry.literal_meaning)}</p></section>` : ""}
      ${headwords.length ? `<section class="card"><h3>Related dictionary words</h3><div class="expression-headwords">${headwords.map((headword) => `<button class="expression-headword-link" type="button" data-expression-headword="${escapeMarkup(headword)}">${escapeMarkup(headword)}</button>`).join("")}</div></section>` : ""}
    </div>
  `;
  els.expressionDetailView.querySelectorAll("[data-expression-headword]").forEach((button) => {
    button.addEventListener("click", () => {
      jumpToHeadword(button.dataset.expressionHeadword);
    });
  });
  attachAudioButtons(els.expressionDetailView);
}

function isWordEntry(row) {
  const term = (row.celan_term || "").trim();
  if (!term) return false;
  if (term.includes(" ")) return false;
  if (/[,.!?;:/()]/.test(term)) return false;
  return true;
}

function normalizeHeadword(term) {
  return (term || "").normalize("NFKC").replace(/[‘’ʼ]/g, "'").trim().replace(/[!?]+$/g, "").toLowerCase();
}

function cleanAlpha(term) {
  return (term || "").toLowerCase().replace(/[^a-z]/g, "");
}

function titleCase(value) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

function normalizeUseType(rawType) {
  const text = (rawType || "").trim().toLowerCase();
  if (!text) return "";
  if (text.startsWith("noun")) return "Noun";
  if (text.startsWith("verb")) return "Verb";
  if (text.startsWith("adjective")) return "Adjective";
  if (text.startsWith("adverb")) return "Adverb";
  if (text.startsWith("pronoun")) return "Pronoun";
  if (text.startsWith("preposition")) return "Preposition";
  if (text.startsWith("conjunction")) return "Conjunction";
  if (text.startsWith("interjection")) return "Interjection";
  if (text.startsWith("suffix")) return "Suffix";
  if (text.startsWith("prefix")) return "Prefix";
  if (text.startsWith("complementizer")) return "Conjunction";
  if (text.startsWith("modal")) return "Modal";
  if (text.startsWith("root")) return "Root";
  if (text.startsWith("unit")) return "Measure";
  if (text.startsWith("connector")) return "Conjunction";
  return titleCase(rawType.trim());
}

function formatRootHeadword(form) {
  const raw = (form || "").trim().replace(/-+$/g, "");
  if (!raw) return "";
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
}

function categoryMatches(category, phrases) {
  return phrases.some((phrase) => category.includes(phrase));
}

function inferTypeLabel(entry, meaning) {
  const category = (entry.category || "").toLowerCase();
  const text = (meaning || entry.english_meaning || "").toLowerCase();
  const startsWithVerbInfinitive = text.startsWith("to ");
  if (category === "measure") return "Measure";
  if (category === "adverb") return "Adverb";
  const leadingVerbGloss = /^(go|move|speak|tell|breathe|use|pray|love|believe|hear|see|make|yearn|long|betray|forgive|attune|cherish|comfort|guide|drink|eat|bring|take|give|rest|sit|flow|protect|defend|command|direct)\b/.test(text);
  const leadingNounGloss = /^(friend|ally|truth|honesty|water|balance|harmony|past|history|light|darkness|fear|night|peace|calm|strength|power|guardian|protector|destiny|purpose|longing|yearning|confusion|uncertainty|joy|happiness|fabric|spice|food|drink|bread|grain|carving|fruit|feast|earth|time|stew|meal|home|merchant|waterfall|spring|soil|horizon|forge)\b/.test(text);
  const nounCategories = [
    "kinship term",
    "body",
    "nature",
    "nature and landscapes",
    "community",
    "food vocabulary",
    "staple foods",
    "prepared dishes",
    "specialty ingredients",
    "beverages",
    "urban and mystical spaces",
    "times of day",
    "seasons",
    "weather terms",
    "mundane objects & tools",
    "clothing & worn items",
    "flora & fauna",
    "abstract concepts",
    "elements of wonder",
    "measurement unit",
    "title / role",
    "gendered and neutral terms",
    "refined relationships",
    "slur",
    "market jargon",
    "battle jargon",
    "temple jargon",
    "national ceremonial term",
    "ritual noun",
    "mourning/remembrance noun",
    "spiritual unity noun",
    "number"
  ];
  const conceptNounCategories = [
    "time & mysticism",
    "emotions",
    "strength & empowerment",
    "expanded vocabulary",
    "compounding example"
  ];
  const adjectiveCategories = [
    "basic & sensory adjectives",
    "colors"
  ];
  const verbCategories = [
    "essential verbs",
    "emotion verb",
    "ritual verb",
    "spiritual unity verb",
    "mourning/remembrance verb",
    "stative verb"
  ];
  const interjectionCategories = [
    "greetings",
    "interjection",
    "oath/curse",
    "hesitation sound",
    "culturally specific greeting/farewell",
    "basic response",
    "nuanced affirmation/disagreement"
  ];
  const particleCategories = [
    "particle",
    "emotional intensity marker",
    "discourse particle",
    "modal adverb",
    "conditionals",
    "questions and imperatives"
  ];
  if (category.includes("root")) return "Root";
  if (category.includes("relative pronoun")) return "Pronoun";
  if (category.includes("pronoun")) return "Pronoun";
  if (category.includes("preposition")) return "Preposition";
  if (category.includes("conjunction")) return "Conjunction";
  if (category.includes("quantifier")) return "Quantifier";
  if (category.includes("suffix")) return "Suffix";
  if (category.includes("prefix")) return "Prefix";
  if (category.includes("possession")) return "Possessive";
  if (category.includes("clusivity")) return "Pronoun";
  if (text.includes("relative pronoun")) return "Pronoun";
  if (text.includes("direct possession marker")) return "Possessive";
  if (text.includes("complementizer")) return "Conjunction";
  if (text.includes("diminisher")) return "Particle";
  if (text.includes("superlative marker") || text.includes("comparative marker") || text.includes("conditional marker") || text.includes("intensifier")) return "Particle";
  if (categoryMatches(category, verbCategories)) return "Verb";
  if (startsWithVerbInfinitive) return "Verb";
  if (leadingVerbGloss) return "Verb";
  if (category.includes("verb")) return "Verb";
  if (category.includes("noun")) return "Noun";
  if (category.includes("adjective")) return "Adjective";
  if (categoryMatches(category, adjectiveCategories)) return "Adjective";
  if ((category.includes("everyday life") || category.includes("formal vocabulary") || category.includes("informal vocabulary")) && leadingNounGloss) return "Noun";
  if (categoryMatches(category, conceptNounCategories) && !startsWithVerbInfinitive && !leadingVerbGloss) return "Noun";
  if (categoryMatches(category, nounCategories)) return "Noun";
  if (categoryMatches(category, particleCategories)) return "Particle";
  if (categoryMatches(category, interjectionCategories)) return "Interjection";
  if (category.includes("affirmation") || category.includes("response")) return "Particle";
  if (category.includes("formal vocabulary") && startsWithVerbInfinitive) return "Verb";
  return "";
}

function inferRootDisplayType(entry, meaning) {
  const text = (meaning || entry.english_meaning || "").trim().toLowerCase();
  const firstSegment = text.split(/[;,/]/)[0].trim();
  const firstWords = firstSegment.split(/\s+/).filter(Boolean);
  const firstWord = firstWords[0] || "";
  const secondWord = firstWords[1] || "";
  const nounHints = /^(essence|presence|blanket|system|systems|civilization|truth|light|darkness|shadow|mystery|shade|balance|harmony|power|strength|force|history|time|source|connection|unity|order|law|quality|water|earth|fire|sky|air|heart|peace|relief|safety|fate|wonder|ritual|name|word|measure|weight|ground|flow)$/;
  const adjectiveHints = /^(warm|cold|hot|soft|hard|bright|dark|wet|dry|full|empty|clean|dirty|old|new|strong|gentle|hidden)$/;

  if (!text) return "";
  if (text.startsWith("to ")) return "Verb";
  if (firstWords.length === 1 && /ing$/.test(firstWord)) return "Verb";
  if (nounHints.test(secondWord) || nounHints.test(firstWord)) return "Noun";
  if (adjectiveHints.test(firstWord)) return "Adjective";
  if (/ing$/.test(firstWord)) return "Verb";
  return "Noun";
}

function parseExplicitUses(entry) {
  const meaning = (entry.english_meaning || "").trim();
  if (!/:/.test(meaning) || !/;\s*/.test(meaning)) return [];
  return meaning.split(/\s*;\s*/).map((part) => part.trim()).map((part) => {
    const match = part.match(/^([A-Za-z()\/ -]+):\s*(.+)$/);
    if (!match) return null;
    return {
      type: normalizeUseType(match[1].trim()),
      meaning: match[2].trim(),
      usage: (entry.usage_context || "").trim(),
      sourceEntries: [entry.entry_id]
    };
  }).filter(Boolean);
}

function buildUses(entry) {
  const explicitUses = parseExplicitUses(entry);
  if (explicitUses.length) return explicitUses;
  const inferredType = inferTypeLabel(entry);
  return [{
    type: inferredType === "Root" ? inferRootDisplayType(entry) : inferredType,
    rootWord: inferredType === "Root",
    meaning: (entry.english_meaning || "").trim(),
    usage: (entry.usage_context || "").trim(),
    sourceEntries: [entry.entry_id]
  }];
}

// These primitives either have deliberate lexical entries or were approved only
// as derivational roots. Keep the internal records available for family analysis,
// but do not surface their technical descriptions as extra dictionary senses.
function buildRootEntries(expandedRoots) {
  return expandedRoots
    .filter((row) => (row.entry_type || "").toLowerCase() === "root")
    .filter((row) => !ROOT_ANALYSIS_SUPPRESSED_FORMS.has(cleanAlpha(row.form)))
    .map((row) => {
      const term = formatRootHeadword(row.form);
      if (!term) return null;
      const evidence = (row.evidence_hint || "").split(";").map((value) => value.trim()).filter(Boolean);
      return {
        entry_id: `XR-${cleanAlpha(row.form)}`,
        celan_term: term,
        english_meaning: row.core_meaning || "",
        category: "Root",
        usage_context: row.function_in_use || "",
        original_wording: evidence.length
          ? `Root family evidence: ${evidence.join(", ")}`
          : (row.notes || ""),
        related_entry_ids: (row.source_reference || "").split(";").map((value) => value.trim()).filter(Boolean).join("; "),
        notes: row.notes || "",
        canon_status: row.status || "Canon"
      };
    })
    .filter(Boolean);
}

function buildMorphologyEntries(roots) {
  return roots
    .filter((row) => isFamilyAnchorType(row.type) || /prefix|suffix|particle|preposition/i.test(row.type || ""))
    .map((row) => {
      const term = (row.root_or_morpheme || "").trim();
      if (term === "Fah- / Vethor-") return null;
      if (!term) return null;
      return {
        entry_id: `DM-${row.entry_id}`,
        celan_term: term,
        english_meaning: row.meaning_or_function || "",
        category: row.type || "Morphology",
        usage_context: row.notes || "",
        original_wording: row.original_wording || row.derived_forms || "",
        related_entry_ids: row.related_entry_ids || "",
        notes: "Dictionary-layer entry surfaced from roots_and_morphology.csv.",
        canon_status: row.canon_status || "Canon"
      };
    })
    .filter(Boolean);
}

function buildCreatureEntries(creatures) {
  return (creatures || [])
    .map((row, index) => {
      const name = (row.name || "").trim();
      if (!name) return null;
      const region = (row.region || "").trim();
      const creatureType = (row.creature_type || "").trim();
      const description = (row.description || "").trim();
      const role = (row.cultural_role || "").trim();
      const notes = (row.notes || "").trim();
      const usageParts = [];
      if (region) usageParts.push(region);
      if (description) usageParts.push(description);
      if (role) usageParts.push(`Cultural role: ${role}`);
      return {
        entry_id: `OHC-${String(index + 1).padStart(4, "0")}`,
        celan_term: name,
        english_meaning: creatureType || "Noun",
        category: "Noun",
        usage_context: usageParts.join("; "),
        original_wording: description || `${name} is a canon creature.`,
        notes: notes || "User-defined canon creature.",
        canon_status: row.canon_status || "Canon"
      };
    })
    .filter(Boolean);
}

function isFamilyAnchorType(value) {
  const text = (value || "").toLowerCase();
  return text.includes("root") || text.includes("morpheme") || text.includes("marker");
}

function uniqueStrings(values) {
  return Array.from(new Set(values.filter(Boolean)));
}

let phraseEngine;
function analyzeForgeTerm(rawTerm) {
  const raw=(rawTerm||'').trim();
  if(!raw)return null;
  const result=phraseEngine.analyze(raw);
  if(result.choices.length)return result;
  const group=appHeadwords.get(raw.toLowerCase());
  if(!group)return result;
  return {mode:'comparison',title:'Dictionary',variations:[],choices:group.englishSenses.map(s=>({
    text:group.term,note:s.type+' · '+s.meaning,source:{label:'Dictionary',entry_id:s.senseId,headword:group.id}
  }))};
}

function renderForgeIdle() {
  els.forgeOutput.textContent='Choose an example or type your own sentence. Open a result to see the words and grammar behind it.';
}

const requestVoiceNotes={
  valkeldorian:'Valkeldorian requests often use a direct Va or a crisp Ra.',
  zarithan:'Zarithan requests often use a direct Va or a crisp Ra.',
  marakorian:'Marakorian speakers often favor formal address with Li- and gentle requests with Vael.',
  verdalrisian:'Verdalrisian speakers may soften a request with lyrical phrasing.',
  pelagaean:'Pelagaean speakers may soften a request with more fluid phrasing.'
};

function nationalVoiceNote(lens,choices,request) {
  if(request&&Object.hasOwn(requestVoiceNotes,lens)){
    return '<p class="voice-limit">'+escapeMarkup(requestVoiceNotes[lens])+' Choose the wording that fits your relationship.</p>';
  }
  const guide=state.grammarRules.find(rule=>rule.id==='PAGE-CULTURAL-VOICE');
  const voices=guide?.guideSections?.find(s=>s.title==='Cultural Voice in Practice')?.list||[];
  const direction=['where are you going','where do you go','where are you headed'].includes(phraseKey(state.forgeLastSubmitted));
  const selected=voices.find(v=>v.title.toLowerCase()===lens);
  if(direction){
    const list=selected?[selected]:voices;
    return `<details class="national-notes" ${selected?'open':''}><summary>${selected?escapeMarkup(selected.title)+' · Grammar Guide':'Compare all eight national voices'}</summary>
      <p>These examples change the image, address or even the question. Read the English before using one.</p>
      ${list.map(v=>`<p><strong>${escapeMarkup(v.title)}</strong><br>${formatRuleText(escapeMarkup(v.copy))}</p>`).join('')}</details>`;
  }
  if(!selected)return '';
  if(choices.some(c=>c.source?.nation&&selected.title.toLowerCase().startsWith(c.source.nation.toLowerCase())))return '';
  const profile=guide.guideSections.flatMap(section=>section.list||[]).find(item=>item.title?.startsWith(selected.title+' ('));
  const context=profile?`<details><summary>${escapeMarkup(profile.title)}</summary><p>${formatRuleText(escapeMarkup(profile.copy))}</p></details>`:'';
  return '<p class="voice-limit">Showing shared Celan. No verified '+escapeMarkup(selected.title)+' version for this wording.</p>'+context;
}

function renderComparison({choices,variations,title,explanation,request,choiceLabel='Choose your purpose'}) {
  const lens=els.forgeCultureSelect.value;
  const labels={Ilin:'Including you',Imen:'Without you',Inko:'Just us two',Ya:'One listener',Yako:'Two listeners',Yalin:'A group',La:'One person',Lako:'Two people',Lalin:'A group'};
  const people=[...new Set(choices.map(c=>c.person).filter(Boolean))];
  const intents=choices.every(c=>c.intent)?[...new Set(choices.map(c=>c.intent))]:[];
  const purpose=intents.length>1?`<div class="forge-people" role="group" aria-label="${escapeMarkup(choiceLabel)}">
    ${intents.map((intent,i)=>`<button type="button" data-intent="${escapeMarkup(intent)}" aria-pressed="${i===0}">${escapeMarkup(intent)}</button>`).join('')}
    <button type="button" data-intent="all" aria-pressed="false">Compare both</button></div>`:'';
  const addresses=[...new Set(choices.map(c=>c.address).filter(Boolean))];
  const addressPicker=addresses.length>1?`<div class="forge-people" role="group" aria-label="How to address one listener">
    ${addresses.map((a,i)=>`<button type="button" data-address="${escapeMarkup(a)}" aria-pressed="${i===0}">${a==='Ya'?'Plain · Ya':'Respectful · Li-Ya'}</button>`).join('')}</div>`:'';
  const picker=people.length>1?`<div class="forge-people" role="group" aria-label="Choose who you mean">
    ${people.map(person=>`<button type="button" aria-pressed="false" data-person="${person}">${labels[person]}</button>`).join('')}
    <button type="button" data-person="all" aria-pressed="true">Compare all</button></div>`:'';
  els.forgeOutput.innerHTML=`
    <h3 class="compare-title">${escapeMarkup(title)}</h3>
    ${explanation?'<p>'+escapeMarkup(explanation)+'</p>':''}
    ${variations.length?`<div class="forge-switches">${variations.map(({label,query})=>
      `<button type="button" data-try-phrase="${escapeMarkup(query)}" aria-pressed="${phraseKey(query)===phraseKey(state.forgeLastSubmitted)}">${escapeMarkup(label)}</button>`).join('')}</div>`:''}
    ${purpose}
    ${addressPicker}
    ${picker}
    ${choices.map(({text,note,source,rules,senseIds,basis,person,intent,address,meaning})=>{
      const id=source?.clipId;
      const expression=source?.label==='Expression'&&state.expressions.find(e=>e.expression_id===id);
      const clip=expression?expressionAudioClip(expression):source?.headword?audioCatalog.headwords[source.headword]:
        id&&(audioCatalog.phrases[id]||audioCatalog.phrases[audioCatalog.exampleAliases?.[id]]);
      const evidence=source?[source.entry_id,source.translation,source.nation].filter(Boolean):
        [basis,...rules.map(id=>state.grammarRules.find(r=>r.id===id)?.rule_name||id)].filter(Boolean);
      const words=(senseIds||[]).map(id=>phraseEngine.senses.get(id)).filter(Boolean);
      return `<article class="forge-panel" data-reading="${person||''}" data-purpose="${escapeMarkup(intent||'')}" data-form="${escapeMarkup(address||'')}" ${(purpose&&intent!==intents[0])||(addressPicker&&address!==addresses[0])?'hidden':''}>
        ${intent?'<strong>'+escapeMarkup(intent)+'</strong> · ':''}
        <span class="phrase-proof ${source?'documented':''}">${escapeMarkup(source?.label||'Built from rules')}</span>
        <div class="compare-line"><strong>${escapeMarkup(text)}</strong>${audioButton(clip,text)}</div>
        ${note?`<p>${escapeMarkup(note)}</p>`:''}
        ${meaning?.length?`<details class="phrase-meaning"><summary>What this says</summary>
          <dl>${meaning.map(row=>`<dt>${escapeMarkup(row.label)}</dt><dd>
            <span>${escapeMarkup(row.value)}</span>${row.form?` · <b>${escapeMarkup(row.form)}</b>`:''}
            <p>${escapeMarkup(row.why)}</p></dd>`).join('')}</dl></details>`:''}
        <details><summary>${source?'Source':'Words and grammar used'}</summary>
        ${words.map(s=>`<div><b>${escapeMarkup(s.entry.term)}</b> · ${escapeMarkup(s.meaning)}</div>`).join('')}
        <p>${escapeMarkup(evidence.join(' · '))}</p></details>
      </article>`;
    }).join('')}
    ${nationalVoiceNote(lens,choices,request)}`;
  const selection={intent:intents[0]||'all',person:'all',address:addresses[0]||'all'};
  for(const key of ['intent','person','address']){
    const buttons=els.forgeOutput.querySelectorAll('[data-'+key+']');
    buttons.forEach(button=>button.addEventListener('click',()=>{
      selection[key]=button.dataset[key];
      buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      els.forgeOutput.querySelectorAll('[data-reading]').forEach(card=>{
        card.hidden=(selection.address!=='all'&&card.dataset.form!==selection.address)||
          (selection.person!=='all'&&card.dataset.reading!==selection.person)||
          (selection.intent!=='all'&&card.dataset.purpose!==selection.intent);
      });
    }));
  }
  attachAudioButtons(els.forgeOutput);
  bindPhraseChoices(els.forgeOutput);
}

function renderForge() {
  const result=analyzeForgeTerm(state.forgeLastSubmitted);
  if(!result)return renderForgeIdle();
  if(result.mode==='comparison')return renderComparison(result);
  els.forgeOutput.innerHTML='<div class="forge-panel"><p>'+escapeMarkup(result.message)+'</p>'+
    (result.alternatives||[]).map(line=>`<button type="button" data-try-phrase="${escapeMarkup(line)}">${escapeMarkup(line)}</button>`).join('')+'</div>';
  bindPhraseChoices(els.forgeOutput);
}

function submitForge() {
  if (activeAudioButton && els.forgeOutput.contains(activeAudioButton)) {
    audioPlayer.pause();
    resetAudioButton();
  }
  state.forgeLastSubmitted=els.forgeInput.value.trim();
  renderForge();
}

function bindPhraseChoices(container) {
  container.querySelectorAll('[data-try-phrase]').forEach(button=>button.addEventListener('click',()=>{
    els.forgeInput.value=button.dataset.tryPhrase;
    const examples=button.closest?.('#forgeSamples details');
    if(examples){examples.open=false;els.forgeInput.focus?.({preventScroll:true});}
    submitForge();
    if(container===els.forgeOutput){
      const selected=[...container.querySelectorAll('[data-try-phrase]')].find(el=>el.dataset.tryPhrase===button.dataset.tryPhrase);
      selected?.focus({preventScroll:true});
    }
  }));
}

function initPhraseBuilder(examples) {
  phraseEngine=createCelanEngine({entries:state.groupedEntries,examples,grammar:state.grammarRules,expressions:state.expressions,scenes:window.CELAN_CONVERSATIONS||[]});
  const samples=document.getElementById('forgeSamples');
  const lines=['Where does the friend go?', 'Where are you going?', 'I go to the water.',
    'There is grief in my heart.', 'The tea strengthens with water.', 'Are we going home?', 'My name is Baron.',
    'Are we going home tomorrow?', 'I try to make the hearth.', 'Are you hungry?'];
  const button=line=>`<button type="button" data-try-phrase="${escapeMarkup(line)}">${escapeMarkup(line)}</button>`;
  const start=[6,7,1];
  samples.innerHTML=start.map(i=>button(lines[i])).join('')+
    '<details><summary>More examples</summary><div class="extra-phrases">'+lines.filter((_,i)=>!start.includes(i)).map(button).join('')+'</div></details>';
  bindPhraseChoices(samples);
  els.forgeCultureSelect.addEventListener('change',()=>{if(els.forgeInput.value.trim())submitForge();});
  els.forgeInput.addEventListener('input',()=>{
    if(state.forgeLastSubmitted!==els.forgeInput.value.trim()){
      if(activeAudioButton&&els.forgeOutput.contains(activeAudioButton)){audioPlayer.pause();resetAudioButton();}
      state.forgeLastSubmitted='';
      renderForgeIdle();
    }
  });
  renderForgeIdle();
}

function buildRulePreview(rule) {
  const sample = ((rule.original_wording || "").trim() || (rule.examples || "").trim())
    .replace(/●/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!sample) return "Grammar rule";
  const sentence = sample.match(/^[^.!?]+[.!?]?/);
  return (sentence ? sentence[0] : sample).trim();
}

function friendlyRuleCategory(rawCategory) {
  const category = (rawCategory || "").toLowerCase();
  if (category.includes("phonology") || category.includes("phonetics")) return "Pronunciation";
  if (category.includes("orthography")) return "Writing Conventions";
  if (category.includes("syntax") || category.includes("complex syntax") || category.includes("questions/imperatives") || category.includes("conditionals")) return "Sentence Structure";
  if (category.includes("morphology") || category.includes("derivation")) return "Word Building";
  if (category.includes("usage") || category.includes("politeness")) return "Usage and Register";
  if (
    category.includes("pronouns") ||
    category.includes("possession") ||
    category.includes("prepositions") ||
    category.includes("case markers") ||
    category.includes("articles") ||
    category.includes("quantification") ||
    category.includes("numbering") ||
    category.includes("math") ||
    category.includes("tense/aspect") ||
    category.includes("negation") ||
    category.includes("modality") ||
    category.includes("mood") ||
    category.includes("passive voice") ||
    category.includes("conjunctions")
  ) return "Grammar Tools";
  return "Grammar Tools";
}

function existingHeadwords(terms) {
  const known = new Set(state.groupedEntries.map((group) => group.term));
  return terms.filter((term, index, all) => term && known.has(term) && all.indexOf(term) === index);
}

function createSyntheticRule(entry) {
  return {
    ...entry,
    synthetic: true,
    preview: buildRulePreview(entry),
    searchText: [
      entry.id,
      entry.rule_name,
      entry.category,
      entry.displayCategory,
      entry.original_wording,
      entry.examples,
      entry.notes,
      ...(entry.relatedHeadwords || [])
    ].join(" ").toLowerCase()
  };
}

function makeGuideSection(title, body, list) {
  return { title, body, list };
}

function buildRuleEntries(rows) {
  // App-facing decisions take precedence; source grammar rows remain unchanged as witnesses.

  rows = rows.map(row => REVIEWED_GRAMMAR_EXAMPLES[row.entry_id] ? {...row, examples: REVIEWED_GRAMMAR_EXAMPLES[row.entry_id]} : row);
  const superseded = new Set(rows.some(row => row.entry_id === 'GR-DR1-0001')
    ? SUPERSEDED_GRAMMAR_IDS : []);
  const reviewGroups = [...new Set(state.phrases.map(p=>p.app_grammar_group).filter(Boolean))];
  rows = [...rows, ...reviewGroups.map((name,i)=>({
    entry_id:`GR-ER2-${String(i+1).padStart(4,'0')}`, rule_name:`${name}: reviewed illustrations`,
    category:name, source_section:name, source_volume:REVIEWED_GRAMMAR_GROUP_TEXT.source_volume, canon_status:'Canon',
    original_wording:REVIEWED_GRAMMAR_GROUP_TEXT.original_wording,
    examples:state.phrases.filter(p=>p.app_grammar_group===name).map(p=>`${p.celan_text} — ${p.translation} [${p.entry_id}]`).join('\n'),
    notes:REVIEWED_GRAMMAR_GROUP_TEXT.notes
  }))];
  const rawEntries = rows
    .filter(row => !superseded.has(row.entry_id))
    .filter((row) => (row.canon_status || "").toLowerCase() === "canon")
    .map((row) => ({
      ...row,
      id: row.entry_id,
      displayCategory: friendlyRuleCategory(row.category),
      purpose: shortRulePurpose(row),
      preview: buildRulePreview(row),
      searchText: [
        row.entry_id,
        row.rule_name,
        row.category,
        friendlyRuleCategory(row.category),
        row.source_section,
        row.original_wording,
        row.examples,
        row.notes
      ].join(" ").toLowerCase()
    }));
  const rawById = new Map(rawEntries.map((entry) => [entry.id, entry]));
  const { synthetic, consumed } = buildSyntheticRuleEntries(rawById);
  const remainingRaw = rawEntries.filter((entry) => !consumed.has(entry.id));
  const lessonMapped = [...synthetic, ...remainingRaw].map((rule) => ({
    ...rule,
    lessonId: assignRuleLesson(rule)
  }));
  return [
    ...buildLessonOverviewEntries(lessonMapped),
    ...buildCompanionPageEntries(),
    ...lessonMapped
  ];
}

function assignRuleLesson(rule) {
  const text = `${rule.rule_name || ""} ${rule.category || ""} ${rule.displayCategory || ""} ${rule.source_section || ""}`.toLowerCase();
  if (
    rule.id === "RG-PRONUNCIATION" ||
    text.includes("phonetic") ||
    text.includes("phonology") ||
    text.includes("pronunciation") ||
    text.includes("vowel") ||
    text.includes("consonant") ||
    text.includes("euphony")
  ) return "LESSON-PRONUNCIATION";

  if (
    rule.id === "RG-VSO" ||
    rule.id === "RG-QUESTIONS-COMMANDS" ||
    text.includes("syntax") ||
    text.includes("question") ||
    text.includes("command") ||
    text.includes("imperative") ||
    text.includes("negation") ||
    text.includes("conditional") ||
    text.includes("tense") ||
    text.includes("aspect") ||
    text.includes("comparative") ||
    text.includes("superlative") ||
    text.includes("passive voice") ||
    text.includes("complex syntax")
  ) return "LESSON-SENTENCE-SHAPE";

  if (
    text.includes("morphology") ||
    text.includes("derivation") ||
    text.includes("compound") ||
    text.includes("plural") ||
    text.includes("suffix") ||
    text.includes("prefix") ||
    text.includes("modality") ||
    text.includes("mood")
  ) return "LESSON-WORD-BUILDING";

  if (
    rule.id === "RG-PREPOSITIONS" ||
    text.includes("possess") ||
    text.includes("preposition") ||
    text.includes("case marker") ||
    text.includes("relation") ||
    text.includes("ian") ||
    text.includes("-esh")
  ) return "LESSON-POSSESSION-RELATION";

  if (
    rule.id === "RG-NUMBERS-MATH" ||
    text.includes("number") ||
    text.includes("math") ||
    text.includes("quantif") ||
    text.includes("article")
  ) return "LESSON-NUMBER-MEASURE";

  if (
    text.includes("politeness") ||
    text.includes("gender") ||
    text.includes("cultural") ||
    text.includes("poetic") ||
    text.includes("clusivity") ||
    text.includes("dual number") ||
    text.includes("pronoun")
  ) return "LESSON-GENDER-ADDRESS-SOCIAL";

  if (
    rule.id === "RG-CAPS" ||
    text.includes("orthography") ||
    text.includes("capitalization") ||
    text.includes("lowercase") ||
    text.includes("emphasis") ||
    text.includes("writing convention")
  ) return "LESSON-WRITING-CONVENTIONS";

  return "LESSON-SENTENCE-SHAPE";
}

function lessonMeta(lessonId) {
  return RULE_LESSONS.find((lesson) => lesson.id === lessonId);
}

function companionMeta(companionId) {
  return RULE_COMPANIONS.find((page) => page.id === companionId);
}

function resolveLessonSelection(lessonId) {
  const lesson = lessonMeta(lessonId);
  return lesson?.featuredRuleId || lessonId;
}

function viewerRuleEntries() {
  // The pronunciation card opens the full phonetic guide; its short overview is redundant.
  return state.grammarRules.filter((rule) => rule.id !== "LESSON-PRONUNCIATION");
}

function buildLessonOverviewEntries(rules) {
  return RULE_LESSONS.map((lesson) => {
    const lessonRules = rules.filter((rule) => rule.lessonId === lesson.id);
    const featured = lessonRules.find((rule) => rule.synthetic) || lessonRules[0];
    const childRuleIds = lessonRules
      .filter((rule) => !rule.id.startsWith("LESSON-"))
      .sort((a, b) => (a.rule_name || "").localeCompare(b.rule_name || ""))
      .map((rule) => rule.id);
    const childTitles = lessonRules
      .filter((rule) => !rule.id.startsWith("LESSON-"))
      .map((rule) => rule.rule_name);
    const page = lessonPageContent(lesson, childTitles);
    return createSyntheticRule({
      id: lesson.id,
      rule_name: page.ruleName,
      category: "Lesson",
      displayCategory: "Lesson",
      purpose: page.purpose,
      original_wording: page.purpose,
      guideSections: page.guideSections,
      examples: page.examples,
      notes: "",
      relatedHeadwords: featured?.relatedHeadwords || [],
      related_entry_ids: "",
      childRuleIds,
      source_volume: "",
      source_section: "",
      page_number: "",
      canon_status: "Canon",
      lessonId: lesson.id
    });
  });
}

// The explicit destination example in RG-VSO has different word order in English.
const guideNotes = {
  action: "Celan usually puts the action first. Here, var means “go.”",
  speaker: "I sounds like “ee.” It tells you who’s going.",
  goal: "Dren means “water.” Here, an points to the destination."
};
document.getElementById("guidePhrase").addEventListener("click", event => {
  selectGuidePart(event.target.dataset.part);
});

function selectGuidePart(selected) {
  if (!Object.hasOwn(guideNotes, selected)) return;
  state.guidePart = selected;
  for (const part of document.getElementById("guidePhrase").querySelectorAll("[data-part]")) {
    part.setAttribute("aria-pressed", String(part.dataset.part === selected));
  }
  for (const part of document.getElementById("guideEnglish").querySelectorAll("[data-part]")) {
    part.classList.toggle("matched", part.dataset.part === selected);
  }
  document.getElementById("guideNote").textContent = guideNotes[selected];
  renderGuideWords(selected);
}

// Each chapter starts with a small observation learners can test for themselves.
// A numeric link addresses a section in the chapter overview. Rule IDs open full rules.
const grammarStarts = {
  "GR-V1-0008": {
    icon:"M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 9h8m-8 4h4",
    sample:"ser", question:"Can one word mean “friend,” “with” and “and”?",
    answer:"Yes. Look at what ser connects. It can name a person, show who comes along, or join two things.",
    links:[["How does context change a word?",1],["How do I describe a friend?",2],["What makes an expression poetic?",4],["Try a reading exercise",6]]
  },
  "RG-PRONUNCIATION": {
    icon:"M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4",
    sample:"Wek", question:"Would you say wehk or vehk?",
    answer:"Both work. Try a soft English w, then bring your teeth to your lower lip for a firmer v.",
    links:[["How do I pronounce X?",2],["What sounds can AE make?",4],["How do the five vowels sound?",6],["How do sounds flow together?",10]]
  },
  "LESSON-SENTENCE-SHAPE": {
    icon:"M3 5h11v5H3zM18 5h3v5h-3zM3 14h5v5H3zM12 14h9v5h-9z",
    sample:"var I an dren.", question:"Why does “I go to the water” start with var?",
    answer:"Celan usually puts the action first. Read it in three beats.  var (go) · I (the speaker) · an dren (to the water).",
    links:[["What comes first in a sentence?","RG-VSO","vso word order sentence structure"],["How do I ask a question or give a command?","RG-QUESTIONS-COMMANDS","ra va imperative questions commands"],["When do I use a question ending?","GR-SIP1-0001","mu nu zhe sha lo ri what when why how where who question endings"],["How do I say something happened yesterday?","GR-V1-0014","past tense future tense continuous"]]
  },
  "LESSON-WORD-BUILDING": {
    icon:"M3 8l9-5 9 5-9 5zM3 12l9 5 9-5M3 16l9 5 9-5",
    sample:"Morl + Dren", question:"What do mountain and water make together?",
    answer:"Morldren means waterfall. The two roots give you a clue. The dictionary tells you what the whole word means.",
    links:[["How do roots fit together?",1],["How do I make a plural?","GR-V2-0001"],["What does -eth do?",4]]
  },
  "LESSON-POSSESSION-RELATION": {
    icon:"M14 7l2-2a4 4 0 0 1 6 6l-4 4a4 4 0 0 1-6 0M10 17l-2 2a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0M8 16l8-8",
    sample:"doran-ian", question:"Which part tells you whose torso it is?",
    answer:"The ending -ian means my. Here it comes after the body part, so doran-ian means my torso.",
    links:[["How do I say my or your?",1],["When does the owner come first?",2],["How do I describe place and time?","RG-PREPOSITIONS"]]
  },
  "LESSON-NUMBER-MEASURE": {
    icon:"M9 3 6 21M18 3l-3 18M4 8h17M3 16h17",
    sample:"tenar unar", question:"If tenar is ten and unar is one, what number is this?",
    answer:"Eleven. Here the smaller number follows ten and adds to it.",
    links:[["How do I count to ten?",0],["How do I build larger numbers?",2],["How do I say a fraction?","GR-FRAC-0001"]]
  },
  "LESSON-GENDER-ADDRESS-SOCIAL": {
    icon:"M12 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM1 21a7 7 0 0 1 14 0M16 5a3.5 3.5 0 0 1 0 7m1 3a6 6 0 0 1 6 6",
    sample:"Li-Ser", question:"What changes when you add Li- to Ser?",
    answer:"You are still addressing a friend. Li- adds respect to the way you address them.",
    links:[["Which pronoun do I use?","GR-V1-0006"],["How do I show respect?",3],["How does Celan express gender?",1]]
  },
  "LESSON-WRITING-CONVENTIONS": {
    icon:"m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5m-5 11h7",
    sample:"var I an dren.", question:"Why is the second word capitalized?",
    answer:"The pronoun I keeps its capital. An ordinary verb like var can begin a sentence in lowercase.",
    links:[["Do sentences start with a capital?",1],["What about names and titles?",3],["How can capitals show emphasis?",4]]
  },
  "PAGE-CULTURAL-VOICE": {
    icon:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q-9 10 0 20 9-10 0-20Z",
    sample:"One language, eight nations", question:"Can the same word sound different across Ohnosha?",
    answer:"Yes. Some speakers smooth the sounds together. Others keep the consonants distinct. Listen for the difference in rhythm.",
    links:[["What changes between cultures?",1],["Explore the eight national voices",2],["How does it sound in practice?",3]]
  }
};

function grammarChapter(rule) {
  const mainId = resolveLessonSelection(rule.lessonId) || rule.id;
  const main = state.grammarRules.find(r => r.id === mainId) || rule;
  const overview = state.grammarRules.find(r => r.id === rule.lessonId);
  const ids = new Set([main.id, ...(overview?.childRuleIds || [])]);
  // Include new rules even before the chapter's curated ordering is updated.
  if (rule.lessonId) {
    for (const item of viewerRuleEntries()) if (item.lessonId === rule.lessonId) ids.add(item.id);
  }
  return [...ids].map(id => state.grammarRules.find(r => r.id === id)).filter(Boolean);
}

function grammarTargets(chapter) {
  return chapter.flatMap((item,i) => [
    {key:item.id, label:i ? item.rule_name : "Chapter overview", rule:item},
    ...(item.guideSections || []).map((section,j)=>({
      key:item.id+"-"+j, label:section.title.replaceAll("`",""), rule:item, section:true
    }))
  ]);
}

function selectGrammarTopic(id, target=id) {
  const rule = state.grammarRules.find(item=>item.id===id);
  if (!rule) return;
  navigatePage(() => displayGrammarTopic(rule, target));
}

function displayGrammarTopic(rule, target) {
  state.selectedRuleId=rule.id;
  state.grammarKey=target;
  const mainId = resolveLessonSelection(rule.lessonId) || rule.id;
  renderRuleDetail(rule);
  openGrammarReader(target===mainId ? null : target);
}

function renderLessonStrip() {
  const all=[...RULE_LESSONS,...RULE_COMPANIONS];
  document.getElementById("chapterIndex").innerHTML=`<label for="chapterJump">Go to chapter</label>
    <select id="chapterJump"><option value="">Go to chapter</option>${all.map(item=>`<option value="${resolveLessonSelection(item.id)}">${item.title}</option>`).join("")}</select>`;
  document.getElementById("chapterJump").addEventListener("change",e=>{
    const id=e.target.value;
    e.target.value="";
    if(id)selectGrammarTopic(id);
  });
  els.lessonStrip.innerHTML=RULE_LESSONS.map(renderGrammarGroup).join("");
  bindGrammarGroup(els.lessonStrip,".lesson-card");
}

function renderGrammarGroup(lesson,i){
  const id=resolveLessonSelection(lesson.id);
  const start=grammarStarts[id];
  const companion=companionMeta(id);
  const attrs=companion?`class="companion-card" data-companion-id="${id}"`:`class="lesson-card" data-lesson-id="${lesson.id}"`;
  return `<section class="grammar-group" data-tone="${["sky","sun","coral"][i%3]}">
    <h3><button type="button" ${attrs}>
      <svg aria-hidden="true" viewBox="0 0 24 24"><path d="${start?.icon||""}"/></svg>
      <span><small>Chapter ${String(i+1).padStart(2,"0")}</small>${lesson.title}</span>
      <span class="guide-arrow" aria-hidden="true">→</span>
    </button></h3>
    <div>${(start?.links||[]).map(([label,key])=>`<button type="button" data-topic="${typeof key==="number"?id:key}" data-jump="${typeof key==="number"?id+"-"+key:key}">${label}</button>`).join("")}</div>
  </section>`;
}

function bindGrammarGroup(list,selector){
  list.querySelectorAll(selector).forEach(btn=>{
    btn.addEventListener("click",()=>selectGrammarTopic(btn.dataset.companionId || resolveLessonSelection(btn.dataset.lessonId)));
  });
  list.querySelectorAll("[data-topic]").forEach(btn=>{
    if(btn.dataset.topic)btn.addEventListener("click",()=>selectGrammarTopic(btn.dataset.topic,btn.dataset.jump));
  });
}

function jumpGrammar(key) {
  navigatePage(() => focusGrammar(key));
}

function focusGrammar(key) {
  const destination = document.getElementById("grammar-"+key);
  if(!destination)return;
  state.grammarKey=key;
  const topic = destination.closest?.(".grammar-topic");
  if (topic) state.selectedRuleId = topic.id.slice("grammar-".length);
  document.getElementById("grammarJump").value="";
  els.ruleDetailView.querySelectorAll("[data-jump]").forEach(btn=>{
    if(btn.dataset.jump===key)btn.setAttribute("aria-current","location");
    else btn.removeAttribute("aria-current");
  });
  destination.scrollIntoView?.({block:"start"});
  destination.focus?.({preventScroll:true});
}
document.getElementById("grammarJump").addEventListener("change",event=>jumpGrammar(event.target.value));

function openGrammarReader(target) {
  if (!els.rulesView.classList.contains("is-reading")) {
    state.grammarTrigger = document.activeElement;
    state.grammarIndexScroll = { x: window.scrollX || 0, y: window.scrollY || 0 };
  }
  els.rulesView.classList.add("is-reading");
  document.getElementById("grammarBrowser").hidden = true;
  document.getElementById("grammarReader").hidden = false;
  if (target) return focusGrammar(target);
  document.getElementById("grammarReader").scrollIntoView({ behavior: "auto", block: "start" });
  els.ruleDetailView.focus?.({ preventScroll: true });
}

function showGrammarIndex(restoreScroll = true, focus = true) {
  state.grammarKey=null;
  const wasReading = els.rulesView.classList.contains("is-reading");
  els.rulesView.classList.remove("is-reading");
  const browser = document.getElementById("grammarBrowser");
  browser.hidden = false;
  document.getElementById("grammarReader").hidden = true;
  if (restoreScroll && wasReading) window.scrollTo?.(state.grammarIndexScroll.x, state.grammarIndexScroll.y);
  if (focus) {
    const selected = browser.querySelector?.(els.ruleSearchInput.value ? '.rule-result-card[aria-current="page"]' : '.lesson-card.active, .companion-card.active');
    (state.grammarTrigger?.isConnected && browser.contains(state.grammarTrigger) ? state.grammarTrigger : selected || browser).focus?.({ preventScroll: true });
  }
}

document.getElementById("grammarBack")?.addEventListener("click", () => navigatePage(() => showGrammarIndex()));

function renderCompanionStrip() {
  els.companionStrip.innerHTML=RULE_COMPANIONS.map((item,i)=>renderGrammarGroup(item,i+RULE_LESSONS.length)).join("");
  bindGrammarGroup(els.companionStrip,".companion-card");
}

function renderRuleSearchResults() {
  const needle = (els.ruleSearchInput.value || "").trim();
  document.getElementById("grammarBrowser")?.classList.toggle("has-search", Boolean(needle));
  if (!needle) {
    els.ruleSearchResults.classList.add("hidden");
    els.ruleSearchResults.innerHTML = "";
    return;
  }

  const results = state.filteredRules
    .map((rule) => {
      const lesson = lessonMeta(rule.lessonId);
      const companion = companionMeta(rule.id);
      const key=state.grammarMatches.get(rule.id);
      const section=typeof key==="number" ? rule.guideSections[key] : null;
      const fullPreview = (section?.body || (isGenericRulePurpose(rule.purpose) ? getRuleBodyText(rule) : rule.purpose || getRuleBodyText(rule)))
        .replace(/`/g, "").replace(/\s+/g, " ").trim();
      const preview = fullPreview.length > 160
        ? `${fullPreview.slice(0, 160).replace(/\s+\S*$/, "")}…`
        : fullPreview;
      return `
        <button class="rule-result-card" type="button" data-rule-id="${rule.id}" data-jump="${section?rule.id+"-"+key:rule.id}" aria-controls="ruleDetailView" aria-current="${state.selectedRuleId === rule.id ? "page" : "false"}">
          <span class="rule-result-kicker">${companion?.title || lesson?.title || rule.displayCategory}</span>
          <span class="rule-result-title">${formatRuleText(section?.title||rule.rule_name)}</span>
          <span class="rule-result-copy">${preview}</span>
        </button>
      `;
    })
    .join("");

  els.ruleSearchResults.classList.remove("hidden");
  els.ruleSearchResults.innerHTML = `
    <h3>${state.filteredRules.length ? `Search results (${state.filteredRules.length})` : "No matching rules yet"}</h3>
    ${state.filteredRules.length ? `<div class="rule-result-list">${results}</div>` : `<p class="empty">Try a broader rule name or a simpler example.</p>`}
  `;

  els.ruleSearchResults.querySelectorAll(".rule-result-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectGrammarTopic(btn.dataset.ruleId,btn.dataset.jump);
    });
  });
}

function applyRuleFilters() {
  const needle = (els.ruleSearchInput.value || "").trim().toLowerCase();
  const visibleEntries = viewerRuleEntries();
  const query=needle.replace(/[?!.]+$/,"").trim();
  const priority=new Map();
  state.grammarMatches=priority;
  for(const [id,chapter] of Object.entries(grammarStarts)){
    for(const [title,key,aliases=""] of chapter.links){
      if(query && ((" "+aliases+" ").includes(" "+query+" ") || (query.length>2 && title.toLowerCase().includes(query)))){
        priority.set(typeof key==="number"?id:key,key);
      }
    }
  }
  const wholeWord=query && /^[a-z]{1,3}$/.test(query)?new RegExp("\\b"+query+"\\b"):null;
  state.filteredRules=visibleEntries.filter(rule=>priority.has(rule.id) || (wholeWord?wholeWord.test(rule.searchText):rule.searchText.includes(query)));
  const rank=r=>priority.has(r.id)?0:r.rule_name.toLowerCase().includes(query)?1:2;
  state.filteredRules.sort((a,b)=>rank(a)-rank(b)||a.rule_name.localeCompare(b.rule_name));
  for(const rule of state.filteredRules){
    if(!query || priority.has(rule.id) || !rule.guideSections?.length)continue;
    const matches=text=>wholeWord?wholeWord.test(text):text.includes(query);
    let index=rule.guideSections.findIndex(section=>matches(section.title.toLowerCase()));
    if(index<0)index=rule.guideSections.findIndex(section=>matches(JSON.stringify(section).toLowerCase()));
    if(index>=0)priority.set(rule.id,index);
  }
  renderRuleSearchResults();
  if(!els.lessonStrip.innerHTML){
    renderLessonStrip();
    renderCompanionStrip();
  }
}

function splitRuleLines(text) {
  return (text || "")
    .split(/\n+/)
    .map((line) => line.replace(/^●\s*/g, "").trim())
    .filter(Boolean);
}

function formatRuleText(text) {
  return String(text || "").replace(/`([^`]+)`/g, '<span class="celan-inline">$1</span>');
}

// Use the same recordings as the Dictionary. Keep punctuation, hyphens and
// word boundaries significant so a question never inherits statement audio.
const guideRecordings = new Map();
const guideForms = new Map();
function guideKey(text) {
  return text.normalize("NFKC").replace(/[‘’ʼ]/g,"'").trim().replace(/\s+/g," ").toLowerCase();
}
function exampleRecording(example) {
  const key = example.entry_id || "text:"+example.celan_text.trim().toLowerCase();
  return audioCatalog.phrases[key] || audioCatalog.phrases[audioCatalog.exampleAliases?.[key]];
}
function initGuideAudio(examples) {
  for (const row of examples) {
    const clip = exampleRecording(row);
    const key = guideKey(row.celan_text);
    if (clip && !guideRecordings.has(key)) guideRecordings.set(key, clip);
  }
  for (const entry of state.expressions) {
    const key=guideKey(entry.celan_expression);
    const clip=audioCatalog.phrases[entry.expression_id];
    if (clip && !guideRecordings.has(key)) guideRecordings.set(key,clip);
  }
  for (const group of appHeadwords.values()) {
    guideForms.set(group.id,{group,clip:audioCatalog.headwords[group.id]});
  }
  for (const group of appHeadwords.values()) {
    (group.canonicalMetadata?.variants || []).forEach((variant,i)=>{
      if (!variant.form) return;
      const key=guideKey(variant.form);
      const clip=audioCatalog.variants[group.id+"#v"+String(i+1).padStart(2,"0")];
      if (!guideForms.has(key)) guideForms.set(key,{group,clip});
    });
  }
  const sentence = grammarStarts["LESSON-SENTENCE-SHAPE"].sample;
  const listen = document.getElementById("guideListen");
  listen.innerHTML=audioButton(guideRecordings.get(guideKey(sentence)),sentence);
  attachAudioButtons(listen);
  selectGuidePart("action");
}

function guideLink(form, label) {
  const id=form.group.id;
  return `<a class="guide-word" href="#word=${encodeURIComponent(id)}" data-headword="${escapeMarkup(form.group.term)}">${escapeMarkup(label)}</a>`;
}

// Only link a derived form to its base when the structure is known. A base
// recording would mispronounce the marked form, so keep playback independent.
function guideWord(word) {
  const key = guideKey(word);
  if (guideForms.has(key)) return guideLink(guideForms.get(key),word);
  const base = key.replace(/^(tha|nor|li)-/, "").replace(/-(ka|ian|ya|oshen|yako)$/, "");
  if (base !== key && guideForms.has(base)) return guideLink(guideForms.get(base),word);
  if (/^var(al|ath|as)$/.test(key) && guideForms.has("var")) return guideLink(guideForms.get("var"),word);
  return escapeMarkup(word);
}

function guideExample(text) {
  const key=guideKey(text);
  const form=guideForms.get(key);
  const clip=form?.clip || guideRecordings.get(key);
  const linked=text.split(/(-?[a-zA-Z]+(?:['’ʼ-][a-zA-Z]+)*-?)/g)
    .map((piece,i)=>i%2 ? guideWord(piece) : escapeMarkup(piece)).join("");
  return `<span class="celan-inline">${linked}</span>${audioButton(clip,text,true)}`;
}
function connectGuideWords(container) {
  container.querySelectorAll(".guide-word").forEach(link=>link.addEventListener("click",event=>{
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    jumpToHeadword(link.dataset.headword);
  }));
  attachAudioButtons(container);
}
function renderGuideWords(part) {
  const words={action:["var"],speaker:["I"],goal:["an","dren"]}[part];
  const group=document.getElementById("guideWords");
  if (activeAudioButton && group.contains(activeAudioButton)) {
    audioPlayer.pause();
    resetAudioButton();
  }
  group.innerHTML=words.map(word=>`<span>${guideExample(word)}</span>`).join("");
  connectGuideWords(group);
}

// The guide uses backticks for Celan and older lists pair examples with a
// translation after a dash or slash. Leave English prose and glosses untouched.
function guideText(text) {
  return String(text || "").split("`").map((piece,i)=>{
    if (i%2) return piece==="Go I to the water." ? formatRuleText("`"+piece+"`") : guideExample(piece);
    return escapeMarkup(piece).replace(/“([^”]+)”/g,(quote,sample)=>
      guideRecordings.has(guideKey(sample)) ? "“"+guideExample(sample)+"”" : quote);
  }).join("");
}
function guideLine(line) {
  if (line.includes("`")) return guideText(line);
  return line.split(" / ").map(part=>{
    const [,label,sample,rest]=part.match(/^([^:]+: )?(.+?)( — .*| \(.*|$)/) || [];
    if (!sample) return guideText(part);
    const key=guideKey(sample);
    const known=guideForms.has(key) || guideRecordings.has(key);
    const tokens=key.match(/[a-z]+(?:['-][a-z]+)*/g) || [];
    const isCelan=tokens.length>1 && tokens.every(token=>guideForms.has(token) || token.includes("-") && token.split("-").some(w=>guideForms.has(w)));
    if (!known && !isCelan) return guideText(part);
    return escapeMarkup(label)+guideExample(sample)+guideText(rest);
  }).join(" / ");
}

function renderRuleBody(text) {
  const lines = splitRuleLines(text);
  if (!lines.length) return "";
  if (lines.length === 1 && !/●/.test(text || "")) {
    return `<p>${guideLine(lines[0])}</p>`;
  }
  return `<ul class="rule-list">${lines.map((line) => `<li>${guideLine(line)}</li>`).join("")}</ul>`;
}

function renderGuideSections(sections,ruleId) {
  return sections.map((section, index) => `
    <section class="guide-section" id="grammar-${ruleId}-${index}" tabindex="-1">
      <h4>${guideText(section.title)}</h4>
      ${section.body ? `<p>${guideText(section.body)}</p>` : ""}
      ${section.list?.length ? `<ul class="rule-list">${section.list.map((item) => {
        if (typeof item === "string") {
          return `<li>${guideLine(item)}</li>`;
        }
        return `<li class="guide-point"><span class="guide-point-title">${guideLine(item.title)}</span>${item.copy ? `<span class="guide-point-copy">${guideText(item.copy)}</span>` : ""}</li>`;
      }).join("")}</ul>` : ""}
      ${section.practice?.length ? `<ol class="rule-list guide-practice">${section.practice.map((item) => `
        <li><p>${guideText(item.prompt)}</p><details class="guide-answer"><summary>Show explanation</summary><p>${guideText(item.answer)}</p></details></li>
      `).join("")}</ol>` : ""}
    </section>
  `).join("");
}

function getRuleBodyText(rule) {
  const original = (rule.original_wording || "").trim();
  const normalizedOriginal = original.toLowerCase();
  const normalizedName = (rule.rule_name || "").trim().toLowerCase();
  if (!original || normalizedOriginal === normalizedName) {
    if (normalizedName.includes("basic prepositions")) {
      return "Core Celan prepositions cover direction, accompaniment, origin, absence, place, time, elevation, and position.";
    }
    if (normalizedName.includes("basic math")) {
      return "Celan expresses addition through additive number building and subtraction with the marker Ven.";
    }
    return rule.purpose;
  }
  return original;
}

function isGenericRulePurpose(purpose) {
  return /^How this (part of Celan|sentence pattern|sound pattern) is meant to (work|be spoken)\.$/i.test((purpose || "").trim());
}

function shouldDisplayRuleNote(noteText) {
  const note = (noteText || "").trim().toLowerCase();
  if (!note) return false;
  if (note === "bullet/list structure preserved.") return false;
  if (note === "bullet structure preserved in examples field.") return false;
  if (note === "bullet structure preserved in original_wording field.") return false;
  if (note.includes("source table flattened")) return false;
  if (note.includes("markdown preserves table structure")) return false;
  return true;
}

function findHeadwordsForSourceIds(ids) {
  const wanted = new Set(ids);
  return state.groupedEntries
    .filter((group) => (group.entries || []).some((entry) => wanted.has(entry.entry_id)))
    .map((group) => group.term)
    .filter((term, index, all) => all.indexOf(term) === index)
    .sort((a, b) => a.localeCompare(b));
}

function renderRuleDetail(rule) {
  const chapter=grammarChapter(rule);
  const targets=grammarTargets(chapter);
  const start=grammarStarts[chapter[0].id];
  const jump=document.getElementById("grammarJump");
  jump.innerHTML='<option value="" disabled>Jump to topic…</option>'+targets.map(t=>
    `<option value="${t.key}">${t.section?'  · ':''}${escapeMarkup(t.label)}</option>`).join("");
  jump.value="";
  els.ruleEmptyState.classList.add("hidden");
  els.ruleDetailView.classList.remove("hidden");
  els.ruleDetailView.innerHTML=`
    <nav class="grammar-outline" aria-label="In this chapter">
      <h3>${lessonMeta(rule.lessonId)?.title || companionMeta(rule.id)?.title || "In this chapter"}</h3>
      ${targets.map(t=>`<button type="button" data-rule-id="${t.rule.id}" data-jump="${t.key}" class="${t.section?'subtopic':''}">${escapeMarkup(t.label)}</button>`).join("")}
    </nav>
    <div class="grammar-text">${chapter.map((item,i)=>{
      const words=item.relatedHeadwords?.length?item.relatedHeadwords:findHeadwordsForSourceIds(splitIds(item.related_entry_ids).filter(id=>/^(LX|RM|DM|DX|XR)-/i.test(id)));
      const examples=(item.examples || "").replace(/\s*\[[A-Z]{2,3}-[A-Z0-9-]+\]/g,"").trim();
      const body=getRuleBodyText(item);
      const purpose=isGenericRulePurpose(item.purpose)||body===item.purpose?"":item.purpose;
      return `<section class="grammar-topic" id="grammar-${item.id}" tabindex="-1">
        <h${i?3:2}>${item.rule_name}</h${i?3:2}>
        ${!i&&start?`<div class="guide-try"><strong>${start.sample==="One language, eight nations"?start.sample:guideExample(start.sample)}</strong><p>${start.question}</p><details><summary>Show explanation</summary><p>${start.answer}</p></details></div>`:""}
        ${purpose?`<p class="grammar-purpose">${guideText(purpose)}</p>`:""}
        ${item.guideSections?.length?renderGuideSections(item.guideSections,item.id):renderRuleBody(body)}
        ${examples?`<div class="grammar-examples"><h4>Examples</h4>${renderRuleBody(examples)}</div>`:""}
        ${words.length?`<h4>Related words</h4><p class="family-line">${words.map(word=>`<span class="guide-related">${guideExample(word)}</span>`).join(" ")}</p>`:""}
      </section>`;
    }).join("")}</div>`;
  connectGuideWords(els.ruleDetailView);
  els.ruleDetailView.querySelectorAll("[data-rule-id]").forEach(btn=>{
    btn.addEventListener("click",()=>{
      navigatePage(() => {
        state.selectedRuleId=btn.dataset.ruleId;
        focusGrammar(btn.dataset.jump || btn.dataset.ruleId);
      });
    });
  });
}
function useSortRank(use) {
  const type = (use.type || "").toLowerCase();
  const ranks = {
    "pronoun": 1,
    "noun": 2,
    "verb": 3,
    "adjective": 4,
    "adverb": 5,
    "preposition": 6,
    "conjunction": 7,
    "particle": 8,
    "connector": 9,
    "grammar word": 10,
    "possessive": 11,
    "modal": 12,
    "interjection": 13,
    "prefix": 14,
    "suffix": 15,
    "measure": 16,
    "root": 17,
    "complementizer": 18
  };
  return ranks[type] || 20;
}

function headwordOverride(term) {
  return appHeadwords.get(normalizeHeadword(term))?.override || null;
}

function buildGroupedEntries(entries) {
  const groups = new Map();
  entries.forEach((entry) => {
    const key = normalizeHeadword(entry.celan_term);
    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        term: entry.celan_term,
        entries: []
      });
    }
    groups.get(key).entries.push(entry);
  });
  return Array.from(groups.values()).map((group) => {
    const useMap = new Map();
    group.entries.forEach((entry) => {
      buildUses(entry).forEach((use) => {
        const key = `${(use.type || "").toLowerCase()}::${use.meaning.toLowerCase()}`;
        if (!useMap.has(key)) {
          useMap.set(key, {
            type: use.type,
            rootWord: !!use.rootWord,
            meaning: use.meaning,
            usage: use.usage,
            sourceEntries: [...use.sourceEntries]
          });
        } else {
          const existing = useMap.get(key);
          if (!existing.usage && use.usage) existing.usage = use.usage;
          existing.rootWord = existing.rootWord || !!use.rootWord;
          existing.sourceEntries = Array.from(new Set(existing.sourceEntries.concat(use.sourceEntries)));
        }
      });
    });
    let uses = Array.from(useMap.values()).sort((a, b) => {
      const rankDiff = useSortRank(a) - useSortRank(b);
      if (rankDiff !== 0) return rankDiff;
      return a.meaning.localeCompare(b.meaning);
    });
    const hasRootWord = uses.some((use) => use.rootWord);
    const isRootOnly = uses.length > 0 && uses.every((use) => use.rootWord);
    if (isRootOnly) {
      const preferredEntries = [...group.entries].sort((a, b) => {
        const aScore = a.entry_id.startsWith("XR-") ? 2 : 1;
        const bScore = b.entry_id.startsWith("XR-") ? 2 : 1;
        return aScore - bScore;
      });
      const primaryEntry = preferredEntries[0];
      const primaryMeaning = (primaryEntry?.english_meaning || "").trim();
      const primaryType = inferRootDisplayType(primaryEntry, primaryMeaning);
      const supportingMeanings = preferredEntries
        .slice(1)
        .map((entry) => (entry.english_meaning || "").trim())
        .filter(Boolean)
        .filter((meaning) => meaning.toLowerCase() !== primaryMeaning.toLowerCase());
      const usageNotes = preferredEntries
        .map((entry) => (entry.usage_context || "").trim())
        .filter(Boolean);
      const usage = [
        ...supportingMeanings.map((meaning) => `Conceptual range: ${meaning}`),
        ...usageNotes
      ].find(Boolean) || "";
      uses = [{
        type: primaryType,
        rootWord: true,
        meaning: primaryMeaning,
        usage,
        sourceEntries: preferredEntries.map((entry) => entry.entry_id)
      }];
    }
    const override = headwordOverride(group.term);
    if (override?.uses?.length) {
      const overrideUses = override.uses.map((use) => ({
        ...use,
        rootWord: false,
        sourceEntries: group.entries.map((entry) => entry.entry_id)
      }));
      const additiveUses = group.entries
        .filter((entry) => /\bapproved additive displayed sense\b/i.test(entry.notes || ""))
        .flatMap(buildUses);
      const overrideKeys = new Set(overrideUses.map((use) =>
        `${(use.type || "").toLowerCase()}::${(use.meaning || "").toLowerCase()}`
      ));
      uses = overrideUses.concat(additiveUses.filter((use) => {
        const key = `${(use.type || "").toLowerCase()}::${(use.meaning || "").toLowerCase()}`;
        return !overrideKeys.has(key);
      }));
    }
    const visibleUses = displayUses({ term: group.term, uses });
    const hasVisibleLexicalEntry = group.entries.some((entry) => buildUses(entry).some((use) => !isRootUse(use)));
    const searchableEntries = hasVisibleLexicalEntry && !headwordOverride(group.term)?.showRootSense
      ? group.entries.filter((entry) => buildUses(entry).some((use) => !isRootUse(use)))
      : group.entries;
    const preview = visibleUses.slice(0, 2).map((use) => {
      return use.type ? `${use.type}: ${use.meaning}` : use.meaning;
    }).join(" ; ");
    return {
      ...group,
      uses,
      hasRootWord,
      preview,
      // English lookup must use the same curated senses as the detail view.
      // Reintroducing source rows here bypasses overrides and root suppression.
      englishSenses: visibleUses,
      searchText: normalizeHeadword(searchableEntries.map((entry) => [
        entry.celan_term,
        entry.english_meaning,
        entry.category,
        entry.original_wording,
        entry.usage_context,
        displayDerivation(entry.derivation),
        entry.origin_nation,
        entry.national_usage,
        entry.variant_forms
      ].join(" ")).join(" ") + " " + (override?.aliases || []).join(" ") + " " + preview)
    };
  });
}

function uniqueById(items) {
  const seen = new Set();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

// Family identities distinguish a free root from a prefix or suffix with the same letters.
function familyIdentity(form, type = "") {
  const word = normalizeHeadword(form);
  if (word.startsWith('-') || /^suffix/i.test(type)) return `suffix:${cleanAlpha(word)}`;
  if (/^(?:prefix|numeric\/math prefix)/i.test(type)) return `prefix:${cleanAlpha(word)}`;
  return `root:${cleanAlpha(word)}`;
}

function buildRootLookup(expandedRoots, roots) {
  const seen = new Map();
  const add = (form, type, meaning, evidence, ids = []) => {
    if (!form || form.includes('/')) return; // Comparison headings are not single roots.
    const id = familyIdentity(form, type);
    const affix = /^(suffix|prefix):/.test(id);
    const label = id.startsWith('suffix:') ? `-${cleanAlpha(form)}`
      : id.startsWith('prefix:') ? `${form.replace(/-+$/, '')}-` : form;
    const terms = extractEvidenceTerms(evidence);
    if (seen.has(id)) {
      const old = seen.get(id);
      old.evidenceTerms = uniqueStrings([...old.evidenceTerms, ...terms]);
      old.linkedEntryIds = uniqueStrings([...old.linkedEntryIds, ...ids]);
      old.meanings = uniqueStrings([...old.meanings, meaning]);
      old.meaning = old.meanings.join('; ');
      return;
    }
    seen.set(id, {id, form:label, normalized:cleanAlpha(form), meaning, meanings:[meaning],
      evidenceTerms:terms, evidence:terms, linkedEntryIds:ids, anchorType:type.toLowerCase(), sharedAffix:affix});
  };
  expandedRoots.filter(r => isFamilyAnchorType(r.entry_type)).forEach(r =>
    add(r.form, r.entry_type, r.core_meaning || '', r.evidence_hint));
  roots.filter(r => isFamilyAnchorType(r.type) || /suffix|prefix|particle|preposition/i.test(r.type)).forEach(r =>
    add(r.root_or_morpheme, r.type, r.meaning_or_function || '', r.derived_forms,
      splitIds(r.related_entry_ids).filter(id => id.startsWith('LX-'))));
  // ED-0038 supersedes the old combined KA explanation in the app-facing layer.
  if (seen.has('root:ka')) Object.assign(seen.get('root:ka'), {
    meaning:ROOT_KA_DISPLAY.standalone,
    evidenceTerms:seen.get('root:ka').evidenceTerms.filter(t => !normalizeHeadword(t).startsWith('-'))
  });
  if (seen.has('suffix:ka')) seen.get('suffix:ka').meaning = ROOT_KA_DISPLAY.suffix;
  return [...seen.values()].sort((a,b) => b.normalized.length-a.normalized.length);
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractEvidenceTerms(value) {
  // Accept only actual forms; equations and prose remain source evidence, not inferred words.
  return uniqueStrings((value || '').split(';').flatMap(chunk => {
    if (/[+=]/.test(chunk)) return [];
    return chunk.replace(/\([^)]*\)/g, '').split(/[,/]/).map(t => t.trim())
      .filter(t => /^[-\p{L}’']+$/u.test(t));
  }));
}

function derivationSource(entry) {
  if (entry.derivation) return entry.derivation.trim();
  const original = (entry.original_wording || '').match(/(?:Derivation:|Derived From:|Root:|Built From:)\s*([^\n]+)/i);
  if (original) return original[1].trim();
  const usage = entry.usage_context || '';
  return /\+|derived from|derivation:|root:|built from/i.test(usage) ? usage.trim() : '';
}

function recordedComponents(text) {
  if (!text || !text.includes('+') || /^Source-attested polysemy|^Independent|^Unsegmented/i.test(text)) return [];
  return text.split('+').flatMap((raw, index) => {
    const part = raw.trim().replace(/^(?:derivation:|derived from:?|built from:?|built on:?|root:|canonical|established|existing|new (?:(?:one|two)-syllable )?primitive(?: root)?[: ]*|nominal agent|historical)\s*/i,'');
    const match = part.match(/^([-A-Za-z‘’']+)(.*)$/s);
    if (!match || /^(noun-forming|source-attested|approved|the)$/i.test(match[1])) return [];
    return [{form:match[1], description:match[2].trim().split(/[.;]/)[0], source:text}];
  });
}

function componentIdentity(form, rootLookup) {
  const prefix = familyIdentity(form, 'prefix');
  return form.endsWith('-') && rootLookup.some(r=>r.id===prefix) ? prefix : familyIdentity(form);
}

function extractDerivationAnchors(text, rootLookup) {
  return recordedComponents(text).flatMap(part => {
    const id = componentIdentity(part.form, rootLookup);
    return rootLookup.filter(root => root.id === id);
  });
}

function detectFamilyRoots(group, rootLookup) {
  if (group.entries.every(e => (e.entry_id || '').startsWith('OHC-'))) return [];
  const own = familyIdentity(group.term, displayUses(group)[0]?.type || '');
  const direct = rootLookup.filter(root => (!/^(suffix|prefix):/.test(own) || root.id === own) && (root.id === own ||
    root.evidenceTerms.some(t => normalizeHeadword(t) === normalizeHeadword(group.term)) ||
    group.entries.some(e => root.linkedEntryIds.includes(e.entry_id))));
  const explicit = group.entries.flatMap(e => extractDerivationAnchors(derivationSource(e), rootLookup));
  // Exact root-name matches must not hide an explicitly recorded derivation.
  return [...new Map([...direct,...explicit].map(root => [root.id,root])).values()];
}

function isSharedAffix(root) {
  return !!root.sharedAffix || /^-/.test(root.form) || /^(?:suffix|prefix|numeric\/math prefix)/.test(root.anchorType);
}

function buildFamilyIndex(groupedEntries, expandedRoots, roots) {
  const lookup = buildRootLookup(expandedRoots, roots);
  const groups = new Map(groupedEntries.map(g => [g.id,g]));
  const lookupById = new Map(lookup.map(r=>[r.id,r]));
  const componentWord = form => groups.get(normalizeHeadword(form)) ||
    (!form.startsWith('-') && !form.endsWith('-') ? groups.get(normalizeHeadword(form.replace(/-$/, ''))) : null);
  const partsByGroup = new Map();
  const members = new Map();
  const addMember = (key,group) => { if(!members.has(key)) members.set(key,[]); members.get(key).push(group); };
  groupedEntries.forEach(group => {
    const explicit = group.entries.flatMap(entry => recordedComponents(derivationSource(entry)).map(part => {
      const componentId = componentIdentity(part.form, lookup);
      const affix = /^(suffix|prefix):/.test(componentId);
      const anchor = lookupById.get(componentId);
      const word = componentWord(part.form);
      // ED-0039 explanations are scoped to their specific words, especially homonymous suffixes.
      const scoped = (affix && /ED-0039/.test(entry.notes || ''))
        || (group.id === 'jekvarin' && normalizeHeadword(part.form) === 'varin'); // ED-0039: marine homonym, not cognition.
      return {...part, id:scoped || (!anchor && !word) ? `local:${group.id}:${part.form}` : anchor?.id || `word:${word.id}`,
        kind:scoped ? 'local' : affix ? (anchor ? 'affix' : 'local') : anchor ? 'root' : word ? 'word' : 'local',
        target:scoped ? null : word?.id || null,
        meaning:part.description || anchor?.meaning || '',
        entryId:entry.entry_id};
    }));
    const rootsFound = detectFamilyRoots(group,lookup);
    // A scoped affix must never be replaced by the inventory's different sense.
    const scopedForms = new Set(explicit.filter(p=>p.kind==='local').map(p=>normalizeHeadword(p.form)));
    const parts = rootsFound.filter(r=>!scopedForms.has(normalizeHeadword(r.form))).map(r=>({
      id:r.id, form:r.form, kind:isSharedAffix(r)?'affix':'root', meaning:r.meaning,
      target:componentWord(r.form)?.id || null
    }));
    const all = [...new Map([...parts,...explicit].map(p=>[p.id,p])).values()];
    partsByGroup.set(group.id,all);
    all.filter(p=>p.kind!=='local').forEach(p=>addMember(p.id,group));
    // Existing base words get a reciprocal family, even if they are not primitive roots.
    addMember(`word:${group.id}`,group);
  });
  const index = new Map();
  groupedEntries.forEach(group => {
    const parts = partsByGroup.get(group.id);
    const ownId = familyIdentity(group.term, displayUses(group)[0]?.type || '');
    const keys = uniqueStrings([...parts.filter(p=>p.kind==='root'||p.kind==='word').map(p=>p.id),
      `word:${group.id}`, ...(/^(suffix|prefix):/.test(ownId) ? [ownId] : [])]);
    const allowed = headwordOverride(group.term)?.familyTerms;
    const buckets = keys.map(key=>({key,label:lookupById.get(key)?.form || groups.get(key.replace(/^word:/,''))?.term || key,
      entries:uniqueById(members.get(key)||[]).filter(g=>g.id!==group.id && (!allowed || allowed.includes(g.term)))
        .sort((a,b)=> Number(cleanAlpha(b.term)===cleanAlpha(lookupById.get(key)?.form || '')) - Number(cleanAlpha(a.term)===cleanAlpha(lookupById.get(key)?.form || '')) || a.term.localeCompare(b.term))})).filter(b=>b.entries.length);
    const curated = (allowed || []).map(term=>groups.get(normalizeHeadword(term))).filter(Boolean);
    if(curated.length) buckets.unshift({key:'reviewed',label:'Reviewed links',entries:curated});
    const interleaved = Array.from({length:Math.max(0,...buckets.map(b=>b.entries.length))},(_,i)=>buckets.map(b=>b.entries[i]).filter(Boolean)).flat();
    index.set(group.id,{
      familyRoots:parts.filter(p=>p.kind==='root').map(p=>lookupById.get(p.id)?.form || p.form),
      sharedAffixes:parts.filter(p=>p.kind==='affix').map(p=>p.form),
      components:parts.filter(p=>p.entryId && normalizeHeadword(p.form)!==normalizeHeadword(group.term)),
      notes:group.entries.filter(e=>e.derivation && !recordedComponents(e.derivation).length).map(e=>e.derivation),
      relatedEntries:uniqueById(interleaved).map(g=>({id:g.id,term:g.term})),
      relatedGroups:buckets.map(b=>({...b,entries:b.entries.map(g=>({id:g.id,term:g.term}))}))
    });
  });
  return index;
}

function renderComponentLinks(components) {
  return components.map(part => {
    const label = escapeMarkup(part.form);
    const link = part.target ? `<button class="family-link" data-headword="${escapeMarkup(part.target)}">${label}</button>`
      : part.kind === 'root' || part.kind === 'affix' ? renderFamilyLinks([part.form], 'data-root-term') : `<strong>${label}</strong>`;
    return `<li>${link}${part.meaning ? ` — ${escapeMarkup(part.meaning)}` : ''}${part.kind==='local' ? ' <span class="sense-usage">(component in this word)</span>' : ''}</li>`;
  }).join('');
}

function normalizeEnglishSearch(value) {
  return (value || "").normalize("NFKC").toLowerCase()
    .replace(/[’']/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/\s+/g, " ");
}

function englishMeaningScore(meaning, query) {
  const q = normalizeEnglishSearch(query).replace(/^to /, "");
  if (!q) return 0;
  const exact = meaning.split(/[;,/]|\s+or\s+/i).some((sense) =>
    normalizeEnglishSearch(sense.replace(/\([^)]*\)/g, "")).replace(/^to /, "") === q);
  if (exact) return 3;
  const text = normalizeEnglishSearch(meaning);
  return (` ${text} `).includes(` ${q} `) ? 2 : 0;
}

function findEnglishMatches(group, query, type = "ALL") {
  return (group.englishSenses || []).filter((sense) => type === "ALL" || sense.type === type)
    .map((sense) => ({ ...sense, score: englishMeaningScore(sense.meaning, query) }))
    .filter((sense) => sense.score > 0).sort((a, b) => b.score - a.score);
}

function setSearchMode(mode) {
  state.searchMode = mode;
  els.searchMode.value = mode;
  state.activeLetter = "ALL";
  els.azBar.hidden = mode === "english";
  els.azBar.classList.toggle("hidden", mode === "english");
  els.searchInput.placeholder = mode === "english" ? "Enter an English word or phrase…" : "Search Celan term, meaning, or category...";
  els.searchHelp.textContent = mode === "english"
    ? "Exact meanings first, then definitions containing your word or phrase. Searches recorded meanings; unlisted synonyms may need different wording."
    : "Search all fields, or choose English → Celan to look up an English meaning.";
  renderAzBar();
  applyFilters();
}

function applyFilters() {
  state.visibleResultCount = RESULT_BATCH_SIZE;
  const q = normalizeHeadword(els.searchInput.value);
  const selectedType = state.activeWordType;
  els.dictionaryView.classList.toggle("is-filtering",Boolean(q || selectedType!=="ALL" || state.activeLetter!=="ALL"));
  state.filtered = state.groupedEntries.filter((group) => {
    if (state.searchMode !== "english" && state.activeLetter !== "ALL") {
      const starts = azBucket(group.term) === state.activeLetter;
      if (!starts) return false;
    }
    if (state.searchMode === "english" && q) {
      return findEnglishMatches(group, q, selectedType).length > 0;
    }
    if (selectedType !== "ALL") {
      const matchesType = displayUses(group).some((use) => (use.type || "").trim() === selectedType);
      if (!matchesType) return false;
    }
    return !q || group.searchText.includes(q);
  });
  const scores = new Map(state.searchMode === "english" && q
    ? state.filtered.map((group) => [group.id, findEnglishMatches(group, q, selectedType)[0].score]) : []);
  state.filtered.sort((a, b) => (scores.get(b.id) || 0) - (scores.get(a.id) || 0)
    || (a.term || "").localeCompare(b.term || ""));
  renderList();
}

function renderList(appendFrom = 0) {
  if (!appendFrom) els.resultList.innerHTML = "";
  const shown = Math.min(state.visibleResultCount, state.filtered.length);
  const remaining = state.filtered.length - shown;
  els.resultCount.textContent = `Showing ${shown} of ${state.filtered.length} results`;
  els.loadMoreResults.hidden = remaining === 0;
  els.loadMoreResults.textContent = `Load ${Math.min(RESULT_BATCH_SIZE, remaining)} more`;
  if (!state.filtered.length) {
    const message = document.createElement("li");
    message.textContent = state.searchMode === "english"
      ? "No matching English meaning. Try another word or phrase, or choose All word types."
      : "No matches. Try another search or clear your filters.";
    els.resultList.appendChild(message);
  }
  state.filtered.slice(appendFrom, shown).forEach((group) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.className = group.id === state.selectedId ? "active" : "";
    const matches = state.searchMode === "english"
      ? findEnglishMatches(group, els.searchInput.value, state.activeWordType) : [];
    const preview = matches.length ? [...new Set(matches.map((sense) => sense.meaning))].join(" ; ") : (displayUses(group)[0]?.meaning || group.preview);
    const term = document.createElement("span");
    term.className = "term";
    term.textContent = displayHeadword(group);
    const gloss = document.createElement("span");
    gloss.className = "sub";
    gloss.textContent = preview || "No gloss";
    const types = [...new Set(displayUses(group).map((use) => (use.type || "").trim()).filter(Boolean))];
    const typeRow = document.createElement("span");
    typeRow.className = "word-type-row";
    types.forEach((type) => {
      const chip = document.createElement("span");
      chip.className = `word-type-chip ${wordTypeClass(type)}`;
      chip.textContent = type;
      typeRow.appendChild(chip);
    });
    btn.append(term, gloss);
    if (types.length) btn.appendChild(typeRow);
    btn.onclick = () => {
      navigateEntry({ kind: "word", value: group.id }, () => {
        const listScroll = els.resultList.scrollTop;
        state.selectedId = group.id;
        renderList();
        els.resultList.scrollTop = listScroll;
        renderDetail(group);
      });
    };
    li.appendChild(btn);
    els.resultList.appendChild(li);
  });
}

function relatedRoots(entries) {
  const ids = Array.from(new Set(entries.flatMap((entry) => splitIds(entry.related_entry_ids)).filter((id) => id.startsWith("RM-"))));
  return state.roots.filter((r) => ids.includes(r.entry_id));
}

function sourceIdsForGroup(group) {
  const ids = new Set();
  (group.entries || []).forEach((entry) => {
    if (entry.entry_id) {
      if (entry.entry_id.startsWith("DM-")) {
        ids.add(entry.entry_id.replace(/^DM-/, ""));
      } else if (!entry.entry_id.startsWith("DX-")) {
        ids.add(entry.entry_id);
      }
    }
  });
  return ids;
}

// ED-0044: source rows retain their identities; the app follows reviewed canonical links.
const exampleReviewIndexes = new WeakMap();
function exampleReviewIndex() {
  if (!exampleReviewIndexes.has(state.phrases)) {
    const byId = new Map(state.phrases.map(p => [p.entry_id,p]));
    const byText = new Map();
    for (const p of state.phrases) {
      if (p.app_canonical_id) continue;
      if (/^Reviewed|^Teaching note:/.test(p.example_type || '')) byText.set(exampleTextKey(p.celan_text),p);
      for (const old of JSON.parse(p.app_previous_texts || '[]')) byText.set(exampleTextKey(old),p);
    }
    for (const p of state.phrases) if (p.app_canonical_id && byId.has(p.app_canonical_id)) byText.set(exampleTextKey(p.celan_text),byId.get(p.app_canonical_id));
    exampleReviewIndexes.set(state.phrases,{byId,byText});
  }
  return exampleReviewIndexes.get(state.phrases);
}
function exampleTextKey(text) { return String(text || '').replace(/[\s.!?"“”]+/g,' ').trim().toLowerCase(); }
function reviewedExample(example) {
  const {byId,byText}=exampleReviewIndex();
  const row=byId.get(example.entry_id) || example;
  return row.app_canonical_id ? byId.get(row.app_canonical_id) || row : byText.get(exampleTextKey(row.celan_text)) || row;
}
function exampleAllowed(group,example) {
  const excluded=splitIds(example.app_excluded_headwords).map(normalizeHeadword);
  return !excluded.includes('*') && !excluded.includes(normalizeHeadword(group.term));
}

function relatedExamples(group) {
  if (group.canonicalExamples) return group.canonicalExamples.direct.concat(group.canonicalExamples.related, group.canonicalExamples.teaching);
  const entries = group.entries || [];
  const lexicalEntries = entries.filter((entry) => !/^(XR|DM)-/i.test(entry.entry_id || ""));
  const explicitIds = Array.from(new Set(lexicalEntries.flatMap((entry) => splitIds(entry.related_entry_ids)).filter((id) => id.startsWith("PE-"))));
  const explicitExamples = state.phrases.filter((p) => explicitIds.includes(p.entry_id));
  const sourceIds = sourceIdsForGroup(group);
  const reverseLinkedExamples = state.phrases.filter((phrase) => {
    const ids = splitIds(phrase.related_entry_ids);
    return ids.some((id) => sourceIds.has(id));
  });

  const forms = [group.term, ...(headwordOverride(group.term)?.aliases || []), ...entries.flatMap(e => splitIds(e.variant_forms))].map(normalizeHeadword).filter(Boolean);
  const termRegex = forms.length
    ? new RegExp(`(^|[^\\p{L}])(?:${forms.map(escapeRegex).join('|')})([^\\p{L}]|$)`, "iu")
    : null;

  const matchedExamples = termRegex
    ? state.phrases.filter((phrase) => termRegex.test(normalizeHeadword(phrase.celan_text)))
    : [];

  const attached = state.phrases.filter(p => splitIds(p.app_headwords).map(normalizeHeadword).includes(normalizeHeadword(group.term)));
  const merged = [...explicitExamples, ...attached];
  [...reverseLinkedExamples, ...matchedExamples].forEach((phrase) => {
    if (!merged.some((existing) => existing.entry_id === phrase.entry_id)) {
      merged.push(phrase);
    }
  });

  const deduped = [];
  const seen = new Set();
  merged.forEach((source) => {
    const phrase = reviewedExample(source);
    if (!exampleAllowed(group,phrase)) return;
    const key = `${(phrase.celan_text || "").trim()}::${(phrase.translation || "").trim()}`;
    if (seen.has(key)) return;
    seen.add(key);
    deduped.push(phrase);
  });

  if (!deduped.length) {
    return extractInlineExamples(entries);
  }

  return deduped;
}

// ED-0043: example provenance and a related form are not proof of direct usage.
function isDirectExample(group, text) {
  const tokens = normalizeHeadword(text).match(/[-\p{L}’']+/gu) || [];
  const forms = uniqueStrings([group.term, ...(headwordOverride(group.term)?.aliases || []),
    ...group.entries.flatMap(e=>splitIds(e.variant_forms))].map(normalizeHeadword));
  return forms.some(form => {
    if (/^-|-$/.test(form)) return false; // Bound forms belong in the construction section.
    const accepted = new Set([form]);
    if (displayUses(group).some(use=>use.type==='Noun')) accepted.add(form + (/[aeiou]$/.test(form) ? 'n' : 'in'));
    return tokens.some(token => {
      if (accepted.has(token)) return true;
      const stem = token.replace(/^(tha|nor|ver|li)-/, '').replace(/-(ian|ya|oshen|ka|esh|en)$/, '');
      return accepted.has(stem);
    });
  });
}

function entryExampleSections(group, examples = null) {
  if (group.canonicalExamples) return group.canonicalExamples;
  const override = headwordOverride(group.term);
  const candidates = [...(examples || override?.examples || []), ...relatedExamples(group)];
  const seen = new Set();
  const sections = {direct:[], related:[], teaching:[]};
  for (const source of candidates) {
    const example = reviewedExample(source);
    if (!exampleAllowed(group,example)) continue;
    const identity = example.entry_id || exampleTextKey(example.celan_text);
    if (seen.has(identity)) continue;
    seen.add(identity);
    const kind = example.example_type || '';
    const teaching = /teaching note:|counterexample|phonology|historical|conceptual metaphor|phonetic fossil|capitalization contrast|euphony|standard form|poetic form/i.test(kind)
      || /\+|->|→|\s\/\s/.test(example.celan_text || '');
    if (teaching) sections.teaching.push(example);
    else if (isDirectExample(group,example.celan_text)) sections.direct.push(example);
    else sections.related.push(example);
  }
  // Stable sorting retains source order within each review tier.
  sections.direct.sort((a,b)=>Number(/^Reviewed/i.test(b.example_type || ''))-Number(/^Reviewed/i.test(a.example_type || '')));
  return sections;
}

function organizeExamples(group, examples, uses) {
  const sections = entryExampleSections(group, examples);
  const visibleSenseIds = new Set(uses.map(use => use.senseId));
  const organized = {ordinary:[], phrases:[], idioms:[], related:[], teaching:[], historical:[], linkedBySense:new Map()};
  for (const example of sections.direct) {
    const kind = example.display_kind || 'sentence';
    if (kind === 'idiom') organized.idioms.push(example);
    else if (kind === 'phrase') organized.phrases.push(example);
    else if (kind === 'teaching') organized.teaching.push(example);
    else if (kind === 'historical') organized.historical.push(example);
    else if (example.sense_id && visibleSenseIds.has(example.sense_id)) {
      if (!organized.linkedBySense.has(example.sense_id)) organized.linkedBySense.set(example.sense_id, []);
      organized.linkedBySense.get(example.sense_id).push(example);
    } else organized.ordinary.push(example);
  }
  organized.related.push(...sections.related);
  for (const example of sections.teaching) {
    if (example.display_kind === 'historical') organized.historical.push(example);
    else organized.teaching.push(example);
  }
  return organized;
}

function renderExampleCard(example) {
  const kind = example.display_kind || '';
  const kindLabel = kind === 'related_idiom' ? 'Idiom or saying' : kind === 'related_phrase' ? 'Phrase' : '';
  const placement = `${example.section || ''}:${example.display_order || ''}`;
  const clip = exampleRecording(example);
  return `<div class="sentence-example" data-example-placement="${escapeMarkup(placement)}">${kindLabel ? `<p class="example-kind">${kindLabel}</p>` : ''}<p class="example-celan">${escapeMarkup(example.celan_text)}${audioButton(clip, example.celan_text, true)}</p>${example.translation ? `<p class="example-english">“${escapeMarkup(example.translation)}”</p>` : ''}</div>`;
}

function renderExampleList(examples) {
  const first = examples.slice(0, EXAMPLE_PREVIEW_LIMIT);
  const additional = examples.slice(EXAMPLE_PREVIEW_LIMIT);
  return `<div class="example-list example-list--initial">${first.map(renderExampleCard).join('')}</div>${additional.length ? `<details class="example-more"><summary>More examples (${additional.length})</summary><div class="example-list">${additional.map(renderExampleCard).join('')}</div></details>` : ''}`;
}

function renderExampleSections(organized, uses, template) {
  const section = (title, examples, note = '') => `<section class="card sentence-card"><h3>${title} (${examples.length})</h3>${note ? `<p class="example-section-note">${note}</p>` : ''}${renderExampleList(examples)}</section>`;
  const categories = [
    ['ordinary', 'Examples using this word', ''],
    ['phrases', 'Phrases', ''],
    ['idioms', 'Idioms and sayings', 'These have a figurative or conventional meaning.'],
    ['related', template === 'form' ? 'Examples in formed words' : 'Related forms and constructions', 'These show the word as part of another form or construction.'],
    ['teaching', 'Teaching illustrations', 'These illustrate forms or rules; they are not all everyday sentences.'],
    ['historical', 'Historical examples', 'Older forms are kept for reference, not as current usage models.']
  ];
  const linkedCount = [...organized.linkedBySense.values()].reduce((total, examples) => total + examples.length, 0);
  const populated = categories.filter(([key]) => organized[key].length);
  const primary = populated.find(([key]) => key === 'ordinary') || (!linkedCount ? populated[0] : null);
  if (!primary && !populated.length && !linkedCount) {
    const attachedForm = uses.every(use => use.type === 'Suffix' || use.type === 'Prefix') ||
      uses.some(use => /attached after the possessed noun/i.test(use.usage || ''));
    const message = attachedForm
      ? 'This form attaches to another word. No construction example is recorded yet.'
      : 'No example is recorded for this word yet.';
    return `<section class="card sentence-card"><h3>Examples</h3><p>${message}</p></section>`;
  }
  const supplemental = populated.filter(category => category !== primary);
  const primaryMarkup = primary ? section(primary[1], organized[primary[0]], primary[2]) : '';
  const supplementalCount = supplemental.reduce((total, [key]) => total + organized[key].length, 0);
  const supplementalMarkup = supplemental.length ? `<section class="card supplementary-examples"><details><summary>Other examples and forms (${supplementalCount})</summary><div class="supplementary-groups">${supplemental.map(([key, title, note]) => section(title, organized[key], note)).join('')}</div></details></section>` : '';
  return primaryMarkup + supplementalMarkup;
}

function extractInlineExamples(entries) {
  const extracted = [];
  const seen = new Set();
  const pattern = /(?:Example:\s*)?([^()]+?\.)\s*\((?:[“"])?([^)”"]+)(?:[”"])?\)/g;

  entries.forEach((entry) => {
    const text = (entry.original_wording || "").trim();
    if (!text) return;
    const headword = (entry.celan_term || "").trim();

    let match;
    while ((match = pattern.exec(text)) !== null) {
      const celanText = cleanInlineExampleText(headword, (match[1] || "").trim());
      const translation = (match[2] || "").trim();
      if (!celanText || !translation) continue;
      // A headword followed by a colon is a definition, not an example sentence.
      if (/^[^.!?]*:/.test(celanText) || /^(?:usage|meaning|definition)\b/i.test(celanText)) continue;
      const key = `${celanText}::${translation}`;
      if (seen.has(key)) continue;
      seen.add(key);
      extracted.push({
        entry_id: `INLINE-${entry.entry_id}-${extracted.length + 1}`,
        celan_text: celanText,
        translation
      });
    }
  });

  return extracted;
}

function cleanInlineExampleText(headword, rawText) {
  let text = (rawText || "").replace(/^[/\s]*Example:\s*/i, "").replace(/^[/\s]+/, "").trim();
  const sentenceParts = text.split(/(?<=\.)\s+/).filter(Boolean);
  if (sentenceParts.length > 1) {
    text = sentenceParts[sentenceParts.length - 1].trim();
  }
  if (headword && text.startsWith(`${headword} `)) {
    const repeatIndex = text.toLowerCase().indexOf(` ${headword.toLowerCase()} `);
    if (repeatIndex !== -1) {
      text = text.slice(repeatIndex + 1).trim();
    }
  }
  return text;
}

function buildPronunciation(term, entries = null) {
  const canonical = appHeadwords.get(normalizeHeadword(term));
  if (canonical) return canonical.pronunciation;
  const raw = (term || "").trim();
  if (!raw) return "";
  const sourceEntries = entries || state.groupedEntries.find((group) => group.id === normalizeHeadword(raw))?.entries || [];
  const explicitPronunciation = sourceEntries
    .map((entry) => (entry.pronunciation || "").trim())
    .find(Boolean);
  if (explicitPronunciation) return explicitPronunciation;
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z'\/\-\s]/g, "")
    .trim();
  if (!cleaned) return "";

  const vowels = new Set(["a", "e", "i", "o", "u"]);
  const vowelSounds = {
    a: "ah",
    e: "eh",
    i: "ee",
    o: "oh",
    u: "oo"
  };

  function syllabifyChunk(chunk) {
    if (!chunk) return "";
    let out = "";
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      const prev = chunk[i - 1] || "";
      const next = chunk[i + 1] || "";
      out += ch;

      if (ch === "'") continue;

      const isVowel = vowels.has(ch);
      const nextIsVowel = vowels.has(next);
      const prevIsVowel = vowels.has(prev);

      if (isVowel && nextIsVowel) {
        if (!(ch === "a" && next === "i")) out += "-";
        continue;
      }

      if (
        isVowel &&
        next &&
        !nextIsVowel &&
        chunk[i + 2] &&
        vowels.has(chunk[i + 2]) &&
        !prevIsVowel
      ) {
        out += "-";
      }
    }
    return out.replace(/--+/g, "-").replace(/^-|-$/g, "");
  }

  function soundifyChunk(chunk) {
    if (!chunk) return "";
    let out = "";
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      if (ch === "'" || ch === "-") {
        out += ch;
        continue;
      }
      if (ch === "a" && chunk[i + 1] === "i") {
        out += "eye";
        i += 1;
        continue;
      }
      if (ch === "x") {
        out += "kh";
        if (chunk[i + 1] === "h") i += 1;
        continue;
      }
      if (ch === "j") {
        out += "zh";
        continue;
      }
      out += vowelSounds[ch] || ch;
    }
    return out;
  }

  const spoken = cleaned
    .split(/\s+/)
    .map((word) => word
      .split(/([\/-])/)
      .map((piece) => {
        if (piece === "/" || piece === "-") return piece;
        return soundifyChunk(syllabifyChunk(piece));
      })
      .join("")
    )
    .join(" ");

  return `/${spoken}/`;
}

function expansionMetadata(group) {
  if (group.canonicalMetadata !== undefined) return group.canonicalMetadata;
  const expansionEntries = (group.entries || []).filter((entry) =>
    entry.origin_nation || entry.national_usage || entry.variant_forms || entry.derivation
  );
  if (!expansionEntries.length) return null;

  const origins = uniqueStrings(expansionEntries.flatMap((entry) =>
    (entry.origin_nation || "").split(";").map((value) => value.trim()).filter(Boolean)
  ));
  const nationalUses = uniqueStrings(expansionEntries
    .map((entry) => (entry.national_usage || "").trim())
    .filter(Boolean));
  const derivations = uniqueStrings(expansionEntries
    .map((entry) => displayDerivation(entry.derivation, /ED-0039/.test(entry.notes || '')))
    .filter(Boolean));
  const variants = [];

  expansionEntries.forEach((entry) => {
    const forms = (entry.variant_forms || "").split(";").map((value) => value.trim()).filter(Boolean);
    const pronunciations = (entry.variant_pronunciations || "").split(";").map((value) => value.trim()).filter(Boolean);
    forms.forEach((form, index) => {
      if (normalizeHeadword(form) === normalizeHeadword(group.term)) return;
      if (variants.some((variant) => normalizeHeadword(variant.form) === normalizeHeadword(form))) return;
      variants.push({ form, pronunciation: pronunciations[index] || "" });
    });
  });

  const metadata = { origins, nationalUses, derivations, variants };
  return Object.values(metadata).some((values) => values.length) ? metadata : null;
}

function displayDerivation(value, confirmedOrigin = false) {
  const derivation = (value || "").trim();
  if (!derivation) return "";
  if (!derivation.includes("+") && !confirmedOrigin) return "";

  const primitiveNote = /^New (?:(?:one|two)-syllable )?(?:primitive(?: root)?|root)\b(?::|\s+for)?\s*/i;
  if (!primitiveNote.test(derivation)) return derivation;
  return derivation.replace(primitiveNote, "").trim();
}

function findBestLexiconMatch(rootTerm) {
  const original = normalizeHeadword(rootTerm);
  const direct = state.groupedEntries.find(group => normalizeHeadword(group.term) === original);
  if (direct) return direct;
  // A leading hyphen identifies a suffix and must not resolve to a free word.
  const needle = original.startsWith('-') ? original : original.replace(/-$/, "");
  if (!needle) return null;
  return state.groupedEntries.find((group) => normalizeHeadword(group.term) === needle
    || (headwordOverride(group.term)?.aliases || []).some(alias => normalizeHeadword(alias) === needle)) || null;
}

// Only deliberate changes of destination add history. Filters and scrolling
// update the current entry, so Back never steps through individual keystrokes.
const viewPaths = {
  home:"", dictionary:"dictionary", expressions:"expressions", conversations:"conversations", stories:"stories",
  rules:"grammar", forge:"forge", games:"games", turn:"your-turn", flow:"flow", rush:"rush", pop:"word-pop"
};
const entryNavigation = {ready:false, index:0, last:0, target:null, timer:null, previousView:null};

function entrySnapshot() {
  const page = {
    view:state.activeView, previousView:entryNavigation.previousView, target:entryNavigation.target, query:els.searchInput.value,
    mode:state.searchMode, type:state.activeWordType, letter:state.activeLetter,
    visible:state.visibleResultCount, scrollX:window.scrollX || 0, scrollY:window.scrollY || 0,
    listScroll:els.resultList.scrollTop, narrow:window.matchMedia("(max-width: 950px)").matches,
    mobileDetail:els.dictionaryView.classList.contains("mobile-detail-open")
  };
  if (page.view === "home") {
    page.search = document.getElementById("homeQuery").value;
  } else if (page.view === "rules") {
    page.search = els.ruleSearchInput.value;
    page.part = state.guidePart;
    page.indexScroll = state.grammarIndexScroll;
    page.key = state.grammarKey;
    if (page.key) {
      page.open = [...els.ruleDetailView.querySelectorAll("details")].map(el=>el.open);
      page.outline = els.ruleDetailView.querySelector(".grammar-outline")?.scrollTop;
    }
  } else if (page.view === "expressions") {
    page.search = els.expressionSearchInput.value;
    page.moment = state.expressionMoment;
    page.nation = els.expressionNationFilter.value;
    page.expressionType = els.expressionTypeFilter.value;
    page.count = state.expressionVisibleCount;
    page.key = document.getElementById("expressionDialog").open ? state.selectedExpressionId : null;
  } else if (page.view === "stories") {
    Object.assign(page, window.CelanStories.snapshot());
  } else if (page.view === "conversations") {
    page.key = window.CelanConversations?.current();
  }
  return page;
}

function pageHash(page) {
  if (page.view === "home") return "";
  if (page.view === "dictionary") {
    return page.target ? "#"+page.target.kind+"="+encodeURIComponent(page.target.value) : "#dictionary";
  }
  return "#"+viewPaths[page.view]+(page.key ? "="+encodeURIComponent(page.key) : "");
}

function pageFromHash() {
  const [path,...rest] = window.location.hash.slice(1).split("=");
  let key;
  try { key = decodeURIComponent(rest.join("=")); } catch { key = ""; }
  if (key && (path==="word" || path==="root")) return {view:"dictionary",target:{kind:path,value:key}};
  const view = Object.keys(viewPaths).find(view=>viewPaths[view]===path) || "home";
  return {view, key};
}

function updateEntryNavigation() {
  if (els.entryBack) {
    els.entryBack.disabled = entryNavigation.index === 0;
    els.entryBack.textContent = entryNavigation.previousView === "rules" ? "← Grammar Guide" : "← Back";
  }
  if (els.entryForward) els.entryForward.disabled = entryNavigation.index >= entryNavigation.last;
  if (els.entryHistoryStatus) els.entryHistoryStatus.textContent = entryNavigation.target
    ? "Browsing history" : "Select a word to begin";
}

function saveEntryHistory(method="replaceState", page=entrySnapshot()) {
  clearTimeout(entryNavigation.timer);
  window.CelanHome?.remember(page);
  const {index,last} = entryNavigation;
  const url = pageHash(page) || window.location.pathname+window.location.search;
  window.history[method]({celanEntry:page,index,last}, "", url);
}

function navigatePage(change) {
  if (!entryNavigation.ready) return change();
  const before = entrySnapshot();
  saveEntryHistory("replaceState", before);
  audioPlayer?.pause();
  resetAudioButton();
  change();
  const after = entrySnapshot();
  const changed = pageHash(before)!==pageHash(after) || before.gloss!==after.gloss;
  if (changed) {
    entryNavigation.last = ++entryNavigation.index;
    entryNavigation.previousView = after.previousView = before.view;
  }
  saveEntryHistory(changed ? "pushState" : "replaceState", after);
  updateEntryNavigation();
}
window.celanNavigate = navigatePage;

function navigateEntry(target, render) {
  navigatePage(() => {
    const crossing = state.activeView !== "dictionary";
    if (crossing) {
      state.activeView = "dictionary";
      renderActiveView();
      window.scrollTo?.(0,0);
    }
    entryNavigation.target = target;
    render();
  });
}

function restoreEntry(snapshot) {
  entryNavigation.target = snapshot.target;
  state.activeView = "dictionary";
  renderActiveView();
  els.searchInput.value = snapshot.query || "";
  state.activeWordType = snapshot.type || "ALL";
  els.wordTypeFilter.value = state.activeWordType;
  setSearchMode(snapshot.mode || "all");
  state.activeLetter = snapshot.letter || "ALL";
  renderAzBar();
  applyFilters();
  state.visibleResultCount = snapshot.visible || RESULT_BATCH_SIZE;
  const target = snapshot.target;
  const match = target?.kind === "word" ? findBestLexiconMatch(target.value) : null;
  state.selectedId = match?.id || null;
  if (match) {
    revealSelectedResult();
    renderDetail(match);
  } else if (target?.kind === "root") {
    const root = state.rootLookup.find(r => normalizeHeadword(r.form) === normalizeHeadword(target.value));
    els.emptyState.classList.add("hidden");
    els.detailView.classList.remove("hidden");
    els.detailView.innerHTML = `<h2>${escapeMarkup(target.value)}</h2><p>Root or morpheme</p><p>${escapeMarkup(root?.meaning || 'No standalone word entry is recorded for this root.')}</p>`;
    showMobileDictionaryDetail();
  } else {
    els.dictionaryView.classList.remove("mobile-detail-open");
    els.detailView.classList.add("hidden");
    els.emptyState.classList.remove("hidden");
    if (target) els.emptyState.textContent = "This word could not be found. Search the dictionary to continue.";
    else renderWordValley();
  }
  renderList();
  updateEntryNavigation();
  if (snapshot.mobileDetail === false && snapshot.narrow) els.dictionaryView.classList.remove("mobile-detail-open");
  if (snapshot.listScroll != null) els.resultList.scrollTop = snapshot.listScroll;
}

function showMobileDictionaryDetail() {
  if (!window.matchMedia?.("(max-width: 950px)")?.matches) return;
  els.dictionaryView.classList.add("mobile-detail-open");
  els.dictionaryDetailPanel.scrollIntoView?.({ block: "start" });
}

els.mobileResultsBack?.addEventListener("click", () => {
  els.dictionaryView.classList.remove("mobile-detail-open");
  els.dictionaryView.scrollIntoView?.({ block: "start" });
});

function restoreGrammar(page) {
  selectGuidePart(page.part || "action");
  els.ruleSearchInput.value = page.search || "";
  applyRuleFilters();
  // Resolve only known keys, including links to a section inside a rule.
  const target = page.key && grammarTargets(viewerRuleEntries()).find(item=>item.key===page.key);
  if (!target) {
    showGrammarIndex(false, false);
    return;
  }
  displayGrammarTopic(target.rule, target.key);
  state.grammarIndexScroll = page.indexScroll || {x:0,y:0};
  els.ruleDetailView.querySelectorAll("details").forEach((el,i)=>el.open=!!page.open?.[i]);
  const outline = els.ruleDetailView.querySelector(".grammar-outline");
  if (outline && page.outline != null) outline.scrollTop = page.outline;
}

function restoreExpressions(page) {
  els.expressionSearchInput.value = page.search || "";
  els.expressionTypeFilter.value = page.expressionType || "ALL";
  els.expressionNationFilter.value = page.nation || "ALL";
  state.expressionMoment = page.moment || "all";
  applyExpressionFilters();
  if (page.count > state.expressionVisibleCount) {
    state.expressionVisibleCount = page.count;
    renderExpressionList();
  }
  const entry = state.expressions.find(e=>e.expression_id===page.key);
  if (entry) openExpression(entry);
}

function displayPage(page) {
  const view = page.view || "dictionary";
  audioPlayer?.pause();
  resetAudioButton();
  for (const id of ["expressionDialog","storyGloss"]) document.getElementById(id).close?.();
  if (view === "dictionary") {
    restoreEntry(page);
  } else {
    state.activeView = view;
    renderActiveView();
    if (view === "home") document.getElementById("homeQuery").value = page.search || "";
    if (view === "rules") restoreGrammar(page);
    if (view === "expressions") restoreExpressions(page);
    if (view === "conversations") window.CelanConversations?.restore(page.key);
    if (view === "stories") window.CelanStories.open(page);
  }
  if (page.scrollY != null || !page.key || view==="stories") window.scrollTo?.(page.scrollX || 0,page.scrollY || 0);
}

function restorePage(saved) {
  clearTimeout(entryNavigation.timer);
  entryNavigation.previousView = saved?.previousView || null;
  displayPage(saved || pageFromHash());
  updateEntryNavigation();
  saveEntryHistory();
}

function initEntryNavigation() {
  if (!window.history || !window.location) return;
  const saved = window.history.state;
  entryNavigation.index = saved?.celanEntry ? saved.index : 0;
  entryNavigation.last = saved?.celanEntry ? saved.last : 0;
  window.history.scrollRestoration = "manual";
  restorePage(saved?.celanEntry);
  entryNavigation.ready = true;
  window.addEventListener("popstate", event => {
    if (event.state?.celanEntry) entryNavigation.index = event.state.index;
    else entryNavigation.last = ++entryNavigation.index;
    restorePage(event.state?.celanEntry);
  });

  const remember = () => saveEntryHistory();
  const rememberSoon = () => {
    clearTimeout(entryNavigation.timer);
    entryNavigation.timer = setTimeout(remember, 120);
  };
  for (const input of [els.searchInput,els.expressionSearchInput,els.ruleSearchInput,document.getElementById("homeQuery")]) input.addEventListener("input",remember);
  for (const select of [els.searchMode,els.wordTypeFilter,els.expressionTypeFilter,els.expressionNationFilter]) select.addEventListener("change",remember);
  for (const el of [els.azBar,els.loadMoreResults,els.mobileResultsBack,document.getElementById("guidePhrase"),document.getElementById("expressionMoments"),
      document.getElementById("expressionLoadMore"),document.getElementById("expressionReset")]) el.addEventListener("click",remember);
  window.addEventListener("scroll",rememberSoon,{passive:true,capture:true});
  els.ruleDetailView.addEventListener("toggle",remember,true);
  window.addEventListener("pagehide",remember);
  for (const id of ["expressionDialog","storyGloss"]) {
    const dialog = document.getElementById(id);
    dialog.addEventListener("close",()=>{
      // Programmatic closes during a page change already have a new destination.
      const page = window.history.state?.celanEntry;
      if (dialog.open || !page || page.view!==state.activeView) return;
      if (id==="expressionDialog" ? !page.key || page.view!=="expressions" : !page.gloss) return;
      if (entryNavigation.index>0) window.history.back();
      else remember();
    });
  }
  els.entryBack?.addEventListener("click", () => {
    if (entryNavigation.index > 0) { remember(); window.history.back(); }
  });
  els.entryForward?.addEventListener("click", () => {
    if (entryNavigation.index < entryNavigation.last) { remember(); window.history.forward(); }
  });
}

function jumpToWordFamily(rootTerm) {
  const match = findBestLexiconMatch(rootTerm);
  navigateEntry({ kind: match ? "word" : "root", value: match?.id || rootTerm }, () => openWordFamily(rootTerm));
}

function openWordFamily(rootTerm) {
  state.activeWordType = "ALL";
  els.wordTypeFilter.value = "ALL";
  setSearchMode("all");
  state.activeLetter = "ALL";
  renderAzBar();
  els.searchInput.value = rootTerm;
  applyFilters();
  const match = findBestLexiconMatch(rootTerm);
  if (match) {
    state.selectedId = match.id;
    revealSelectedResult();
    renderList();
    renderDetail(match);
  } else {
    const root = state.rootLookup.find(r => normalizeHeadword(r.form) === normalizeHeadword(rootTerm));
    state.selectedId = null;
    els.emptyState.classList.add("hidden");
    els.detailView.classList.remove("hidden");
    els.detailView.innerHTML = `<h2>${escapeMarkup(rootTerm)}</h2><p>Root or morpheme</p><p>${escapeMarkup(root?.meaning || 'No standalone word entry is recorded for this root.')}</p>`;
    showMobileDictionaryDetail();
  }
}

function jumpToHeadword(headword) {
  const match = state.groupedEntries.find(group => group.id === normalizeHeadword(headword));
  if (match) navigateEntry({ kind: "word", value: match.id }, () => openHeadword(headword));
}

function openHeadword(headword) {
  const match = state.groupedEntries.find((group) => group.id === normalizeHeadword(headword));
  if (!match) return;
  state.activeWordType = "ALL";
  els.wordTypeFilter.value = "ALL";
  setSearchMode("all");
  state.activeLetter = "ALL";
  renderAzBar();
  els.searchInput.value = "";
  applyFilters();
  state.selectedId = match.id;
  revealSelectedResult();
  renderList();
  renderDetail(match);
}

function revealSelectedResult() {
  const index = state.filtered.findIndex((group) => group.id === state.selectedId);
  state.visibleResultCount = Math.max(state.visibleResultCount,
    Math.ceil((index + 1) / RESULT_BATCH_SIZE) * RESULT_BATCH_SIZE);
}

function renderFamilyLinks(items, attributeName) {
  return items.map((item, index) => {
    const label = typeof item === "string" ? item : (attributeName === "data-root-term" ? item : item.term);
    return `<button class="family-link" ${attributeName}="${escapeMarkup(label)}">${escapeMarkup(label)}</button>`;
  }).join("");
}

function isRootUse(use) {
  return !!use.rootWord || (use.type || "").toLowerCase() === "root";
}

function displayUses(group) {
  const seen = new Set();
  // The app-facing sense file marks older source senses as hidden. They must not
  // reappear on the page simply because they remain in the full source record.
  const hasVisibleSenses = Array.isArray(group.englishSenses);
  const distinctUses = (hasVisibleSenses ? group.englishSenses : group.uses || []).filter((use) => {
    const key = `${(use.type || "").trim().toLowerCase()}::${(use.meaning || "").trim().toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (hasVisibleSenses) return distinctUses;
  const showRootSense = !!headwordOverride(group.term)?.showRootSense;
  return !showRootSense && distinctUses.some((use) => !isRootUse(use))
    ? distinctUses.filter((use) => !isRootUse(use))
    : distinctUses;
}

function displayUseType(group, use) {
  return use.type || "";
}

function displayHeadword(group) {
  return group.override?.displayLabel || group.term;
}

function displayRootWordMarker(group, use) {
  if (headwordOverride(group.term)?.showRootSense) {
    return isRootUse(use) ? "Root Word" : "";
  }
  return use.rootWord ? "Root Word" : "";
}

function displayUsageNote(use) {
  const usage = (use.usage || "").trim();
  if (!usage) return "";
  if (/^original .* preserved\.$/i.test(usage)) return "";
  if (/^dictionary-layer entry/i.test(usage)) return "";
  if (/^source extraction remains unchanged\.$/i.test(usage)) return "";
  if (/^source files unchanged\.$/i.test(usage)) return "";
  if (/^root family evidence:/i.test(usage)) return "";
  if (/^retain as-is\.?$/i.test(usage)) return "";
  if (/^preserved as standalone root\/morpheme because source clearly defines it\.?$/i.test(usage)) return "";
  if (/^the source gloss\b/i.test(usage)) return "";
  if (/^builds the approved\b/i.test(usage)) return "";
  if (/^names the organ without embedding an unapproved theory\b/i.test(usage)) return "";
  if (/^source uses\b/i.test(usage)) return "";
  return usage;
}

function wordBuildingScope(senseIds, uses) {
  if (!senseIds?.length || senseIds.length === uses.length) return "";
  const matching = uses.filter(use => senseIds.includes(use.senseId));
  if (!matching.length) return "";
  return `For: ${matching.map(use => `${use.meaning} (${use.type})`).join("; ")}`;
}

function visibleWordBuilding(group, family, primaryUses, metadata) {
  const components = (family.components || []).filter(part => part.form && part.meaning);
  const componentsById = new Map(components.map(part => [part.id, part]));
  const recordedAnalyses = family.morphologyAnalyses?.length
    ? family.morphologyAnalyses.map(analysis => ({
        parts: analysis.componentIds.map(id => componentsById.get(id)),
        senseIds: analysis.senseIds || family.morphologySenseIds || [],
        spellingNote: analysis.spellingNote || ""
      }))
    : [{parts: components, senseIds: family.morphologySenseIds || [], spellingNote: ""}];
  const hasMultipleMeanings = primaryUses.length > 1;
  const morphologyAnalyses = family.morphologyReview?.status === "open" ? [] : recordedAnalyses.filter(analysis =>
    analysis.parts.length && analysis.parts.every(Boolean) &&
    (!hasMultipleMeanings || analysis.senseIds.length) &&
    (analysis.spellingNote || cleanAlpha(analysis.parts.map(part => part.form).join("")) === cleanAlpha(group.term)));
  const displayedSources = new Set(morphologyAnalyses.flatMap(analysis => analysis.parts)
    .map(part => part.source?.trim().toLowerCase()).filter(Boolean));
  const visibleDerivations = (metadata?.derivations || []).filter(origin =>
    !/\b(?:source-attested|LX-[A-Z0-9-]+|RM-[A-Z0-9-]+|ED-[A-Z0-9-]+)\b/i.test(origin) &&
    (!hasMultipleMeanings || morphologyAnalyses.length) &&
    !displayedSources.has(origin.trim().toLowerCase()) &&
    !(family.morphologyReview?.status === "open" && origin.includes("+")));
  return {morphologyAnalyses, displayedSources, visibleDerivations};
}

function entryTemplate(group, uses, morphologyAnalyses) {
  const attachedForm = uses.length && uses.every(use => use.type === 'Prefix' || use.type === 'Suffix');
  const rootForm = uses.some(use => displayRootWordMarker(group, use)) && !morphologyAnalyses.length;
  if (attachedForm || rootForm) return 'form';
  return morphologyAnalyses.length ? 'built' : 'ordinary';
}

function renderDetail(group) {
  const examples = relatedExamples(group);
  const family = state.familyIndex.get(group.id) || { familyRoots: [], relatedEntries: [] };
  const override = headwordOverride(group.term);
  const pronunciation = buildPronunciation(group.term, group.entries);
  const metadata = expansionMetadata(group);
  const relatedEntries = override?.familyTerms?.length
    ? family.relatedEntries.filter(entry => override.familyTerms.includes(entry.term))
    : family.relatedEntries;
  const hasFamilyContent = relatedEntries.length > 0;
  const displayExamples = override?.examples?.length ? override.examples : examples;
  const primaryUses = displayUses(group);
  const organizedExamples = organizeExamples(group, displayExamples, primaryUses);
  const hasMultipleMeanings = primaryUses.length > 1;
  const {morphologyAnalyses, displayedSources, visibleDerivations} = visibleWordBuilding(group, family, primaryUses, metadata);
  const template = entryTemplate(group, primaryUses, morphologyAnalyses);
  const hasVisibleMetadata = metadata && (metadata.origins.length || metadata.nationalUses.length || visibleDerivations.length);
  const showFamily = hasFamilyContent && (!hasMultipleMeanings || family.familySenseIds?.length);
  const familyScope = wordBuildingScope(family.familySenseIds, primaryUses);
  const useMarkup = primaryUses.map((use) => {
    const displayType = displayUseType(group, use);
    const rootWordMarker = displayRootWordMarker(group, use);
    const usageNote = displayUsageNote(use);
    const repeatedInMorphology = displayedSources.has(usageNote.toLowerCase());
    const linkedExamples = organizedExamples.linkedBySense.get(use.senseId) || [];
    return `
      <section class="sense-block ${wordTypeClass(displayType)}" data-sense-id="${escapeMarkup(use.senseId || '')}">
        <div class="sense-heading">${displayType ? `<span class="sense-type">${escapeMarkup(displayType)}</span>` : ""}${rootWordMarker ? `<span class="sense-marker">${escapeMarkup(rootWordMarker)}</span>` : ""}</div>
        ${override?.combiningForms?.length ? `<dl class="combining-forms">${override.combiningForms.map(form => `
          <div><dt>${escapeMarkup(form.form)}</dt><dd>${escapeMarkup(form.meaning)} <button type="button" class="family-link" data-headword="${escapeMarkup(form.headword)}">See ${escapeMarkup(form.headword)}</button></dd></div>
        `).join("")}</dl>` : `<p class="sense-meaning">${escapeMarkup(use.meaning || "No meaning available.")}</p>`}
        ${usageNote && !repeatedInMorphology ? `<p class="sense-usage">${escapeMarkup(usageNote)}</p>` : ""}
        ${linkedExamples.length ? `<div class="sense-examples"><h4>${linkedExamples.length === 1 ? 'Example' : 'Examples'} for this meaning (${linkedExamples.length})</h4>${renderExampleList(linkedExamples)}</div>` : ''}
      </section>
    `;
  }).join("");

  els.emptyState.classList.add("hidden");
  els.detailView.classList.remove("hidden");
  els.detailView.innerHTML = `
    <div class="entry-title-row"><h2 class="entry-word">${escapeMarkup(displayHeadword(group))}</h2>${audioButton(audioCatalog.headwords[group.id], displayHeadword(group))}</div>
    <p class="entry-pronunciation">${escapeMarkup(pronunciation || "Pronunciation not available.")}</p>
    <div class="detail-grid entry-template entry-template--${template}" data-entry-template="${template}">
      <section class="card meaning-card">
        ${useMarkup}
        ${override?.usageNote && displayUsageNote({usage:override.usageNote}) ? `<p class="sense-usage">${escapeMarkup(override.usageNote)}</p>` : ""}
      </section>
      ${metadata?.variants?.length ? `<section class="card variant-card"><h3>Variant forms</h3><div class="variant-list">${metadata.variants.map((variant, index) => `<div class="variant-item"><strong class="variant-form">${escapeMarkup(variant.form)}</strong>${variant.pronunciation ? `<span class="variant-pronunciation">${escapeMarkup(variant.pronunciation)}</span>` : ''}${audioButton(audioCatalog.variants[`${group.id}#v${String(index + 1).padStart(2, '0')}`], variant.form, true)}</div>`).join('')}</div></section>` : ''}
      ${morphologyAnalyses.length ? `<section class="card morphology-card"><h3>Morphology</h3>${morphologyAnalyses.map(analysis => `
        <div class="morphology-analysis">
          ${wordBuildingScope(analysis.senseIds, primaryUses) ? `<p class="word-building-scope">${escapeMarkup(wordBuildingScope(analysis.senseIds, primaryUses))}</p>` : ''}
          <div class="morphology-parts">${analysis.parts.map((part, index) => `<div class="morphology-part morphology-part--${Math.min(index + 1, 5)}"><strong>${escapeMarkup(part.form)}</strong><span>${escapeMarkup(part.meaning.replace(/^=\s*/, ''))}</span></div>`).join('<span class="morphology-plus" aria-hidden="true">+</span>')}</div>
          ${analysis.spellingNote ? `<p class="morphology-spelling-note">${escapeMarkup(analysis.spellingNote)}</p>` : ''}
        </div>`).join('')}</section>` : ''}
      ${renderExampleSections(organizedExamples, primaryUses, template)}
      ${hasVisibleMetadata ? `
      <section class="card">
        <h3>Usage</h3>
        ${metadata.origins.length ? `<div class="family-group"><p class="family-label">Origin</p><p class="family-line">${metadata.origins.map(escapeMarkup).join(", ")}</p></div>` : ""}
        ${metadata.nationalUses.length ? `<div class="family-group"><p class="family-label">National use</p><p class="family-line">${metadata.nationalUses.map(escapeMarkup).join(" ")}</p></div>` : ""}
        ${visibleDerivations.length ? `<div class="family-group"><p class="family-label">Word origin</p>${hasMultipleMeanings && morphologyAnalyses.length ? `<p class="word-building-scope">${escapeMarkup(wordBuildingScope(family.morphologySenseIds || morphologyAnalyses.flatMap(analysis => analysis.senseIds), primaryUses))}</p>` : ''}<p class="family-line">${visibleDerivations.map(escapeMarkup).join("; ")}</p></div>` : ""}
      </section>
      ` : ""}
      ${showFamily ? `
      <section class="card">
        <h3>Word Family</h3>
        ${familyScope ? `<p class="word-building-scope">${escapeMarkup(familyScope)}</p>` : ''}
        ${relatedEntries.length
          ? `<div class="family-group"><p class="family-line">${renderFamilyLinks(relatedEntries.slice(0,10), "data-headword")}</p>${relatedEntries.length > 10 ? `<details class="family-all"><summary>View all ${relatedEntries.length} related words</summary><p class="family-line">${renderFamilyLinks(relatedEntries.slice(10), "data-headword")}</p></details>` : ''}</div>`
          : `<p>No related words listed.</p>`}
      </section>
      ` : ""}
    </div>
  `;

  els.detailView.querySelectorAll(".family-link").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.headword) {
        jumpToHeadword(btn.dataset.headword);
        return;
      }
      jumpToWordFamily(btn.dataset.rootTerm || "");
    });
  });
  attachAudioButtons(els.detailView);
  showMobileDictionaryDetail();
}

async function init() {
  const [headwords, senses, examples, families, grammar, expressions, phraseBuilder] = await Promise.all([
    loadCsv("./app_data/dictionary_entries.csv"),
    loadCsv("./app_data/dictionary_senses.csv"),
    loadCsv("./app_data/dictionary_examples.csv"),
    loadJson("./app_data/dictionary_families.json"),
    loadGrammarGuide(),
    loadJson("./app_data/expressions_app.json"),
    loadJson("./app_data/phrase_builder.json")
  ]);
  const byId = new Map();
  state.groupedEntries = headwords.map(row => {
    const override = JSON.parse(row.override_json || '{}');
    const group = {
      id: row.id, term: row.headword, pronunciation: row.pronunciation,
      preview: '', searchText: '',
      hasRootWord: row.has_root_word === 'Yes', override,
      canonicalMetadata: JSON.parse(row.metadata_json || 'null'),
      entries: splitIds(row.source_entry_ids).map(entry_id => ({entry_id})),
      uses: [], englishSenses: [], canonicalExamples: {direct:[],related:[],teaching:[]}
    };
    appHeadwords.set(row.id, group);
    byId.set(row.id, group);
    return group;
  });
  senses.forEach(row => {
    const group = byId.get(row.headword_id);
    if (!group) throw new Error(`Unknown headword in senses: ${row.headword_id}`);
    const use = {senseId:row.sense_id, type:row.word_type, meaning:row.meaning, usage:row.usage_note,
      rootWord:row.root_word === 'Yes', sourceEntries:splitIds(row.source_entry_ids)};
    group.uses.push(use);
    if (row.visible === 'Yes') group.englishSenses.push(use);
  });
  // Search and result previews follow the current app-facing senses and metadata.
  // Keeping copied preview/search strings in the headword file made sense edits stale.
  state.familyIndex = new Map(Object.entries(families));
  state.groupedEntries.forEach(group => {
    const visible = displayUses(group);
    group.preview = visible.slice(0, 2).map(use => use.type
      ? `${use.type}: ${use.meaning}` : use.meaning).join(' ; ');
    const metadata = group.canonicalMetadata || {};
    const family = state.familyIndex.get(group.id) || {};
    const {morphologyAnalyses, visibleDerivations} = visibleWordBuilding(group, family, visible, metadata);
    group.searchText = normalizeHeadword([
      group.term,
      group.override.displayLabel || "",
      ...(group.override.aliases || []),
      ...visible.flatMap(use => [use.type, use.meaning, displayUsageNote(use)]),
      ...(metadata.origins || []),
      ...(metadata.nationalUses || []),
      ...visibleDerivations,
      ...morphologyAnalyses.flatMap(analysis => analysis.parts.flatMap(part => [part.form, part.meaning])),
      ...(visible.length === 1 || family.familySenseIds?.length
        ? (group.override.familyTerms?.length
          ? (family.relatedEntries || []).filter(entry => group.override.familyTerms.includes(entry.term))
          : (family.relatedEntries || [])).map(entry => entry.term)
        : []),
      ...(metadata.variants || []).flatMap(variant => [variant.form, variant.pronunciation])
    ].join(' '));
  });
  examples.forEach(row => {
    const group = byId.get(row.headword_id);
    if (!group || !group.canonicalExamples[row.section]) throw new Error(`Unknown example placement: ${row.headword_id}/${row.section}`);
    group.canonicalExamples[row.section].push(row);
  });
  state.grammarRules = grammar.rules;
  window.CelanFlow?.init(examples, grammar.rules, getRuleBodyText, audioCatalog, audioBase);
  RULE_LESSONS = grammar.lessons;
  RULE_COMPANIONS = grammar.companions;
  state.expressions = expressions;
  initGuideAudio(examples);
  state.filteredExpressions = [...state.expressions];
  state.forgeParts = phraseBuilder.forgeParts;
  state.rootLookup = phraseBuilder.rootLookup;
  CULTURAL_LENSES = phraseBuilder.culturalLenses;
  RETRIEVAL_PACKS = phraseBuilder.retrievalPacks;
  renderActiveView();
  renderWordTypeFilter();
  renderExpressionFilters();
  initExpressionScenes();
  renderAzBar();
  applyFilters();
  applyExpressionFilters();
  applyRuleFilters();
  initPhraseBuilder(examples);
  renderWordValley();
  // The chapter and conversation readers are loaded after this script.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initEntryNavigation, {once:true});
  else initEntryNavigation();
}

els.searchInput.addEventListener("input", applyFilters);
els.loadMoreResults.addEventListener("click", () => {
  const shown = Math.min(state.visibleResultCount, state.filtered.length);
  state.visibleResultCount += RESULT_BATCH_SIZE;
  renderList(shown);
});
els.searchMode.addEventListener("change", () => setSearchMode(els.searchMode.value));
els.expressionSearchInput?.addEventListener("input", applyExpressionFilters);
els.expressionTypeFilter?.addEventListener("change", () => {
  state.expressionMoment = "all";
  applyExpressionFilters();
});
els.expressionNationFilter?.addEventListener("change", applyExpressionFilters);
document.getElementById("expressionReset")?.addEventListener("click", () => {
  state.expressionMoment = "all";
  els.expressionSearchInput.value = "";
  els.expressionTypeFilter.value = "ALL";
  els.expressionNationFilter.value = "ALL";
  applyExpressionFilters();
});
document.getElementById("expressionLoadMore")?.addEventListener("click", () => {
  const shown = Math.min(state.expressionVisibleCount, state.filteredExpressions.length);
  state.expressionVisibleCount += EXPRESSION_BATCH_SIZE;
  renderExpressionList(shown);
});
document.getElementById("expressionClose")?.addEventListener("click", () => {
  document.getElementById("expressionDialog")?.close?.();
});
document.getElementById("expressionDialog")?.addEventListener("close", () => {
  if (activeAudioButton && els.expressionDetailView.contains?.(activeAudioButton)) {
    audioPlayer?.pause();
    resetAudioButton();
  }
});
els.wordTypeFilter?.addEventListener("change", () => {
  state.activeWordType = els.wordTypeFilter.value || "ALL";
  applyFilters();
});
els.ruleSearchInput.addEventListener("input", applyRuleFilters);
els.forgeForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  submitForge();
});
function openView(view) {
  navigatePage(() => {
    const previous = state.activeView;
    state.activeView = view;
    if (view === "home") document.getElementById("homeQuery").value = "";
    if (view === "rules") showGrammarIndex(false, false);
    renderActiveView();
    if (view === "conversations") window.CelanConversations?.showCategories(true);
    if (view === "stories") window.CelanStories?.open();
    window.scrollTo?.(0, 0);
    if (view === "games" && ["pop","rush","flow","turn"].includes(previous)) {
      document.getElementById(previous+"ViewBtn").focus({preventScroll:true});
    }
  });
}
for (const view of Object.keys(viewPaths)) {
  document.getElementById(view+"ViewBtn").addEventListener("click", () => openView(view));
}
document.getElementById("backToGames").addEventListener("click", () => openView("games"));

init().catch((err) => {
  els.emptyState.classList.remove("hidden");
  els.emptyState.textContent = `Failed to load dictionary data: ${err.message}`;
});
