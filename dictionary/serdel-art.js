// Wide, locally drawn chapter scenes. Keep the objects to the right of the live titles.
const serdelArt = (() => {
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join("");
  const scenes = [
    ["Grove", "#ffce40", "#78dbd8", "#ffeb9a", "#66b695", "#247873"],
    ["Letter", "#9ee3bf", "#96cef2", "#ffe6af", "#81bfa8", "#35726e"],
    ["Bowls", "#ffa17a", "#ab79a4", "#ffb865", "#a45670", "#593459"],
    ["Night", "#a5c6ff", "#1c2756", "#667dc1", "#344680", "#202c58"],
    ["Gate", "#ffda78", "#fc9c77", "#ffeb9e", "#ba8774", "#527975"]
  ];
  function leaves(x,y,scale,color){
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${color}">${repeat(7,j=>
      `<path transform="rotate(${j*24-72}) scale(${.6+j*5%7/14})" d="M0 0Q-23-32 0-72Q19-38 0 0"/>`)}</g>`;
  }
  function chair(x,y,s,letter){
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cy="43" rx="76" ry="7" fill="#092b3a" opacity=".45"/>
      <path stroke="#412e32" stroke-width="10" d="M-38-88V40M36-88V40M-31 4l-4 41M30 4l5 41"/>
      <path fill="#bb6037" stroke="#633830" stroke-width="3" d="M-45-88Q0-98 45-88V-66H-45Z"/>
      <path fill="#e9974a" d="M-49 0H49L41-10H-41Z"/><rect x="-49" width="98" height="10" rx="3" fill="#91482d"/>
      <path fill="#b54629" stroke="#442c31" stroke-width="3" d="M-33-53L-25-5Q0 2 25-5L33-53Z"/>
      <path fill="#ee7534" d="M-18-50L-12-6H18L26-50Z"/>
      <path fill="none" stroke="#ffc359" stroke-width="3" d="M-30-48l10 36 10-34L0-10 11-46 20-12 30-48"/>
      <ellipse cy="-52" rx="36" ry="10" fill="#ffda84" stroke="#60342d" stroke-width="4"/>
      <ellipse cy="-55" rx="33" ry="6" fill="#ffefb9"/>
      ${letter?`<g transform="translate(0 -80) rotate(-12)">
        <rect x="-36" y="-22" width="72" height="48" rx="3" fill="#fff3cc" stroke="#8a442f" stroke-width="2"/>
        <path d="M-35 25L0-4 35 25" fill="#ffdf9e"/><path d="M-35-20L0 10 35-20" stroke="#e8a664" stroke-width="2" fill="#fff9de"/>
        <circle cy="7" r="8" fill="#b33a34"/><path fill="#ffb146" d="M-4 10Q-4 2 4 3Q4 10-4 10"/>
      </g>`:''}
    </g>`;
  }
  function grove(i){
    return `<path fill="#85b659" d="M0 198Q430 147 800 181V260H0Z"/>
      <path fill="#c4d961" d="M331 185Q519 152 752 185Q625 180 497 206Z"/>
      <path fill="#328364" d="M0 179Q329 183 450 213T800 187V260H0Z"/>
      <g transform="translate(${i? -124 : 0} 0)">
        <path fill="#4b3031" d="M365 193Q484 163 462 96Q458 73 366 53L329 0H461L498 56L537 0H684L633 49Q550 57 544 110Q539 168 632 188L550 182L579 205L480 181L412 208L448 178Z"/>
        <path fill="#985033" d="M419 187Q513 124 463 67L405 26L463 34L502 87Q511 54 574 29L637 22Q546 49 536 95T572 177L524 154L541 187L494 161Z"/>
        <path fill="#d17e3d" d="M482 165Q525 148 517 108T571 49Q525 78 531 103T527 147L544 166L521 152L497 175L506 153Z"/>
        <path fill="none" stroke="#603433" stroke-width="4" stroke-linecap="round" d="M467 162Q502 139 481 85M504 135Q505 109 488 85M512 77Q522 58 553 50"/>
        <path fill="#ffb342" d="M542 86Q547 53 613 35Q549 62 544 103T588 175Q520 150 542 86"/>
        ${repeat(3,k=>`<g fill="${['#43994f','#197364','#115353'][k]}">${repeat(10,j=>`<circle cx="${267+j*49+k*8}" cy="${-21*k+Math.sin(j*2.8+k)*16-20}" r="${52+j*23%36}"/>`)}</g>`)}
        ${repeat(9,j=>`<path stroke="#246755" stroke-width="3" fill="none" d="M${307+j*48} 17q13 ${48+j*31%93} 31 0"/>`)}
        ${leaves(461,182,.65,'#17594c')}${leaves(555,181,.44,'#276146')}
      </g>
      ${i?chair(563,185,1.26,true):chair(606,177,.98,false)}
      ${i?'':`<g fill="#fff8c2" stroke="#ad6527" stroke-width="1.5" paint-order="stroke">
        <path transform="translate(596 84) rotate(-12)" d="M0 0v-25l25-3v23a7 5 0 1 1-4-4v-12L4-19V1a7 5 0 1 1-4-5Z"/>
        <path transform="translate(658 104) rotate(14)" d="M0 0v-26q15 5 10 15l-6-5V1a7 5 0 1 1-4-5Z"/>
      </g>`}
      ${repeat(29,j=>`<circle fill="#fff9a2" cx="${311+j*89%448}" cy="${55+j*53%159}" r="${1+j%3*.65}"/>`)}
      ${repeat(3,j=>`<path fill="#fffac7" transform="translate(${[568,691,423][j]} ${[97,61,119][j]})" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10"/>`)}`;
  }
  function bowl(x,y,s){
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cy="1" rx="50" ry="6" fill="#352037" opacity=".55"/>
      <path d="M-48-39Q-41 2 0 2T48-39Z" fill="#a34c2c" stroke="#4f2931" stroke-width="3"/>
      <path d="M-45-36Q-24-2 22-7Q43-17 46-38Z" fill="#ef9543"/>
      <ellipse rx="47" ry="11" cy="-39" fill="#883824" stroke="#ffc96b" stroke-width="5"/>
      <path d="M-39-21Q0-6 39-21" fill="none" stroke="#803529" stroke-width="3"/>
    </g>`;
  }
  function room(night,id){
    return `<path fill="#34273b" fill-rule="evenodd" d="M0 0H800V260H0ZM414 164V96a131 88 0 0 1 262 0v68Z"/>
      <path d="M403 165V96a142 99 0 0 1 284 0v69M546 7v147M412 75h265" stroke="#713f40" stroke-width="10" fill="none"/>
      <path fill="#874039" d="M0 174L343 144H677L800 190V260H0Z"/>
      <path fill="#c96b36" d="M337 178L439 138H644L704 178Z"/>
      <path fill="#6a3534" stroke="#34273b" stroke-width="5" d="M337 178H704V260H337Z"/>
      <path stroke="#b85c31" stroke-width="4" d="M343 202H698M343 236H698"/>
      <path stroke="#402938" stroke-width="22" d="M397 180V260M646 180V260"/>
      <path stroke="#dd903f" stroke-width="13" d="M397 180V260M646 180V260"/>
      <rect x="503" y="185" width="38" height="36" rx="5" fill="#ee9d41" stroke="#35293a" stroke-width="4"/>
      <path stroke="#412a32" stroke-width="6" stroke-linecap="round" d="M522 199v9"/>
      ${night?`<circle cx="592" cy="123" r="126" fill="url(#${id}-glow)"/>
        <path fill="#ffad36" d="M591 126Q563 120 592 76Q617 116 591 126"/><path fill="#fffcbd" d="M592 126Q578 116 593 94Q605 118 592 126"/>
        <path d="M553 121H630Q615 167 569 145Z" fill="#872f2a" stroke="#45243a" stroke-width="3"/>
        <path stroke="#ffda70" stroke-width="5" stroke-linecap="round" d="M552 121h78"/>
        ${bowl(469,166,1.08)}`:`${bowl(474,154,1)}${bowl(593,159,1.15)}`}
      <path fill="#482335" d="M685 0q-10 134 115 167V0ZM399 0Q381 139 310 167V0Z"/>
      <path fill="#9e4142" d="M686 0q27 116 114 128V0ZM399 0Q358 104 310 111V0Z"/>
      <path fill="#d05b43" d="M707 0q25 81 93 114V0Z"/>`;
  }
  function gate(){
    return `<path fill="#91b35c" d="M0 168Q611 127 800 164V260H0Z"/>
      <path fill="#ffca75" d="M585 157Q674 154 642 173T720 260H338Q400 218 548 183T585 157"/>
      ${[0,1].map(j=>`<g transform="translate(${j?697:399} 0)">
        <path fill="#683834" d="M-18 210V37H18V210Z"/><path fill="#b35b32" d="M-6 210V37H12V210Z"/>
        <path fill="#ffc954" d="M-18 68H18V77H-18ZM-18 162H18V171H-18Z"/>
      </g>`).join('')}
      <path fill="#673937" d="M342 27Q547-20 752 27L732 62Q547 24 361 62Z"/>
      <path fill="#de7135" d="M326 38Q551-60 774 38L752 40Q546-6 348 40Z"/>
      <path stroke="#f7ad4d" stroke-width="4" d="M363 48Q549 12 730 48" fill="none"/>
      <ellipse cx="553" cy="206" rx="104" ry="10" fill="#a95839" opacity=".6"/>
      <path fill="#78372e" stroke="#40293b" stroke-width="5" d="M493 99H617V177H493Z"/>
      <path fill="#ffc665" d="M499 99H610V144H499Z"/><path fill="#40293b" d="M514 106H595V146H514Z"/>
      <path fill="#de5740" d="M480 103Q480 66 555 66T629 103Z"/>
      <path fill="#fff3b8" d="M505 103Q505 66 555 66Q529 68 529 103ZM579 103Q579 70 555 66Q604 66 604 103Z"/>
      <path stroke="#ffce62" stroke-width="6" d="M480 103H629M489 151H622M489 168H622"/>
      ${[503,604].map(x=>`<g transform="translate(${x} 181)"><circle r="23" fill="#e6a043" stroke="#422836" stroke-width="7"/><path stroke="#713433" stroke-width="4" d="M0-21V21M-21 0H21M-14-14L14 14M-14 14L14-14"/><circle r="6" fill="#472632"/></g>`).join('')}`;
  }
  function landscape(i){
    const [,accent,sky,haze,hills,woods]=scenes[i], id='serdel-'+i;
    return `<svg viewBox="0 0 800 260" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="${id}-sky" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".63" stop-color="${haze}"/></linearGradient>
        <radialGradient id="${id}-glow"><stop stop-color="#fff2a3"/><stop offset="1" stop-color="#ffb72d" stop-opacity="0"/></radialGradient>
      </defs>
      <path fill="url(#${id}-sky)" d="M0 0H800V260H0Z"/>
      <circle cx="${i===3?482:i===0?708:613}" cy="${i===3?49:i===0?88:81}" r="${i===3?18:i===0?25:38}" fill="#fff6c3"/>
      ${i===3?repeat(45,k=>`<circle cx="${411+k*57%256}" cy="${k*29%108}" r="1.3" fill="#fffac4"/>`):''}
      <path fill="${hills}" d="M0 139L360 77L434 129L505 80L590 139L709 60L800 106V260H0Z"/>
      <path fill="${woods}" d="M0 108Q322 70 528 143Q635 115 800 93V260H0Z"/>
      ${repeat(50,k=>`<path fill="${woods}" transform="translate(${280+k*11} ${139+Math.sin(k)*9})" d="M0 0l10-${15+k*17%43}L20 0Z"/>`)}
      ${i<2?grove(i):i===4?gate():room(i===3,id)}
      <path fill="#103b41" d="M0 194Q351 160 479 260H0ZM800 170Q737 175 608 260H800Z"/>
      ${[286,353,719,786].map((x,j)=>leaves(x,249,j%2?1.38:1,j%2?'#0a474d':'#146159')).join('')}
      <path fill="#0c2938" d="M0 194Q335 161 538 260H0ZM800 213Q680 210 613 260H800Z"/>
      ${[338,405,689,765].map((x,j)=>leaves(x,270,j%2?.72:1.1,j%2?'#206568':'#174e59')).join('')}
      ${repeat(15,j=>`<circle cx="${(j<8?331:694)+j*63%91}" cy="${212+j*17%44}" r="${2+j%4}" fill="${j%2?'#f76843':accent}"/>`)}
    </svg>`;
  }
  const people = {
    T:["Tavi","#ffca4d","#85412d","#143954","M8 25Q1 17 7 12Q6 5 14 5Q19-1 25 3Q33-1 37 6Q47 8 43 16L41 26L36 17Q25 20 15 16Z"],
    L:["Luma","#91d7eb","#713525","#ed6553","M8 31Q-1 7 18 6C13-4 36-4 33 6Q49 9 42 33L36 21Q27 15 24 11Q20 19 13 21Z"],
    S:["Sela","#91d4ad","#884634","#247166","M6 30Q-2 13 13 6Q16-2 27 2Q45 0 45 21L42 32L37 18Q28 18 19 12L11 21Z"],
    C:["Little girl","#ffb8ac","#9b5031","#ffce3c","M10 24Q4 11 17 8Q37 0 41 22L27 14L23 19L20 15Z"],
    P:["Luma’s parent","#cea8ec","#663124","#785482","M8 27Q1 7 21 4Q41 0 44 21L41 27L36 17Q21 23 15 16Z"]
  };
  function portrait(key){
    const [name,bg,skin,shirt,hair]=people[key], color=key==="S"?"#e5e5d8":"#122938";
    return `<div class="story-voice"><svg aria-hidden="true" viewBox="0 0 50 50">
      <circle cx="25" cy="25" r="25" fill="${bg}"/>
      <path fill="${shirt}" d="M5 50q3-13 20-13t20 13"/>
      <rect x="10" y="9" width="30" height="32" rx="15" fill="${skin}"/>
      <path d="${hair}" fill="${color}"/>
      ${key==='C'?'<g fill="#122938"><circle cx="9" cy="12" r="8"/><circle cx="41" cy="12" r="8"/></g>':''}
      ${key==='L'?'<path d="M9 19v23M41 19v23" stroke="#122938" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 4"/>':''}
      <path stroke="#132637" stroke-width="3" stroke-linecap="round" d="M18 26v1m14-1v1"/>
      <path d="M20 33q5 4 10 0" fill="none" stroke="#ffe7c8" stroke-width="2"/>
    </svg>${name}</div>`;
  }
  return {scenes,landscape,portrait};
})();
