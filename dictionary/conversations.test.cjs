const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Drive media events explicitly to exercise boundary cases without real-time waits.
class Element {
  constructor() {
    this.listeners = {};
    this.attributes = {};
    this.textContent = '';
    this.value = '';
    this.dataset = {};
    this.innerHTML = '';
    const classes = new Set();
    this.classList = {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle(name, force = !classes.has(name)) {
        if (force) classes.add(name); else classes.delete(name);
        return force;
      }
    };
  }
  set innerHTML(html) {
    this.markup = html;
    this.nodes = [...html.matchAll(/<button\b[^>]*data-(turn|scene|category)="([^"]+)"[^>]*>/g)].map(([,key,value]) => {
      const node = new Element();
      node.dataset[key] = value;
      node.icon = new Element();
      return node;
    });
  }
  get innerHTML() { return this.markup; }
  querySelectorAll(selector) {
    const key = selector.match(/\[data-(\w+)\]/)?.[1];
    return this.nodes.filter(node => node.dataset[key] !== undefined);
  }
  querySelector(selector) { return selector === '.conversation-line-icon' ? this.icon : this.querySelectorAll(selector)[0]; }
  focus() { this.focused = true; }
  before(element) { this.beforeSibling = element; }
  scrollIntoView(options) { this.scrollOptions = options; this.scrolls = (this.scrolls || 0) + 1; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type) { for (const fn of this.listeners[type] || []) fn({target:this}); }
  setAttribute(key, value) { this.attributes[key] = value; }
  getAttribute(key) { return this.attributes[key] ?? null; }
  removeAttribute(key) { delete this.attributes[key]; }
}
class Media extends Element {
  constructor() {
    super();
    this.paused = true;
    this.ended = false;
    this.currentTime = 0;
    this.readyState = 0;
    this.duration = NaN;
  }
  set src(value) { this.setAttribute('src', value); }
  get src() { return this.getAttribute('src'); }
  play() {
    if (this.failure) return Promise.reject(this.failure);
    if (this.readyState === 0) {
      this.readyState = 4;
      this.duration = window.CELAN_CONVERSATIONS.find(scene => this.src.endsWith(scene.audioPath)).duration - .000005;
      this.emit('loadedmetadata');
    }
    this.paused = false;
    this.ended = false;
    this.emit('play');
    return Promise.resolve();
  }
  pause() { this.paused = true; this.emit('pause'); }
  load() { this.readyState = 0; this.duration = NaN; this.currentTime = 0; this.paused = true; this.ended = false; }
}

const elements = new Map();
const get = id => {
  if (!elements.has(id)) elements.set(id, new Element());
  return elements.get(id);
};
const audio = new Media();
elements.set('conversationAudio', audio);
get('conversationSpeed').value = '1';
let narrowScreen = false;
let resizeHandler;
const window = { addEventListener() {}, matchMedia() { return {get matches(){return narrowScreen},addEventListener(type,fn){if(type==='change')resizeHandler=fn}}; } };
const frames = new Map();
let nextFrame = 0;
const context = vm.createContext({
  window, document:{getElementById:get},
  requestAnimationFrame(fn) { frames.set(++nextFrame, fn); return nextFrame; },
  cancelAnimationFrame(id) { frames.delete(id); }
});
for (const file of ['app_data/conversations.js', 'conversations.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, file), 'utf8'), context, {filename:file});
}
const click = name => get(`conversation${name}`).emit('click');
const advance = time => { audio.currentTime = time; audio.emit('timeupdate'); };
function assertNavigation(scene) {
  const collection = window.CELAN_CONVERSATIONS.filter(item => item.categoryId === scene.categoryId);
  const index = collection.findIndex(item => item.id === scene.id);
  const previous = collection[index - 1], next = collection[index + 1];
  assert.equal(get('conversationPrevious').disabled, !previous);
  assert.equal(get('conversationPreviousTitle').textContent, previous?.title || 'First conversation');
  assert.equal(get('conversationNextLabel').textContent, next ? 'Next →' : 'All categories →');
  assert.equal(get('conversationNextTitle').textContent, next?.title || 'Choose another collection');
  assert.equal(get('conversationNext').getAttribute('aria-label'), next ? `Next conversation: ${next.title}` : 'All categories, choose another collection');
  assert.equal(get('conversationPicker').value, scene.id, 'visible navigation and the jump picker stay in sync');
}

(async () => {
  assert.equal(audio.src, null, 'the sample must not request audio on page load');
  assert.ok(get('conversationCollection').classList.contains('hidden'), 'categories are the entry point');
  const availableCategories = get('conversationCategories').querySelectorAll('[data-category]');
  assert.deepEqual(availableCategories.map(button => button.dataset.category), ['people-connection', 'everyday-needs', 'asking-help', 'plans-invitations', 'things-places', 'amounts-sharing', 'clarifying-correcting'], 'all seven integrated collections should be playable');
  assert.doesNotMatch(get('conversationCategories').innerHTML, /Start here|\d+ conversations|Not added yet/);
  assert.match(get('conversationCategories').innerHTML, /Explore collection/);
  availableCategories[0].emit('click');
  assert.equal(get('conversationCollectionTitle').textContent, 'People and connection');
  assert.equal(get('conversationSceneList').querySelectorAll('[data-scene]').length, 10);
  assert.equal(audio.src, null, 'opening a collection must not preload recordings');
  assertNavigation(window.CELAN_CONVERSATIONS[0]);
  click('Next');
  assert.equal(get('conversationTitle').textContent, 'My sister', 'Next works without opening the dropdown');
  assert.equal(audio.src, null, 'navigation must not autoplay the next recording');
  assertNavigation(window.CELAN_CONVERSATIONS[1]);
  click('Previous');
  assert.equal(get('conversationTitle').textContent, 'Your name');
  assertNavigation(window.CELAN_CONVERSATIONS[0]);
  const buttons = get('conversationTranscript').querySelectorAll('[data-turn]');
  buttons[1].emit('click');
  assert.equal(audio.currentTime, 2.67, 'selecting an unloaded turn must preserve its seek through metadata loading');
  assert.equal(audio.paused, false);
  assert.equal(buttons[1].getAttribute('aria-current'), 'true');
  advance(6);
  assert.equal(buttons[2].getAttribute('aria-current'), 'true', 'highlight follows audio, not the last clicked line');
  click('Replay');
  assert.equal(audio.currentTime, 5.25);
  advance(8.8);
  assert.equal(audio.paused, true, 'replaying one line stops before the following turn');
  assert.ok(audio.currentTime < 8.77);
  assert.equal(buttons[2].getAttribute('aria-current'), 'true');
  buttons[1].emit('click');
  click('Loop');
  advance(5.26);
  assert.equal(audio.currentTime, 2.67, 'loop returns to the selected turn');
  assert.equal(audio.paused, false);
  get('conversationSeek').value = '9';
  get('conversationSeek').emit('input');
  audio.ended = true;
  audio.paused = true;
  audio.emit('ended');
  assert.equal(audio.currentTime, 8.77, 'seeking updates the loop target, including the last line');
  assert.equal(audio.paused, false, 'the final turn loops even when the media ends before its nominal timestamp');
  window.CelanConversations.pause();
  audio.ended = true;
  audio.emit('ended');
  assert.equal(audio.paused, true, 'a queued end event must not restart a loop after a user or navigation pause');
  click('Play');
  click('Loop');
  assert.equal(get('conversationLoop').getAttribute('aria-pressed'), 'false');
  click('English');
  assert.ok(get('conversationTranscript').classList.contains('is-english-hidden'));
  assert.equal(audio.paused, false, 'translation visibility must not interrupt audio');
  click('English');
  assert.equal(get('conversationEnglish').textContent, 'Hide English');
  get('conversationSpeed').value = '0.8';
  get('conversationSpeed').emit('change');
  assert.equal(audio.playbackRate, .8);
  window.CelanConversations.pause();
  assert.equal(audio.paused, true);
  assert.equal(frames.size, 0, 'hidden playback must not leave an animation loop running');
  audio.emit('error');
  assert.match(get('conversationStatus').textContent, /unavailable/);
  assert.equal(audio.src, null, 'a failed source must be reset for retry');
  window.CELAN_AUDIO_BASE = '/custom/audio/';
  click('Play');
  assert.equal(audio.src, '/custom/audio/conversations/volume_01/scene_01_take_01.mp3');
  assert.equal(get('conversationStatus').textContent, '');
  assert.equal(audio.playbackRate, .8, 'speed survives source retry');
  window.CelanConversations.pause();
  audio.failure = new Error('Unsupported media');
  click('Play');
  await new Promise(setImmediate);
  assert.match(get('conversationStatus').textContent, /could not play/);
  audio.failure = null;
  click('Loop');
  const peopleScenes = window.CELAN_CONVERSATIONS.filter(scene => scene.categoryId === 'people-connection');
  for (const [index, scene] of peopleScenes.entries()) {
    get('conversationSceneList').querySelectorAll('[data-scene]')[index].emit('click');
    assert.equal(audio.paused, true, 'changing scenes stops the previous recording');
    assert.equal(audio.src, null, 'changing scenes leaves the next recording unloaded until Play');
    assert.equal(get('conversationLoop').getAttribute('aria-pressed'), 'false', 'a loop cannot carry into another recording');
    assert.equal(get('conversationTitle').textContent, scene.title);
    assertNavigation(scene);
    assert.ok(get('conversationGoal').innerHTML.includes(scene.goal));
    assert.equal(get('conversationTranscript').querySelectorAll('[data-turn]').length, scene.turns.length);
    click('Play');
    assert.ok(audio.src.endsWith(scene.audioPath), 'each transcript must play its own recording');
    assert.equal(audio.playbackRate, .8, 'the learner pace survives scene changes');
  }
  click('Previous');
  assert.equal(get('conversationTitle').textContent, peopleScenes.at(-2).title);
  get('conversationPicker').value = window.CELAN_CONVERSATIONS[2].id;
  get('conversationPicker').emit('change');
  assert.equal(get('conversationTitle').textContent, 'The teacher', 'the narrow-screen picker selects the same scenes as the sidebar');
  click('Play');
  click('CategoriesBack');
  assert.equal(audio.paused, true, 'returning to categories stops the recording');
  assert.equal(frames.size, 0);
  assert.ok(get('conversationCollection').classList.contains('hidden'));
  assert.equal(get('conversationCategories').classList.contains('hidden'), false);
  assert.ok(availableCategories[0].focused, 'keyboard focus returns to the available collection');
  availableCategories[0].emit('click');
  for (let i=0;i<peopleScenes.length;i++) click('Next');
  assert.ok(get('conversationCollection').classList.contains('hidden'), 'the last Next returns to categories');
  for (const categoryId of ['everyday-needs', 'asking-help', 'plans-invitations', 'things-places', 'amounts-sharing', 'clarifying-correcting']) {
   availableCategories.find(button => button.dataset.category === categoryId).emit('click');
   const collectionScenes = window.CELAN_CONVERSATIONS.filter(scene => scene.categoryId === categoryId);
   assert.ok(collectionScenes.length >= 10, 'every collection has at least ten distinct scenes');
   const category = window.CELAN_CONVERSATION_CATEGORIES.find(category => category.id === categoryId);
   assert.equal(get('conversationCollectionTitle').textContent, category.title);
   assert.equal(get('conversationSceneList').querySelectorAll('[data-scene]').length, collectionScenes.length);
   for (const [index, scene] of collectionScenes.entries()) {
    get('conversationSceneList').querySelectorAll('[data-scene]')[index].emit('click');
    assert.equal(audio.src, null, 'new scenes stay unloaded until playback');
    assert.equal(audio.paused, true);
    assert.equal(get('conversationTitle').textContent, scene.title);
    assertNavigation(scene);
    assert.equal(get('conversationTranscript').querySelectorAll('[data-turn]').length, scene.turns.length);
    for (const speaker of new Set(scene.turns.map(turn => turn.speaker))) {
      assert.ok(get('conversationSpeakers').innerHTML.includes(speaker), 'each recording has its own speaker legend');
    }
    const lastTurn = scene.turns.at(-1);
    get('conversationTranscript').querySelectorAll('[data-turn]').at(-1).emit('click');
    assert.ok(audio.src.endsWith(scene.audioPath));
    assert.equal(audio.currentTime, lastTurn.start, 'each new scene can seek before loading metadata');
    assert.equal(audio.playbackRate, .8);
    for (const [turnIndex, turn] of scene.turns.entries()) {
      advance(Math.min(turn.start + .01, turn.end - .001));
      assert.equal(get('conversationTranscript').querySelectorAll('[data-turn]')[turnIndex].getAttribute('aria-current'), 'true', 'highlight follows every speaker, including three-person scenes');
      assert.ok(get('conversationPosition').textContent.startsWith(`${turn.speaker} ·`));
    }
    get('conversationTranscript').querySelectorAll('[data-turn]')[0].emit('click');
    click('Replay');
    advance(scene.turns[0].end + .01);
    assert.equal(audio.paused, true, 'line replay stops before the next speaker in each new recording');
    assert.ok(audio.currentTime < scene.turns[0].end);
   }
   get('conversationPicker').value = collectionScenes[0].id;
   get('conversationPicker').emit('change');
   assert.equal(get('conversationTitle').textContent, collectionScenes[0].title);
   for (let i=0;i<collectionScenes.length;i++) click('Next');
   assert.ok(get('conversationCollection').classList.contains('hidden'), 'each collection returns to the category page after its last scene');
  }
  availableCategories[0].emit('click');
  assert.equal(get('conversationTitle').textContent, 'Your name', 'switching collections restores the correct first scene');
  assert.equal(audio.src, null);
  narrowScreen = true;
  resizeHandler();
  availableCategories[0].emit('click');
  assert.equal(get('conversationContext').open, false, 'phone entry starts with background notes collapsed');
  assert.equal(get('conversationPlaybackOptions').open, false, 'phone entry starts with compact playback');
  assert.equal(get('conversationTranscriptHelp').beforeSibling, get('conversationPlayer'), 'phone playback sits before the dialogue in keyboard and reading order');
  assert.ok(get('conversationTitle').scrolls, 'phone entry scrolls directly to the conversation');
  assert.equal(get('conversationTitle').scrollOptions.block, 'start');
  assert.equal(get('conversationBrowseToggle').getAttribute('aria-expanded'), 'false');
  click('BrowseToggle');
  assert.equal(get('conversationCollection').classList.contains('is-browsing'), true);
  assert.equal(get('conversationBrowseToggle').getAttribute('aria-expanded'), 'true');
  assert.ok(get('conversationPicker').focused, 'Browse reveals and focuses the jump picker');
  click('Play');
  get('conversationPicker').value = window.CELAN_CONVERSATIONS[1].id;
  get('conversationPicker').emit('change');
  assert.equal(get('conversationTitle').textContent, 'My sister');
  assert.equal(audio.paused, true);
  assert.equal(audio.src, null);
  assert.equal(get('conversationCollection').classList.contains('is-browsing'), false, 'choosing a conversation returns to reading');
  assert.equal(get('conversationBrowseToggle').getAttribute('aria-expanded'), 'false');
  assertNavigation(window.CELAN_CONVERSATIONS[1]);
  narrowScreen = false;
  resizeHandler();
  assert.equal(get('conversationContext').open, true, 'desktop keeps the background visible');
  assert.equal(get('conversationPlaybackOptions').open, true, 'desktop keeps playback tools visible');
  assert.equal(get('conversationNavigation').beforeSibling, get('conversationPlayer'), 'desktop restores the player below the dialogue');
  click('CategoriesBack');
  assert.equal(get('conversationFeatureTitle').textContent,'The wrong door');
  click('FeaturePlay');
  assert.equal(get('conversationPicker').value,'volume-02-scene-06');
  assert.equal(audio.paused,false);
  click('CategoriesBack');
  assert.ok(audio.paused);
  click('FeatureNext');
  assert.notEqual(get('conversationFeatureTitle').textContent,'The wrong door');
  click('FeaturePlay');
  assert.equal(get('conversationTitle').textContent,get('conversationFeatureTitle').textContent);
  click('CategoriesBack');
  click('Shuffle');
  assert.ok(window.CELAN_CONVERSATIONS.some(item=>item.id===get('conversationPicker').value));
  assert.equal(audio.paused,false);
  click('CategoriesBack');
  console.log('PASS: seven collections, all scene/audio pairs, speaker legends and turn highlighting, cross-collection navigation, lazy loading, seeks, replay, loops, pace, English visibility, and error recovery.');
})().catch(error => { console.error(error); process.exitCode = 1; });
