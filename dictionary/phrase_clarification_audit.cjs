// A reachable wording is a mechanical result. Review whether the branch
// matches the learner's intent before counting it as useful.
const everydayAudit=require('./phrase_everyday_audit.cjs');

module.exports=function auditClarifications(analyze,key,everyday=everydayAudit(analyze,[],analyze).results){
  function follow(input,trail){
    if(trail.some(step=>key(step.input)===key(input)))
      return [{input,trail,outcome:'cycle'}];
    const {mode,message,alternatives=[],choices}=analyze(input);
    if(choices.length)return [{
      input,trail,outcome:trail.some(step=>step.mode==='unsupported')?'related wording':'wording after clarification',
      choices:choices.map(c=>({text:c.text,source:c.source?.entry_id,note:c.note}))
    }];
    if(!alternatives.length)return [{input,trail,outcome:'no wording',message}];
    if(trail.length===3)return [{input,trail,outcome:'deeper review needed',message}];
    return alternatives.flatMap(next=>follow(next,[...trail,{input,mode,message}]));
  }
  const prompts=everyday.filter(row=>!row.forms.length).map(({input,topic,status})=>({
    input,topic,status,paths:follow(input,[])
  }));
  const totals={};
  for(const path of prompts.flatMap(prompt=>prompt.paths))
    totals[path.outcome]=(totals[path.outcome]||0)+1;
  return {prompts,totals};
};
