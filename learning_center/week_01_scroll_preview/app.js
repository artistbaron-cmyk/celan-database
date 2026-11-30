const AUDIO_ROOT = "../../audio/";
const STORAGE_KEY = "celan-week-1-scroll-draft";

const scenes = [
  {
    title: "Your name",
    situation: "Nara and Toren meet for the first time.",
    audio: "conversations/volume_01/scene_01_take_01.mp3",
    duration: 10.187755102040816,
    turns: [
      { speaker: "Toren", start: 0, end: 2.67, celan: "Zhilva. Ra aen Ya kelrin-ya?", english: "Hello. Will you tell me your name?" },
      { speaker: "Nara", start: 2.67, end: 5.25, celan: "Aen I kelrin-ian: Nara.", english: "I'm Nara." },
      { speaker: "Toren", start: 5.25, end: 8.77, celan: "Nara? Aen I kelrin-ian: Toren.", english: "Nara? I'm Toren." },
      { speaker: "Nara", start: 8.77, end: 10.187755102040816, celan: "Zhilva, Toren.", english: "Hello, Toren." }
    ]
  },
  {
    title: "Write it down",
    situation: "Toren gives a command; Nara writes the word and answers her question.",
    audio: "conversations/volume_01/scene_09_take_01.mp3",
    duration: 8.907755102040817,
    turns: [
      { speaker: "Toren", start: 0, end: 3.3, celan: "Va keldoraen Ya kel deni an kelpral.", english: "Write this word on the slate." },
      { speaker: "Nara", start: 3.3, end: 5.94, celan: "Keldoraen I ser an kelpral.", english: "I'm writing ser on the slate." },
      { speaker: "Toren", start: 5.94, end: 7.47, celan: "Ra shalaen Ya kel?", english: "Can you see the word?" },
      { speaker: "Nara", start: 7.47, end: 8.907755102040817, celan: "Lia. Shalaen I.", english: "Yes. I see it." }
    ]
  },
  {
    title: "A first word",
    situation: "Nara asks what a word means. Toren's answer becomes personal.",
    audio: "conversations/volume_01/scene_08_take_01.mp3",
    duration: 9.482448979591837,
    turns: [
      { speaker: "Nara", start: 0, end: 2.92, celan: "Ra rinaen kel deni mu?", english: "What is this word?" },
      { speaker: "Toren", start: 2.92, end: 4.21, celan: "Ser.", english: "Friend." },
      { speaker: "Nara", start: 4.21, end: 6, celan: "Ra rinaen ser mu?", english: "What is a friend?" },
      { speaker: "Toren", start: 6, end: 8.25, celan: "Rinaen I Ya-ka ser.", english: "I'm your friend." },
      { speaker: "Nara", start: 8.25, end: 9.482448979591837, celan: "Lia'ser.", english: "I see." }
    ]
  }
];

const lessons = [
  {
    id: "1A", title: "A name offered", short: "Give a name. See why Aen comes before I.",
    learn: "Verb before speaker · I sounds ee · my name / your name",
    teacher: [
      "Nara and Toren are meeting for the first time. Listen to the whole ten-second exchange. Notice how easily a name is asked for, given, and returned.",
      "Toren asks for Nara's name. He answers, and she repeats it before offering her own.\n\nNara starts with the action: Aen means ‘speak’ or ‘tell.’ Right behind it is I, which sounds like ee. Celan puts the action before the speaker: Aen I.\n\nKelrin-ian is ‘my name’; Toren’s question uses kelrin-ya, ‘your name.’",
      "Now use Nara's line for yourself. Keep Aen I kelrin-ian, replace his name with yours. Type your name into the box, then say the complete line aloud: Aen I kelrin-ian...",
      "You’ve used a complete Celan line. The action comes first, and the name belongs to the person speaking. In the next encounter, you'll see that same order with a different action."
    ],
    teacherNote: "Written Celan I is pronounced ee. The teacher narration is displayed here; recording is still to be made.",
    move: { title: "A name crosses from one speaker to another", leftLabel: "ENGLISH · SUBJECT FIRST", left: "I speak my name", rightLabel: "CELAN · VERB FIRST", right: "Aen I kelrin-ian", copy: "Nara and Toren use the same frame. I refers to whoever is speaking. The full line is a natural way to give a name: ‘I'm Nara’ or ‘I'm Toren.’" },
    practiceLabel: "Give your name to Toren"
  },
  {
    id: "1B", title: "Hear the action", short: "Read a writing action. Tell a command from a question.",
    learn: "Keldoraen I · Va command · Ra question",
    teacher: [
      "Toren tells Nara to write a word on the slate. Read along as they speak. Her first line is a command; his reports what he's doing. Both use the same writing verb.",
      "Keldoraen is ‘write.’ Compare Nara's Keldoraen I with Aen I. In each, the verb comes before the speaker. Nara writes ser on the slate. Toren begins with Va when she commands him to write; she begins with Ra when she asks if he can see the word.",
      "Take Toren's turn. Choose the line that tells Nara to write, then listen to what he says back.",
      "The exchange has three moves: Va opens Toren's command, Keldoraen I begins Nara's statement, and Ra opens Toren's question. You can read what each line is doing from its opening."
    ],
    teacherNote: "The teacher text follows the approved script's meaning. Its final spoken recording is pending.",
    move: { title: "The opening changes what a line does", leftLabel: "STATEMENT", left: "Keldoraen I ser…", rightLabel: "DIRECT COMMAND", right: "Va keldoraen Ya…", copy: "Nara's statement follows verb–subject–object: Keldoraen (write), I (I), ser (the word). Va comes before the verb in Toren's direct command. His later question starts with Ra." },
    practiceLabel: "Which line tells Nara to write?"
  },
  {
    id: "1C", title: "The first small exchange", short: "Learn rinaen and answer a person, not just a definition.",
    learn: "Rinaen I · is / am · ser becomes personal",
    teacher: [
      "Nara points to a word on the slate and asks Toren what it means. Read along. Her first answer is a single word; her second answer does something more personal with it.",
      "Ser means ‘friend.’ Rinaen means ‘to be’: ‘is’ in Nara's question and ‘am’ in Toren's answer. Toren says Rinaen I Ya-ka ser. It begins with the verb, then I. Ya-ka ser means ‘your friend.’",
      "Nara asks twice. The first time, give the meaning of the word. The second time, answer his question about a friend. Keep both answers visible while you choose.",
      "First ser was a word Nara wanted defined. Then Toren used it to tell him who she is to him. That second answer matters because of their relationship."
    ],
    teacherNote: "The two answers are supplied from the recorded exchange. No new Celan line is invented for this activity.",
    move: { title: "One word, two kinds of answer", leftLabel: "DEFINE THE WORD", left: "Ser.  —  Friend.", rightLabel: "ANSWER NARA", right: "Rinaen I Ya-ka ser.", copy: "Ra opens Nara's question; mu asks what is missing. In Toren's answer, rinaen is ‘am,’ I is the speaker, and Ya-ka ser is ‘your friend.’" },
    practiceLabel: "Nara asks: What is a friend?"
  }
];

// Every distinct form in the three complete scenes, including names and bound forms.
const words = [
  ["1A", "Zhilva", "Hello", "/zheelvah/", "headwords/volume_001/HW-zhilva - Zhilva.mp3"],
  ["1A", "Ra", "Opens a question", "/rah/", "headwords/volume_008/HW-ra - Ra.mp3"],
  ["1A", "Aen / aen", "Speak or tell; here, give a name", "/ah-ehn/", "headwords/volume_001/HW-aen - Aen.mp3"],
  ["1A", "Ya", "You; the listener", "/yah/", "headwords/volume_001/HW-ya - Ya.mp3"],
  ["1A", "kelrin-ya", "Your name", "Hear in scene", null, 0, 0],
  ["1A", "I", "I; the current speaker", "/ee/", "headwords/volume_001/HW-i - I.mp3"],
  ["1A", "kelrin-ian", "My name", "Hear in scene", null, 0, 1],
  ["1A", "Nara", "Nara's name", "Hear in scene", null, 0, 1],
  ["1A", "Toren", "Toren's name", "Hear in scene", null, 0, 2],
  ["1B", "Va", "Opens a direct command", "/vah/", "headwords/volume_008/HW-va - Va.mp3"],
  ["1B", "Keldoraen / keldoraen", "Write or inscribe", "/kehl-doh-rah-ehn/", "headwords/volume_003/HW-keldoraen - Keldoraen.mp3"],
  ["1B", "Kel / kel", "Word", "/kehl/", "headwords/volume_002/HW-kel - Kel.mp3"],
  ["1B", "deni", "This, near the speaker", "/deh-nee/", "headwords/volume_007/HW-deni - Deni.mp3"],
  ["1B", "an", "On, in the slate phrase", "/ahn/", "headwords/volume_001/HW-an - An.mp3"],
  ["1B", "kelpral", "Writing slate or tablet", "/kehl-prahl/", "headwords/volume_004/HW-kelpral - Kelpral.mp3"],
  ["1B", "Ser / ser", "Friend; the word being written", "/ser/", "headwords/volume_001/HW-ser - Ser.mp3"],
  ["1B", "Shalaen / shalaen", "See", "/shah-lah-ehn/", "headwords/volume_002/HW-shalaen - Shalaen.mp3"],
  ["1B", "Lia", "Yes", "/lee-ah/", "headwords/volume_002/HW-lia - Lia.mp3"],
  ["1C", "Rinaen / rinaen", "Be: is / am in these lines", "/ree-nah-ehn/", "headwords/volume_001/HW-rinaen - Rinaen.mp3"],
  ["1C", "mu", "What; closes Nara's question", "/moo/", "headwords/volume_007/HW-mu - Mu.mp3"],
  ["1C", "Ya-ka", "Your, in Ya-ka ser", "Hear in scene", null, 2, 3],
  ["1C", "Lia'ser", "I see; understood", "/lee-ahsehr/", "headwords/volume_002/HW-lia'ser - Lia‘ser.mp3"]
];

const state = {
  view: "overview",
  lesson: 0,
  step: 0,
  english: true,
  name: "",
  selected: null,
  feedback: "",
  feedbackKind: "",
  reviewOpen: false,
  completed: new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"))
};

const app = document.getElementById("app");
const sceneAudio = document.getElementById("sceneAudio");
const wordAudio = document.getElementById("wordAudio");
const wordDialog = document.getElementById("wordDialog");
let clipEnd = null;
let activeTurn = -1;
let currentAudioScene = -1;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}
function saveProgress() { localStorage.setItem(STORAGE_KEY, JSON.stringify([...state.completed])); }
function formatTime(seconds) { const n = Math.max(0, Math.floor(seconds || 0)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`; }

function renderOverview() {
  const allDone = lessons.every(l => state.completed.has(l.id));
  app.innerHTML = `<div class="page overview">
    <div class="overline eyebrow">A self-paced beginning</div>
    <h1>Week 1. Meet a voice.</h1>
    <p class="lead">Three encounters with Nara and Toren. By the end, you can introduce yourself and see why a Celan sentence often begins with its verb.</p>
    <div class="welcome-grid">
      <section class="teacher-hero" aria-label="Teacher's welcome">
        <div>
          <span class="eyebrow">From your teacher</span>
          <h2>Welcome to Celan</h2>
          <p>This week you'll spend time with Nara and Toren as they introduce themselves, write a word, and talk about what that word means. Each conversation stands on its own, but together they show you how a Celan sentence begins.</p>
          <p>English usually gives you the person first: “I write.” Celan usually gives you the action first: “Write I.” Written <strong>I</strong> sounds <strong>ee</strong>.</p>
          <div class="button-row"><button class="primary" data-action="start" data-lesson="0">Begin with a name <span aria-hidden="true">→</span></button><button class="text-button" data-action="words">See this week's words ↗</button></div>
        </div>
        <div class="portrait-slot" aria-label="Reserved place for the approved teacher illustration"><span class="portrait-symbol guide-avatar" aria-hidden="true"></span><span>Teacher illustration goes here</span></div>
      </section>
      <aside class="week-focus">
        <span class="eyebrow">The idea that grows this week</span>
        <h2>Hear the action first.</h2>
        <p>One familiar pattern appears in three different exchanges. You meet it in a name, in an action, and in an answer about friendship.</p>
        <div class="pattern"><div class="pattern-line"><strong>Aen</strong> I <span class="muted">· I speak</span></div><div class="pattern-line"><strong>Keldoraen</strong> I <span class="muted">· I write</span></div><div class="pattern-line"><strong>Rinaen</strong> I <span class="muted">· I am</span></div></div>
        <p class="small">Celan and faithful English stay available together. Replay any character turn as often as you want.</p>
      </aside>
    </div>
    <div class="section-head"><div><span class="eyebrow">Your path</span><h2>Three lessons. One developing idea.</h2></div><p>Choose a lesson and return whenever you want.</p></div>
    <div class="lesson-grid">${lessons.map((l, i) => `<button class="lesson-tile" data-action="start" data-lesson="${i}" type="button"><span class="tile-top"><span class="tile-index">${l.id}</span><span class="${state.completed.has(l.id) ? "tile-complete" : ""}">${state.completed.has(l.id) ? "✓ Completed" : "Encounter " + (i + 1)}</span></span><h3>${escapeHtml(l.title)}</h3><p>${escapeHtml(l.short)}</p><span class="tile-bottom"><span>${escapeHtml(l.learn)}</span><span aria-hidden="true">→</span></span></button>`).join("")}</div>
    <div class="review-band"><div><h3>Return to their voices</h3><p>A short Week 1 check uses the same recorded encounters and one new line.</p></div><button class="secondary" data-action="review">${allDone ? "Open the week check" : "Preview the week check"} →</button></div>
  </div>`;
}

function renderPractice(lessonIndex) {
  if (lessonIndex === 0) return `<label class="practice-label" for="learnerName">Your name</label><input class="practice-input" id="learnerName" autocomplete="name" placeholder="Type the name you want to use" value="${escapeHtml(state.name)}"><div class="output-line">Aen I kelrin-ian: <strong id="namePreview">${escapeHtml(state.name.trim() || "[your name]")}</strong>.</div><div class="button-row"><button class="primary" data-action="submit-name">Use this line →</button><button class="text-button" data-action="play-turn" data-turn="1">Hear Nara's model ▶</button></div>`;
  if (lessonIndex === 1) return `<p class="small muted">Toren gives Nara an instruction. The Celan and English remain in the conversation above.</p><div class="choice-list"><button class="choice ${state.selected === 0 ? "selected" : ""}" data-action="choose" data-choice="0">Va keldoraen Ya kel deni an kelpral.</button><button class="choice ${state.selected === 1 ? "selected" : ""}" data-action="choose" data-choice="1">Keldoraen I ser an kelpral.</button><button class="choice ${state.selected === 2 ? "selected" : ""}" data-action="choose" data-choice="2">Ra shalaen Ya kel?</button></div>${state.selected === 0 ? `<div class="button-row" style="margin-top:14px"><button class="secondary" data-action="play-turn" data-turn="1">Hear Nara respond ▶</button></div>` : ""}`;
  return `<p class="small muted">The first question needs a definition. The second asks what a friend is to Nara.</p><div class="choice-list"><button class="choice ${state.selected === 0 ? "selected" : ""}" data-action="choose" data-choice="0">Ser. <span class="muted">— Friend.</span></button><button class="choice ${state.selected === 1 ? "selected" : ""}" data-action="choose" data-choice="1">Rinaen I Ya-ka ser. <span class="muted">— I'm your friend.</span></button></div>${state.selected === 1 ? `<div class="button-row" style="margin-top:14px"><button class="secondary" data-action="play-turn" data-turn="3">Hear Toren answer ▶</button></div>` : ""}`;
}

function renderLesson() {
  const l = lessons[state.lesson], scene = scenes[state.lesson];
  const teacherBlock = (index, title) => `<aside class="teacher-side" aria-label="Teacher narration for ${title}"><div class="teacher-side-top"><span class="guide-avatar" aria-hidden="true"></span><div><span class="eyebrow">Your teacher</span><h2>${title}</h2></div></div><div class="teacher-copy">${l.teacher[index].split("\n\n").map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join("")}</div></aside>`;
  app.innerHTML = `<div class="page lesson-page scroll-lesson">
    <div class="lesson-nav"><button class="back-link" data-action="overview" type="button">← Week 1 overview</button><div class="week-progress" aria-label="Week progress">${lessons.map((x, i) => `<span class="pip ${state.completed.has(x.id) ? "done" : i === state.lesson ? "active" : ""}"></span>`).join("")}<span class="progress-label">${state.completed.size} of 3 lessons completed</span></div></div>
    <div class="scroll-title"><span class="eyebrow">Week 1 · Lesson ${l.id}</span><h1>${escapeHtml(l.title)}</h1><p>${escapeHtml(l.learn)}</p><div class="scroll-path" aria-label="Lesson path">Listen <span>→</span> Notice <span>→</span> Try <span>→</span> Return</div></div>
    <section class="scroll-section" id="encounter" aria-labelledby="encounter-title">
      <div class="scroll-chapter"><span class="scroll-number">01 / 04</span><div><span class="eyebrow">Encounter</span><h2 id="encounter-title">Listen to their voices.</h2></div></div>
      ${teacherBlock(0, "Listen with them")}
      <div class="scroll-body"><section class="stage-card" aria-label="Recorded Celan conversation">
        <div class="stage-header"><div><span class="eyebrow">The encounter</span><h2>${escapeHtml(scene.title)}</h2><p>${escapeHtml(scene.situation)}</p></div><span class="pill">Nara &amp; Toren · recorded scene</span></div>
        <div class="transcript">${scene.turns.map((t, i) => `<div class="turn ${i === activeTurn ? "active" : ""}" data-turn-row="${i}"><span class="speaker ${t.speaker.toLowerCase()}">${t.speaker}</span><div><div class="celan">${escapeHtml(t.celan)}</div><div class="english ${state.english ? "" : "hidden"}">${escapeHtml(t.english)}</div></div><button class="turn-play" data-action="play-turn" data-turn="${i}" type="button" aria-label="Play ${t.speaker}'s turn ${i + 1}">▶</button></div>`).join("")}</div>
        <div class="player"><div class="player-main"><button class="play-main" id="playScene" data-action="play-scene" type="button">▶ Play scene</button><input class="seek" id="seek" type="range" min="0" max="${scene.duration}" step="0.01" value="0" aria-label="Seek through conversation"><span class="player-time" id="playerTime">0:00 / ${formatTime(scene.duration)}</span></div><div class="player-utilities"><span class="player-speaker" id="playerSpeaker">${scene.turns[0].speaker} · 1 / ${scene.turns.length}</span><button class="tiny-button" data-action="toggle-english" type="button">${state.english ? "Hide English" : "Show English"}</button><button class="tiny-button" data-action="replay-scene" type="button">↺ Replay from start</button><button class="tiny-button" data-action="words" data-filter="${l.id}" type="button">Words in this lesson ↗</button></div></div>
      </section></div>
    </section>
    <section class="scroll-section" id="understand" aria-labelledby="understand-title">
      <div class="scroll-chapter"><span class="scroll-number">02 / 04</span><div><span class="eyebrow">Understand</span><h2 id="understand-title">See what the line does.</h2></div></div>
      ${teacherBlock(1, "What the line does")}
      <div class="scroll-body"><div class="move-card"><span class="eyebrow">The language move</span><h3>${escapeHtml(l.move.title)}</h3><div class="compare"><div class="compare-box"><span>${escapeHtml(l.move.leftLabel)}</span><strong>${escapeHtml(l.move.left)}</strong></div><div class="compare-box celan-box"><span>${escapeHtml(l.move.rightLabel)}</span><strong>${escapeHtml(l.move.right)}</strong></div></div><p>${escapeHtml(l.move.copy)}</p></div><button class="quiet-replay" type="button" data-action="replay-scene">↺ Hear the encounter again</button></div>
    </section>
    <section class="scroll-section" id="your-turn" aria-labelledby="your-turn-title">
      <div class="scroll-chapter"><span class="scroll-number">03 / 04</span><div><span class="eyebrow">Your turn</span><h2 id="your-turn-title">Use it yourself.</h2></div></div>
      ${teacherBlock(2, "Your turn")}
      <div class="scroll-body"><div class="move-card practice-card"><span class="eyebrow">Use it in the encounter</span><h3>${escapeHtml(l.practiceLabel)}</h3>${renderPractice(state.lesson)}${state.feedback ? `<div class="feedback ${state.feedbackKind}" role="status">${escapeHtml(state.feedback)}</div>` : ""}</div></div>
    </section>
    <section class="scroll-section" id="return" aria-labelledby="return-title">
      <div class="scroll-chapter"><span class="scroll-number">04 / 04</span><div><span class="eyebrow">Return</span><h2 id="return-title">Hear it with new ears.</h2></div></div>
      ${teacherBlock(3, "Before you leave")}
      <div class="scroll-body"><div class="return-card"><p>Play the conversation one last time to hear how naturally the lines fit together without reading the English.</p><div class="button-row"><button class="secondary" data-action="replay-scene">▶ Replay the scene</button><button class="text-button" data-action="words" data-filter="${l.id}">Review its words ↗</button></div></div><div class="scroll-finish"><span>Return whenever you want.</span><button class="primary" data-action="complete">${state.lesson < 2 ? "Finish and see next lesson" : "Finish Week 1"} →</button></div></div>
    </section>
  </div>`;
  if (currentAudioScene !== state.lesson) {
    sceneAudio.pause(); sceneAudio.src = AUDIO_ROOT + scene.audio; sceneAudio.load();
    currentAudioScene = state.lesson; activeTurn = -1; clipEnd = null;
  }
  updatePlayer();
}

function renderReview() {
  app.innerHTML = `<div class="page review-page"><button class="back-link" data-action="overview">← Week 1 overview</button><div class="overline eyebrow" style="margin-top:26px">A quiet return</div><h1>Week 1, in your own hands.</h1><p class="lead">These are the same voices. The point is to use what you noticed, then hear the source line again. There is no score or time limit in this draft.</p>
    <div class="welcome-grid" style="margin-top:24px"><section class="teacher-hero" style="display:block;min-height:auto"><span class="eyebrow">From your teacher</span><h2>You can come back to any voice.</h2><p>Start with Nara's name if you want. Hear written I as ee, notice which action starts the line, and let the meaning come from the conversation.</p><button class="secondary" data-action="start" data-lesson="0">Return to Lesson 1A →</button></section><aside class="week-focus"><span class="eyebrow">The week in one glance</span><div class="pattern"><div class="pattern-line">Aen I · <span class="muted">name</span></div><div class="pattern-line">Keldoraen I · <span class="muted">action</span></div><div class="pattern-line">Rinaen I · <span class="muted">identity</span></div></div><button class="text-button" data-action="words">Open all 22 words ↗</button></aside></div>
    <div class="section-head"><div><span class="eyebrow">Week 1 review</span><h2>Use what the scenes gave you.</h2></div></div>
    <div class="lesson-grid review-grid">
      <div class="lesson-tile"><span class="tile-index">01</span><h3>Give your name</h3><p>Toren asks, “Ra aen Ya kelrin-ya?” Use Nara's frame with your own name.</p><div class="tile-bottom">Aen I kelrin-ian: [name].</div></div>
      <div class="lesson-tile"><span class="tile-index">02</span><h3>Read the action</h3><p>Keldoraen I ser an kelpral. Which word says what Nara does?</p><div class="tile-bottom">Keldoraen · write</div></div>
      <div class="lesson-tile"><span class="tile-index">03</span><h3>Answer Nara</h3><p>“Ra rinaen kel deni mu?” Toren's one-word answer supplies the meaning.</p><div class="tile-bottom">Ser. · Friend.</div></div>
    </div><div class="review-band"><div><h3>One new recorded line</h3><p>“Keldoraen I kelrin-ian.” — “I'm writing my name.” What is Nara doing, and whose name is it?</p></div><button class="secondary" data-action="play-transfer">▶ Hear the line</button></div>
  </div>`;
}

function render() {
  if (state.view === "lesson") renderLesson();
  else if (state.view === "review") renderReview();
  else renderOverview();
}

function stopWordAudio() { wordAudio.pause(); wordAudio.currentTime = 0; }
function playScene(sceneIndex = state.lesson, turnIndex = null) {
  stopWordAudio();
  if (currentAudioScene !== sceneIndex) {
    sceneAudio.pause(); sceneAudio.src = AUDIO_ROOT + scenes[sceneIndex].audio; sceneAudio.load(); currentAudioScene = sceneIndex;
  }
  const start = turnIndex === null ? 0 : scenes[sceneIndex].turns[turnIndex].start;
  clipEnd = turnIndex === null ? null : scenes[sceneIndex].turns[turnIndex].end;
  activeTurn = turnIndex === null ? 0 : turnIndex;
  const begin = () => { sceneAudio.currentTime = Math.min(start, Math.max(0, sceneAudio.duration - .04 || start)); sceneAudio.play().catch(() => {}); updatePlayer(); };
  if (sceneAudio.readyState >= 1) begin(); else sceneAudio.addEventListener("loadedmetadata", begin, { once: true });
}
function updatePlayer() {
  if (state.view !== "lesson") return;
  const scene = scenes[state.lesson], t = sceneAudio.currentTime || 0;
  const seek = document.getElementById("seek"), time = document.getElementById("playerTime"), play = document.getElementById("playScene"), speaker = document.getElementById("playerSpeaker");
  if (seek) seek.value = Math.min(t, scene.duration);
  if (time) time.textContent = `${formatTime(t)} / ${formatTime(scene.duration)}`;
  if (play) play.textContent = sceneAudio.paused ? "▶ Play scene" : "Ⅱ Pause";
  if (currentAudioScene === state.lesson && !sceneAudio.paused) {
    const index = scene.turns.findIndex(turn => t >= turn.start && t < turn.end);
    if (index !== activeTurn) activeTurn = index;
  }
  if (speaker) {
    const index = activeTurn >= 0 && activeTurn < scene.turns.length ? activeTurn : 0;
    speaker.textContent = `${scene.turns[index].speaker} · ${index + 1} / ${scene.turns.length}`;
  }
  document.querySelectorAll("[data-turn-row]").forEach(row => row.classList.toggle("active", Number(row.dataset.turnRow) === activeTurn));
}
sceneAudio.addEventListener("timeupdate", () => {
  if (clipEnd !== null && sceneAudio.currentTime >= clipEnd - .04) { sceneAudio.pause(); clipEnd = null; }
  updatePlayer();
});
sceneAudio.addEventListener("ended", () => { clipEnd = null; updatePlayer(); });

function renderWordBank(filter = "all") {
  document.querySelectorAll(".word-filters button").forEach(b => b.classList.toggle("active", b.dataset.filter === filter));
  document.getElementById("wordRows").innerHTML = words.filter(w => filter === "all" || w[0] === filter).map((w, i) => `<div class="word-row"><strong>${escapeHtml(w[1])}</strong><span>${escapeHtml(w[2])}</span><span class="pron">${escapeHtml(w[3])}</span><button type="button" class="word-play" data-word-index="${words.indexOf(w)}" aria-label="Play ${escapeHtml(w[1])}">▶</button></div>`).join("") || `<p class="word-empty">No words in this group.</p>`;
}
function openWords(filter = "all") { renderWordBank(filter); wordDialog.showModal(); }

document.addEventListener("click", event => {
  if (event.target.closest("#openWordsTop")) { openWords(); return; }
  const close = event.target.closest(".close-dialog");
  if (close) { wordDialog.close(); return; }
  const filter = event.target.closest("[data-filter]");
  if (filter && wordDialog.open) { renderWordBank(filter.dataset.filter); return; }
  const wordButton = event.target.closest("[data-word-index]");
  if (wordButton) {
    const w = words[Number(wordButton.dataset.wordIndex)];
    if (w[4]) { sceneAudio.pause(); wordAudio.src = AUDIO_ROOT + w[4]; wordAudio.play().catch(() => {}); updatePlayer(); }
    else playScene(w[5], w[6]);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const action = button.dataset.action;
  if (action === "overview") { sceneAudio.pause(); state.view = "overview"; render(); scrollTo({ top: 0, behavior: "smooth" }); }
  if (action === "start") { state.view = "lesson"; state.lesson = Number(button.dataset.lesson); state.step = 0; state.selected = null; state.feedback = ""; render(); scrollTo({ top: 0, behavior: "smooth" }); }
  if (action === "review") { sceneAudio.pause(); state.view = "review"; render(); scrollTo({ top: 0, behavior: "smooth" }); }
  if (action === "words") openWords(button.dataset.filter || "all");
  if (action === "step") { state.step = Number(button.dataset.step); state.feedback = ""; state.selected = null; render(); scrollTo({ top: 0, behavior: "smooth" }); }
  if (action === "toggle-english") { state.english = !state.english; render(); }
  if (action === "play-scene") {
    if (!sceneAudio.paused && currentAudioScene === state.lesson) { sceneAudio.pause(); updatePlayer(); }
    else playScene(state.lesson);
  }
  if (action === "replay-scene") playScene(state.lesson);
  if (action === "play-turn") playScene(state.lesson, Number(button.dataset.turn));
  if (action === "submit-name") {
    const name = (document.getElementById("learnerName")?.value || "").trim();
    state.name = name;
    state.feedbackKind = name ? "success" : "try";
    state.feedback = name ? `Your line: Aen I kelrin-ian: ${name}. Read it aloud, then compare with Nara's recording.` : "Add the name you want to use, then try the whole line.";
    render();
  }
  if (action === "choose") {
    state.selected = Number(button.dataset.choice);
    const correct = state.lesson === 1 ? state.selected === 0 : state.selected === 1;
    state.feedbackKind = correct ? "success" : "try";
    state.feedback = state.lesson === 1
      ? correct ? "Yes. Va begins Toren's direct command. Now hear Nara report what he is doing." : state.selected === 1 ? "That is Nara's statement. Toren's command opens with Va." : "That is Toren's question. It opens with Ra."
      : correct ? "Yes. Toren answers Nara personally: ‘I'm your friend.’" : "Ser names the word. Nara's second question asks what a friend is to her.";
    render();
  }
  if (action === "complete") {
    state.completed.add(lessons[state.lesson].id); saveProgress(); sceneAudio.pause();
    if (state.lesson < 2) { state.lesson += 1; state.step = 0; state.selected = null; state.feedback = ""; state.view = "lesson"; }
    else state.view = "review";
    render(); scrollTo({ top: 0, behavior: "smooth" });
  }
  if (action === "play-transfer") {
    sceneAudio.pause(); sceneAudio.src = AUDIO_ROOT + "conversations/volume_01/scene_03_take_01.mp3"; sceneAudio.load(); currentAudioScene = -1;
    const begin = () => { sceneAudio.currentTime = 7.49; clipEnd = 9.482448979591837; sceneAudio.play().catch(() => {}); };
    if (sceneAudio.readyState >= 1) begin(); else sceneAudio.addEventListener("loadedmetadata", begin, { once: true });
  }
});

document.addEventListener("input", event => {
  if (event.target.id === "learnerName") {
    state.name = event.target.value;
    const preview = document.getElementById("namePreview");
    if (preview) preview.textContent = state.name.trim() || "[your name]";
  }
  if (event.target.id === "seek" && state.view === "lesson") {
    clipEnd = null; sceneAudio.currentTime = Number(event.target.value); updatePlayer();
  }
});
wordDialog.addEventListener("click", event => { if (event.target === wordDialog) wordDialog.close(); });
render();
