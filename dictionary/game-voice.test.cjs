const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
const played=[];
let audio;
const ctx=vm.createContext({
  window:{CELAN_AUDIO_BASE:'local/',CELAN_AUDIO_CATALOG:{headwords:{lun:{path:'lake.mp3'}}}},
  Audio:class{
    constructor(){audio=this;}
    play(){played.push(this.src);return Promise.resolve();}
    pause(){this.paused=true;}
  }
});
for(const file of ['game-voice.js','word-pop-data.js'])vm.runInContext(read(file),ctx);
const voice=ctx.window.createGameVoice();
const all=ctx.window.wordPopDecks.flatMap(d=>d.words);
const lake=all.find(w=>w.word==='Lun'),sun=all.find(w=>w.hint==='Sun');
voice.pair(lake,sun);
assert.equal(played.at(-1),'local/lake.mp3');
audio.onended();
assert.equal(played.at(-1),'local/games/english/'+sun.id+'.mp3');
assert.ok(voice.reading);
audio.onended();
assert.ok(!voice.reading);
voice.pair(lake,sun);
const old=audio.onended;
voice.pronounce(lake);
old();
assert.equal(played.at(-1),'local/lake.mp3');
assert.ok(!voice.reading);
voice.pair(lake,sun);
audio.onerror();
assert.equal(played.at(-1),'local/games/english/'+sun.id+'.mp3');
voice.stop();
assert.ok(audio.paused&&!voice.reading);
assert.equal(audio.onended,null);
console.log('PASS: Rush mismatch, stale playback, missing Celan audio, pause');
const {createHash}=require('node:crypto');
const recordings=JSON.parse(read('../audio/games/english/manifest.json')).recordings;
assert.equal(recordings.length,all.length);
assert.equal(new Set(recordings.map(x=>x.generation_id)).size,all.length);
for(const w of all){
  const clip=recordings.find(r=>r.id===w.id);
  assert.equal(clip.hint,w.hint);
  voice.prompt(w);
  assert.equal(decodeURIComponent(played.at(-1)),'local/games/english/'+clip.file);
  const bytes=fs.readFileSync(__dirname+'/../audio/games/english/'+clip.file);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),clip.sha256);
}
console.log('PASS: all 310 English recordings match their prompts and checksums');
