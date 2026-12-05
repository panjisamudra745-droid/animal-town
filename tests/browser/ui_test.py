"""Headless-Chromium UI tests (Playwright for Python). Run: python3 tests/browser/ui_test.py
Needs: pip install playwright && playwright install chromium. Serves the project on a local port."""
import sys, os, threading, http.server, socketserver, json
from playwright.sync_api import sync_playwright
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a,**k): super().__init__(*a,directory=ROOT,**k)
    def log_message(s,*a): pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.TCPServer(('127.0.0.1',0),Q); PORT=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
fails=0
def ok(c,n):
    global fails; print(('PASS: ' if c else 'FAIL: ')+n); fails+= (not c)
def run(b, W=1100, H=700, mobile=False):
    ctx=b.new_context(viewport={'width':W,'height':H},has_touch=mobile,is_mobile=mobile); pg=ctx.new_page(); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    return ctx,pg,errs
with sync_playwright() as p:
    b=p.chromium.launch(); ctx,pg,errs=run(b)
    pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_selector('#playBtn')
    pg.fill('#nameInput','Tester'); pg.click('#playBtn'); pg.wait_for_timeout(300)
    ok(pg.is_hidden('#loginScreen'),'startup: login screen tertutup, game berjalan')
    # every toolbar panel opens and closes
    names=pg.eval_on_selector_all('[data-panel]','e=>e.map(x=>x.dataset.panel)')
    for n in names:
        if n=='home': continue
        pg.evaluate(f"__animalTown.openPanel('{n}')"); pg.wait_for_timeout(60)
        ok(pg.locator('.game-panel').count()==1,f'panel "{n}" terbuka'); pg.keyboard.press('Escape'); pg.wait_for_timeout(30)
    ok(not errs, 'tidak ada error JS saat membuka semua panel '+(str(errs[:2]) if errs else ''))
    # character studio live preview
    pg.evaluate("__animalTown.openPanel('character')"); pg.wait_for_timeout(150)
    h1=pg.evaluate("(()=>{const c=document.getElementById('charPreview');return c.getContext('2d').getImageData(0,0,160,160).data.join('').length+ '|'+[...c.getContext('2d').getImageData(70,60,20,20).data].join(',')})()")
    pg.select_option('#editCharacterSpecies','dragon'); pg.fill('#editCharacterColor','#336699') if False else pg.evaluate("(()=>{const i=document.getElementById('editCharacterColor');i.value='#336699';i.dispatchEvent(new Event('input'))})()"); pg.wait_for_timeout(200)
    h2=pg.evaluate("(()=>{const c=document.getElementById('charPreview');return c.getContext('2d').getImageData(0,0,160,160).data.join('').length+ '|'+[...c.getContext('2d').getImageData(70,60,20,20).data].join(',')})()")
    ok(h1!=h2,'Character Studio: pratinjau langsung berubah saat spesies/warna diganti')
    ok(pg.evaluate("__animalTown.player.species")!='dragon','pratinjau tidak mengubah karakter sebelum disimpan')
    pg.click('[data-save-character]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("__animalTown.player.species")=='dragon' and pg.evaluate("__animalTown.player.color")=='#336699','simpan penampilan menerapkan ke karakter')
    pg.keyboard.press('Escape')
    # home: enter, buy, place by pointer, move, store, persistence
    pg.evaluate("__animalTown.coins=500"); pg.evaluate("__animalTown.openPanel('home')"); pg.wait_for_timeout(80)
    pg.click('[data-home-go]'); pg.wait_for_timeout(200)
    ok(pg.evaluate("__animalTown.homeCtl.active")==True and pg.inner_text('#zoneLabel')=='RUMAHKU','masuk rumah: mode interior aktif & label RUMAHKU')
    pg.evaluate("__animalTown.openPanel('home')"); pg.click('[data-fbuy=chest]'); pg.click('[data-fbuy=furnace]'); pg.wait_for_timeout(50)
    ok(pg.evaluate("__animalTown.coins")==500-40-80,'beli chest & tungku memotong koin')
    pg.click('[data-fplace=chest]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("__animalTown.homeCtl.pending")=='chest' and pg.is_hidden('.game-panel'),'tombol Pasang masuk mode penempatan')
    def cell_xy(gx,gy): return pg.evaluate(f"(()=>{{const l=__animalTown.homeCtl.lay;return [l.ox+({gx}*40+20)*l.s,l.oy+({gy}*40+20)*l.s]}})()")
    x,y=cell_xy(10,5); pg.mouse.click(x,y); pg.wait_for_timeout(80)
    ok(any(i['type']=='chest' and i['gx']==10 and i['gy']==5 for i in pg.evaluate("__animalTown.home.items")),'ketuk lantai menaruh chest di sel yang diketuk')
    x,y=cell_xy(1,1); pg.evaluate("__animalTown.homeCtl.startPlace('furnace')"); pg.mouse.click(x,y); pg.wait_for_timeout(60)
    ok(pg.evaluate("__animalTown.home.items.filter(i=>i.type==='furnace').length")==0,'penempatan di tempat terisi ditolak')
    x,y=cell_xy(10,2); pg.mouse.click(x,y); pg.wait_for_timeout(60)
    ok(pg.evaluate("__animalTown.home.items.some(i=>i.type==='furnace'&&i.gx===10&&i.gy===2)"),'furnace ditaruh di sel valid')
    # select + move via bar
    pg.evaluate("__animalTown.homeCtl.edit=true;__animalTown.homeCtl.refresh()"); x,y=cell_xy(10,5); pg.mouse.click(x,y); pg.wait_for_timeout(50)
    ok(pg.evaluate("!!__animalTown.homeCtl.selected"),'mode edit: ketuk furnitur memilihnya')
    pg.click('[data-hb=move]'); x,y=cell_xy(9,5); pg.mouse.click(x,y); pg.wait_for_timeout(60)
    ok(pg.evaluate("__animalTown.home.items.some(i=>i.type==='chest'&&i.gx===9&&i.gy===5)"),'pindah chest ke sel baru')
    x,y=cell_xy(9,5); pg.mouse.click(x,y); pg.wait_for_timeout(40); pg.click('[data-hb=store]'); pg.wait_for_timeout(50)
    ok(not pg.evaluate("__animalTown.home.items.some(i=>i.type==='chest')") and pg.evaluate("__animalTown.home.owned.chest")==1,'simpan chest kembali ke stok')
    pg.evaluate("__animalTown.homeCtl.edit=false;__animalTown.homeCtl.cancel()"); pg.evaluate("__animalTown.homeCtl.startPlace('chest');__animalTown.homeCtl.cursor={gx:9,gy:5};__animalTown.homeCtl.confirm()")
    # collision in interior: walk into the bed
    pg.evaluate("(()=>{const c=__animalTown.homeCtl;c.cancel();c.edit=false;c.pos={x:160,y:70}})()")
    pg.evaluate("(()=>{const c=__animalTown.homeCtl;for(let i=0;i<30;i++)c.update(-1,0)})()")
    px=pg.evaluate("__animalTown.homeCtl.pos.x"); ok(px>=88,f'collision interior: tidak menembus tempat tidur (x={px:.0f})')
    # chest interaction through real panel + transfer
    pg.evaluate("__animalTown.addItem('wood',5)")
    cu=pg.evaluate("__animalTown.home.items.find(i=>i.type==='chest').uid"); pg.evaluate(f"__animalTown.homeCtl.activeUid={cu};__animalTown.openPanel('chest')"); pg.click('[data-cda=wood]'); pg.wait_for_timeout(50)
    ok(pg.evaluate("__animalTown.item('wood').qty")==0 and pg.evaluate("__animalTown.home.items.find(i=>i.type==='chest').state.chest[0].qty")==5,'panel chest: simpan semua kayu')
    pg.click('[data-cw1=wood]'); pg.wait_for_timeout(50); ok(pg.evaluate("__animalTown.item('wood').qty")==1,'panel chest: ambil 1 kayu')
    # furnace via panel
    fu=pg.evaluate("__animalTown.home.items.find(i=>i.type==='furnace').uid"); pg.evaluate("__animalTown.addItem('ore',1)"); pg.evaluate(f"__animalTown.homeCtl.activeUid={fu};__animalTown.openPanel('furnace')"); pg.click('[data-fstart]'); pg.wait_for_timeout(80)
    ok('Melebur' in pg.inner_text('#furnaceStatus'),'panel tungku: peleburan dimulai (UI)')
    pg.evaluate("__animalTown.homeCtl.g.home.items.find(i=>i.type==='furnace').state.job.left=0"); pg.evaluate("__animalTown.openPanel('furnace')"); pg.click('[data-fcollect]'); pg.wait_for_timeout(50)
    ok(pg.evaluate("__animalTown.item('crystal_bar').qty")==1,'panel tungku: ambil batang kristal')
    # lamp / bed / sit
    pg.keyboard.press('Escape')
    pg.evaluate("(()=>{const g=__animalTown,h=g.home;h.owned.lamp=1;const c=g.homeCtl;c.startPlace('lamp');c.cursor={gx:4,gy:1};c.confirm();c.cancel()})()")
    pg.evaluate("(()=>{const c=__animalTown.homeCtl;c.edit=false;c.pos={x:4*40+20,y:2*40+16};c.interact()})()")
    ok(pg.evaluate("__animalTown.home.items.find(i=>i.type==='lamp').state.on")==True,'lampu bisa dinyalakan')
    pg.evaluate("(()=>{const g=__animalTown;g.hour=22;g.day=3;const c=g.homeCtl;const bed=g.home.items.find(i=>i.type==='bed');c.pos={x:bed.gx*40+40,y:bed.gy*40+90};c.interact()})()")
    ok(pg.evaluate("__animalTown.hour")==6 and pg.evaluate("__animalTown.day")==4,'tidur di kasur: pindah ke pagi hari berikutnya')
    # persistence: reload page, state kept
    pg.evaluate("__animalTown.save()"); n_items=pg.evaluate("__animalTown.home.items.length")
    pg.reload(); pg.wait_for_selector('#playBtn'); pg.click('#playBtn'); pg.wait_for_timeout(200)
    ok(pg.evaluate("__animalTown.home.items.length")==n_items,f'layout rumah tersimpan setelah reload ({n_items} furnitur)')
    ok(pg.evaluate("__animalTown.home.items.find(i=>i.type==='lamp').state.on")==True,'state furnitur (lampu) ikut tersimpan')
    ok(pg.evaluate("__animalTown.player.species")=='dragon','penampilan karakter tersimpan setelah reload')
    # exit
    pg.evaluate("__animalTown.homeCtl.goHome()"); pg.wait_for_timeout(50); pg.click('[data-hb=exit]'); pg.wait_for_timeout(100)
    ok(pg.evaluate("__animalTown.homeCtl.active")==False and pg.inner_text('#zoneLabel')!='RUMAHKU','keluar rumah kembali ke dunia')
    ok(not errs,'tidak ada error JS selama seluruh alur rumah '+(str(errs[:3]) if errs else ''))
    # mobile viewport render sanity (screenshot size + room within viewport)
    ctx.close(); ctx,pg,errs=run(b,390,780,True); pg.goto(f'http://127.0.0.1:{PORT}/index.html'); pg.wait_for_selector('#playBtn'); pg.click('#playBtn'); pg.wait_for_timeout(200)
    pg.evaluate("__animalTown.homeCtl.goHome()"); pg.wait_for_timeout(200); lay=pg.evaluate("__animalTown.homeCtl.lay")
    ok(lay['ox']>=0 and lay['ox']+480*lay['s']<=390+1,f"viewport 390px: ruangan muat horizontal (skala {lay['s']:.2f})")
    ok(not errs,'tidak ada error JS di viewport mobile (emulasi)')
    b.close()
srv.shutdown(); print('FAILS:',fails); sys.exit(1 if fails else 0)
