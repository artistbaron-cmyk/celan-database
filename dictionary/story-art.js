// The five palettes follow the trip from daybreak through midnight.
const raftArt = (() => {
  const scenes=[
    ['Dock','#fe896b','#ffdf91','#71919f','#326479','#267f93','#ffd05c'],
    ['Forest','#7bd8d6','#fff0af','#62ab8b','#196965','#348e84','#9bdb7e'],
    ['Falls','#485a78','#b0d8df','#637e9b','#2a5269','#43879e','#a8deff'],
    ['Feast','#544579','#ff9c70','#845381','#493968','#554581','#ff9163'],
    ['Home','#121e46','#5270a5','#374772','#1c3158','#203e69','#a6c6ff']
  ];
  const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function landscape(i){
    const [,sky,haze,far,hill,water,accent]=scenes[i];
    const night=i>=3, rain=i===2;
    const trees=(x,y,n,color,size)=>repeat(n,j=>{
      const h=size*(.35+((j*13+4)%19)/22);
      return `<path transform="translate(${x+13*j} ${y+Math.sin(j)*4}) scale(${h/60})" fill="${color}" d="M0-64l-9 24 5-1-10 19 6-2-10 24H18L8-24l6 2L4-41l5 1Z"/>`;
    });
    const raft=`<g transform="translate(353 193)">
      <ellipse cx="84" cy="28" rx="108" ry="6" fill="#102f4a" opacity=".45"/>
      <path d="M0 7 33-6h153L164 9Z" fill="#ffbd65"/>
      <path d="M0 9h164l22-15v12l-22 15H0Z" fill="#8e4938" stroke="#182c3d" stroke-width="4"/>
      ${repeat(10,j=>`<circle cx="${j*17+6}" cy="15" r="6.5" fill="#d98846" stroke="#482d32" stroke-width="2"/>`)}
      <path stroke="#382d35" stroke-width="5" d="M81 5V-87"/>
      <path fill="#ed4a41" d="M83-87q25 6 48-3l-12 13 15 5q-24 10-51 3Z"/>
      <path fill="#ffefbe" d="M76-62Q60-30 16-9q28-8 60 0Z"/>
      <path fill="#f8b441" d="M76-59Q58-23 27-13l49-4Z"/>
      <rect x="99" y="-17" width="40" height="23" rx="3" fill="#cb6940" stroke="#412a30" stroke-width="3"/>
      <path stroke="#f9c252" stroke-width="4" d="M107-16V5m23-21V5"/>
      <path d="M-21 33 52-24" stroke="#452f34" stroke-width="5" stroke-linecap="round"/>
      ${night?'<circle cx="154" cy="-12" r="38" fill="url(#light)"/><rect x="148" y="-21" width="12" height="19" rx="4" fill="#fff3ab" stroke="#bf5a30" stroke-width="3"/>':''}
    </g>`;
    return `<svg viewBox="0 0 700 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".65" stop-color="${haze}"/></linearGradient>
      <radialGradient id="light"><stop stop-color="#ffdc72"/><stop offset="1" stop-color="#ff9f40" stop-opacity="0"/></radialGradient></defs>
      <path fill="url(#sky)" d="M0 0H700V270H0z"/>
      ${night?repeat(47,j=>`<circle fill="#fff7ce" cx="${j*137%700}" cy="${j*41%110}" r="${j%3*.5+.5}"/>`):''}
      ${rain?'':`<circle cx="450" cy="${night?55:93}" r="${night?26:58}" fill="#fff3bf"/>`}
      ${repeat(6,j=>`<path fill="${rain?hill:'#fff2ce'}" opacity=".52" transform="translate(${j*139-80} ${22+j*31%62})" d="M0 8q26-7 43-5 15-16 39-4 12-6 33 4l40 5Z"/>`)}
      <path fill="${far}" d="M0 94 142 45l107 70 82-46 67 55 73-19 92-49 85 53 52-23v105H0Z"/>
      <path fill="${hill}" d="M0 81Q133 40 260 111T463 141Q566 85 700 61V181H0Z"/>
      ${trees(0,154,24,hill,68)}${trees(510,142,16,hill,68)}
      <path fill="${water}" d="M0 159H700V270H0z"/>
      ${repeat(55,j=>`<path stroke="${j%3?accent:'#fff5ba'}" opacity=".44" stroke-width="${j%3+1}" stroke-linecap="round" d="M${j*89%700} ${164+j*29%105}h${7+j*23%50}"/>`)}
      ${repeat(11,j=>`<path stroke="#ffebaf" opacity=".6" stroke-width="3" d="M${428+j*17%28} ${162+j*5}h${46-j*3}"/>`)}
      <path fill="#12374a" d="M0 148q191-40 330 23L0 198ZM700 121l-152 51 152 9Z"/>
      ${trees(600,157,9,'#12374a',117)}
      ${rain?`<path fill="#c8ebef" d="M517 95h57q-6 36 15 85h-95q23-31 23-85"/><path fill="#7fb5cf" d="M535 95q-2 59-20 83h38l-6-83Z"/><ellipse fill="#d9f8ff" cx="540" cy="179" rx="69" ry="9"/>
      ${repeat(90,j=>`<path stroke="#e2f7ff" opacity=".5" d="M${j*83%700} ${j*43%210}l-5 14"/>`)}`:
      repeat(3,j=>`<path fill="none" stroke="#18374a" stroke-width="3" stroke-linecap="round" transform="translate(${303+j*32} ${48+j%2*14})" d="M0 0q8-1 12 6 3-9 13-10"/>`)}
      ${i===0||i===4?raft:''}
      ${i===0||i===4?`<path d="M0 191h349l13 13H0Z" fill="#cd7643"/><path d="M0 204h362v10H0Z" fill="#432f33"/>${repeat(4,j=>`<rect x="${114+j*76}" y="180" width="13" height="62" rx="4" fill="#342934"/>`)}`:''}
      ${i===1?trees(78,212,19,'#0f4547',189)+trees(605,202,8,'#0f4547',184):''}
      <path fill="#0c2836" d="M0 211Q103 176 241 230T494 246Q600 214 700 210V270H0Z"/>
      ${i===3||rain?`<g transform="translate(542 229)"><circle r="90" fill="url(#light)"/><path stroke="#402538" stroke-width="9" stroke-linecap="round" d="M-24 10 26 0m-48-1 45 13"/><path fill="#ff6538" d="M0 5Q-38 0-17-33q0 11 9 9-8-17 9-39 0 15 15 30Q40 0 0 5"/><path fill="#ffe86e" d="M0 4Q-18 1 2-29q18 31-2 33"/></g>`:''}
      ${repeat(12,j=>`<path fill="${j%2?'#21586a':'#143e4b'}" transform="translate(${j<6?240+j*9:590+j*7} 271) rotate(${j*43%120-60})" d="M0 0Q-28-38 0-77 19-32 0 0"/>`)}
      ${i===1?repeat(15,j=>`<circle fill="#ef525a" cx="${235+j*31%94}" cy="${211+j*13%52}" r="5"/>`):''}
    </svg>`;
  }
  function portrait(name){
    const [tone,cloth,hair]={
      Savi:['#a45a38','#ed554b','M9 24Q0 4 26 4T43 27L35 15Q23 24 9 24'],
      Meva:['#713e30','#ffc833','M7 29Q-2 11 13 9Q23-5 34 7Q54 8 44 32L36 18Q27 25 12 19Z'],
      Nara:['#834331','#74c6bc','M7 28Q-2 0 24 3Q52 0 43 32L35 19 24 12 10 24Z'],
      Toren:['#965133','#75b8ed','M9 26Q1 16 9 10Q11 0 22 4Q35-3 40 9Q51 16 41 28L34 16 12 20Z'],
      Dalen:['#bf7046','#f88a54','M9 24Q3 5 20 7L39 2 35 9Q48 7 42 26L38 17 12 19Z']
    }[name];
    return `<svg aria-hidden="true" viewBox="0 0 50 50"><circle cx="25" cy="25" r="25" fill="${cloth}"/><path fill="#15394a" d="M5 50q3-13 20-13t20 13"/><rect x="10" y="9" width="30" height="33" rx="15" fill="${tone}"/><path d="${hair}" fill="#122938"/><path stroke="#132637" stroke-width="3" stroke-linecap="round" d="M18 26v1m14-1v1"/><path d="M20 33q5 5 10 0" fill="none" stroke="#ffe7c8" stroke-width="2"/></svg>`;
  }
  return {scenes,landscape,portrait};
})();
