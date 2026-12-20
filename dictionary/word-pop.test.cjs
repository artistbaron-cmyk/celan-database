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
function pop(miss=false){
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
  if(suns().length){
    assert.equal(suns().length,3);
    now+=3000;advance();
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
pop();pop();
const third=promptText();
if(third.includes('Show word'))click('reveal');
const hint=promptText().split('<strong>')[1].split('<')[0];
const reverse=third.includes('Reverse Pop');
const findTarget=all.find(w=>(reverse?w.word:w.hint)===hint);
lookup('.wp-field').children.find(b=>b.textContent===(reverse?findTarget.hint:findTarget.word)).onclick();
advance();
const doubled=third.includes('Double Pop');
if(doubled){
  assert.equal(suns().length,0);
  assert.match(promptText(),/Double Pop/);
  const second=promptText().split('<strong>')[1].split('<')[0];
  const word=all.find(w=>w.hint===second).word;
  lookup('.wp-field').children.find(b=>b.textContent===word).onclick();
  advance();
}
assert.equal(suns().length,3);
click('pause');
suns()[0].onclick();
assert.ok(!suns()[0].disabled);
now+=5000;click('pause');
for(const b of suns()){b.onclick();b.onclick()}
assert.match(lookup('.wp-score').innerHTML,doubled?/4 streak.*550 pts/:/3 streak.*450 pts/);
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
const firstWave=new Set(Array.from({length:10},()=>pop()));
const secondWave=new Set(Array.from({length:10},()=>pop()));
assert.equal(firstWave.size,10);
assert.equal(secondWave.size,10);
assert.ok([...secondWave].filter(w=>!firstWave.has(w)).length>=6);
console.log('PASS: all recordings, 50 rounds, review mix, retries, stars, reload, Arcade');
