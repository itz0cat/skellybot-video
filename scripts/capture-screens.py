# Captures the REAL app UI and download page. Run from video-render/ next to ../app-ui and ../website.
import json, os
from playwright.sync_api import sync_playwright
root = os.path.abspath('..'); out = 'public/screens'; rects = {}
with sync_playwright() as p:
    br = p.chromium.launch()
    pg = br.new_page(viewport={'width': 390, 'height': 774}, device_scale_factor=3, is_mobile=True, has_touch=True)
    def shot(n): pg.wait_for_timeout(700); pg.screenshot(path=f'{out}/{n}.png', animations='disabled')
    def rect(n, sel):
        b = pg.locator(sel).first.bounding_box(); rects[n] = [round(b['x']+b['width']/2), round(b['y']+b['height']/2)]
    pg.goto(f'file://{root}/website/download/index.html'); shot('download'); rect('download', '#hero-primary')
    pg.goto(f'file://{root}/app-ui/index.html'); pg.wait_for_timeout(800)
    pg.evaluate("for(const i of ['splash','quick'])document.getElementById(i)?.remove()")
    shot('bots'); rect('licenseTab', '[data-tab=license]')
    pg.evaluate("switchTab('license',document.querySelector('[data-tab=license]'));licenseState={valid:false,reason:'Inactive'};renderLicense()")
    shot('license'); rect('trial', 'button:has-text("Free 7-Day Trial")')
    pg.evaluate("document.getElementById('tosModal').classList.add('open')")
    shot('tos'); rect('agree', '#tosAgreeCheck'); rect('accept', 'button:has-text("Accept & Continue")')
    pg.evaluate("document.getElementById('tosAgreeCheck').checked=true"); shot('tos-checked')
    pg.evaluate("document.getElementById('tosModal').classList.remove('open');licenseState={valid:true,owner:'DemoUser',tier:'TRIAL',expiresAt:Date.now()+7*864e5,hwid:'DEMO'};renderLicense()")
    shot('active')
    br.close()
json.dump(rects, open('src/videos/skellybot-tutorial/rects.json', 'w'))
print(rects)
