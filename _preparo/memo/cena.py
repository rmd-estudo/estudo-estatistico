src=open('t.py').read(); i=src.index("    for g in JS:"); src=src[:i]+"""    for g,w,h in (('feira',390,844),('feira',844,390),('caminho',390,844),('caminho',844,390)):
        for nv in ('1','6'):
            x=pg(g,w,h); x.evaluate("window.__para=1"); x.evaluate("n=>localStorage.setItem('rmdmemo_'+document.body.dataset.jogo+'_nivel',n)",nv); x.click('#bsolo'); 
            if g=='caminho': x.evaluate('__v.vel(4)'); x.wait_for_function('__v.livre()'); x.evaluate('__v.vel(1)'); x.wait_for_timeout(2500)
            else: x.wait_for_timeout(6500)
            x.screenshot(path=f'/tmp/c-{g}-{w}-{nv}.png'); x.context.close()
    print(E[:3]); b.close()
"""
exec(compile(src,'c','exec'))
