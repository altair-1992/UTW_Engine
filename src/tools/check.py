"""Smoke + signature check. Usage: python3 tools/check.py <built.html> save|compare <sig.json>"""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html, mode, sigp = sys.argv[1], sys.argv[2], sys.argv[3]
REPLY = 'You step into the hall.\n```patch\n{"minutes": 7, "xpDelta": 4, "nextChoices": ["Ask","Leave"],}\n```'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width':390,'height':800})
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: '+str(e)[:200]))
        pg.on('console', lambda m: errs.append('console: '+m.text[:200]) if m.type=='error' else None)
        async def handler(route):
            u = route.request.url
            body = {"data":[{"id":"m1"}]} if u.endswith('/models') else {"choices":[{"message":{"content":REPLY}}]}
            await route.fulfill(status=200, content_type='application/json', body=json.dumps(body))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1200)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1200)
        log = {}
        ta = pg.locator('textarea').first
        for s in ['I greet the innkeeper', 'I meditate for two hours']:
            await ta.fill(s); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(500)
        log['local_turns'] = (await pg.inner_text('#app')).split('\n')[0]
        # every tab and every subtab pill
        pills = 0
        for tab in ['Story','Status','Atlas','World','Codex','Archive']:
            await pg.locator('button', has_text=tab).last.click(); await pg.wait_for_timeout(250)
            n = await pg.locator('.subtab-pill').count()
            for i in range(n):
                await pg.locator('.subtab-pill').nth(i).click(); await pg.wait_for_timeout(120); pills += 1
        log['tabs_pills_clicked'] = pills
        await pg.locator('button', has_text='Story').last.click()
        # settings popup and its subtabs
        await pg.get_by_text('⚙️ Settings').first.click(); await pg.wait_for_timeout(400)
        n = await pg.locator('#pop .subtab-pill').count()
        for i in range(n):
            await pg.locator('#pop .subtab-pill').nth(i).click(); await pg.wait_for_timeout(120)
        log['settings_pills'] = n
        await pg.evaluate("document.querySelector('#pop').hidden=true; document.querySelector('#pop').innerHTML=''")
        # AI path through play + regenerate
        r = await pg.evaluate('''async () => {
          const a = window.app; a.cfg = {...a.cfg, prov:'openai', url:'https://mock.test/v1', key:'k', model:'m', streaming:false};
          const t0 = a.state.t, n0 = a.state.n; await a.play('I enter the hall');
          const out = {play_dt: a.state.t - t0, play_dn: a.state.n - n0};
          await a.redoLastTurn(); out.redo_dn = a.state.n - n0;
          out.models = await a.fetchAvailableModels('openai','https://mock.test/v1','k');
          const sig = {}; for (const k of Object.keys(a).sort()) {
            const v = a[k]; if (typeof v === 'function') { let h=0; const s=v.toString(); for (let i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))|0; sig[k]='fn:'+s.length+':'+h; } else sig[k]=typeof v; }
          out.sig = sig; return out; }''')
        sig = r.pop('sig'); log.update(r)
        await pg.wait_for_timeout(300)
        log['errors'] = errs
        print(json.dumps(log))
        if mode == 'save': json.dump(sig, open(sigp,'w'), indent=0); print('saved', len(sig), 'members')
        else:
            base = json.load(open(sigp))
            diff = {k:(base.get(k), sig.get(k)) for k in set(base)|set(sig) if base.get(k)!=sig.get(k)}
            print('MEMBERS_IDENTICAL' if not diff else 'MEMBER_DIFF '+json.dumps(diff)[:600], len(sig), 'members')
        await b.close()
asyncio.run(main())
