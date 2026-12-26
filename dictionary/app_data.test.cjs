const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');

const appDir = __dirname;
const dataDir = path.join(appDir, 'app_data');
const sourceFiles = [
  'dictionary_entries.csv', 'dictionary_senses.csv', 'dictionary_examples.csv',
  'dictionary_families.json', 'grammar_guide.csv', 'expressions_app.json',
  'phrase_builder.json'
];
const html = fs.readFileSync(path.join(appDir, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(match => match[1].split('?')[0]);
assert.deepEqual(scripts, [
  './app_data/embedded_data.js',
  './app_data/audio_catalog.js',
  './app_data/phrase_builder_content.js',
  './app_data/conversations.js',
  './word-pop-data.js',
  './game-mix.js',
  './game-voice.js',
  './word-pop.js',
  './rush.js',
  './flow.js',
  './your-turn.js',
  './script.js',
  './conversations.js',
  './app_data/raft_story.js',
  './story-art.js',
  './story-audio.js',
  './stories.js',
  './home.js'
]);
const bundleContext = vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(dataDir,'embedded_data.js'),'utf8'),bundleContext);
vm.runInContext(fs.readFileSync(path.join(dataDir,'audio_catalog.js'),'utf8'),bundleContext);
vm.runInContext(fs.readFileSync(path.join(dataDir,'conversations.js'),'utf8'),bundleContext);
const conversationScenes = bundleContext.window.CELAN_CONVERSATIONS;
const conversationCategories = bundleContext.window.CELAN_CONVERSATION_CATEGORIES;
assert.equal(conversationCategories.length, 7);
assert.equal(new Set(conversationCategories.map(category => category.id)).size, conversationCategories.length);
assert.ok(conversationScenes.length >= 70, 'the library has at least ten scenes in all seven categories');
assert.equal(new Set(conversationScenes.map(scene => scene.id)).size, conversationScenes.length);
assert.equal(new Set(conversationScenes.map(scene => scene.audioPath)).size, conversationScenes.length, 'each scene uses a distinct recording');
for (const category of conversationCategories) {
  assert.ok(conversationScenes.filter(scene => scene.categoryId === category.id).length >= 10, `${category.title} needs at least ten conversations`);
}
assert.ok(conversationScenes.every(scene => conversationCategories.some(category => category.id === scene.categoryId)));
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'people-connection').slice(0, 5), scene => scene.title), ['Your name', 'My sister', 'The teacher', 'This one is for you', 'A song before good night']);
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'everyday-needs').slice(0, 8), scene => scene.title), ['The blue tunic', 'A coat for the cold', 'The blue glove', 'The wet shirt', 'The wind and the window', 'Wood for the hearth', 'The hot tea', 'Taste it again']);
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'asking-help').slice(0, 6), scene => scene.title), ['Two jobs in the kitchen', 'The awl', 'The heavy end', 'Bring the bowls here', 'The chair', 'The door']);
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'plans-invitations').slice(0, 8), scene => scene.title), ['Learn the song', 'Dance or play?', 'Who will win?', 'Coming along', 'Not this afternoon', 'A better time', "Let's sit", 'The walk home']);
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'things-places').slice(0, 9), scene => scene.title), ['Under the tree', 'Which stall?', 'The wrong door', 'The missing knife', 'The road, not the bridge', 'Behind the toolkit', 'The one by you', 'Whose left?', 'How far from here?']);
assert.deepEqual(Array.from(conversationScenes.filter(scene => scene.categoryId === 'amounts-sharing').slice(0, 9), scene => scene.title), ['Three seeds', 'Just a little water', 'Three coins', 'The last bread', 'One for each', 'Half the water', 'Keep a quarter', 'At least five', 'No more than two']);
const checkedSceneIds = new Set();
for (const [file,categoryId] of [['everyday_needs_timing.json','everyday-needs'],['asking_help_timing.json','asking-help'],['plans_invitations_timing.json','plans-invitations'],['things_places_timing.json','things-places'],['amounts_sharing_timing.json','amounts-sharing'],['category_completion_timing.json',null]]) {
 const timings = JSON.parse(fs.readFileSync(path.join(appDir, '..', 'outputs/conversation_player', file), 'utf8'));
 for (const timing of timings) {
  const scene = conversationScenes.find(scene => scene.id === (timing.id || `volume-01-scene-${String(timing.number).padStart(2, '0')}`));
  assert.ok(scene, 'a checked scene must appear in the app');
  assert.ok(!checkedSceneIds.has(scene.id), 'timing evidence must not duplicate a scene');
  checkedSceneIds.add(scene.id);
  assert.equal(scene.categoryId, categoryId || timing.categoryId);
  assert.equal(scene.duration, timing.frames / (timing.sample_rate || 44100), 'duration must match decoded audio');
  assert.equal(createHash('sha256').update(fs.readFileSync(path.join(appDir, '..', 'audio', scene.audioPath))).digest('hex'), timing.audio_sha256, 'timings must describe the currently linked recording');
  assert.deepEqual(Array.from(scene.turns, turn => turn.start), timing.turn_starts);
  for (const turn of scene.turns.slice(1)) {
    assert.ok(timing.pauses.some(([start, end]) => turn.start >= start && turn.start <= end), 'a speaker boundary must fall inside a measured pause');
  }
 }
}
const originalSceneIds = new Set([1,2,3,16,30].map(number => `volume-01-scene-${String(number).padStart(2, '0')}`));
for (const scene of conversationScenes) {
  assert.ok(originalSceneIds.has(scene.id) || checkedSceneIds.has(scene.id), `${scene.id} is missing timing evidence`);
}
for (const scene of bundleContext.window.CELAN_CONVERSATIONS) {
  assert.ok(fs.statSync(path.join(appDir, '..', 'audio', scene.audioPath)).size > 0, 'conversation recording is missing');
  const guide = fs.readFileSync(path.join(appDir, '..', 'audio', path.dirname(scene.audioPath), 'CELAN_AND_ENGLISH.md'), 'utf8');
  const sourceNumber = Number(scene.id.match(/scene-(\d+)$/)[1]);
  const sourceSection = [...guide.matchAll(/^## (\d+)\. [^\n]+\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].find(match => Number(match[1]) === sourceNumber);
  assert.ok(sourceSection, `${scene.id} must identify a section in its source guide`);
  const sourceTurns = [...sourceSection[2].matchAll(/^\| ([^|]+?) \| `([^`]+)` \| (.*?) \|$/gm)].map(match => ({speaker:match[1], celan:match[2], english:match[3]}));
  assert.deepEqual(Array.from(scene.turns, turn => ({speaker:turn.speaker, celan:turn.celan, english:turn.english})), sourceTurns, `${scene.id} must retain every source turn in order`);
  let end = 0;
  for (const turn of scene.turns) {
    assert.equal(turn.start, end, 'conversation timing has a gap or overlap');
    assert.ok(turn.end > turn.start, 'conversation timing is empty or reversed');
    assert.ok(guide.includes(`| ${turn.speaker} | \`${turn.celan}\` | ${turn.english} |`), 'conversation text differs from its bilingual guide');
    end = turn.end;
  }
  assert.equal(end, scene.duration, 'conversation timing extends past the recording');
}
const bundle = bundleContext.window.EMBEDDED_DATA;
const audio = bundleContext.window.CELAN_AUDIO_CATALOG;
const pendingAudio=JSON.parse(fs.readFileSync(path.join(appDir,'audio_pending.json'),'utf8'));
assert.equal(Object.keys(audio.headwords).length,1503);
assert.equal(Object.keys(audio.variants).length,210);
const expressionsDir=path.join(appDir,'..','audio','expressions');
const expressionFileCount=fs.readdirSync(expressionsDir).filter(name=>/^volume_\d{3}$/.test(name)).reduce((count,name)=>
  count+fs.readdirSync(path.join(expressionsDir,name)).filter(file=>file.endsWith('.mp3')&&!file.startsWith('ERROR_')).length,0);
assert.equal(Object.keys(audio.phrases).length,expressionFileCount);
assert.equal(audio.exampleAliases['text:li-seren-en, var nor varthas shenakar?'],'PE-V3-0005');
for(const [alias, source] of Object.entries(audio.exampleAliases)){
  assert.ok(audio.phrases[source],`example alias has no playable source: ${alias}`);
}
for(const clips of [audio.headwords,audio.variants,audio.phrases]){
  for(const clip of Object.values(clips)){
    const file=path.join(appDir,'..','audio',decodeURIComponent(clip.path));
    assert.ok(fs.existsSync(file),`missing playable audio: ${file}`);
    assert.ok(!path.basename(file).startsWith('ERROR_'),`flagged audio reached app: ${file}`);
  }
}
assert.deepEqual(Object.keys(bundle).sort(),sourceFiles.slice().sort());
for(const name of sourceFiles){
  assert.equal(bundle[name],fs.readFileSync(path.join(dataDir,name),'utf8'),name+' differs from offline bundle');
}
const appScript = fs.readFileSync(path.join(appDir,'script.js'),'utf8');
for(const name of sourceFiles){
  assert.match(appScript,new RegExp('\\./app_data/'+name.replaceAll('.','\\.')));
}
for(const oldName of ['lexicon.csv','phrases_and_examples.csv','grammar_rules.csv','display_content.js','grammar_content.js']){
  assert.equal(fs.existsSync(path.join(dataDir,oldName)),false,oldName+' belongs in source_history');
}
const parseCsv=text=>{
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<text.length;i++){const ch=text[i];if(quoted){if(ch==='"'&&text[i+1]==='"'){cell+='"';i++;}else if(ch==='"')quoted=false;else cell+=ch;}else if(ch==='"')quoted=true;else if(ch===','){row.push(cell);cell='';}else if(ch==='\n'){row.push(cell);rows.push(row);row=[];cell='';}else if(ch!=='\r')cell+=ch;}
  if(row.length||cell){row.push(cell);rows.push(row);}const [headers,...data]=rows;return data.map(cells=>Object.fromEntries(headers.map((h,i)=>[h,cells[i]||''])));
};
const entries=parseCsv(bundle['dictionary_entries.csv']);
const variantIds=new Set(entries.flatMap(row=>{
  const variants=(JSON.parse(row.metadata_json||'null')||{}).variants||[];
  return variants.map((_,index)=>`${row.id}#v${String(index+1).padStart(2,'0')}`);
}));
const pendingVariantIds=new Set(pendingAudio.variants||[]);
assert.equal(pendingVariantIds.size,(pendingAudio.variants||[]).length,'duplicate pending variant ID');
for(const id of pendingVariantIds)assert.ok(!audio.variants[id],'recorded variant is also marked pending: '+id);
assert.deepEqual(new Set([...Object.keys(audio.variants),...pendingVariantIds]),variantIds,'variant audio and pending IDs differ from dictionary forms');
const senses=parseCsv(bundle['dictionary_senses.csv']);
const examples=parseCsv(bundle['dictionary_examples.csv']);
const families=JSON.parse(bundle['dictionary_families.json']);
const grammarRows=parseCsv(bundle['grammar_guide.csv']);
const grammar={
  rules:grammarRows.filter(row=>row.record_type==='rule'),
  lessons:grammarRows.filter(row=>row.record_type==='lesson'),
  companions:grammarRows.filter(row=>row.record_type==='companion')
};
assert.equal(fs.existsSync(path.join(dataDir,'grammar_guide.json')),false,'old grammar JSON must not be a second app source');
const expressions=JSON.parse(bundle['expressions_app.json']);
assert.equal(entries.length,1503);
assert.equal(senses.filter(row=>row.visible==='Yes').length,1575);
assert.equal(examples.length,9298);
for (const [i, pronoun] of ['inko','yako','lako'].entries()) {
  for (const n of [i+1,i+4]) {
    const id='PE-SD1-000'+n;
    const rows=examples.filter(row=>row.entry_id===id);
    assert.deepEqual(rows.map(row=>row.headword_id).sort(),[pronoun,'serdel'].sort());
    assert.ok(rows.every(row=>row.celan_text.toLowerCase().includes('serdel '+pronoun)));
    assert.equal(audio.phrases[id]?.voice,n<=3?'Ehshara':'Ayinde');
  }
}
assert.equal(grammar.rules.length,52);
assert.equal(grammar.lessons.length,8);
assert.equal(grammar.companions.length,1);
const meaningRule=grammar.rules.find(row=>row.id==='GR-V1-0008');
assert.equal(meaningRule.original_wording,'Celan terms prioritize relationships and qualities over rigid definitions. For example:','the source principle must remain intact');
assert.equal(grammar.lessons[0].id,'LESSON-MEANING','the meaning lesson should open the chapter index');
assert.equal(grammar.lessons[0].featuredRuleId,meaningRule.id,'the chapter must open the original expanded rule');
assert.equal(meaningRule.lessonId,grammar.lessons[0].id);
const meaningSections=JSON.parse(meaningRule.guideSections);
const meaningText=JSON.stringify(meaningSections);
for(const sourceId of ['PE-ER2-0078','PE-HLPS1-0011','PE-V4-0082','PE-V1-0006','PE-ER2-0013','PE-V1-0007']){
  const example=examples.find(row=>row.entry_id===sourceId);
  assert.ok(example,`missing teaching source ${sourceId}`);
  assert.ok(meaningText.includes(example.celan_text)&&meaningText.includes(example.translation),`the lesson must use the current approved example and translation: ${sourceId}`);
}
const meaningPractice=meaningSections.flatMap(section=>section.practice||[]);
assert.equal(meaningPractice.length,4);
assert.ok(meaningPractice.every(item=>item.prompt&&item.answer),'practice questions need explanations');
assert.equal(new Set(grammarRows.map(row=>`${row.record_type}:${row.id}`)).size,grammarRows.length,'duplicate grammar CSV record');
for(const row of grammarRows){
  assert.ok(['rule','lesson','companion'].includes(row.record_type),'invalid grammar CSV row type');
  assert.ok(JSON.parse(row._fields).includes('id'),'grammar CSV row is missing its ID field');
  JSON.parse(row._types);
  for(const field of ['guideSections','relatedHeadwords','childRuleIds'])if(row[field])JSON.parse(row[field]);
}
assert.equal(expressions.length,108);
const ids=new Set(entries.map(row=>row.id));
assert.equal(ids.size,entries.length,'duplicate headword ids');
for(const row of senses)assert.ok(ids.has(row.headword_id),'orphan sense: '+row.headword_id);
for(const row of examples){
  assert.ok(ids.has(row.headword_id),'orphan example: '+row.headword_id);
  assert.ok(['direct','related','teaching'].includes(row.section),'invalid example section');
  const aliasKey=row.entry_id||`text:${row.celan_text.trim().toLowerCase()}`;
  assert.ok(audio.phrases[row.entry_id]||audio.phrases[audio.exampleAliases[aliasKey]]||pendingAudio.examples.includes(row.entry_id),`example has no audio or explicit pending record: ${row.celan_text}`);
}
for(const row of entries){
  const family=families[row.id];
  assert.ok(family,'missing family record: '+row.id);
  assert.equal(new Set((family.relatedEntries||[]).map(related=>related.id)).size,(family.relatedEntries||[]).length,row.id+' has duplicate related words');
  JSON.parse(row.override_json);JSON.parse(row.metadata_json);
  for(const related of family.relatedEntries||[])assert.ok(ids.has(related.id),row.id+' has broken related-word link to '+related.id);
  for(const component of family.components||[])if(component.target)assert.ok(ids.has(component.target),row.id+' has broken component link to '+component.target);
  const visibleSenseIds=new Set(senses.filter(sense=>sense.headword_id===row.id&&sense.visible==='Yes').map(sense=>sense.sense_id));
  const componentIds=new Set((family.components||[]).map(component=>component.id));
  for(const scope of [family.morphologySenseIds||[],family.familySenseIds||[]])for(const senseId of scope)assert.ok(visibleSenseIds.has(senseId),row.id+' has a broken word-building meaning link: '+senseId);
  for(const analysis of family.morphologyAnalyses||[]){
    for(const componentId of analysis.componentIds)assert.ok(componentIds.has(componentId),row.id+' has a broken word-part link: '+componentId);
    for(const senseId of analysis.senseIds||[])assert.ok(visibleSenseIds.has(senseId),row.id+' has a broken analysis meaning link: '+senseId);
  }
}
const orderReport=parseCsv(fs.readFileSync(path.join(appDir,'..','outputs','app_display_checks','pass2_order_changes.csv'),'utf8'));
assert.equal(orderReport.length,228,'Pass 2 order review is incomplete');
const letters=value=>value.toLowerCase().replace(/[^a-z]/g,'');
for(const row of orderReport){
  const entry=entries.find(entry=>entry.headword===row.headword);
  assert.ok(entry,'order review names a missing headword: '+row.headword);
  const actual=families[entry.id].components.map(part=>part.form).join(' + ');
  // The cleanup identifies this relational ending as the suffix -esh. Its
  // recorded component order is unchanged; retain the earlier report as history.
  const expected=row.headword==='Zhivokesh'?'Zhi + vok + -esh':row.after;
  assert.equal(actual,expected,row.headword+' has not kept its reviewed word-part order');
  assert.equal(letters(actual),letters(row.headword),row.headword+' parts do not spell the headword');
}
const senseKeys=new Set();
const senseIds=new Set();
for(const row of senses){
  const key=row.headword_id+'/'+row.sense_order;
  assert.ok(!senseKeys.has(key),'duplicate sense position: '+key);senseKeys.add(key);
  assert.ok(row.sense_id,'missing permanent sense id: '+key);
  assert.ok(!senseIds.has(row.sense_id),'duplicate permanent sense id: '+row.sense_id);
  senseIds.add(row.sense_id);
}
const exampleKeys=new Set();
for(const row of examples){const key=row.headword_id+'/'+row.section+'/'+row.display_order;assert.ok(!exampleKeys.has(key),'duplicate example position: '+key);exampleKeys.add(key);}
const kinds=new Set(['sentence','phrase','idiom','teaching','historical','related','related_phrase','related_idiom']);
const visibleById=new Map(senses.filter(row=>row.visible==='Yes').map(row=>[row.sense_id,row]));
let explicitExampleLinks=0;
for(const row of examples){
  assert.ok(kinds.has(row.display_kind),'missing example display kind: '+row.headword_id+'/'+row.display_order);
  if(row.sense_id){
    explicitExampleLinks++;
    assert.equal(visibleById.get(row.sense_id)?.headword_id,row.headword_id,'broken example meaning link: '+row.sense_id);
    assert.equal(visibleById.get(row.sense_id)?.meaning,row.sense_meaning,'example meaning wording differs from its link: '+row.sense_id);
  }
}
assert.equal(explicitExampleLinks,312,'meaning links should remain explicit');
assert.deepEqual(pendingAudio.headwords.slice().sort(),entries.filter(e=>!audio.headwords[e.id]).map(e=>e.id).sort());
assert.equal(audio.headwords.kadzhiren.voice,'Braon','brother must use the user-supplied standalone Braon recording');
for(const [id,meaning] of [['vethkinn','Yesterday'],['thalkinn','Today'],['shalkinn','Tomorrow']]){
  assert.equal(senses.find(s=>s.sense_id===id+'-s1').meaning,meaning);
  assert.equal(audio.headwords[id].voice,'Ehshara');
  for(const ex of examples.filter(e=>e.sense_id===id+'-s1')){
    assert.match(audio.phrases[ex.entry_id].voice,/^Ayinde/);
  }
  assert.deepEqual(families[id].components.map(c=>c.target),[id.slice(0,-4),'kinn']);
  assert.equal(examples.filter(e=>e.sense_id===id+'-s1'&&e.translation.toLowerCase().includes(meaning.toLowerCase())).length,2);
}
assert.deepEqual(pendingAudio.examples,examples.filter(e=>e.source_section===pendingAudio.batch&&!audio.phrases[e.entry_id]).map(e=>e.entry_id));
for(const id of ['PE-KIN1-0001','PE-KIN1-0002']){
  assert.match(audio.phrases[id]?.voice||'',/^Ayinde/,'approved brother example needs its replacement recording');
  assert.ok(!pendingAudio.examples.includes(id),'approved example must leave the pending list');
}
for(const entryId of pendingAudio.examples){
  assert.ok(examples.some(row=>row.entry_id===entryId&&row.source_section===pendingAudio.batch),'pending audio must identify an approved example: '+entryId);
}
for(const key of pendingAudio.headwords){
  assert.ok(entries.some(row=>row.id===key&&row.approval_batch===pendingAudio.batch),'missing approved headword: '+key);
  assert.ok(examples.filter(row=>row.headword_id===key&&row.sense_id===key+'-s1').length>=2,'new word needs at least two meaning-linked examples: '+key);
}
assert.equal(senses.find(row=>row.sense_id==='sha-s1').meaning,'How; optional content-question particle requesting a manner method or means');
assert.ok(senses.find(row=>row.sense_id==='sha-s2'&&row.visible==='Yes'),'distance question must preserve both Sha meanings');
assert.equal(families.zharin.components.find(part=>part.form==='arin').target,'arin','Zharin must link to the approved Arin word');
for(const id of ['GR-DQL1-0001','GR-DQL1-0002','GR-DQL1-0003']){
  assert.ok(grammar.rules.some(row=>row.id===id&&row.review_status==='Approved'),'missing approved grammar: '+id);
  assert.ok(JSON.parse(grammar.rules.find(row=>row.id==='LESSON-SENTENCE-SHAPE').childRuleIds).includes(id),'new grammar missing from lesson: '+id);
}
for(const retiredId of ['esh-s3','lian-s3','aen-s3','vaar-s3','thalor-s1','-en-s2','li--s2']){
  assert.ok(!senses.some(row=>row.sense_id===retiredId),'retired duplicate meaning remains visible: '+retiredId);
}
for(let n=1;n<=14;n++){
  const entryId=`PE-AUD104-${String(n).padStart(4,'0')}`;
  assert.equal(examples.filter(row=>row.entry_id===entryId).length,1,'missing new editorial example: '+entryId);
}
assert.equal(examples.filter(row=>row.entry_id==='PE-V3-0046').length,6,'Kalvokesh example should appear under five words and as a related -esh form');
assert.ok(examples.filter(row=>row.entry_id==='PE-V3-0046').every(row=>row.celan_text==='rinaen kalvokesh an dren ser belvok.'),'Kalvokesh wording differs across pages');
assert.deepEqual(families['kalvokesh'].components.map(part=>part.form),['Kalvok','-esh']);
assert.ok(families['-esh'].relatedEntries.some(row=>row.id==='kalvokesh'));
assert.equal(expressions.find(row=>row.expression_id==='EX-SRC-LX-V2-0221')?.dictionary_headwords,"Vaar'a!",'relief expression must link to its dictionary page');
assert.ok(!senses.some(row=>row.sense_id==='dren-s3'),'retired Dren river meaning remains visible');
assert.equal(senses.find(row=>row.sense_id==='dro-s3')?.meaning,'River / waterway; a flowing body of physical water');
assert.equal(examples.find(row=>row.headword_id==='dro'&&row.entry_id==='PE-GCI1-0048')?.sense_id,'dro-s3');
assert.equal(examples.find(row=>row.headword_id==='dro'&&row.entry_id==='PE-SRD1-0014')?.sense_id,'dro-s2');
for(const senseId of ['rethlian-s3','lianeth-s2','kor-s1','pral-s1','lianrethshen-s1','vaarshen-s1','jorvar-s1','em-s2','vrak-s2']){
  assert.ok(!senses.some(row=>row.sense_id===senseId),'merged or moved 101–165 meaning remains in the app: '+senseId);
}
assert.equal(senses.find(row=>row.sense_id==='kel-s2')?.word_type,'Verb','Kel names as a verb, not a noun');
assert.equal(senses.find(row=>row.sense_id==='pralor-s1')?.meaning,'Table, Flat Surface','Table remains under Pralor');
for(const [headword,entryId,senseId] of [
  ['lianor','PE-V3-0058','lianor-s2'],['kel','PE-PFM1-0001','kel-s2'],
  ['rethlian','PE-V4-0003','rethlian-s1'],['rethlian','PE-V3-0013','rethlian-s2'],
  ['velmarin','PE-V4-0068','velmarin-s1'],['velmarin','PE-V3-0050','velmarin-s2'],
  ['drenkorath','PE-V3-0099','drenkorath-s1'],['drenkorath','PE-V4-0106','drenkorath-s2'],
  ['pralor','PE-V4-0020','pralor-s1'],['lianeth','PE-V4-0001','lianeth-s1'],
  ['lianrethshen','PE-PFM1-0071','lianrethshen-s2'],['vaarshen','PE-PFM1-0074','vaarshen-s2'],
  ['jorvar','PE-TVO1-0050','jorvar-s2'],['em','PE-DR2-0005','em-s1'],
  ['vrak','PE-DR2-0008','vrak-s1'],['nor-ka','PE-V4-0009','nor-ka-s1'],
  ['nor-ka','PE-V4-0105','nor-ka-s2']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved 101–165 meaning link: '+headword+'/'+entryId);
}
assert.equal(examples.find(row=>row.headword_id==='tenar'&&row.entry_id==='PE-V3-0203')?.display_kind,'teaching','ten plus one is a number illustration, not a sentence');
for(const senseId of ['kor-s2','pral-s2','thael-s2']){
  assert.ok(!examples.some(row=>row.sense_id===senseId),'101–165 held meaning received a direct link: '+senseId);
}
for(const senseId of ['kal-s2','kalor-s2','seren-s2','vaar-s2']){
  assert.ok(!senses.some(row=>row.sense_id===senseId),'retired meaning remains in the app: '+senseId);
}
assert.equal(senses.find(row=>row.sense_id==='kalor-s1')?.meaning,'Courage / Strength of Spirit / Willpower');
assert.equal(senses.find(row=>row.sense_id==='vaar-s1')?.meaning,'Peace / Unity / Calm');
for(const [headword,entryId,senseId] of [
  ['kal','PE-ER2-0074','kal-s1'],['kal','PE-FAP1-0001','kal-s3'],
  ['kalor','PE-V3-0110','kalor-s1'],['seren','PE-ER2-0029','seren-s1'],
  ['vaar','PE-S3-0014','vaar-s1']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved 51–60 meaning link: '+headword+'/'+entryId);
}
assert.ok(!senses.some(row=>row.sense_id==='vaar-s3'),'Vaar interjection should use its own Vaar\'a! headword');
assert.equal(examples.find(row=>row.headword_id==="vaar'a"&&row.entry_id==='PE-AUD104-0014')?.sense_id,"vaar'a-s1");
assert.equal(examples.filter(row=>row.entry_id==='PE-V3-0110'&&row.translation==='Go in strength and balance!').length,4,'Kalor command translation should agree on every page');
for(const senseId of ['lorin-s2','rath-s3','krezor-s2','phelvin-s2','belshara-s4','jorvak-s2','welrim-s1','xilvar-s2','belshara-s1']){
  assert.ok(!senses.some(row=>row.sense_id===senseId),'merged or superseded 61–100 meaning remains in the app: '+senseId);
}
for(const [headword,entryId,senseId] of [
  ['lorin','PE-CNE1-0028','lorin-s1'],['lorin','PE-ER2-0026','lorin-s3'],
  ['rath','PE-V2-0037','rath-s1'],['rath','PE-V3-0028','rath-s2'],
  ['fah','PE-V3-0060','fah-s1'],['reth','PE-ICAES1-0057','reth-s1'],
  ['reth','PE-V4-0083','reth-s2'],['dral','PE-V3-0064','dral-s1'],
  ['tal','PE-V2-0044','tal-s1'],['tal','PE-NE1-0033','tal-s2'],
  ['lun','PE-FAP1-0025','lun-s1'],['lun','PE-LPC1-0001','lun-s3'],
  ['kaleth','PE-SP2-0004','kaleth-s1'],['kaleth','PE-TM1-0003','kaleth-s2'],
  ['krezor','PE-TM1-0020','krezor-s1'],['krezor','PE-V4-0023','krezor-s3'],
  ['phelvin','PE-V4-0059','phelvin-s1'],['jorvak','PE-V2-0057','jorvak-s1'],
  ['welrim','PE-V2-0023','welrim-s2'],['xilvar','PE-V2-0027','xilvar-s1'],
  ['belshara','PE-ER2-0012','belshara-s2'],['belshara','PE-V4-0002','belshara-s3'],
  ['belshara','PE-V4-0072','belshara-s2'],['felorin','PE-V2-0084','felorin-s2'],
  ['zhelvek','PE-V2-0077','zhelvek-s1'],['zhelvek','PE-CNE1-0014','zhelvek-s2'],
  ['eshvelaneth','PE-V2-0122','eshvelaneth-s1'],['eshvelaneth','PE-V3-0098','eshvelaneth-s2'],
  ['lianor','PE-V4-0074','lianor-s1']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved 61–100 meaning link: '+headword+'/'+entryId);
}
assert.ok(!examples.some(row=>row.sense_id==='felorin-s1'),'unsupported coral-reef meaning received an example');
for(const entryId of ['PE-V2-0019','PE-V2-0065'])assert.ok(!examples.some(row=>row.entry_id===entryId),'old sentence still visible: '+entryId);
assert.deepEqual(families['xilvar'].familyRoots,['XIL'],'Xilvar must not inherit the unrelated movement Var family');
assert.equal(families['xilvar'].components.find(part=>part.form==='var')?.kind,'local','Xilvar var is a local seasoning part');
assert.ok(!families['var'].relatedEntries.some(row=>row.id==='xilvar'),'Var must not link to the unrelated spice');
assert.ok(!families['var-'].relatedEntries.some(row=>row.id==='xilvar'),'Var- must not link to the unrelated spice');
assert.deepEqual(families['krezor'].components.map(part=>part.form),['Krez','-or'],'Krezor must show the approved two-part spelling');
assert.deepEqual(senses.filter(row=>row.headword_id==='morldren').map(row=>row.meaning),['Waterfall'],'Morldren has one approved meaning');
assert.deepEqual(senses.filter(row=>row.headword_id==='xarvel').map(row=>row.meaning),['Veiled meal (covered meal)'],'Xarvel has one meaning with both English wordings');
assert.equal(senses.find(row=>row.sense_id==='thalor-s2')?.meaning,'Outside; not within something');
assert.ok(!examples.some(row=>row.entry_id==='PE-V3-0027'),'the mountain-waters mismatch must not reach students');
assert.ok(!JSON.stringify(grammar).toLowerCase().includes('mountain waters'),'the mountain-waters mismatch must not remain in the grammar guide');
for(const [entryId,senseId] of [['PE-DR2-0012','thalor-s2'],['PE-V4-0085','thalor-s2'],['PE-HTS1-0087','shentalzhael-s2'],['PE-HTS1-0088','shentalzhael-s1']]){
  assert.equal(examples.find(row=>row.entry_id===entryId&&row.headword_id===senseId.split('-s')[0])?.sense_id,senseId,'wrong reviewed meaning link: '+entryId);
}
for(const [headword,entryId,senseId] of [
  ['ya','PE-V4-0059','ya-s1'],['ya','PE-V4-0074','ya-s2'],
  ['var','PE-SP2-0002','var-s1'],['var','PE-EGE1-0011','var-s2'],
  ['ser','PE-V1-0002','ser-s1'],['ser','PE-V1-0011','ser-s2'],
  ['ser','PE-V4-0082','ser-s3'],['thal','PE-ER2-0013','thal-s1']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved first-50 meaning link: '+entryId);
}
assert.equal(examples.find(row=>row.headword_id==='ilin'&&row.entry_id==='PE-V4-0058')?.sense_id,'ilin-s1','Ilin bread sentence should show the single inclusive pronoun meaning');
assert.ok(!senses.some(row=>row.sense_id==='ilin-s2'),'duplicate Ilin meaning must be merged');
assert.ok(!senses.some(row=>row.sense_id==='an-s1'),'duplicate spatial An meaning must be merged');
assert.equal(senses.find(row=>row.sense_id==='an-s2')?.meaning,'At / in / on (spatial place)');
for(const [headword,entryId,senseId] of [
  ['ka','PE-V1-0034','ka-s1'],['ka','PE-ER2-0025','ka-s2'],
  ['an','PE-V2-0007','an-s2'],['nor','PE-ER2-0026','nor-s1'],
  ['nor','PE-V2-0007','nor-s2'],['esh','PE-EGE1-0058','esh-s1'],
  ['esh','PE-V1-0037','esh-s2'],['morl','PE-S4A-0001','morl-s1'],
  ['morl','PE-ER2-0036','morl-s3']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved first-50 meaning link: '+entryId);
}
assert.ok(!examples.some(row=>row.headword_id==='esh'&&row.sense_id==='esh-s3'),'relational -esh illustration remains on hold');
for(const senseId of ['shal-s2','thar-s2','vethor-s2','lian-s2','shalor-s1','shalor-s2']){
  assert.ok(!senses.some(row=>row.sense_id===senseId),'moved or duplicate meaning remains visible: '+senseId);
}
for(const [headword,entryId,senseId] of [
  ['terra','PE-V4-0061','terra-s1'],['terra','PE-ER2-0044','terra-s2'],
  ['dren','PE-V1-0001','dren-s1'],['shal','PE-V1-0034','shal-s1'],
  ['shalaen','PE-V3-0057','shalaen-s1'],['krez','PE-CNE1-0051','krez-s1'],
  ['thar','PE-V3-0076','thar-s1'],['thar-ka','PE-V4-0004','thar-ka-s1'],
  ['vethor','PE-ER2-0012','vethor-s1'],['vethoraen','PE-V4-0024','vethoraen-s1'],
  ['shara','PE-ER2-0018','shara-s1'],['shara','PE-EGE1-0052','shara-s2'],
  ['rathor','PE-V3-0141','rathor-s1'],['rathor','PE-NE1-0063','rathor-s2'],
  ['shalor','PE-V2-0042','shalor-s3'],['thaal','PE-ER2-0028','thaal-s1'],
  ['thaal','PE-ER2-0027','thaal-s2'],['lian','PE-V3-0076','lian-s1'],
  ['lianaen','PE-V2-0042','lianaen-s1'],['aen','PE-DR2-0015','aen-s1'],
  ['aen','PE-DR2-0006','aen-s2']
]){
  assert.equal(examples.find(row=>row.headword_id===headword&&row.entry_id===entryId)?.sense_id,senseId,'approved first-50 meaning link: '+headword+'/'+entryId);
}
assert.equal(examples.find(row=>row.headword_id==='thar'&&row.entry_id==='PE-V4-0004')?.section,'related','Thar-ka sentence should not be direct usage of Thar');
for(const senseId of ['dren-s3','lian-s3','aen-s3']){
  assert.ok(!examples.some(row=>row.sense_id===senseId),'held meaning received an example: '+senseId);
}
assert.equal(examples.filter(row=>row.headword_id==='li-'&&row.celan_text==='var Li-Ya an dren.').length,1,'overlapping Li- meanings should share one general illustration');
assert.equal(examples.find(row=>row.headword_id==='-el'&&row.celan_text==='rinaen Ohmbaen-el an shalor.')?.translation,'The beloved is at the sanctuary.','-el illustration must not add an unexpressed possessor');
assert.equal(senses.find(row=>row.sense_id==='eth-s3')?.word_type,'Noun','standalone Eth must be a noun');
assert.equal(examples.filter(row=>row.headword_id==='eth'&&row.entry_id==='PE-109-ETH-0001'&&row.sense_id==='eth-s3').length,1,'standalone Eth example must appear on its own page');
assert.ok(!examples.some(row=>row.headword_id==='eth'&&row.section==='related'),'suffix illustrations must not remain on standalone Eth');
assert.ok(!senses.some(row=>row.sense_id==='eth-s1'||row.sense_id==='eth-s2'),'old duplicate Eth suffix meanings must be retired');
assert.equal(senses.find(row=>row.sense_id==='-eth-s1')?.word_type,'Suffix','quality -eth must remain a suffix');
assert.equal(senses.find(row=>row.sense_id==='-eth-s2')?.word_type,'Suffix','ritual -eth must remain a suffix');
assert.equal(examples.filter(row=>row.entry_id==='PE-ER2-0007'&&row.celan_text.includes('trakorin')).length,6,'counted boots must use the approved plural on every page');
assert.ok(!ids.has('tl-') && !ids.has('-vel'),'retired root and suffix must not appear as app headwords');
assert.equal(senses.find(row=>row.sense_id==='im-s2').visible,'No','unsettled Im particle must be hidden');
assert.equal(examples.find(row=>row.entry_id==='PE-SET1-0001').sense_id,'-el-s1','approved affectionate form must appear under -el');
assert.equal(families['azfel'].familyRoots.includes('EL'),false,'Azfel must not inherit affectionate -el');
assert.equal(families['azfel'].components.map(part=>part.form).join(' + '),'Az + Fel','Azfel must show its approved parts');
assert.ok(families['fel'].relatedEntries.some(row=>row.id==='azfel'),'Azfel must appear in the Fel family');
assert.equal(families['xarvel'].familyRoots.includes('VEL'),false,'Xarvel must not inherit the wisdom root');
assert.ok(families['zhae-'].relatedEntries.some(row=>row.id==='zhaeaen'),'Zhaeaen must appear under Zhae-');
for(const retiredId of ['PE-V1-0015','PE-V1-0012'])assert.ok(!examples.some(row=>row.entry_id===retiredId),'retired sentence still appears in the app: '+retiredId);
assert.equal(examples.filter(row=>row.entry_id==='PE-V1-0009'&&row.display_kind==='phrase').length,2,'the old beloved boy phrase should appear as a phrase on both pages');
for(let i=1;i<=12;i++)assert.equal(examples.filter(row=>row.entry_id===`PE-LA1-${String(i).padStart(4,'0')}`&&row.sense_id&&row.display_kind==='sentence').length,1,'missing approved batch 01 sentence '+i);
const exportRows=parseCsv(fs.readFileSync(path.join(appDir,'exports','dictionary_entries.csv'),'utf8'));
assert.equal(exportRows.length,1575,'spreadsheet export is missing visible senses');
assert.deepEqual(new Set(exportRows.map(row=>row.sense_id)),new Set(senses.filter(row=>row.visible==='Yes').map(row=>row.sense_id)),'export sense IDs differ from visible app meanings');
const exportedSense=id=>exportRows.find(row=>row.sense_id===id);
for(const id of ['kadfel-s1','azfel-s1','theefel-s1','kadon-s1','aenvor-s1','sorl-s1','kalvar-s1','sharvar-s1','morlka-s1']){
  assert.equal(exportedSense(id).meaning_example_count,'2','approved batch 01 meaning needs two sentences: '+id);
}
assert.equal(exportedSense('aenor-s1').word_parts,'','ear must not inherit the moment breakdown');
assert.equal(exportedSense('aenor-s1').related_words,'','ear must not inherit the moment family');
assert.equal(exportedSense('aenor-s2').word_parts,'Aen + -or');
assert.ok(exportedSense('aenor-s2').related_words.includes('Aenaen'));
assert.equal(exportedSense('aivkorxar-s1').word_parts,'Aivkor + Xar');
assert.equal(exportedSense('dumaen-s1').word_parts,'','unresolved parts must stay out of the reader export');
for(const row of exportRows)assert.doesNotMatch(row.usage_note,/Retain as-is|Preserved as standalone root\/morpheme because source clearly defines it|The source gloss|Builds the approved|Source uses Ohnoshan|Names the organ without embedding an unapproved theory/i,'internal note leaked to export: '+row.sense_id);
for(const row of exportRows)assert.doesNotMatch(row.example_scope,/pending review|assignment pending/i,'internal review label leaked to export: '+row.sense_id);
const entryByName=new Map(entries.map(row=>[row.headword,row]));
for(const row of exportRows){
  const headword=entryByName.get(row.headword);
  const direct=examples.filter(example=>example.headword_id===headword.id&&example.section==='direct');
  const ordinary=direct.filter(example=>example.display_kind==='sentence');
  assert.equal(Number(row.example_count),direct.length,'wrong total example count: '+row.headword);
  assert.equal(Number(row.meaning_example_count),ordinary.filter(example=>example.sense_id===row.sense_id).length,'wrong meaning example count: '+row.sense_id);
  if(row.use_index==='1'){
    assert.equal(Number(row.word_example_count),ordinary.filter(example=>!example.sense_id).length,'wrong word-level example count: '+row.headword);
    assert.equal(Number(row.phrase_count),direct.filter(example=>example.display_kind==='phrase').length,'wrong phrase count: '+row.headword);
    assert.equal(Number(row.idiom_count),direct.filter(example=>example.display_kind==='idiom').length,'wrong idiom count: '+row.headword);
  }
  for(let i=1;i<=5;i++){
    if(!row[`example_${i}_celan`])continue;
    assert.ok(ordinary.some(example=>example.celan_text===row[`example_${i}_celan`]&&example.translation===row[`example_${i}_translation`]&&example.sense_id===row[`example_${i}_sense_id`]),'export preview differs from app example: '+row.sense_id);
    assert.ok(!row[`example_${i}_sense_id`]||row[`example_${i}_sense_id`]===row.sense_id,'example preview is on the wrong meaning: '+row.sense_id);
  }
}
console.log('PASS: the app reads only its seven approved content files; every placed sense and example has a headword; the offline bundle matches.');
