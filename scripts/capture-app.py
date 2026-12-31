# Captures the real app UI (../app-ui) for the trial steps.
from playwright.sync_api import sync_playwright
import os, json
app = os.path.abspath(os.environ.get('APP_UI', '../app-ui/index.html'))
rects = {}
with sync_playwright() as p:
    br = p.chromium.launch(); pg = br.new_page(viewport={'width':360,'height':764}, device_scale_factor=2)
    pg.goto('file://' + app); pg.wait_for_timeout(800)
    pg.evaluate("for(const i of ['splash','quick']){const e=document.getElementById(i);e&&e.remove()}")
    def shot(n):
        pg.wait_for_timeout(450); pg.screenshot(path=f'public/screens/{n}.png')
    def rect(n, sel):
        b = pg.locator(sel).first.bounding_box(); rects[n] = [b['x']+b['width']/2, b['y']+b['height']/2]
    shot('bots'); rect('navLicense', '[data-tab=license]')
    pg.evaluate("switchTab('license',document.querySelector('[data-tab=license]'));licenseState={valid:false};renderLicense()")
    shot('license'); rect('trial', 'text=Free 7-Day Trial')
    pg.evaluate("document.getElementById('tosModal').classList.add('open')")
    shot('tos'); rect('agree', '#tosAgreeCheck'); rect('accept', 'text=Accept & Continue')
    pg.evaluate("document.getElementById('tosAgreeCheck').checked=true"); shot('tos-on')
    pg.evaluate("document.getElementById('tosModal').classList.remove('open');licenseState={valid:true,tier:'TRIAL',owner:'Trial user',hwid:'demo',expiresAt:Date.now()+7*864e5};renderLicense()")
    shot('active'); br.close()
json.dump(rects, open('src/videos/skellybot-tutorial/rects.json','w'))
