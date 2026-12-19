// Pure local English → Celan planner. No DOM, network, or audio side effects.
// Keep original spans for names. Normalization is for lookup only.
function phraseKey(text) {
  return text.trim().replace(/^[“"]|[”"]$/g,'').toLowerCase().replace(/’/g,"'")
    .replace(/\s+/g,' ').replace(/[.?!]+$/,'').trim()
    .replace(/\bwon't\b/g,'will not').replace(/\bcan't\b|\bcannot\b/g,'can not')
    .replace(/\b(do|does|did|is|are|was|were|could|would|should|must)n't\b/g,'$1 not')
    .replace(/\b(i|you|we|they|he|she)'ll\b/g,'$1 will')
    .replace(/\bi'm\b/g,'i am').replace(/\b(you|we|they)'re\b/g,'$1 are')
    .replace(/\b(he|she|it)'s\b/g,'$1 is');
}

// Compare the final wording with the grammatical plan before it is displayed.
// Each slot keeps its role so two people cannot pass by appearing in reverse order.
function validateCelanCandidate(candidate) {
  const contract=candidate.validation;
  if(!contract)return {checked:false,valid:true,errors:[]};
  const words=text=>text.trim().replace(/[.!?]$/,'').split(/\s+/).filter(Boolean);
  const initial=word=>word?.replace(/^[A-Z](?=[a-z])/,letter=>letter.toLowerCase());
  const tokens=words(candidate.text);
  tokens[0]=initial(tokens[0]);
  const errors=[];
  if(candidate.text.trim().endsWith('?')!==contract.question)
    errors.push({role:'question',message:'The question form changed.'});
  if(tokens.includes('ver')!==contract.negative)
    errors.push({role:'negation',message:'The negative meaning changed.'});
  let offset=0;
  for(const slot of contract.slots){
    const match=slot.forms.map(words).find(form=>form.every((word,i)=>
      tokens[offset+i]===(offset+i===0?initial(word):word)));
    if(!match){
      errors.push({role:slot.role,message:'The wording changed or omitted '+slot.role+'.'});
      break;
    }
    offset+=match.length;
  }
  if(!errors.length&&offset!==tokens.length)
    errors.push({role:'extra words',message:'The wording added an unplanned detail.'});
  for(const [role,value] of Object.entries(contract.participants||{})){
    if(candidate.participants?.[role]!==value)
      errors.push({role,message:'The participant assigned to '+role+' changed.'});
  }
  for(const [role,value] of Object.entries(contract.possession||{})){
    if(candidate.possession?.[role]!==value)
      errors.push({role,message:'The possession detail '+role+' changed.'});
  }
  if(contract.quantity!==undefined&&candidate.quantity!==contract.quantity)
    errors.push({role:'quantity',message:'The quantity changed.'});
  return {checked:true,valid:errors.length===0,errors};
}

function createCelanEngine({entries,examples,grammar,expressions,scenes}) {
  const evidence = new Map(), senses = new Map(), glossary = new Map();
  const rules = new Map(grammar.map(r=>[r.id,r]));
  const unique = items => [...new Set(items.filter(Boolean))];
  function record(text,english,id,label,extra={}) {
    if (!text || !english) return;
    const key=phraseKey(english);
    if (!key) return;
    if (!evidence.has(key)) evidence.set(key,new Map());
    const forms=evidence.get(key);
    if(!forms.has(text)) forms.set(text,{celan_text:text,translation:english,entry_id:id,label,...extra});
  }
  for(const entry of entries) for(const sense of entry.englishSenses){
    senses.set(sense.senseId,{...sense,entry});
    if(/^[-]|[-]$/.test(entry.id))continue;
    // Only the gloss before explanatory prose can supply English aliases.
    for(const part of sense.meaning.split(/[;(]/)[0].split('/')){
      const key=phraseKey(part.split(',')[0]).replace(/^to /,'');
      if(!key || key.length>50 || key==='to') continue;
      if(!glossary.has(key)) glossary.set(key,[]);
      glossary.get(key).push(sense.senseId);
    }
  }
  // Only split reviewed equivalent glosses. Keep the full source translation.
  const equivalentGlosses=new Set(['PE-UHEI1-0015']);
  // Related placements need individual review. An ID alone is not a translation.
  for(const row of examples){
    if(['sentence','phrase','idiom'].includes(row.display_kind) ||
      (row.display_kind==='related' && row.entry_id==='PE-109B1-0033')){
      record(row.celan_text,row.translation,row.entry_id,'Dictionary example',{clipId:row.entry_id});
      if(equivalentGlosses.has(row.entry_id))for(const gloss of row.translation.split(';'))
        record(row.celan_text,gloss.trim(),row.entry_id,'Dictionary example',{clipId:row.entry_id,translation:row.translation});
    }
  }
  // Only admit complete bilingual examples in the reviewed guide sections.
  for(const id of ['RG-VSO','RG-QUESTIONS-COMMANDS','GR-V1-0014','GR-DR1-0001','GR-DR1-0002',
    'GR-DR1-0003','GR-V3-0004','GR-V4-0004','GR-DQL1-0001','GR-DQL1-0002','GR-DQL1-0003']){
    for(const line of (rules.get(id)?.examples||'').split('\n')){
      const pair=/^(?:Active: |Passive: |Present: |Future: |Past: |Continuous: |Habitual: |Perfective: )?([^:]+?[.!?])\s+(?:—|\/)\s+["“]?([^"”]+?[.!?])["”]?(?: \(.*\))?$/.exec(line);
      if(pair) record(pair[1],pair[2],id,'Grammar Guide');
    }
  }
  for(const item of expressions) if(item.canon_status==='Canon'){
    record(item.celan_expression,item.natural_meaning,item.expression_id,'Expression',
      {clipId:item.expression_id,nation:item.origin_nation,note:item.social_context});
  }
  for(const scene of scenes) for(const [i,turn] of scene.turns.entries()){
    // No slicing context-dependent fragments or audio from a longer exchange.
    const references=turn.english.replace(/\bthis (morning|afternoon|evening)\b/gi,'');
    const reviewedWordQuestion=scene.id==='volume-01-scene-08'&&i===0&&
      turn.english==='What is this word?'&&turn.celan==='Ra rinaen kel deni mu?';
    // Existential “there” has no missing referent in this check-in (C04).
    const problemCheck=turn.english==='Is there a problem?'&&turn.celan==='Ra rinaen belreth?';
    const ownershipCheck=turn.english==='Is this your water?'&&turn.celan==='Ra rinaen deni Ya-ka dren?';
    if(problemCheck||ownershipCheck||reviewedWordQuestion||(!/\b(it|this|that|there|them)\b/i.test(references)&&
      !/[.!?]\s+\S/.test(turn.english)&&!/[.!?]\s+\S/.test(turn.celan)))
      record(turn.celan,turn.english,scene.id+' · '+(i+1),'Conversation',{note:scene.title});
  }

  // Review §14 confirms these standalone readings in their original contexts.
  for(const example of [
    {sceneId:'volume-01-scene-28',turnNumber:3,opening:'Rakel. ',englishOpening:'Pardon. ',
      text:'Nemaen I.',gloss:'I understand.'},
    {sceneId:'volume-01-scene-09',turnNumber:4,opening:'Lia. ',englishOpening:'Yes. ',
      text:'Shalaen I.',gloss:'I see it.'}
  ]){
    const scene=scenes.find(s=>s.id===example.sceneId);
    const turn=scene?.turns[example.turnNumber-1];
    if(turn?.celan!==example.opening+example.text||turn.english!==example.englishOpening+example.gloss)continue;
    const id=scene.id+' · '+example.turnNumber;
    record(turn.celan,turn.english,id,'Conversation',{note:scene.title});
    record(example.text,example.gloss,id,'Reviewed excerpt',{translation:turn.celan+' — '+turn.english});
  }
  const acknowledgment=evidence.get('understood')?.get("Lia'ser.");
  if(acknowledgment?.entry_id==='PE-SP2C-0033'){
    for(const gloss of ['I see.','Okay.','Got it.'])
      record(acknowledgment.celan_text,gloss,acknowledgment.entry_id,acknowledgment.label,acknowledgment);
  }
  const wood=scenes.find(scene=>scene.id==='volume-01-scene-22')?.turns[3];
  if(wood?.celan==='Vael vekaen Inko zem.'&&phraseKey(wood.english)==="let's carry it together"){
    record(wood.celan,wood.english,'volume-01-scene-22 · 4','Conversation',{
      note:'Here “it” is the wood for the hearth. Inko invites the listener to join the speaker as a pair.'
    });
  }
  const hotTea=scenes.find(scene=>scene.id==='volume-01-scene-24')?.turns[3];
  if(hotTea?.celan==='Nolaen I phelmorin. Rinaen vaareth.'&&hotTea.english==='It smells good.'){
    record(hotTea.celan,'The tea smells good.','volume-01-scene-24 · 4','Conversation',{
      translation:hotTea.english,note:'Nara responds to the tea Toren offered her.'
    });
  }

  // Creator review §12 licenses these clauses independently. Check the
  // original wording and never transfer parent audio to a shorter request.
  const repeatTurn=scenes.find(s=>s.id==='volume-02-scene-28')?.turns[3];
  const repeatExample=examples.find(r=>r.entry_id==='PE-CNE1-0064'&&r.display_kind==='sentence');
  const repetition=[
    {intent:'Warm and informal',verb:'kel',id:'volume-02-scene-28 · 4',
      parent:repeatTurn?.celan,english:repeatTurn?.english,
      original:"Lia'ser. Va kel Ya wek'aen.",gloss:'I see. Say it again.',
      note:'Toren asks Nara as a friend. Kel draws attention to the words themselves. He wants to hear the wording clearly.'},
    {intent:'Measured and formal',verb:'aen',id:'PE-CNE1-0064',
      parent:repeatExample?.celan_text,english:repeatExample?.translation,
      original:"rakel. va aen Ya wek'aen.",gloss:'Pardon? Say it again.',
      note:'Aen evokes breath and voice. Asking someone to give the thought breath again lends it weight. Addressing a superior also calls for respect marking such as Li- or -en.'}
  ].filter(r=>r.parent===r.original&&r.english===r.gloss);
  for(const r of repetition){
    if(r.verb==='kel')record(r.parent,r.english,r.id,'Conversation',{note:r.note});
  }

  // Review §13. Request force, lexical register and address are separate.
  // Only use a title supplied by the learner, with its reviewed spelling.
  const addressTitles={
    'honored teacher':{text:'Liorinen',person:'Ya',sense:'liorin-s1'},
    'honored elder':{text:'Liorinen',person:'Ya',sense:'liorin-s1'},
    'honored guardian':{text:'Li-Seren-en',person:'Li-Ya',sense:'seren-s1'}
  };
  function repeatRequest(key,asked){
    const m=/^(?:((?:can|will) you(?: two| all)?|are you(?: two| all)? able to|please) )?(?:say (?:it|that) again|repeat (?:it|that))(?:, (honored teacher|honored elder|honored guardian))?$/.exec(key);
    if(!m||(!m[1]&&asked))return null;
    const title=addressTitles[m[2]];
    const group=/\byou (two|all)\b/.exec(m[1]||'');
    const groupPerson=group?(group[1]==='two'?'Yako':'Yalin'):'';
    if(title&&groupPerson)return null;
    const ability=m[1]?.startsWith('are you');
    const opener=!m[1]?'Va':m[1]==='please'?'Vael':'Ra';
    const explanation=ability?'Lianeth checks whether the listener can repeat the words.':
      opener==='Ra'?'Ra asks an open question. The listener has room to respond.':
      opener==='Vael'?'Vael makes this a gentle, slightly elevated request.':
      'Va gives a direct instruction. Between equals it can sound straightforward and friendly.';
    const lines=[];
    const listeners=title?[title.person]:groupPerson?[groupPerson]:['Ya','Li-Ya'];
    for(const person of listeners){
      for(const r of repetition){
        if(title&&r.verb!=='aen')continue;
        const respectful=person==='Li-Ya';
        const text=join(opener,r.verb,person,"wek'aen",ability&&'lianeth')+
          (title?', '+title.text:'')+(opener==='Ra'?'?':'.');
        const note=join(r.verb==='kel'?'Kel focuses on hearing the wording clearly.':'Aen gives the words breath and weight again.',
          respectful&&'Li-Ya marks respect. Aen is usual in formal address.',
          title&&title.text+' honors the person addressed.');
        const excerpt=opener==='Va'&&!respectful&&!title;
        const source=excerpt?{entry_id:r.id,label:'Reviewed excerpt',celan_text:text,translation:r.parent+' — '+r.english}:undefined;
        lines.push({text,source,note:excerpt?r.note:note,intent:r.intent,address:groupPerson?'':person,
          ...(groupPerson?{person:groupPerson}:{}),
          basis:'Creator review · Repetition and address · '+r.id,
          rules:excerpt?[]:unique([opener==='Vael'?'GR-V4-0003':'RG-QUESTIONS-COMMANDS',
            ability&&'GR-V4-0002',(respectful||title)&&'GR-V3-0001',title&&'GR-V2-0002']),
          senseIds:unique([sid(opener.toLowerCase()),sid(r.verb),groupPerson?sid(groupPerson.toLowerCase()):'ya-s1',"wek'aen-s1",
            respectful&&'li--s1',title?.sense,title&&'-en-s1',ability&&'lianeth-s1'])});
      }
    }
    return {lines,explanation};
  }

  // Each predicate licenses its own arguments. Forms cover base, third person,
  // past, and ongoing action. Updating vocabulary does not require a new parser.
  const verbs=new Map();
  function verb(id,forms,frame){
    forms.split(' ').forEach((word,i)=>{
      if(word==='-')return;
      verbs.set(word,{sense:id.includes('-s')?id:id+'-s1',frame,form:i});
    });
  }
  verb('var','go goes went going','motion');
  verb('min','walk walks walked walking','motion');
  verb('varan','stay stays stayed staying','place');
  verb('varan','reside resides resided residing','place');
  verb('nethaen','rest rests rested resting','place');
  verb('nethaen','sit sits sat sitting','place');
  verb('vethoraen','sleep sleeps slept sleeping','place');
  verb('aenthaelaen','sing sings sang singing','place');
  verb('aen','speak speaks spoke speaking','optional');
  verb('daraen','wait waits waited waiting','place');
  verb('pralaen','make makes made making','object');
  verb('drenaen','drink drinks drank drinking','optional');
  verb('shen-s3','count counts counted counting','count');
  verb('drentalaen','pour','pour');
  verb('velaen','eat eats ate eating','optional');
  verb('shalaen-s2','see sees saw seeing','object');
  verb('ohmaen','love loves loved loving','object');
  verb('seraen','trust trusts trusted trusting','object');
  verb('mbaen','help helps helped helping','object');
  verb('tal','give gives gave giving','object');
  verb('korinaen','hold holds held holding','object');
  verb('vekaen','carry carries carried carrying','object');
  verb('keldoraen-s2','write writes wrote writing','object');
  verb('gavaen','hunt hunts hunted hunting','object');
  verb('emilpralaen','cook cooks cooked cooking','optional');
  verb('drenselaen','wash washes washed washing','object');
  verb('nemaen','understand understands understood understanding','optional');
  verb('rethnemaen','misunderstand misunderstands misunderstood misunderstanding','object');
  verb('varin','know knows knew knowing','optional');
  verb('havrathaen','mock mocks mocked mocking','object');
  verb('lorin-s3','guide guides guided guiding','object');
  verb('vanesh-s2','trade trades traded trading','object');
  verb('kaxaraen','open opens opened opening','object');
  verb('xaraen','close closes closed closing','object');
  verb('anvanesh','buy buys bought buying','object');
  verb('kes-s2','notice notices noticed noticing','object');
  verb('velzhiraen','remember remembers remembered remembering','object');
  verb('havaen','laugh laughs laughed laughing','place');
  verb('dovaen','play plays played playing','place');
  verb('lianaen','pray prays prayed praying','place');
  verb('siv-s2','try tries tried trying','complement');
  verb('vekaen','bring brings brought bringing','delivery');
  // These senses currently have reviewed complements for requests only.
  verb('kelnemaen','explain','explanation');
  verb('selnemaen','clarify','clarification');
  verb('lorin-s3','teach','instruction');
  verb('dor-s2','put','placement');
  const nounMap={
    friend:'ser',friends:'serin',child:'felka',teacher:'liorin',man:'kadron',woman:'azron',
    sister:'serilin',brother:'kadzhiren',name:'kelrin',water:'dren',light:'shal',balance:'thal',song:'aenthael',wood:'zem',word:'kel-s3',
    home:'teremil',market:'evan',city:'varthas',village:'theren',shop:'eshvan',
    mountain:'morl',beach:'terlin',hearth:'krezor-s3',animal:'zor',food:'emil',meal:'emil',
    'listening circle':'khum','comforting drink':'phelvin',bread:'morlak',
    hand:'korin',heart:'thar',thought:'lianor',path:'shara',eye:'lorinshal',mouth:'kelvor',
    torso:'doran-s2',tunic:'belkor',shoe:'trakor',shoes:'trakor',coat:'velbelxar',book:'lianbelrin',
    lamp:'shalkor',stall:'eshvan',bowl:'drenvor',bowls:'drenvor',cup:'drenvor',rope:'zhirin',toolkit:'karvek',awl:'pelkorin',coin:'shena',coins:'shena',door:'vorkor',peace:'vaar',day:'kinn',
    tea:'fennildren','truth tea':'lianfel','warm desert tea':'phelmorin',truth:'lian',wound:'aivkor'
  };
  // “My sister” in scenes 2 and 27 uses I-ka serilin. Keep attested ser-ian.
  const personal=new Set('kelrin ser serin shara thar korin lianor lorinshal kelvor doran belkor trakor'.split(' '));
  const places=new Set('teremil evan varthas theren eshvan morl terlin khum dren'.split(' '));
  const pronouns={i:['I'],we:['Ilin','Inko','Imen'],'we two':['Inko'],'the two of us':['Inko'],
    you:['Ya','Yako','Yalin'],'you two':['Yako'],'you all':['Yalin'],he:['La'],she:['La'],
    they:['Lalin','Lako'],'they two':['Lako'],'the two of them':['Lako']};
  const meanings={Ilin:'A group including the listener',Inko:'Just the two of us',Imen:'A group excluding the listener',
    Ya:'One listener',Yako:'Two listeners',Yalin:'A group of listeners',La:'One person',Lalin:'A group of people',Lako:'Two people'};
  const days={yesterday:'vethkinn',today:'thalkinn',tomorrow:'shalkinn'};
  const timeWords={...days,'in the morning':'kinnmor','in the evening':'kilveth','at noon':'kinnlin','at night':'noral',soon:'aenor'};
  const dayPhases={morning:'kinnmor',evening:'kilveth'};
  const tails={where:'lo',when:'nu',why:'zhe',how:'sha',what:'mu',who:'ri'};
  const modes={can:'lianeth',must:'belshara',may:'rethlian','want to':'thar-ka'};
  const numbers='zero one two three four five six seven eight nine ten'.split(' ');
  const numerals='verin unar del tren quen peth senar sethe oven nevar tenar'.split(' ');
  const has=(obj,k)=>Object.prototype.hasOwnProperty.call(obj,k);
  const sid=id=>/-s\d+$/.test(id)?id:id+'-s1';
  const node=(text,ids=[],laws=[],note='')=>({text,ids,laws,note});
  const join=(...parts)=>parts.filter(Boolean).join(' ');
  const bowlCount='(?:a bowl|(?:(?:at least|at most|no more than) )?(?:'+numbers.slice(1).join('|')+'|[1-9]|10) bowls?)';
  const bowlWater=new RegExp("^("+bowlCount+")(?:['’]s? (worth of water)| (with water|containing water))$");
  const ambiguousBowlWater=new RegExp('\\b('+bowlCount+') of water(?=$| )');
  const waterInBowls=new RegExp('^there is water in ('+bowlCount+')$');
  const fullBowls=new RegExp('^('+bowlCount+') (?:are|is) full (?:of|with) water$');
  function bowlItem(input){
    const match=bowlWater.exec(input);
    if(!match)return null;
    const container=noun(match[1]==='a bowl'?'one bowl':match[1]);
    if(!container)return null;
    const measure=Boolean(match[2]);
    return {...container,text:join(container.text,measure?'':'ser','dren'),english:input,contents:'dren',
      ids:[...container.ids,...(measure?[]:['ser-s2']),'dren-s1'],
      laws:[...container.laws,...(measure?[]:['RG-PREPOSITIONS'])],
      note:measure?'The bowls measure the amount of water.':'Ser dren describes the water in the physical bowls.'};
  }
  function noun(input){
    const original=input;
    const portionOfWater=bowlItem(input);
    if(portionOfWater)return portionOfWater;
    // Scope the English quantity alias to the noun phrase.
    input=input.replace(/^no more than /,'at most ');
    const portion=/^(some|a little) (water|food|bread|tea|coins)$/.exec(input);
    if(portion&&!(portion[1]==='a little'&&portion[2]==='coins')){
      const item=noun(portion[2]);
      if(!item)return null;
      const amount=portion[1]==='some'?'som':'felin';
      return {...item,text:amount+' '+item.text,english:input,ids:[sid(amount),...item.ids],laws:['GR-V2-0005',...item.laws]};
    }
    const m=/^(?:(the|a|an|my|your|his|her|their|our|this) )?(?:(at least |at most )?(zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9]) )?(.+)$/.exec(input);
    if(!m)return null;
    const [,det,bound,number,name]=m;
    let id=has(nounMap,name)?sid(nounMap[name]):null;
    if(!id){
      const matches=unique((glossary.get(name)||[]).filter(k=>senses.get(k).type==='Noun'));
      if(matches.length!==1 || !/^[a-z]+$/.test(name))return null;
      id=matches[0];
    }
    const sense=senses.get(id);
    if(!sense)return null;
    const stem=sense.entry.id;
    let text=stem;
    let owner;
    const ids=[id], laws=[];
    if(name==='shoes'||name==='bowls'&&number){
      text+='in';
      ids.push('-in-s1');
      laws.push('GR-V2-0001');
    }
    if(stem==='serin')laws.push('GR-V2-0001');
    if(det==='this'){text+=' deni';ids.push('deni-s1');}
    else if(['the','a','an'].includes(det))laws.push('GR-V2-0004');
    else if(det){
      owner={my:'I',your:'Ya',his:'La',her:'La',their:'La',our:'Ilin'}[det];
      const suffix={my:'ian',your:'ya',his:'oshen',her:'oshen',their:'oshen'}[det];
      if(suffix&&personal.has(stem)){
        text+='-'+suffix;
        ids.push({ian:'ian-s1',ya:'ya-s2',oshen:'eshen-s1'}[suffix]);
      }else{
        text=owner+'-ka '+text;
        ids.push(sid(owner.toLowerCase()),'-ka-s1');
      }
      laws.push('GR-DR1-0001');
    }
    let quantity;
    if(number){
      if((det&&!(owner&&stem==='shena'))||!['shena','ser','serin','drenvor'].includes(stem))return null;
      quantity=/^\d/.test(number)?Number(number):numbers.indexOf(number);
      if(stem==='ser'&&quantity!==1)return null;
      if(stem==='drenvor'&&(name==='cup'||(name==='bowl')!==(quantity===1)))return null;
      const limit=bound==='at least '?'mbetu':bound?'senu':'';
      text=owner?owner+'-ka '+join(limit,numerals[quantity],stem):join(limit,numerals[quantity],text);
      ids.push(sid(numerals[quantity]));
      if(limit)ids.push(sid(limit));
      laws.push('GR-V2-0005','RG-NUMBERS-MATH');
      if(limit)laws.push('GR-DQL1-0003');
    }
    return {...node(text,ids,laws,det==='our'?'Our includes the listener here.':''),stem,owner,quantity,english:original};
  }
  function object(input){
    const group={'you two':'Yako','the two of you':'Yako','you all':'Yalin','both of you':'Yako',
      'us two':'Inko','the two of us':'Inko','the two of them':'Lako'};
    if(has(group,input))return pronoun(group[input]);
    const pro={me:'I',you:'Ya',him:'La',her:'La',us:'Ilin',them:'Lalin'};
    return has(pro,input)?node(pro[input],[sid(pro[input].toLowerCase())],['GR-V1-0006'],
      input==='you'?'Addressing one person.':input==='us'?'Us includes the listener.':''):noun(input);
  }
  function pronoun(p){
    if(p==='Li-Ya')return node(p,['li--s1','ya-s1'],['GR-V3-0001','GR-V1-0006'],'Respectful address to one listener.');
    return node(p,[sid(p.toLowerCase())],['GR-V1-0006','GR-V4-0005'],meanings[p]||'');
  }
  function subject(input){
    if(has(pronouns,input))return pronouns[input].map(pronoun);
    const n=noun(input);
    return n?[n]:[];
  }

  // Resolve the purpose after parsing the actor and action. Source lookup
  // always uses the original gloss. See creator review §§9–11.
  const portable=new Set(['drenvor','lianbelrin','zhirin','karvek','kareth','shalkor','morlak','xarvek','dren','zem']);
  const recipientWords='the two of you|the two of us|the two of them|you two|you all|us two|both of you|me|him|her|us|them|you';
  const recipientFirst=new RegExp('^('+recipientWords+') (.+)$');
  const recipientLast=new RegExp('^(.+) to ('+recipientWords+')$');
  const carryRelation=new RegExp('^(.+) (for|to) ('+recipientWords+')$');
  const deliveryRecipientWords=recipientWords+'|(?:my|your|the) (?:sister|brother|friend|teacher|child)';
  const deliveryRecipientFirst=new RegExp('^('+deliveryRecipientWords+') (.+)$');
  const deliveryRecipientLast=new RegExp('^(.+) to ('+deliveryRecipientWords+')$');

  const pointingWords={
    this:'deni','that by you':'denya','that beside you':'denya','that over there':'denla'
  };
  const pointingNotes={deni:'This is by the speaker.',denya:'That is by the listener.',
    denla:'The item is away from both speakers.'};
  function pointedItem(words){
    if(!has(pointingWords,words))return null;
    const form=pointingWords[words];
    return node(form,[sid(form)],[],pointingNotes[form]);
  }

  function transferWords(rest,firstPattern,lastPattern){
    const last=lastPattern.exec(rest);
    if(last)return {recipient:object(last[2]),itemWords:last[1]};
    // “Her book” by itself is a noun phrase with a possessor.
    if(noun(rest))return null;
    // In “give us two coins”, two counts the coins. Use “the two of us” to
    // make the recipient a pair without changing the item count.
    const countedItem=/^us (two .+)$/.exec(rest);
    if(countedItem&&noun(countedItem[1])?.quantity===2)
      return {recipient:object('us'),itemWords:countedItem[1]};
    const first=firstPattern.exec(rest);
    return first?{recipient:object(first[1]),itemWords:first[2]}:null;
  }

  function giveArguments(rest){
    return transferWords(rest,recipientFirst,recipientLast);
  }

  function transferArguments(verb,rest){
    if(verb.sense==='tal-s1'){
      const args=giveArguments(rest);
      if(!args)return null;
      const {recipient,itemWords}=args;
      const pointed=pointedItem(itemWords);
      const item=itemWords==='it'?node('La',['la-s1'],['GR-V1-0006'],'La refers to the item you both know.'):
        pointed||noun(itemWords);
      if(!item||!recipient)return null;
      const explicitToSpeaker=recipient.text==='I'&&(portable.has(item.stem)||pointed||itemWords==='it');
      return {item,recipient,preposition:explicitToSpeaker?'an':'var',explicitToSpeaker};
    }
    if(verb.sense!=='vekaen-s1')return null;
    if(verb.frame==='delivery'){
      const args=transferWords(rest,deliveryRecipientFirst,deliveryRecipientLast);
      if(!args)return null;
      const {recipient,itemWords}=args;
      const item=noun(itemWords);
      if(!recipient||!item||!portable.has(item.stem))return null;
      return {item,recipient,preposition:'an',delivery:true};
    }
    const match=carryRelation.exec(rest);
    if(!match)return null;
    const [,itemWords,relation,person]=match;
    const item=noun(itemWords);
    if(!item||!portable.has(item.stem))return null;
    const role=relation==='for'?'beneficiary':'recipient';
    return {item,[role]:object(person),preposition:'an'};
  }

  function transferLayout(transfer){
    const {item,recipient,beneficiary,preposition}=transfer;
    if(beneficiary&&['La','Lako','Lalin'].includes(beneficiary.text))return null;
    const person=beneficiary||recipient;
    const meaning=beneficiary?'An marks who the carrying is for.':
      transfer.delivery?(person.text==='I'?'An I':'An')+' identifies who receives the item.':
      preposition==='an'?'An names the recipient.':'';
    const target=node(preposition+' '+person.text,[preposition+'-s2',...person.ids],
      ['RG-PREPOSITIONS',...person.laws],join(meaning,person.note));
    return {parts:[item,target],outer:[],laws:[],transfer,target};
  }

  function exchangeFor(c){
    if(!c?.inverted||c.wh||c.negative||c.still||c.state||c.verb.form!==0||c.time)return null;
    const {inverted:cue,who:actor,rest:recipient}=c;
    if(c.verb.sense==='vekaen-s1'&&c.verb.frame!=='delivery'&&actor==='i'&&['can','may','shall'].includes(cue)){
      const thing=c.transfer?.item||noun(c.rest);
      if(!thing||!portable.has(thing.stem))return null;
      return {
        title:c.transfer?.beneficiary?'Offering to carry something for someone':'Offering to carry something or asking permission',
        basis:c.transfer?'Creator review · Carrying for someone':'Creator review · Carrying an object · Keep a quarter, turn 1',
        explanation:c.transfer?.beneficiary?'The speaker offers to carry the object for the person named after an.':
          'Plain Ra works for both volunteering and asking permission. The situation tells the listener which you mean.',
        contrast:cue==='can'?'Check ability':''
      };
    }
    if(c.verb.sense==='aen-s1'&&actor==='i'&&cue==='may'&&/^with (him|her|you)$/.test(c.rest))
      return {title:'Asking permission to speak',basis:'My sister · volume-01-scene-02 · 3',
        explanation:'Ra asks whether you may speak with someone. Rethlian would express possibility.'};
    if(c.verb.sense!=='mbaen-s1')return null;
    if(actor==='i'&&((recipient==='you'&&['can','may','shall'].includes(cue))||
        (!recipient&&cue==='can')))return {
      impliedRecipient:!recipient,title:'Offering help',
      basis:'Offer of help · PE-UHEI1-0013 and Two jobs in the kitchen, turn 2',
      explanation:'Literally, “Do I help you?” I is the helper and Ya is the person receiving help. English can leave “you” implied.'
    };
    if(['you','you two','you all'].includes(actor)&&recipient==='me'&&['can','will','would'].includes(cue))return {
      title:'Asking for help',basis:'Creator review · Everyday requests for help',
      explanation:'The listener helps the speaker. In an everyday request, “can,” “will” and “would” all use the same Ra question. Context conveys the tone.'
    };
    return null;
  }

  function readTime(rest){
    const dayAndPhase=/ (tomorrow|yesterday) (morning|evening)$/.exec(rest);
    if(dayAndPhase){
      const [,time,phase]=dayAndPhase;
      return {rest:rest.slice(0,dayAndPhase.index),time,timeWord:days[time],phase,phaseWord:dayPhases[phase]};
    }
    for(const [time,timeWord] of Object.entries(timeWords)){
      if(rest.endsWith(' '+time))return {rest:rest.slice(0,-time.length).trim(),time,timeWord};
    }
    return {rest,time:''};
  }

  function parseClause(key,questionMark){
    // C03 and C42. “Live” here asks for a residence, never for existence.
    key=key.replace(/^(where (?:do|does|did|will) (?:i|you|he|she|we|they|you two|you all)) live$/,'$1 reside')
      .replace(/^(i|you|we|they|he|she) needs? to (drink|eat)( |$)/,'$1 must $2$3')
      .replace(/^(i|you|we|they|he|she) (feel|feels|felt) (sick|ill|unwell)$/,(_,p,form,adj)=>{
        const past=form==='felt';
        const singular=['i','he','she'].includes(p);
        const be=past?(singular?'was':'were'):p==='i'?'am':singular?'is':'are';
        return join(p,be,adj==='unwell'?'ill':adj);
      });
    let rest=key;
    const take=re=>{
      const m=re.exec(rest);
      if(m)rest=rest.slice(m[0].length).trim();
      return m?.[1]||'';
    };
    const focus=take(/^(how far|what time|why|where|when|how|what|who)\s+/);
    const wh=focus==='what time'?'when':focus;
    const polite=take(/^(please)\b,?\s+/);
    const suggestion=!!take(/^(let's|let us)\s+/);
    if(suggestion&&(wh||questionMark||polite))return null;
    const auxPattern=/^(am|are|is|was|were|will|can|must|may|do|does|did|have|has)\s+/;
    const negativeCommand=/^do not \S+/.test(rest)&&verbs.get(rest.split(' ')[2])?.form===0;
    const inverted=!negativeCommand&&(take(auxPattern)||take(/^(shall|would)\s+/));
    const command=negativeCommand||(!suggestion&&!inverted&&!wh&&verbs.get(rest.split(' ')[0])?.form===0);
    if(command&&(wh||questionMark)||polite&&!command)return null;
    let aux=inverted||'', negative=!!take(/^(not)\s+/);
    if(negativeCommand){take(/^(do not)\s+/);negative=true;}
    const {rest:untimed,time,timeWord,phase,phaseWord}=readTime(rest);
    rest=untimed;
    if(wh==='when'&&time)return null;
    let who='',subjects=[];
    const futureIdentity=wh==='who'&&inverted==='will'&&/^be (my|your|our|his|her) (friend|friends|sister|brother)$/.test(rest);
    if(futureIdentity)rest=rest.slice(3);
    const missingSubject=wh==='who'&&(!inverted||['is','was','will'].includes(inverted))&&verbs.has(rest.split(' ')[0]);
    if(suggestion){
      if(inverted||command||time==='yesterday'||verbs.get(rest.split(' ')[0])?.form!==0)return null;
      subjects=['Inko','Ilin'].map(pronoun);
    }else if(missingSubject)subjects=[node('')];
    else if(!command){
      const tokens=rest.split(' ');
      for(let n=Math.min(5,tokens.length-(inverted?0:1));n>0;n--){
        const prefix=tokens.slice(0,n).join(' ');
        const people=subject(prefix);
        if(people.length){
          who=prefix;subjects=people;rest=tokens.slice(n).join(' ');break;
        }
      }
      if(!who)return null;
      if(!inverted)aux=take(auxPattern);
      if(!negative)negative=!!take(/^(not)\s+/);
    }else subjects=[node('')];
    const question=!!(inverted||wh||questionMark);
    // An explicit capability question already resolves the conversational choice.
    const abilityQuestion=(inverted==='am'&&who==='i'||inverted==='are'&&['you','you two','you all'].includes(who))&&
      !wh&&!negative&&!!take(/^(able to)\s+/);
    if(abilityQuestion)aux='can';
    const finiteBe=['is','am','are','was','were'].includes(aux);
    const habitual=!!take(/^(usually|habitually)\s+/);
    const perfect=aux==='has'||aux==='have';
    const still=!!take(/^(still)\s+/);
    if(negative&&rest.startsWith('not '))return null;
    const be=finiteBe||futureIdentity||(aux==='will'&&!!take(/^(be)(?:\s+|$)/));
    const openQuestion=be&&!rest&&['where','who','what'].includes(wh);
    if(wh==='where'&&rest==='headed'&&be)rest='going';
    if((!rest&&!openQuestion)||(negative&&!aux&&!negativeCommand&&!suggestion))return null;
    let tense=aux==='will'?'future':['did','was','were'].includes(aux)?'past':'present';
    let modal=has(modes,aux)?aux:'';
    if(!modal&&!be&&!command&&!suggestion&&take(/^(wants? to)\s+/))modal='want to';
    let token=rest.split(' ')[0], verb=verbs.get(token);
    if(perfect){
      const participles={gone:'go',seen:'see',made:'make',drunk:'drink',eaten:'eat',slept:'sleep',held:'hold',written:'write',bought:'buy',given:'give'};
      if(!has(participles,token))return null;
      verb=verbs.get(participles[token]);
    }
    const passive=be&&['made','drunk','helped','carried','washed'].includes(token);
    const abilityPassive=modal==='must'&&rest==='be helped';
    let state='',complement=null;
    if(passive||abilityPassive){
      verb=verbs.get(({made:'make',drunk:'drink',helped:'help',carried:'carry',washed:'wash'})[abilityPassive?'helped':token]);
      rest=abilityPassive?'':rest.slice(token.length).trim();
      state='passive';
    }else if(be&&verb?.form!==3){
      state='state';
      verb={sense:'rinaen-s1',frame:'state'};
    }else{
      if(!verb||be!==(verb.form===3)||((aux&&!be||command||modal)&&verb.form!==0))return null;
      if(verb.form===2)tense='past';
      rest=rest.slice(token.length).trim();
      if(verb.frame==='complement'){
        if(!take(/^(to)\s+/))return null;
        const next=rest.split(' ')[0];
        complement=verbs.get(next);
        if(complement?.form!==0||complement.frame==='complement')return null;
        rest=rest.slice(next.length).trim();
      }
    }
    if(time==='tomorrow'&&tense==='past'||time==='yesterday'&&tense==='future'){
      return phase?{unresolved:time==='tomorrow'?'The verb is past tense, but the time you gave is tomorrow.':
        'The verb is future tense, but the time you gave is yesterday.'}:null;
    }
    if(time==='yesterday'&&(command||verb.form===3&&tense==='present'))
      return {unresolved:command?'A command asks for action now or later. Did you mean to describe what happened yesterday?':
        'Yesterday places this action in the past. Can you describe what happened in the past tense?'};
    let ongoing=verb.form===3;
    const planned=time==='tomorrow'&&ongoing&&tense==='present'&&verb.frame==='motion';
    if(planned){tense='future';ongoing=false;}
    if(phase&&time==='tomorrow'&&ongoing)
      return {unresolved:'For this action, use an explicit future verb to keep both tomorrow and the time of day.'};
    if((habitual||perfect)&&(ongoing||tense!=='present'||modal||state||still||habitual&&perfect))return null;
    // C46 resolves scope for the desire to go. Other negated modals stay open.
    const lackOfDesire=negative&&modal==='want to'&&verb.sense==='var-s1'&&
      !question&&aux==='do'&&!still&&!time&&['i','we','you','they'].includes(who)&&['','home'].includes(rest);
    if(negative&&modal&&!lackOfDesire)return {unresolved:'Does the negative apply to the action or to the desire, ability or obligation? I can’t reliably express that distinction yet.'};
    if(ongoing&&tense!=='present')return null;
    return {inverted,abilityQuestion,subjects,suggestion,openQuestion,who,missingSubject,verb,complement,question,command,polite,wh,tense,negative,still,
      ongoing,planned,modal,state,time,timeWord,phase,phaseWord,rest,habitual,perfect,lackOfDesire,
      transfer:!complement&&!state&&wh!=='who'&&wh!=='what'?transferArguments(verb,rest):null};
  }

  // C08. Dinner uses a meal and an evening setting. Keep the beneficiary,
  // the place of cooking and the time in separate slots.
  function mealParts(c){
    if(c.complement||c.state||!['emilpralaen-s1','pralaen-s1'].includes(c.verb.sense))return null;
    const meal=/^(?:(me|him|her|us|them) )?(dinner|a meal|the meal)(?: for (me|him|her|us|them|you|you two|you all))?( here)?$/.exec(c.rest);
    if(!meal||meal[1]&&meal[3]||c.wh==='what'||c.wh==='who'&&!c.missingSubject||c.wh==='where'&&meal[4])return null;
    const dinner=meal[2]==='dinner';
    if(dinner&&(c.time||c.wh==='when'))return null;
    const parts=[noun(dinner?'a meal':meal[2])];
    const beneficiary=meal[1]||meal[3];
    if(beneficiary){
      const p=object(beneficiary);
      parts.push(node('an '+p.text,['an-s2',...p.ids],['RG-PREPOSITIONS',...p.laws],
        join('An marks the person the meal is for.',p.note)));
    }
    if(meal[4])parts.push(node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS'],'An deni means here.'));
    if(dinner)parts.push(node('nor kilveth',['nor-s2','kilveth-s1'],['RG-PREPOSITIONS'],
      'Emil means a meal. Nor kilveth supplies the evening setting. If you mean preparation earlier in the day, ask for a meal instead.'));
    return {parts,outer:[],laws:[]};
  }

  // The person who moved or guided someone is unknown. Keep the traveler
  // in the object slot and ri at the end (PE-SIP1-0011, PE-SRD1-0008).
  function arrivalParts(c){
    if(!c.missingSubject||c.complement||c.state||c.verb.frame==='instruction'||!['vekaen-s1','lorin-s3'].includes(c.verb.sense))return null;
    const arrival=/^(.+) here$/.exec(c.rest);
    if(!arrival)return null;
    const person=/^(me|you|you two|you all|the two of you|both of you|him|her|us|them|the child|my friend|my sister|my brother)$/.test(arrival[1]);
    const item=object(arrival[1]);
    if(!item||!person&&(!portable.has(item.stem)||c.verb.sense==='lorin-s3'))return null;
    const here=node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS'],'An deni keeps the destination here.');
    return {parts:[item,here],outer:[],laws:[],bringPerson:person&&c.verb.frame==='delivery'};
  }

  // Parse complements completely. No unknown trailing words may disappear.
  function predicateParts(c){
    let rest=c.rest;
    const parts=[], outer=[], laws=[];
    const frame=(c.complement||c.verb).frame;
    const arrival=arrivalParts(c);
    if(arrival)return arrival;
    const meal=mealParts(c);
    if(meal)return meal;
    if(frame==='delivery'&&!c.transfer||['explanation','clarification','instruction','placement','pour'].includes(frame))return null;
    // F01. Counting is an action. Neither mu nor the measure noun shen
    // supplies a general question word for the size of a collection.
    if(frame==='count'){
      if(c.wh||c.state||!/^(?:(?:the|my|your) )?coins$/.test(rest))return null;
      const coins=noun(rest);
      if(!coins)return null;
      return {parts:[coins],outer,laws};
    }
    if(c.suggestion&&['vekaen-s1','dovaen-s1'].includes(c.verb.sense))
      rest=rest.replace(/(?:^| )together$/,'');
    if(frame==='motion'&&/(?:^| )together$/.test(rest)){
      const group=c.subjects.filter(p=>['Inko','Ilin','Imen','Yako','Yalin','Lako','Lalin'].includes(p.text));
      if(!group.length||c.complement||c.state)return null;
      c.subjects=group;
      rest=rest.replace(/(?:^| )together$/,'');
      outer.push(node('servok',['servok-s1'],[],'Servok means traveling in one company.'));
    }
    if(c.verb.sense==='emilpralaen-s1'&&rest==='here'&&c.missingSubject){
      return {parts:[node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS'])],outer,laws};
    }
    if(c.verb.sense==='nethaen-s1'){
      if(rest==='down')rest='';
      if(rest==='here'||rest==='down here'){
        parts.push(node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS']));
        return {parts,outer,laws};
      }
    }
    const stateWords={sick:'maveth',ill:'maveth',hungry:'emilrav',thirsty:'drorav',tired:'felkal',good:'vaareth',cold:'veleth',bright:'shaleth'};
    if(c.state==='state'){
      if(c.openQuestion)return {parts,outer,laws};
      if(['who','what'].includes(c.wh))return null;
      if(rest==='home'&&!c.wh)rest='at home';
      if(has(stateWords,rest)){
        const id=stateWords[rest];
        return {parts:[node(id,[sid(id)])],outer,laws};
      }
      if(/^(a|an|the|my|your|our|his|her|their) /.test(rest)){
        const role=noun(rest);
        if(role&&['ser','serin','liorin','felka','kadron','azron','serilin','kadzhiren'].includes(role.stem)){
          // A singular role resolves English “you” to one listener.
          if(c.who==='you')c.subjects=role.stem==='serin'?['Yako','Yalin'].map(pronoun):[pronoun('Ya')];
          return {parts:[role],outer,laws};
        }
      }
      const feelings={embarrassed:'miraen',happy:'vialaen',joyful:'vialaen',lonely:'ravohmaen',anxious:'fahrethaen',scared:'fahaen',afraid:'fahaen'};
      if(has(feelings,rest)){
        c.verb={sense:sid(feelings[rest]),frame:'state'};
        return {parts,outer,laws};
      }
      if(rest==='here'&&c.wh==='why'){
        c.verb={sense:'varan-s1',frame:'place'};
        return {parts:[node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS'],'Varan asks about being here. Tone affects how the question sounds.')],outer,laws};
      }
      const distance=/^(near|far from|nearer than|farther than|brighter than|the brightest|the farthest)(?: (.+))?$/.exec(rest);
      if(distance||c.wh==='how far'){
        const label=distance?.[1]||'far from';
        const reference=distance?distance[2]:rest.replace(/^from /,'');
        const quality=label.includes('bright')?'shaleth':label.includes('near')?'nevu':'arin';
        const superlative=label.startsWith('the ');
        const comparison=label.endsWith('than');
        const target=reference==='here'?node('deni',['deni-s1']):noun(reference||'');
        if(superlative?!!reference:!target)return null;
        parts.push(node(join(quality,superlative?'thaal':comparison?'ther':'thal',target?.text),
          [sid(quality),...(target?.ids||[])],target?.laws));
        laws.push(comparison||superlative?'GR-V3-0004':c.wh==='how far'?'GR-DQL1-0002':'GR-DQL1-0001');
        return {parts,outer,laws};
      }
      if(!/^(at|in|with|without|from) /.test(rest))return null;
    }
    if(c.transfer){
      // Favor and destination share a form here. Keep their roles distinct.
      // The existing plain composition for tal uses var with the recipient.
      const transfer=c.verb.sense==='tal-s1'&&!c.command?{...c.transfer,preposition:'var'}:c.transfer;
      return transferLayout(transfer);
    }
    if(rest==='away'&&frame==='motion'){
      parts.push(node('thal I',['thal-s2','i-s1'],['RG-PREPOSITIONS'],'Here, “away” means away from me.'));
      rest='';
    }
    if(/^home(?: |$)/.test(rest)&&frame==='motion')rest='to '+rest;
    if(rest==='home'&&c.verb.sense==='varan-s1')rest='at home';
    const segments=rest.split(/(?:^| )(?=(?:at(?! least | most )|in|to|from|with|without|by) )/);
    let head=segments.shift()||'';
    if(/^(at(?! least | most )|in|to|from|with|without|by) /.test(head)){segments.unshift(head);head='';}
    if(head){
      if(!['optional','object'].includes(frame)||c.state==='passive')return null;
      const obj=object(head);
      if(!obj||c.wh==='what'||(c.wh==='who'&&!c.missingSubject))return null;
      // Explicit addressee before a pronoun object, as in PE-UHEI1-0014.
      if(c.command&&!obj.stem)c.subjects=[pronoun('Ya')];
      parts.push(obj);
    }else if(frame==='object'&&c.state!=='passive'&&(c.missingSubject||!['what','who'].includes(c.wh)))return null;
    if(!c.missingSubject&&['what','who'].includes(c.wh)&&!['object','optional'].includes(frame))return null;
    for(const segment of segments){
      const m=/^(at(?! least | most )|in|to|from|with|without|by) (.+)$/.exec(segment);
      if(!m)return null;
      const [,prep,value]=m;
      if(prep==='to'&&frame!=='motion'||prep==='by'&&c.state!=='passive')return null;
      const target=object(value);
      if(!target)return null;
      const relation={to:'an',in:'an',at:'an',with:'ser',without:'ka',from:'thal',by:'an'}[prep];
      if(['in','at','to'].includes(prep)&&!places.has(target.stem))return null;
      if(prep==='by'&&parts.length)return null;
      const group=c.state==='passive'&&prep!=='by'?outer:parts;
      group.push(node(relation+' '+target.text,[relation==='ser'?'ser-s2':relation==='thal'?'thal-s2':relation==='an'?'an-s2':sid(relation),...target.ids],
        ['RG-PREPOSITIONS',...target.laws],target.note));
    }
    return {parts,outer,laws};
  }

  // Reviews §§8–17. A controllable action licenses a request once its
  // participants and complements are accounted for.
  const requestSenses=new Set([
    'pralaen-s1','emilpralaen-s1',
    'kaxaraen-s1','xaraen-s1','vekaen-s1','daraen-s1','mbaen-s1','lorin-s3',
    'tal-s1','kelnemaen-s1','selnemaen-s1','dor-s2','var-s1','aen-s1',
    'nethaen-s1','korinaen-s1','drenselaen-s1','keldoraen-s2','varan-s1','shen-s3','drentalaen-s1'
  ]);
  const states=new Set(['rinaen-s1','varin-s1','nemaen-s1','ohmaen-s1']);
  const waterWords='(?:(?:some|a little) )?(?:more )?water';
  const waterNeed=new RegExp('^(?:i need|can i have) ('+waterWords+')( for cooking)?$');
  const waterPour=new RegExp('^('+waterWords+') (?:into|in) (?:the )?cooking pot(?: (as well|too|again))?$');
  const waterGive=new RegExp('^(?:me ('+waterWords+')|('+waterWords+') to me)(?: (too|as well|because i am cooking))?$');
  const extraWater=/^(?:(some|a little) )?more water$/;
  function waterPortion(words){
    const extra=extraWater.exec(words);
    return {amount:noun(extra?(extra[1]||'some')+' water':words),additional:!!extra};
  }
  function requestParts(c){
    const layout=(...parts)=>({parts,outer:[],laws:[]});
    const rest=c.rest;
    if(['pralaen-s1','emilpralaen-s1'].includes(c.verb.sense))return mealParts(c);
    // F02. Preserve the participant, the water and the reason for asking.
    // An added portion and a repeated act take different modifiers.
    if(c.verb.frame==='pour'){
      const pour=waterPour.exec(rest);
      if(!pour)return null;
      const {amount,additional}=waterPortion(pour[1]);
      if(!amount)return null;
      const pot=node('an krezvek',['an-s2','krezvek-s1'],['RG-PREPOSITIONS']);
      if(pour[2]==='again')return additional?null:layout(amount,pot,node("wek'aen",["wek'aen-s1"],[],
        'Use again only if this listener poured before. For a new helper, choose “as well”.'));
      if(!pour[2]&&!additional)return layout(amount,pot);
      return layout(amount,node('sera',['sera-s1'],[],'Sera adds a portion even when a different person pours.'),pot);
    }
    if(c.verb.sense==='tal-s1'){
      const water=waterGive.exec(rest);
      if(water){
        const {amount,additional}=waterPortion(water[1]||water[2]);
        const reason=water[3]==='because i am cooking';
        const additive=additional||water[3]&&!reason;
        if(reason&&c.time)return null;
        if(reason||additive){
          if(!amount)return null;
          const recipient=pronoun('I');
          const target=node('an I',['an-s2','i-s1'],['RG-PREPOSITIONS']);
          const parts=[amount];
          if(additive)parts.push(node('sera',['sera-s1'],[],'Sera adds water without implying this listener gave it before.'));
          parts.push(target);
          if(reason)parts.push(node('kora emilpralaen I',['kora-s1','emilpralaen-s1','i-s1'],['RG-VSO'],'The speaker needs the water for cooking.'));
          return {...layout(...parts),transfer:{item:amount,recipient,preposition:'an'},target};
        }
      }
    }
    if(c.verb.sense==='varan-s1'){
      if(rest==='here')return layout(node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS']));
      if(rest!=='with me')return null;
    }
    if(c.transfer)return transferLayout(c.transfer);
    switch(c.verb.frame){
      case 'explanation':
        if(!/^(it|that)( again)?$/.test(rest))return null;
        return layout(node(rest.endsWith(' again')?'La wek':'La',['la-s1',rest.endsWith(' again')&&'wek-s1'].filter(Boolean),
          [],'La refers to the idea being explained.'));
      case 'clarification':
        return /^what (was said|you said)$/.test(rest)?layout(node('kel',['kel-s3'])):null;
      case 'instruction':
        return rest==='me'?layout(object('me')):null;
      case 'placement': {
        const match=/^(.+) (here|in this one)$/.exec(rest);
        const thing=match&&noun(match[1]);
        if(!thing||!portable.has(thing.stem))return null;
        return layout(thing,node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS']));
      }
    }
    if(c.verb.sense==='daraen-s1'){
      if(!rest)return layout();
      const waiting=/^for (me|him|her|us|them|my friend|the child|the friend)$/.exec(rest);
      if(waiting){
        const person=object(waiting[1]);
        return person&&layout({...person,note:join('Dar takes the person directly.',person.note)});
      }
      if(rest==='here')return layout(node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS']));
      if(rest==='a moment'&&!c.time)return layout(node('nor aenor',['nor-s2','aenor-s2'],['RG-PREPOSITIONS']));
      return null;
    }
    const parts=predicateParts(c);
    if(!parts)return null;
    const first=parts.parts[0];
    if(c.verb.sense==='vekaen-s1'&&!portable.has(first?.stem))return null;
    if(['kaxaraen-s1','xaraen-s1'].includes(c.verb.sense)&&!['vorkor','shalshan','lianbelrin','xarvek'].includes(first?.stem))return null;
    return parts;
  }

  function actionRequest(c,title,respectful){
    if(!c?.verb||!requestSenses.has(c.verb.sense)||c.verb.form!==0||c.wh||c.state||c.still)return null;
    const question=['can','will','may'].includes(c.inverted)||c.abilityQuestion;
    if(!c.command&&!(question&&['you','you two','you all'].includes(c.who)&&!c.negative))return null;
    if((title||respectful)&&c.who&&c.who!=='you')return null;
    if(c.verb.sense==='var-s1'&&!c.polite&&!title&&!respectful)return null;
    if(c.time==='yesterday')return null;
    const layout=requestParts(c);
    if(!layout)return null;
    if(c.verb.sense==='tal-s1'&&c.command&&!c.polite&&!title&&!respectful){
      // PE-DQL1-0009 licenses the compact quantity command to the speaker.
      const compactQuantity=layout.transfer?.recipient?.text==='I'&&layout.transfer.item.laws.includes('RG-NUMBERS-MATH');
      if(!layout.transfer?.recipient||compactQuantity&&!c.negative)return null;
    }
    const action=c.verb.sense==='daraen-s1'?{...c.verb,sense:'dar-s2'}:c.verb;
    const subjects=title?[pronoun(respectful?'Li-Ya':title.person)]:respectful?[pronoun('Li-Ya')]:c.command?[pronoun('Ya')]:c.subjects;
    const force=c.polite||c.inverted==='may'?'Vael':c.command?'Va':'Ra';
    const base={...c,verb:action,subjects,force,title,tense:'present',modal:'',
      question:force==='Ra',command:force!=='Ra'};
    const ability=c.abilityQuestion||c.inverted==='can'&&['vekaen-s1','xaraen-s1','kaxaraen-s1'].includes(action.sense);
    const plan=c.inverted==='will'&&c.time;
    const note=force==='Vael'?'Vael makes the request gentle and slightly elevated.':
      force==='Va'?'Va gives a direct instruction. Use it between equals or when you have authority to direct.':
      'Ra leaves room for the listener to decline or negotiate.';
    const forms=[];
    if(!c.abilityQuestion){
      for(const line of realize(base,layout)){
        line.note=join(note,line.note);
        if(ability)line.intent='Ask for help';
        if(plan)line.intent='Ask for action';
        forms.push(line);
      }
    }
    if(ability){
      for(const line of realize({...base,modal:'can'},layout)){
        line.note=join('Lianeth checks whether the listener can manage the action.',line.note);
        if(!c.abilityQuestion)line.intent='Check ability';
        forms.push(line);
      }
    }
    if(plan){
      for(const line of realize({...base,tense:'future'},layout)){
        line.intent='Check plans';
        line.note=join('Nor- explicitly places this action in the future.',line.note);
        forms.push(line);
      }
    }
    for(const line of forms){
      line.basis='Creator review · Controllable actions and requests';
      if(c.abilityQuestion||['kaxaraen-s1','xaraen-s1'].includes(action.sense))
        line.text=line.text.replace(/^Ra /,'ra ');
    }
    return forms;
  }

  const invitation={
    turn:'volume-01-scene-12 · 1', speaker:'Toren', listener:'Nara',
    ordinary:'Invite someone', explicit:'Check plans',
    ordinaryNote:'The unmarked verb makes this an open invitation. Ser I means “with me.”',
    explicitNote:'Nor- puts the action in the future. This sounds more like checking a commitment.'
  };
  function conversationalReading(c,{parts}){
    if(c.wh||c.negative||c.still||c.state||c.verb.form!==0||parts.length!==1||
       !['you','you two','you all'].includes(c.who))return null;
    if(c.inverted==='will'&&['','tomorrow','at noon'].includes(c.time)&&parts[0].text==='ser I'){
      if(c.verb.sense==='aenthaelaen-s1')return invitation;
      if(c.verb.sense==='dovaen-s1')return {...invitation,turn:'volume-01-scene-13 · 3',speaker:'Nara',listener:'Toren'};
    }
    return null;
  }
  function compose(c){
    const layout=predicateParts(c);
    if(!layout)return [];
    if(layout.bringPerson){
      const readings=[
        ['vekaen-s1','Carried or transported','Vekaen describes responsibility for moving the person here.'],
        ['lorin-s3','Guided here','Lorin asks who showed the way. It does not imply physical transport.']
      ];
      return readings.flatMap(([sense,intent,note])=>realize({...c,verb:{...c.verb,sense}},layout)
        .map(line=>({...line,intent,note:join(note,line.note)})));
    }
    const reading=conversationalReading(c,layout);
    if(!reading)return realize(c,layout);
    function forms(clause,intent,note){
      return realize(clause,layout).map(form=>({...form,intent,
        note:join(note,c.time==='tomorrow'&&'Nor shalkinn keeps tomorrow explicit.',form.note),
        basis:'Pattern from '+reading.turn+' ('+reading.speaker+' to '+reading.listener+')'}));
    }
    return [...forms({...c,modal:'',tense:'present'},reading.ordinary,reading.ordinaryNote),
      ...forms(c,reading.explicit,reading.explicitNote)];
  }
  function describePerson(person){
    const descriptions={I:'The speaker',Ya:'One listener',Yako:'Two listeners',Yalin:'A group of listeners',
      Ilin:'The speaker’s group including the listener',Imen:'The speaker’s group excluding the listener',
      Inko:'The speaker and one other person',La:'One other person',Lako:'Two other people',Lalin:'A group of other people',
      'Li-Ya':'One listener addressed respectfully'};
    return descriptions[person.text]||person.english||person.text;
  }

  function phaseSetting(c){
    if(!c.phaseWord)return '';
    const bowlDelivery=c.transfer?.delivery&&c.transfer.item.contents==='dren'&&
      c.timeWord==='shalkinn'&&c.phaseWord==='kinnmor';
    return join(bowlDelivery?'an':'nor',c.phaseWord);
  }

  function explainTransfer(c,transfer,person,action){
    const {item,recipient,beneficiary}=transfer;
    const details=[];
    const row=(label,value,form,why,ids,laws)=>details.push({label,value,form,why,senseIds:ids,rules:laws});
    const force=c.force||(c.command?'va':c.question?'ra':'');
    if(c.modal==='can'){
      row('Purpose',c.question?'Question about ability':'Ability statement',join(force,'lianeth'),
        'Lianeth explicitly checks whether the person can manage the action.',['lianeth-s1'],['GR-V4-0002']);
    }else if(force){
      const purposes={ra:'Open request',va:'Direct instruction',vael:'Gentle request'};
      const reasons={ra:'Ra leaves room for a reply.',va:'Va directs the listener to act.',
        vael:'Vael makes the request gentle and slightly elevated.'};
      row('Purpose',purposes[force.toLowerCase()]||'Question',force,reasons[force.toLowerCase()]||'',
        [sid(force.toLowerCase())],['RG-QUESTIONS-COMMANDS']);
    }
    if(c.negative)row('Negative','The action is denied','ver','Ver goes before the action.',['ver-s1'],['GR-V1-0015']);
    row('Who acts',describePerson(person.text?person:pronoun('Ya')),person.text,
      person.text?'The actor follows the verb.':'This compact command addresses one listener implicitly.',person.ids,['RG-VSO']);
    row('Action',c.verb.sense==='tal-s1'?'Give':c.verb.frame==='delivery'?'Bring':'Carry',action,
      c.tense==='future'?'Nor- explicitly places the action in the future.':
      c.tense==='past'?'Tha- places the action in the past.':'This verb names the selected action.',
      [c.verb.sense],c.tense==='present'?['RG-VSO']:['GR-V1-0014']);
    row('Item',item.english||item.note||item.text,item.text,
      item.quantity!==undefined?'The number precedes the item.':'This is the item acted on.',item.ids,item.laws);
    const target=beneficiary||recipient;
    row(beneficiary?'Who benefits':'Who receives it',describePerson(target),
      transfer.preposition+' '+target.text,
      beneficiary?'An marks the person the carrying is for.':'The preposition identifies the recipient.',
      [transfer.preposition+'-s2',...target.ids],['RG-PREPOSITIONS',...target.laws]);
    const phase=phaseSetting(c);
    if(c.timeWord)row('When',join(c.time,c.phase),join('nor',c.timeWord,phase),
      c.phaseWord?'The day and time of day are both explicit.':'Nor introduces the time setting.',
      ['nor-s2',c.timeWord==='aenor'?'aenor-s2':sid(c.timeWord),c.phaseWord&&sid(c.phaseWord),
        phase.startsWith('an ')&&'an-s2'].filter(Boolean),['RG-PREPOSITIONS']);
    return details;
  }

  function realize(c,layout){
    const {parts,outer,laws}=layout;
    const predicate=senses.get(c.verb.sense)?.entry.id;
    if(!predicate)return [];
    const secondary=c.complement&&senses.get(c.complement.sense)?.entry.id;
    if(c.complement&&!secondary)return [];
    const prefix={future:'nor-',past:'tha-',present:''}[c.tense];
    const action=prefix+predicate+(c.ongoing?'al':c.perfect?'ath':c.habitual?'as':'');
    const passive=c.state==='passive';
    const gentle=c.force==='Vael';
    const front=join(c.force|| (c.suggestion?'Vael':c.command?'va':c.question?'ra':''),c.negative?'ver':'');
    const phase=phaseSetting(c);
    const time=c.timeWord?join('nor',c.timeWord,phase):'';
    const tail=c.wh==='how far'?'sha':tails[c.wh];
    const all=[...parts,...outer];
    const tags=unique(['RG-VSO',...laws,...all.flatMap(n=>n.laws),
      (c.suggestion||gentle)&&'GR-V4-0003',(c.command||c.question)&&'RG-QUESTIONS-COMMANDS',c.negative&&'GR-V1-0015',
      c.title&&'GR-V3-0001',c.title&&'GR-V2-0002',
      c.wh&&'GR-SIP1-0001',(prefix||c.perfect||c.habitual)&&'GR-V1-0014',c.ongoing&&'GR-DR1-0003',
      passive&&'GR-V4-0004',c.modal&&'GR-V4-0002',time&&'RG-PREPOSITIONS',secondary&&'GR-DR1-0002']);
    const ids=unique([c.verb.sense,c.phaseWord&&sid(c.phaseWord),c.ongoing&&'-al-s1',c.habitual&&'-as-s1',c.perfect&&'-ath-s1',
      prefix==='tha-'&&'tha--s1',prefix==='nor-'&&'nor--s2',c.complement?.sense,...all.flatMap(n=>n.ids),
      c.timeWord&&(c.timeWord==='aenor'?'aenor-s2':sid(c.timeWord)),time&&'nor-s2',phase.startsWith('an ')&&'an-s2',c.negative&&'ver-s1',c.still&&'nethnor-s1',
      (c.suggestion||gentle)&&'vael-s1',c.question&&'ra-s1',c.command&&!gentle&&'va-s1',passive&&'nor-ka-s1',tail&&(c.wh==='how far'?'sha-s2':sid(tail)),
      c.title?.sense,c.title&&'-en-s1',
      c.modal&&({must:'belshara-s3',can:'lianeth-s1',may:'rethlian-s1','want to':'thar-ka-s1'})[c.modal]]);
    const end=(c.title?', '+c.title.text:'')+(c.question?'?':c.command&&!c.force?'!':'.');
    const forms=[];
    const seesListener=c.verb.sense==='shalaen-s2'&&
      parts.some(part=>!part.stem&&['Ya','Yako','Yalin'].includes(part.text));
    const subjects=seesListener?c.subjects.filter(person=>person.text!=='Ilin')
      .sort((a,b)=>Number(b.text==='Imen')-Number(a.text==='Imen')):c.subjects;
    for(const person of subjects){
      const actor=passive&&!parts.length?'an '+person.text:person.text;
      const middle=parts.map(x=>x.text).join(' ');
      const finish=join(passive&&'nor-ka',c.modal&&modes[c.modal],outer.map(x=>x.text).join(' '),
        c.still&&'nethnor',time);
      function emit(early,implicit){
        const text=join(front,action,early&&secondary,actor,!early&&secondary,middle,finish,!implicit&&tail)+end;
        const note=join(!c.command&&person.note,...all.map(n=>n.note),secondary&&(early?
          'The two actions come together before the subject.':'The subject follows the first action.'),
          c.command&&person.text==='Ya'&&'Ya names the person you’re speaking to.',
          c.suggestion&&'Vael invites the listener to join in.',
          c.wh&&(implicit?'Use only when context makes “'+c.wh+'” clear.':'The ending '+tail+' asks “'+c.wh+'”.'),
          c.lackOfDesire&&'The speaker lacks the desire to go. A decision to stay would be stronger.',
          seesListener&&person.text==='Inko'&&'The other person in this pair must be someone other than the listener.',
          phase?'Nor '+c.timeWord+' gives the day and '+phase+' gives the '+c.phase+'.':
            c.planned&&'This reads as a plan for tomorrow.');
        const form={text,note,person:c.subjects.length>1?person.text:'',rules:unique([...tags,...person.laws]),senseIds:unique([...ids,...person.ids])};
        if(layout.transfer){
          const {item,recipient,beneficiary}=layout.transfer;
          form.participants={actor:person.text||(c.command?'Ya':''),item:item.stem||item.text,
            owner:item.owner,recipient:recipient?.text,beneficiary:beneficiary?.text};
          if(item.quantity!==undefined)form.quantity=item.quantity;
          form.meaning=explainTransfer(c,layout.transfer,person,action);
        }
        // Governing verbs, passive placement and titles have their own order.
        // This first contract covers a simple active clause and its modifiers.
        if(!secondary&&!passive&&!c.title){
          const slots=[];
          function slot(role,text){
            if(!text)return;
            const forms=[text];
            if(/\bser-ian\b/.test(text))forms.push(text.replace(/\bser-ian\b/g,'I-ka ser'));
            slots.push(Object.freeze({role,forms:Object.freeze(forms)}));
          }
          slot('request or question opener',c.force||(c.suggestion?'Vael':c.command?'va':c.question?'ra':''));
          slot('negation',c.negative?'ver':'');
          slot('verb and tense',action);
          slot('actor',person.text);
          for(const part of parts){
            let role='item or complement';
            if(layout.transfer?.recipient&&part===layout.target)role='recipient';
            if(layout.transfer?.beneficiary&&part===layout.target)role='beneficiary';
            if(layout.transfer?.item===part&&part.quantity!==undefined){
              const count=numerals[part.quantity];
              // A boundary such as "at least" belongs to the quantity slot.
              const countEnd=part.text.indexOf(count)+count.length;
              slot('quantity',part.text.slice(0,countEnd));
              slot(role,part.text.slice(countEnd).trim());
            }else slot(role,part.text);
          }
          slot('modality',c.modal&&modes[c.modal]);
          for(const part of outer)slot('outer modifier',part.text);
          slot('continuation',c.still&&'nethnor');
          slot('day',c.timeWord&&'nor '+c.timeWord);
          slot('time of day',phase);
          slot('question focus',!implicit&&tail);
          form.validation=Object.freeze({
            slots:Object.freeze(slots),negative:!!c.negative,question:!!c.question,
            participants:form.participants&&Object.freeze({...form.participants}),quantity:form.quantity
          });
        }
        forms.push(form);
      }
      emit(false,false);
      if(secondary)emit(true,false);
      if(tail&&!(c.openQuestion&&c.wh!=='where')&&!c.missingSubject&&c.wh!=='how far'&&!secondary&&c.subjects.length===1)emit(false,true);
    }
    return forms;
  }

  function proof(text,source,note){
    return {text,source,note:note||wordingNotes.get(text)||source.note||'',rules:[],senseIds:[]};
  }
  function variations(key){
    if(['i do not know','i am not sure','i am uncertain','i am unsure','i do not understand'].includes(key)){
      return [
        {label:'Missing a fact',query:'I don’t know.'},
        {label:'Unsure',query:'I’m not sure.'},
        {label:'Missing the meaning',query:'I don’t understand.'}
      ];
    }
    if(/^(where|when|why|how) (do |does |are |is |am |did |will )/.test(key)&&/\b(go|going|went)$/.test(key)){
      return ['Where','When','Why','How'].map(label=>({label,query:key.replace(/^\w+/,label).replace(/\bi\b/g,'I')+'?'}));
    }
    if(['i go to the water','i do not go to the water','i will go to the water','i went to the water'].includes(key))
      return [['Present','I go to the water.'],['Past','I went to the water.'],['Future','I will go to the water.'],['Negative','I do not go to the water.']].map(([label,query])=>({label,query}));
    return [];
  }
  function combine(key){
    // C47–49. Reconstruct only a shared be + state. Preserve each finite
    // verb separately, even when the condition follows its result in English.
    const statePair=/^((?:i|you|he|she|we|they) (?:am|are|is|was|were)) (hungry|thirsty|tired|sick|ill) and (hungry|thirsty|tired|sick|ill)$/.exec(key);
    if(statePair)key=statePair[1]+' '+statePair[2]+' and '+statePair[1]+' '+statePair[3];
    const trailing=/^(.+?) if (.+)$/.exec(key);
    if(trailing)key='if '+trailing[2]+', '+trailing[1];
    const condition=/^if (.+?), (.+)$/.exec(key);
    const pair=condition||/^(.+) (and|or|because) (.+)$/.exec(key);
    if(!pair)return [];
    const clauses=[pair[1],condition?pair[2]:pair[3]].map(s=>parseClause(s,false));
    if(clauses.some(c=>!c||c.unresolved||c.question||c.command||c.suggestion))return [];
    const [a,b]=clauses.map(compose);
    if(!a.length||!b.length||a.length>3||b.length>3)return [];
    const pairs=a.flatMap((first,i)=>b.filter((second,j)=>clauses[0].who!==clauses[1].who||i===j).map(second=>[first,second]));
    if(pairs.length>3)return [];
    return pairs.map(([left,right])=>{
      const first=left.text.slice(0,-1),second=right.text;
      const connector=condition?'rath':{and:'ser',or:'reth',because:'kora'}[pair[2]];
      const text=condition?'rath '+first+', '+second:join(first,connector,second);
      const note=join(condition?'Rath introduces the condition.':connector==='kora'?
        'Kora introduces the reason. Each clause marks its own time.':'Each clause keeps its own subject.',...unique([left.note,right.note]));
      return {text,note,person:left.person||right.person,
        rules:unique([...left.rules,...right.rules,condition?'GR-V3-0005':connector!=='kora'&&'GR-V4-0006']),
        senseIds:unique([...left.senseIds,...right.senseIds,{rath:'rath-s2',ser:'ser-s3',reth:'reth-s2',kora:'kora-s1'}[connector]])};
    });
  }

  // F04. The holder and owner are independent, even when one person fills
  // both roles. Keep original name spelling up to the point of rendering.
  function possessionPerson(input){
    const key=phraseKey(input);
    if(has(pronouns,key))return subject(key);
    const person=/^the (child|friend|sister|brother|teacher|woman|man)$/.test(key)&&noun(key);
    if(person)return [person];
    if(/^\p{Lu}[\p{L}\p{M}]*(?:[-'’][\p{L}\p{M}]+)*(?: \p{Lu}[\p{L}\p{M}]*(?:[-'’][\p{L}\p{M}]+)*){0,3}$/u.test(input)&&
       !/^(?:the|my|your|his|her|our|their|at|in|on|for|with|a|an) /.test(key)&&!noun(key))
      return [node(input,[],['RG-CAPS'])];
    if(key==='nara'||key==='toren')return [node(key==='nara'?'Nara':'Toren',[],['RG-CAPS'])];
    return [];
  }

  const possessionItems=new Set(['lianbelrin','dren','emil','fennildren','morlak','drenvor','shalkor','zhirin','karvek']);
  const englishGenitive=/^(.+)['’]s (.+)$/iu;
  function originalPhrase(raw){
    return raw.trim().replace(/^[“"]|[”"]$/g,'').replace(/[.!?]+$/,'').trim().replace(/\s+/g,' ');
  }

  function withPossessor(item,owner){
    return node(owner.text+'-ka '+item.text,[...owner.ids,'-ka-s1',...item.ids],
      ['GR-DR1-0001',...owner.laws,...item.laws]);
  }

  function settlementGateOwner(words){
    // The Raft, passage 5.4, uses theren-ka vorkor for “the village gate”.
    return /^(?:the )?(city|village)(?:'s)? gate$/.exec(words)?.[1];
  }

  function possessedItem(input){
    const named=englishGenitive.exec(input);
    const pronominal=/^(my|your|his|her|our|their) (.+)$/i.exec(input);
    const phrase=phraseKey(named?.[2]||pronominal?.[2]||input);
    const item=noun(phrase);
    if(!item)return null;
    const counted=/^(?:(one|1) coin|(two|three|four|five|six|seven|eight|nine|ten|[2-9]|10) coins)$/.exec(phrase);
    if(!counted&&!possessionItems.has(item.stem))return null;
    if(!counted&&item.owner)return null;
    const quantity=counted?item.quantity:null;
    const owners=named?possessionPerson(named[1]):null;
    if(named&&!owners.length)return null;
    const possessive=pronominal?.[1].toLowerCase();
    return {item,quantity,reference:phrase.startsWith('this ')?'deni':null,owners,possessive};
  }

  function ownedLocation(raw){
    const question=/^where is (.+)$/iu.exec(originalPhrase(raw));
    if(!question)return [];
    const named=englishGenitive.exec(question[1]);
    const gate=settlementGateOwner(phraseKey(question[1]));
    if(!named&&!gate)return [];
    const possessor=named?phraseKey(named[1]):gate;
    const settlement=/^(?:the )?(city|village)$/.exec(possessor);
    const owner=settlement?noun(settlement[1]):possessionPerson(named[1])[0];
    const head=named?phraseKey(named[2]):'gate';
    if(/^(?:the|a|an) /.test(head))return [];
    const item=noun(head==='gate'?'door':head);
    if(!owner||!item||item.owner||item.quantity!==undefined||item.text!==item.stem)return [];
    const owned=withPossessor(item,owner);
    owned.note=owner.text+'-ka tells you whose '+head+' it is.';
    return realize({verb:{sense:'rinaen-s1'},subjects:[owned],tense:'present',question:true,force:'Ra',wh:'where'},
      {parts:[],outer:[],laws:[]});
  }

  function possessionOwners(possession,holder,personKey){
    if(possession.owners)return possession.owners;
    if(!possession.possessive)return [null];
    const possessive=possession.possessive;
    const sameGroup={
      our:['we','we two','the two of us'],your:['you','you two','you all'],their:['they','they two','the two of them']
    };
    if(sameGroup[possessive]?.includes(personKey))return [holder];
    const people={my:['I'],your:['Ya'],his:['La'],her:['La'],our:['Ilin','Inko','Imen'],their:['Lalin','Lako']};
    return people[possessive].map(pronoun);
  }

  function holdingForms(raw,asked){
    const original=originalPhrase(raw);
    const pattern=/^(?:(do|does) )?(.+?) (have|has|own|owns) (.+)$/iu.exec(original);
    if(!pattern||asked&&!pattern[1])return [];
    const [,aux,person,verb,objectWords]=pattern;
    const key=phraseKey(person), people=possessionPerson(person);
    if(!people.length)return [];
    const owns=/^own/i.test(verb);
    const pronominalHolder=has(pronouns,key);
    const third=['he','she'].includes(key)||!pronominalHolder;
    const expected=(!aux&&third)?(owns?'owns':'has'):(owns?'own':'have');
    if(phraseKey(verb)!==expected||aux&&phraseKey(aux)!==(third?'does':'do'))return [];
    const withPerson=/^(.+) with (me|you|him|her|us|them|the two of us|the two of you|the two of them|you two|you all)$/iu.exec(objectWords);
    const companion=withPerson&&phraseKey(withPerson[2]);
    const possession=possessedItem(withPerson?.[1]||objectWords);
    if(!possession||owns&&(companion||possession.owners||possession.possessive))return [];
    // A with-phrase must agree with the holder before it can reinforce or
    // narrow the reading. A different person would introduce another role.
    const companionForms={i:['me'],he:['him'],she:['her'],we:['us','the two of us'],'we two':['us','the two of us'],
      'the two of us':['us','the two of us'],you:['you','you two','you all','the two of you'],
      'you two':['you','you two','the two of you'],'you all':['you','you all'],
      they:['them','the two of them'],'they two':['them','the two of them'],'the two of them':['them','the two of them']};
    // In “Nara has the coins with her”, the singular pronoun echoes the named holder.
    const namedHolder=!pronominalHolder&&!people[0].stem;
    const companions=companionForms[key]||(namedHolder?['him','her']:[]);
    if(companion&&!companions.includes(companion))return [];
    const explicitCount={'the two of us':'Inko','the two of you':'Yako','you two':'Yako','you all':'Yalin','the two of them':'Lako'};
    const holders=people.filter(p=>!explicitCount[companion]||p.text===explicitCount[companion]);
    const {item,quantity,reference}=possession;
    const ambiguous=quantity!==null&&!owns&&!companion&&!possession.owners&&!possession.possessive;
    const forms=[];
    for(const person of holders){
      const emit=(holder,owner,relation,intent,note)=>{
        const owned=owner?withPossessor(item,owner):item;
        const location=holder?node(relation+' '+holder.text,[relation+'-s2',...holder.ids],
          ['RG-PREPOSITIONS',...holder.laws]):null;
        const [line]=realize({verb:{sense:'rinaen-s1'},subjects:[owned],tense:'present',question:!!aux,force:aux?'Ra':''},
          {parts:location?[location]:[],outer:[],laws:[]});
        if(line){
          const details={item:item.stem,quantity,reference,holder:holder?.text,owner:owner?.text,relation};
          const meaning=[{label:'Item',value:item.english||item.text,form:item.text,
            why:quantity!==null?'The number precedes the item.':'This is the item being discussed.',
            senseIds:item.ids,rules:item.laws}];
          if(owner)meaning.push({label:'Owner',value:describePerson(owner),form:owner.text+'-ka',
            why:'The hyphenated -ka marks whose item this is.',senseIds:[...owner.ids,'-ka-s1'],rules:['GR-DR1-0001']});
          else meaning.push({label:'Owner',value:'Unspecified',form:'',
            why:'Having the item on hand leaves ownership open.',senseIds:[],rules:[]});
          if(holder)meaning.push({label:'Who has it',value:describePerson(holder),form:relation+' '+holder.text,
            why:relation==='an'?'An presents the holder as the point of presence.':'Ser describes accompaniment.',
            senseIds:[relation+'-s2',...holder.ids],rules:['RG-PREPOSITIONS']});
          else meaning.push({label:'Location',value:'Unspecified',form:'',
            why:'The ownership claim leaves the item’s location open.',senseIds:[],rules:[]});
          const slots=[];
          const slot=(role,text)=>{
            if(text)slots.push(Object.freeze({role,forms:Object.freeze([text])}));
          };
          slot('question opener',aux?'Ra':'');
          slot('predicate','rinaen');
          slot('owner',owner&&owner.text+'-ka');
          let remaining=item.text;
          if(quantity!==null){
            const count=numerals[quantity];
            slot('quantity',count);
            remaining=remaining.slice(count.length).trim();
          }
          slot('item and reference',remaining);
          slot('relation to holder',relation);
          slot('holder',holder?.text);
          forms.push({...line,meaning,person:holders.length>1?person.text:'',intent:ambiguous?intent:'',
            note:join(note,person.note),possession:details,
            validation:Object.freeze({...line.validation,slots:Object.freeze(slots),possession:Object.freeze({...details})})});
        }
      };
      if(!owns){
        for(const owner of possessionOwners(possession,person,key)){
          for(const prep of person.stem==='felka'?['ser','an']:['an','ser']){
            const relation=quantity!==null?
              (prep==='an'?'An places the coins on or at the holder.':'Ser describes the coins as accompanying the holder.'):
              (prep==='an'?'An emphasizes physical presence at the holder.':'Ser emphasizes accompaniment.');
            let ownership=quantity!==null?'Ownership is left open.':'Ownership is a separate question.';
            if(owner){
              ownership=possession.owners&&quantity!==null?
                'The name with -ka marks whose coins they are.':owner.text+'-ka identifies the owner.';
            }
            emit(person,owner,prep,'Have on hand',join(relation,ownership,
              person.stem==='felka'&&'This states availability with the child. Korinaen specifies physical holding.'));
          }
        }
      }
      if(owns||ambiguous)emit(null,person,null,'Own the coins',quantity!==null?
        'The hyphenated -ka marks the owner. The coins could be elsewhere.':
        'The hyphenated -ka marks the owner. The item could be elsewhere.');
    }
    return forms;
  }

  // Workbook C06, C09–12, C15 and C26. English “have” may introduce a
  // request, a possession or a perfect. Never intercept “I have eaten”.
  function possession(key,asked,raw){
    const location=ownedLocation(raw);
    if(location.length)return location;
    const holdings=holdingForms(raw,asked);
    if(holdings.length)return holdings;
    const questionRules=['RG-QUESTIONS-COMMANDS','GR-DR1-0001'];
    if(key==='is this yours')return [{
      text:'Ra rinaen deni Ya-ka?',note:'Deni points to something by the speaker. Ya-ka asks whether it belongs to the listener.',
      rules:questionRules,senseIds:['ra-s1','rinaen-s1','deni-s1','ya-s1','-ka-s1']
    }];
    const permission=/^(?:can|may) i (have|take) (.+?)(?: for (a moment))?$/.exec(key);
    if(!permission)return [];
    const duration=permission[3];
    if(duration&&permission[1]!=='take')return [];
    const item=noun(permission[2]);
    if(!item)return [];
    const durationParts=duration?[node('nor aenor',['nor-s2','aenor-s2'],['RG-PREPOSITIONS'],'The requested duration is a moment.')]:[];
    const build=(sense,person,parts)=>realize({verb:{sense},subjects:[pronoun(person)],tense:'present',question:true,force:'Ra'},
      {parts,outer:durationParts,laws:[]});
    if(!portable.has(item.stem)&&!['emil','fennildren'].includes(item.stem))return [];
    const take=build('talaen-s2','I',[item]);
    for(const line of take)line.note=duration?
      'I am asking permission to take it for a moment. Nor aenor keeps the short duration explicit.':
      'I am asking permission to take it. This does not promise to return it.';
    if(permission[1]==='take')return take;
    const give=build('tal-s1','Ya',[item,node('an I',['an-s2','i-s1'],['RG-PREPOSITIONS'])]);
    for(const line of give){
      line.intent='Ask someone to give it';
      line.note='The listener gives the item to me. An I marks the recipient.';
    }
    for(const line of take)line.intent='Ask to take it';
    return [...give,...take];
  }

  function borrowing(key){
    const match=/^(respectfully, )?(?:can|may|could) i borrow your (book|awl)((?: just)? for a moment| for just a moment)?(?:, (honored teacher|honored elder|honored guardian))?(?:\? i will (pass it back|give it back|return it) to you)?$/.exec(key);
    if(!match)return [];
    const [,respectful,itemName,duration,address,returnVerb]=match;
    const item=noun('your '+itemName);
    if(!item)return [];
    const owner=pronoun(respectful?'Li-Ya':'Ya');
    const owned=respectful?{...item,text:item.text.replace(/^Ya-ka /,'Li-Ya-ka '),
      ids:unique([...item.ids,...owner.ids]),laws:unique([...item.laws,...owner.laws])}:item;
    const clause={verb:{sense:'talaen-s2'},subjects:[pronoun('I')],tense:'present',question:true,force:'Ra',
      title:addressTitles[address]};
    const moment=node('tek nor aenor',['tek-s1','nor-s2','aenor-s2'],['RG-PREPOSITIONS']);
    const take=(outer)=>realize(clause,{parts:[owned],outer,laws:[]})[0];
    const basis='Creator review · The awl and asking to borrow';
    const forms=[];
    if(!duration||returnVerb){
      const request=take(duration?[moment]:[]);
      const recipient=node('an '+owner.text,['an-s2',...owner.ids],['RG-PREPOSITIONS',...owner.laws]);
      const [promise]=realize({verb:{sense:returnVerb==='give it back'?'tal-s1':'shan-s1'},subjects:[pronoun('I')],tense:'future'},
        {parts:[recipient],outer:[],laws:[]});
      forms.push({...request,text:join(request.text,promise.text.replace(/^nor-/,'Nor-')),validation:undefined,
        rules:unique([...request.rules,...promise.rules]),senseIds:unique([...request.senseIds,...promise.senseIds]),
        basis,intent:'Promise to return it',
        note:'Talaen asks permission to take the item. In this exchange the following sentence explicitly promises to pass it back.'});
    }
    if(!returnVerb){
      forms.push({...take([moment]),basis,intent:duration?'':'Ask for a brief loan',
        note:'Tek nor aenor says “just for a moment,” as in The awl. The lending context supplies the return.'});
      if(!duration)forms.push({...take([]),basis,intent:'Return already understood',
        note:'Use the simple take request when both people already understand it is a loan.'});
    }
    return forms;
  }

  // F03 permits this VSO proposal with an explicit object. The source
  // examples supply the verb spelling, not a recording of a human actor.
  const sharedMeal=examples.find(row=>row.entry_id==='PE-V2-0072'&&/^Welaen /i.test(row.celan_text));
  function sharingItem(words){
    if(['a meal','the meal','the food','this meal'].includes(words))return noun(words);
    if(words==='your bread')return noun(words);
    return pointedItem(words);
  }

  function sharingPurpose(key){
    const request=/^(can|may) (we|we two) share(?: (.+))?$/.exec(key);
    if(request&&(!request[3]||['that','it'].includes(request[3])||sharingItem(request[3]))){
      const [,cue,people,thing]=request;
      if(cue==='may'&&(!thing||['it','that'].includes(thing))){
        const options=thing==='that'?['that by you','that over there']:['your bread','the meal','this'];
        const prefix=people==='we'?'May we share ':'May we two share ';
        return {mode:'clarify',message:'What are you asking permission to share?',
          choices:[],alternatives:options.map(option=>prefix+option+'?')};
      }
      if(cue==='can'&&people==='we')return {
        mode:'clarify',message:'Are you proposing to share between two people, or asking someone for permission?',
        choices:[],alternatives:[join('Shall we share',thing)+'?',join('May we share',thing)+'?']
      };
    }
    if(/^(?:can|may|shall) the three of us share\b/.test(key))return {
      mode:'unsupported',message:'You specified three people. The reviewed sharing construction is for a pair.',
      choices:[],alternatives:[]
    };
    const unspecified=/^(shall we(?: two)?|can we two) share(?: (it|that))?$/.exec(key);
    if(unspecified){
      const [,cue,reference]=unspecified;
      const options=reference==='that'?['that by you','that over there']:
        ['the meal','this','that by you','that over there'];
      return {mode:'clarify',choices:[],
        message:reference==='that'?'Is the item by the listener or away from both of you?':'Name the meal or point to the item.',
        alternatives:options.map(item=>cue[0].toUpperCase()+cue.slice(1)+' share '+item+'?')};
    }
    return null;
  }

  function sharing(key,asked){
    const eating=/^may we(?: two)? (take some of|eat) your bread$/.exec(key);
    if(eating){
      const take=eating[1]==='take some of';
      const bread=noun('your bread');
      const item=take?node('som '+bread.text,['som-s1',...bread.ids],['GR-V2-0005',...bread.laws]):bread;
      return realize({verb:{sense:take?'talaen-s2':'velaen-s1'},subjects:[pronoun('Inko')],tense:'present',force:'Ra',question:true},
        {parts:[item],outer:[],laws:[]}).map(line=>({...line,basis:'Creator review · Permission to take or eat the bread',
          note:take?'Som asks for a portion of the listener’s bread.':'The pair asks for permission to eat the listener’s bread.'}));
    }
    const m=/^(shall we|can we two|shall we two|may we(?: two)?|let's|let us) share (.+)$/.exec(key);
    if(!m||!sharedMeal)return [];
    const invite=m[1].startsWith('let');
    if(invite&&asked)return [];
    const permission=m[1].startsWith('may');
    const withOwner=permission&&m[2]==='your bread with you';
    const item=sharingItem(withOwner?'your bread':m[2]);
    if(!item)return [];
    const action=sharedMeal.celan_text.split(' ')[0].toLowerCase();
    const rules=['RG-VSO','GR-V4-0005',invite?'GR-V4-0003':'RG-QUESTIONS-COMMANDS',...item.laws];
    const referent=item.note||(item.stem==='emil'?'Emil names the meal.':'Ya-ka identifies the listener’s bread.');
    return [{text:join(invite?'Vael':'Ra',action,'Inko',item.text,withOwner&&'ser Ya')+(invite?'.':'?'),
      rules:[...rules,...(withOwner?['RG-PREPOSITIONS']:[])],
      senseIds:[invite?'vael-s1':'ra-s1','wel-s1','inko-s1',...item.ids,...(withOwner?['ser-s2','ya-s1']:[])],
      basis:permission?'Creator review · Asking permission to share':'PE-V2-0072 · Welaen in a constructed proposal for two people',
      note:permission?join('Ra asks the listener for permission. Inko names a pair.',referent,
        withOwner&&'Ser Ya explicitly invites the owner to share with them.'):
        join('For two people proposing to share. Keep the object explicit.',referent,'The recorded examples describe shared food. This wording supplies the people as the subject.')}];
  }

  function greeting(raw,asked){
    if(asked)return [];
    const pair=/^(hello|hi|good morning|good afternoon|good evening|good night),\s+(.+)$/iu.exec(
      raw.trim().replace(/[.!?]+$/,'').trim());
    if(!pair)return [];
    const greetings={hello:'zhilva',hi:'amthaen','good morning':'nekvar','good afternoon':'kelithor',
      'good evening':'tlosen','good night':'jexhaer'};
    const form=greetings[pair[1].toLowerCase()];
    const term=pair[2],key=phraseKey(term);
    const title=addressTitles[key];
    let person;
    if(title)person=node(title.text,[title.sense,'-en-s1',title.text.startsWith('Li-')&&'li--s1'].filter(Boolean),
      ['GR-V3-0001','GR-V2-0002']);
    else if(key==='friend'||key==='my friend')person=noun(key);
    else{
      const people=possessionPerson(term);
      if(people.length!==1||people[0].stem||people[0].ids.length)return [];
      person=people[0];
    }
    return [{text:form[0].toUpperCase()+form.slice(1)+', '+person.text+'.',
      rules:['RG-CAPS',...person.laws],senseIds:[sid(form),...person.ids],
      basis:'Greetings and address · Your name, Respect and A song before good night',
      note:'The greeting is followed by the person addressed.'}];
  }

  function directionDestination(words){
    const place=words==='home'?'home':/^to (the (?:market|village|beach|shop|city|mountain))$/.exec(words)?.[1];
    return place?noun(place):null;
  }

  function directions(key){
    const match=/^(?:will|can) (you(?: two| all)?) tell me the way (.+)$/.exec(key);
    const destination=match&&directionDestination(match[2]);
    if(!destination)return [];
    const where=node('an '+destination.text,['an-s2',...destination.ids],['RG-PREPOSITIONS',...destination.laws],
      'An '+destination.text+' names the destination.');
    const recipient=node('an I',['an-s2','i-s1'],['RG-PREPOSITIONS'],'An I identifies who needs directions.');
    return realize({verb:{sense:'aen-s1'},subjects:subject(match[1]),tense:'present',force:'Ra',question:true},
      {parts:[node('shara',['shara-s1']),where,recipient],outer:[],laws:[]});
  }

  function clarificationPaths(key,asked){
    const readyFor=/^are (you(?: two| all)?) ready for (the (?:meal|song|listening circle))$/.exec(key);
    if(readyFor)return {
      mode:'clarify',choices:[],message:'Do you want to check whether the listener is going to the activity now or whether they have finished preparing?',
      alternatives:['Are '+readyFor[1]+' going to '+readyFor[2]+' now?','Have '+readyFor[1]+' finished preparing?']
    };
    const bowlPhrase=ambiguousBowlWater.exec(key);
    if(bowlPhrase&&noun(bowlPhrase[1])){
      const [,count]=bowlPhrase;
      const replace=wording=>{
        const line=key.replace(bowlPhrase[0],wording);
        return line[0].toUpperCase()+line.slice(1)+(asked||/^(can|will|may) /.test(line)?'?':'.');
      };
      const alternatives=[replace(count+(count.endsWith('bowls')?"'":"'s")+' worth of water'),replace(count+' containing water')];
      const standalone=bowlPhrase[0]===key&&!asked;
      const transfer=/^(?:(?:can|will|may) you(?: two| all)? |are you(?: two| all)? able to |please )?(?:give|bring) /.test(key)&&alternatives.every(input=>{
        const clause=parseClause(phraseKey(input),input.endsWith('?'));
        return clause?.transfer&&(actionRequest(clause)||compose(clause)).length;
      });
      if(standalone||transfer)return {
        mode:'clarify',choices:[],alternatives,
        message:'Do you mean a quantity of water measured in bowls, or the physical bowls with water in them?'
      };
    }
    const route=/^how do i get (.+)$/.exec(key);
    const destination=route&&directionDestination(route[1]);
    if(destination)return {
      mode:'clarify',choices:[],
      message:'Are you asking for directions or asking where the place is?',
      alternatives:['Will you tell me the way '+route[1]+'?',
        'Where is '+(route[1]==='home'?'my home':destination.english)+'?']
    };
    const water=waterNeed.exec(key);
    if(water&&(!asked||key.startsWith('can i have '))){
      const extra=extraWater.exec(water[1]), cooking=!!water[2];
      if(!extra&&!cooking)return null;
      const base=extra?(extra[1]||'some')+' water':water[1];
      const portion=extra?(extra[1]||'some')+' more water':base;
      return {
        mode:'clarify',choices:[],
        message:cooking?'Would you like to say the water is for cooking or ask for a pour into the pot?':
          'Do you want another portion, to explain that it’s for cooking, or to have it poured into the pot? Each option asks for additional water.',
        alternatives:[
          ...(!cooking?['Will you give me '+base+' as well?']:[]),
          'Will you give me '+portion+' because I’m cooking?',
          'Will you pour '+portion+' into the cooking pot?'
        ]
      };
    }
    if(['what does that mean','what does this mean','what does it mean'].includes(key))return {
      mode:'clarify',choices:[],
      message:'Do you want the meaning of a word, a clearer version of the speaker’s point, or an explanation of the idea?',
      alternatives:['What is this word?','Clarify what was said.','Explain it.']
    };
    return null;
  }

  function availability(key){
    const {rest,time,timeWord,phase,phaseWord}=readTime(key);
    if(!['today','tomorrow'].includes(time))return [];
    const free=/^(?:are (you(?: two| all)?)|will (you(?: two| all)?) be) (free|available|without duties)$/.exec(rest);
    const have=/^(do|will) (you(?: two| all)?) (have time|have duties)$/.exec(rest);
    if(!free&&!have)return [];
    const people=subject(free?.[1]||free?.[2]||have[2]);
    const requested=free?.[3]||have[3];
    const future=Boolean(free?.[2])||have?.[1]==='will';
    const when=join(time,phase);
    const alternatives=['free','available'].includes(requested)
      ? ['have time','without duties',...(time==='today'?['have duties']:[])] : [requested];
    return alternatives.flatMap(reading=>people.flatMap(person=>{
      const atListener=node('an '+person.text,['an-s2',...person.ids],['RG-PREPOSITIONS',...person.laws]);
      const [actor,part,intent,note]={
        'have time':[node('nor',['nor-s1']),atListener,'Ask if they have time',
          'Ask whether the listener has time available '+when+'.'],
        'without duties':[person,node('ka belshara',['ka-s1','belshara-s2'],['RG-PREPOSITIONS']),
          'Ask if they are free of duties','Ka belshara means being without obligations.'],
        'have duties':[node('belshara',['belshara-s2']),atListener,'Ask if they have duties',
          'A yes means the listener has obligations '+when+'.']
      }[reading];
      return realize({verb:{sense:'rinaen-s1'},subjects:[actor],question:true,force:'Ra',
        tense:future?'future':'present',time,timeWord,phase,phaseWord},
      {parts:[part],outer:[],laws:[]}).map(line=>({...line,note,intent:alternatives.length>1?intent:'',
        person:people.length>1?person.text:'',basis:'Creator review · Asking about availability'}));
    }));
  }

  function readiness(key){
    const alignment=/^are we (two )?in sync( as a group)?$/.exec(key);
    if(alignment){
      const group=alignment[1]?['Inko']:alignment[2]?['Ilin']:['Inko','Ilin'];
      if(alignment[1]&&alignment[2])return [];
      return realize({verb:{sense:'belnoraen-s1'},subjects:group.map(pronoun),tense:'present',question:true,force:'Ra'},
        {parts:[],outer:[],laws:[]}).map(line=>({...line,basis:'Creator review · Shared readiness',
          note:join(line.note,'Belnoraen asks if you are aligned and ready together.')}));
    }
    const start=/^are (you(?: two| all)?) starting now$/.exec(key);
    const preparing=/^have (you(?: two| all)?) finished preparing(?: already)?$/.exec(key);
    const activity=/^are (you(?: two| all)?) going to (the (?:meal|song|listening circle)) now$/.exec(key);
    if(!start&&!preparing&&!activity)return [];
    const actor=(start||preparing||activity)[1];
    const now=node('an nor-ka',['an-s2','nor-ka-s2'],['RG-PREPOSITIONS']);
    const destination=activity&&noun(activity[2]);
    const parts=activity?[node('an '+destination.text,['an-s2',...destination.ids],['RG-PREPOSITIONS',...destination.laws]),now]:
      preparing?[node('athnor',['athnor-s1'])]:[now];
    const sense=activity?'var-s1':preparing?'pralaen-s1':'jor-s2';
    return realize({verb:{sense},subjects:subject(actor),tense:preparing?'past':'present',question:true,force:'Ra'},
      {parts,outer:[],laws:[]}).map(line=>({...line,basis:'Creator review · Checking readiness',
        note:join(line.note,activity?'This checks whether the listener is going to the activity now.':
          preparing?'Athnor checks whether preparations are already finished.':'This checks whether the listener is starting now.')}));
  }

  function meetingPlace(words){
    const match=/^(?:at|in) (.+)$/.exec(words);
    if(!match)return null;
    const gateOwner=settlementGateOwner(match[1]);
    const place=gateOwner?withPossessor(noun('door'),noun(gateOwner)):noun(match[1]);
    if(!gateOwner&&!places.has(place?.stem))return null;
    return node('an '+place.text,['an-s2',...place.ids],['RG-PREPOSITIONS',...place.laws],
      'An '+place.text+' names the meeting place.');
  }

  function meetingPlans(key,asked){
    const proposal=/^(let's|let us|shall we(?: two)?) meet (.+)$/.exec(key);
    if(!proposal)return [];
    const [,opening,details]=proposal;
    const invite=opening.startsWith('let');
    if(invite&&asked)return [];
    let timing=readTime(' '+details);
    let placeWords=timing.rest.trim();
    // English can put the time on either side of the meeting place.
    if(!timing.time){
      const firstTime=/^(.+?) ((?:at|in) .+)$/.exec(details);
      if(firstTime){
        const earlier=readTime(' '+firstTime[1]);
        if(earlier.time&&!earlier.rest.trim()){
          timing=earlier;
          placeWords=firstTime[2];
        }
      }
    }
    const place=meetingPlace(placeWords);
    if(timing.time==='yesterday'||(placeWords&&!place)||(!place&&details!=='tomorrow'))return [];
    const parts=[node('servok',['servok-s1'])];
    if(place)parts.push(place);
    const {time,timeWord,phase,phaseWord}=timing;
    return realize({verb:{sense:'rinaen-s1'},subjects:[pronoun('Inko')],tense:'present',suggestion:invite,
      force:invite?'Vael':'Ra',question:!invite,time,timeWord,phase,phaseWord},{parts,outer:[],laws:[]})
      .map(line=>({...line,basis:place?'Meeting for two · Place and time':'Creator review · Meeting tomorrow',
        note:join('Inko proposes a meeting for two. Servok says you’ll be together.',
          place?line.note:'The place is understood.')}));
  }

  function everydayForms(key,asked,raw){
    const salutation=greeting(raw,asked);
    if(salutation.length)return salutation;
    const loan=borrowing(key);
    if(loan.length)return loan;
    const share=sharing(key,asked);
    if(share.length)return share;
    const available=availability(key);
    if(available.length)return available;
    const ready=readiness(key);
    if(ready.length)return ready;
    const plans=meetingPlans(key,asked);
    if(plans.length)return plans;
    if(key==='water'&&asked)return [{
      text:'Dro?',rules:['RG-QUESTIONS-COMMANDS'],senseIds:['dro-s2'],
      basis:'Creator review · Everyday care',note:'An informal offer of water, with the offer itself understood from the situation.'
    }];
    if(!asked){
      if(key==='please speak slowly')return [
        {text:'Vael kel Ya veleth.',intent:'Everyday speech',senseIds:['kel-s1','veleth-s1'],
          note:'Kel suits everyday talk. Veleth describes slower delivery.'},
        {text:'Vael aen Ya veleth.',intent:'Measured speech',senseIds:['aen-s1','veleth-s1'],
          note:'Aen suits more formal or measured speech. Veleth describes the pace.'},
        {text:'Vael kel Ya ser vel.',intent:'Ask for calm delivery',senseIds:['kel-s1','ser-s2','vel-s1'],
          note:'Ser vel asks for speech with slowness or calm.'}
      ].map(line=>({...line,rules:['RG-VSO','GR-V4-0003',...(line.senseIds.includes('ser-s2')?['RG-PREPOSITIONS']:[])],
        senseIds:['vael-s1','ya-s1',...line.senseIds],basis:'Creator review · Pace of speech'}));
      const reviewed=reviewedContextLines.get(key);
      if(reviewed)return [reviewed];
      if(['i lost my shoes','my shoes are missing','my shoes are gone'].includes(key))return [
        {text:'Rinaen trakorin-ian vrak.',intent:'Personal possessive',senseIds:['ian-s1']},
        {text:'Rinaen I-ka trakorin vrak.',intent:'General possessive',senseIds:['i-s1','-ka-s1']}
      ].map(line=>({...line,rules:['RG-VSO','GR-DR1-0001','GR-V2-0001'],
        senseIds:['rinaen-s1','trakor-s1','-in-s1','vrak-s1',...line.senseIds],
        basis:'Creator review · Reporting a missing item',note:'Vrak reports that the shoes are missing.'}));
      const name=/^nice to meet you,\s+(.+)$/iu.exec(raw.trim());
      if(name)return greeting('Hello, '+name[1],false);
      const bowlPhrase=bowlItem(key);
      if(bowlPhrase)return [{text:bowlPhrase.text,note:bowlPhrase.note,rules:bowlPhrase.laws,senseIds:bowlPhrase.ids}];
      const inside=waterInBowls.exec(key), full=fullBowls.exec(key);
      if(inside||full){
        const words=(inside||full)[1];
        const container=noun(words==='a bowl'?'one bowl':words);
        if(container)return [{
          text:inside?'Rinaen dren an '+container.text+'.':'Rinaen '+container.text+' woreth ser dren.',
          note:inside?'An places the water inside the physical bowls.':'Woreth explicitly says the bowls are full.',
          rules:['RG-VSO','RG-PREPOSITIONS',...container.laws],
          senseIds:['rinaen-s1','dren-s1',...container.ids,...(inside?['an-s2']:['woreth-s1','ser-s2'])]
        }];
      }
    }
    if(key==='what coins do you have'||key==='which coins do you have')return [{
      text:'Ra rinaen shena an Ya mu?',rules:['RG-QUESTIONS-COMMANDS','GR-SIP1-0002','RG-PREPOSITIONS'],
      senseIds:['ra-s1','rinaen-s1','shena-s1','an-s2','ya-s1','mu-s1'],
      note:'Mu asks what. A number is a possible answer only if the conversation has already established a count.'
    }];
    if(key==='what do you count for the coins')return [{
      text:'Ra shen Ya shena mu?',rules:['RG-VSO','RG-QUESTIONS-COMMANDS','GR-SIP1-0002'],
      senseIds:['ra-s1','shen-s3','ya-s1','shena-s1','mu-s1'],
      note:'Shen names the counting action. Mu still asks “what?” and depends on the exchange.'
    }];
    if(!asked&&/^i am not thirsty[.;] i am cooking$/.test(key))return [{
      text:'Ver rinaen I drorav; emilpralaen I.',rules:['RG-VSO','GR-V1-0015'],
      senseIds:['ver-s1','rinaen-s1','i-s1','drorav-s1','emilpralaen-s1'],
      note:'The speaker denies thirst and explains the need for water separately.'
    }];
    const have=possession(key,asked,raw);
    if(have.length)return have;
    const route=directions(key);
    if(route.length)return route;
    const arrival=/^when will (you|you two|you all|he|she|they) come(?: here)?$/.exec(key);
    if(arrival){
      const clause=parseClause('when will '+arrival[1]+' go',true);
      const here=node('an deni',['an-s2','deni-s1'],['RG-PREPOSITIONS'],'The destination is here, where the speaker is.');
      return realize(clause,{parts:[here],outer:[],laws:[]}).filter(line=>line.text.endsWith(' nu?'));
    }
    if(key==='what time is it')return [{
      text:'Ra rinaen nor an nor-ka mu?',rules:['RG-QUESTIONS-COMMANDS','GR-SIP1-0002','RG-PREPOSITIONS'],
      senseIds:['ra-s1','rinaen-s1','nor-s1','an-s2','nor-ka-s2','mu-s1'],
      note:'A descriptive question about the present time. An nor-ka means “now”. A reply can name a phase of the day.'
    }];
    if(key==='who is that')return ['denla','denya'].map((point,i)=>({
      text:'Ra rinaen '+point+' ri?',intent:i?'By the listener':'Away from both',
      rules:['RG-QUESTIONS-COMMANDS','GR-SIP1-0002'],senseIds:['ra-s1','rinaen-s1',sid(point),'ri-s1'],
      note:i?'Denya points to someone near the listener.':'Denla points to someone away from both speakers.'
    }));
    if(asked)return [];
    if(key==='i feel nauseous'||key==='i feel nausea')return [{
      text:'Rinaen nar.',rules:['RG-VSO'],senseIds:['rinaen-s1','nar-s2'],
      note:'Nar describes nausea. It leaves open whether the speaker actually vomits.'
    }];
    if(key==='see you tomorrow')return compose(parseClause('i will see you tomorrow',false)).map(line=>({...line,
      note:'A plan to see one person tomorrow. Zharinor leaves the day open.'}));
    if(key==='i am on my way')return compose(parseClause('i am going',false)).map(line=>({...line,
      note:'I am already moving. Use this when the listener knows the destination.'}));
    const miss=/^(i|we|they) miss (you|him|her|them)$/.exec(key);
    if(miss){
      const person=object(miss[2]);
      const without=node('ka '+person.text,['ka-s1',...person.ids],['RG-PREPOSITIONS'],'Literally, feeling lonely without that person. This can sound stronger than a casual “miss you.”');
      return realize({verb:{sense:'ravohmaen-s1'},subjects:subject(miss[1]),tense:'present'},{parts:[without],outer:[],laws:[]});
    }
    return [];
  }

  function analyze(raw){
    const key=phraseKey(raw);
    if(raw.length>400)return {mode:'unsupported',message:'Try a shorter sentence.',choices:[]};
    const asked=/[?][.!?]*["”]?$/.test(raw.trim());
    const found=[...(evidence.get(key)?.values()||[])].filter(r=>!asked||/\?["”]?$/.test(r.translation.trim()));
    const choices=[];
    const seen=new Set();
    const rejected=[];
    function append(item){
      if(item.rules.some(id=>!rules.has(id))||item.senseIds.some(id=>!senses.has(id)))return;
      if(!item.source){
        const inspection=validateCelanCandidate(item);
        if(!inspection.valid){
          rejected.push(...inspection.errors);
          return;
        }
      }
      const fingerprint=item.text.replace(/^[A-Z](?=[a-z])/,s=>s.toLowerCase());
      if(seen.has(fingerprint))return;
      seen.add(fingerprint);
      choices.push(item);
    }
    function add(item){
      // F05. Only vary the reviewed, singular first-person bond. Preserve
      // documented wording and never transfer its recording to another line.
      if(!item.source&&item.senseIds.includes('ser-s1')&&item.senseIds.includes('ian-s1')&&/\bser-ian\b/.test(item.text)){
        const text=item.text.replace(/\bser-ian\b/g,'I-ka ser');
        const ids=item.senseIds.filter(id=>id!=='ian-s1'||/-ian\b/.test(text));
        append({...item,text,senseIds:unique([...ids,'i-s1','-ka-s1']),
          meaning:item.meaning?.map(row=>({...row,form:row.form.replace(/\bser-ian\b/g,'I-ka ser')})),
          note:join('I-ka ser is the everyday possessive for “my friend”.',item.note)});
        append({...item,note:join('Ser-ian highlights the personal bond. Both forms have the same meaning and level of formality.',item.note)});
      }else append(item);
    }
    const result=(title='',explanation='')=>({mode:'comparison',choices,title,explanation,variations:variations(key)});
    const decline=(message,alternatives=[])=>({mode:'unsupported',message,choices:[],alternatives});
    if(!key)return decline('Try a single sentence of up to 400 characters.');
    if(!found.length){
      const clarification=sharingPurpose(key)||clarificationPaths(key,asked);
      if(clarification)return clarification;
      for(const line of everydayForms(key,asked,raw))add({basis:'Everyday language review · Built from rules',...line});
      if(choices.length){
        const response=result(choices.every(c=>c.intent)?'Which situation fits?':'In Celan');
        if(key==='see you tomorrow')response.variations=[{label:'Leave the day open',query:'See you soon!'},{label:'General farewell',query:'Farewell!'}];
        return response;
      }
      const guidance=everydayGuidance.get(key);
      if(guidance&&(!asked||guidance.question)){
        const {message,alternatives,mode}=guidance;
        return {mode,message,alternatives,choices:[]};
      }
      if(/^(?:i|you|we|they|he|she) (?:do|does) not own /.test(key))
        return decline('I don’t have a verified way to deny ownership while leaving the item’s location open.');
    }
    if(!asked&&['i am not sure','i am uncertain','i am unsure'].includes(key)){
      const basis='Creator review · Certainty and uncertainty';
      add({text:'Rethaen I.',basis,rules:['RG-VSO'],senseIds:['rethaen-s1','i-s1'],
        note:'The speaker is uncertain. Depending on the situation, this can also express worry.'});
      add({text:'Rinaen I ser reth.',basis,rules:['RG-VSO','RG-PREPOSITIONS'],
        senseIds:['rinaen-s1','i-s1','ser-s2','reth-s1'],note:'Here reth names the doubt the speaker feels.'});
      if(choices.length)return result('Uncertainty','You may have the facts and still hesitate to reach a conclusion. Rethlian introduces a tentative claim. Reth’thal expresses stronger doubt.');
    }
    const address=/, (honored teacher|honored elder|honored guardian)$/.exec(key);
    const title=address&&addressTitles[address[1]];
    const respectful=key.startsWith('respectfully, ');
    const requestKey=key.replace(/^respectfully, /,'').replace(/, (honored teacher|honored elder|honored guardian)$/,'');
    if(title&&!found.length&&['what is your name',"what's your name",'will you tell me your name'].includes(requestKey)){
      const person=pronoun(respectful?'Li-Ya':title.person);
      add({text:'Ra aen '+person.text+' kelrin-ya, '+title.text+'?',
        rules:['RG-VSO','RG-QUESTIONS-COMMANDS','GR-DR1-0001','GR-V3-0001','GR-V2-0002'],
        senseIds:['ra-s1','aen-s1','kelrin-s1','ya-s2',title.sense,'-en-s1',...person.ids],
        basis:'Asking a name · Your name and respectful address',
        note:'The question asks the listener to tell their name. The title preserves the supplied respect.'});
      return result('Asking someone’s name');
    }
    if(title&&!found.length&&parseClause(requestKey,asked)?.command&&
       !/^(can you|will you|may you|are you able to|please) /.test(requestKey)){
      const options=requestKey.startsWith('do not ')?[]:[
        'Can you '+requestKey+address[0]+'?', 'Please '+requestKey+address[0]+'.'
      ];
      return decline('A direct instruction can offend someone of higher standing. Use an open question or a gentle request with the title.',options);
    }
    // Review §15. Quoted words are kept verbatim in the definition question.
    const quotedWord=/^what (is|does) ["“]([\p{L}\p{M}]+(?:[’'-][\p{L}\p{M}]+)*)["”]( mean)?\s*\??$/iu.exec(raw.trim());
    const term=quotedWord&&(quotedWord[1].toLowerCase()==='does')===Boolean(quotedWord[3])?quotedWord[2]:'';
    if(term||['what is this word','what does this word mean'].includes(key)){
      for(const source of found)add(proof(source.celan_text,source));
      if(!choices.length)add({
        text:term?'Ra rinaen '+term+' mu?':'Ra rinaen kel deni mu?',
        rules:['RG-QUESTIONS-COMMANDS','GR-SIP1-0001'],
        senseIds:term?['ra-s1','rinaen-s1','mu-s1']:['ra-s1','rinaen-s1','kel-s3','deni-s1','mu-s1'],
        basis:'A first word · Volume 1, scene 8'
      });
      if(choices.length)return result('Asking about a word','Rinaen and mu frame a question about what the word is or means.');
    }
    const repair=repairRequests.get(key);
    if(repair&&!asked){
      for(const source of found)add(proof(source.celan_text,source));
      if(!choices.length&&repair.sourceGloss){
        for(const source of evidence.get(repair.sourceGloss)?.values()||[])add(proof(source.celan_text,source));
      }
      if(!choices.length&&repair.built)add(repair.built);
      if(choices.length)return result(repair.title,repair.explanation);
    }
    const repeat=repeatRequest(key.replace(/^respectfully, /,''),asked);
    if(repeat){
      for(const line of repeat.lines)if(!respectful||title||line.address==='Li-Ya')add(line);
      if(choices.length)return {...result('Asking someone to repeat their words',
        repeat.explanation+' Wek’aen means “again.”'),choiceLabel:'Choose the tone'};
    }
    if(!found.length&&repetition.length&&/^(?:could you|would you) (?:say (?:it|that) again|repeat (?:it|that))$/.test(key))
      return decline('Would you like an open question or a gentle request?',['Can you say it again?','Please say it again.']);
    // A bare verb followed by the addressee can be a fragment of a social
    // exchange. Never turn it into a command directed back at that person.
    if(!found.length&&/^see you(?: |$)/.test(key)){
      const qualified=key!=='see you';
      return decline(qualified?'Is this a farewell? These related farewells change or omit your extra detail.':
        'Are you saying goodbye? Choose a documented farewell. If you mean seeing someone, include the subject.',
        ['Farewell!','See you soon!']);
    }
    if(!found.length&&key==='love you')return decline('Do you mean “I love you”?',['I love you.']);
    const intro=/^(my name is|i am|i['’]m)\s+([\p{L}\p{M}]+(?:[ ’'\-][\p{L}\p{M}]+){0,4})[.!]?$/iu.exec(raw.trim());
    const name=intro?.[2];
    const explicit=intro?.[1].toLowerCase()==='my name is';
    // Unknown English states and locations can look like capitalized names.
    const possibleState=/^(?:here|there|home|away|ready|fine|okay|ok|well|scared|afraid|sorry|safe|busy|lost|late|early|alone|awake|asleep|hurt|angry|sad|upset|worried|excited|glad|confused|sick|free|back|done|sure|right|wrong|new|exhausted|nervous|available|frightened|terrified|bored|warm|hot|unwell|at|in|on|very|so|too|still|really|quite)\b/i;
    const nameLike=name&&name.split(' ').every(part=>/^\p{Lu}/u.test(part)&&
      !verbs.has(part.toLowerCase())&&!glossary.has(part.toLowerCase()));
    const clause=parseClause(requestKey,asked);
    const beneficiary=clause?.transfer?.beneficiary;
    if(!found.length&&beneficiary&&['La','Lako','Lalin'].includes(beneficiary.text)){
      return decline('An '+beneficiary.text+' most naturally names the person the item is carried to. I need a verified way to make carrying on their behalf explicit. The carrier and item owner are already identified.');
    }
    if(!found.length&&clause?.verb?.sense==='tal-s1'&&!clause.wh&&
       (clause.command||['can','will'].includes(clause.inverted))&&giveArguments(clause.rest)?.itemWords==='that'){
      const end=clause.question?'?':'.';
      const alternatives=['that by you','that over there'].map(point=>key.replace(/\bthat\b/,point)+end);
      return {mode:'clarify',message:'Is the item by the listener or away from both of you?',choices:[],alternatives};
    }
    if(!found.length&&(clause?.command||clause?.suggestion)&&(states.has(clause.verb.sense)||clause.verb.sense==='rethnemaen-s1')){
      return decline('This describes a state. For a request, ask for an action the listener can choose to take.',
        clause.verb.sense==='nemaen-s1'?['Clarify what was said.','Explain it.']:[]);
    }
    if(!found.length&&/^(?:please |(?:can|will|would|could) you )?forgive\b/.test(key))
      return decline('I don’t have a verified verb for forgiving someone.');
    const exchange=exchangeFor(clause);
    const request=actionRequest(clause,title,respectful);
    let built=[];
    if(request){
      built=request;
    }else if((title||respectful)&&!found.length){
      return decline('I can’t preserve this form of address in the requested wording yet.');
    }else if(exchange){
      const neutral={...clause,rest:exchange.impliedRecipient?'you':clause.rest,modal:'',tense:'present'};
      built=compose(neutral);
      if(exchange.contrast){
        for(const line of built)line.intent=clause.transfer?.beneficiary?'Offer to carry it':'Offer or ask permission';
        for(const line of compose(clause))built.push({...line,intent:exchange.contrast,
          note:join('Lianeth asks whether I can manage the task.',line.note)});
      }
      for(const item of built){
        item.text=item.text.replace(/^ra /,'Ra ');
        item.basis=exchange.basis;
      }
    }else if(clause&&!clause.unresolved&&!['shall','would'].includes(clause.inverted)){
      if(!found.length&&clause.verb.sense==='vekaen-s1'&&clause.who==='i'&&
         ['can','may'].includes(clause.inverted)&&!clause.wh){
        if(clause.transfer&&clause.time)
          return decline('I can keep who this carrying is for or where it goes. I can’t yet combine that detail with the time in this question.');
        const relationship=/ (for|to) (.+)$/.exec(clause.rest);
        if(relationship)return decline(relationship[1]==='for'?
          'I can’t express who this carrying is for with the details given.':
          'I can’t express the destination of this carrying with the details given.');
        return decline('I can’t verify the full carrying offer or permission question with these details.');
      }
      if(clause.inverted==='may'&&clause.who==='i'&&!clause.wh&&!found.length)
        return decline('Are you asking permission? I can’t verify this request yet. Rethlian would express possibility.');
      built=compose(clause);
    }
    if(!explicit&&!asked&&name&&!built.length&&!found.length&&possibleState.test(name))
      return decline('This may describe how you feel or where you are. I can’t verify that wording yet.'+
        (nameLike?' If this is your name, confirm it below.':''),nameLike?['My name is '+name]:[]);
    if(intro&&!asked&&(explicit||nameLike&&!built.length&&!found.length)&&
      !/\b(not|and|or|from|in|with|today|yesterday|tomorrow)\b/i.test(name)){
      const text='Aen I kelrin-ian: '+name+'.';
      const cited=found.find(r=>r.celan_text===text);
      const note='I’m '+name+'. The ending -ian makes kelrin “my name”.';
      add(cited?proof(text,cited,note):{text,note,rules:['GR-DR1-0001','RG-CAPS'],senseIds:['aen-s1','i-s1','kelrin-s1'],
        basis:'Introductions in Conversations · Your name (Nara and Toren)'});
      return result('Introducing yourself');
    }
    if(!asked&&key.startsWith('my name is '))return decline('Enter just your name after “My name is”.');
    if(['what is your name',"what's your name",'will you tell me your name'].includes(key)){
      const cited=evidence.get('do you speak your name')?.get('ra aen Ya kelrin-ya?');
      if(cited){
        add(proof(cited.celan_text,cited,'Literally, “Do you speak your name?” In conversation this asks someone to share their name.'));
        return result('Asking someone’s name');
      }
    }
    // Documented readings take priority. Add further constructions only when
    // licensed (e.g. governing verbs or an explicit question ending).
    if(clause?.wh)found.sort((a,b)=>b.celan_text.length-a.celan_text.length);
    for(const r of found){
      const match=built.find(x=>x.text===r.celan_text||x.intent&&x.text.replace(/^Ra /,'ra ')===r.celan_text.replace(/^Ra /,'ra '));
      const item=proof(r.celan_text,r,wordingNotes.get(r.celan_text)||match?.note);
      if(match?.person)item.person=match.person;
      if(match?.intent){
        item.intent=match.intent;
        item.note=join(r.note,match.note);
      }
      add(item);
    }
    if(!found.length||built[0]?.intent||clause?.complement||clause?.wh||clause?.subjects?.length>1){
      for(const candidate of built)add(candidate);
    }
    if(!asked&&key==='i feel sick'&&choices.length)
      return {...result('Feeling unwell','Maveth describes general illness. If you feel like you might vomit, choose nausea.'),
        variations:[{label:'I feel nauseous',query:'I feel nauseous.'}]};
    if(!asked&&key==='i do not know'&&choices.length)
      return result('Missing information','Varin means to know or be aware of something. Ver says the speaker lacks the information.');
    if(request&&choices.length){
      const heading=clause.abilityQuestion?'Checking ability':choices.every(x=>x.intent)?'What do you mean?':
        exchange?.title|| (clause.polite||clause.inverted==='may'?'Gentle request':clause.command?'Direct instruction':'Open request');
      const response=result(heading,exchange?.explanation);
      response.request=true;
      if(!title&&(!clause.who||clause.who==='you')&&!clause.abilityQuestion){
        response.variations=[{
          label:respectful?'Use plain address':'Address one listener respectfully',
          query:(respectful?'':'Respectfully, ')+requestKey+(asked?'?':'.')
        }];
      }
      if(title?.person==='Ya'){
        response.variations=[{
          label:respectful?'Use title with plain pronoun':'Use a respectful pronoun too',
          query:(respectful?'':'Respectfully, ')+requestKey+address[0]+(asked?'?':'.')
        }];
      }
      return response;
    }
    if(exchange&&choices.length)return result(exchange.title,exchange.explanation);
    if(clause?.abilityQuestion&&choices.length)return result('Checking ability','Lianeth makes the question about ability explicit.');
    if(!choices.length&&!asked&&!clause?.unresolved){
      for(const item of combine(key))add(item);
      const fraction=/^(10|[0-9])\s*\/\s*(10|[1-9])$/.exec(key);
      if(!choices.length&&fraction){
        const [,a,b]=fraction;
        add({text:numerals[a]+' thal '+numerals[b],rules:['GR-FRAC-0001'],senseIds:[sid(numerals[a]),'thal-s3',sid(numerals[b])],
          note:a+' out of '+b+' equal parts of the whole.'});
      }
      if(!choices.length&&/^(my|your|our|his|her|their|this|at least|at most|zero|one|two|three|four|five|six|seven|eight|nine|ten|10|[0-9]) /.test(key)){
        const n=noun(key);
        if(n)add({text:n.text,note:n.note,rules:n.laws,senseIds:n.ids});
      }
    }
    if(choices.length){
      const response=!asked&&responseReadings.get(key);
      if(response&&choices.some(c=>phraseKey(c.text)===response.form)){
        const variations=responseChoices.filter(option=>phraseKey(option.query)!==key);
        return {...result(response.label,response.explanation),variations};
      }
      if(choices.every(x=>x.intent))return result('What do you mean?');
      const different=clause?.subjects?.length>1 && choices.every(x=>x.person);
      const title=clause?.suggestion&&different?'Who are you inviting?':different?(clause.verb.sense==='var-s1'?'Who’s going?':'Who do you mean?'):
        choices.length>1?'Compare the wording':choices[0].source?choices[0].source.label:'In Celan';
      const guidance=clause?.polite&&!request?'This wording is a direct command. It does not include the courtesy of “please”.':
        different?'Choose the reading that fits the people involved.':
        clause?.complement?'Both orders keep the same person and action.':
        clause?.negative&&built.length?'Ver goes before the action being denied.':'';
      return result(title,guidance);
    }
    if(clause?.unresolved)return decline(clause.unresolved);
    if(rejected.length)return decline('I couldn’t preserve '+unique(rejected.map(error=>error.role)).join(', ')+
      ' in the generated wording. Try stating that detail explicitly.');
    if(/^(his|her|their|your) name is /.test(key))return decline('The introduction I can verify is for giving your own name. Try “My name is …” if you are introducing yourself.');
    if(/^(i am|i’m) /.test(key)&&!asked&&!clause?.unresolved&&intro&&!/^(not|a|an|the) /i.test(name))
      return decline('If you’re introducing yourself, use “My name is …” to keep the name exactly as written.');
    const pairedTime=readTime(key);
    if(pairedTime.phase){
      const shorter=pairedTime.rest+' '+pairedTime.time+(asked?'?':'.');
      if(analyze(shorter).choices.length)
        return decline('I can keep the day in the shorter option. It leaves out the '+pairedTime.phase+'.',[shorter]);
      return decline('I can’t build this clause with the details given.');
    }
    for(const modifier of ['next week','last week','this afternoon','right now']){
      if(key.endsWith(' '+modifier)){
        const shorter=key.slice(0,-modifier.length).trim()+(asked?'?':'.');
        return decline('I can’t place “'+modifier+'” reliably. Try a different sentence without that detail?', [shorter]);
      }
    }
    if(!asked){
      const hits=has(nounMap,key)?[sid(nounMap[key])]:unique(glossary.get(key)||[]);
      for(const id of hits){
        const sense=senses.get(id);
        if(!sense)continue;
        add(proof(sense.entry.term,{label:'Dictionary',entry_id:id,headword:sense.entry.id},sense.meaning));
      }
      if(choices.length)return result('Word meanings');
    }
    return decline('I can’t translate the whole sentence yet. Try one action at a time, or choose an example above.');
  }
  return {analyze,senses};
}

// Related actions are offered as English choices, never as translations of
// the input. Each button re-enters the regular planner with the chosen intent.
const everydayGuidance=new Map();
function guide(prompts,message,alternatives=[],mode='clarify'){
  for(const prompt of prompts)everydayGuidance.set(phraseKey(prompt),{message,alternatives,mode,question:prompt.endsWith('?')});
}
for(const water of ['water','some water']){
  guide(['I need '+water],'Do you need to drink, need someone to give you water, or just feel thirsty?',
    ['I need to drink '+water+'.','Please give me '+water+'.','I’m thirsty.']);
  guide(['I want '+water],'Are you talking about drinking water or asking for it?',
    ['I want to drink '+water+'.','Can I have '+water+'?']);
}
guide(['I want food','I want some food'],'Do you want to eat, feel hungry, or want someone to give you food? Som makes “some” explicit.',
  ['I want to eat some food.','I want to eat food.','I’m hungry.','Can I have some food?']);
guide(['Are you okay?','Are you OK?'],'Are you checking for a problem, offering help, or checking that you were heard?',
  ['Is there a problem?','May I help you?','Did you hear me?']);
guide(['How much is this?'],'Are you asking the price or the quantity? At a stall you can ask the price while pointing. I can’t verify a general question for quantity.',
  ['What’s the price?','How much of this is there?']);
guide(['How much of this is there?'],'You’re asking for an amount, not a price. I can’t verify a general quantity question yet.',[],'unsupported');
guide(['How many coins do you have?'],'Mu asks what. Only an established counting context makes a number clear. You can request a count without guessing a number. Shen is the action of counting here.',
  ['Will you count the coins?','Count the coins.','Did you count the coins?','Which coins do you have?','What do you count for the coins?'],'unsupported');
guide(['That’s enough','That is enough'],'Is someone pouring water, or do you want to pause an exchange?',
  ['The water is enough.','Hold on; one thing at a time.']);
guide(['Can we split this?'],'Do you mean sharing the item or dividing it into separate portions?',
  ['Can we share this?','Can we divide this into portions?']);
guide(['Can we divide this into portions?'],'You want separate portions. The reviewed sharing phrase leaves how the item is divided open.',[],'unsupported');
guide(['Are you ready?'],'Do you want to check that you’re ready together, that the listener is starting now, or that preparation is finished?',
  ['Are we two in sync?','Are we in sync as a group?','Are you starting now?','Have you finished preparing?']);
guide(['Don’t leave me'],'Do you want company or want someone to stay here? Neither request explicitly names abandonment.',
  ['Stay with me.','Please stay with me.','Stay here.']);
guide(['I’m sorry','Sorry'],'Are you acknowledging your own mistake or offering comfort to someone?',
  ['I’m apologizing for a mistake.','I’m offering sympathy.']);
guide(['I’m apologizing for a mistake.'],'Name what happened or how you feel about it.',
  ['I misunderstood you.','Pardon. I understand.','I made a mistake.','I feel ashamed about the mistake.']);
guide(['I’m offering sympathy.'],'Choose how to express what you feel or how you want to support the listener.',
  ['I feel sadness with you.','There is grief in my heart.','I’m with you in compassion.','Water?']);
guide(['Thank you','Thanks'],'Choose how you want to respond to the gift or help.',
  ['The tea smells good.','All right.','I feel relief.','May peace be on your path.']);
guide(['You’re welcome'],'Choose how you want to close the exchange.',
  ['All right.','It’s good.','Certainly.']);
guide(['How are you?'],'Are you greeting a friend or checking on a concern?',
  ['Hi!','Hello!','Is there a problem?']);
guide(['I’m fine'],'Were you asked about your wellbeing, your peace of mind, or whether you’re in pain?',
  ['I’m well.','My heart is peaceful.','There is no pain.']);
guide(['Nice to meet you'],'Choose a first greeting or express gladness at meeting the listener. You can add their name to the greeting.',
  ['Hello!','I’m joyful with you.','There is joy in my heart.']);
guide(['I want you to help me'],'You hold the desire and the listener would help. Choose an everyday request, a wish, or a line that states the desire before asking.',
  ['Can you help me?','I wish you would help me.','I feel a desire in my heart. Please help me.','I feel a desire in my heart. Help me.']);

const desireInHeart={
  text:'Rinaen thar-ka an thar-ian.',
  senseIds:['rinaen-s1','thar-ka-s2','an-s2','thar-s1','ian-s1']
};
const reviewedContextLines=new Map([
  ['I like tea','Rinaen phelmorin vaareth an I.',
    ['rinaen-s1','phelmorin-s1','vaareth-s1','an-s2','i-s1'],
    'An I makes this a personal preference. Phelmorin is warm desert tea.',['RG-PREPOSITIONS']],
  ['I choose tea','Tharsharaen I phelmorin.',
    ['tharsharaen-s1','i-s1','phelmorin-s1'],'This expresses a choice in the moment.'],
  ['I forgot my shoes','Kavelzhiraen I trakorin-ian.',
    ['kavelzhiraen-s1','i-s1','trakor-s1','-in-s1','ian-s1'],'This says you forgot the shoes.',['GR-DR1-0001','GR-V2-0001']],
  ['I wish you would help me','Vael mbaen Ya I.',
    ['vael-s1','mbaen-s1','ya-s1','i-s1'],'Vael frames the listener’s help as the speaker’s wish.',['GR-V4-0003']],
  ...['Please help me','Help me'].map((request,index)=>[
    'I feel a desire in my heart. '+request,
    desireInHeart.text.slice(0,-1)+(index?'; va ':'; vael ')+'mbaen Ya I.',
    [...desireInHeart.senseIds,index?'va-s1':'vael-s1','mbaen-s1','ya-s1','i-s1'],
    'The first clause places the desire in the speaker’s heart. In the second, the listener helps the speaker.',
    ['RG-PREPOSITIONS','GR-DR1-0001',index?'RG-QUESTIONS-COMMANDS':'GR-V4-0003']
  ]),
  ['I’m well','Rinaen I vaareth.',['rinaen-s1','i-s1','vaareth-s1'],'Answer a check on your wellbeing.'],
  ['My heart is peaceful','Rinaen thar-ian vaareth.',
    ['rinaen-s1','thar-s1','ian-s1','vaareth-s1'],'This names the speaker’s peace of mind.',['GR-DR1-0001']],
  ['There is no pain','Rinaen aiv ka.',
    ['rinaen-s1','aiv-s1','ka-s1'],'Use when the listener asks about physical pain.'],
  ['I’m joyful with you','Vialaen I ser Ya.',
    ['vialaen-s1','i-s1','ser-s2','ya-s1'],'This expresses gladness in the listener’s company.',['RG-PREPOSITIONS']],
  ['I made a mistake','Tha-pralaen I rethpral.',
    ['tha--s1','pralaen-s1','i-s1','rethpral-s1'],'The speaker owns the mistake.',['GR-V1-0014']],
  ['I feel ashamed about the mistake',"Veth'tharaen I nor rethpral.",
    ["veth'tharaen-s1",'i-s1','nor-s2','rethpral-s1'],'The speaker expresses shame about the mistake.',['RG-PREPOSITIONS']],
  ['I feel sadness with you','Rinaen nkathal an thar-ian ser Ya.',
    ['rinaen-s1','nkathal-s1','an-s2','thar-s1','ian-s1','ser-s2','ya-s1'],
    'The speaker names sadness shared with the listener.',['GR-DR1-0001','RG-PREPOSITIONS']],
  ['I’m with you in compassion','Rinaen I ser Ya ser khumrel.',
    ['rinaen-s1','i-s1','ser-s2','ya-s1','khumrel-s1'],'Khumrel expresses compassionate listening.',['RG-PREPOSITIONS']],
  ['All right',"Lia'ser.",["lia'ser-s1"],'This acknowledges the exchange.'],
  ['I feel relief',"Vaar'kelaen I.",["vaar'kelaen-s1",'i-s1'],'This names the relief the speaker feels.'],
  ['It’s good','Rinaen vaareth.',['rinaen-s1','vaareth-s1'],'This can close an everyday exchange.'],
  ['The tea smells good','Nolaen I phelmorin. Rinaen vaareth.',
    ['nolaen-s1','i-s1','phelmorin-s1','rinaen-s1','vaareth-s1'],'The speaker responds to tea by appreciating its scent.']
].map(([english,text,senseIds,note,rules=[]])=>[phraseKey(english),{
  text,senseIds,note,rules:['RG-VSO',...rules],basis:'Creator review · Wording in context'
}]));

const responseChoices=[
  {label:'Acknowledge',query:'I see.'},
  {label:'Confirm understanding',query:'I understand.'},
  {label:'Say yes',query:'Yes.'},
  {label:'Report seeing something',query:'I see it.'}
];
const responseReadings=new Map([
  ...['i see','okay','got it','understood'].map(gloss=>[gloss,{
    label:'Acknowledgment',form:"lia'ser",
    explanation:'The speaker registers the point. On its own, Lia’ser suggests they caught the gist. They can still disagree or ask for another pass.'
  }]),
  ['i understand',{label:'Comprehension',form:'nemaen i',
    explanation:'Nemaen I explicitly says the speaker has grasped the meaning or reasoning.'}],
  ['yes',{label:'Affirmation',form:'lia',
    explanation:'Lia affirms what was said or accepts a proposal. After an explanation, it can signal agreement with the conclusion.'}],
  ['i see it',{label:'Visual perception',form:'shalaen i',
    explanation:'Shalaen means seeing with the eyes here. The scene supplies what the speaker sees.'}]
]);

const clarifyPoint={
  title:'Clarifying what was said',sourceGloss:'clarify what was said',
  explanation:'Selnemaen asks the listener to make an existing statement or idea clearer.'
};
const repairRequests=new Map([
  ['clarify what was said',clarifyPoint],
  ['clarify what you said',clarifyPoint],
  ['explain it',{
    title:'Asking for an explanation',explanation:'Kelnemaen asks the listener to explain an idea so you can understand it.',
    built:{text:'Va kelnemaen Ya La.',rules:['RG-VSO','RG-QUESTIONS-COMMANDS'],
      senseIds:['va-s1','kelnemaen-s1','ya-s1','la-s1'],basis:'Creator review · Asking about meaning'}
  }],
  ['explain it again',{
    title:'Asking for another explanation',explanation:'Kelnemaen asks for an explanation. Wek asks the listener to explain it again.'
  }],
  ['i do not understand',{
    title:'Saying you don’t understand',explanation:'Ver nemaen I describes your own difficulty following the explanation.'
  }],
  ...['i am misunderstanding you','i misunderstand you'].map(gloss=>[gloss,{
    title:'Owning a misunderstanding',
    explanation:'Rethnemaen says the speaker has the wrong interpretation. I takes responsibility for that reading.',
    built:{text:'Rethnemaen I Ya.',rules:['RG-VSO','GR-V1-0006'],
      senseIds:['rethnemaen-s1','i-s1','ya-s1'],basis:'Creator review · Asking about meaning'}
  }]),
  ['that makes no sense',{
    title:'Pointing out confusion',sourceGloss:'that makes no sense; i am not following',
    explanation:'Nem ka can sound blunt or critical of the explanation. Ver nemaen I puts the focus on your own understanding.'
  }]
]);

// Notes describe the specific examples, not a general substitution rule.
const wordingNotes = new Map([
  ['var I an dren.', 'An introduces the place. This example names the water as the destination.'],
  ['var I var dren.', 'The first var means “go”. The second means “towards” and draws attention to direction.'],
  ['ver var I an dren.', 'Ver comes before the action. An introduces the place.'],
  ['ver var I dren.', 'Here the destination follows I directly. This shorter wording is documented for this sentence.'],
  ['nor-var I an dren.', 'Nor- marks the future. An introduces the destination.'],
  ['nor-var I dren.', 'This example keeps the future prefix and leaves out an before dren.'],
  ['rinaen nkathal an thar-ian.', 'Nkathal can express grief, sadness or lasting emotional pain.'],
  ["rinaen fah'thar an thar-ian.", 'Fah’thar expresses grief through the image of heart-darkness.'],
  ['Lianfel kal dren.', 'Lianfel names truth tea.'],
  ['Phelmorin kal dren.', 'Phelmorin names warm desert tea.'],
  ['Phelkarin kal dren.', 'Phelkarin names comforting porridge.'],
  ['Morvenak kal dren.', 'Morvenak names hearty grain porridge.']
]);
