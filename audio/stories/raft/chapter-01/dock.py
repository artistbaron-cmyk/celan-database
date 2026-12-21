"""Create the optional quiet canal loop locally. No recorded samples."""
import math, random, wave, array
random.seed(41)
rate=22050
seconds=20
samples=[0.]*(rate*seconds)
tau=math.tau
low=high=0
for i in range(len(samples)):
    t=i/rate
    n=random.uniform(-1,1)
    low+=.08*(n-low)
    high+=.4*(n-high)
    swell=.45+.3*math.sin(tau*.3*t)+.14*math.cos(tau*.55*t)
    samples[i]=swell*(.23*low+.025*high)
def sound(at,length,hz,slide,vol,vibrato=0):
    phase=0
    for i in range(int(rate*length)):
        t=i/rate
        phase+=tau*(hz+slide*t/length+vibrato*math.sin(tau*12*t))/rate
        samples[int(at*rate)+i]+=vol*math.sin(phase)*math.sin(math.pi*t/length)**2
for _ in range(140):
    sound(random.uniform(.05,19.6),random.uniform(.05,.27),random.uniform(170,480),random.uniform(30,180),random.uniform(.004,.027))
for start in (2.3,12.7,16.2):
    sound(start,.27,1660,640,.027,68)
    sound(start+.33,.19,2210,-490,.02,70)
for start in (5.4,14.6):
    for k in range(1,5):
        sound(start,.68,145*k,43*k,.027/k,9*k)
for i in range(rate//2):
    f=i/(rate//2)
    samples[i]*=f
    samples[-1-i]*=f
with wave.open("dock.wav","wb") as out:
    out.setparams((1,2,rate,0,'NONE',''))
    out.writeframes(array.array('h',(round(x*32767) for x in samples)).tobytes())
