from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
src=open('/home/claude/plat/ic.py').read(); exec(src[src.index('def icones'):src.index("if __name__")])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); x=b.new_page(viewport=dict(width=1024,height=1024)); x.set_content('''<body style="margin:0"><svg width="1024" height="1024" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="#0d1b3e"/><circle cx="880" cy="120" r="270" fill="#152b63"/><circle cx="120" cy="930" r="230" fill="#152b63"/><g fill="#2f5bff"><rect x="232" y="520" width="130" height="240" rx="34"/><rect x="447" y="400" width="130" height="360" rx="34" fill="#5f82ff"/><rect x="662" y="270" width="130" height="490" rx="34" fill="#ffd21f"/></g><path d="M300 300l60 52 70-104 70 104 60-52-18 128H318z" fill="#ffd21f" stroke="#0d1b3e" stroke-width="0" transform="translate(-133 -20)"/></svg>'''); x.screenshot(path='/tmp/adm.png'); b.close()
icones(Image.open('/tmp/adm.png').convert('RGB'),'/home/claude/rmd-jogos.github.io/admin/icones/')
