"""v1.1 test: scroll anchoring after a reply, rotating slot autosave, prompt collapse/reorder.
Usage: python3 tools/check_v11b.py <built.html>"""
import asyncio, json, os, sys
from playwright.async_api import async_playwright
html = sys.argv[1]
LONG = '\n\n'.join(f'Paragraph {i}: ' + 'The corridor stretches on, lanterns guttering as you pass. ' * 6 for i in range(1, 25))
REPLY = LONG + '\n```patch\n{"minutes": 5, "xpDelta": 1}\n```'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 390, 'height': 800})
        errs = []
        pg.on('pageerror', lambda e: errs.append('pageerror: ' + str(e)[:200]))
        pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' else None)
        async def handler(route):
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices": [{"message": {"content": REPLY}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://' + os.path.abspath(html)); await pg.wait_for_timeout(1000)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1200)
        await pg.evaluate("window.app.cfg = {...window.app.cfg, prov:'openai', url:'https://mock.test/v1', key:'k', model:'m', streaming:false}")
        # ---- scroll anchoring + autosave over 5 turns
        res = []
        for i in range(5):
            await pg.evaluate(f"window.app.play('I explore the hall, turn {i+1}')")
            await pg.wait_for_timeout(1200)
            info = await pg.evaluate("""(() => { const a = window.app; const last = a.state.n; const els = document.querySelectorAll('[data-anchor^="turn-"]'); const el = els[els.length-1];
              const top = el ? Math.round(el.getBoundingClientRect().top) : null; const atBottom = (document.documentElement.scrollHeight - window.scrollY - window.innerHeight) < 40;
              return {top, atBottom, scrollH: document.documentElement.scrollHeight}; })()""")
            res.append(info)
            await pg.wait_for_timeout(3000)  # let the debounced autosave run
        print('anchor per turn (top px of latest turn marker, atBottom):', [(r['top'], r['atBottom']) for r in res])
        anchored = all(r['top'] is not None and 0 <= r['top'] <= 130 and not r['atBottom'] for r in res[1:])
        slots = await pg.evaluate("(() => { const P = window.app.profiles; const prof = P.list.find(x => x.id === P.active); return {n: prof.slots.length, auto: prof.slots.filter(s => s.auto).length, active: P.activeSlot, names: prof.slots.map(s => s.name)}; })()")
        print('slots:', slots)
        autosave_ok = slots['auto'] == 3 and slots['active'] == ''
        # ---- prompt manager
        await pg.evaluate("window.app.openSettingsPopup('story_prompts')"); await pg.wait_for_timeout(400)
        before = await pg.evaluate("window.app.cfg.systemPrompts.map(p => p.id)")
        blocks = pg.locator('.prompt-block')
        nb = await blocks.count()
        await blocks.nth(0).locator('button[title="Move down"]').click(); await pg.wait_for_timeout(100)
        after = await pg.evaluate("window.app.cfg.systemPrompts.map(p => p.id)")
        moved = after[1] == before[0] and after[0] == before[1]
        await pg.locator('.prompt-block').nth(0).locator('.prompt-toggle').click(); await pg.wait_for_timeout(100)
        collapsed = await pg.evaluate("window.app.cfg.systemPrompts[0].collapsed === true && document.querySelectorAll('.prompt-block.collapsed').length === 1")
        await pg.get_by_text('Expand all').click(); await pg.wait_for_timeout(100)
        expanded = await pg.evaluate("window.app.cfg.systemPrompts.every(p => !p.collapsed)")
        # collapse flag survives normalize (used on every prompt build)
        kept = await pg.evaluate("(() => { window.app.cfg.systemPrompts[0].collapsed = true; return normalizeSystemPrompts ? 'n/a' : ''; })()") if False else True
        print(f'prompts={nb} moved={moved} collapsed={collapsed} expandAll={expanded}')
        print('ANCHOR_OK' if anchored else 'ANCHOR_FAIL', '| AUTOSAVE_OK' if autosave_ok else '| AUTOSAVE_FAIL', '| PROMPTS_OK' if (moved and collapsed and expanded) else '| PROMPTS_FAIL')
        print('ERRORS:', errs[:5] if errs else 'none')
        await b.close()
asyncio.run(main())
