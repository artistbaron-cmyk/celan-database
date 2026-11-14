// Read-only review of the app's source data and its current display functions.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const project = path.resolve(__dirname, '../..');
const app = path.join(project, 'dictionary');
const data = path.join(app, 'app_data');
const dummy = () => ({dataset:{}, setAttribute(){}, addEventListener(){}, classList:{add(){},remove(){},toggle(){}}});
const context = vm.createContext({window:{},document:{documentElement:dummy(),getElementById:dummy},localStorage:{getItem(){return null},setItem(){}},console});
vm.runInContext(fs.readFileSync(path.join(data,'audio_catalog.js'),'utf8'),context);
let script = fs.readFileSync(path.join(app,'script.js'),'utf8');
script = script.slice(0, script.lastIndexOf('\nels.searchInput.addEventListener'));
vm.runInContext(script,context);
const readCsv = name => {
  context.rawCsv = fs.readFileSync(path.join(data,name),'utf8');
  return vm.runInContext('rowsToObjects(parseCsv(rawCsv))',context);
};
const headwords = readCsv('dictionary_entries.csv');
const senses = readCsv('dictionary_senses.csv');
const examples = readCsv('dictionary_examples.csv');
const grammar = readCsv('grammar_guide.csv');
const families = JSON.parse(fs.readFileSync(path.join(data,'dictionary_families.json'),'utf8'));
const expressions = JSON.parse(fs.readFileSync(path.join(data,'expressions_app.json'),'utf8'));
const bundleContext = vm.createContext({window:{}});
vm.runInContext(fs.readFileSync(path.join(data,'embedded_data.js'),'utf8'),bundleContext);
const bundleParity = Object.entries(bundleContext.window.EMBEDDED_DATA).map(([name,text]) => ({name,matches:text===fs.readFileSync(path.join(data,name),'utf8')}));
context.reviewData = {headwords,senses,examples,families};
vm.runInContext(`
  const reviewById = new Map();
  for (const row of reviewData.headwords) {
    const group={id:row.id,term:row.headword,override:JSON.parse(row.override_json||'{}'),canonicalMetadata:JSON.parse(row.metadata_json||'null'),uses:[],englishSenses:[]};
    reviewById.set(row.id,group); appHeadwords.set(row.id,group);
  }
  for (const row of reviewData.senses) {
    const use={senseId:row.sense_id,type:row.word_type,meaning:row.meaning,usage:row.usage_note,rootWord:row.root_word==='Yes'};
    reviewById.get(row.headword_id).uses.push(use);
    if(row.visible==='Yes')reviewById.get(row.headword_id).englishSenses.push(use);
  }
  state.groupedEntries=[...reviewById.values()];
  state.familyIndex=new Map(Object.entries(reviewData.families));
`,context);
const entries = headwords.map(row => {
  context.reviewId = row.id;
  const displayed = vm.runInContext(`(() => {
    const group=reviewById.get(reviewId),uses=displayUses(group),family=state.familyIndex.get(reviewId)||{};
    const building=visibleWordBuilding(group,family,uses,group.canonicalMetadata||{});
    return {uses:uses.map(use=>({...use,displayedUsage:displayUsageNote(use)})),morphologyAnalyses:building.morphologyAnalyses,visibleDerivations:building.visibleDerivations};
  })()`,context);
  return {...row,...displayed,examples:examples.filter(x=>x.headword_id===row.id),family:families[row.id]};
});
const entryMap = Object.fromEntries(entries.map(row=>[row.id,row]));
const voices = Object.values(context.window.CELAN_AUDIO_CATALOG.headwords).reduce((a,r)=>(a[r.voice]=(a[r.voice]||0)+1,a),{});
const evidence={scope:'Current app data and display functions; no historical/source tables loaded',bundleParity,counts:{headwords:headwords.length,visibleSenses:senses.filter(s=>s.visible==='Yes').length,examplePlacements:examples.length,expressions:expressions.length,expressionsWithoutNation:expressions.filter(e=>!e.origin_nation).length},voices,entries:entryMap,grammar,expressions};
fs.writeFileSync(path.join(__dirname,'app_evidence.json'),JSON.stringify(evidence,null,2)+'\n');
console.log(JSON.stringify({counts:evidence.counts,voices,bundleParity},null,2));
const noteTargets=['aen-','bel-','dren-','esh-','kel-','krez-','lian-','morl-','nor-','pralaen-','rath-','rin-','ser-','shal-','shara-','var-','vok-','zhir-','ven','vaneshem','kora','thalaneshen','vellian','vaaranoraen',"vaar'kelaen",'dresh','gora','gorm','hir','mara','naku','nderu','njor','noka','phelvin','rema','sadar','saren','sora','sura','tash','tir',"vaar'a"];
for(const id of noteTargets){const e=entryMap[id];console.log(JSON.stringify({id,visibleNotes:e?.uses.map(u=>u.displayedUsage).filter(Boolean),morphologyShown:e?.morphologyAnalyses.length,hiddenSenseNotes:senses.filter(s=>s.headword_id===id&&s.visible!=='Yes').map(s=>s.usage_note)}));}
