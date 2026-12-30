import numpy as np,json,subprocess,wave,re
from fazer import cenas,LET
SR=48000; rot=open('roteiro.js').read()
def nota(f,d,tipo='pluck',v=.2):
    t=np.arange(int(SR*d))/SR
    if tipo=='pluck': return v*np.exp(-t*5)*(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(6*np.pi*f*t))
    if tipo=='pad': e=np.minimum(1,t/.5)*np.minimum(1,(d-t)/.6); return v*e*(np.sin(2*np.pi*f*t)+np.sin(2*np.pi*f*1.004*t))/2
    if tipo=='baixo': return v*np.exp(-t*2.2)*np.sin(2*np.pi*f*t)
def por(b,x,t):
    i=int(t*SR); x=x[:max(0,len(b)-i)]; b[i:i+len(x)]+=x
M=lambda n:440*2**((n-69)/12)
AC=dict(verdade=(118,[[62,66,69],[67,71,74],[69,73,76],[62,66,69]]),quemsou=(96,[[57,60,64],[62,65,69],[64,68,71],[57,60,64]]),jerico=(126,[[57,60,64],[65,69,72],[60,64,67],[67,71,74]]),desenha=(120,[[60,64,67],[67,71,74],[57,60,64],[65,69,72]]),arca=(112,[[60,64,67],[65,69,72],[67,71,74],[60,64,67]]),leilao=(116,[[60,64,67],[57,60,64],[65,69,72],[67,71,74]]),impostor=(104,[[57,60,64],[65,69,72],[62,65,69],[64,68,71]]),cidade=(88,[[62,65,69],[58,62,65],[65,69,72],[60,64,67]]))
rng=np.random.default_rng(3)
def pop(): t=np.arange(int(SR*.12))/SR; return .16*np.exp(-t*32)*np.sin(2*np.pi*(520+2600*t)*t)
def sopro(): n=int(SR*.35); x=np.convolve(rng.normal(0,1,n),np.ones(14)/14,'same'); return .12*x*np.sin(np.pi*np.arange(n)/n)**2
for g in LET:
    C=cenas(g); tot=C[-1]['total']; N=int(tot*SR); voz=np.zeros(N); fx=np.zeros(N); mus=np.zeros(N)
    bl=rot[rot.index(f' {g}: {{'):]; 
    for c in C:
        w=wave.open(f"voz/{c['id']}.wav"); x=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(float)/32768; x=x if w.getnchannels()==1 else x[::2]; por(voz,x,c['ini']+.3)
        if c['i']: por(fx,sopro(),c['ini']-.12)
        ln=next(l for l in bl.split('\n') if f'"{c["id"]}"' in l); m=re.search(r'(?:notas|papeis): (\[\[.*?\]\])[, ]*[}\]]?',ln)
        if m:
            for a in re.findall(r'\[(\.?\d*\.?\d+), "',m.group(1)): por(fx,pop(),c['ini']+.3+float(a)*c['fala'])
    bpm,ch=AC[g]; b=60/bpm; t=0; k=0
    while t<tot:
        a=ch[k%4]
        for n in a: por(mus,nota(M(n),b*4.3,'pad',.05),t)
        for q in range(8): por(mus,nota(M(a[[0,1,2,1][q%4]]+12),.7,'pluck',.07 if q%2 else .1),t+q*b/2)
        for q in(0,2): por(mus,nota(M(a[0]-24),.9,'baixo',.2),t+q*b)
        t+=b*4; k+=1
    e=np.convolve(np.abs(voz),np.ones(9600)/9600,'same'); duck=1-.62*np.minimum(1,e/.03); fim=np.minimum(1,(tot-np.arange(N)/SR)/1.6)
    y=voz+fx*.8+mus*duck*.75*fim; y=np.tanh(y*1.02); w=wave.open(f'som-{g}.wav','w'); w.setparams((1,2,SR,N,'NONE','')); w.writeframes((np.clip(y,-1,1)*32000).astype(np.int16).tobytes()); print(g,round(tot,1))
