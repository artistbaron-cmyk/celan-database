const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
let saved, player, toggle;
const root={addEventListener(k,fn){this[k]=fn}};
const ctx=vm.createContext({window:{},document:{getElementById:()=>root},
  Audio:class{constructor(src){this.src=src;player=this} play(){return Promise.resolve()} pause(){this.paused=true}},
  localStorage:{getItem(k){return k.endsWith('-english')?toggle:saved},setItem(k,v){if(k.endsWith('-english'))toggle=v;else saved=v}}});
vm.runInContext(read('app_data/audio_catalog.js'),ctx);
const rows=vm.runInContext(read('script.js').split('function rowsToObjects')[0]+read('script.js').match(/function rowsToObjects[^]*?\n}/)[0]+';text=>rowsToObjects(parseCsv(text))',ctx);
vm.runInContext(read('flow.js').replace('window.CelanFlow=', 'globalThis.test={get levels(){return levels},get g(){return game},roles,readings};window.CelanFlow='),ctx);
const api=ctx.window.CelanFlow, test=ctx.test;
api.init(rows(read('app_data/dictionary_examples.csv')),rows(read('app_data/grammar_guide.csv')),r=>r.original_wording,ctx.window.CELAN_AUDIO_CATALOG,'../audio');
api.activate(true);
function tap(flow){
  assert.match(root.innerHTML,new RegExp('data-flow="'+flow+'"(?! disabled)'),flow);
  root.click({target:{closest:()=>({dataset:{flow}})}});
}
assert.match(root.innerHTML,/flow-nicola.svg\?v=2#welcome/);
assert.match(read('flow-nicola.svg'),/prefers-reduced-motion:no-preference/);
assert.match(root.innerHTML,/level1" disabled/);
const unique=new Set();
const tracks=JSON.parse(read('../audio/flow/english/manifest.json')).recordings.filter(r=>r.active);
assert.equal(tracks.length,50);
assert.equal(new Set(tracks.map(r=>r.generation_id)).size,50);
const played=new Set();
for(const [id,level] of test.levels.entries()){
  assert.ok(level.guide,level.title);
  assert.equal(level.cards.length,5);
  for(const card of level.cards){
    assert.ok(card,level.title);
    assert.ok(card.words.length>=4 && card.words.length<=7,card.text);
    assert.ok(card.pattern.split(' → ').every(Boolean),card.text);
    assert.equal(card.order.length,card.words.length,card.text);
    for(const letter of card.order)assert.ok(test.roles[letter]);
    assert.ok(fs.statSync(__dirname+'/'+decodeURIComponent(card.src)).size);
    unique.add(card.text);
  }
  tap('level'+id);tap('start');
  for(const card of level.cards){
    assert.doesNotMatch(root.innerHTML,/flow-nicola.svg|fl-review|<details/);
    assert.ok(root.innerHTML.includes(card.english));
    assert.equal(player.src,card.narration);
    const track=tracks.find(r=>'../audio/flow/english/'+r.file===card.narration);
    assert.equal(track.text,card.english);
    assert.equal(track.direction,'[engaging, instructional]');
    assert.ok(fs.statSync(__dirname+'/'+decodeURIComponent(card.narration)).size);
    played.add(track.entry_id);
    const prompt=player;
    tap('english');assert.ok(prompt.paused);
    assert.equal(player.src,card.narration);
    card.words.forEach((_,i)=>tap('tile'+i));
    tap('check');assert.ok(root.innerHTML.includes(card.text));
    assert.equal(player.src,card.src);
    assert.match(root.innerHTML,/flow-nicola.svg\?v=2#pleased/);
    const reading=test.readings.get(card.words.join(' '));
    assert.ok(reading,card.text);
    assert.equal(reading.parts.length,reading.glosses.length);
    assert.ok(reading.glosses.every(Boolean));
    assert.match(root.innerHTML,/fl-answer[^]*fl-review[^]*Grammar Guide[^]*data-flow="next"/);
    assert.doesNotMatch(root.innerHTML,/<details|<summary/);
    assert.ok(root.innerHTML.includes(reading.note));
    reading.parts.forEach((part,i)=>assert.ok(root.innerHTML.includes(`<dt>${part}</dt><dd>${reading.glosses[i]}</dd>`)));
    tap('next');
  }
  assert.match(root.innerHTML,/#proud/);
  assert.equal(test.g.result,3);
  tap('home');
}
assert.equal(unique.size,50);
assert.equal(played.size,50);
tap('Echo');tap('level5');tap('start');
for(const [i,card] of test.g.level.cards.entries()){
  assert.ok(root.innerHTML.includes(card.english));
  assert.equal(player.src,card.src);
  tap('english');assert.equal(player.src,card.narration);
  tap('slow');assert.equal(player.playbackRate,.75);assert.equal(player.src,card.src);
  if(i<2){
    tap('tile1');tap('tile0');
    card.words.slice(2).forEach((_,j)=>tap('tile'+(j+2)));
    if(i===0){tap('check');assert.equal(test.g.tries,1);assert.doesNotMatch(root.innerHTML,/fl-review/)}
    tap('hint');assert.equal(player.src,'./flow-nicola.mp3');
    assert.match(root.innerHTML,/flow-nicola.svg\?v=2#thinking/);
    tap('hint');tap('hint');assert.equal(test.g.answer[0],0);
    const last=card.words.length-1;
    tap('tile'+last);assert.match(root.innerHTML,/#thinking-still/);
  }
  card.words.forEach((_,n)=>{if(!test.g.answer.includes(n))tap('tile'+n)});
  tap('check');assert.match(root.innerHTML,/fl-review/);tap('next');
}
assert.equal(JSON.parse(saved).Echo5,2);
assert.equal(JSON.parse(saved).Build5,3);
tap('home');tap('level0');tap('start');
const celan=player;
assert.equal(celan.src,test.g.card.src);
tap('english');assert.ok(celan.paused);assert.equal(player.src,test.g.card.narration);
const english=player;
tap('play');assert.ok(english.paused);assert.equal(player.src,celan.src);
tap('home');tap('Build');tap('level0');tap('autoEnglish');
assert.equal(toggle,'off');
const prior=player;tap('start');assert.equal(player,prior);
tap('english');assert.equal(player.src,test.g.card.narration);
api.activate(false);assert.ok(player.paused);
const beforeReload=saved;
vm.runInContext(read('flow.js'),ctx);
ctx.window.CelanFlow.init(rows(read('app_data/dictionary_examples.csv')),rows(read('app_data/grammar_guide.csv')),r=>r.original_wording,ctx.window.CELAN_AUDIO_CATALOG,'../audio');
ctx.window.CelanFlow.activate(true);
assert.match(root.innerHTML,/level9"[^>]*>[^]*?★★★/);
tap('level0');assert.match(root.innerHTML,/English autoplay off/);tap('home');
tap('Echo');
assert.match(root.innerHTML,/level5"[^>]*>[^]*?★★☆/);
assert.equal(saved,beforeReload);
for(const [lesson,index,entry] of [[0,0,'PE-FAP1-0058'],[9,4,'PE-PSAC1-0002']]){
  tap('level'+lesson);tap('start');
  for(const card of test.levels[lesson].cards.slice(0,index)){
    card.words.forEach((_,n)=>tap('tile'+n));
    tap('check');tap('next');
  }
  const expected='../audio/flow/celan/'+entry+'.mp3';
  assert.equal(test.levels[lesson].cards[index].src,expected);
  assert.equal(player.src,expected);
  tap('slow');assert.equal(player.src,expected);
  tap('home');
}
console.log('PASS Celan Flow recordings, lessons, Build, Echo, hints, retries and progress');
