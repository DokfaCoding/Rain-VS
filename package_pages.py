'''Run with a fresh output directory. Only listed runtime files are shipped.'''
from pathlib import Path
import sys, shutil, re, hashlib, base64
ROOT=Path(__file__).resolve().parent
FILES='''heroes/i18n.js
heroes/index.html
heroes/inventory.js
heroes/portraits.js
heroes/strategy.js
heroes/wall-example.svg
heroes/wall-scan.js
icon-192.svg
icon-512.svg
index.html
manifest.webmanifest
sw.js'''.splitlines()

def protect(path):
    html=(ROOT/path).read_text()
    scripts=re.findall(r'<script>(.*?)</script>',html,re.S)
    assert scripts
    hashes=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'" for s in scripts)
    policy="default-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'; manifest-src 'self'; style-src 'unsafe-inline'; worker-src 'self'; script-src "
    if 'heroes/index.html' in FILES and path=='index.html':
        policy+=hashes+"; img-src 'self' data:; connect-src 'self'"
    else:
        policy+="'self' "+hashes+"; img-src 'self' data: blob: https://cdn.lastwar-guide.org https://lastwargame.online; connect-src 'self' blob: https://rkxitpawkrvswktkcmgo.supabase.co/rest/v1/ocr_contributions"
    marker='<meta charset="utf-8">'
    html=re.sub(r'<meta http-equiv="Content-Security-Policy" content="[^"]*"><meta name="referrer" content="no-referrer">','',html,count=1)
    assert marker in html
    return html.replace(marker,marker+'<meta http-equiv="Content-Security-Policy" content="'+policy+'"><meta name="referrer" content="no-referrer">',1)

if __name__=='__main__':
    for name in FILES:
        src=ROOT/name
        if not src.is_file() or src.is_symlink() or src.resolve()!=src:
            raise SystemExit(name)
        if name in ('index.html','heroes/index.html'):
            checked=protect(name)
            if sys.argv[1]=='--refresh-csp':
                src.write_text(checked)
            elif checked!=src.read_text():
                raise SystemExit('Refresh and review CSP hashes first')
    if sys.argv[1]!='--refresh-csp':
        out=Path(sys.argv[1])
        out.mkdir(exist_ok=False)
        for name in FILES:
            (out/name).parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(ROOT/name,out/name)
