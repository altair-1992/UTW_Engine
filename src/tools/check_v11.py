"""v1.1 test: every preset's creation steps render via the UI, cheat + genre fields flow into state.
Usage: python3 tools/check_v11.py <built.html>"""
import asyncio, os, sys
from playwright.async_api import async_playwright
html = sys.argv[1]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        errs = []
        async def fresh():
            ctx = await b.new_context(viewport={'width': 390, 'height': 900})
            pg = await ctx.new_page()
            pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
            pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
            await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_timeout(900)
            return pg
        pg = await fresh()
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_timeout(1200)
        await pg.get_by_text('ADVANCED', exact=True).click(); await pg.wait_for_timeout(200)
        ids = await pg.evaluate("Array.from(document.querySelector('select').options).map(o => o.value)")
        print('presets in picker:', len(ids))
        fails = 0
        for pid in ids:
            pg = await fresh()
            await pg.get_by_text('ADVANCED', exact=True).click(); await pg.wait_for_timeout(150)
            await pg.locator('select').first.select_option(value=pid); await pg.wait_for_timeout(200)
            pills = pg.locator('.subtab-pill')
            n = await pills.count()
            for i in range(n):
                await pills.nth(i).click(); await pg.wait_for_timeout(70)
            # Identity subtab: cheat card
            await pills.nth(4).click(); await pg.wait_for_timeout(120)
            await pg.locator('.cheat-card input[type=checkbox]').check(); await pg.wait_for_timeout(100)
            tas = pg.locator('.cheat-card textarea'); ntas = await tas.count()
            await pg.locator('.cheat-card input[type=text], .cheat-card input:not([type])').nth(2).fill('Test Gift')  # name field (after type + stage combos)
            await tas.nth(0).fill('Sees weak points')
            genre_extra = await pg.locator('.genre-card').count()
            await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1000)
            r = await pg.evaluate("({cheat: app.state.char && app.state.char.cheat, extras: Object.keys((app.state.char||{}).extras||{}).length, world: app.state.worldConfig.id})")
            ok = bool(r['cheat']) and r['world'] == pid and ntas >= 3
            fails += 0 if ok else 1
            print(f"{pid:18s} ok={ok} cheatName={(r['cheat'] or {}).get('name')!r} extras={r['extras']} genreCards@identity={genre_extra}")
        print('ERRORS:', errs[:5] if errs else 'none', '| FAILS:', fails)
        await b.close()
asyncio.run(main())
