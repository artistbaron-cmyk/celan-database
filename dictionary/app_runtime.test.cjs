const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const elements=new Map();
function element(){
 const classes=new Set(),listeners={},attributes={};let markup='',queries=new Map();
 return {textContent:'',value:'',children:[],dataset:{},
  get innerHTML(){return markup},set innerHTML(value){markup=value;this.children=[];queries=new Map()},
  classList:{add(name){classes.add(name)},remove(name){classes.delete(name)},toggle(name,on=!classes.has(name)){if(on)classes.add(name);else classes.delete(name)},contains(name){return classes.has(name)}},
  append(...children){this.children.push(...children)},appendChild(child){this.children.push(child);return child},
  prepend(...children){this.children.unshift(...children)},replaceChildren(...children){this.children=[...children]},
  addEventListener(type,fn){(listeners[type]||=[]).push(fn)},emit(type,target=this){for(const fn of [...(listeners[type]||[])])fn({target,preventDefault(){}})},
  setAttribute(name,value){attributes[name]=value},getAttribute(name){return attributes[name]??null},
  contains(target){return this.children.some(child=>child===target||child.contains?.(target))||[...queries.values()].flat().some(child=>child===target||child.contains?.(target))},
  querySelector(selector){return this.querySelectorAll(selector)[0]||null},
  querySelectorAll(selector){
   if(!['[data-address]','[data-intent]','[data-person]','[data-reading]','[data-try-phrase]','[data-valley]','[data-valley-open]','[data-expression-moment]','[data-expression-open]','.audio-play'].includes(selector))return [];
   if(queries.has(selector))return queries.get(selector);
   const nodes=[];
   for(const [tag] of markup.matchAll(/<(?:button|article)\b[^>]*>/g)){
    if(selector==='.audio-play'?!/class="audio-play(?:\s|")/.test(tag):!tag.includes(selector.slice(1,-1)+'='))continue;
    const node=element();
    node.hidden=/\shidden\b/.test(tag);
    for(const [,name,encoded] of tag.matchAll(/([\w-]+)="([^"]*)"/g)){
     const value=encoded.replace(/&(amp|lt|gt|quot);/g,(_,entity)=>({amp:'&',lt:'<',gt:'>',quot:'"'}[entity]));
     node.setAttribute(name,value);
     if(name.startsWith('data-'))node.dataset[name.slice(5).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase())]=value;
    }
    nodes.push(node);
   }
   queries.set(selector,nodes);return nodes;
  },
  before(element){this.beforeSibling=element},scrollIntoView(){this.scrolls=(this.scrolls||0)+1},focus(){this.focused=true}};
}
const document={documentElement:{dataset:{}},getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,querySelector(selector){return selector==='.rules-detail-panel'?this.getElementById('grammarReadingPanel'):element()}};
let narrowScreen=false;
const window={EMBEDDED_DATA:null,location:null,addEventListener(){},matchMedia(){return {matches:narrowScreen}},requestAnimationFrame(fn){fn()}};
const playedAudio=[];
class TestAudio {
 constructor(){this.paused=true;this.listeners={};playedAudio.push(this)}
 addEventListener(type,fn){(this.listeners[type]||=[]).push(fn)}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}
const context=vm.createContext({console,window,document,setTimeout,clearTimeout,Audio:TestAudio});
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
 const filename=path.resolve(__dirname,src.split('?')[0]);
 vm.runInContext(fs.readFileSync(filename,'utf8'),context,{filename});
}
vm.runInContext('globalThis.appTest={state,findEnglishMatches,findBestLexiconMatch,renderDetail,renderRuleDetail,renderExpressionDetail,applyExpressionFilters,analyzeForgeTerm,buildPronunciation,displayUses,normalizeHeadword,setTheme,renderLessonStrip,renderCompanionStrip,applyRuleFilters,renderRuleSearchResults}',context);
(async()=>{
 const api=context.appTest;
 assert.equal(document.documentElement.dataset.theme,'light');
 api.setTheme('light');
 assert.equal(document.documentElement.dataset.theme,'light');
 assert.equal(elements.get('themeToggle').textContent,'☾ Dark');
 api.setTheme('dark');
 for(let i=0;i<100&&!api.state.groupedEntries.length;i++)await new Promise(resolve=>setTimeout(resolve,50));
 assert.equal(api.state.groupedEntries.length,1503);
 const story=id=>document.getElementById(id);
 assert.equal(api.state.activeView,'home');
 assert.deepEqual([...html.matchAll(/<button [^>]*id="(\w+)ViewBtn"/g)].slice(0,8).map(m=>m[1]),
   ['home','dictionary','rules','expressions','conversations','stories','games','forge']);
 const homeWords=new Set(),homeGames=new Set();
 for(let day=1;day<=18;day++){
   const slot=day%4;
   window.CelanHome.render(new Date(2026,11,day,[1,8,13,18][slot]));
   const greeting=story('homeGreeting').querySelectorAll('.audio-play');
   assert.equal(greeting[0].getAttribute('aria-label'),'Play '+['Zhilva','Nekvar','Kelithor','Tlosen'][slot]);
   const clips=story('homeWord').querySelectorAll('.audio-play');
   assert.equal(clips.length,2);
   for(const btn of [...greeting,...clips])assert.ok(fs.existsSync(path.join(__dirname,'../audio',decodeURIComponent(btn.dataset.audioPath))));
   homeWords.add(clips[0].dataset.audioPath);
   homeGames.add(story('homeGameName').textContent);
 }
 assert.equal(homeWords.size,18);
 assert.equal(homeGames.size,4);
 assert.equal(story('resumeLabel').textContent,'Start here');
 assert.match(story('homeStoryArt').innerHTML,/home-sky/);
 story('storiesViewBtn').emit('click');
 assert.equal(story('workspaceTitle').textContent,'Stories');
 assert.match(story('storyArt').innerHTML,/viewBox/);
 const chapters=story('storyContents').children.map(row=>row.children[0]);
 assert.equal(chapters.length,5);
 assert.equal(chapters[0].getAttribute('aria-current'),'step');
 assert.match(story('storyLines').innerHTML,/class="story-passage"><p class="story-celan" lang="x-celan">/);
 assert.match(story('storyLines').innerHTML,/>mahrwek<\/button>/);
 assert.match(story('storyLines').innerHTML,/The five friends climbed aboard/);
 let glossOpened=false;
 story('storyGloss').showModal=()=>{glossOpened=true};
 const checkStoryGloss=(surface, term, meaning)=>{
   glossOpened=false;
   story('storyLines').emit('click',{tagName:'BUTTON',textContent:surface});
   assert.ok(glossOpened);
   assert.equal(story('storyTerm').textContent,term);
   assert.match(story('storyMeanings').innerHTML,meaning);
 };
 checkStoryGloss('mahrwek','Mahrowek',/Tide/);
 story('storySave').emit('click');
 assert.match(story('storySaved').textContent,/1/);
 story('storySaved').emit('click');
 assert.equal(story('storyMeanings').children[0].textContent,'Mahrowek');
 story('storyMeanings').children[0].emit('click');
 story('storyImmersion').emit('click');
 assert.ok(story('storiesView').classList.contains('celan-only'));
 for(let i=0;i<5;i++){
   if(i)story('storyNext').emit('click');
   assert.equal(story('storyCount').textContent,(i+1)+' / 5');
   assert.equal(chapters.findIndex(button=>button.getAttribute('aria-current')==='step'),i);
   assert.equal(story('storyLines').innerHTML.match(/story-translation/g).length,40);
 }
 const book=story('storyLines').innerHTML;
 assert.equal(story('storyHeading').textContent,'Kinnshal an awekshara ser mahrpralor');
 assert.equal(story('raftEnglishTitle').textContent,'Dawn at the Spring-fed Canal and Dock');
 for(const {celanTitle,title} of vm.runInContext('raftStory.slice(1)',context)){
   assert.ok(book.includes('>'+celanTitle+'</h4><p>'+title+'</p>'));
 }
 assert.equal((book.match(/class="raft-chapter"/g)||[]).length,5);
 assert.equal(new Set([...book.matchAll(/id="(raft-\d+-cue-[^"]+)"/g)].map(m=>m[1])).size,228);
 assert.ok(story('storyNext').disabled);
 assert.match(story('storyLines').innerHTML,/the village gate/);
 assert.match(story('storyLines').innerHTML,/every friend went home/);
 checkStoryGloss('drenvorin','Drenvor',/Bowl/);
 checkStoryGloss('tha-kaxaraen','Kaxaraen',/open uncover/);
 checkStoryGloss('Yako-ka','Yako',/you two/i);
 story('storyParallel').emit('click');
 assert.ok(story('storiesView').classList.contains('parallel'));
 story('storyBook').emit('click');
 assert.ok(!story('storiesView').classList.contains('celan-only'));
 story('storyPrev').emit('click');
 assert.equal(story('raftCurrent').textContent,'4 · Feast');
 chapters[0].emit('click');
 assert.ok(story('storyPrev').disabled);
 chapters[1].emit('click');
 assert.equal(chapters[1].getAttribute('aria-current'),'step');
 assert.equal(story('raftCurrent').textContent,'2 · Forest');
 assert.match(story('storyLines').innerHTML,/<span class="story-word-with-punctuation"><button[^>]+>deni<\/button>,&quot;<\/span>/);
 assert.equal(story('storyPrevTitle').textContent,'Dawn at the Spring-fed Canal and Dock');
 assert.ok(story('raftHeading1').focused&&story('storiesView').scrolls);
 story('dictionaryViewBtn').emit('click');
 assert.ok(story('storiesView').classList.contains('hidden'));
 const acceptance=process.argv.includes('--acceptance-audit');
 if(acceptance||process.argv.includes('--review-audit')){
   const prompts=acceptance?require('../docs/celan_engine/acceptance-prompts.json'):
     require('../docs/celan_engine/review-prompts.json');
   const verifyDisplay=(input,ancestors,result)=>{
     const box=elements.get('forgeInput');
     const output=elements.get('forgeOutput');
     const escape=vm.runInContext('escapeMarkup',context);
     const [first,...steps]=[...ancestors,input];
     box.value=first;
     elements.get('forgeCultureSelect').emit('change');
     for(const step of steps){
       const button=output.querySelectorAll('[data-try-phrase]').find(node=>node.dataset.tryPhrase===step);
       assert.ok(button,'Missing follow-up control: '+step);
       button.emit('click');
     }
     const cards=output.querySelectorAll('[data-reading]');
     assert.equal(cards.length,result.choices.length,input);
     if(result.choices.length){
       for(const choice of result.choices)
         assert.ok(output.innerHTML.includes('<strong>'+escape(choice.text)+'</strong>'),input);
     }else{
       assert.deepEqual(output.querySelectorAll('[data-try-phrase]').map(node=>node.dataset.tryPhrase),
         Array.from(result.alternatives||[]),input);
       assert.ok(output.innerHTML.includes(escape(result.message)),input);
     }
     const audio=output.querySelectorAll('.audio-play').map(node=>node.dataset.audioPath);
     assert.ok(audio.length<=result.choices.filter(choice=>choice.source).length,input+' has unlicensed audio');
     return {cards:cards.length,initiallyVisible:cards.filter(card=>!card.hidden).length,audio};
   };
   const inspect=(input,ancestors)=>{
     const result=api.analyzeForgeTerm(input);
     const display=acceptance?verifyDisplay(input,ancestors,result):undefined;
     return {
       input,mode:result.mode,message:result.message,explanation:result.explanation,
       choices:result.choices.map(choice=>({
         text:choice.text,note:choice.note,intent:choice.intent,person:choice.person,
         source:choice.source?.entry_id,sourceGloss:acceptance?choice.source?.translation:undefined,
         rules:choice.rules,senseIds:choice.senseIds,
         meaning:choice.meaning,participants:choice.participants,possession:choice.possession,
         validation:context.validateCelanCandidate(choice)
       })),
       alternatives:result.alternatives||[],display
     };
   };
   const follow=(input,depth=0,ancestors=[])=>{
     const result=inspect(input,ancestors);
     if(ancestors.includes(input))return {...result,cycle:true};
     if(depth>=3)return {...result,truncated:result.alternatives.length>0};
     const path=[...ancestors,input];
     return {...result,followUps:result.alternatives.map(next=>follow(next,depth+1,path))};
   };
   const hash=require('node:crypto').createHash('sha256');
   for(const name of ['app_data/phrase_builder_content.js','script.js','app_data/embedded_data.js','app_data/conversations.js'])
     hash.update(fs.readFileSync(path.join(__dirname,name)));
   const report={engineHash:hash.digest('hex'),results:prompts.map(prompt=>({...prompt,...follow(prompt.input)}))};
   if(acceptance){
     console.log(JSON.stringify(report));
   }else{
     console.log(JSON.stringify(report,null,2));
   }
   return;
 }
 if(process.argv.includes('--transfer-audit')){
   // Capture learner-visible choices. Human review of meaning is separate.
   const prompts=require('../docs/celan_engine/transfer-prompts.json');
   const inspect=input=>{
     const {mode,message,explanation,choices,alternatives=[]}=api.analyzeForgeTerm(input);
     return {mode,message,explanation,alternatives,choices:choices.map(c=>({
       text:c.text,source:c.source?.entry_id,note:c.note,intent:c.intent,person:c.person
     }))};
   };
   const results=prompts.map(prompt=>{
     const response=inspect(prompt.input);
     const followUps=response.alternatives.map(input=>({input,...inspect(input)}));
     return {...prompt,...response,followUps};
   });
   console.log(JSON.stringify(results));
   return;
 }
 if(process.argv.includes('--everyday-audit')){
   const entries=api.state.groupedEntries;
   const examples=entries.flatMap(e=>Object.values(e.canonicalExamples).flat());
   const {analyze}=context.createCelanEngine({entries,examples,grammar:api.state.grammarRules,expressions:api.state.expressions,scenes:[]});
   const report=require('./phrase_everyday_audit.cjs')(api.analyzeForgeTerm,window.CELAN_CONVERSATIONS,analyze);
   console.log(JSON.stringify(report));
   return;
 }
 if(process.argv.includes('--clarification-audit')){
   const report=require('./phrase_clarification_audit.cjs')(api.analyzeForgeTerm,vm.runInContext('phraseKey',context));
   console.log(JSON.stringify(report));
   return;
 }
 for(const [term,pronunciation,search] of [
   ['Nevu','/neh-voo/','near'],['Arin','/ah-reen/','far'],
   ['Mbetu','/m-beh-too/','at least'],['Senu','/seh-noo/','at most']
 ]){
   const group=api.findBestLexiconMatch(term);
   assert.ok(group,term+' must be searchable');
   assert.equal(api.buildPronunciation(term),pronunciation);
   assert.ok(api.findEnglishMatches(group,search).length,term+' must match its English meaning');
   api.renderDetail(group);
   assert.match(elements.get('detailView').innerHTML,/class="sentence-example"/);
 }
 narrowScreen=true;
 api.renderDetail(api.findBestLexiconMatch('Dren'));
 assert.equal(elements.get('dictionaryView').classList.contains('mobile-detail-open'),true,'a mobile selection opens the word directly');
 assert.ok(elements.get('dictionaryDetailPanel').scrolls,'the selected word comes into view');
 elements.get('mobileResultsBack').emit('click');
 assert.equal(elements.get('dictionaryView').classList.contains('mobile-detail-open'),false,'the mobile back control restores results');
 narrowScreen=false;
 for(const id of ['GR-DQL1-0001','GR-DQL1-0002','GR-DQL1-0003']){
   const rule=api.state.grammarRules.find(rule=>rule.id===id);
   assert.ok(rule,'new grammar must load: '+id);
   api.renderRuleDetail(rule);
   assert.ok(elements.get('ruleDetailView').innerHTML.includes(rule.rule_name),'new grammar must render: '+id);
 }
 const dren=api.findBestLexiconMatch('Dren');
 assert.ok(dren);
 assert.ok(api.findEnglishMatches(dren,'water').length);
 api.renderDetail(api.findBestLexiconMatch('Belshara'));
 assert.match(elements.get('detailView').innerHTML,/class="sense-block word-type--noun"/);
 assert.match(elements.get('detailView').innerHTML,/class="sense-block word-type--modal"/);
 assert.ok(api.findBestLexiconMatch('Serilin'));
 assert.equal(api.findBestLexiconMatch('Thaar')?.term,'Thar');
 assert.equal(api.buildPronunciation('Aiv'),'/eyev/');
 assert.equal(api.buildPronunciation('Joreth'),'/zhor-eth/');
 assert.equal(api.buildPronunciation('Xar'),'/khahr/');
 assert.match(api.buildPronunciation('Jaixor',[]),/zh.*eye.*kh/);
 const gorm=api.findBestLexiconMatch('Gorm');
 api.renderDetail(gorm);
 assert.match(elements.get('detailView').innerHTML,/The farmer notices blight/);
 assert.match(elements.get('detailView').innerHTML,/aria-label="Play Gorm"/);
 assert.match(elements.get('detailView').innerHTML,/data-headword="Gormeth"/);
 assert.equal((elements.get('detailView').innerHTML.match(/class="sentence-example"/g)||[]).length,3);
 assert.doesNotMatch(elements.get('detailView').innerHTML,/<summary>Source<\/summary>|Literal gloss|Expansion example/);
 api.renderDetail(api.findBestLexiconMatch('I'));
 assert.match(elements.get('detailView').innerHTML,/aria-label="Play var I an dren\."/);
 api.renderDetail(api.findBestLexiconMatch('-en'));
 assert.match(elements.get('detailView').innerHTML,/aria-label="Play Li-Seren-en, var nor Varthas shenakar\?"/);
 api.renderDetail(api.findBestLexiconMatch('-in'));
 assert.match(elements.get('detailView').innerHTML,/aria-label="Play var shalor-in an shalor\."/);
 api.renderDetail(api.findBestLexiconMatch('-lin'));
 assert.match(elements.get('detailView').innerHTML,/aria-label="Play shalaen I eshlin\."/);
 const jekvarin=api.findBestLexiconMatch('Jekvarin');
 api.renderDetail(jekvarin);
 assert.match(elements.get('detailView').innerHTML,/<h3>Morphology<\/h3>/);
 assert.match(elements.get('detailView').innerHTML,/data-entry-template="built"/);
 assert.doesNotMatch(elements.get('detailView').innerHTML,/Root: JEK/);
 const grammar=api.state.grammarRules[0];
 api.renderRuleDetail(grammar);
 assert.ok(elements.get('ruleDetailView').innerHTML.length>100);
 const phoneticGuide=api.state.grammarRules.find(rule=>rule.id==='RG-PRONUNCIATION');
 assert.ok(phoneticGuide);
 api.renderRuleDetail(phoneticGuide);
 assert.match(elements.get('ruleDetailView').innerHTML,/X: KH or KS anywhere/);
 assert.match(elements.get('ruleDetailView').innerHTML,/AI and OA/);
 assert.match(elements.get('ruleDetailView').innerHTML,/MB, ND, and NK at the start/);
 // Grammar is a chapter index followed by a dedicated reading page on every screen.
 elements.get('rulesViewBtn').emit('click');
 const browser=document.getElementById('grammarBrowser');
 const reader=document.getElementById('grammarReader');
 assert.equal(browser.hidden,false);
 assert.equal(reader.hidden,true,'the landing page shows chapters without a second pane');
 const menu=elements.get('lessonStrip');
 const guidePhrase=document.getElementById('guidePhrase');
 const translation=document.getElementById('guideEnglish');
 const parts=['action','speaker','goal'].map(part=>Object.assign(element(),{dataset:{part}}));
 const glosses=['speaker','action','goal'].map(part=>Object.assign(element(),{dataset:{part}}));
 guidePhrase.querySelectorAll=()=>parts;
 translation.querySelectorAll=()=>glosses;
 assert.match(elements.get('guideListen').innerHTML,/PE-V1-0001/);
 for (const [index,expected] of [[1,/“ee/],[2,/destination/],[0,/“go/]]) {
   guidePhrase.emit('click',parts[index]);
   const words=elements.get('guideWords');
   const expectedWords=[['var'],['i'],['an','dren']][index];
   assert.deepEqual([...words.innerHTML.matchAll(/href="#word=([^"]+)"/g)].map(m=>m[1]),expectedWords);
   assert.deepEqual(words.querySelectorAll('.audio-play').map(b=>b.dataset.audioPath.match(/HW-(.*?)%20/)[1]),expectedWords);
   assert.match(document.getElementById('guideNote').textContent,expected);
   assert.deepEqual(parts.filter(p=>p.getAttribute('aria-pressed')==='true'),[parts[index]]);
   assert.deepEqual(glosses.filter(p=>p.classList.contains('matched')).map(p=>p.dataset.part),[parts[index].dataset.part]);
 }
 const allChapters=menu.innerHTML+elements.get('companionStrip').innerHTML;
 assert.equal((allChapters.match(/class="grammar-group"/g)||[]).length,9);
 for(const [,topic,jump] of allChapters.matchAll(/data-topic="([^"]+)" data-jump="([^"]+)"/g)){
   const target=api.state.grammarRules.find(rule=>rule.id===topic);
   assert.ok(target,topic);
   api.renderRuleDetail(target);
   assert.ok(elements.get('ruleDetailView').innerHTML.includes('id="grammar-'+jump+'"'),jump);
 }
 const lessonIds=[...menu.innerHTML.matchAll(/data-lesson-id="([^"]+)"/g)].map(match=>match[1]);
 assert.equal(lessonIds[0],'LESSON-MEANING','meaning is the first grammar chapter');
 const meaningButton=element();meaningButton.dataset.lessonId=lessonIds[0];
 menu.querySelectorAll=()=>[meaningButton];api.renderLessonStrip();menu.querySelectorAll=()=>[];
 meaningButton.emit('click');
 assert.equal(api.state.selectedRuleId,'GR-V1-0008','the chapter opens the expanded original principle');
 assert.equal(browser.hidden,true);assert.equal(reader.hidden,false);
 const meaningHtml=elements.get('ruleDetailView').innerHTML;
 assert.match(meaningHtml,/Relational and Poetic Focus/);
 assert.match(meaningHtml,/My friend is a strong man\./);
 assert.match(meaningHtml,/There is bread and water\./);
 assert.equal([...meaningHtml.matchAll(/<details class="guide-answer">/g)].length,4,'exercise explanations stay closed until requested');
 assert.match(meaningHtml,/data-headword="Ser"/,'learners can look up the words being taught');
 assert.match(meaningHtml,/href="#word=ser" data-headword="Ser">ser<\/a>/);
 assert.match(meaningHtml,/PE-ER2-0078[^"]+" aria-label="Play var ser an dren\."/);
 assert.match(meaningHtml,/PE-HLPS1-0011[^"]+" aria-label="Play dovkelaen I ser Ya\."/);
 const meaningRule=api.state.grammarRules.find(rule=>rule.id==='GR-V1-0008');
 assert.ok(meaningRule.searchText.includes('person they are joking with'),'exercise explanations are searchable');
 elements.get('grammarBack').emit('click');
 assert.equal(browser.hidden,false);assert.equal(reader.hidden,true);
 const lessonButton=element();lessonButton.dataset.lessonId=lessonIds[1];
 menu.querySelectorAll=()=>[lessonButton];api.renderLessonStrip();menu.querySelectorAll=()=>[];
 let restoredScroll;
 window.scrollX=0;window.scrollY=180;
 window.scrollTo=(x,y)=>{restoredScroll=[x,y];window.scrollX=x;window.scrollY=y};
 lessonButton.emit('click');
 assert.equal(browser.hidden,true,'the chapter list leaves the reading page');
 assert.equal(reader.hidden,false);
 assert.ok(reader.scrolls,'desktop selection opens the lesson at its beginning');
 assert.ok(elements.get('ruleDetailView').focused,'keyboard focus follows the selected lesson');
 assert.equal(api.state.grammarRules.find(rule=>rule.id===api.state.selectedRuleId).lessonId,lessonIds[1]);
 const followRelatedTopic=()=>{
  const current=api.state.grammarRules.find(rule=>rule.id===api.state.selectedRuleId);
  const overview=api.state.grammarRules.find(rule=>rule.id===current.lessonId);
  const relatedId=overview.childRuleIds.find(id=>id!==current.id);
  assert.ok(relatedId);
  const button=element();button.dataset.ruleId=relatedId;
  const detail=elements.get('ruleDetailView');
  const query=detail.querySelectorAll;
  detail.querySelectorAll=selector=>selector==='[data-rule-id]'?[button]:query.call(detail,selector);
  api.renderRuleDetail(current);detail.querySelectorAll=query;
  assert.ok(detail.innerHTML.includes(`data-rule-id="${relatedId}"`));
  button.emit('click');
  assert.equal(api.state.selectedRuleId,relatedId);
 };
 window.scrollY=800;followRelatedTopic();
 elements.get('grammarBack').emit('click');
 assert.equal(browser.hidden,false);assert.equal(reader.hidden,true);
 assert.deepEqual(restoredScroll,[0,180],'Back restores the index position after navigating within a lesson');
 assert.ok(browser.focused,'Back returns keyboard focus to the chapter index');
 narrowScreen=true;
 const companionMenu=elements.get('companionStrip');
 const companionId=companionMenu.innerHTML.match(/data-companion-id="([^"]+)"/)[1];
 const companionButton=element();companionButton.dataset.companionId=companionId;
 companionMenu.querySelectorAll=()=>[companionButton];api.renderCompanionStrip();companionMenu.querySelectorAll=()=>[];
 companionButton.emit('click');
 assert.equal(api.state.selectedRuleId,companionId);
 assert.equal(browser.hidden,true);assert.equal(reader.hidden,false);
 elements.get('grammarBack').emit('click');
 assert.equal(browser.hidden,false);assert.equal(reader.hidden,true);
 assert.equal(api.state.selectedRuleId,companionId,'returning to the index preserves the selected chapter');
 narrowScreen=false;
 const search=elements.get('ruleSearchInput');search.value=phoneticGuide.rule_name;
 api.applyRuleFilters();
 const result=element();result.dataset.ruleId=phoneticGuide.id;
 const results=elements.get('ruleSearchResults');
 results.querySelectorAll=()=>[result];api.renderRuleSearchResults();results.querySelectorAll=()=>[];
 assert.ok(results.innerHTML.includes(`data-rule-id="${phoneticGuide.id}"`));
 window.scrollY=120;result.emit('click');
 assert.equal(reader.hidden,false);assert.equal(browser.hidden,true);
 window.scrollY=700;followRelatedTopic();
 assert.equal(search.value,phoneticGuide.rule_name,'in-lesson navigation preserves the index search');
 elements.get('grammarBack').emit('click');
 assert.equal(search.value,phoneticGuide.rule_name);
 assert.equal(results.classList.contains('hidden'),false,'Back restores the filtered results');
 assert.deepEqual(restoredScroll,[0,120]);
 result.emit('click');elements.get('rulesViewBtn').emit('click');
 assert.equal(browser.hidden,false);assert.equal(reader.hidden,true,'opening Grammar Guide returns to its chapter index');
 search.value='';api.applyRuleFilters();
 api.renderRuleDetail(phoneticGuide);
 const guide=elements.get('ruleDetailView');
 assert.match(guide.innerHTML,/class="grammar-outline"/);
 assert.doesNotMatch(guide.innerHTML,/class="guide-contents"|Topics in /);
 const guideAudio=new Set(),guideLinks=new Set();
 for(const rule of api.state.grammarRules.filter(r=>r.id!=='LESSON-PRONUNCIATION')){
   api.renderRuleDetail(rule);
   for(const [,src] of guide.innerHTML.matchAll(/data-audio-path="([^"]+)"/g))guideAudio.add(src);
   for(const [,id] of guide.innerHTML.matchAll(/href="#word=([^"]+)"/g))guideLinks.add(decodeURIComponent(id));
   assert.ok(guide.innerHTML.includes('id="grammar-'+rule.id+'"'),rule.id);
   const ids=[...guide.innerHTML.matchAll(/id="grammar-([^"]+)"/g)].map(m=>m[1]);
   assert.equal(ids.length,new Set(ids).size,'chapter anchors must be unique');
   for(const [,key] of guide.innerHTML.matchAll(/data-jump="([^"]+)"/g))assert.ok(ids.includes(key),key);
 }
 for(const src of guideAudio)assert.ok(fs.existsSync(path.join(__dirname,'../audio',decodeURIComponent(src))),src);
 for(const id of guideLinks)assert.ok(api.state.groupedEntries.some(g=>g.id===id),id);
 assert.ok(guideAudio.size>200 && guideLinks.size>180);
 for(let i=1;i<=6;i++)assert.ok([...guideAudio].some(src=>src.includes('PE-SD1-000'+i)), 'Missing Serdel recording '+i);
 console.log('Guide coverage:',guideLinks.size,'Dictionary entries and',guideAudio.size,'local recordings');
 for(const [query,id] of [['ra','RG-QUESTIONS-COMMANDS'],['word order','RG-VSO'],['pronounce X','RG-PRONUNCIATION'],['plural','GR-V2-0001']]){
   search.value=query;api.applyRuleFilters();
   assert.equal(api.state.filteredRules[0].id,id,query);
 }
 const jump=document.getElementById('grammarJump');
 jump.value='RG-PRONUNCIATION-2';
 jump.emit('change');
 assert.ok(document.getElementById('grammar-RG-PRONUNCIATION-2').scrolls);
 search.value='';api.applyRuleFilters();
 // Browse a situation, listen from a card, and open context without losing the grid.
 const expressionList=elements.get('expressionResultList');
 const dialog=elements.get('expressionDialog');
 dialog.showModal=()=>{dialog.open=true};dialog.close=()=>{if(dialog.open){dialog.open=false;dialog.emit('close')}};
 const chooseMoment=id=>elements.get('expressionMoments').querySelectorAll('[data-expression-moment]').find(button=>button.dataset.expressionMoment===id).emit('click');
 elements.get('expressionReset').emit('click');
 assert.equal(expressionList.children.length,12,'the phrasebook starts with a small batch');
 const firstCard=expressionList.children[0];
 const featured=elements.get('phraseLine');
 const initialPhrase=featured.innerHTML;
 assert.match(initialPhrase,/Lia'ka!/);
 const scenes=new Set();
 for(let i=0;i<10;i++){
   scenes.add(featured.innerHTML);
   featured.querySelectorAll('.audio-play')[0].emit('click');
   assert.equal(playedAudio.at(-1).paused,false);
   elements.get('phraseNext').emit('click');
   assert.equal(playedAudio.at(-1).paused,true);
 }
 assert.equal(scenes.size,10);
 assert.equal(featured.innerHTML,initialPhrase);
 assert.equal(expressionList.children[0],firstCard);
 assert.match(firstCard.innerHTML,/Zhilva/,'a common hello leads the phrasebook');
 firstCard.querySelectorAll('.audio-play')[0].emit('click');
 assert.equal(playedAudio.at(-1).paused,false,'the card plays without opening a detail view');
 assert.equal(dialog.open,undefined);
 firstCard.querySelectorAll('[data-expression-open]')[0].emit('click');
 assert.equal(dialog.open,true);
 assert.match(elements.get('expressionDetailView').innerHTML,/Zhilva/);
 elements.get('expressionDetailView').querySelectorAll('.audio-play')[0].emit('click');
 elements.get('expressionClose').emit('click');
 assert.equal(dialog.open,false);
 assert.equal(playedAudio.at(-1).paused,true,'closing context stops audio started inside it');
 elements.get('expressionLoadMore').emit('click');
 assert.equal(expressionList.children.length,24);
 assert.equal(expressionList.children[0],firstCard,'loading another batch preserves existing card controls');
 chooseMoment('hello');
 assert.ok(api.state.filteredExpressions.every(entry=>entry.expression_type==='Greeting or farewell'));
 elements.get('expressionSearchInput').value="Lia‘ser";elements.get('expressionSearchInput').emit('input');
 assert.equal(api.state.expressionMoment,'all','typing searches beyond the selected situation');
 assert.ok(api.state.filteredExpressions.some(entry=>entry.celan_expression==="Lia'ser"));
 chooseMoment('care');
 assert.ok(api.state.filteredExpressions.some(entry=>entry.celan_expression==='Dro?'));
 chooseMoment('culture');
 elements.get('expressionNationFilter').value='Zarithan';elements.get('expressionNationFilter').emit('change');
 assert.ok(api.state.filteredExpressions.length);
 assert.ok(api.state.filteredExpressions.every(entry=>entry.expression_type!=='Slur'&&entry.origin_nation==='Zarithan'));
 assert.ok(api.state.filteredExpressions.some(entry=>entry.celan_expression==='Krez an Ya!'),'cultural greetings belong alongside national sayings');
 elements.get('expressionTypeFilter').value='Slur';elements.get('expressionTypeFilter').emit('change');
 assert.equal(api.state.expressionMoment,'all','an explicit type choice can leave a situation collection');
 assert.ok(expressionList.children.every(card=>card.innerHTML.includes('Offensive language')));
 elements.get('expressionSearchInput').value='no-such-expression-xyz';elements.get('expressionSearchInput').emit('input');
 assert.equal(expressionList.children.length,0);
 assert.equal(elements.get('expressionEmptyState').classList.contains('hidden'),false);
 elements.get('expressionReset').emit('click');
 assert.equal(api.state.filteredExpressions.length,api.state.expressions.length);
 while(api.state.expressionVisibleCount<api.state.filteredExpressions.length)elements.get('expressionLoadMore').emit('click');
 assert.equal(expressionList.children.length,api.state.expressions.length,'every source expression remains reachable');
 const cardIds=expressionList.children.map(card=>card.querySelectorAll('[data-expression-open]')[0].dataset.expressionOpen);
 assert.equal(new Set(cardIds).size,api.state.expressions.length,'pagination never repeats an expression');
 assert.ok(expressionList.children.every(card=>card.querySelectorAll('.audio-play').length===1),'every phrasebook card has its existing recording');
 assert.equal(elements.get('expressionLoadMore').hidden,true);
 api.renderExpressionDetail(api.state.expressions[0]);
 assert.ok(elements.get('expressionDetailView').innerHTML.length>100);
 assert.match(elements.get('expressionDetailView').innerHTML,/class="audio-play"/);
 for(const expression of api.state.expressions){
   api.renderExpressionDetail(expression);
   assert.match(elements.get('expressionDetailView').innerHTML,/class="audio-play"/,`expression has no audio: ${expression.celan_expression}`);
 }
 assert.ok(api.state.rootLookup.length>0);
 assert.ok(api.state.forgeParts.length>0);
 const visibleCount=api.state.groupedEntries.reduce((count,group)=>count+group.englishSenses.length,0);
 assert.equal(visibleCount,1575);
 assert.equal(api.state.groupedEntries.reduce((count,group)=>count+api.displayUses(group).length,0),1575);
 const senseIds=new Set();
 for(const group of api.state.groupedEntries){
   const visible=api.displayUses(group);
   for(const sense of visible){
     assert.ok(sense.senseId,`${group.term} has a sense without an ID`);
     assert.ok(!senseIds.has(sense.senseId),`duplicate sense ID: ${sense.senseId}`);
     senseIds.add(sense.senseId);
   }
   api.renderDetail(group);
   const page=elements.get('detailView').innerHTML;
   const placements=[...page.matchAll(/data-example-placement="([^"]+)"/g)].map(match=>match[1]);
   const sourcePlacements=Object.values(group.canonicalExamples).flat().map(example=>`${example.section}:${example.display_order}`);
   assert.equal(placements.length,sourcePlacements.length,`${group.term} is missing an example placement`);
   assert.deepEqual(new Set(placements),new Set(sourcePlacements),`${group.term} displays an example twice or under the wrong headword`);
   assert.doesNotMatch(page,/Sense assignment pending review|Literal gloss|<summary>Source<\/summary>/i,`${group.term} exposes example editing data`);
   for(const [,target] of page.matchAll(/data-headword="([^"]+)"/g)){
     assert.ok(api.state.groupedEntries.some(entry=>entry.id===api.normalizeHeadword(target)),`${group.term} links to a missing word: ${target}`);
   }
   assert.equal((page.match(/class="sense-block word-type--[^"]+"/g)||[]).length,visible.length,`${group.term} has an incorrect number of visible meanings`);
   assert.equal((page.match(/class="sense-type"/g)||[]).length,visible.filter(sense=>sense.type).length,`${group.term} is missing a word type`);
   assert.doesNotMatch(page,/Sense assignment pending review|Retain as-is|Preserved as standalone root\/morpheme because source clearly defines it|The source gloss|Builds the approved|Source uses Ohnoshan|Names the organ without embedding an unapproved theory/i,`${group.term} exposes an internal note`);
   const family=api.state.familyIndex.get(group.id)||{};
   if(family.morphologyReview?.status==='open')assert.doesNotMatch(page,/<h3>Morphology<\/h3>/,`${group.term} displays an unresolved breakdown`);
   if(visible.length>1&&family.familyReview?.status==='open')assert.doesNotMatch(page,/<h3>Word Family<\/h3>/,`${group.term} displays unscoped family links`);
   if(page.includes('<h3>Morphology</h3>')){
     const originLine=page.match(/<p class="family-label">Word origin<\/p>[\s\S]*?<p class="family-line">([^<]*)<\/p>/)?.[1]||'';
     const parts=family.morphologyAnalyses?.length
       ? family.morphologyAnalyses.flatMap(analysis=>analysis.componentIds.map(id=>family.components.find(part=>part.id===id)))
       : family.components||[];
     for(const part of parts){
       const escaped=String(part.source||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
       if(escaped)assert.ok(!originLine.includes(escaped),`${group.term} repeats its morphology as a word origin`);
     }
   }
 }
 assert.equal(senseIds.size,1575);
 api.renderDetail(api.findBestLexiconMatch('Kadzhiren'));
 const brotherPage=elements.get('detailView').innerHTML;
 for(const id of ['PE-KIN1-0001','PE-KIN1-0002']){
   const clip=window.CELAN_AUDIO_CATALOG.phrases[id];
   assert.ok(brotherPage.includes('data-audio-path="'+clip.path+'"'),'brother example needs its approved audio control: '+id);
 }
 assert.ok(brotherPage.includes('data-audio-path="'+window.CELAN_AUDIO_CATALOG.headwords.kadzhiren.path+'"'),'brother headword needs its Braon pronunciation control');
 assert.equal((brotherPage.match(/class="audio-play/g)||[]).length,3,'the brother page needs one word recording and two example recordings');
 api.renderDetail(api.findBestLexiconMatch('Aenor'));
 let page=elements.get('detailView').innerHTML;
 assert.match(api.findBestLexiconMatch('Aenor').searchText,/breath/,'search must include visible word parts');
 assert.match(page,/data-sense-id="aenor-s1"/);
 assert.match(page,/data-sense-id="aenor-s2"/);
 assert.match(page,/<p class="sense-meaning">Ear<\/p>/);
 assert.match(page,/<p class="sense-meaning">Moment \/ Instant<\/p>/);
 assert.match(page,/<h3>Morphology<\/h3>/);
 assert.match(page,/<h3>Word Family<\/h3>/);
 assert.match(page,/For: Moment \/ Instant \(Noun\)/);
 assert.match(page,/<strong>Aen<\/strong>[\s\S]*<strong>-or<\/strong>/);
 api.renderDetail(api.findBestLexiconMatch('An'));
 page=elements.get('detailView').innerHTML;
 assert.equal((page.match(/class="sense-block word-type--[^"]+"/g)||[]).length,1);
 assert.match(page,/Preposition/);
 assert.match(page,/<h3>Examples using this word \(869\)<\/h3>/);
 assert.match(page,/<summary>More examples \(867\)<\/summary>/);
 const anPreview=page.match(/<h3>Examples using this word \(869\)<\/h3>([\s\S]*?)<details class="example-more">/)?.[1]||'';
 assert.equal((anPreview.match(/data-example-placement=/g)||[]).length,2,'only two word-level examples should be visible before expansion');
 assert.match(page,/<summary>Other examples and forms \(16\)<\/summary>/);
 assert.match(page,/<h3>Phrases \(1\)<\/h3>/);
 assert.match(page,/<h3>Related forms and constructions \(1\)<\/h3>/);
 assert.match(page,/<h3>Teaching illustrations \(14\)<\/h3>/);
 assert.equal((page.match(/data-example-placement="related:1"/g)||[]).length,1);
 api.renderDetail(api.findBestLexiconMatch('Jor'));
 page=elements.get('detailView').innerHTML;
 assert.match(page,/<h3>Historical examples \(1\)<\/h3>/);
 assert.match(page,/Examples for this meaning \(3\)/);
 const jorSensePreview=page.match(/Examples for this meaning \(3\)<\/h4>([\s\S]*?)<details class="example-more">/)?.[1]||'';
 assert.equal((jorSensePreview.match(/data-example-placement=/g)||[]).length,2,'only two examples per meaning should be visible before expansion');
 api.renderDetail(api.findBestLexiconMatch('Thal'));
 page=elements.get('detailView').innerHTML;
 assert.match(page,/<h3>Idioms and sayings \(2\)<\/h3>/);
 assert.match(page,/data-sense-id="thal-s2"[\s\S]*?data-example-placement="direct:3"/);
 api.renderDetail(api.findBestLexiconMatch('Aen'));
 page=elements.get('detailView').innerHTML;
 for(const type of ['Verb','Conjunction','Noun'])assert.match(page,new RegExp(`class="sense-type">${type}<`));
 assert.doesNotMatch(page,/class="sense-type">Suffix</);
 api.renderDetail(api.findBestLexiconMatch('Aivkorxar'));
 page=elements.get('detailView').innerHTML;
 assert.doesNotMatch(api.findBestLexiconMatch('Aivkorxar').searchText,/aivkor wound \+ xar protective covering/,'search must not index a hidden duplicate origin line');
 assert.match(page,/<h3>Variant forms<\/h3>/);
 assert.match(page,/aria-label="Play Aivakorxar"/);
 assert.match(page,/<strong class="variant-form">Aivakorxar<\/strong>/);
 assert.match(page,/<span class="variant-pronunciation">\/eye-vah-kohr-khahr\/<\/span>/);
 assert.match(page,/<strong>Aivkor<\/strong>[\s\S]*<strong>Xar<\/strong>/);
 assert.doesNotMatch(page,/<p class="family-label">Word origin<\/p>/);
 assert.match(page,/morphology-part--1/);
 assert.match(page,/morphology-part--2/);
 api.renderDetail(api.findBestLexiconMatch('-eth'));
 page=elements.get('detailView').innerHTML;
 assert.match(page,/data-entry-template="form"/);
 assert.match(page,/Examples in formed words/);
 api.renderDetail(api.findBestLexiconMatch('Velmarin'));
 page=elements.get('detailView').innerHTML;
 assert.match(page,/For: [^<]+\(Noun\)/);
 assert.equal((page.match(/class="morphology-analysis"/g)||[]).length,2);
 api.renderDetail(api.findBestLexiconMatch('Dumaen'));
 page=elements.get('detailView').innerHTML;
 assert.doesNotMatch(page,/<h3>Morphology<\/h3>/);
 api.renderDetail(api.findBestLexiconMatch('Morl'));
 page=elements.get('detailView').innerHTML;
 assert.doesNotMatch(page,/<p class="sense-meaning">Mountain; stone; endurance; the unchanging past<\/p>/);
 // App cleanup: query punctuation must not hide known expressions.
 for(const query of ["Lia'ser",'Lia‘ser','Lia’ser',"Reth'thal",'Reth‘thal']){
   elements.get('expressionSearchInput').value=query;
   elements.get('expressionTypeFilter').value='ALL';
   elements.get('expressionNationFilter').value='ALL';
   api.applyExpressionFilters();
   assert.ok(api.state.filteredExpressions.some(entry=>api.normalizeHeadword(entry.celan_expression)===api.normalizeHeadword(query)),`apostrophe query cannot find expression: ${query}`);
 }
 const kadrenAffirmation=api.state.expressions.find(entry=>entry.expression_id==='EX-APP-KADREN-0001');
 assert.equal(kadrenAffirmation.canon_status,'Canon');
 api.renderExpressionDetail(kadrenAffirmation);
 assert.doesNotMatch(elements.get('expressionDetailView').innerHTML,/Provisional wording/);
 api.renderExpressionDetail({...kadrenAffirmation,canon_status:'Proposed'});
 assert.match(elements.get('expressionDetailView').innerHTML,/Provisional wording/);
 const canonWithReview=api.state.expressions.find(entry=>entry.celan_expression==="Lian'lia");
 api.renderExpressionDetail(canonWithReview);
 assert.doesNotMatch(elements.get('expressionDetailView').innerHTML,/Provisional wording/,'source review flags alone must not relabel a Canon expression');
 for(const id of ['ilinor','melen','vellian','vaneshem']){
   api.renderDetail(api.state.groupedEntries.find(group=>group.id===id));
   assert.doesNotMatch(elements.get('detailView').innerHTML,/<h3>Morphology<\/h3>|perhaps|Hypothetical|Suggests/i,`${id} still teaches a conjectural origin as settled morphology`);
 }
 for(const id of ['aen-','bel-','dren-','kel-','krez-','lian-','morl-','rath-','rin-','ser-','shal-','shara-','var-','vok-','zhir-','ven','thalaneshen','morlak','velrin']){
   api.renderDetail(api.state.groupedEntries.find(group=>group.id===id));
   assert.doesNotMatch(elements.get('detailView').innerHTML,/Conceptual layer preserved|no resolution applied|no merge or correction applied|unchanged;|general; unchanged/i,`${id} exposes editing history`);
 }
 for(const id of ['reth- / rethvok-','terra- / terra-']){
   const group=api.state.groupedEntries.find(group=>group.id===id);
   api.renderDetail(group);
   const detail=elements.get('detailView').innerHTML;
   assert.match(detail,/class="combining-forms"/);
   assert.equal((detail.match(/<dt>/g)||[]).length,2,'each combining form needs its own definition');
   assert.ok(detail.includes(group.override.displayLabel));
   for(const form of group.override.combiningForms){
     assert.ok(api.findBestLexiconMatch(form.headword),`combining form points to missing headword: ${form.headword}`);
   }
 }
 const aenFamily=api.state.familyIndex.get('aen-');
 assert.ok(aenFamily.relatedEntries.some(entry=>entry.id==='rinaen'),'Rinaen explicitly contains the Aen root and must remain in its family');
 const eshFamily=api.state.familyIndex.get('esh');
 for(const id of ['drenesh','xaresh','zunesh','terraesh'])assert.ok(eshFamily.relatedEntries.some(entry=>entry.id===id),`${id} explicitly contains the sky/air root`);
 for(const id of ['drenvokesh','pralvokesh','zhivokesh']){
   assert.ok(!eshFamily.relatedEntries.some(entry=>entry.id===id),`${id} must use the relational suffix family`);
   assert.ok(api.state.familyIndex.get('-esh').relatedEntries.some(entry=>entry.id===id));
   assert.ok(api.state.familyIndex.get(id).components.some(part=>part.id==='suffix:esh'&&part.target==='-esh'));
 }
 assert.equal(api.displayUses(api.findBestLexiconMatch('Alor'))[0].type,'Verb');
 assert.equal(api.displayUses(api.findBestLexiconMatch('Bros'))[0].type,'Noun');
 assert.ok(api.findEnglishMatches(api.findBestLexiconMatch('Awek'),'water source').length);
 assert.ok(api.findEnglishMatches(api.findBestLexiconMatch('Zhaelor'),'blooming season').length);
 api.renderDetail(api.findBestLexiconMatch('Seraen'));
 page=elements.get('detailView').innerHTML;
 assert.match(page,/seraen I an Thal\./);
 assert.match(page,/I trust in balance\./);
 assert.doesNotMatch(page,/Nys.aleth/);
 assert.match(page,/aria-label="Play seraen I an Thal\."/);
 assert.match(page,/PE-S4A-0004%20-%20seraen%20I%20an%20Thal\.mp3/,'the approved replacement recording must be attached');
 api.renderDetail(api.findBestLexiconMatch('Harven'));
 assert.match(elements.get('detailView').innerHTML,/Habitat: Ohnosha Forest\nDescription:/);
 api.renderRuleDetail(phoneticGuide);
 assert.match(elements.get('ruleDetailView').innerHTML,/Vokathal/);
 assert.doesNotMatch(elements.get('ruleDetailView').innerHTML,/Vokathar|an euphonic choice/);
 require('./phrase_engine_checks.cjs')(api.analyzeForgeTerm,api.state.groupedEntries,vm.runInContext('phraseKey',context));
 const phrase=elements.get('forgeOutput');
 const demo=elements.get('forgeSamples').querySelectorAll('[data-try-phrase]');
 assert.equal(demo.length,10);
 demo.find(button=>button.dataset.tryPhrase==='Are we going home?').emit('click');
 assert.match(phrase.innerHTML,/Who’s going/);
 const pickPerson=phrase.querySelectorAll('[data-person]');
 const readings=phrase.querySelectorAll('[data-reading]');
 assert.equal(readings.length,3);
 pickPerson.find(b=>b.dataset.person==='Inko').emit('click');
 assert.deepEqual(readings.filter(card=>!card.hidden).map(card=>card.dataset.reading),['Inko']);
 pickPerson.find(b=>b.dataset.person==='all').emit('click');
 assert.ok(readings.every(card=>!card.hidden));
 for(const person of ['Ilin','Inko','Imen']){
   assert.ok(phrase.innerHTML.includes('ra varal '+person+' an teremil?'));
 }
 assert.equal(api.analyzeForgeTerm('are we going home').choices.length,3);
 assert.equal(api.analyzeForgeTerm('Are we two going home?').choices[0].text,'ra varal Inko an teremil?');
 demo.find(button=>button.dataset.tryPhrase==='Are we going home tomorrow?').emit('click');
 for(const p of ['Ilin','Inko','Imen'])assert.ok(phrase.innerHTML.includes('ra nor-var '+p+' an teremil nor shalkinn?'));
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 demo.find(button=>button.dataset.tryPhrase==='My name is Baron.').emit('click');
 assert.match(phrase.innerHTML,/Aen I kelrin-ian: Baron\./);
 assert.match(phrase.innerHTML,/Built from rules/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 assert.equal(api.analyzeForgeTerm('I go to the water?').choices[0].text,'ra var I an dren?');
 for(const lens of ['pelagaean','zarithan','verdalrisian','jasaran','nivveilian','valkeldorian','marakorian','mechuman']){
   elements.get('forgeCultureSelect').value=lens;
   demo.find(button=>button.dataset.tryPhrase==='Where are you going?').emit('click');
   assert.match(phrase.innerHTML,/· Grammar Guide/,lens);
   demo.find(button=>button.dataset.tryPhrase==='Are we going home?').emit('click');
   assert.match(phrase.innerHTML,/Showing shared Celan/);
 }
 elements.get('forgeCultureSelect').value='neutral';
 demo.find(button=>button.dataset.tryPhrase==='Where does the friend go?').emit('click');
 assert.match(phrase.innerHTML,/ra var ser lo\?/);
 assert.match(phrase.innerHTML,/ra var ser\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,2);
 phrase.querySelectorAll('.audio-play')[0].emit('click');
 assert.ok(playedAudio.some(player=>player.src?.includes('SIP1-0009')));
 phrase.querySelectorAll('[data-try-phrase]')[1].emit('click');
 assert.match(phrase.innerHTML,/ra var ser nu\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 assert.match(phrase.innerHTML,/Built from rules/);
 demo.find(button=>button.dataset.tryPhrase==='Where are you going?').emit('click');
 assert.match(phrase.innerHTML,/ra varal Ya lo\?/);
 demo.find(button=>button.dataset.tryPhrase==='I go to the water.').emit('click');
 assert.match(phrase.innerHTML,/var I var dren/);
 phrase.querySelectorAll('[data-try-phrase]')[3].emit('click');
 assert.match(phrase.innerHTML,/ver var I dren/);
 for(const question of ['Where','When','Why','How']){
   for(const subject of ['do I go','do you go','do we go','does the friend go','am I going','are you going','are we going','is the friend going']){
     const result=api.analyzeForgeTerm(question+' '+subject+'?');
     assert.equal(result.choices.length,/you|we/.test(subject)?3:2,subject);
     assert.ok(result.choices.every(c=>c.source||c.rules.every(id=>api.state.grammarRules.some(r=>r.id===id))));
   }
 }
 for(const input of ['I go to the water.',"I don't go to the water.","I’ll go to the water.",'Where does the friend go?', 'There is grief in my heart.', 'The tea strengthens with water.', 'The porridge strengthens with water.']){
   const result=api.analyzeForgeTerm(input);
   assert.equal(result.choices.length,input==='I go to the water.'?3:2,input);
   assert.ok(result.choices.every(c=>c.source&&(c.note||c.source.label==='Grammar Guide')),input);
 }
 assert.match(api.analyzeForgeTerm('Where does the friend go tomorrow?').choices[0].text,/nor shalkinn lo/);
 assert.match(api.analyzeForgeTerm('Where is my friend going tomorrow?').choices[0].text,/I-ka ser nor shalkinn lo/);
 assert.match(api.analyzeForgeTerm('Where is my friend going tomorrow?').choices[1].text,/ser-ian nor shalkinn lo/);
 const field=elements.get('forgeInput'),lens=elements.get('forgeCultureSelect');
 for(const [query,subject] of [
   ['Where is the village gate?','theren-ka vorkor'],
   ['Where is the city’s gate?','varthas-ka vorkor'],
   ['Where is Nara’s lamp?','Nara-ka shalkor'],
   ["where is nara's lamp",'Nara-ka shalkor'],
   ['Where is Léa D’Avril’s book?','Léa D’Avril-ka lianbelrin']
 ]){
   const {choices}=api.analyzeForgeTerm(query);
   assert.deepEqual(Array.from(choices,c=>c.text),[`Ra rinaen ${subject} lo?`,`Ra rinaen ${subject}?`],query);
   assert.ok(choices.every(c=>!c.source&&c.rules.includes('GR-DR1-0001')),query);
 }
 for(const query of ['Where is Nara’s lamp from yesterday?', 'Where are Nara’s lamp and book?']){
   assert.equal(api.analyzeForgeTerm(query).mode,'unsupported',query);
 }
 field.value='Where is Nara’s lamp?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra rinaen Nara-ka shalkor lo\?/);
 assert.match(phrase.innerHTML,/Built from rules/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 for(const [query,line,id] of [
   ['Can you open the door?','Ra kaxaraen Ya vorkor?','volume-02-scene-25 · 1'],
   ['Will you sing with me?','Ra aenthaelaen Ya ser I?','volume-01-scene-12 · 1']
 ]){
   const choices=api.analyzeForgeTerm(query).choices;
   assert.equal(choices[0].source.entry_id,id);
   assert.equal(choices[0].text,line);
   assert.equal(choices[0].person,'Ya');
   assert.equal(choices.filter(x=>x.source).length,1);
 }
 for(const [query,ordinary,explicit,first,second] of [
   ['Can you open the window?','Ask for help','Check ability','ra kaxaraen Ya shalshan?','ra kaxaraen Ya shalshan lianeth?'],
   ['Will you sing with me tomorrow?','Invite someone','Check plans','ra aenthaelaen Ya ser I nor shalkinn?','ra nor-aenthaelaen Ya ser I nor shalkinn?']
 ]){
   const choices=api.analyzeForgeTerm(query).choices;
   assert.equal(choices.length,6);
   for(const person of ['Ya','Yako','Yalin']){
     for(const [intent,line] of [[ordinary,first],[explicit,second]]){
       const item=choices.find(c=>c.person===person&&c.intent===intent);
       assert.equal(item.text,line.replace(' Ya ',' '+person+' '));
       assert.ok(!item.source&&item.basis&&item.note);
       assert.equal(item.senseIds.includes('lianeth-s1'),intent==='Check ability');
       assert.equal(item.senseIds.includes('nor--s2'),intent==='Check plans');
     }
   }
   field.value=query;lens.emit('change');
   assert.equal(phrase.querySelectorAll('.audio-play').length,0);
   assert.ok(phrase.innerHTML.indexOf('data-intent=')<phrase.innerHTML.indexOf('data-person='));
   const visible=()=>phrase.querySelectorAll('[data-reading]').filter(c=>!c.hidden);
   assert.equal(visible().length,3);
   assert.ok(visible().every(c=>c.dataset.purpose===ordinary));
   phrase.querySelectorAll('[data-person]').find(b=>b.dataset.person==='Yako').emit('click');
   phrase.querySelectorAll('[data-intent]').find(b=>b.dataset.intent===explicit).emit('click');
   assert.deepEqual(visible().map(c=>c.dataset.reading),['Yako']);
   assert.equal(visible()[0].dataset.purpose,explicit);
   phrase.querySelectorAll('[data-intent]').find(b=>b.dataset.intent==='all').emit('click');
   assert.equal(visible().length,2);
 }
 for(const [query,first,second] of [
   ['Can you two close this door?','ra xaraen Yako vorkor deni?','ra xaraen Yako vorkor deni lianeth?'],
   ['Will you all play with me at noon?','ra dovaen Yalin ser I nor kinnlin?','ra nor-dovaen Yalin ser I nor kinnlin?']
 ]){
   assert.deepEqual(Array.from(api.analyzeForgeTerm(query).choices,c=>c.text),[first,second]);
   field.value=query;lens.emit('change');
   assert.equal(phrase.querySelectorAll('[data-person]').length,0);
 }
 for(const query of ['Can you see the word?','Can you not open the window?','Will you sing without me tomorrow?','Will you sing with me yesterday?','I will sing with you tomorrow.']){
   assert.ok(!api.analyzeForgeTerm(query).choices.some(c=>c.intent),query);
 }
 field.value='I see.';lens.emit('change');
 assert.match(phrase.innerHTML,/Acknowledgment/);
 phrase.querySelectorAll('[data-try-phrase]').find(b=>b.dataset.tryPhrase==='I understand.').emit('click');
 assert.match(phrase.innerHTML,/Comprehension/);
 assert.match(phrase.innerHTML,/Nemaen I\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='What does that mean?';lens.emit('change');
 assert.match(phrase.innerHTML,/speaker’s point/);
 phrase.querySelectorAll('[data-try-phrase]').find(b=>b.dataset.tryPhrase==='Clarify what was said.').emit('click');
 assert.match(phrase.innerHTML,/selnemaen Ya kel/);
 field.value='Can you repeat that?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra kel Ya/);
 assert.match(phrase.innerHTML,/Choose the tone/);
 const registers=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(registers.map(c=>c.hidden),[false,true,true,true]);
 phrase.querySelectorAll('[data-intent]').find(b=>b.dataset.intent==='Measured and formal').emit('click');
 assert.deepEqual(registers.map(c=>c.hidden),[true,false,true,true]);
 phrase.querySelectorAll('[data-address]').find(b=>b.dataset.address==='Li-Ya').emit('click');
 assert.deepEqual(registers.map(c=>c.hidden),[true,true,true,false]);
 phrase.querySelectorAll('[data-intent]').find(b=>b.dataset.intent==='all').emit('click');
 assert.deepEqual(registers.map(c=>c.hidden),[true,true,false,false]);
 assert.match(phrase.innerHTML,/breath and weight/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can I carry your book?';lens.emit('change');
 const carryReadings=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(carryReadings.map(x=>x.hidden),[false,true]);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Check ability').emit('click');
 assert.deepEqual(carryReadings.map(x=>x.hidden),[true,false]);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can I carry the lamp for you?';lens.emit('change');
 const lampReadings=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(lampReadings.map(x=>x.hidden),[false,true]);
 assert.match(phrase.innerHTML,/Ra vekaen I shalkor an Ya\?/);
 assert.match(phrase.innerHTML,/Ra vekaen I shalkor an Ya lianeth\?/);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Check ability').emit('click');
 assert.deepEqual(lampReadings.map(x=>x.hidden),[true,false]);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can I carry the lamp for the neighbors?';lens.emit('change');
 assert.match(phrase.innerHTML,/who this carrying is for/);
 assert.doesNotMatch(phrase.innerHTML,/single item|compare-line/);
 field.value='Don’t give him my book.';lens.emit('change');
 assert.match(phrase.innerHTML,/Va ver tal Ya I-ka lianbelrin var La\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='See you tomorrow';lens.emit('change');
 assert.match(phrase.innerHTML,/nor-shalaen I Ya nor shalkinn/);
 assert.doesNotMatch(phrase.innerHTML,/va shalaen Ya Ya/i);
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Farewell!').emit('click');
 assert.match(phrase.innerHTML,/Revalen!/);
 field.value='I need water';lens.emit('change');
 assert.match(phrase.innerHTML,/Do you need to drink/);
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='I need to drink water.').emit('click');
 assert.match(phrase.innerHTML,/drenaen I dren belshara/);
 for(const [input,line] of [
   ['make me dinner','Va pralaen Ya emil an I nor kilveth.'],
   ['who cooks dinner here','ra emilpralaen emil an deni nor kilveth ri?'],
   ['I am not going with you two','ver varal I ser Yako.'],
   ['are we going together','ra varal Inko servok?']
 ]){
   field.value=input;lens.emit('change');
   assert.ok(phrase.innerHTML.includes(line),input);
   assert.match(phrase.innerHTML,/Built from rules/);
   assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 }
 phrase.querySelectorAll('[data-person]').find(x=>x.dataset.person==='Inko').emit('click');
 assert.deepEqual(phrase.querySelectorAll('[data-reading]').map(x=>x.hidden),[true,false,true]);
 field.value='who brought you here';lens.emit('change');
 assert.match(phrase.innerHTML,/ra tha-vekaen Ya an deni ri/);
 assert.match(phrase.innerHTML,/ra tha-lorin Ya an deni ri/);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Guided here').emit('click');
 assert.deepEqual(phrase.querySelectorAll('[data-reading]').map(x=>x.hidden),[true,false]);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can I have some water?';lens.emit('change');
 const waterReadings=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(waterReadings.map(x=>x.hidden),[false,true]);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Ask to take it').emit('click');
 assert.deepEqual(waterReadings.map(x=>x.hidden),[true,false]);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 const originalValidation=context.validateCelanCandidate;
 try {
   // Corrupt the final wording immediately before the normal display check.
   context.validateCelanCandidate=candidate=>{
     if(candidate.participants?.beneficiary==='Ya')
       return originalValidation({...candidate,text:candidate.text.replace('an Ya','an La')});
     return originalValidation(candidate);
   };
   field.value='Can I carry the lamp for you?';lens.emit('change');
   assert.match(phrase.innerHTML,/couldn’t preserve beneficiary/);
   assert.doesNotMatch(phrase.innerHTML,/compare-line|Ra vekaen/);
   assert.equal(phrase.querySelectorAll('.audio-play').length,0);
   context.validateCelanCandidate=candidate=>{
     if(candidate.validation?.negative)
       return originalValidation({...candidate,text:candidate.text.replace('ver ','')});
     return originalValidation(candidate);
   };
   field.value='Don’t give him my book.';lens.emit('change');
   assert.match(phrase.innerHTML,/couldn’t preserve negation/);
   assert.doesNotMatch(phrase.innerHTML,/compare-line/);
 } finally {
   context.validateCelanCandidate=originalValidation;
 }
 field.value='Don’t give him my book.';lens.emit('change');
 assert.match(phrase.innerHTML,/Va ver tal Ya I-ka lianbelrin var La/);
 field.value='Do you have water?';lens.emit('change');
 phrase.querySelectorAll('[data-person]').find(x=>x.dataset.person==='Yako').emit('click');
 assert.deepEqual(phrase.querySelectorAll('[data-reading]').filter(x=>!x.hidden).map(x=>x.dataset.reading),['Yako','Yako']);
 field.value='I have two coins';lens.emit('change');
 const coins=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(coins.map(x=>x.hidden),[false,false,true]);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Own the coins').emit('click');
 assert.deepEqual(coins.map(x=>x.hidden),[true,true,false]);
 field.value='We have three coins with us.';lens.emit('change');
 assert.equal(phrase.querySelectorAll('[data-intent]').length,0);
 phrase.querySelectorAll('[data-person]').find(x=>x.dataset.person==='Imen').emit('click');
 const groupHoldings=phrase.querySelectorAll('[data-reading]').filter(x=>!x.hidden);
 assert.deepEqual(groupHoldings.map(x=>x.dataset.reading),['Imen','Imen']);
 assert.match(phrase.innerHTML,/rinaen tren shena an Imen\./);
 field.value='Nara has Maël O’Neal’s four coins.';lens.emit('change');
 assert.match(phrase.innerHTML,/rinaen Maël O’Neal-ka quen shena an Nara\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can we share?';lens.emit('change');
 assert.doesNotMatch(phrase.innerHTML,/Ra welaen Inko\?/);
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='May we share?').emit('click');
 assert.match(phrase.innerHTML,/permission/);
 assert.doesNotMatch(phrase.innerHTML,/compare-line/);
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='May we share your bread?').emit('click');
 assert.match(phrase.innerHTML,/Ra welaen Inko Ya-ka morlak\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can we share?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Shall we share?').emit('click');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Shall we share this?').emit('click');
 assert.match(phrase.innerHTML,/Ra welaen Inko deni\?/);
 assert.match(phrase.innerHTML,/Built from rules/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Please give that to me.';lens.emit('change');
 assert.match(phrase.innerHTML,/away from both/);
 assert.doesNotMatch(phrase.innerHTML,/compare-line/);
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='please give that over there to me.').emit('click');
 assert.match(phrase.innerHTML,/Vael tal Ya denla an I\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='I need more water';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Will you give me some water as well?').emit('click');
 assert.match(phrase.innerHTML,/Ra tal Ya som dren sera an I\?/);
 field.value='I need some more water';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Will you give me some more water because I’m cooking?').emit('click');
 assert.match(phrase.innerHTML,/Ra tal Ya som dren sera an I kora emilpralaen I\?/);
 field.value='I need a little more water for cooking';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Will you pour a little more water into the cooking pot?').emit('click');
 assert.match(phrase.innerHTML,/Ra drentalaen Ya felin dren sera an krezvek\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='How do I get to the market?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Will you tell me the way to the market?').emit('click');
 assert.match(phrase.innerHTML,/Ra aen Ya shara an evan an I\?/);
 field.value='How do I get to the market?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Where is the market?').emit('click');
 assert.match(phrase.innerHTML,/rinaen evan lo/i);
 field.value='How much is this?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='How much of this is there?').emit('click');
 assert.match(phrase.innerHTML,/general quantity question/);
 assert.doesNotMatch(phrase.innerHTML,/compare-line/);
 field.value='Can I borrow your book?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra talaen I Ya-ka lianbelrin\? Nor-shan I an Ya\./);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Ask for a brief loan').emit('click');
 assert.equal(phrase.querySelectorAll('[data-reading]').filter(x=>!x.hidden)[0].dataset.purpose,'Ask for a brief loan');
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can you bring my sister two bowls of water tomorrow morning?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Can you bring my sister two bowls containing water tomorrow morning?').emit('click');
 assert.match(phrase.innerHTML,/Ra vekaen Ya del drenvorin ser dren an I-ka serilin nor shalkinn an kinnmor\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='I want you to help me.';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(button=>button.dataset.tryPhrase==='I feel a desire in my heart. Please help me.').emit('click');
 assert.match(phrase.innerHTML,/Rinaen thar-ka an thar-ian; vael mbaen Ya I\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='I’m sorry.';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(button=>button.dataset.tryPhrase==='I’m offering sympathy.').emit('click');
 phrase.querySelectorAll('[data-try-phrase]').find(button=>button.dataset.tryPhrase==='I feel sadness with you.').emit('click');
 assert.match(phrase.innerHTML,/Rinaen nkathal an thar-ian ser Ya\./);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Are you free today?';lens.emit('change');
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Ask if they have duties').emit('click');
 assert.match(phrase.innerHTML,/A yes means the listener has obligations today/);
 const dutyQuestions=phrase.querySelectorAll('[data-reading]').filter(x=>!x.hidden);
 assert.deepEqual(dutyQuestions.map(x=>x.dataset.reading),['Ya','Yako','Yalin']);
 assert.ok(dutyQuestions.every(x=>x.dataset.purpose==='Ask if they have duties'));
 field.value='Are you ready?';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase==='Are we two in sync?').emit('click');
 assert.match(phrase.innerHTML,/Ra belnoraen Inko\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can you two bring three bowls to my sister tomorrow morning?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra vekaen Yako tren drenvorin an I-ka serilin nor shalkinn nor kinnmor\?/);
 assert.match(phrase.innerHTML,/<details class="phrase-meaning"><summary>What this says<\/summary>/);
 assert.match(phrase.innerHTML,/<dt>Who acts<\/dt><dd>\s*<span>Two listeners<\/span> · <b>Yako<\/b>/);
 assert.match(phrase.innerHTML,/<dt>When<\/dt><dd>\s*<span>tomorrow morning<\/span> · <b>nor shalkinn nor kinnmor<\/b>/);
 assert.doesNotMatch(phrase.innerHTML,/<details class="phrase-meaning" open/);
 const timedDelivery=phrase.querySelectorAll('[data-reading]');
 assert.deepEqual(timedDelivery.map(x=>x.hidden),[false,true]);
 phrase.querySelectorAll('[data-intent]').find(x=>x.dataset.intent==='Check ability').emit('click');
 assert.deepEqual(timedDelivery.map(x=>x.hidden),[true,false]);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='I have Nara’s two coins with me.';lens.emit('change');
 assert.match(phrase.innerHTML,/<dt>Owner<\/dt><dd>\s*<span>Nara<\/span> · <b>Nara-ka<\/b>/);
 assert.match(phrase.innerHTML,/<dt>Who has it<\/dt><dd>\s*<span>The speaker<\/span>/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='I own two coins.';lens.emit('change');
 assert.match(phrase.innerHTML,/<dt>Location<\/dt><dd>\s*<span>Unspecified<\/span>/);
 field.value='I went to the market yesterday.';lens.emit('change');
 assert.doesNotMatch(phrase.innerHTML,/<summary>What this says<\/summary>/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,1);
 field.value='We will see you tomorrow morning.';lens.emit('change');
 assert.deepEqual(phrase.querySelectorAll('[data-person]').map(x=>x.dataset.person),['Imen','Inko','all']);
 assert.match(phrase.innerHTML,/other than the listener/);
 assert.doesNotMatch(phrase.innerHTML,/nor-shalaen Ilin Ya/);
 field.value='Please explain that again, honored elder.';lens.emit('change');
 phrase.querySelectorAll('[data-try-phrase]').find(x=>x.dataset.tryPhrase.startsWith('Respectfully,')).emit('click');
 assert.match(phrase.innerHTML,/Vael kelnemaen Li-Ya La wek, Liorinen/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='Can I carry your lamp for him?';lens.emit('change');
 assert.match(phrase.innerHTML,/carried to/);
 assert.doesNotMatch(phrase.innerHTML,/compare-line/);
 field.value='I don’t know.';lens.emit('change');
 assert.match(phrase.innerHTML,/ver varin I/);
 phrase.querySelectorAll('[data-try-phrase]').find(b=>b.dataset.tryPhrase==='I’m not sure.').emit('click');
 assert.match(phrase.innerHTML,/Rinaen I ser reth/);
 assert.match(phrase.innerHTML,/worry/);
 field.value='Please bring me water.';lens.value='marakorian';lens.emit('change');
 assert.match(phrase.innerHTML,/Vael vekaen Ya dren an I/);
 assert.match(phrase.innerHTML,/Marakorian speakers/);
 phrase.querySelectorAll('[data-try-phrase]').find(b=>b.dataset.tryPhrase.startsWith('Respectfully,')).emit('click');
 assert.match(phrase.innerHTML,/Vael vekaen Li-Ya dren an I/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 for(const value of ['neutral','zarithan','valkeldorian']){
   lens.value=value;
   field.value='Please go away';
   lens.emit('change');
   assert.doesNotMatch(phrase.innerHTML,/\brath\b/);
   assert.match(phrase.innerHTML,/Vael var Ya thal I\./);
   assert.doesNotMatch(phrase.innerHTML,/does not include the courtesy/);
 }
 field.value='Do not go away';lens.emit('change');
 assert.match(phrase.innerHTML,/va ver var thal I!/);
 field.value='I want to see you';lens.emit('change');
 assert.match(phrase.innerHTML,/thar-ka/);
 field.value='I do not want to see you';lens.emit('change');
 assert.doesNotMatch(phrase.innerHTML,/thar-ka|compare-line/);
 field.value='I went to the market yesterday.';lens.emit('change');
 assert.equal(phrase.querySelectorAll('.audio-play').length,1);
 field.value='My name is <em>Una</em>';lens.emit('change');
 assert.doesNotMatch(phrase.innerHTML,/<em>|kelrin-ian/);
 field.value='Good evening, Imani.';lens.emit('change');
 assert.match(phrase.innerHTML,/Tlosen, Imani\./);
 assert.match(phrase.innerHTML,/Built from rules/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 field.value='What’s your name, honored teacher?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra aen Ya kelrin-ya, Liorinen\?/);
 assert.doesNotMatch(phrase.innerHTML,/offend|Can you what's/);
 field.value='Give me no more than seven coins.';lens.emit('change');
 assert.match(phrase.innerHTML,/senu sethe shena/);
 field.value='Can I take your lamp for a moment?';lens.emit('change');
 assert.match(phrase.innerHTML,/Ra talaen I Ya-ka shalkor nor aenor\?/);
 assert.equal(phrase.querySelectorAll('.audio-play').length,0);
 lens.value='neutral';
 const valley=elements.get('emptyState');
 assert.equal(valley.querySelectorAll('[data-valley]').length,5);
 for(const spot of valley.querySelectorAll('[data-valley]')){
   spot.emit('click');
   assert.equal(valley.querySelectorAll('[data-valley-open]')[0].dataset.valleyOpen,spot.dataset.valley);
   assert.equal(valley.querySelectorAll('.audio-play').length,1);
 }
 valley.querySelectorAll('[data-valley-open]')[0].emit('click');
 assert.equal(api.state.selectedId,'lun');
 // Model the browser's history stack. Search and scrolling update the current
 // page, while opening a topic or a Dictionary word adds a new destination.
 const nav=vm.runInContext('({initEntryNavigation,selectGrammarTopic,jumpToHeadword,restorePage,guideExample})',context);
 assert.doesNotMatch(nav.guideExample('var I an dren?'),/PE-V1-0001/);
 assert.match(nav.guideExample('tha-var'),/href="#word=var"/);
 assert.doesNotMatch(nav.guideExample('tha-var'),/HW-var%20/);
 const stack=[],events={};
 let cursor=0;
 window.location={hash:'#grammar',pathname:'/dictionary/index.html',search:''};
 window.addEventListener=(type,fn)=>{events[type]=fn};
 window.history={
   get state(){return stack[cursor]?.data},
   replaceState(data,_,url){stack[cursor]={data,url}},
   pushState(data,_,url){stack.splice(++cursor,Infinity,{data,url})},
   back(){events.popstate({state:stack[--cursor].data})},
   forward(){events.popstate({state:stack[++cursor].data})}
 };
 nav.initEntryNavigation();
 guidePhrase.emit('click',parts[2]);
 search.value='friend';search.emit('input');
 window.scrollY=230;
 nav.selectGrammarTopic('GR-V1-0008','GR-V1-0008-1');
 assert.equal(stack[cursor].url,'#grammar=GR-V1-0008-1');
 window.scrollY=640;
 guide.querySelectorAll('.audio-play').find(b=>b.dataset.audioPath.includes('PE-ER2-0078')).emit('click');
 assert.equal(playedAudio.at(-1).paused,false);
 nav.jumpToHeadword('Ser');
 assert.equal(playedAudio.at(-1).paused,true);
 assert.equal(stack[cursor].url,'#word=ser');
 assert.equal(elements.get('entryBack').textContent,'← Grammar Guide');
 elements.get('entryBack').emit('click');
 assert.equal(api.state.grammarKey,'GR-V1-0008-1');
 assert.equal(window.scrollY,640);
 window.scrollY=0;
 nav.restorePage(window.history.state.celanEntry);
 assert.equal(window.scrollY,640);
 window.history.back();
 assert.equal(api.state.grammarKey,null);
 assert.equal(search.value,'friend');
 assert.equal(api.state.guidePart,'goal');
 assert.equal(window.scrollY,230);
 window.history.forward();window.history.forward();
 assert.equal(api.state.selectedId,'ser');
 assert.equal(stack.length,3);
 story('homeViewBtn').emit('click');
 assert.equal(stack[cursor].url,'/dictionary/index.html');
 assert.match(story('resumeTitle').textContent,/Grammar Guide/);
 story('homeQuery').value='water';
 story('homeSearch').emit('submit');
 assert.equal(stack[cursor].url,'#dictionary');
 assert.equal(api.state.searchMode,'english');
 assert.equal(api.state.filtered[0].id,'dren');
 window.history.back();
 assert.equal(story('homeQuery').value,'water');
 story('homeQuery').value='dren';
 story('homeSearch').emit('submit');
 assert.equal(stack[cursor].url,'#word=dren');
 window.history.back();
 story('homeResume').emit('click');
 assert.equal(stack[cursor].url,'#grammar=GR-V1-0008-1');
 story('homeViewBtn').emit('click');
 story('homeStory').emit('click');
 chapters[2].emit('click');
 story('homeViewBtn').emit('click');
 assert.match(story('resumeTitle').textContent,/Rain Near the Waterfall/);
 assert.equal(story('homeStoryAction').textContent,'Open conversation');
 story('homeResume').emit('click');
 assert.equal(stack[cursor].url,'#stories=3');
 window.CelanStories.open({key:'serdel-inko:4',storyMode:'parallel'});
 assert.equal(window.CelanStories.snapshot().key,'serdel-inko:4');
 assert.equal(window.CelanStories.snapshot().storyMode,'parallel');
 assert.ok(story('storiesView').classList.contains('serdel-active'));
 assert.equal((story('siChapters').innerHTML.match(/class="si-chapter"/g)||[]).length,5);
 assert.equal((story('siChapters').innerHTML.match(/class="si-passage"/g)||[]).length,40);
 const pages=story('siChapters').innerHTML;
 const lines=window.serdelStory.chapters.flatMap(c=>c.lines.flatMap(([ce,en])=>{
   const english=en.split('\n\n'),celan=ce.split('\n\n');
   assert.equal(english.length,celan.length);
   return celan.map((text,i)=>[text,english[i]]);
 }));
 const displayed=[...pages.matchAll(/<p class="si-celan story-celan"[^>]*>(.*?)<\/p>\s*<p class="si-english"[^>]*>(.*?)<\/p>/g)];
 assert.equal(displayed.length,lines.length);
 for(const [n,[,ce,en]] of displayed.entries()){
   assert.equal(ce.replace(/<[^>]*>/g,''),lines[n][0]);
   assert.equal(en.replace(/<[^>]*>/g,''),lines[n][1]);
 }
 assert.equal((pages.match(/class="si-art"/g)||[]).length,4);
 for(const name of ['Tavi','Little girl','Luma','Sela','Luma’s parent'])assert.ok(pages.includes('</svg>'+name+'</div>'));
 assert.equal(story('siAudio').hidden,false);
 const sectionIds=[...pages.matchAll(/id="(siCue-[^"]+)"/g)].map(m=>m[1]);
 assert.ok(sectionIds.length>=223);
 assert.equal(new Set(sectionIds).size,sectionIds.length);
 assert.ok(pages.includes('>“ra</button>')||pages.includes('>ra</button>'));
 assert.ok(!pages.includes('si-timed-word'));

 for(const language of ['celan','english','both']){
   story('siTrack').value=language;story('siTrack').onchange();
   story('siAudioJump').value='0';story('siAudioJump').onchange();
   story('siPlay').onclick();
   const narration=playedAudio.at(-1);
   assert.match(narration.src,new RegExp('chapter-01/'+language+'\\.m4a'));
   const expected=window.serdelAudio.reduce((total,c,i)=>total+c.tracks[language].cues.reduce((n,cue)=>n+window.raftPlayer.split(cue.text.replace(/[“”]/g,'"').replace(/\s+/g,' '),cue.language,cue.passage,cue.language==='english'&&i>0).length,0),0);
   assert.equal(story('siSeek').max,expected-1);
   for(let chapter=1;chapter<5;chapter++){
     narration.onended();
     assert.match(narration.src,new RegExp('chapter-0'+(chapter+1)+'/'+language+'\\.m4a'));
     assert.equal(story('siAudioJump').value,String(chapter));
     assert.equal(narration.currentTime,0);
   }
   narration.onended();
   assert.equal(story('siAudioStatus').textContent,'Story complete');
   assert.ok(narration.paused);
 }
 story('siAudioJump').value='0';story('siAudioJump').onchange();
 story('siPlay').onclick();
 const narration=playedAudio.at(-1),staleEnd=narration.onended;
 narration.currentTime=1;story('siPlay').onclick();staleEnd();
 assert.equal(story('siAudioJump').value,'0');assert.ok(narration.paused);
 story('siPlay').onclick();assert.equal(narration.currentTime,1);
 const firstCue=window.serdelAudio[0].tracks.both.cues[0];
 const firstSection=story('siCue-'+firstCue.id+'-s0-0');
 narration.currentTime=firstCue.words[1].start;narration.ontimeupdate();
 assert.ok(firstSection.classList.contains('reading'));
 const nextCue=window.serdelAudio[0].tracks.both.cues[1];
 narration.currentTime=nextCue.start;narration.ontimeupdate();
 assert.ok(!firstSection.classList.contains('reading'));
 assert.ok(story('siCue-'+nextCue.id+'-s0-1').classList.contains('reading'));

 story('siSpeed').onclick();assert.equal(narration.playbackRate,.8);
 story('siReplay').onclick();assert.equal(narration.currentTime,nextCue.start);
 story('siPlay').onclick();

 story('siTrack').value='celan';story('siTrack').onchange();
 story('siAudioJump').value='0';story('siAudioJump').onchange();
 story('siPlay').onclick();
 const narrationSection=window.serdelAudio[0].tracks.celan.cues.find(c=>c.id==='celan-1-2-1');
 const sentence0=story('siCue-'+narrationSection.id+'-s0-0');
 const sentence1=story('siCue-'+narrationSection.id+'-s1-0');
 narration.currentTime=narrationSection.words[0].start;narration.ontimeupdate();
 assert.ok(sentence0.classList.contains('reading'));
 assert.ok(!sentence1.classList.contains('reading'));
 narration.currentTime=narrationSection.words[2].start;narration.ontimeupdate();
 assert.ok(!sentence0.classList.contains('reading'));
 assert.ok(sentence1.classList.contains('reading'));
 story('siPlay').onclick();
 window.CelanStories.open({key:'3'});
 assert.ok(!story('storiesView').classList.contains('serdel-active'));
 assert.equal(window.CelanStories.snapshot().key,'3');
 console.log('PASS: approved sources load and dictionary lookup, family links, examples, grammar, expressions, and both story readers remain available.');
})().catch(error=>{console.error(error);process.exit(1)});
