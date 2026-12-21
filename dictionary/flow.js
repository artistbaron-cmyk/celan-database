(() => {
  // Each letter names the role of one tile in the recorded example.
  const roles = {
    v:'the action or state', s:'who or what the sentence is about', o:'what the action affects',
    p:'the linking word', l:'the place', q:'the question marker', c:'the command marker',
    n:'the negative marker', t:'the question ending', d:'the direction', m:'the word ending in -ian that means “my” plus the noun',
    a:'the word for “already”', u:'the number', r:'the person after the linking word',
    b:'the word for “together”', j:'the word for “or”', f:'the word meaning “over there”',
    D:'the word pointing out which thing', B:'the description', O:'the extra detail',
    P:'the possessor ending in -ka', N:'the word for “still”', T:'the time word', E:'the event',
    h:'the event that tells you when', x:'the second action', w:'the word for “again”'
  };
  const labels = {
    v:'Action or state', s:'Who or what', o:'Object', p:'Link', l:'Place', q:'ra', c:'va',
    n:'ver', t:'Question ending', d:'Direction', m:'Noun with -ian', a:'Already', u:'Number',
    D:'Which one', B:'Description', O:'Detail', P:'Possessor', N:'Still', T:'Time', E:'Event',
    r:'Person', b:'Together', j:'Or', f:'Over there', h:'Event', x:'Second action', w:'Again'
  };
  const lessons = [
    ['Action first','RG-VSO','Start with the action. Add who does it and what they act on. Finish with a detail such as where or to whom.',
      'Action → who → what → extra detail','FAP1-0058:vsopr FAP1-0053:vsopl S3-0005:vsopl V4-0067:vsopl V4-0053:vsopl'],
    ['Who does it?','GR-V1-0006','Look just after the action for the person. I (pronounced “ee”) means “I”, Ya means “you” and Ilin means “we”. Look for Ya even when the English instruction leaves out “you”.',
      'Action or state → person → details','CNE1-0047:vsob CWM1-0008:vsopl SRD1-0015:vsopl NE1-0046:vspl HTS1-0070:vsopl'],
    ['Going places','RG-PREPOSITIONS','Use an to connect an action or state to a place. It can mean “to”, “at” or “in” depending on the sentence.',
      'Action or state → who or what → an → place','V1-0001:vspl BSPI1-0053:vspl TVO1-0018:vspl NE1-0079:vspl DSL1-0040:vspl'],
    ['Ask a question','RG-QUESTIONS-COMMANDS','Open with ra to ask a question. Next comes the action or state, then who or what the question is about. In a choice, reth means “or”.',
      'ra → action or state → who or what → details','SP2-0005:qvspl UHEI1-0013:qvso V4-0013:qvspr V3-0062:qvspo V4-0083:qvsojo'],
    ['Give directions','RG-QUESTIONS-COMMANDS','Va introduces a command. Look for the action next. Some directions name the listener with Ya and others leave it understood.',
      'Command marker if present → action → listener if named → details','SRD1-0001:cvsd SRD1-0003:cvsd SRD1-0008:cvspl SRD1-0012:cvsof SRD1-0013:cvsplph'],
    ['Say it in the negative','GR-V1-0015','Put ver directly before the action or state you want to negate. For a negative command start with va ver. For a negative question start with ra ver.',
      'Optional va or ra → ver → action → who or what','V4-0045:nvspo V4-0077:nvsuo ER2-0014:nvspl HLPS1-0022:cnvso V1-0026:qnvs'],
    ['Past and future','GR-V1-0014','Look at the start of the verb. tha- points back to the past and nor- looks ahead. Each prefix travels with its verb.',
      'Time + action in one tile → who → details','V1-0041:vspl SP2-0002:vspl CNE1-0037:vsoa V4-0062:vspl V3-0118:vspr'],
    ['What belongs to me','GR-DR1-0001','Look for -ian at the end of a noun. It means “my” in these sentences. Keep it attached whether you are talking about your heart or your shoe.',
      'Action or state → details → link → noun with -ian','ER2-0066:vsopm BIAOBF1-0010:vsopm DSL1-0081:vspm CWM2-0007:vspm SP2C-0011:vspm'],
    ['Question endings','GR-SIP1-0001','Start with ra. These questions use an optional last word to specify what (mu), when (nu), why (zhe), how (sha) or where (lo).',
      'ra → action → subject and details → question ending','SIP1-0001:qvst SIP1-0010:qvst SIP1-0003:qvst SIP1-0007:qvsot SIP1-0006:qvsot'],
    ['Mix it up','RG-VSO','Read the meaning first. In “I fail to open the door”, “fail” and “open” are separate actions. Place the person between them. Watch for va when someone gives an instruction.',
      'Opening marker if needed → action → remaining details','CNE1-0023:vsxo UHEI1-0014:cvso UHEI1-0009:cvsow SRD1-0017:cvsl PSAC1-0002:vsopl']
  ];
  // Five additional recorded examples per lesson, available after the first round.
  const expansion = [
    'FAP1-0035:vsopl WRT1-0021:vsopl RC1-0025:vsopr PSAC1-0031:vsopr NE1-0006:vsopr', // Action first
    'V4-0012:vspl SP2-0001:vspr PSAC1-0048:vsph RC1-0042:vspl SRD1-0007:vsoDpl', // Who does it?
    'V4-0078:vspl PSAC1-0032:vsprpl SP2C-0017:vspl PSAC1-0011:vspl RC1-0039:vspl', // Going places
    'V4-0076:qvso SRD1-0010:qvsDB RD1-0002:qvsplpT RD1-0005:qvsplpT V2-0041:qvspl', // Ask a question
    'UHEI1-0011:cvso V3-0110:cvOO V1-0027:cvpl V2-0037:cvpr SRD1-0009:vsoDpr', // Give directions
    'OC1-0011:nvsO UHEI1-0031:nvspO UHEI1-0023:nvsvs V3-0145:qnvsBpl TVO1-0052:cnvspl', // Say it in the negative
    'V1-0033:vspl V4-0089:vspuT RD1-0004:vsplpT RD1-0006:vsplpT V2-0039:vspl', // Past and future
    'BIAOBF1-0004:vspOpm DR2-0016:vspm BIAOBF1-0038:vsopm RABFE2-0036:vsopm AUD104-0001:vspm', // What belongs to me
    'SIP1-0002:qvst SIP1-0004:qvsot SIP1-0005:qvst SIP1-0008:qvsplt KIN1-0001:qvPst', // Question endings
    'DSL1-0070:vsBN PSAC1-0028:vsopO CNE1-0069:vspr RC1-0038:vuspE SRD1-0016:vspl', // Mix it up
  ];
  // Each line groups the recorded words into meaning units. Match the full
  // wording so an edited example cannot inherit a stale explanation.
  const readings = new Map([
    ['tal|ser|fennildren|an I','gives|the friend|tea|to me','Tal comes first. Ser tells you who gives the tea, and an I tells you who receives it.'],
    ['dor|I|zornelar|an fennildren','put|I|honey|in the tea','The honey comes right after I. An introduces where the honey goes.'],
    ['talaen|I|drenvor|thal pralor','take|I|the bowl|from the table','Thal points back to the place the bowl came from.'],
    ['aenaen|I|eshlin|an velmarin','hear|I|a bird|in the ancient tree','Eshlin names what I hear. An velmarin tells you where the bird is.'],
    ['shalaen|I|vethral|an verdor','see|I|the pack hunter|in the forest','After shalaen, I names the viewer and vethral names what they see.'],

    ['pralaen|Ilin|krezor|servok','make|we|the hearth|together','Ilin tells you who makes the hearth. Servok adds that they do it together.'],
    ['dor|I|eshtrakor|an vorkor','put|I|the sandals|by the door','I comes just after dor. Say it like “ee”.'],
    ['dor|Ya|karvek|kaan vorkor','put|you|the toolkit|outside the door','English leaves “you” understood. Celan names the listener with Ya after dor.'],
    ['rinaen|Ilin|ser welkrez','are|we|together by the communal fire','Ilin means “we”. Here ser connects the group to the communal fire.'],
    ['vaarshanaen|Ilin|felka|thal krezor','rescue|we|the child|from the fire','Ilin names the rescuers. Felka names the person they rescue.'],

    ['var|I|an dren','go|I|to the water','With var, an introduces the destination.'],
    ['dar|I|an varbelor','wait|I|at the station','With dar, an tells you where the waiting happens.'],
    ['var|belzhirvek|an zhirshara','travels|the train|on the railway','The train follows var because it does the travelling. An introduces the route.'],
    ['var|sharavok|an vethdren','goes|the caravan|to the hidden water source','Sharavok names the group on the move. An vethdren tells you where it is headed.'],
    ['rivaen|ser|an xarphelor','shivers|the friend|in the shelter','Here ser is the friend who shivers. An places the friend inside the shelter.'],

    ['ra|rinaen|emil|an tera','question|is|the meal|at home','Ra turns the statement into a question. Rinaen still comes before emil.'],
    ['ra|mbaen|I|Ya','question|help|I|you','Ra makes this an offer. I is the person offering help, and Ya is the person receiving it.'],
    ['ra|aen|Yako|an I','question|speak|you two|to me','Yako addresses two people. An I tells you who they are speaking to.'],
    ['ra|rethaen|Ya|nor Varash','question|worry|you|about the future','Ra opens the question. Nor Varash names what the listener is worried about.'],
    ['ra|drenaen|Ya|dren|reth|phelvin','question|drink|you|water|or|the comfort-drink','Reth sits between the two choices. Drenaen is the action and dren is the water.'],

    ['va|jekaen|Ya|naku','command|turn|you|left','Va introduces the instruction. Naku means left from the listener’s point of view.'],
    ['va|jekaen|Ya|sora','command|turn|you|right','The direction comes last. Swap sora for naku to say “turn left”.'],
    ['va|var|Ya|an deni','command|come|you|here','An deni points to the speaker’s location. That is why var reads as “come” here.'],
    ['va|sharaen|Ya|sharavok|denla','command|follow|you|the caravan|over there','Denla comes after sharavok to point out which caravan to follow.'],
    ['va|dar|Ya|an anor|nor eshjor','command|wait|you|inside|during the gale','Give the place first with an anor. Then give the time with nor eshjor.'],

    ['ver|var|I|ka trakor','do not|go|I|without shoes','Ver negates the action. Ka means “without” and applies to the shoes.'],
    ['ver|aen|I|unar|kelka','do not|speak|I|one|word','Ver goes before aen. Unar goes before the thing being counted.'],
    ['ver|var|I|an dren','do not|go|I|to the water','Place ver directly before var to change “go” to “do not go”.'],
    ['va|ver|havrathaen|Ya|ser','command|do not|mock|you|the friend','Va gives the instruction. Ver comes next to tell the listener what to avoid.'],
    ['ra|ver|var|ser','question|does not|go|the friend','Ra opens the question. Ver stays next to the action it negates.'],

    ['tha-var|La|thal Shalor','went|they|from the sanctuary of light','Tha- puts var in the past. The separate word thal tells you where they left from.'],
    ['nor-var|I|an Eshvan','will go|I|to the shop','Nor- attaches to var to move the trip into the future.'],
    ['tha-velaen|I|morlak|athnor','ate|I|the bread|already','Tha- marks the past. Athnor adds that the eating had already happened.'],
    ['nor-vethoraen|Ilin|an nethlor','will sleep|we|on the beds','Nor- puts the sleeping in the future. Ilin tells you who will sleep.'],
    ['nor-vaneshaen|Varadan|ser Ya','will trade|the merchant|with you','Nor- marks future trade. Here ser means “with” and introduces the trading partner.'],

    ['kes|I|rav|an thar-ian','feel|I|the pull|in my heart','Thar means “heart”. Adding -ian makes it “my heart”.'],
    ['vekaen|I|kavvek|an korkalvar-ian','carry|I|the jar|on my shoulder','The ending -ian belongs to korkalvar. It tells you whose shoulder carries the jar.'],
    ['rinaen|riv|an korin-ian','there is|a tremor|in my hand','Riv names the tremor. The ending -ian on korin tells you whose hand is shaking.'],
    ['rinaen|sadar|an trakor-ian','there is|sand|in my shoe','Trakor means “shoe”. The ending -ian makes it “my shoe”.'],
    ['rinaen|vial|an thar-ian','there is|joy|in my heart','Rinaen introduces the feeling. An locates it in the heart, and -ian means “my”.'],

    ['ra|kes|Ya|mu','question|notice|you|what','Ra opens the question. Mu at the end asks what you notice.'],
    ['ra|rinaen|karvek|lo','question|is|the toolkit|where','Lo asks for the missing place. English puts “where” first and Celan puts lo last here.'],
    ['ra|var|Ya|nu','question|go|you|when','Nu at the end asks for the time of the trip.'],
    ['ra|pralaen|Ya|belkor|sha','question|make|you|the tunic|how','Sha follows belkor to ask how the tunic is made.'],
    ['ra|mbaen|Ya|ser|zhe','question|help|you|the friend|why','Zhe comes after the friend and asks for the reason you help.'],

    ['sivrethaen|I|kaxaraen|vorkor','fail|I|to open|the door','I sits between the two actions. Kaxaraen tells you what I tried to do.'],
    ['va|mbaen|Ya|I','command|help|you|me','Ya names the helper. I comes after Ya and means “me” here.'],
    ['va|kelnemaen|Ya|La|wek','command|explain|you|it|again','La stands for the thing being explained. Wek asks the listener to repeat the explanation.'],
    ['va|anshanaen|Ya|xaror','command|come inside|you|the room','Anshanaen already carries the idea of entering. Xaror names the room.'],
    ['aenaen|I|aennor|vethvar teremil','hear|I|music|behind the house','Aennor names what I hear. Vethvar places the music behind the house.'],
    ["kes|I|zor|an shara","notice|I|an animal|on the path","Kes tells you what happens. Zor is what catches your eye, and an shara tells you where."],
    ["thalvanesh|varadan|phelvin|an welpralor","sells|the merchant|a warm drink|in the plaza","Thalvanesh means “sells”. The seller comes before the drink being sold."],
    ["tal|naklorral|naktal|an nakin","gives|the referee|the prize|to the competitor","The three words beginning with nak have different jobs. Naklorral gives, naktal is given, and nakin receives."],
    ["aen|zhirkelral|zhirkel|an khumkes","tells|the storyteller|a story|to the audience","Zhirkel is the story. The ending on zhirkelral tells you which word names the storyteller."],
    ["tal|droral|droshen|an serin","gives|the water keeper|water rations|to the friends","Tal comes first. Droral names the giver and droshen names what the friends receive."],
    ["var|Inko|an Varthas","are going|we two|to the city","Inko tells you exactly how many people are going. The speaker is one of the two."],
    ["vanesh|varadan|ser Ya","trades|the merchant|with you","The merchant follows vanesh. Ser introduces the other person in the trade."],
    ["vialaen|Ilin|nor rim","rejoice|we|during the celebration","Ilin names the people celebrating. Nor introduces the occasion."],
    ["trakshalilaen|felka|an welpralor","skates|the child|in the plaza","Felka is the skater. An welpralor places the action in the public square."],
    ["dor|Ya|karvek deni|an pralor","put|you|this toolkit|on the table","Deni follows the thing you are pointing to. Keep karvek deni together before saying where to put it."],
    ["rinaen|rathlor|an shara","there is|danger|on the path","Rinaen introduces what is there. An shara locates the danger."],
    ["dar|zhirkelral|ser aennorral|an krezor","waits|the storyteller|with the musician|by the hearth","Ser introduces the other person. An introduces the place where they wait."],
    ["nethaen|I|an terlin","rest|I|on the beach","An terlin gives the place. In English we say “on” for the beach."],
    ["aenthaelaen|I|an teremil","sing|I|at home","Aenthaelaen is the singing. An teremil tells you where you hear it."],
    ["jornakaen|Lalin|an shara","race|they|on the road","Lalin names the racers. An shara places the race on the road."],
    ["ra|aen|Ya|kelrin-ya","question|speak|you|your name","Ya means “you”. The ending -ya on kelrin tells you whose name it is."],
    ["ra|rinaen|karvek denya|lianeth","question|is|that toolkit by you|reliable","Denya points to something near the listener. Lianeth asks about the quality of that toolkit."],
    ["ra|tha-nethaen|Ya|an terlin|nor vethkinn","question|rested|you|on the beach|yesterday","Tha- marks the past on the verb. Nor vethkinn tells you which day."],
    ["ra|nor-var|Ya|an evan|nor shalkinn","question|will go|you|to the market|tomorrow","Nor- attaches to var for the future. A separate nor introduces the day."],
    ["ra|var|rathvethor|an Verdor","question|is there|a hidden enemy|in the forest","Ra opens the question. An Verdor tells you where to look for the hidden enemy."],
    ["va|selnemaen|Ya|kel","command|clarify|you|what was said","Ya names the person being asked to explain. Kel points back to the words that need explaining."],
    ["va|var|kalor thal","command|go|in strength and balance","Kalor evokes strength of spirit. Here thal means balance."],
    ["va|var|an dren","command|go|to the water","Va gives the command. The listener is understood, so an dren can follow var directly."],
    ["va|jorkal|an rath","command|charge|the enemy","The short order begins with va jorkal. An rath identifies the target."],
    ["talaen|Ya|drenvor denya|var I","give|you|that bowl beside you|to me","Denya puts the bowl near the listener. Var I points to the person who should receive it."],
    ["ver rinaen|eshmekor|lorpel","is not|the tower|the target","Ver goes before rinaen. Eshmekor names the tower and lorpel is the role being denied."],
    ["ver rinaen|daku|an neth","there is no|boredom|in the rest","Ver rinaen says something is absent. Daku names what is missing."],
    ["ver rinaen|zev;|rinaen|fahohm","it is not|envy|it is|jealousy","Ver applies only to the first rinaen. The second rinaen introduces the feeling the speaker means."],
    ["ra|ver rinaen|emil|emilpraleth|an teremil","question|is not|the meal|ready|at home","Ra asks the question. Ver stays next to rinaen, and emilpraleth describes the meal."],
    ["va|ver jorvaraen|Ya|an felshara","command|do not accelerate|you|in the lane","Begin with va ver to tell someone what to avoid. An felshara names the lane."],
    ["tha-var|La|thal Terra","went|they|from the living world","Tha- marks a past journey. Thal introduces the place they left."],
    ["nor-var|Fenrek|an unar lunwek","will arrive|summer|in one month","Nor-var looks ahead. Unar counts one lunwek, a month."],
    ["nor-nethaen|I|an teremil|nor thalkinn","will rest|I|at home|today","A future action can still happen today. Nor- marks the action and thalkinn names the day."],
    ["nor-var|Inko|an teremil|nor shalkinn","will go|the two of us|home|tomorrow","Inko includes the speaker and one other person. The destination comes before the day."],
    ["nor-var|Serenkal|thal morl","will advance|the Elite Warriors|from the mountain","Nor- looks ahead. Thal introduces the mountain where the advance begins."],
    ["khosaen|I|ser aiv|an breka-ian","cough|I|with pain|in my chest","Ser aiv describes the pain that comes with the cough. Breka-ian tells you whose chest hurts."],
    ["rinaen|terrarav|an thar-ian","there is|yearning for home|in my heart","Terrarav carries the whole idea of longing for home. The ending -ian on thar makes the heart personal."],
    ["numaen|I|dren|shan numor-ian","swallow|I|water|through my throat","Shan traces the path of the water. Numor-ian means “my throat”."],
    ["karethaen|I|mek|ser korpir-ian","use|I|the tool|with my thumb","Ser introduces what helps you use the tool. The ending -ian belongs to the thumb."],
    ["shalil|dren|an thar-ian","flows gently|water|in my heart","Dren is what flows in this image. The ending -ian on thar gives you “my heart”."],
    ["ra|tal|Ya|mu","question|give|you|what","Mu asks for the missing thing. The person giving it is already named by Ya."],
    ["ra|tal|Ya|dren|nu","question|give|you|the water|when","Dren names what you give. Nu asks when you give it."],
    ["ra|var|Ya|zhe","question|go|you|why","Zhe asks for a reason. Replace it with nu to ask about time instead."],
    ["ra|var|Ya|an Varthas|sha","question|go|you|to Varthas|how","The destination is already known. Sha asks how you get there."],
    ["Ra|rinaen|I-ka kadzhiren|lo","question|is|my brother|where","I-ka comes before kadzhiren to mark whose brother. Lo asks for his location."],
    ["rinaen|felka|emilrav|nethnor","is|the child|hungry|still","Nethnor at the end tells you the hunger has continued."],
    ["aennoraen|aennorral|aenzhir|ser karthael","performs|the musician|the melody|with a drum","Aennoraen is the action. Aennorral is the person performing it. Ser introduces the instrument."],
    ["var|ser|vethvar I","goes|the friend|behind me","Ser names the friend here. Vethvar I places the friend behind the speaker."],
    ["nakaen|del sivvok|an jornak","compete|two teams|in the race","Del comes before sivvok to count the teams. An jornak names the event."],
    ["rinaen|felka|kaan mekor","is|the child|outside the building","Kaan places the child outside. Mekor names the building that gives you the reference point."]
  ].map(([line, meanings, note]) => {
    const parts = line.split('|');
    const glosses = meanings.split('|');
    return [parts.join(' '), {parts, glosses, note}];
  }));

  // Split phrase glosses explicitly. A peek never gives away a neighbouring tile.
  const groups={
    'an I':'to|me','an fennildren':'in|tea','thal pralor':'from|table',
    'an velmarin':'in|ancient tree','an verdor':'in|forest','an vorkor':'by|door',
    'kaan vorkor':'outside|door','ser welkrez':'together by|communal fire',
    'thal krezor':'from|fire','an dren':'to|water','an varbelor':'at|station',
    'an zhirshara':'on|railway','an vethdren':'to|hidden water source','an xarphelor':'in|shelter',
    'an tera':'at|home','nor Varash':'about|the future','an deni':'at|this place',
    'an anor':'in|the interior','nor eshjor':'during|gale','ka trakor':'without|shoes',
    'thal Shalor':'from|sanctuary of light','an Eshvan':'to|shop','an nethlor':'on|beds',
    'ser Ya':'with|you','an thar-ian':'in|my heart','an korkalvar-ian':'on|my shoulder',
    'an korin-ian':'in|my hand','an trakor-ian':'in|my shoe','vethvar teremil':'behind|house',
    'an shara':'on|path or road','an welpralor':'in|plaza','an nakin':'to|competitor',
    'an khumkes':'to|audience','an serin':'to|friends','an Varthas':'to|Varthas, the city',
    'nor rim':'during|celebration','karvek deni':'toolkit|this','an pralor':'on|table',
    'ser aennorral':'with|musician','an krezor':'by|hearth','an terlin':'on|beach',
    'an teremil':'at|home','nor vethkinn':'time marker|yesterday','karvek denya':'toolkit|that, near you',
    'an evan':'to|market','nor shalkinn':'time marker|tomorrow','an Verdor':'in|forest',
    'kalor thal':'strength of spirit|balance','an rath':'target marker|enemy',
    'drenvor denya':'bowl|that, near you','var I':'to|me','ver rinaen':'not|is or exists',
    'an neth':'in|rest','ver jorvaraen':'do not|accelerate','an felshara':'in|lane',
    'thal Terra':'from|living world','an unar lunwek':'in|one|month','nor thalkinn':'time marker|today',
    'thal morl':'from|mountain','ser aiv':'with|pain','an breka-ian':'in|my chest',
    'shan numor-ian':'through|my throat','ser korpir-ian':'with|my thumb',
    'I-ka kadzhiren':'my|brother','ser karthael':'with|drum','vethvar I':'behind|me',
    'del sivvok':'two|teams','an jornak':'in|race','kaan mekor':'outside|building'
  };
  // Only link deck senses used in these exercises. For example, shalaen
  // means “see” here, while the current Word Pop card teaches “hope”.
  const linked=new Set(('dren morl sadar verdor fenrek eshjor ser felka varadan morlak zornelar fennildren vorkor pralor drenvor nethlor kavvek eshtrakor dor vekaen kaxaraen jekaen sharaen dar sivrethaen kes numaen anshanaen mbaen vial reth vialaen rethaen fahohm daku unar del lunwek zor').split(' '));
  const senses=new Map((window.wordPopDecks||[]).flatMap(d=>d.words.map(w=>[w.word.toLowerCase(),w.id])));
  function tileInfo(card){
    const reading=readings.get(card.words.join(' '));
    return reading.parts.flatMap((part,i)=>{
      const meanings=part.includes(' ')?groups[part].split('|'):[reading.glosses[i]];
      if(part==='an teremil'&&reading.glosses[i]==='home')meanings[0]='to';
      return part.split(' ').map((word,j)=>{
        const form=word.toLowerCase().replace(/[;,]$/,'');
        const meaning=meanings[j];
        const same=linked.has(form)&&!(form==='ser'&&part!=='ser')&&
          !(form==='kes'&&meaning!=='notice')&&!(form==='reth'&&meaning==='or');
        const id=(same&&senses.get(form))||'flow:'+form+':'+meaning;
        return {id,meaning,status:mix.familiarity(id)};
      });
    });
  }
  function cost(info){
    if(game.peeks.has(info.id)||info.status==='Unseen')return 0;
    if(info.status==='Mastered'||!game.free)return 5;
    return 0;
  }
  function peek(n){
    const info=game.info[n];
    const price=cost(info);
    if(!game.peeks.has(info.id)){
      if(!price&&info.status!=='Unseen')game.free--;
      game.penalty+=price;
      game.peeks.add(info.id);
    }
    return game.card.words[n]+' · '+info.meaning+' — '+info.status+(price?' · −5 pts':'');
  }
  function review(card) {
    const reading = readings.get(card.words.join(' '));
    const pairs = reading ? reading.parts.map((part,i)=>
      `<div><dt>${esc(part)}</dt><dd>${esc(reading.glosses[i])}</dd></div>`).join('') : '';
    return `<section class="fl-review" tabindex="-1" aria-label="Correct. Grammar Guide">
      <h3><span aria-hidden="true">✓</span> Grammar Guide</h3>
      ${pairs ? `<dl>${pairs}</dl>` : ''}
      ${coach(esc(reading?.note || card.tip),'pleased')}
    </section>`;
  }
  const root = document.getElementById('flowView');
  const mix=window.gameMix.create('flow');
  const key = 'celan-flow-v1';
  const narrationKey = key+'-english';
  let autoEnglish = true;
  try { autoEnglish = localStorage.getItem(narrationKey)!=='off'; } catch {}
  let scores = {}, levels, game, audio, active;
  try { scores = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
  // Keep the best result from either track in older saves.
  const best = i => Math.max(scores['Build'+i] || 0, scores['Echo'+i] || 0);
  const esc = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const btn = (action,label,attrs='') => `<button type="button" data-flow="${action}" ${attrs}>${label}</button>`;
  const primary = 'class="fl-primary"';
  const stars = n => '★'.repeat(n)+'☆'.repeat(3-n);
  const coach = (message, mood='welcome') => `
    <div class="fl-coach fl-${mood}">
      <img src="./flow-nicola.svg?v=2#${mood}" width="64" height="80" alt="Nicola">
      <div>${message}</div>
    </div>`;
  function init(rows,rules,body,catalog,base) {
    const trimmedEnglish=new Set(['PE-V3-0110','PE-UHEI1-0031']);
    const flowTakes = new Set(['PE-FAP1-0058','PE-PSAC1-0002']);
    const examples = new Map(rows.map(row=>[row.entry_id,row]));
    levels = lessons.map(([title,id,tip,pattern,list],index)=>{
      const rule = rules.find(r=>r.id===id);
      const buildCards = specs => specs.split(' ').map(spec=>{
        const [code,order] = spec.split(':');
        const entry = 'PE-'+code;
        const row = examples.get(entry);
        const path = flowTakes.has(entry) ? 'flow/celan/'+entry+'.mp3'
          : catalog.phrases?.[catalog.exampleAliases?.[entry] || entry]?.path;
        if (!row || !path) return null;
        const narration = base+'/flow/english/instructional/'+entry+(trimmedEnglish.has(entry)?'.wav':'.mp3');
        return {id:entry,tip,title,order,narration,pattern:[...order].map(role=>labels[role]).join(' → '),src:base+'/'+path,text:row.celan_text,english:row.translation.replace(/^[“"]|[”"]$/g,''),
          words:row.celan_text.replace(/[.!?]$/,'').split(/\s+/)};
      });
      const cards=buildCards(list);
      const extra=buildCards(expansion[index]);
      return {title,tip,pattern,cards,extra,guide:rule && body(rule)};
    });
  }
  function stop() { audio?.pause(); audio = null; }
  function play(rate=1,src=game.card.src) {
    stop();
    const player = audio = new Audio(src);
    player.playbackRate = rate;
    player.play().catch(()=>{
      if (audio===player) root.querySelector('.fl-status').textContent = 'Audio unavailable. You can still use the written clues.';
    });
  }
  function completed(){
    return levels.reduce((n,_,i)=>n+(best(i)?5:0)+(scores['Extra'+i]?5:0),0);
  }
  function home() {
    return `<div class="fl-banner"><small>CELAN FLOW</small><h2>One sentence at a time</h2>
      ${coach(completed()===100?'You’ve built all 100 sentences! Pick a lesson for a fresh mix.':
        levels.some((_,i)=>newSet(i))?'Choose a lesson marked +5 for five new sentences.':'Tap the words to build a Celan sentence. Finish five to unlock the next lesson and five more sentences here.')}
      <div class="fl-progress"><progress aria-label="Sentences completed" value="${completed()}" max="100"></progress>${completed()} / 100</div></div>
      <details><summary>How to earn stars</summary>Finish for one star. Get three sentences right on the first try without hints for two stars, or all five for three. Peeks leave your stars alone. Earn 100 points per sentence and 25 extra for Clean Flow on a first try without peeks or hints.</details>
      <div class="fl-levels">${levels.map(({title,cards},i)=>{
        const unlocked = !i || best(i-1);
        const ready = cards.every(Boolean);
        return btn('level'+i,`<b>${i+1}</b> ${title}<span>${!ready?'Unavailable':unlocked?(newSet(i)?'+5 · ':'')+stars(best(i)):'Locked'}</span>`,ready&&unlocked?'':'disabled');
      }).join('')}</div>`;
  }
  function newSet(i){
    return best(i)>0 && !scores['Extra'+i] && levels[i].extra.every(Boolean);
  }
  function learned(level,i){
    return scores['Extra'+i] ? level.cards.concat(level.extra).filter(Boolean) : level.cards.filter(Boolean);
  }
  function reviewPool(id){
    return levels.flatMap((level,i)=>i!==id&&best(i)?learned(level,i):[]);
  }
  function round(id,level){
    // Both first passes cover their whole set before we start mixing lessons.
    const focus=newSet(id)?level.extra:learned(level,id);
    const [first,...rest]=mix.begin(id,window.gameMix.shuffle(focus));
    if(!best(id)||newSet(id))return [first,...rest];
    const extra=reviewPool(id);
    const review=extra.length>=2?mix.draw(extra,2,{review:1,wild:1}):[];
    const main=mix.draw(rest,4-review.length,{review:1});
    return [first,...window.gameMix.shuffle([...main,...review])];
  }
  function startCard() {
    const card = game.cards[game.index];
    const pool = card.words.map((_,i)=>i);
    for(let i=pool.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [pool[i],pool[j]]=[pool[j],pool[i]];
    }
    if(pool.every((n,i)=>card.words[n]===card.words[i])) pool.push(pool.shift());
    Object.assign(game,{card,pool,answer:[],hint:0,tries:0,done:false,message:'',info:tileInfo(card),peeks:new Set(),free:2,penalty:0,peekMode:false,definition:''});
    if(autoEnglish && card.narration) play(1,card.narration);
  }
  function mismatch() {
    const {answer,card}=game;
    const i=answer.findIndex((n,i)=>card.words[n]!==card.words[i]);
    return i<0?answer.length:i;
  }
  function clue(place) {
    const i=mismatch();
    if(i===game.card.words.length) return 'All the tiles are ready. Check your sentence.';
    const role=roles[game.card.order[i]];
    if(place) {
      const answer=game.answer;
      // An identical tile may already occupy a correct earlier position.
      const tile=game.card.words.findIndex((word,n)=>word===game.card.words[i]&&!answer.slice(0,i).includes(n));
      const from=answer.indexOf(tile);
      if(from>=0) answer.splice(from,1);
      answer.splice(i,0,tile);
      return `I placed “${game.card.words[i]}” in spot ${i+1}. It gives you ${role}.`;
    }
    return `For spot ${i+1}, look for ${role}.`;
  }
  function screen(react) {
    if(!game) return home();
    const {level,index,card,answer,pool,done,hint,message}=game;
    const top=`<div class="fl-top">${btn('home','‹ Lessons')} <strong>${card&&!game.result&&card.title!==level.title?'Review · '+card.title:level.title}</strong></div>`;
    if(game.result) return top+`<div class="fl-banner"><h2>${stars(game.result)} Round complete</h2><p>${game.points} points · Best Clean Flow streak ${game.longest}</p>
      ${coach(game.finishedAll?'You built all 100 sentences! Pick any lesson to keep playing.':game.longest===5 ? 'Five in a row. A perfect Clean Flow!' :
        `${game.clean} of 5 on the first try without hints.`, game.longest===5?'proud':'pleased')}
      ${game.id+1<levels.length?btn('level'+(game.id+1),'Next lesson →',primary):'<p>All ten lessons complete · '+completed()+' of 100 sentences</p>'}
      ${btn('level'+game.id,newSet(game.id)?'Play 5 more':'Replay')}</div>`;
    if(!card) return top+`<div class="fl-banner"><h2>${level.title}</h2>${coach(level.tip)}
      <p><strong>${level.pattern}</strong></p>
      ${newSet(game.id)?'<p>Five new sentences · Hear the English first and the Celan after each answer.</p>':best(game.id)&&reviewPool(game.id).length>=2?'<p>Three from this lesson and two from other lessons you’ve finished.</p>':''}
      <p>Read the English and tap the words in Celan order. Tap a placed word to take it back.</p>
      <p>Hold a word to see its meaning, or tap Peek and choose a word. New words are free. You get two free peeks per sentence for words you’re learning. Mastered words and extra peeks cost 5 points each. Check the same word again for free.</p>
      <p>Clean Flow ✦ Get it right on your first try without peeks or hints for 25 bonus points.</p>
      ${level.cards.every(c=>c.narration) ? `<p>${btn('autoEnglish','Nicola · English autoplay '+(autoEnglish?'on':'off'),`aria-pressed="${autoEnglish}"`)}</p>` : ''}
      ${btn('start','Start round →',primary)}</div>`;
    const tile=n=>btn('tile'+n,esc(card.words[n])+'<sup'+(cost(game.info[n])?'':' hidden')+'>−5</sup>');
    return top+`<div class="fl-banner"><small>SENTENCE ${index+1} OF 5</small>
      <h2>${esc(card.english)}</h2>
      <div class="fl-listen">
        ${card.narration?btn('english','▶ English','aria-label="Hear Nicola read the English sentence"'):''}
        ${done?btn('play','▶ Celan')+btn('slow','▶ Slow','aria-label="Hear Celan slowly"'):''}
      </div>
      <div class="fl-tiles fl-answer${!done && !answer.length ? ' fl-empty' : ''}">${done?esc(card.text):answer.map(tile).join('')||'Tap a word to begin'}</div></div>
      ${done ? `<div class="fl-score">${game.bonus?'✦ Clean Flow · '+game.streak+' in a row · ':''}+${game.gain} pts · ${game.points} total</div>`+review(card) : `<div class="fl-tiles">${pool.filter(n=>!answer.includes(n)).map(tile).join('')}</div>
        <div class="fl-peeks">${btn('peek',game.peekMode?'Cancel peek':'Peek',`aria-pressed="${game.peekMode}"`)}
        <span class="fl-budget">${budget()}</span></div>
        <div role="status" class="fl-definition">${game.peekMode?'Tap a word to see its meaning.':esc(game.definition)}</div>
        <div class="fl-float" role="status" hidden></div>`}
      <div role="status">${done ? '' : message ? coach(esc(message),react?'thinking':'thinking-still') : ''}</div>
      <div class="fl-actions">${done?btn('next',index===4?'See results →':'Next sentence →',primary):
        btn('hint',['Hint','Next clue','Place a word','Hints used'][hint],hint===3?'disabled':'')+
        btn('check','Check',answer.length===pool.length?primary:'disabled')}</div>
      ${done ? '' : `<p class="fl-tip">${esc(card.tip)}</p>`}`;
  }
  function budget(){
    return game.free+' free · New words always free'+(game.penalty?' · −'+game.penalty+' pts':'');
  }
  function render(action='') {
    cancelHold();
    // Rebuilding the tile bank must not restart a reaction on each tap.
    const react = action==='hint' || action==='check';
    root.innerHTML=screen(react)+'<div class="fl-status" role="status"></div>';
  }
  function act(action) {
    if(action==='check'||action==='hint'){game.peekMode=false;game.definition=''}
    if(action==='english' && game?.card?.narration) return play(1,game.card.narration);
    if(action==='autoEnglish') {
      autoEnglish=!autoEnglish;
      try {localStorage.setItem(narrationKey,autoEnglish?'on':'off');} catch {}
    }
    if(action==='play'||action==='slow') return play(action==='slow' ? 0.75 : 1);
    if(action==='home') { stop(); game=null; }
    else if(action.startsWith('level')) {
      const id=Number(action.slice(5));
      game={id,level:levels[id],index:0,clean:0,points:0,streak:0,longest:0};
    } else if(action==='start'){
      game.cards=round(game.id,game.level);
      startCard();
    }
    else if(action==='peek'){
      game.peekMode=!game.peekMode;game.definition='';
    } else if(action.startsWith('tile')&&game.peekMode){
      game.definition=peek(Number(action.slice(4)));
      game.peekMode=false;
    } else if(action.startsWith('tile')) {
      game.definition='';
      const n=Number(action.slice(4)), pos=game.answer.indexOf(n);
      if(pos<0) game.answer.push(n);
      else game.answer.splice(pos,1);
      game.message=game.hint===2 ? clue(false) : game.hint ? game.card.pattern : '';
    } else if(action==='hint') {
      game.hint++;
      game.message=game.hint===1?game.card.pattern:clue(game.hint===3);
      if(game.hint===1 && game.card.text.startsWith('ver ')) play(1,'./flow-nicola.mp3');
    } else if(action==='check') {
      if(mismatch()===game.card.words.length) {
        game.bonus=!game.hint&&!game.tries&&!game.peeks.size;
        game.streak=game.bonus?game.streak+1:0;
        game.longest=Math.max(game.longest,game.streak);
        game.gain=100-game.penalty+(game.bonus?25:0);
        game.points+=game.gain;
        mix.record(game.card,game.bonus,game.bonus?game.info.map(w=>w.id):[]);
        if(!game.bonus)mix.expose(game.info.map(w=>w.id));
        game.done=true;
        if(!game.hint&&!game.tries) game.clean++;
        play();
      } else {
        game.tries++;
        game.message='Try the recorded order. '+clue(false);
      }
    } else if(action==='next') {
      stop();
      if(++game.index<5) startCard();
      else {
        game.result=game.clean===5?3:game.clean>=3?2:1;
        game.finishedAll=newSet(game.id)&&completed()===95;
        if(newSet(game.id))scores['Extra'+game.id]=true;
        scores['Build'+game.id]=Math.max(best(game.id),game.result);
        try {localStorage.setItem(key,JSON.stringify(scores));} catch {}
      }
    }
    render(action);
    const focus = action==='check' && game.done ? '.fl-review' : '[data-flow="'+action+'"]:enabled';
    root.querySelector?.(focus)?.focus({preventScroll:true});
    if(!action.startsWith('tile') && action!=='hint') root.scrollIntoView?.({block:'nearest'});
  }
  let hold,blocked;
  function cancelHold(){
    if(!hold)return;
    clearTimeout(hold.timer);
    const tip=root.querySelector('.fl-float');
    if(tip)tip.hidden=true;
    hold=null;
  }
  root.addEventListener('pointerdown',e=>{
    cancelHold();blocked=null;
    const tile=e.target.closest('[data-flow^="tile"]');
    if(!tile||e.button!==0||!e.isPrimary||game.peekMode)return;
    const n=Number(tile.dataset.flow.slice(4));
    tile.setPointerCapture?.(e.pointerId);
    hold={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
      blocked=tile;
      const tip=root.querySelector('.fl-float');
      root.querySelector('.fl-definition').textContent=game.definition='';
      tip.textContent=peek(n);
      tip.hidden=false;
      const box=tile.getBoundingClientRect();
      tip.style.left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-8,box.left+(box.width-tip.offsetWidth)/2))+'px';
      tip.style.top=(box.top>tip.offsetHeight+12?box.top-tip.offsetHeight-8:box.bottom+8)+'px';
      root.querySelector('.fl-budget').textContent=budget();
      for(const el of root.querySelectorAll('[data-flow^="tile"]')){
        el.querySelector('sup').hidden=!cost(game.info[Number(el.dataset.flow.slice(4))]);
      }
    },450)};
  });
  root.addEventListener('pointermove',e=>{
    if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>12){
      blocked=e.target.closest('[data-flow^="tile"]');cancelHold();
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    root.addEventListener(type,e=>{if(hold?.id===e.pointerId)cancelHold()});
  }
  root.addEventListener('contextmenu',e=>{if(e.target.closest('[data-flow^="tile"]'))e.preventDefault()});
  root.addEventListener('click',e=>{
    const button=e.target.closest('[data-flow]');
    if(button&&blocked===button&&e.detail){blocked=null;return}
    if(button&&!button.disabled) act(button.dataset.flow);
  });
  window.CelanFlow={init,activate(on){
    if(!on){cancelHold();stop()}
    if(on&&levels&&(!active||!root.innerHTML)) render();
    active=on;
  }};
})();
