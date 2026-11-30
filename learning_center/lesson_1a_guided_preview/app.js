const sceneAudio = document.getElementById('sceneAudio');
const wordAudio = document.getElementById('wordAudio');
const sceneDuration = 10.187755102040816;
const turns = [
  { start:0, end:2.67 },
  { start:2.67, end:5.25 },
  { start:5.25, end:8.77 },
  { start:8.77, end:sceneDuration }
];
let activeKey = null;
let activeEnd = null;

function formatTime(seconds) {
  const n = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2,'0')}`;
}
function updateAudioUI() {
  const playing = !sceneAudio.paused;
  const t = sceneAudio.currentTime || 0;
  document.getElementById('trackFill').style.width = `${Math.min(100, t / sceneDuration * 100)}%`;
  document.getElementById('sceneTime').textContent = `${formatTime(t)} / ${formatTime(sceneDuration)}`;
  document.getElementById('returnTime').textContent = `${formatTime(t)} / ${formatTime(sceneDuration)}`;
  document.querySelectorAll('[data-play]').forEach(button => {
    const isCurrent = playing && button.dataset.play === activeKey;
    button.classList.toggle('playing', isCurrent);
    button.textContent = isCurrent ? 'Ⅱ Pause' : button.dataset.defaultLabel;
  });
  document.querySelectorAll('.turn').forEach((row, index) => {
    row.classList.toggle('playing', playing && t >= turns[index].start && t < turns[index].end);
  });
}
function playSegment(key) {
  wordAudio.pause();
  if (activeKey === key && !sceneAudio.paused) { sceneAudio.pause(); updateAudioUI(); return; }
  const turnIndex = key.startsWith('turn-') ? Number(key.slice(5)) : null;
  const start = turnIndex === null ? 0 : turns[turnIndex].start;
  activeEnd = turnIndex === null ? sceneDuration : turns[turnIndex].end;
  activeKey = key;
  const begin = () => {
    sceneAudio.currentTime = start;
    sceneAudio.play().catch(() => {});
    updateAudioUI();
  };
  if (sceneAudio.readyState >= 1) begin();
  else sceneAudio.addEventListener('loadedmetadata', begin, { once:true });
}
sceneAudio.addEventListener('timeupdate', () => {
  if (activeEnd !== null && sceneAudio.currentTime >= activeEnd - .035) {
    sceneAudio.pause();
    activeEnd = null;
    if (activeKey?.startsWith('turn-')) sceneAudio.currentTime = 0;
    activeKey = null;
  }
  updateAudioUI();
});
sceneAudio.addEventListener('ended', () => { activeEnd = null; updateAudioUI(); });
sceneAudio.addEventListener('pause', updateAudioUI);
document.querySelectorAll('[data-play]').forEach(button => {
  button.dataset.defaultLabel = button.textContent.trim();
  button.addEventListener('click', () => playSegment(button.dataset.play));
});

const learnerName = document.getElementById('learnerName');
learnerName.addEventListener('input', () => {
  document.getElementById('namePreview').textContent = learnerName.value.trim() || '[your name]';
  document.getElementById('response').textContent = '';
});
document.getElementById('useLine').addEventListener('click', () => {
  const name = learnerName.value.trim();
  document.getElementById('response').textContent = name
    ? `Your line: Aen I kelrin-ian: ${name}. Say it aloud, then listen to Nara's model again.`
    : 'Type the name you want to use first.';
});
document.getElementById('finishLesson').addEventListener('click', event => {
  localStorage.setItem('celan-guided-lesson-1a-complete', 'true');
  event.currentTarget.textContent = '✓ Lesson 1A complete';
  document.getElementById('finishedMessage').textContent = 'You can revisit this lesson and replay any line whenever you want.';
});
if (localStorage.getItem('celan-guided-lesson-1a-complete') === 'true') {
  document.getElementById('finishLesson').textContent = '✓ Lesson 1A complete';
}

const words = [
  { form:'Zhilva', meaning:'Hello', pronunciation:'/zheelvah/', audio:'../../audio/headwords/volume_001/HW-zhilva - Zhilva.mp3' },
  { form:'Ra', meaning:'Opens a question', pronunciation:'/rah/', audio:'../../audio/headwords/volume_008/HW-ra - Ra.mp3' },
  { form:'Aen / aen', meaning:'Speak or tell', pronunciation:'/ah-ehn/', audio:'../../audio/headwords/volume_001/HW-aen - Aen.mp3' },
  { form:'Ya', meaning:'You; the listener', pronunciation:'/yah/', audio:'../../audio/headwords/volume_001/HW-ya - Ya.mp3' },
  { form:'kelrin-ya', meaning:'Your name', pronunciation:'Hear in scene', turn:0 },
  { form:'I', meaning:'I; the speaker', pronunciation:'/ee/', audio:'../../audio/headwords/volume_001/HW-i - I.mp3' },
  { form:'kelrin-ian', meaning:'My name', pronunciation:'Hear in scene', turn:1 },
  { form:'Nara', meaning:'Nara’s name', pronunciation:'Hear in scene', turn:1 },
  { form:'Toren', meaning:'Toren’s name', pronunciation:'Hear in scene', turn:2 }
];
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
document.getElementById('wordList').innerHTML = words.map((word,index) => `<div class="word-row"><strong>${escapeHtml(word.form)}</strong><span>${escapeHtml(word.meaning)}</span><span>${escapeHtml(word.pronunciation)}</span><button type="button" data-word="${index}" aria-label="Hear ${escapeHtml(word.form)}">▶</button></div>`).join('');
const wordsDialog = document.getElementById('wordsDialog');
document.getElementById('openWords').addEventListener('click', () => wordsDialog.showModal());
document.getElementById('openWordsInline').addEventListener('click', () => wordsDialog.showModal());
document.getElementById('closeWords').addEventListener('click', () => wordsDialog.close());
wordsDialog.addEventListener('click', event => {
  if (event.target === wordsDialog) { wordsDialog.close(); return; }
  const button = event.target.closest('[data-word]');
  if (!button) return;
  const word = words[Number(button.dataset.word)];
  if (word.audio) {
    sceneAudio.pause();
    wordAudio.src = word.audio;
    wordAudio.play().catch(() => {});
  } else playSegment(`turn-${word.turn}`);
});
updateAudioUI();
