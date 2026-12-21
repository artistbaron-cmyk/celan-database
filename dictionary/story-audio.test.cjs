const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f));
const base='../audio/stories/raft/chapter-01/';
const elements=new Map(),audios=[];
function get(id){
 if(!elements.has(id))elements.set(id,{classList:{remove(){},add(){},toggle(){}},setAttribute(){},addEventListener(k,fn){this[k]=fn}});
 return elements.get(id);
}
const ctx=vm.createContext({document:{getElementById:get},window:{addEventListener(){}},audioBase:'../audio',audioPlayer:null,resetAudioButton(){},
 Audio:class {constructor(src){this.src=src;audios.push(this)}play(){this.paused=false;return Promise.resolve()}pause(){this.paused=true}}});
vm.runInContext(read('app_data/raft_story.js')+';this.source=raftStory[0].lines;',ctx);
vm.runInContext(read('story-audio.js').toString(),ctx);
const player=ctx.window.raftPlayer;
const {takes}=JSON.parse(read(base+'manifest.json'));
assert.equal(new Set(takes.map(t=>t.generation_id)).size,53);
assert.equal(new Set(takes.map(t=>t.sha256)).size,53);
assert(read(base+'dock.wav').length>10000);
const all=player.chapter.flatMap(p=>[...p.celan,...p.english]);
assert.equal(all.length,takes.length);
player.chapter.forEach((p,i)=>{
 for(const [j,language] of ['celan','english'].entries()){
  assert.equal(p[language].map(c=>c.text).join(' '),ctx.source[i][j]);
 }
});
for(const [i,cue] of all.entries()){
 const t=takes[i];
 assert.equal(cue.id,t.id);
 assert.equal(cue.text,t.text);
 const copy=t.text.replaceAll('"','').trim();
 const expected=cue.language==='celan'?copy.replace(/,$/,'.').replace(/\bI\b/g,'-ee').replaceAll('x','ks'):copy;
 if(/^celan-1-[1-4]$/.test(t.id)) assert.equal(t.prompt,expected);
 if(t.id==='celan-6-4'){
  assert.equal(t.prompt,'[playful] '+expected.replace('jelkor','zhehl-kohr'));
 } else assert.equal(t.prompt.replace(/^\[.*?\] /,''),expected);
 assert.equal(require('node:crypto').createHash('sha256').update(read(base+t.id+'.mp3')).digest('hex'),t.sha256);
}
player.show(0);
const play=get('storyPlay'),track=get('storyTrack'),sound=get('storySound'),seek=get('storySeek');
play.click();
const a=audios[0];
assert.equal(a.src,base+'celan-1-1.mp3?v=2');
const stale=a.onended;
play.click();stale();assert(a.paused);
play.click();a.onended();assert.equal(a.src,base+'celan-1-2.mp3?v=2');
get('storySpeed').click();assert.equal(a.playbackRate,.8);
get('storyRepeat').click();assert.equal(a.src,base+'celan-1-2.mp3?v=2');
sound.checked=true;sound.change();assert(!audios[1].paused);
seek.value=4;seek.change();assert.equal(a.src,base+'celan-2-1.mp3?v=2');
track.value='english';track.change();assert.equal(a.src,base+'english-2-1.mp3?v=2');
player.show(1);assert(a.paused&&audios[1].paused&&get('storyPlayer').hidden);
for(const lang of ['celan','english','both']){
 track.value=lang;player.show(0);play.click();
 for(const cue of all.filter(c=>lang==='both'||c.language===lang)){
  assert.equal(a.src,base+cue.id+'.mp3?v=2');a.onended();
 }
 assert.equal(get('storyPlaying').textContent,'Chapter complete');
 assert(a.paused&&audios[1].paused);
}
play.click();a.onerror();assert.match(play.textContent,/Retry/);
console.log('PASS 53 recorded lines, source alignment, pronunciation copy, playback modes, seek, pause, replay, speed, ambience and error recovery');
