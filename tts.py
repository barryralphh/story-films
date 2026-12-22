import json,sys,re,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
story=json.load(open(sys.argv[1])); k=Kokoro(sys.argv[2],sys.argv[3])
FPS=30; SR=24000; audio=[]; shots=[]
for s in story['shots']:
    a,sr=k.create(s['line'],voice=story['voice'],speed=story['speed'],lang='en-us'); assert sr==SR
    frames=int(np.ceil((len(a)/SR+0.35)*FPS)); n=frames*SR//FPS
    buf=np.zeros(n,np.float32); buf[int(.1*SR):int(.1*SR)+len(a)]=a[:n-int(.1*SR)]
    audio.append(buf)
    words=s['line'].split(); w=[len(re.sub(r'\W','',x))+2+(5 if x[-1] in '.?!' else 2 if x[-1]==',' else 0) for x in words]
    t=.1; out=[]
    for x,c in zip(words,w):
        d=len(a)/SR*c/sum(w); out.append([re.sub(r'[.,?!]','',x),round(t,3),round(t+d,3)]); t+=d
    shots.append({'id':s['id'],'frames':frames,'words':out})
full=np.concatenate(audio)
# soft music bed + clock tick
m=np.zeros_like(full); beat=int(SR*.5); notes=[220,277,330,277,196,247,294,247]
for i in range(len(full)//beat):
    t=np.arange(beat)/SR; st=i*beat
    m[st:st+beat]+=.035*np.sin(2*np.pi*notes[i%8]*t)*np.exp(-t*7)
    tick=np.random.RandomState(i).randn(300)*np.exp(-np.arange(300)/50); m[st:st+300]+=.02*tick
full=np.clip(full*.95+m,-1,1)
sf.write('out/audio.wav',full,SR)
json.dump({'fps':FPS,'shots':shots},open('out/timeline.json','w'))
print(len(full)/SR,'seconds',sum(x['frames'] for x in shots),'frames')
