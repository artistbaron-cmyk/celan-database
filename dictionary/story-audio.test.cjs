const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f));
const base='../audio/stories/raft/chapter-01/';
const elements=new Map(),audios=[];
function get(id){
 if(!elements.has(id))elements.set(id,{classList:{remove(){},add(){},toggle(){}},setAttribute(){},addEventListener(k,fn){this[k]=fn}});
 return elements.get(id);
}
const ctx=vm.createContext({document:{getElementById:get},window:{addEventListener(){}},audioBase:'../audio',audioPlayer:null,resetAudioButton(){},
 Audio:class {constructor(src){this.src=src;audios.push(this)}getAttribute(k){return this[k]}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}});
vm.runInContext(read('app_data/raft_story.js')+';this.source=raftStory;',ctx);
vm.runInContext(read('story-audio.js').toString(),ctx);
const player=ctx.window.raftPlayer;
const {takes,tracks}=JSON.parse(read(base+'manifest.json'));
assert.equal(new Set(takes.map(t=>t.generation_id)).size,53);
assert.equal(new Set(takes.map(t=>t.sha256)).size,53);
assert(read(base+'dock.wav').length>10000);
const chapter=player.chapters[0].passages;
const all=chapter.flatMap(p=>[...p.celan,...p.english]);
assert.equal(all.length,takes.length);
chapter.forEach((p,i)=>{
 for(const [j,language] of ['celan','english'].entries()){
  assert.equal(p[language].map(c=>c.text).join(' '),ctx.source[0].lines[i][j]);
 }
});
for(const [i,cue] of all.entries()){
 const t=takes[i];
 assert.equal(cue.id,t.id);
 assert.equal(cue.text,t.text);
 const copy=t.text.replaceAll('"','').trim();
 const expected=cue.language==='celan'?copy.replace(/,$/,'.').replace(/\bI\b/g,'-ee').replaceAll('x','ks'):copy;
 const spoken=expected.replace('jelkor','zhehl-kohr').replace('tha-aen Nara.','thah-aen Nara.');
 if(t.role==='Dalen'||t.voice==='Braon')assert.equal(t.prompt,spoken);
 else assert.equal(t.prompt.replace(/^\[.*?\] /,''),spoken);
 if(t.role==='Dalen')assert.equal(t.voice_id,'bIHbv24MWmeRgasZH58o');
 assert.equal(require('node:crypto').createHash('sha256').update(read(base+t.id+'.mp3')).digest('hex'),t.sha256);
}
player.show(0);
const play=get('storyPlay'),track=get('storyTrack'),sound=get('storySound'),seek=get('storySeek');
play.click();
const a=audios[0];
assert.equal(a.src,base+'celan.m4a?v=3');
const stale=a.onended;
a.currentTime=2;
play.click();stale();assert(a.paused);
play.click();assert.equal(a.currentTime,2);
a.currentTime=4.5;a.ontimeupdate();assert.equal(seek.value,1);
get('storySpeed').click();assert.equal(a.playbackRate,.8);
get('storyRepeat').click();assert.equal(a.currentTime,4.24);
sound.checked=true;sound.change();assert(!audios[1].paused);
seek.value=4;seek.change();assert.equal(a.currentTime,14.61);
track.value='english';track.change();assert.equal(a.currentTime,9.35);
player.show(1);assert(a.paused&&audios[1].paused&&!get('storyPlayer').hidden&&get('storySoundOption').hidden);
play.click();assert.equal(a.src,'../audio/stories/raft/chapter-02/english.m4a?v=3');assert(audios[1].paused);
player.show(2);assert(a.paused&&!get('storyPlayer').hidden);
player.show(5);assert(a.paused&&get('storyPlayer').hidden);
for(const lang of ['celan','english','both']){
 const cues=all.filter(c=>lang==='both'||c.language===lang);
 const {starts,sha256}=tracks[lang];
 assert.equal(starts.length,cues.length);
 assert.equal(require('node:crypto').createHash('sha256').update(read(base+lang+'.m4a')).digest('hex'),sha256);
 track.value=lang;player.show(0);play.click();
 assert.equal(a.currentTime,0);
 for(const [i,cue] of cues.entries()){
  assert.equal(a.src,base+lang+'.m4a?v=3');
  if(i)assert(starts[i]>starts[i-1]);
  a.currentTime=starts[i];a.ontimeupdate();
  assert.equal(seek.value,i);
  assert(get('storyPlaying').textContent.startsWith(cue.language==='celan'?'Celan':'English'));
 }
 a.onended();
 assert.equal(a.src,'../audio/stories/raft/chapter-02/'+lang+'.m4a?v=3');
 assert(!a.paused&&audios[1].paused);
}
player.show(0);play.click();assert.equal(a.currentTime,0);a.onerror();assert.match(play.textContent,/Retry/);

const {createHash} = require('node:crypto');
const hash = data => createHash('sha256').update(data).digest('hex');
const expectedSizes = [53, 51, 42, 43, 39];
for (let index = 1; index < expectedSizes.length; index++) {
  const folder = '../audio/stories/raft/chapter-' + String(index + 1).padStart(2, '0') + '/';
  const chapter = player.chapters[index];
  const allCues = chapter.passages.flatMap(passage => [...passage.celan, ...passage.english]);
  const manifest = JSON.parse(read(folder + 'manifest.json'));
  assert.equal(allCues.length, expectedSizes[index]);
  assert.equal(allCues.length, manifest.takes.length);
  chapter.passages.forEach((passage, i) => {
    assert.equal(passage.celan.map(cue => cue.text).join(' '), ctx.source[index].lines[i][0]);
    assert.equal(passage.english.map(cue => cue.text).join(' '), ctx.source[index].lines[i][1]);
  });
  for (const [i, cue] of allCues.entries()) {
    const take = manifest.takes[i];
    assert.equal(take.id, cue.id);
    assert.equal(take.text, cue.text);
    assert.equal(hash(read(folder + take.id + '.mp3')), take.sha256);
  }
  if (index === 1) {
    assert.equal(manifest.takes.find(take => take.id === 'celan-3-2').prompt,
      'thah-kes Toren zor feleth an verdpel, ser tha-moraen Toren.');
    assert.match(manifest.takes.find(take => take.id === 'english-5-2').prompt, /Nara said\.$/);
  }
  if (index === 2) {
    assert.match(manifest.takes.find(take => take.id === 'celan-4-3').prompt, /ee-kah ksah-rehsh\.$/);
  }
  if (index === 4) {
    const opening = manifest.takes[0];
    assert.equal(opening.source.type, 'user-provided');
    assert.equal(opening.sha256, 'd8b1a1e67aa0b46da899a95c43ee01935ead42c0cc7db96fad0dee5905b467ed');
  }
  for (const language of ['celan', 'english', 'both']) {
    const cues = allCues.filter(cue => language === 'both' || cue.language === language);
    const recording = manifest.tracks[language];
    assert.deepEqual(Object.keys(recording.timestamps), Array.from(cues, cue => cue.id));
    assert.equal(hash(read(folder + recording.file)), recording.sha256);
    assert.equal(recording.starts.length, cues.length);
    track.value = language;
    player.show(index);
    play.click();
    assert.equal(a.src, folder + recording.file + '?v=3');
    assert.equal(a.currentTime, 0);
    for (const [i, time] of recording.starts.entries()) {
      a.currentTime = time;
      a.ontimeupdate();
      assert.equal(seek.value, i);
      assert.equal(get('storyPlaying').textContent, (cues[i].language === 'celan' ? 'Celan' : 'English') + ' · ' + (i + 1) + ' / ' + cues.length);
    }
    a.onended();
    if(index===4){
      assert.equal(get('storyPlaying').textContent,'Story complete');
      assert(a.paused);
    }else{
      assert.equal(a.src,'../audio/stories/raft/chapter-0'+(index+2)+'/'+language+'.m4a?v=3');
      assert(!a.paused);
    }
  }
}
player.show(0);
assert(!get('storySoundOption').hidden);
console.log('PASS 228 story cues across five chapters, continuous tracks, pronunciation, cast and playback controls');
