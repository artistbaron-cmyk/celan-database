let mixSave;
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const nodes = new Map();
function node(){
  return {children:[],style:{setProperty(){}},classList:{add(){},remove(){},toggle(){}},
    append(b){this.children.push(b);b.remove=()=>{this.children=this.children.filter(x=>x!==b)}},
    querySelectorAll(sel){return this.children.filter(x=>x.className?.split(' ').includes(sel.slice(1)))},replaceChildren(){this.children=[]},focus(){},
    getBoundingClientRect(){return {top:1}},addEventListener(event,handler){this[event]=handler},
    querySelector:lookup};
}
function lookup(id){
  if(!nodes.has(id))nodes.set(id,node());
  return nodes.get(id);
}
const root=lookup('popView');
let player;
let saved,advance,now=0;
const context=vm.createContext({
  performance:{now:()=>now},window:{addEventListener(){}},document:{body:node(),getElementById:lookup,createElement:node},
  localStorage:{getItem:k=>k.startsWith('celan.mix.')?mixSave:saved,setItem(k,v){if(k.startsWith('celan.mix.'))mixSave=v;else saved=v}},
  Audio:class {constructor(){player=this}pause(){} play(){return Promise.resolve()}},
  matchMedia:()=>({matches:false}),setTimeout(fn){advance=fn},clearTimeout(){}
});
for(const file of ['app_data/audio_catalog.js','word-pop-data.js','game-mix.js','game-voice.js','word-pop.js'])vm.runInContext(read(file),context);
const {wordPopDecks:decks,CELAN_AUDIO_CATALOG:catalog,WordPop}=context.window;
const all=decks.flatMap(d=>d.words);
assert.equal(new Set(all.map(w=>w.word)).size,310);
const senses=read('app_data/dictionary_senses.csv');
for(const {id,word} of all){
  assert.ok(senses.includes(','+id+'\n')||senses.includes(','+id+'\r')||senses.trimEnd().endsWith(','+id),id);
  const clip=catalog.headwords[word.toLowerCase()].path;
  assert.ok(fs.statSync(path.join(__dirname,'../audio',decodeURIComponent(clip))).size>0);
}
const click=action=>root.click({target:{closest:()=>({dataset:{do:action}})}});
const promptText=()=>lookup('.wp-prompt').innerHTML;
const suns=()=>lookup('.wp-field').querySelectorAll('.wp-sun');
const modes=new Set();
function sunTarget(){
  assert.match(promptText(),/Sunburst.*Tap the matching word/);
  const hint=promptText().split('<strong>')[1].split('<')[0];
  const target=all.find(w=>w.hint===hint);
  assert.ok(target,hint);
  assert.equal(suns().length,3);
  assert.equal(new Set(suns().map(b=>b.textContent)).size,3);
  const right=suns().find(b=>b.textContent===target.word);
  assert.ok(right);
  assert.equal(player.src,'../audio/games/english/'+encodeURIComponent(target.id)+'.mp3');
  assert.equal(lookup('.wp-clock').textContent,'2.0s');
  assert.ok(lookup('.wp-freeze').disabled);
  return right;
}
function timeoutSun(right){
  const before=lookup('.wp-score').innerHTML.split('<span class="wp-clock"')[0];
  now+=2000;advance();
  right.onclick();
  assert.match(lookup('.wp-note').textContent,/Time’s up/);
  assert.equal(lookup('.wp-score').innerHTML,before);
  advance();
}
function pop(miss=false,onSun=timeoutSun){
  if(promptText().includes('Show word'))click('reveal');
  const reverse=promptText().includes('Reverse Pop');
  modes.add(promptText().split('wp-title">')[1].split('<')[0]);
  const hint=lookup('.wp-prompt').innerHTML.split('<strong>')[1].split('<')[0];
  const target=all.find(w=>(reverse?w.word:w.hint)===hint);
  if(reverse)assert.ok(player.src.endsWith(catalog.headwords[target.word.toLowerCase()].path));
  else assert.equal(player.src,'../audio/games/english/'+encodeURIComponent(target.id)+'.mp3');
  const choices=lookup('.wp-field').children.filter(b=>!b.disabled);
  const right=choices.filter(b=>b.textContent===(reverse?target.hint:target.word));
  assert.equal(right.length,1,hint);
  (miss?choices.find(b=>b!==right[0]):right[0]).onclick();
  assert.ok(player.src.endsWith(catalog.headwords[target.word.toLowerCase()].path));
  advance();
  if(suns().length && !suns()[0].disabled){
    const match=sunTarget();
    assert.notEqual(match.textContent,target.word);
    onSun(match);
  }
  return target.word;
}
WordPop.activate(true);
const openers=new Set();
for(let i=0;i<8;i++){
  click('play:0');
  openers.add(promptText());
  click('exit');
}
assert.equal(openers.size,8);
for(const [errors,expected] of [[5,0],[4,1],[2,2],[0,3]]){
  click('play:0');
  for(let i=0;i<10+errors;i++)pop(i<errors);
  assert.equal(JSON.parse(saved).stars[0],expected);
}
click('play:1');
pop();
now+=5000;
click('pause');
now+=30000;
click('pause');
assert.equal(lookup('.wp-clock').textContent,'7s');
const missedPrompt=lookup('.wp-prompt').innerHTML;
now+=7000;
advance();
assert.match(lookup('.wp-note').textContent,/Time’s up/);
assert.match(lookup('.wp-score').innerHTML,/0 streak.*100 pts/);
advance();
for(let i=0;i<8;i++)pop();
assert.equal(lookup('.wp-prompt').innerHTML,missedPrompt);
pop();
assert.equal(JSON.parse(saved).stars[1],2);
click('play:1');
for(let i=0;i<2;i++){now+=12000;advance();advance()}
assert.equal(lookup('[data-do=pause]').textContent,'Resume');
click('pause');
assert.equal(lookup('.wp-clock').textContent,'12s');
click('exit');
assert.equal(JSON.parse(saved).introduced[0].length,17);
// Start a fresh course so every round below is a first pass.
saved=undefined;
vm.runInContext(read('word-pop.js'),context);
context.window.WordPop.activate(true);
for(let i=0;i<10;i++){
  const seen=new Set();
  for(let j=0;j<5;j++){
    const r=5*i+j;
    click('play:'+r);
    const round=new Set(Array.from({length:10},()=>pop()));
    assert.equal(round.size,10);
    for(const w of round)seen.add(w);
    assert.equal(seen.size,[10,17,24,31,31][j]);
    assert.equal(JSON.parse(saved).stars[r],3);
  }
}
assert.deepEqual([...modes].sort(),['Double Pop','Listen Up','Pop the word for','Reverse Pop','Whirlwind']);
click('play:0');
click('freeze');
now+=2000;
click('pause');
now+=17000;
click('pause');
assert.equal(lookup('.wp-clock').textContent,'12s');
now+=3000;advance();
assert.equal(lookup('.wp-clock').textContent,'11s');
click('freeze');
assert.equal(lookup('.wp-freeze').disabled,true);
const earned=[pop(),pop()];
let match;
earned.push(pop(false,right=>{match=right}));
const doubled=!match;
if(doubled){
  assert.match(promptText(),/Double Pop/);
  pop(false,right=>{match=right});
}
assert.deepEqual(suns().map(b=>b.textContent).sort(),earned.sort());
now+=500;advance();
assert.equal(lookup('.wp-clock').textContent,'1.5s');
click('pause');
match.onclick();
assert.ok(!match.disabled);
now+=5000;click('pause');
assert.equal(lookup('.wp-clock').textContent,'1.5s');
match.onclick();
for(const b of suns()){assert.ok(b.disabled);b.onclick()}
assert.match(lookup('.wp-note').textContent,/^\+150/);
assert.match(lookup('.wp-score').innerHTML,doubled?/4 streak.*550 pts/:/3 streak.*450 pts/);
advance();
assert.equal(suns().length,0);
for(let i=doubled?4:3;i<10;i++)pop();
assert.equal(JSON.parse(saved).stars[0],3);
assert.match(root.innerHTML,/150 of your points/);
click('home');click('effects');click('narrator');
assert.equal(JSON.parse(saved).silent,true);
assert.equal(JSON.parse(saved).quiet,true);
click('narrator');
vm.runInContext(read('word-pop.js'),context);
context.window.WordPop.activate(true);
assert.match(root.innerHTML,/150 \/ 150/);
assert.match(root.innerHTML,/Mixed Pop/);
click('arcade');
pop();
pop(true);pop(true);pop(true);
assert.equal(JSON.parse(saved).high,100);
click('arcade');
let attempted=false;
for(let i=0;i<4;i++)pop(false,right=>{
  suns().find(b=>b!==right).onclick();
  right.onclick();
  assert.match(lookup('.wp-note').textContent,/No bonus/);
  assert.match(lookup('.wp-score').innerHTML,/♥♥♥.*(3 streak.*300 pts|4 streak.*400 pts)/);
  click('pause');advance();
  assert.match(promptText(),/Sunburst/);
  click('pause');
  assert.equal(suns().length,0);
  attempted=true;
});
assert.ok(attempted);
click('exit');
click('arcade');
const firstWave=new Set(Array.from({length:10},()=>pop()));
const secondWave=new Set(Array.from({length:10},()=>pop()));
assert.equal(firstWave.size,10);
assert.equal(secondWave.size,10);
assert.ok([...secondWave].filter(w=>!firstWave.has(w)).length>=6);
console.log('PASS: all recordings, 50 rounds, Sunburst, review mix, retries, stars, reload, Arcade');
