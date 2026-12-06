"""v1.2 wizard checks: sectioned Basic setup for every preset, no duplicate fields, progress, summaries, start; theme contrast report."""
import asyncio, json, sys, os, re
from playwright.async_api import async_playwright
html = sys.argv[1]
PRESETS = ['blank','cultivation','hunter_gate','tower_climbing','isekai','medieval','scifi','murim','wuxia','post_apocalyptic','grimdark','urban_fantasy']
CONTRAST = """()=>{const lum=c=>{const [r,g,b]=c.match(/[\\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)});return .2126*r+.7152*g+.0722*b};
 const bgOf=el=>{while(el){const c=getComputedStyle(el).backgroundColor;const m=c.match(/[\\d.]+/g);if(m&&(m.length<4||+m[3]>.9))return c;el=el.parentElement}return 'rgb(0,0,0)'};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const out={};for(const [k,sel] of [['title','.uw-sec-title'],['summary','.uw-sec-sum'],['label','.uw-field > label']]){const el=document.querySelector(sel);if(el)out[k]=+ratio(getComputedStyle(el).color,bgOf(el)).toFixed(2)}return out}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []; R = {'presets': {}}
        async def fresh(old=None):   # a brand-new browser context = clean storage
            if old: await old.context.close()
            pg = await (await b.new_context(viewport={'width':390,'height':900})).new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
            await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(700); return pg
        pg = None
        bad = []
        for pid in PRESETS:
            pg = await fresh(pg)
            await pg.get_by_text('ADVANCED', exact=True).click(); await pg.wait_for_timeout(120)
            await pg.locator('select').first.select_option(value=pid); await pg.wait_for_timeout(200)
            await pg.get_by_text('BASIC', exact=True).click(); await pg.wait_for_timeout(300)
            secs = await pg.locator('.uw-sec').count()
            cap0 = await pg.locator('.uw-progress .m').inner_text()
            n_naming = await pg.locator('#app label', has_text=re.compile(r'^Naming Convention$', re.I)).count()
            n_arch = await pg.locator('#app label', has_text=re.compile(r'^Personality / Archetype$', re.I)).count()
            await pg.locator('.uw-sec[data-sec="identity"] input').first.fill('Test Hero'); await pg.wait_for_timeout(100)
            summ = await pg.locator('.uw-sec[data-sec="identity"] .uw-sec-sum').text_content()
            await pg.get_by_text('Expand all').click(); await pg.wait_for_timeout(150); cap1 = await pg.locator('.uw-progress .m').inner_text()
            opened = await pg.locator('.uw-sec.open').count()
            await pg.get_by_text('Collapse all').click(); await pg.wait_for_timeout(100); closed = await pg.locator('.uw-sec.open').count()
            await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1200)
            r = await pg.evaluate("({name: window.app.state.char && window.app.state.char.name, world: window.app.state.worldConfig && window.app.state.worldConfig.id})")
            ok = secs == 5 and cap0.startswith('1/5') and n_naming == 1 and n_arch == 1 and 'Test Hero' in summ and cap1.startswith('5/5') and opened == 5 and closed == 0 and r['name'] == 'Test Hero' and r['world'] == pid
            R['presets'][pid] = 'ok' if ok else {'secs': secs, 'cap0': cap0, 'naming': n_naming, 'arch': n_arch, 'summ': summ, 'cap1': cap1, 'opened': opened, 'closed': closed, 'r': r}
            if not ok: bad.append(pid)
            if pid == 'cultivation': pass
        # screenshots + theme contrast (cultivation)
        pg = await fresh(pg); await pg.get_by_text('ADVANCED', exact=True).click(); await pg.locator('select').first.select_option(value='cultivation'); await pg.get_by_text('BASIC', exact=True).click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path='/home/claude/v11b/wiz_collapsed.png')
        await pg.get_by_text('Expand all').click(); await pg.wait_for_timeout(200); await pg.screenshot(path='/home/claude/v11b/wiz_open.png', full_page=True)
        themes = sorted(set(re.findall(r'data-theme="([a-z0-9-]+)"', open(html, encoding='utf-8').read())))
        R['themes'] = {}
        for t in themes:
            await pg.evaluate("t=>document.documentElement.setAttribute('data-theme',t)", t); await pg.wait_for_timeout(80)
            R['themes'][t] = await pg.evaluate(CONTRAST)
        R['bad_presets'] = bad; R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
