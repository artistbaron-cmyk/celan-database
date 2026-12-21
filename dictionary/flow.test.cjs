let mixSave;
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8');
let saved, player, toggle;
const root={addEventListener(k,fn){this[k]=fn}};
const ctx=vm.createContext({window:{},document:{getElementById:()=>root},
  Audio:class{constructor(src){this.src=src;player=this} play(){return Promise.resolve()} pause(){this.paused=true}},
  localStorage:{getItem(k){return k.startsWith('celan.mix.')?mixSave:k.endsWith('-english')?toggle:saved},setItem(k,v){if(k.startsWith('celan.mix.'))mixSave=v;else if(k.endsWith('-english'))toggle=v;else saved=v}}});
vm.runInContext(read('app_data/audio_catalog.js'),ctx);
vm.runInContext(read('word-pop-data.js'),ctx);
vm.runInContext(read('game-mix.js'),ctx);
const rows=vm.runInContext(read('script.js').split('function rowsToObjects')[0]+read('script.js').match(/function rowsToObjects[^]*?\n}/)[0]+';text=>rowsToObjects(parseCsv(text))',ctx);
vm.runInContext(read('flow.js').replace('window.CelanFlow=', 'globalThis.test={get levels(){return levels},get g(){return game},roles,readings,tileInfo};window.CelanFlow='),ctx);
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
for(const {parts} of test.readings.values()){
  const words=parts.join(' ').split(' ');
  const info=test.tileInfo({words});
  assert.equal(info.length,words.length);
  assert(info.every(w=>w.meaning&&w.id));
}
const sense=words=>test.tileInfo({words:words.split(' ')});
assert.equal(sense('tal ser fennildren an I')[1].id,'ser-s1');
assert.equal(sense('vanesh varadan ser Ya')[2].meaning,'with');
assert.notEqual(sense('vanesh varadan ser Ya')[2].id,'ser-s1');
assert.equal(sense('ra drenaen Ya dren reth phelvin')[4].meaning,'or');
assert.notEqual(sense('ra drenaen Ya dren reth phelvin')[4].id,'reth-s1');
const unique=new Set();
const tracks=JSON.parse(read('../audio/flow/english/manifest.json')).recordings.filter(r=>r.active);
assert.equal(tracks.length,100);
assert.equal(new Set(tracks.map(r=>r.generation_id)).size,100);
const played=new Set();
function checkNarration(card){
  assert.equal(player.src,card.narration);
  const track=tracks.find(r=>'../audio/flow/english/'+r.file===card.narration);
  assert.equal(track.text,card.english);
  assert.equal(track.direction,'[engaging, instructional]');
  assert.equal(track.entry_id,card.id);
  const audio=fs.readFileSync(__dirname+'/'+decodeURIComponent(card.narration));
  assert.ok(audio.length);
  assert.equal(require('node:crypto').createHash('sha256').update(audio).digest('hex'),track.sha256);
  played.add(track.entry_id);
  const prompt=player;
  tap('english');assert.ok(prompt.paused);
  assert.equal(player.src,card.narration);
}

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
  assert.deepEqual(new Set(test.g.cards),new Set(level.cards));
  for(const card of test.g.cards){
    assert.doesNotMatch(root.innerHTML,/flow-nicola.svg|fl-review|<details/);
    assert.ok(root.innerHTML.includes(card.english));
    checkNarration(card);
    card.words.forEach((_,i)=>tap('tile'+i));
    tap('check');assert.ok(root.innerHTML.includes(card.text));
    assert.equal(player.src,card.src);
    if(['PE-FAP1-0058','PE-PSAC1-0002'].includes(card.id)){
      assert.equal(card.src,'../audio/flow/celan/'+card.id+'.mp3');
      tap('slow');assert.equal(player.src,card.src);
    }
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
  assert.equal(test.g.result,3);assert.equal(test.g.points,625);assert.equal(test.g.longest,5);
  tap('home');
}
assert.equal(unique.size,50);
assert.equal(played.size,50);
assert.doesNotMatch(root.innerHTML,/Echo|data-flow="Build"|fl-modes/);
const reviewPage=read('flow-expansion-review.html');
for(const [i,level] of test.levels.entries()){
  tap('level'+i);
  assert.match(root.innerHTML,/Five new sentences/);
  tap('start');
  assert.equal(level.extra.length,5);
  assert.deepEqual(new Set(test.g.cards),new Set(level.extra));
  for(const card of test.g.cards){
    assert.ok(card.words.length>=4&&card.words.length<=7);
    assert.equal(card.order.length,card.words.length,card.text);
    for(const role of card.order)assert.ok(test.roles[role]);
    assert.ok(card.pattern.split(' → ').every(Boolean));
    assert.ok(root.innerHTML.includes(card.english));
    assert.ok(reviewPage.includes('src="'+card.src+'"'),card.id);
    assert.ok(reviewPage.includes(card.english)&&reviewPage.includes(card.text),card.text);
    checkNarration(card);
    assert.ok(reviewPage.includes('src="'+card.narration+'"'));
    assert.ok(fs.statSync(__dirname+'/'+decodeURIComponent(card.src)).size);
    if(card.id==='PE-UHEI1-0023'){
      tap('tile0');tap('tile3');tap('tile2');
      tap('hint');tap('hint');tap('hint');
      assert.deepEqual([...test.g.answer],[0,3,2,1]);
      tap('tile4');
    }else card.words.forEach((_,n)=>tap('tile'+n));
    tap('check');
    const reading=test.readings.get(card.words.join(' '));
    assert.ok(reading,card.text);
    assert.equal(reading.glosses.length,reading.parts.length);
    assert.ok(root.innerHTML.includes(reading.note));
    assert.equal(player.src,card.src);
    tap('slow');assert.equal(player.playbackRate,.75);
    unique.add(card.text);
    tap('next');
  }
  assert.equal(JSON.parse(saved)['Extra'+i],true);
  tap('home');
}
assert.equal(unique.size,100);
assert.equal(played.size,100);
assert.match(root.innerHTML,/100 \/ 100/);
tap('level5');tap('start');
assert.equal(test.g.cards.filter(c=>c.title===test.g.level.title).length,3);
assert.equal(new Set(test.g.cards).size,5);
for(const [i,card] of test.g.cards.entries()){
  assert.ok(root.innerHTML.includes(card.english));
  assert.equal(player.src,card.narration);
  assert.doesNotMatch(root.innerHTML,/data-flow="(play|slow)"/);
  if(i<2){
    tap('tile1');tap('tile0');
    card.words.slice(2).forEach((_,j)=>tap('tile'+(j+2)));
    if(i===0){tap('check');assert.equal(test.g.tries,1);assert.doesNotMatch(root.innerHTML,/fl-review/)}
    tap('hint');if(card.text.startsWith('ver '))assert.equal(player.src,'./flow-nicola.mp3');
    assert.match(root.innerHTML,/flow-nicola.svg\?v=2#thinking/);
    tap('hint');tap('hint');assert.equal(test.g.answer[0],0);
    const last=card.words.length-1;
    tap('tile'+last);assert.match(root.innerHTML,/#thinking-still/);
  }
  card.words.forEach((_,n)=>{if(!test.g.answer.includes(n))tap('tile'+n)});
  tap('check');assert.match(root.innerHTML,/fl-review/);
  tap('slow');assert.equal(player.playbackRate,.75);assert.equal(player.src,card.src);
  tap('next');
}
assert.equal(test.g.result,2);
assert.equal(JSON.parse(saved).Echo5,undefined);
assert.equal(JSON.parse(saved).Build5,3);
tap('home');tap('level0');tap('start');
test.g.card.words.forEach((_,n)=>tap('tile'+n));tap('check');
const celan=player;
assert.equal(celan.src,test.g.card.src);
tap('english');assert.ok(celan.paused);assert.equal(player.src,test.g.card.narration);
const english=player;
tap('play');assert.ok(english.paused);assert.equal(player.src,celan.src);
tap('home');tap('level0');tap('autoEnglish');
assert.equal(toggle,'off');
const prior=player;tap('start');assert.equal(player,prior);
tap('english');assert.equal(player.src,test.g.card.narration);
api.activate(false);assert.ok(player.paused);
// Simulate a player who unlocked lesson 7 through Echo alone.
const oldScores=JSON.parse(saved);
delete oldScores.Build5;
saved=JSON.stringify({...oldScores,Echo5:2,Echo0:1});
const beforeReload=saved;
const lastStart=JSON.parse(mixSave).starts[0][0];
vm.runInContext(read('flow.js').replace('window.CelanFlow=', 'globalThis.current=()=>game;window.CelanFlow='),ctx);
ctx.window.CelanFlow.init(rows(read('app_data/dictionary_examples.csv')),rows(read('app_data/grammar_guide.csv')),r=>r.original_wording,ctx.window.CELAN_AUDIO_CATALOG,'../audio');
ctx.window.CelanFlow.activate(true);
assert.match(root.innerHTML,/level9"[^>]*>[^]*?★★★/);
tap('level0');assert.match(root.innerHTML,/English autoplay off/);tap('home');
assert.match(root.innerHTML,/level0"[^>]*>[^]*?★★★/);
assert.doesNotMatch(root.innerHTML,/level6" disabled|Echo/);
assert.match(root.innerHTML,/level5"[^>]*>[^]*?★★☆/);
assert.equal(saved,beforeReload);
const starts=new Set();
for(let i=0;i<5;i++){
  tap('level0');tap('start');
  const id=JSON.parse(mixSave).starts[0][0];
  if(!i)assert.notEqual(id,lastStart);
  starts.add(id);
  tap('home');
}
assert.equal(starts.size,5);
console.log('PASS Celan Flow recordings, lessons, sentence building, legacy scores, hints, retries and progress');
// Start a fresh round and simulate both Peek controls without a browser.
tap('level0');tap('start');
const round=ctx.current();
round.info.forEach((w,i)=>w.status=i===0?'Unseen':'Learning');
const look=i=>{tap('peek');tap('tile'+i);assert.equal(round.answer.length,0)};
look(0);assert.equal(round.free,2);assert(root.innerHTML.includes(round.info[0].meaning));
look(1);look(1);assert.equal(round.free,1);
look(2);assert.equal(round.free,0);assert.equal(round.penalty,0);
look(3);look(3);assert.equal(round.penalty,5);
round.card.words.forEach((_,i)=>tap('tile'+i));
tap('check');assert.equal(round.points,95);assert.equal(round.streak,0);
tap('next');assert.equal(round.free,2);
round.info[0].status='Mastered';
const tile={dataset:{flow:'tile0'},getBoundingClientRect:()=>({top:100,left:0,width:60})};
const tip={hidden:true,style:{},offsetHeight:30,offsetWidth:120};
const stub={focus(){}};
root.querySelector=s=>s==='.fl-float'?tip:stub;
root.querySelectorAll=()=>[];
let holdTimer;
ctx.setTimeout=fn=>{holdTimer=fn;return 1};
ctx.clearTimeout=()=>{holdTimer=null};
ctx.innerWidth=360;
const event={button:0,isPrimary:true,pointerId:1,detail:1,target:{closest:()=>tile}};
root.pointerdown(event);root.pointercancel(event);assert.equal(holdTimer,null);
root.pointerdown(event);holdTimer();assert(!tip.hidden);
root.pointerup(event);root.click(event);assert(tip.hidden);
assert.equal(round.answer.length,0);assert.equal(round.penalty,5);assert.equal(round.free,2);
tap('tile0');assert.equal(round.answer.length,1);
console.log('PASS Peek costs, hold/release, cancellation, tile placement and Clean Flow');
