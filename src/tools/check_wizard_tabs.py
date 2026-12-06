"""v1.2a: Advanced steps (progress, back/next, sticky Start) and the AI tab (sections, error path) on shared components; no repeated genre headings."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); R = {'advanced': {}, 'ai': {}}; errs = []; bad = []
        async def fresh():
            pg = await (await b.new_context(viewport={'width':390,'height':900})).new_page()
            pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
            async def h(route): await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content":"this is not json"}}]}))
            await pg.route('https://mock.test/**', h)
            await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(700); return pg
        for pid in ['cultivation', 'scifi', 'grimdark', 'hunter_gate']:
            pg = await fresh()
            await pg.get_by_text('ADVANCED', exact=True).click(); await pg.locator('select').first.select_option(value=pid); await pg.wait_for_timeout(250)
            n = await pg.locator('#app .subtab-pill').count()
            cap = lambda: pg.locator('.uw-card .uw-progress .m').first.inner_text()
            ok = (await cap()).startswith(f'1/{n}')
            visited = 1
            while await pg.locator('.uw-nav button', has_text='Next').count():
                await pg.locator('.uw-nav button', has_text='Next').click(); await pg.wait_for_timeout(200); visited += 1
                ok = ok and (await cap()).startswith(f'{visited}/{n}')
            last_ok = visited == n and await pg.locator('.uw-nav button', has_text='Back').count() == 1
            await pg.locator('.uw-nav button', has_text='Back').click(); await pg.wait_for_timeout(150)
            back_ok = (await cap()).startswith(f'{n - 1}/{n}')
            await pg.locator('.uw-nav button', has_text='Start Campaign').click(); await pg.wait_for_timeout(1200)
            r = await pg.evaluate("window.app.state.worldConfig && window.app.state.worldConfig.id")
            good = ok and last_ok and back_ok and r == pid
            R['advanced'][pid] = 'ok' if good else {'steps': n, 'prog_ok': ok, 'last_ok': last_ok, 'back_ok': back_ok, 'world': r}
            if not good: bad.append('adv:' + pid)
            await pg.context.close()
        # AI tab + genre heading tidy
        pg = await fresh()
        await pg.get_by_text('LET AI BUILD IT', exact=True).click(); await pg.wait_for_timeout(300)
        R['ai']['sections'] = await pg.locator('.uw-sec').count(); R['ai']['caption0'] = await pg.locator('.uw-progress .m').first.inner_text()
        for sid in ['ai-tone', 'ai-options']: await pg.locator(f'.uw-sec[data-sec="{sid}"] .uw-sec-head').click(); await pg.wait_for_timeout(100)
        R['ai']['caption1'] = await pg.locator('.uw-progress .m').first.inner_text()
        await pg.locator('.uw-sec[data-sec="ai-outline"] .uw-sec-body button').first.click(); await pg.wait_for_timeout(150)
        R['ai']['outline_summary'] = (await pg.locator('.uw-sec[data-sec="ai-outline"] .uw-sec-sum').text_content())[:40]
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false};}")
        await pg.locator('.uw-actionbar button', has_text='Generate').click(); await pg.wait_for_timeout(1200)
        R['ai']['error_popup'] = (await pg.locator('#toast.err').inner_text())[:60] if await pg.locator('#toast.err').count() else None
        R['ai']['button_restored'] = await pg.locator('.uw-actionbar button', has_text='Generate').count() == 1 and await pg.locator('.uw-actionbar button', has_text='Generate').is_enabled()
        R['ai']['still_on_wizard'] = await pg.locator('.uw-sec').count() == 3
        await pg.context.close()
        pg = await fresh()
        await pg.get_by_text('ADVANCED', exact=True).click(); await pg.locator('select').first.select_option(value='cultivation'); await pg.get_by_text('BASIC', exact=True).click(); await pg.wait_for_timeout(250)
        await pg.get_by_text('Expand all').click(); await pg.wait_for_timeout(150)
        R['visible_kickers_in_genre_section'] = await pg.evaluate("[...document.querySelectorAll('.uw-sec[data-sec=genre] .hdr-kicker')].filter(e=>e.offsetParent!==null).length")
        R['bad'] = bad; R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
