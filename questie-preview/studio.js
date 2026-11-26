// Native runtime provided by OpenRive (MIT). No backend or voice API credentials.
const $=id=>document.getElementById(id);
const reactions=['ready','thinking','listening','favorite','pricedrop','newhome','traveling','arrived','achievement','guide','lookout','ponder','speaking'];
const mouths=['rest','MBP','AI','E','OU','FV','THL','teeth'];
for(const [id,values] of [['reaction',reactions],['mouth',mouths]])values.forEach((s,i)=>$(id).add(new Option(s,String(i))));
let player=null,epoch=0,speechEpoch=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,raf=0,objectURL=null;
const audio=$('speech');
const report=s=>$('status').textContent=s;
const set=(k,v)=>player?.setProperty(k,'number',v);
function resetSpeech(){set('mouthShape',0);set('emotion',Number($('reaction').value));}
function stop(){speechEpoch++;window.speechSynthesis?.cancel();audio.pause();cancelAnimationFrame(raf);resetSpeech();}
async function load(){
  const token=++epoch;stop();player?.dispose();player=null;
  const selected=$('character').value;
  if(!['questie-pin','questie-geo'].includes(selected))return;
  $('download').href='./'+selected+'/'+selected+'.riv'; report('Loading native Rive…');
  try{
    const mod=await import('./'+selected+'/index.js');
    if(token!==epoch)return;
    const p=await mod.createPlayer({canvas:$('guide'),stateMachine:'Guide',paused});
    if(token!==epoch){p.dispose();return;}
    player=p;
    const names=p.properties().map(x=>x.name);
    if(!['mouthShape','emotion','lookX','lookY'].every(k=>names.includes(k))){p.dispose();player=null;throw Error('Native property contract missing');}
    set('emotion',Number($('reaction').value));set('mouthShape',Number($('mouth').value));
    report('Native Rive loaded: '+selected+' · four verified runtime properties');
  }catch(e){if(token===epoch)report('Native preview failed: '+e.message);}
}
$('character').onchange=load;
$('reaction').onchange=()=>{stop();set('emotion',Number($('reaction').value));};
$('mouth').onchange=()=>{stop();set('mouthShape',Number($('mouth').value));};
$('pause').textContent=paused?'Resume motion':'Pause motion';
$('pause').onclick=()=>{paused=!paused;paused?player?.pause():player?.play();$('pause').textContent=paused?'Resume motion':'Pause motion';};
$('guide').addEventListener('pointermove',e=>{const b=e.currentTarget.getBoundingClientRect();const q=v=>v<.37?1:v>.63?2:0;set('lookX',q((e.clientX-b.left)/b.width));set('lookY',q((e.clientY-b.top)/b.height));});
$('guide').addEventListener('pointerleave',()=>{set('lookX',0);set('lookY',0);});
$('stop').onclick=stop;
$('speak').onclick=()=>{
  stop();if(!player)return;if(!window.speechSynthesis){report('Browser speech is unavailable. Use a timed audio file.');return;}
  const token=++speechEpoch, text=$('line').value, u=new SpeechSynthesisUtterance(text);
  u.rate=.9;u.pitch=1.12;
  const shape=ch=>/[mbp]/i.test(ch)?1:/[ou]/i.test(ch)?4:/[fv]/i.test(ch)?5:/[ei]/i.test(ch)?3:/[a]/i.test(ch)?2:6;
  let started=0,offset=0;
  function tick(t){if(token!==speechEpoch)return;if(!started)started=t;const i=Math.min(text.length-1,offset+Math.floor((t-started)/95));set('mouthShape',shape(text[i]||''));raf=requestAnimationFrame(tick);}
  u.onstart=()=>{if(token!==speechEpoch)return;set('emotion',12);raf=requestAnimationFrame(tick);};
  u.onboundary=e=>{offset=e.charIndex;started=performance.now();};
  u.onend=()=>{if(token===speechEpoch){cancelAnimationFrame(raf);resetSpeech();}};
  u.onerror=()=>{if(token===speechEpoch){cancelAnimationFrame(raf);resetSpeech();report('Browser speech could not play.');}};
  window.speechSynthesis.speak(u);
};
$('timed').onclick=async()=>{
  stop();const token=++speechEpoch;
  try{
    if(!player)throw Error('Load a character first');
    const f=$('audio').files[0],j=$('cues').files[0];
    if(!f||!j||f.size>30*1024*1024||j.size>1024*1024)throw Error('Choose audio under 30 MB and cue JSON under 1 MB');
    const cues=JSON.parse(await j.text());
    if(token!==speechEpoch)return;
    if(!Array.isArray(cues)||!cues.length||cues.length>20000||cues.some((c,i)=>!Number.isFinite(c?.time)||c.time<0||(i&&c.time<cues[i-1].time)||!Number.isInteger(c.mouthShape)||c.mouthShape<0||c.mouthShape>7))throw Error('Invalid ordered cue array');
    if(objectURL)URL.revokeObjectURL(objectURL);objectURL=URL.createObjectURL(f);audio.src=objectURL;
    await audio.play();if(token!==speechEpoch){audio.pause();return;}
    set('emotion',12);
    function tick(){if(token!==speechEpoch)return;if(audio.ended){resetSpeech();return;}let l=0,r=cues.length;while(l<r){const m=(l+r)>>1;if(cues[m].time<=audio.currentTime)l=m+1;else r=m;}set('mouthShape',audio.paused?0:l?cues[l-1].mouthShape:0);raf=requestAnimationFrame(tick);}
    raf=requestAnimationFrame(tick);
  }catch(e){if(token===speechEpoch){resetSpeech();report(e.message);}}
};
window.addEventListener('pagehide',()=>{++epoch;stop();player?.dispose();player=null;if(objectURL)URL.revokeObjectURL(objectURL);});
load();
