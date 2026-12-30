import json,re,base64,subprocess,glob,os
D='/home/claude/estudo-estatistico/arca/voz/'; V='/home/claude/video/voz/'
F=json.load(open('/home/claude/arca/falas.json')); dur=lambda o:float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout); falas=json.load(open('/home/claude/video/falas.json'))
for f in glob.glob('/tmp/claude-tool-results/*/*.txt'):
    if os.path.getmtime(f)<__import__('time').time()-3600: continue
    d=open(f).read()
    if '\\"som\\"' not in d: continue
    m=re.search(r'<untrusted-data-[^>]+>\n(\[.*\])\n</untrusted',json.loads(d).get('result') or '',re.S)
    for x in json.loads(m.group(1)) if m else []:
        i=x['id']
        if i not in F: continue
        v=i[0]=='v'; o=V+'A'+i[1:]+'.wav' if v else D+i+'.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(x['taxa']),'-ac','1','-i','-','-af','silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.15:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5','-ar','48000' if v else '24000',*([] if v else ['-b:a','64k']),o],input=base64.b64decode(x['som']),check=True)
        if v: falas['A'+i[1:]]=dict(texto=F[i],fala=dur(o))
json.dump(falas,open('/home/claude/video/falas.json','w'),ensure_ascii=False)
l=sorted(os.path.basename(p) for p in glob.glob(D+'*.mp3')); json.dump(l,open(D+'lista.json','w')); print(len(l),round(sum(os.path.getsize(D+p) for p in l)/1e6,2),'MB')
print('faltam',[k for k in F if (k[0]!='v' and k+'.mp3' not in l) or (k[0]=='v' and 'A'+k[1:] not in falas)])
# ritmo estranho = letras por segundo fora do comum
for k,t in F.items():
    s=falas['A'+k[1:]]['fala'] if k[0]=='v' else dur(D+k+'.mp3'); r=len(t)/s
    if r<8.5 or r>22 or k[0]=='v': print(k,round(s,1),round(r,1),t[:60])
