(() => {
  const root=document.getElementById('turnView');
  const {shuffle,create}=window.gameMix;
  const mix=create('your-turn');
  // Stable volume, scene and one-based turn numbers. The dialogue and translations
  // always come from the cast recordings. Only stage directions and coaching are new.
  const sources={price:'02-14',bread:'02-13',coins:'02-15',bad:'02-17',last:'02-20',
    care:'02-26',water:'02-12',thread:'02-02',
    song:'01-12',night:'01-30',game:'01-14',sorry:'01-28',dance:'01-13'};
  const scenes=new Map(window.CELAN_CONVERSATIONS.map(s=>[s.id,s]));
  function line(ref){
    const [,name,n]=ref.match(/^([a-z]+)(\d+)$/);
    const scene=scenes.get('volume-'+sources[name].replace('-','-scene-'));
    return {...scene.turns[Number(n)-1],path:scene.audioPath};
  }
  const places=[
    {id:'market',title:'The berry stall',person:'Varadan',tag:'A bargain or a joke?',starts:['price','bread']},
    {id:'music',title:'After sunset',person:'Toren',tag:'A little friendly rivalry',starts:['song','game']},
    {id:'table',title:'The last slice',person:'Nara',tag:'Two friends. One piece of bread.',starts:['last','care']}
  ];
  const skills={u:'Understanding',c:'Connection',a:'Cultural awareness'};
  // Choice = recorded reply, destination, earned skills, visible consequence.
  const nodes={
    price:['price2','You have three coins. Find out how many berries they buy.','Tren tells you the number. Listen for a word that means “all”.',[
      ['price3','one','u','Varadan lifts a single berry, perfectly straight-faced.'],
      ['price5','joke','c','Your raised eyebrow gives the game away.'],
      ['bad5','check','u','Varadan tips the basket toward you for a closer look.']]],
    one:['price4','One berry for all three coins?','Unar means one. You can question that price without accusing anyone.',[
      ['price5','joke','ca','Varadan finally cracks a smile.'],
      ['bad5','check','c','You decide to inspect this very expensive berry.'],
      ['price7','single','','You ask for all the berries. Varadan holds up one and waits for the other coins.']]],
    joke:['price6','The merchant grins. You still have your three coins.','Dovkelaen signals teasing. Listen for the price after the joke.',[
      ['price7','basket','uca','Varadan slides the whole basket across the counter.'],
      ['bad5','check','u','You want to see what you’re buying first.'],
      ['bad1','sour','','Varadan stops laughing. You just called the berries spoiled.']]],
    check:['bad6','The basket is in front of you. You can see fresh berries.','Look at the fruit before deciding. Ruvaneth means spoiled.',[
      ['price7','basket','uc','You inspect the fruit and buy the lot.'],
      ['price1','bargain','u','You check the price once more before deciding.'],
      ['bad1','sour','','One accusation and the smile disappears.']]],
    bread:['bread2','You need food for two now. The bread shelf is empty.','Kilveth means evening. Let Varadan know when you need food.',[
      ['bread3','fruit','u','Varadan reaches beneath the counter.'],
      ['coins1','later','c','You pat your empty pocket. Varadan sets a basket aside.'],
      ['coins5','later','u','You plan a return trip. Varadan points to a basket you could collect later.']]],
    fruit:['bread4','There’s a basket of berries. Will it feed both of you?','Worlian asks whether there is enough.',[
      ['bread5','share','uca','Varadan counts out enough for two.'],
      ['coins1','later','c','The berries can wait until you’ve found your money.'],
      ['coins5','empty','','You leave without anything for lunch.']]],
    later:['coins2','The berries can wait. What will you tell the merchant?','Wek’aen means again. You can also check how long the offer stands.',[
      ['coins5','reserved','uca','Varadan tucks your basket behind the others.'],
      ['coins3','reserved','u','You confirm the pickup time before leaving.'],
      ['bread1','empty','','The bread shelf is still empty.']]],
    song:['song1','Toren taps out a tune you’ve never heard.','Aenthael is a song. It’s fine to admit you don’t know it.',[
      ['song2','listen','uc','Toren slows the rhythm and sings the first few notes.'],
      ['night4','encore','uc','You join in and invent a harmony. Toren has one more idea.'],
      ['dance3','play','c','Toren puts the instrument down and reaches for a game.']]],
    encore:['game1','The song ends. There’s still time for a game.','Dovath is a game. Jexhaer is a way to end the evening.',[
      ['sorry5','match','u','You make room on the table for the board.'],
      ['night6','duet','a','You end the evening on a high note.'],
      ['game2','rival','u','Toren is happy to challenge that prediction.']]],
    listen:['song3','You’ve heard the first verse. Toren leaves a space for you.','Va introduces a direction. Aenaen asks you to listen.',[
      ['song4','duet','ua','You come in on the second verse. This time you know every note.'],
      ['night4','duet','uc','You find the tune together.'],
      ['night6','quiet','','You say good night halfway through the lesson.']]],
    game:['game1','Toren has a game board tucked under one arm.','Dovath is a game. You can accept the challenge or suggest something else.',[
      ['game2','rival','u','You predict an easy win. Toren has a prediction too.'],
      ['dance1','dance','c','Your invitation catches Toren off guard.'],
      ['game4','hurt','','Toren doesn’t hear the joke the way you intended.']]],
    rival:['game3','Toren claims victory before either of you has moved.','Nor- points ahead. The match hasn’t started yet, so this might be banter.',[
      ['game4','play','ca','You let Toren in on the joke.'],
      ['sorry5','match','uc','Enough talk. You take the first move.'],
      ['night6','quiet','','Toren wins by default.']]],
    dance:['dance2','Toren declines the dance. The board is still there.','Ver turns down the dance. You can offer another activity.',[
      ['dance3','play','ua','Toren pulls up two chairs.'],
      ['sorry5','match','uc','You take up the original offer.'],
      ['dance1','quiet','','You ask for the very thing Toren just declined.']]],
    hurt:['sorry2','The smile is gone. Can you put this right?','Rakel can open an apology. Nemaen I lets someone know you understand.',[
      ['sorry3','again','uca','Toren nods and slides the board back between you.'],
      ['game4','quiet','','Repeating the joke makes the silence longer.'],
      ['night6','quiet','','The game stays in its box.']]],
    again:['sorry4','Toren offers a fresh start.','Dovaen brings you back to the game.',[
      ['sorry5','match','uc','The first move is yours.'],
      ['game2','match','u','You’re back to friendly competition.'],
      ['night6','quiet','c','You part peacefully. The game can wait.']]],
    play:['game5','The board is ready. Toren waits for your move.','Inko brings the two of you together. Try a playful challenge.',[
      ['game2','match','ua','Toren leans forward. Now it’s a contest.'],
      ['sorry5','match','uc','You each take a side of the board.'],
      ['night6','quiet','','Toren has only just finished setting up.']]],
    last:['last1','One piece of bread remains. You want Nara to have it.','Morlak means bread. Listen for the reply that offers it back.',[
      ['last2','eaten','uc','You push the plate toward Nara. She pushes it right back.'],
      ['thread6','split','u','Your stomach makes a convincing case for sharing.'],
      ['care2','water','c','Nara sets the bread aside and reaches for a cup.']]],
    eaten:['last3','Nara remembers that you skipped the meal.','Tha- marks a past action. You could explain where you ate.',[
      ['last4','look','u','You say you ate on the road. Your eyes drift back to the plate.'],
      ['thread6','split','c','You finally admit you’re hungry.'],
      ['care2','water','c','Nara puts the plate down.']]],
    look:['last5','Nara catches you staring at the bread.','Zhe asks why. Nolaen is about smell.',[
      ['last6','aroma','ua','Apparently you can smell bread with your eyes. Nara laughs and takes a bite.'],
      ['thread6','split','uc','Nara breaks the slice in two.'],
      ['last4','standoff','','You already said that. The plate stays between you.']]],
    care:['care1','Nara notices your untouched plate. You’re feeling unwell.','Listen for the reply about a stomach ache.',[
      ['care2','water','uc','Nara puts a cup on the table.'],
      ['last4','look','u','You say you ate on the road. Nara follows your gaze to the bread.'],
      ['last2','eaten','c','You offer Nara your portion. She hesitates.']]],
    water:['care3','Nara offers something to drink. You’d like some company.','Dren means water. You can decline gently and ask someone to stay.',[
      ['care4','stay','uca','Nara pulls a chair up beside you.'],
      ['water5','sip','u','Nara pours a little water and puts it within reach.'],
      ['thread2','standoff','','Nara is holding a cup. You’ve just asked about bread.']]]
  };
  // Explain why an answer works in this exchange, without generalizing to a nation.
  const cues={
    one:'“Lialor’ka?” lets you question the price while leaving room for a joke.',
    joke:'Varadan has said “Dovkelaen I Ya.” The price after that confession is the real one.',
    fruit:'“Worlian” shifts the question from whether there are berries to whether there’s enough for both of you.',
    later:'“Wek’aen” signals you’ll come back. Varadan now knows to keep the berries for you.',
    encore:'“Jexhaer” lets you close the evening after a shared song.',
    listen:'“Ver varin I” left room for a lesson. Now “Lia” accepts the invitation.',
    rival:'After two boasts, “Dovkelaen I Ya” tells Toren you’re playing along.',
    dance:'Toren declined dancing. A different invitation gives you both a way to keep the evening going.',
    hurt:'“Rakel” offers an apology. “Nemaen I” acknowledges how the joke landed.',
    play:'Toren has agreed to play. Now a prediction of victory sounds like a challenge.',
    look:'Nara asked why you were looking. “Nolaen I” answers with a different sense.',
    water:'“Ka” declines the water. The question that follows invites Nara to stay.'
  };
  const endings={
    single:['One very costly berry?','Unar means one. You asked for all the berries, but Varadan quoted a price for one.'],
    basket:['A basket for three coins','Ilinor vilor means all the berries. The quantity makes all the difference.'],
    bargain:['Still negotiating','Belshen means price. You kept your coins until you knew the deal.'],
    sour:['A sour note','Ruvaneth describes spoiled fruit. That’s a strong claim about fresh goods.'],
    share:['Lunch for two','Worlian means enough. You checked that both of you could eat.','bread6'],
    reserved:['Held until evening','Kilveth sets the time for your return.'],
    empty:['Empty hands','An nor-ka means now. Make the timing clear when you need food right away.'],
    duet:['A duet after dark','Inko means the two of us. The invitation turned into a shared plan.','night5'],
    match:['Game on','Listen for “Vael dovaen Inko” when someone suggests playing together.'],
    quiet:['An early night','Jexhaer closes the evening. A goodbye can also close a conversation.','night5'],
    split:['Half each','Emilrav means hungry. Honesty got you both a bite.'],
    aroma:['Caught looking','Zhe asks why. Explaining the smell gave Nara an answer and a laugh.'],
    stay:['A little company','Nor aenor asks for just a moment. Listen to how Nara accepts.','care5'],
    sip:['Just a sip','Felin asks for a little. You chose the water.','water6'],
    standoff:['Still on the table','When the conversation changes, try answering the most recent question.']
  };
  // Original cut-paper portraits. The mouth and eyebrows follow the response.
  function portrait(place,mood='warm'){
    const market=place.id==='market',night=place.id==='music';
    const skin=market?'#a95238':night?'#774032':'#c36c47';
    const tunic=market?'#155e66':night?'#ce493c':'#ffc837';
    const ink='#112f40', happy=mood==='happy',surprised=mood==='surprised';
    return `<svg class="yt-art" aria-hidden="true" viewBox="0 0 240 178">
      <circle cx="120" cy="98" r="78" fill="${night?'#305470':market?'#ffc72d':'#ffce9b'}"/>
      <circle cx="174" cy="52" r="21" fill="#fff6d9"/>
      ${night?'<path fill="#305470" d="M175 30a21 21 0 0 0 18 31 21 21 0 0 0-18-31"/>':''}
      <path fill="${night?'#1f4056':'#72bab8'}" d="M16 146 74 80l37 38 37-34 22 18 25-19 35 63Z"/>
      <path fill="#fff" d="m39 60 3 9 9 3-9 3-3 9-3-9-9-3 9-3zM198 23l2 6 7 2-7 2-2 7-2-7-7-2 7-2Z"/>
      ${market?'<path stroke="#663634" stroke-width="6" d="M33 149V46m174 103V46"/><path fill="#ed534b" d="M37 17h166l21 34q-11 21-26 4-13 15-26 0-13 15-26 0-13 15-26 0-13 15-26 0-13 15-26 0-13 15-26 0-15 17-26-4Z"/><path fill="#fff0cf" d="M58 17h21L68 55q-13 15-26 0zm42 0h20v38q-13 15-26 0zm41 0h21l10 38q-13 15-26 0zm41 0h21l21 34q-11 21-26 4z"/>':''}
      ${!market&&!night?'<g fill="#112f40"><circle cx="104" cy="62" r="44"/><circle cx="144" cy="67" r="41"/><circle cx="87" cy="101" r="35"/><circle cx="155" cy="101" r="34"/><circle cx="123" cy="27" r="26"/></g>':''}
      <path fill="${tunic}" d="M44 178q4-41 76-48 72 7 76 48"/>
      <path fill="${skin}" d="M104 112h32v26q-16 25-32 0z"/>
      <path fill="#522723" d="M104 118h32v10l-31 12z"/>
      <path d="M92 135q28 45 56 0" fill="none" stroke="#ffecbc" stroke-width="5"/>
      <g fill="${skin}"><circle cx="80" cy="90" r="11"/><circle cx="160" cy="90" r="11"/><rect x="80" y="38" width="80" height="94" rx="39"/></g>
      ${market?'<path fill="#1a4854" d="M75 82q-17-54 44-54t45 54q-28-27-89 0"/><path fill="#7aced1" d="M75 79q43-23 89 0-21-38-89 0"/><path fill="#112f40" d="M80 96q10 13 18 10 21-8 44 0 11 3 18-11-4 47-40 47T80 96"/>':night?'<path fill="#112f40" d="M78 86Q56 61 79 40q0-18 24-19 17-17 35 0 27-3 27 22 19 13-3 42l-13-32q-15 15-53 6Z"/><path stroke="#ffc733" stroke-width="5" d="m79 48 20-16m-18 29 32-27"/>':'<path fill="#112f40" d="M76 86Q66 29 119 29t43 57q-7-18-28-32-11 17-44 10Z"/><path stroke="#ef5247" stroke-width="9" d="M82 53Q120 13 158 53" fill="none"/><g fill="#ffc72d"><circle cx="76" cy="103" r="6"/><circle cx="164" cy="103" r="6"/></g>'}
      <g stroke="${ink}" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(0 ${surprised?-6:0})"><path d="M91 82q7-6 16-2m26 0q9-4 16 2"/></g>
      <g fill="${ink}">${happy?'<path d="M91 92q9-14 18 0-9-5-18 0m40 0q9-14 18 0-9-5-18 0"/>':'<ellipse cx="100" cy="90" rx="4" ry="5"/><ellipse cx="140" cy="90" rx="4" ry="5"/>'}</g>
      <path fill="#542626" opacity=".5" d="m120 86-6 14h10z"/>
      <path d="${happy?'M105 109q15 23 30 0Z':surprised?'M115 113a5 5 0 1 0 10 0 5 5 0 1 0-10 0':'M109 111q11 9 23-1'}" stroke="${market?'#ffdaa1':ink}" stroke-width="3" fill="${happy?'white':'none'}" stroke-linecap="round"/>
      ${market?'<g fill="#b8254c" stroke="#f65d72" stroke-width="2"><circle cx="45" cy="148" r="13"/><circle cx="26" cy="154" r="12"/><circle cx="64" cy="158" r="13"/></g><path fill="#bf7135" d="M9 158h72l-10 20H19Z"/>':night?'<path fill="#ffc72d" d="M37 120V88l37-9v33a9 7 0 1 1-5-6V90l-27 7v23a9 7 0 1 1-5-6Z"/>':'<path fill="#bc642f" d="M4 170q12-47 61-26 21 8 19 31H4Z"/><path stroke="#ffdc8d" stroke-width="6" d="m25 148 5 13m11-18 6 15m11-11 6 14"/>'}
    </svg>`;
  }
  const key='celan.your-turn.v1';
  let found=[],game,active=false,clip,frame,temp=false,lastPlace;
  const missed={
    one:'You asked for the whole basket. Varadan only offered one berry. Try checking whether that price was a joke.',
    joke:'Varadan just let you in on the joke. Calling the berries spoiled changes the subject and sounds like an accusation.',
    check:'You can see the berries are fresh. “Ruvaneth” tells Varadan the opposite.',
    fruit:'You need lunch now. Saying you’ll come back leaves both of you hungry.',
    later:'You already know when the bread will be ready. Ask how long Varadan can hold the berries.',
    listen:'Toren slowed down to teach you. Saying good night here cuts the lesson short.',
    game:'“I’m teasing you” makes more sense after a joke. Toren has only asked you to play.',
    rival:'You both just claimed you’d win. A little teasing here can show you’re enjoying the challenge.',
    dance:'Toren already turned down the dance. Try offering a game instead.',
    hurt:'Toren just told you the joke hurt. Acknowledge that first. “Rakel” is a good place to start.',
    play:'Toren just set up the board. Saying good night now leaves your friend playing alone.',
    look:'Nara heard where you ate. She’s asking why you’re still looking at the bread.',
    water:'Nara offered water. Asking about bread leaves her guessing whether to pour.'
  };
  // Each discovery has its own key so two tabs cannot overwrite other endings.
  const endingKey=id=>key+'.ending.'+id;
  const saveKey=id=>key+'.scene.'+id;
  const slots=new Map();
  function read(k){
    try{return JSON.parse(localStorage.getItem(k))}catch(e){if(!(e instanceof SyntaxError))temp=true}
  }
  function write(k,value){
    try{localStorage.setItem(k,JSON.stringify(value))}catch{temp=true}
  }
  function syncEndings(){
    const legacy=read(key);
    found=Object.keys(endings).filter(id=>found.includes(id)||read(endingKey(id))===true||
      (Array.isArray(legacy)&&legacy.includes(id)));
  }
  function collect(id){
    syncEndings();
    game.fresh=!found.includes(id);
    if(game.fresh){found.push(id);write(endingKey(id),true)}
  }
  function save(){
    const {opening,english,route,fresh,end}=game;
    const data=end?null:{english,route,fresh,time:Date.now()};
    slots.set(opening,data);
    write(saveKey(opening),data);
  }
  // Rebuild from recorded choices. Stored text and scores are never rendered.
  function restore(opening){
    const place=places.find(p=>p.starts.includes(opening));
    const data=temp&&slots.has(opening)?slots.get(opening):read(saveKey(opening));
    if(!place||!Array.isArray(data?.route)||!data.route.length||data.route.length>Object.keys(nodes).length)return;
    let node=opening,choices,reply,turn;
    const route=[];
    for(const item of data.route){
      if(!Object.hasOwn(nodes,node)||!Array.isArray(item?.order))return;
      const options=nodes[node][3];
      if(item.order.length!==options.length||new Set(item.order).size!==options.length)return;
      choices=item.order.map(id=>options.find(o=>o[0]===id));
      if(choices.includes(undefined))return;
      reply=choices.find(o=>o[0]===item.choice);
      if(item.choice!=null&&!reply)return;
      turn={node,order:item.order,choice:reply?.[0],hint:item.hint===true};
      if(item.order.includes(item.previous))turn.previous=item.previous;
      route.push(turn);
      node=reply?.[1];
    }
    return {place,opening,route,step:route.length,node:turn.node,choices,reply,hint:turn.hint,
      english:data.english===true,fresh:data.fresh===true,time:Number(data.time)||0,
      mood:reply?(reply[2]?'happy':'surprised'):'warm'};
  }
  function score(){
    const earned=new Set();
    for(const {node,choice} of game.route){
      const reply=nodes[node][3].find(o=>o[0]===choice);
      if(!reply)continue;
      // A missed social cue breaks rapport. Later replies can repair it.
      if(!reply[2]){earned.delete('c');earned.delete('a')}
      for(const skill of reply[2])earned.add(skill);
    }
    return earned;
  }
  syncEndings();
  const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const button=(a,label,cls='',attrs='')=>`<button type="button" class="${cls}" data-turn="${a}" ${attrs}>${label}</button>`;
  const listen=(ref,label)=>button('hear:'+ref,'▶','yt-listen',`aria-label="Hear ${label} in Celan"`);
  const coach=text=>`<div class="yt-coach"><img src="./flow-nicola.svg?v=2#pleased" width="44" height="55" alt="Nicola"><span>${esc(text)}</span></div>`;
  function stop(){
    if(frame)cancelAnimationFrame(frame);
    if(clip){clip.onloadedmetadata=clip.onended=clip.onerror=null;clip.pause();clip=null}
  }
  function play(ref){
    stop();
    const {start,end,path}=line(ref);
    const player=clip=new Audio();
    const failed=()=>{
      if(player!==clip)return;
      stop();
      root.querySelector('.yt-status').textContent='Audio unavailable. You can still read this turn.';
    };
    const watch=()=>{
      if(player!==clip)return;
      if(player.paused||player.ended||player.currentTime>=end){stop();return}
      frame=requestAnimationFrame(watch);
    };
    player.onerror=failed;
    player.onended=()=>{if(player===clip)stop()};
    const url=(window.CELAN_AUDIO_BASE||'../audio').replace(/\/+$/,'')+'/'+path;
    // A media fragment also limits playback if the browser throttles animation frames.
    player.src=url+'#t='+start+','+end;
    player.onloadedmetadata=()=>{if(player===clip)player.currentTime=start};
    player.play().then(watch,failed);
  }
  function render(focus=true){
    root.innerHTML=(game?scene():home())+'<div class="yt-status" role="status"></div>';
    if(focus){
      root.querySelector('h2')?.focus({preventScroll:true});
      if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
    }
  }
  function home(){
    syncEndings();
    const pending=places.flatMap(p=>p.starts.map(restore)).filter(Boolean).sort((a,b)=>b.time-a.time);
    return `<header class="yt-intro"><div><small>CONVERSATIONS IN CELAN</small>
      <h2 tabindex="-1">Your Turn</h2><p>Listen, choose a reply and see where it takes you. No timer.</p>
      ${button('random','Surprise me →','yt-main')}</div>
      ${portrait(places.find(p=>p.id===lastPlace)||places[0],'happy')}</header>
      ${pending.length?`<div class="yt-bar"><b>Pick up where you left off</b></div>
        ${pending.map(g=>button('resume:'+g.opening,`<span><b>${g.place.person} · Turn ${g.step}</b><i>${esc(line(nodes[g.node][0]).celan)}</i></span>Resume →`,'yt-resume')).join('')}`:''}
      <div class="yt-bar"><b>Choose a scene</b><span>${found.length} of ${Object.keys(endings).length} endings found</span></div>
      <div class="yt-places">${places.map(p=>button('place:'+p.id,portrait(p)+'<b>'+p.title+'</b><span>'+p.tag+'</span>','yt-place yt-'+p.id)).join('')}</div>
      ${temp?'<p>Progress is available for this visit only.</p>':''}`;
  }
  function scene(){
    const {place,node,reply,english,choices,step}=game;
    const [ref,context,hint]=nodes[node];
    const speaker=line(ref);
    const top=`<div class="yt-bar">${button('home','‹ Scenes')}<b>${place.title}</b><span>Turn ${step}</span></div>`;
    if(game.end){
      const [title,lesson,voice]=endings[game.end];
      const final=voice&&line(voice);
      const earned=score();
      return top+`<div class="yt-finish yt-${place.id}">${portrait(place,game.mood)}
        <small>${game.fresh?'NEW ENDING':'ENDING FOUND'} · ${found.length} / ${Object.keys(endings).length}</small>
        <h2 tabindex="-1">${title}</h2>
        ${final?`<div class="yt-final">${listen(voice,final.speaker)} ${esc(final.celan)}<i>${esc(final.english)}</i></div>`:''}
        <div class="yt-skills">${Object.entries(skills).map(([k,v])=>`<span class="${earned.has(k)?'earned':''}">${earned.has(k)?'✓':'○'} ${v}</span>`).join('')}</div></div>
        ${coach(lesson)}
        ${!reply[2]?'<p class="yt-note">Try another reply to see how the conversation changes.</p>':''}<div class="yt-actions">${button('retry','Try another reply')}${button('random','New scene →','yt-main')}</div>
        ${step>1?`<details class="yt-review"><summary>Revisit an earlier turn</summary>
          ${game.route.slice(0,-1).map((t,i)=>button('rewind:'+i,
            `<span>Turn ${i+1} · ${esc(line(t.choice).celan)}<i>${esc(line(t.choice).english)}</i></span>↶`,'yt-resume')).join('')}</details>`:''}
        ${temp?'<p>Progress is available for this visit only.</p>':''}`;
    }
    const show=english||reply;
    const head=top+`<div class="yt-stage yt-${place.id}">${portrait(place,game.mood)}
      <div class="yt-bubble"><small>${place.person}</small>${listen(ref,place.person)}
      <h2 tabindex="-1">${esc(speaker.celan)}</h2>${show?'<i>'+esc(speaker.english)+'</i>':''}</div></div>`;
    if(reply){
      const answer=line(reply[0]);
      return head+`<div class="yt-said">${listen(reply[0],'your answer')}<small>YOU</small>
        <b>${esc(answer.celan)}</b><i>${esc(answer.english)}</i></div>
        <div role="status" class="yt-result"><p>${reply[3]}</p>
        <div class="yt-skills">${[...reply[2]].map(k=>'<span class="earned">✓ '+skills[k]+'</span>').join('')}</div></div>
        ${!reply[2]?coach(missed[node]):reply[2].includes('a')?coach(cues[node]):game.hint?'':coach(hint)}
        <div class="yt-actions">${button('retry','Try another reply')}${button('next',nodes[reply[1]]?'Continue →':'See ending →','yt-main')}</div>`;
    }
    return head+`<p class="yt-context">${context}</p>
      <div class="yt-bar"><b>Your reply</b>${button('hint','Nicola’s hint','','aria-pressed="'+game.hint+'"')}${button('english',english?'Hide English':'English','','aria-pressed="'+english+'"')}</div>
      ${game.hint?coach(hint):''}
      ${choices.map(([key],i)=>{
        const answer=line(key);
        const previous=game.route.at(-1).previous===key?'<small class="yt-previous">Last choice</small>':'';
        return `<div class="yt-option">${button('choose:'+i,'<span>'+('ABC'[i])+'</span><div>'+previous+esc(answer.celan)+(english?'<i>'+esc(answer.english)+'</i>':'')+'</div>','yt-choose')}${listen(key,'reply '+('ABC'[i]))}</div>`;
      }).join('')}`;
  }
  function enter(node){
    game.mood='warm';game.node=node;game.step++;game.reply=null;game.hint=false;
    game.choices=shuffle(nodes[node][3]);
    game.route.push({node,order:game.choices.map(o=>o[0])});
    save();render();play(nodes[node][0]);
  }
  function start(place,opening){
    lastPlace=place.id;
    const id=opening||mix.begin(place.id,shuffle(place.starts.map(id=>({id}))))[0].id;
    if(!opening&&restore(id))return resume(id);
    game={place,opening:id,step:0,english:game?.english||false,route:[],mood:'warm'};
    enter(id);
  }
  function resume(id){
    const saved=restore(id);
    if(!saved)return render();
    game=saved;lastPlace=game.place.id;
    render();play(game.reply?.[0]||nodes[game.node][0]);
  }
  function act(action){
    const [op,arg]=action.split(':');
    if(op==='resume')return resume(arg);
    if(op==='home'){stop();game=null;return render()}
    if(op==='random'){
      const pool=places.filter(p=>p.id!==lastPlace);
      return start(mix.begin('locations',shuffle(pool))[0]);
    }
    if(op==='place')return start(places.find(p=>p.id===arg));
    if(!game)return;
    if(op==='hear')return play(arg);
    if(op==='rewind'&&game.end){
      const index=Number(arg);
      if(!Number.isInteger(index)||index<0||index>=game.step-1)return;
      game.step=index+1;
      game.route.length=game.step;
      const target=game.route[index];
      game.node=target.node;
      game.hint=!!target.hint;
      game.choices=target.order.map(id=>nodes[target.node][3].find(o=>o[0]===id));
    }
    const turn=game.route.at(-1);
    if((op==='retry'||(op==='rewind'&&game.end))&&game.reply){
      turn.previous=turn.choice;
      game.reply=null;game.end=null;game.fresh=false;game.mood='warm';
      turn.choice=undefined;
      save();render();return play(nodes[game.node][0]);
    }
    if(game.end)return;
    if(!game.reply&&(op==='english'||op==='hint')){
      game[op]=!game[op];turn.hint=game.hint;save();render(false);
      root.querySelector('[data-turn="'+op+'"]').focus({preventScroll:true});
    }
    if(op==='choose'&&!game.reply){
      const reply=game.reply=game.choices[Number(arg)];
      turn.choice=reply[0];
      if(Object.hasOwn(endings,reply[1]))collect(reply[1]);
      save();
      game.mood=reply[2]?'happy':'surprised';
      render();play(reply[0]);
    }
    if(op==='next'&&game.reply){
      stop();
      const next=game.reply[1];
      if(nodes[next])return enter(next);
      game.end=next;save();
      render();if(endings[next][2])play(endings[next][2]);
    }
  }
  root.addEventListener('click',e=>{
    const a=e.target.closest('[data-turn]')?.dataset.turn;
    if(active&&a)act(a);
  });
  window.addEventListener('storage',e=>{
    if(active&&!game&&e.key?.startsWith(key))render(false);
  });
  window.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  window.YourTurn={activate(on){
    if(on===active)return;
    active=on;
    if(on)render(false);else{stop();game=null}
  }};
})();
