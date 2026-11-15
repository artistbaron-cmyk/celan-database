const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const elements=new Map();
function element(){return {innerHTML:'',textContent:'',value:'',children:[],dataset:{},classList:{add(){},remove(){},toggle(){},contains(){return false}},append(){},appendChild(){},addEventListener(){},setAttribute(){},querySelectorAll(){return []},scrollIntoView(){}}}
const document={documentElement:{dataset:{}},getElementById(id){if(!elements.has(id))elements.set(id,element());return elements.get(id)},createElement:element,querySelector:element};
const window={EMBEDDED_DATA:null,location:null,addEventListener(){},matchMedia(){return {matches:false}},requestAnimationFrame(fn){fn()}};
const context=vm.createContext({console,window,document,setTimeout,clearTimeout});
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
for(const [,src] of html.matchAll(/<script src="([^"]+)"/g)){
 const filename=path.resolve(__dirname,src.split('?')[0]);
 vm.runInContext(fs.readFileSync(filename,'utf8'),context,{filename});
}
vm.runInContext('globalThis.appTest={state,findEnglishMatches,findBestLexiconMatch,renderDetail,renderRuleDetail,renderExpressionDetail,applyExpressionFilters,analyzeForgeTerm,buildPronunciation,displayUses,normalizeHeadword,setTheme}',context);
(async()=>{
 const api=context.appTest;
 assert.equal(document.documentElement.dataset.theme,'light');
 api.setTheme('light');
 assert.equal(document.documentElement.dataset.theme,'light');
 assert.equal(elements.get('themeToggle').textContent,'☾ Dark');
 api.setTheme('dark');
 for(let i=0;i<100&&!api.state.groupedEntries.length;i++)await new Promise(resolve=>setTimeout(resolve,50));
 assert.equal(api.state.groupedEntries.length,1499);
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
 assert.equal(visibleCount,1571);
 assert.equal(api.state.groupedEntries.reduce((count,group)=>count+api.displayUses(group).length,0),1571);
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
 assert.equal(senseIds.size,1571);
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
 const proposed=api.state.expressions.find(entry=>entry.expression_id==='EX-APP-KADREN-0001');
 api.renderExpressionDetail(proposed);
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
 console.log('PASS: approved sources load and dictionary lookup, family links, examples, grammar, expressions, and Phrase Builder inputs remain available.');
})().catch(error=>{console.error(error);process.exit(1)});
