// A single player per game keeps rapid answers from talking over the next card.
window.createGameVoice = function createGameVoice() {
  const base=(window.CELAN_AUDIO_BASE || '../audio').replace(/\/+$/, '');
  let player, version=0, reading=false;
  function stop() {
    version++;
    reading=false;
    if(player){
      player.onended=player.onerror=null;
      player.pause();
    }
  }
  function play(paths, prompt=false) {
    stop();
    const token=version;
    reading=prompt;
    let index=0;
    function advance() {
      if(token!==version)return;
      const path=paths[index++];
      if(!path){stop();return;}
      const step=index;
      const next=()=>{if(step===index && token===version)advance();};
      try {
        player??=new Audio();
        player.src=base+'/'+path;
        player.onended=player.onerror=next;
        player.play().catch(next);
      } catch { next(); }
    }
    advance();
  }
  const celan=w=>window.CELAN_AUDIO_CATALOG?.headwords[w.word.toLowerCase()]?.path;
  const english=w=>'games/english/'+encodeURIComponent(w.id)+'.mp3';
  return {
    stop,
    get reading(){return reading;},
    pronounce(w){play([celan(w)]);},
    prompt(w){play([english(w)],true);},
    pair(w,shown){play([celan(w),english(shown)].filter(Boolean),true);}
  };
};
