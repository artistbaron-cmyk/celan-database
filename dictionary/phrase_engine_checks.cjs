// Run from app_runtime.test.cjs with the same offline sources as the page.
const assert=require('node:assert/strict');
module.exports=function checkLanguageEngine(analyze,entries,key){
  // Source recall is a separate measure from construction on unfamiliar inputs.
  const sentences=new Map();
  for(const entry of entries)for(const row of Object.values(entry.canonicalExamples).flat()){
    if(row.display_kind==='sentence')sentences.set(row.entry_id,row);
  }
  for(const row of sentences.values()){
    assert.ok(analyze(row.translation).choices.some(c=>c.source&&c.text===row.celan_text),
      'Missing documented wording for '+row.entry_id);
  }
  console.log('Documented sentence IDs checked:',sentences.size);
  const baseline=require('../docs/celan_engine/baseline.json');
  const summary={documented:0,built:0,unsupported:0};
  const stopped=[];
  for(const row of baseline){
    const result=analyze(row.english);
    if(!result.choices.length){
      summary.unsupported++;
      stopped.push(row.english);
      assert.ok(result.message);
      continue;
    }
    summary[result.choices[0].source?'documented':'built']++;
    for(const c of result.choices){
      if(c.source)assert.ok(c.source.entry_id);
      else assert.ok(c.senseIds.length&&c.rules.length,row.english);
      assert.doesNotMatch(c.text,/undefined|null|I do not have/);
    }
  }
  assert.deepEqual(stopped,['Her name is Nova','I do not want to see you','I want you to go away tomorrow']);
  function check(english,expected){
    const forms=Array.from(analyze(english).choices,c=>c.text);
    assert.ok(forms.includes(expected),english+' → '+forms.join(' / ')+' (expected '+expected+')');
  }
  for(const [english,id] of [
    ['Can I help?','volume-01-scene-23 · 2'],['May I help you?','PE-UHEI1-0013'],
    ['Can I help you?',undefined],['Shall I help you?',undefined]
  ]){
    const offer=analyze(english);
    assert.equal(offer.title,'Offering help');
    assert.equal(offer.choices.length,1);
    const [line]=offer.choices;
    assert.match(line.text,/^[Rr]a mbaen I Ya\?$/);
    assert.equal(line.source?.entry_id,id);
    if(!id)assert.ok(!line.source&&line.senseIds.includes('mbaen-s1'));
  }
  for(const other of ['Can you help me?','Can I help her?','Can I help you tomorrow?','Can I not help you?']){
    assert.notEqual(analyze(other).title,'Offering help');
  }
  for(const cue of ['Can','Will','Would']){
    const request=analyze(cue+' you help me?');
    assert.equal(request.title,'Asking for help');
    assert.deepEqual(Array.from(request.choices,x=>x.text),['Ra mbaen Ya I?','Ra mbaen Yako I?','Ra mbaen Yalin I?']);
    for(const line of request.choices){
      assert.ok(!line.source&&line.senseIds.includes('mbaen-s1'));
      assert.ok(!line.senseIds.includes('lianeth-s1')&&!line.senseIds.includes('nor--s2'));
    }
  }
  for(const other of ['Can you help her?','Will you help me tomorrow?','Can you not help me?','Would you help yourself?']){
    assert.notEqual(analyze(other).title,'Asking for help');
  }
  for(const [object,wording] of [['the bowl','drenvor'],['this lamp','shalkor deni'],['my toolkit','I-ka karvek'],['your book','Ya-ka lianbelrin']]){
    for(const cue of ['Can','May','Shall']){
      const choices=analyze(cue+' I carry '+object+'?').choices;
      const expected=['Ra vekaen I '+wording+'?'];
      if(cue==='Can')expected.push('Ra vekaen I '+wording+' lianeth?');
      assert.deepEqual(Array.from(choices,c=>c.text),expected);
      for(const c of choices){
        assert.ok(!c.source&&c.basis);
        assert.equal(c.senseIds.includes('lianeth-s1'),c.intent==='Check ability');
      }
    }
  }
  for(const [q,line] of [['Am I able to carry the bowl?','ra vekaen I drenvor lianeth?'],
    ['Are you two able to open the window?','ra kaxaraen Yako shalshan lianeth?'],
    ['Am I able to help you?','ra mbaen I Ya lianeth?']]){
    assert.deepEqual(Array.from(analyze(q).choices,x=>x.text),[line]);
  }
  check('Would you two help me?','Ra mbaen Yako I?');
  check('May I speak with him?','Ra aen I ser La?');
  check('I may carry the bowl.','vekaen I drenvor rethlian.');
  check('I can carry the bowl.','vekaen I drenvor lianeth.');
  check('I’m May','Aen I kelrin-ian: May.');
  check('My name is Ready','Aen I kelrin-ian: Ready.');
  for(const input of ['Can I not carry this lamp?','Can I carry my book tomorrow?','Shall I carry hope?',
    'May I carry the bowl without you?','See you tonight','I’m Exhausted','I am Here','I am Ready','I’m Fine',
    'Go home yesterday','Don’t go home yesterday','I am going home yesterday','Open the door yesterday',
    'Are you singing yesterday?','See you','Love you']){
    assert.equal(analyze(input).choices.length,0,input);
  }
  for(const input of ['See you tonight','Love you','I’m Fine']){
    const alternatives=analyze(input).alternatives;
    assert.ok(alternatives.length&&alternatives.every(q=>analyze(q).choices.length));
  }
  for(const [q,id] of [['I need help','PE-UHEI1-0015'],['I must be helped','PE-UHEI1-0015'],
    ['Shall I help you this evening?','volume-02-scene-03 · 4'],['Will you help me this afternoon?','volume-02-scene-03 · 1'],
    ['Shall I carry all the grain?','volume-03-scene-08 · 1']]){
    assert.equal(analyze(q).choices[0].source.entry_id,id,q);
  }
  for(const q of ['Say it again','Say that again!','Repeat it','Repeat that.']){
    const forms=analyze(q).choices.filter(c=>c.address==='Ya');
    assert.deepEqual(Array.from(forms,c=>c.text),["Va kel Ya wek'aen.","Va aen Ya wek'aen."]);
    assert.deepEqual(Array.from(forms,c=>c.source.entry_id),['volume-02-scene-28 · 4','PE-CNE1-0064']);
    assert.ok(forms.every(c=>c.source.label==='Reviewed excerpt'&&!c.source.clipId));
    assert.ok(forms[0].senseIds.includes('kel-s1')&&forms[1].senseIds.includes('aen-s1'));
  }
  assert.equal(analyze('Pardon? Say it again.').choices[0].source.clipId,'PE-CNE1-0064');
  check('I see. Say it again.',"Lia'ser. Va kel Ya wek'aen.");
  for(const [q,opener,ending] of [['Say it again','Va','.'],['Can you repeat that?','Ra','?'],
    ['Will you say it again?','Ra','?'],['Please repeat it','Vael','.'],['Are you able to repeat that?','Ra',' lianeth?']]){
    const forms=analyze(q).choices;
    assert.equal(forms.length,4);
    for(const address of ['Ya','Li-Ya'])for(const verb of ['kel','aen']){
      const line=forms.find(c=>c.text===opener+' '+verb+' '+address+" wek'aen"+ending);
      assert.ok(line,q);
      assert.equal(line.address,address);
      assert.equal(line.senseIds.includes('li--s1'),address==='Li-Ya');
      assert.equal(line.senseIds.includes('lianeth-s1'),ending.includes('lianeth'));
      assert.equal(!!line.source,opener==='Va'&&address==='Ya');
      assert.ok(!line.source?.clipId);
    }
  }
  const groupRepeat=analyze('Can you all repeat that?').choices;
  assert.deepEqual(Array.from(groupRepeat,c=>c.text),["Ra kel Yalin wek'aen?","Ra aen Yalin wek'aen?"]);
  assert.ok(groupRepeat.every(c=>!c.source&&c.senseIds.includes('yalin-s1')&&!c.senseIds.includes('ya-s1')));
  check('Please say it again, honored teacher.',"Vael aen Ya wek'aen, Liorinen.");
  check('Can you repeat that, honored guardian?', "Ra aen Li-Ya wek'aen, Li-Seren-en?");
  for(const q of ['Say it again slowly','Do not say it again','Could you repeat that?','Please repeat it tomorrow','Say it again, Commander']){
    assert.equal(analyze(q).choices.length,0,q);
  }
  for(const [input,label,form] of [
    ['I see.','Acknowledgment',"Lia'ser."],
    ['Okay.','Acknowledgment',"Lia'ser."],
    ['Got it.','Acknowledgment',"Lia'ser."],
    ['Understood.','Acknowledgment',"Lia'ser."],
    ['I understand.','Comprehension','Nemaen I.'],
    ['Yes.','Affirmation','Lia.'],
    ['I see it.','Visual perception','Shalaen I.']
  ]){
    const response=analyze(input);
    assert.equal(response.title,label,input);
    assert.ok(response.choices.some(c=>c.text===form),input);
  }
  for(const [input,id] of [['I understand.','volume-01-scene-28 · 3'],['I see it.','volume-01-scene-09 · 4']]){
    const [line]=analyze(input).choices;
    assert.equal(line.source.entry_id,id);
    assert.equal(line.source.label,'Reviewed excerpt');
    assert.ok(!line.source.clipId);
  }
  check('I don’t understand.','ver nemaen I.');
  check('I see the lamp.','shalaen I shalkor.');
  check('Pardon. I understand.','Rakel. Nemaen I.');
  check('Yes. I see it.','Lia. Shalaen I.');
  assert.equal(analyze('What is this word?').choices[0].source.entry_id,'volume-01-scene-08 · 1');
  for(const [input,output] of [
    ['What does “wek’aen” mean?','Ra rinaen wek’aen mu?'],
    ['What is "Zer-nai"?','Ra rinaen Zer-nai mu?'],
    ['Explain it.','Va kelnemaen Ya La.'],
    ['I’m misunderstanding you.','Rethnemaen I Ya.']
  ]){
    const [line]=analyze(input).choices;
    assert.equal(line.text,output,input);
    assert.ok(!line.source&&line.rules.length);
  }
  for(const [input,output,id] of [
    ['Clarify what you said.','va selnemaen Ya kel.','PE-UHEI1-0011'],
    ['Explain it again.','va kelnemaen Ya La wek.','PE-UHEI1-0009'],
    ['That makes no sense.','Nem ka.','EX-UHEI1-0001']
  ]){
    const [line]=analyze(input).choices;
    assert.equal(line.text,output,input);
    assert.equal(line.source.entry_id,id);
  }
  const clarification=analyze('What does that mean?');
  assert.equal(clarification.mode,'clarify');
  assert.equal(clarification.choices.length,0);
  for(const [input,text,source] of [
    ['What is this word?','Ra rinaen kel deni mu?','volume-01-scene-08 · 1'],
    ['Clarify what was said.','va selnemaen Ya kel.','PE-UHEI1-0011'],
    ['Explain it.','Va kelnemaen Ya La.',undefined]
  ]){
    assert.ok(clarification.alternatives.includes(input));
    assert.equal(analyze(input).choices[0].text,text);
    assert.equal(analyze(input).choices[0].source?.entry_id,source);
  }
  assert.equal(analyze('What does this mean?').mode,'clarify');
  assert.deepEqual(Array.from(analyze('What does it mean?').alternatives),Array.from(clarification.alternatives));
  assert.equal(analyze('What does "this whole sentence" mean?').choices.length,0);
  check('I don’t know.','ver varin I.');
  check('I don’t know the song.','ver varin I aenthael.');
  check('She does not know the song.','ver varin La aenthael.');
  check('Do you know the word?','ra varin Ya kel?');
  assert.deepEqual(Array.from(analyze('I’m not sure.').choices,c=>c.text),['Rethaen I.','Rinaen I ser reth.']);
  assert.match(analyze('I am uncertain.').choices[0].note,/worry/);
  for(const [action,body] of [
    ['bring me water','vekaen Ya dren an I'],['bring this book to me','vekaen Ya lianbelrin deni an I'],
    ['carry my lamp','vekaen Ya I-ka shalkor'],['open this door','kaxaraen Ya vorkor deni'],
    ['wait','dar Ya'],['help me','mbaen Ya I'],['explain it again','kelnemaen Ya La wek'],
    ['guide me','lorin Ya I'],['clarify what was said','selnemaen Ya kel']
  ]){
    for(const [cue,opener,end] of [['','Va','.'],['Can you ','Ra','?'],['Will you ','Ra','?'],['Please ','Vael','.']]){
      const input=cue+action+end;
      const [line]=analyze(input).choices;
      assert.equal(line.text.toLowerCase(),(opener+' '+body+end).toLowerCase(),input);
      if(!line.source){
        assert.ok(line.senseIds.includes(opener.toLowerCase()+'-s1'),input);
        assert.equal(line.senseIds.includes('va-s1'),opener==='Va',input);
      }
    }
  }
  check('Are you able to bring me water?','ra vekaen Ya dren an I lianeth?');
  check('Do not put bread in this one.','Va ver dor Ya morlak an deni.');
  check('Please wait, honored elder.','Vael dar Ya, Liorinen.');
  check('Respectfully, can you bring me water?','Ra vekaen Li-Ya dren an I?');
  check('Let’s carry it together.','Vael vekaen Inko zem.');
  check('Let’s sit here.','Vael nethaen Inko an deni.');
  check('Please sit down.','Vael nethaen Ya.');
  check('Will you bring me water tomorrow?','Ra nor-vekaen Ya dren an I nor shalkinn?');
  check('Will you bring me water tomorrow?','Ra vekaen Ya dren an I nor shalkinn?');
  for(const q of ['Understand!','Love me!','Please understand me','Forgive me','Wait, honored teacher.',
    'Bring me water yesterday','Please bring me water before class']){
    assert.equal(analyze(q).choices.length,0,q);
  }
  // Workbook applications and changes in person, time, amount and scope.
  const everyday=[
    ['I need to drink water','drenaen I dren belshara.'],
    ['She needs to eat bread','velaen La morlak belshara.'],
    ['I want to eat some food','velaen I som emil thar-ka.'],
    ['I feel sick','rinaen I maveth.'],['I feel nauseous','Rinaen nar.'],['I’m Scared','fahaen I.'],
    ['Can I have some water?','Ra tal Ya som dren an I?'],['Can I have some water?','Ra talaen I som dren?'],
    ['May I take your book?','Ra talaen I Ya-ka lianbelrin?'],['This tea is good','rinaen fennildren deni vaareth.'],
    ['I’m cooking dinner','emilpralaenal I emil nor kilveth.'],
    ['I have a book','rinaen lianbelrin an I.'],['Does she have a book?','Ra rinaen lianbelrin ser La?'],
    ['Do you have water?','Ra rinaen dren an Ya?'],['Where are my shoes?','ra rinaen trakorin-ian lo?'],
    ['My shoe','trakor-ian'],['Is this yours?','Ra rinaen deni Ya-ka?'],
    ['I have two coins','rinaen I-ka del shena.'],['I have 2 coins','rinaen I-ka del shena.'],
    ['He has one coin','rinaen La-ka unar shena.'],['Do you have three coins?','Ra rinaen Ya-ka tren shena?'],
    ['What time is it?','Ra rinaen nor an nor-ka mu?'],['When will she come?','ra nor-var La an deni nu?'],
    ['We’re going home tomorrow morning','nor-var Inko an teremil nor shalkinn nor kinnmor.'],
    ['We’re going to the city tomorrow morning','nor-var Imen an varthas nor shalkinn nor kinnmor.'],
    ['Wait for me','Va dar Ya I.'],['Please wait for my friend','Vael dar Ya ser-ian.'],
    ['Give it to me','Va tal Ya La an I.'],['Stay with me','Va varan Ya ser I.'],
    ['I misunderstood you','tha-rethnemaen I Ya.'],['See you tomorrow','nor-shalaen I Ya nor shalkinn.'],
    ['My sister','I-ka serilin'],['Who is that?','Ra rinaen denla ri?'],['Who is that?','Ra rinaen denya ri?'],
    ['I miss you','ravohmaen I ka Ya.'],['Where do you live?','ra varan Ya lo?'],
    ['I’m on my way','varal I.'],['Who will be my friend?','ra nor-rinaen ser-ian ri?'],
    ['Why are you here?','ra varan Ya an deni zhe?'],['I don’t want to go','ver var I thar-ka.'],
    ['I’m hungry and thirsty','rinaen I emilrav ser rinaen I drorav.'],
    ['I’ll go if you go','rath var Ya, nor-var I.'],['I’ll eat if you drink','rath drenaen Ya, nor-velaen I.'],
    ['I stayed home because I was sick','tha-varan I an teremil kora tha-rinaen I maveth.'],
    ['I stayed home because I am sick','tha-varan I an teremil kora rinaen I maveth.'],
    ['I need to drink water because I am thirsty','drenaen I dren belshara kora rinaen I drorav.']
  ];
  for(const pair of everyday)check(...pair);
  assert.deepEqual(Array.from(analyze('Can I have some water?').choices,c=>c.intent),['Ask someone to give it','Ask to take it']);
  const texts=q=>Array.from(analyze(q).choices,c=>c.text);
  const groupMeeting=analyze('We will see you tomorrow morning.').choices;
  assert.deepEqual(Array.from(groupMeeting,c=>c.text),[
    'nor-shalaen Imen Ya nor shalkinn nor kinnmor.',
    'nor-shalaen Inko Ya nor shalkinn nor kinnmor.'
  ]);
  assert.match(groupMeeting[1].note,/other than the listener/);
  assert.ok(groupMeeting.every(c=>!c.senseIds.includes('ilin-s1')));
  assert.ok(analyze('We are going home tomorrow morning.').choices.some(c=>c.person==='Ilin'));
  assert.deepEqual(texts('Can I carry your lamp for him?'),[]);
  assert.deepEqual(texts('I carry your lamp for him and I go home.'),[]);
  assert.match(analyze('Can I carry your lamp for him?').message,/carried to/);
  assert.deepEqual(texts('Can I carry your lamp to him?'),[
    'Ra vekaen I Ya-ka shalkor an La?',
    'Ra vekaen I Ya-ka shalkor an La lianeth?'
  ]);
  assert.deepEqual(texts('Can I carry the lamp for you?'),[
    'Ra vekaen I shalkor an Ya?','Ra vekaen I shalkor an Ya lianeth?'
  ]);
  assert.deepEqual(texts('Does the child have your three coins?'),[
    'Ra rinaen Ya-ka tren shena ser felka?','Ra rinaen Ya-ka tren shena an felka?'
  ]);
  check('Does the child hold your three coins?','ra korinaen felka Ya-ka tren shena?');
  check('Please explain that again, honored elder.','Vael kelnemaen Ya La wek, Liorinen.');
  check('Respectfully, please explain that again, honored elder.','Vael kelnemaen Li-Ya La wek, Liorinen.');
  check('Please give me a little more water tomorrow evening.','Vael tal Ya felin dren sera an I nor shalkinn nor kilveth.');
  check('She stayed at home because her sister was tired.','tha-varan La an teremil kora tha-rinaen La-ka serilin felkal.');
  const respectfulNameQuestion=analyze('What’s your name, honored teacher?');
  assert.deepEqual(Array.from(respectfulNameQuestion.choices,c=>c.text),['Ra aen Ya kelrin-ya, Liorinen?']);
  assert.equal(respectfulNameQuestion.choices[0].source,undefined);
  for(const [input,expected] of [
    ['Good evening, Imani.','Tlosen, Imani.'],
    ['Hello, honored teacher.','Zhilva, Liorinen.'],
    ['Good night, Léa D’Avril.','Jexhaer, Léa D’Avril.'],
    ['Hello, my friend.','Zhilva, ser-ian.'],
    ['Respectfully, what is your name, honored elder?','Ra aen Li-Ya kelrin-ya, Liorinen?'],
    ['Can I take your lamp for a moment?','Ra talaen I Ya-ka shalkor nor aenor?'],
    ['May I take a book for a moment?','Ra talaen I lianbelrin nor aenor?']
  ]){
    check(input,expected);
    if(input==='Hello, honored teacher.')assert.ok(analyze(input).choices[0].source,input);
    else assert.ok(analyze(input).choices.every(c=>!c.source),input);
  }
  for(const number of ['one','three','seven','10']){
    const item=number==='one'?'coin':'coins';
    assert.deepEqual(texts('Give me no more than '+number+' '+item+'.'),
      texts('Give me at most '+number+' '+item+'.'));
    assert.ok(analyze('Give me no more than '+number+' '+item+'.').choices.every(c=>c.senseIds.includes('senu-s1')));
  }
  assert.ok(analyze('Can I take your lamp for a moment?').choices[0].senseIds.includes('aenor-s2'));
  assert.ok(!analyze('Can I take your lamp for a moment?').choices[0].senseIds.includes('aenor-s1'));
  for(const input of ['Good evening, hungry.','Good evening, Imani and Nara.',
    'Give me no more than seven','Can I take your lamp for two days?','Can I take your lamp for a moment tomorrow?']){
    assert.deepEqual(texts(input),[],input);
  }
  const plannedDelivery=analyze('Can you two bring three bowls to my sister tomorrow morning?').choices;
  const detail=(candidate,label)=>candidate.meaning.find(row=>row.label===label);
  assert.equal(detail(plannedDelivery[0],'Purpose').value,'Open request');
  assert.equal(detail(plannedDelivery[1],'Purpose').value,'Question about ability');
  for(const candidate of plannedDelivery){
    assert.equal(detail(candidate,'Who acts').form,'Yako');
    assert.equal(detail(candidate,'Item').form,'tren drenvorin');
    assert.equal(detail(candidate,'Who receives it').form,'an I-ka serilin');
    assert.equal(detail(candidate,'When').form,'nor shalkinn nor kinnmor');
    assert.equal(detail(candidate,'Item').value,'three bowls');
  }
  const held=analyze('I have Nara’s two coins with me.').choices;
  assert.equal(detail(held[0],'Owner').value,'Nara');
  assert.equal(detail(held[0],'Who has it').value,'The speaker');
  assert.equal(detail(held[0],'Who has it').form,'an I');
  assert.equal(detail(held[1],'Who has it').form,'ser I');
  const owned=analyze('I own two coins.').choices[0];
  assert.equal(detail(owned,'Owner').form,'I-ka');
  assert.equal(detail(owned,'Location').value,'Unspecified');
  const loan=analyze('I have two coins with me.').choices[0];
  assert.equal(detail(loan,'Owner').value,'Unspecified');
  const favor=analyze('Can I carry the lamp for you?').choices[0];
  assert.equal(detail(favor,'Who benefits').form,'an Ya');
  assert.equal(detail(favor,'Who receives it'),undefined);
  const negative=analyze('Don’t give him my book.').choices[0];
  assert.equal(detail(negative,'Negative').form,'ver');
  const friend=analyze('Can you bring my friend a book?').choices[0];
  assert.equal(detail(friend,'Who receives it').form,'an I-ka ser');
  for(const candidate of [...plannedDelivery,...held,owned,loan,favor,negative,friend]){
    for(const row of candidate.meaning){
      assert.ok(row.form!==undefined&&row.value!==undefined);
      assert.ok(row.senseIds.every(id=>entries.some(entry=>entry.englishSenses.some(s=>s.senseId===id))),row.label);
    }
  }
  // Five learner reports. Keep these outside both fixed prompt sets.
  const reported=[
    ['who brought you here','ra tha-vekaen Ya an deni ri?'],
    ['who brought you here','ra tha-lorin Ya an deni ri?'],
    ['make me dinner','Va pralaen Ya emil an I nor kilveth.'],
    ['who cooks dinner here','ra emilpralaen emil an deni nor kilveth ri?'],
    ['are we going together','ra varal Inko servok?'],
    ['I am not going with you two','ver varal I ser Yako.'],
    ['Who brought you two here?','ra tha-vekaen Yako an deni ri?'],
    ['Who carried her here yesterday?','ra tha-vekaen La an deni nor vethkinn ri?'],
    ['Who will bring the lamp here?','ra nor-vekaen shalkor an deni ri?'],
    ['Please make dinner for me','Vael pralaen Ya emil an I nor kilveth.'],
    ['Will you cook a meal for him?','Ra emilpralaen Ya emil an La?'],
    ['Who cooks here?','ra emilpralaen an deni ri?'],
    ['Are we going home together tomorrow?','ra nor-var Imen an teremil servok nor shalkinn?'],
    ['I’m not going with the two of you.','ver varal I ser Yako.'],
    ['We two are walking with you all.','minal Inko ser Yalin.']
  ];
  for(const [input,expected] of reported){
    check(input,expected);
    assert.ok(analyze(input).choices.every(c=>!c.source&&c.senseIds.length&&c.rules.length),input);
  }
  assert.deepEqual(texts('Who brought the book here?'),['ra tha-vekaen lianbelrin an deni ri?']);
  assert.deepEqual(texts('I am not going with you two'),['ver varal I ser Yako.']);
  assert.deepEqual(Array.from(analyze('Are we going together?').choices,c=>c.person),['Ilin','Inko','Imen']);
  for(const q of ['Who brought you here tomorrow?','Make me dinner yesterday','Who cooks dinner here at noon?',
    'Are we going together separately?','I am not going with you two and my sister','Who brought you here in a taxi?']){
    assert.deepEqual(texts(q),[],q);
  }
  assert.deepEqual(texts('I have two coins'),['rinaen del shena an I.','rinaen del shena ser I.','rinaen I-ka del shena.']);
  assert.deepEqual(texts('I have two coins with me'),['rinaen del shena an I.','rinaen del shena ser I.']);
  assert.deepEqual(texts('I own two coins'),['rinaen I-ka del shena.']);
  assert.deepEqual(texts('I have Nara’s two coins with me'),['rinaen Nara-ka del shena an I.','rinaen Nara-ka del shena ser I.']);
  assert.deepEqual(texts('She has Toren’s one coin with her'),['rinaen Toren-ka unar shena an La.','rinaen Toren-ka unar shena ser La.']);
  const namedCustody=analyze('Nara has Dalen’s six coins with her.').choices;
  assert.deepEqual(Array.from(namedCustody,c=>c.text),[
    'rinaen Dalen-ka senar shena an Nara.','rinaen Dalen-ka senar shena ser Nara.'
  ]);
  for(const [i,relation] of ['an','ser'].entries()){
    const choice=namedCustody[i];
    assert.deepEqual({...choice.validation.possession},
      {item:'shena',quantity:6,reference:null,holder:'Nara',owner:'Dalen',relation});
    assert.equal(choice.meaning.find(row=>row.label==='Owner').form,'Dalen-ka');
    assert.equal(choice.meaning.find(row=>row.label==='Who has it').form,relation+' Nara');
    assert.equal(choice.source,undefined);
  }
  check('Does Éna Vell have Dalen’s seven coins with her?','Ra rinaen Dalen-ka sethe shena an Éna Vell?');
  check('Toren has Nara’s book with him.','rinaen Nara-ka lianbelrin an Toren.');
  assert.deepEqual(texts('Nara has Dalen’s six coins with me.'),[]);
  for(const q of ['Do you have 4 coins with you?','Does he have five coins with him?']){
    assert.ok(texts(q).length);
    assert.ok(texts(q).every(t=>!t.includes('-ka')));
  }
  assert.deepEqual(texts('Does she own 3 coins?'),['Ra rinaen La-ka tren shena?']);
  const followUps=[
    ['Count the coins','Va shen Ya shena.'],['Will you count the coins?','Ra shen Ya shena?'],
    ['Did you count the coins?','ra tha-shen Ya shena?'],['Which coins do you have?','Ra rinaen shena an Ya mu?'],
    ['What do you count for the coins?','Ra shen Ya shena mu?'],
    ['Will you give me some water as well?','Ra tal Ya som dren sera an I?'],
    ['Will you give me some water because I’m cooking?','Ra tal Ya som dren an I kora emilpralaen I?'],
    ['Will you pour some water into the cooking pot?','Ra drentalaen Ya som dren an krezvek?'],
    ['Please pour a little water into the cooking pot too','Vael drentalaen Ya felin dren sera an krezvek.'],
    ['I am not thirsty. I am cooking.','Ver rinaen I drorav; emilpralaen I.'],
    ['Shall we share the meal?','Ra welaen Inko emil?'],['Shall we share this?','Ra welaen Inko deni?'],
    ['Shall we share that by you?','Ra welaen Inko denya?'],['Let’s share a meal','Vael welaen Inko emil.'],
    ['Who will be my friend?','ra nor-rinaen I-ka ser ri?'],['My friend','I-ka ser']
  ];
  for(const pair of followUps)check(...pair);
  for(const q of ['I need more water','I need more water for cooking','Shall we share?','Shall we share that?']){
    assert.equal(analyze(q).mode,'clarify');
    assert.ok(analyze(q).alternatives.every(t=>analyze(t).choices.length));
  }
  assert.equal(analyze('How many coins do you have?').mode,'unsupported');
  assert.deepEqual(texts('How many coins do you have?'),[]);
  assert.deepEqual(texts('Can we share?'),[]);
  assert.ok(analyze('Count the coins').choices.every(c=>c.senseIds.includes('shen-s3')&&!c.senseIds.includes('shen-s2')));
  assert.ok(analyze('Will you give me some water too?').choices.every(c=>c.text.includes('sera')&&!c.text.includes('wek')));
  assert.match(analyze('Will you pour some water into the cooking pot again?').choices[0].note,/listener poured before/);
  for(const [query,amount] of [
    ['I need more water','som'],['I need a little more water for cooking','felin']
  ]){
    const choices=analyze(query).alternatives.flatMap(input=>Array.from(analyze(input).choices));
    assert.ok(choices.length);
    assert.ok(choices.every(c=>c.text.includes(amount+' dren sera')&&!c.text.includes('wek')),query);
    assert.ok(choices.some(c=>c.text.endsWith('an I kora emilpralaen I?')),query);
    assert.ok(choices.some(c=>c.text.endsWith('an krezvek?')),query);
  }
  const extraForCooking=analyze('Will you give me some more water because I’m cooking?').choices[0];
  assert.equal(extraForCooking.validation.slots.find(slot=>slot.role==='recipient').forms[0],'an I');
  check('Can you two tell me the way to the market?','Ra aen Yako shara an evan an I?');
  check('Will you all tell me the way to the beach?','Ra aen Yalin shara an terlin an I?');
  const route=analyze('How do I get to the village?');
  assert.equal(route.mode,'clarify');
  check(route.alternatives[0],'Ra aen Ya shara an theren an I?');
  check(route.alternatives[1],'ra rinaen theren lo?');
  for(const q of ['How do I get to my neighbor’s house?','Will you tell me the way to the market without crossing the bridge?',
    'Will you pour more water into the cooking pot again?']){
    assert.equal(analyze(q).choices.length,0,q);
  }
  check('I like tea','Rinaen phelmorin vaareth an I.');
  check('I choose tea','Tharsharaen I phelmorin.');
  assert.deepEqual(texts('Please speak slowly.'),[
    'Vael kel Ya veleth.','Vael aen Ya veleth.','Vael kel Ya ser vel.'
  ]);
  const desire=analyze('I want you to help me.');
  assert.equal(desire.mode,'clarify');
  assert.equal(desire.choices.length,0);
  check(desire.alternatives[0],'Ra mbaen Ya I?');
  check(desire.alternatives[1],'Vael mbaen Ya I.');
  for(const [i,force] of ['vael','va'].entries()){
    const option=analyze(desire.alternatives[2+i]).choices[0];
    assert.equal(option.text,'Rinaen thar-ka an thar-ian; '+force+' mbaen Ya I.');
    assert.ok(option.senseIds.includes('thar-ka-s2')&&!option.senseIds.includes('thar-ka-s1'));
    assert.ok(!option.source);
  }
  assert.equal(analyze('She wants me to help him.').choices.length,0);
  assert.match(analyze('I’m glad to see you again.').message,/describe how you feel/);
  check('Will you two be home tomorrow evening?','ra nor-rinaen Yako an teremil nor shalkinn nor kilveth?');
  const freeToday=analyze('Are you free today?').choices.filter(c=>c.person==='Ya');
  assert.deepEqual(Array.from(freeToday,c=>c.text),[
    'Ra rinaen nor an Ya nor thalkinn?',
    'Ra rinaen Ya ka belshara nor thalkinn?',
    'Ra rinaen belshara an Ya nor thalkinn?'
  ]);
  check('Do you two have time today?','Ra rinaen nor an Yako nor thalkinn?');
  const freeTomorrow=analyze('Will you all be free tomorrow morning?').choices;
  assert.deepEqual(Array.from(freeTomorrow,c=>c.text),[
    'Ra nor-rinaen nor an Yalin nor shalkinn nor kinnmor?',
    'Ra nor-rinaen Yalin ka belshara nor shalkinn nor kinnmor?'
  ]);
  assert.ok(freeTomorrow.every(c=>!c.source&&c.validation.slots.some(slot=>slot.role==='time of day')));
  assert.deepEqual(texts('Are you two available tomorrow morning?'),[
    'Ra rinaen nor an Yako nor shalkinn nor kinnmor?',
    'Ra rinaen Yako ka belshara nor shalkinn nor kinnmor?'
  ]);
  assert.deepEqual(Array.from(analyze('Do you have time tomorrow morning?').choices,c=>c.person),['Ya','Yako','Yalin']);
  assert.deepEqual(texts('Will you two have duties tomorrow morning?'),['Ra nor-rinaen belshara an Yako nor shalkinn nor kinnmor?']);
  check('Are you all without duties tomorrow evening?','Ra rinaen Yalin ka belshara nor shalkinn nor kilveth?');
  assert.equal(analyze('Are you free tomorrow morning at the market?').choices.length,0);
  const readiness=analyze('Are you ready?');
  assert.equal(readiness.mode,'clarify');
  for(const [i,form] of ['Ra belnoraen Inko?','Ra belnoraen Ilin?','Ra jor Ya an nor-ka?','Ra tha-pralaen Ya athnor?'].entries()){
    check(readiness.alternatives[i],form);
  }
  const readyFor=analyze('Are you two ready for the listening circle?');
  assert.equal(readyFor.mode,'clarify');
  check(readyFor.alternatives[0],'Ra var Yako an khum an nor-ka?');
  check('Let’s meet tomorrow.','Vael rinaen Inko servok nor shalkinn.');
  check('Shall we two meet tomorrow?','Ra rinaen Inko servok nor shalkinn?');
  for(const [input,expected] of [
    ['Shall we meet at the market tomorrow?','Ra rinaen Inko servok an evan nor shalkinn?'],
    ['Shall we two meet tomorrow at the market?','Ra rinaen Inko servok an evan nor shalkinn?'],
    ['Let’s meet in the village tomorrow morning.','Vael rinaen Inko servok an theren nor shalkinn nor kinnmor.'],
    ['Let’s meet at the beach.','Vael rinaen Inko servok an terlin.'],
    ['Shall we meet at the village gate at noon?','Ra rinaen Inko servok an theren-ka vorkor nor kinnlin?'],
    ['Shall we meet at noon at the village’s gate?','Ra rinaen Inko servok an theren-ka vorkor nor kinnlin?']
  ]){
    const {choices}=analyze(input);
    assert.deepEqual(Array.from(choices,c=>c.text),[expected],input);
    assert.ok(!choices[0].source&&choices[0].rules.includes('RG-PREPOSITIONS'),input);
  }
  for(const input of ['Let’s all meet tomorrow.','Let’s all meet at the market tomorrow.',
    'Let’s meet at the market yesterday.','Let’s meet at the market or beach tomorrow.',
    'Shall we meet at Nara tomorrow?'])assert.equal(analyze(input).choices.length,0,input);
  assert.deepEqual(texts('I lost my shoes.'),['Rinaen trakorin-ian vrak.','Rinaen I-ka trakorin vrak.']);
  check('I forgot my shoes.','Kavelzhiraen I trakorin-ian.');
  check('Nice to meet you, Nara.','Zhilva, Nara.');
  check('I’m well.','Rinaen I vaareth.');
  check('I made a mistake.','Tha-pralaen I rethpral.');
  check('I feel sadness with you.','Rinaen nkathal an thar-ian ser Ya.');
  check('Water?','Dro?');
  const teaThanks=analyze('The tea smells good.').choices[0];
  assert.equal(teaThanks.text,'Nolaen I phelmorin. Rinaen vaareth.');
  assert.equal(teaThanks.source.entry_id,'volume-01-scene-24 · 4');
  const bookLoan=analyze('Can I borrow your book?').choices;
  assert.deepEqual(Array.from(bookLoan,c=>c.text),[
    'Ra talaen I Ya-ka lianbelrin? Nor-shan I an Ya.',
    'Ra talaen I Ya-ka lianbelrin tek nor aenor?',
    'Ra talaen I Ya-ka lianbelrin?'
  ]);
  assert.ok(bookLoan.every(c=>!c.source));
  check('May I borrow your awl just for a moment?','Ra talaen I Ya-ka pelkorin tek nor aenor?');
  check('Respectfully, may I borrow your book, honored elder?','Ra talaen I Li-Ya-ka lianbelrin, Liorinen? Nor-shan I an Li-Ya.');
  check("May I borrow your book? I'll give it back to you.",'Ra talaen I Ya-ka lianbelrin? Nor-tal I an Ya.');
  check('May we share your bread?','Ra welaen Inko Ya-ka morlak?');
  assert.match(analyze('May we share your bread?').choices[0].note,/permission/);
  check('May we two share your bread with you?','Ra welaen Inko Ya-ka morlak ser Ya?');
  check('May we two take some of your bread?','Ra talaen Inko som Ya-ka morlak?');
  check('May we two eat your bread?','Ra velaen Inko Ya-ka morlak?');
  assert.equal(analyze('May the three of us share your bread?').choices.length,0);
  const bowls=analyze('Two bowls of water');
  assert.equal(bowls.mode,'clarify');
  check(bowls.alternatives[0],'del drenvorin dren');
  check(bowls.alternatives[1],'del drenvorin ser dren');
  check('There is water in two bowls.','Rinaen dren an del drenvorin.');
  check('Two bowls are full of water.','Rinaen del drenvorin woreth ser dren.');
  check("Please give me two bowls' worth of water.",'Vael tal Ya del drenvorin dren an I.');
  const groupBowls=analyze('Can you give us two bowls of water?');
  assert.equal(groupBowls.mode,'clarify');
  const physicalBowls=analyze(groupBowls.alternatives[1]).choices;
  assert.ok(physicalBowls.length&&physicalBowls.every(c=>c.quantity===2&&c.participants.recipient==='Ilin'));
  const pairGift=analyze('Will you give the two of us three coins?').choices;
  assert.ok(pairGift.length&&pairGift.every(c=>c.quantity===3&&c.participants.recipient==='Inko'));
  const delivery=analyze('Can you bring my sister two bowls of water tomorrow morning?');
  assert.equal(delivery.mode,'clarify');
  for(const [i,water] of ['dren','ser dren'].entries()){
    const choices=analyze(delivery.alternatives[i]).choices;
    assert.equal(choices.length,6);
    for(const line of choices){
      const ability=line.intent==='Check ability'?' lianeth':'';
      assert.equal(line.text,'Ra vekaen '+line.person+' del drenvorin '+water+' an I-ka serilin'+ability+' nor shalkinn an kinnmor?');
      assert.equal(line.validation.slots.find(slot=>slot.role==='time of day').forms[0],'an kinnmor');
      assert.equal(line.meaning.find(detail=>detail.label==='When').form,'nor shalkinn an kinnmor');
      assert.equal(line.quantity,2);
      assert.equal(line.participants.recipient,'I-ka serilin');
      assert.ok(!line.source);
    }
  }
  assert.equal(analyze('Shall we share this?').choices[0].source,undefined);
  assert.deepEqual(texts('My sister'),['I-ka serilin']);
  assert.deepEqual(texts('My brother'),['I-ka kadzhiren']);
  for(const [input,line,id] of [
    ['Where is my brother?','Ra rinaen I-ka kadzhiren lo?','PE-KIN1-0001'],
    ['He is my brother.','Rinaen La I-ka kadzhiren.','PE-KIN1-0002']
  ]){
    const first=analyze(input).choices[0];
    assert.equal(first.text,line);
    assert.equal(first.source.entry_id,id);
  }
  check('He is your brother.','rinaen La Ya-ka kadzhiren.');
  check('Where is your brother?','ra rinaen Ya-ka kadzhiren lo?');
  check('Can you two bring three bowls to my brother tomorrow morning?','Ra vekaen Yako tren drenvorin an I-ka kadzhiren nor shalkinn nor kinnmor?');
  assert.deepEqual(texts('My friend'),['I-ka ser','ser-ian']);
  assert.ok(analyze('My friend').choices[0].senseIds.includes('-ka-s1'));
  assert.ok(!analyze('My friend').choices[0].senseIds.includes('ian-s1'));
  for(const q of ['I own two coins with me','I have two coins with her','I own Nara’s two coins',
    'Can we share it?','Can we share this tomorrow?','Please count the coins yesterday','Count the water']){
    assert.deepEqual(texts(q),[],q);
  }
  assert.deepEqual(Array.from(analyze('See you tomorrow').choices,c=>c.text),['nor-shalaen I Ya nor shalkinn.']);
  assert.equal(analyze('What time is it?').choices[0].source,undefined);
  assert.ok(analyze('What time is it?').choices[0].senseIds.includes('nor-ka-s2'));
  for(const q of ['I need water','I want some food','How are you?','What does that mean?','How do I get home?'])
    assert.equal(analyze(q).mode,'clarify',q);
  for(const q of ['I’m fine','Nice to meet you','I’m sorry','Thank you','You’re welcome'])
    assert.equal(analyze(q).mode,'clarify',q);
  for(const q of ['I want you to help me','Thank you','I need more water',
    'Can I have water tomorrow?','I have enough water','I’m on my way to the market',
    'I have two books','I don’t want to see you','I don’t have water','I’m hungry and somewhere']){
    assert.equal(analyze(q).choices.length,0,q);
  }
  const audit=require('./phrase_everyday_audit.cjs')(analyze,[],analyze);
  const paths=require('./phrase_clarification_audit.cjs')(analyze,key,audit.results).prompts.flatMap(prompt=>prompt.paths);
  assert.ok(paths.every(path=>path.trail.length&&path.trail.every(step=>step.message)));
  assert.deepEqual(paths.filter(path=>!path.choices).map(path=>[path.input,path.outcome]),[
    ['How much of this is there?','no wording']
  ]);
  assert.deepEqual(audit.controls.filter(c=>c.flag),[]);
  console.log('Everyday checks:',everyday.length,'plus all follow-up choices and controls');
  const pairs=[
    ['Who are your friends?','ra rinaen serin-ya ri?'],
    ['Who is my friend?','ra rinaen ser-ian ri?'],
    ['Who are our friends?','ra rinaen Ilin-ka serin ri?'],
    ["let's go home",'Vael var Inko an teremil.'],
    ["let's go home",'Vael var Ilin an teremil.'],
    ['Let’s not go to the market tomorrow','Vael ver var Inko an evan nor shalkinn.'],
    ['Let us play','Vael dovaen Ilin.'],
    ['Will you be my friend?','ra nor-rinaen Ya ser-ian?'],
    ['Will you be at home?','ra nor-rinaen Ya an teremil?'],
    ['I won’t be hungry tomorrow','ver nor-rinaen I emilrav nor shalkinn.'],
    ['Trust me','va seraen Ya I!'],
    ['Don’t trust him','va ver seraen Ya La!'],
    ['Who do you trust?','ra seraen Ya ri?'],
    ['Do you trust my friends?','ra seraen Ya serin-ian?'],
    ['My friend trusted me','tha-seraen ser-ian I.'],
    ['My name is Ana-María O’Neal.','Aen I kelrin-ian: Ana-María O’Neal.'],
    ["I'm Kora",'Aen I kelrin-ian: Kora.'],
    ['I am hungry','rinaen I emilrav.'],
    ['I am not hungry','ver rinaen I emilrav.'],
    ['Is my friend thirsty?','ra rinaen ser-ian drorav?'],
    ['The friend is still tired','rinaen ser felkal nethnor.'],
    ['Your name','kelrin-ya'],['My tunic','belkor-ian'],['My coat','I-ka velbelxar'],
    ['My hand','korin-ian'],['Their mouth','kelvor-oshen'],['My friend','ser-ian'],
    ['I have gone home','varath I an teremil.'],['I usually go home','varas I an teremil.'],
    ['Do not go home','va ver var an teremil!'],
    ['The child is going home with my friend','varal felka an teremil ser ser-ian.'],
    ['I will go without water','nor-var I ka dren.'],
    ['I am going to the water','varal I an dren.'],
    ['Does the friend not go to the water?','ra ver var ser an dren?'],
    ['I try to carry my book','siv I vekaen I-ka lianbelrin.'],
    ['I try to carry my book','siv vekaen I I-ka lianbelrin.'],
    ['My friend must go home','var ser-ian an teremil belshara.'],
    ['The tunic is made at home','pralaen an belkor nor-ka an teremil.'],
    ['I must be helped','mbaen an I nor-ka belshara.'],
    ['I am hungry and I am tired','rinaen I emilrav ser rinaen I felkal.'],
    ['If the child goes home, I will rest','rath var felka an teremil, nor-nethaen I.'],
    ['I give at least three coins','tal I mbetu tren shena.'],
    ['Give me at most four coins','va tal senu quen shena var I!'],
    ['2/5','del thal peth'],['Who goes home?','ra var an teremil ri?'],
    ['Where is my path?','ra rinaen shara-ian lo?'],
    ['Why didn’t you go to the shop?','ra ver tha-var Ya an eshvan zhe?'],
    ['What do we drink?','ra drenaen Inko mu?'],
    ['How far is the village from the shop?','ra rinaen theren arin thal eshvan sha?']
  ];
  for(const pair of pairs)check(...pair);
  assert.deepEqual(Array.from(analyze("Let's go home").choices,c=>c.person),['Inko','Ilin']);
  assert.deepEqual(texts('Will you be my friend?'),['ra nor-rinaen Ya I-ka ser?','ra nor-rinaen Ya ser-ian?']);
  let combinations=0;
  for(const [subject,person] of [['I','I'],['my friend','ser-ian'],['the child','felka'],['we two','Inko']]){
    for(const [verb,word,obj,noun] of [['drink','drenaen','water','dren'],['carry','vekaen','the rope','zhirin'],['open','kaxaraen','the door','vorkor'],['eat','velaen','bread','morlak']]){
      for(const [aux,tense,day,time] of [['Will','nor-','tomorrow','shalkinn'],['Did','tha-','yesterday','vethkinn'],['Will','nor-','today','thalkinn']]){
        for(const neg of [true,false]){
          const input=[aux,subject,neg?'not':'',verb,obj,day].filter(Boolean).join(' ')+'?';
          check(input,'ra '+(neg?'ver ':'')+tense+word+' '+person+' '+noun+' nor '+time+'?');
          combinations++;
        }
      }
    }
  }
  for(const input of ['1/0','Let’s go home yesterday','Let’s went home','Trust me completely','Will you be my friend forever?','I will go home yesterday','I went home tomorrow','I drink water upside down',
    'My name is Baron and I am tired','Do not go away next week','I am going to the market on Monday',
    'I am not going to the market in a spaceship','I cannot drink water','I am writing my name tomorrow morning']){
    assert.equal(analyze(input).choices.length,0,input);
  }
  assert.equal(analyze('water').choices.length,1);
  assert.equal(analyze('My name is Kora').choices[0].source,undefined);
  console.log('Engine checks passed',summary,combinations+' combinations',pairs.length+' focused checks');
};
