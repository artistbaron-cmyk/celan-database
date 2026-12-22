import audioop, wave, subprocess, json, hashlib
from pathlib import Path
base=Path('../../../audio/stories/raft/chapter-01')
takes=json.loads((base/'manifest.json').read_text())['takes']
review={t['id']:t for t in json.loads(Path('review.json').read_text())['takes']}
rate=44100
for language in ['celan']:
 mix=bytearray()
 cues={}
 prev=None
 for original in takes:
  key=original['id']
  if not key.startswith(language):continue
  t=review.get(key,original)
  assert t['text']==original['text']
  path=(Path('.') if t['role']=='Dalen' else Path('../pacing') if key in review else base)/(key+'.mp3')
  if key in review and 'file' in t: path=Path(t['file'])
  assert hashlib.sha256(path.read_bytes()).hexdigest()==t['sha256']
  pcm=subprocess.check_output(['../pacing/decode',str(path)])
  assert abs(len(pcm)/(rate*2)-t['duration'])<0.15
  # Detect speech in 10ms windows and retain quiet consonants on both sides.
  levels=[audioop.rms(pcm[i:i+882],2) for i in range(0,len(pcm),882)]
  active=[i for i,v in enumerate(levels) if v>max(45,max(levels)*.009)]
  start=max(0,active[0]-6)
  end=min(len(levels),active[-1]+10)
  part=pcm[start*882:end*882]
  if prev:
   different=prev['id'].split('-')[1]!=key.split('-')[1]
   attribution=lambda x:x['role']=='narrator' and x['text'].startswith('tha-aen ')
   gap=38 if different else 17 if attribution(prev) or attribution(t) else 25 if prev['role']==t['role'] else 21
   mix.extend(bytes(882*max(0,gap-tail-(active[0]-start))))
  cues[key]=round(len(mix)/(rate*2),4)
  mix.extend(part)
  tail=end-active[-1]-1
  prev=t
  print(key,start*10,(len(levels)-end)*10,round(cues[key],2))
 with wave.open(language+'-revised.wav','wb') as f:
  f.setparams((1,2,rate,0,'NONE','not compressed'))
  f.writeframes(mix)
 Path(language+'-revised.json').write_text(json.dumps(cues,indent=2))
 print(language,'duration',len(mix)/(rate*2))
with wave.open('ending.wav','wb') as f:
 f.setparams((1,2,rate,0,'NONE','not compressed'))
 f.writeframes(mix[round(cues['celan-8-1']*rate)*2:])
