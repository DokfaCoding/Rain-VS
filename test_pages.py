"""Run from Rain-VS with an old Git ref and the paired Tracker artifact directory."""
import json,os,sys,subprocess,tempfile,threading,shutil
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright
class Static(SimpleHTTPRequestHandler):
    def do_GET(self):
        del self.headers["If-Modified-Since"]
        super().do_GET()
    def log_message(self,*a): pass
    def end_headers(self):
        self.send_header('Cache-Control','no-cache')
        super().end_headers()
with tempfile.TemporaryDirectory() as temp, sync_playwright() as pw:
    root=Path(temp)
    app=root/'Rain-VS'
    app.mkdir()
    shutil.copytree(sys.argv[2],root/'Last-War-Progress-Tracker')
    def old():
        for name in ['index.html','sw.js','manifest.webmanifest','icon-192.svg','icon-512.svg']:
            (app/name).write_bytes(subprocess.check_output(['git','show',sys.argv[1]+':'+name]))
    old()
    server=ThreadingHTTPServer(('127.0.0.1',0),lambda *a:Static(*a,directory=temp))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    base=f'http://127.0.0.1:{server.server_port}/Rain-VS/'
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1'])
    c=b.new_context(viewport={'width':390,'height':844},is_mobile=True)
    t=c.new_page()
    t.set_default_timeout(9000)
    errors=[]
    t.on('pageerror',lambda e:errors.append(str(e)))
    t.on('console',lambda m:errors.append('CSP') if 'violates the following' in m.text else None)
    t.goto(base)
    t.evaluate('navigator.serviceWorker.ready')
    t.click('#auto')
    def snap():
        return t.evaluate("[calc(),JSON.parse(localStorage.getItem('rain_vs_project_v2'))]")
    expected=snap()
    def update(version):
        t.evaluate('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)')
        for _ in range(100):
            if t.evaluate("v=>caches.has('rain-vs-app-'+v)",version) and t.evaluate("navigator.serviceWorker.ready.then(r=>!r.installing&&!r.waiting)"):return
            t.wait_for_timeout(80)
        raise AssertionError(t.evaluate('caches.keys()'))
    subprocess.run([sys.executable,'package_pages.py',str(root/'build')],check=True)
    shutil.copytree(root/'build',app,dirs_exist_ok=True)
    update('v2')
    t.reload()
    assert snap()==expected
    t.click('#auto')
    assert snap()==expected and t.locator('.match').count()==32
    sample=expected[1].copy()
    sample['teams']=['Team '+str(i) for i in range(16)]
    sample['teams'][sample['tracked']]='A <B> & "C"'
    def load(d):
        t.set_input_files('#fileInput',dict(name='sample.json',mimeType='application/json',buffer=json.dumps(d).encode()))
    load(sample)
    t.get_by_text('A <B> & "C"',exact=True).first.wait_for()
    assert snap()==[expected[0],sample]
    assert 'A <B>' in t.inner_text('#status')
    # Reverse the first result, then follow one alliance through all four weeks.
    first=expected[0][0][0]
    t.locator('.match[data-w="0"][data-m="0"] .team').nth(1-first['pick']).click()
    changed=snap()[0]
    assert changed[0][0]['winner']==first['loser']
    assert changed[1][0]['a']['id']==first['loser']['id']
    assert all(changed[w]!=expected[0][w] for w in range(1,4))
    tracked=sample['tracked']
    for w,win in enumerate([True,False,True,False]):
        week=snap()[0][w]
        match_index,match=next((i,m) for i,m in enumerate(week) if tracked in (m['a']['id'],m['b']['id']))
        pick=int((match['a']['id']==tracked)!=win)
        t.locator(f'.match[data-w="{w}"][data-m="{match_index}"] .team').nth(pick).click()
    assert '2 victoires / 4' in t.inner_text('#status') and 'Maintien atteint' in t.inner_text('#status')
    assert t.inner_text('#route').count('(W)')==t.inner_text('#route').count('(L)')==2
    scenario=snap()
    sample=scenario[1]
    t.reload()
    assert snap()==scenario and 'Maintien atteint' in t.inner_text('#status')
    print('PASS changed winner, downstream bracket, Diamond W-L-W-L and reload',flush=True)
    t.click('#settings')
    t.fill('[data-name="0"]','One & Two')
    t.click('#apply')
    sample['teams'][0]='One & Two'
    with t.expect_download() as dl:t.click('#save')
    assert json.loads(dl.value.path().read_text())==sample
    t.once('dialog',lambda d:d.accept())
    load(dict(sample,power=[]))
    t.wait_for_timeout(150)
    assert snap()[1]==sample
    t.goto(base+'heroes/')
    t.wait_for_selector('#view',state='attached')
    assert t.evaluate('typeof brOCRWorker')=='function'
    digits=t.evaluate('''async()=>{
        const worker=await brOCRWorker(),c=document.createElement('canvas');
        c.width=480;c.height=120;
        const ctx=c.getContext('2d');
        ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);
        ctx.fillStyle='black';ctx.font='bold 72px sans-serif';ctx.fillText('12345678',32,85);
        await worker.setParameters({tessedit_char_whitelist:'0123456789',tessedit_pageseg_mode:7});
        return (await worker.recognize(c)).data.text.trim();
    }''')
    assert digits=='12345678',digits
    print('PASS heroes/ synthetic OCR',digits,flush=True)
    t.goto(base)
    c.set_offline(True)
    t.reload()
    assert snap()[1]==sample
    c.set_offline(False)
    # Restore ordinary synthetic values before testing the old renderer.
    t.click('#settings')
    t.fill('[data-name="'+str(sample['tracked'])+'"]','Test')
    t.click('#apply')
    final=snap()
    old()
    update('v1')
    c.set_offline(True)
    t.reload()
    assert snap()==final and not errors,errors
    print('PASS Rain-VS 32 matches, upgrade, JSON, names, legacy worker, offline and rollback')
    b.close()
    server.shutdown()
