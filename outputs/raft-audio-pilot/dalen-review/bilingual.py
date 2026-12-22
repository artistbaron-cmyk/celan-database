import wave,json
from pathlib import Path
mix=bytearray()
times={}
for lang,src in [('celan','celan-revised'),('english','../pacing/english')]:
 with wave.open(src+'.wav') as f:
  assert f.getparams()[:3]==(1,2,44100)
  pcm=f.readframes(f.getnframes())
 cues=list(json.loads(Path(src+'.json').read_text()).items())
 for n,(key,start) in enumerate(cues):
  end=cues[n+1][1] if n+1<len(cues) else len(pcm)/88200
  if key.endswith('-1') and int(key.split('-')[1])>1: assert start>0
  times[key]=pcm[round(start*44100)*2:round(end*44100)*2]
offsets={}
for i in range(1,9):
 for lang in ['celan','english']:
  if mix:mix.extend(bytes(882*22))
  for key,part in times.items():
   if key.startswith(f'{lang}-{i}-'):
    offsets[key]=round(len(mix)/88200,4)
    mix.extend(part)
assert len(offsets)==53
Path('both.json').write_text(json.dumps(offsets,indent=2))
with wave.open('both.wav','wb') as f:
 f.setparams((1,2,44100,0,'NONE','not compressed'))
 f.writeframes(mix)
