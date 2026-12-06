"""v1.2 unlimited cheat: 4-page text kept in full, budgeted prompt (relevance rules), summary layer, condense, editor, save/load/undo/export/import."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]; bodies = []; mode = {'condense': 'CONDENSED: the ring remembers everything.'}
FULL = '\n'.join(f'ZEPHYR-{i}: the ring remembers the old oath, the bargain and its price.' for i in range(400))   # ~4 pages
DESC = ' '.join(f'DESC-LONG-{i} the ability reshapes fate.' for i in range(150))                                   # ~5000 chars
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':390,'height':900}, accept_downloads=True); pg = await ctx.new_page(); errs = []; R = {}
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        async def handler(route):
            body = route.request.post_data or ''; bodies.append(body)
            txt = mode['condense'] if 'condense an RPG' in body else 'Time passes.'
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content": txt}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(900)
        await pg.locator('.uw-sec[data-sec="cheat"] .uw-sec-head').click(); await pg.wait_for_timeout(150)
        await pg.locator('.cheat-card input[type=checkbox]').check(); await pg.wait_for_timeout(200)
        await pg.locator('.cheat-card input[type=text], .cheat-card input:not([type])').nth(2).fill('Grandpa Ring')
        await pg.locator('.cheat-card textarea[placeholder^="Describe the ability"]').fill(DESC)
        await pg.locator('.cheat-card textarea[placeholder^="Optional. Write anything"]').fill(FULL)
        R['token_line'] = (await pg.locator('.cheat-card .m', has_text='Always sent').inner_text())[:140]
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1300)
        c = await pg.evaluate('window.app.state.char.cheat'); R['stored'] = {'full_len': len(c['full']), 'full_expected': len(FULL), 'full_end_kept': c['full'].endswith('ZEPHYR-399: the ring remembers the old oath, the bargain and its price.'), 'desc_len': len(c['description']), 'desc_expected': len(DESC)}
        # local turns to move past the early-turn window
        await pg.evaluate("window.app.cfg={...window.app.cfg,slotAutosave:false,autoDossier:false}")
        for i in range(4):
            await pg.locator('textarea').first.fill(f'I wander {i}'); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(350)
        R['turn_no'] = await pg.evaluate('window.app.state.n')
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false};}")
        async def ask(text): bodies.clear(); await pg.evaluate("t=>window.app.play(t)", text); await pg.wait_for_timeout(700); return '\n'.join(bodies)
        a = await ask('I walk to the market'); R['neutral'] = {'has_name': 'Grandpa Ring' in a, 'has_full': 'ZEPHYR-' in a}
        a = await ask('I speak to the ring'); R['mention'] = {'has_first': 'ZEPHYR-0:' in a, 'has_last': 'ZEPHYR-399' in a}
        for _ in range(2): await ask('I rest by the road')   # push the mention out of the scan window
        await ask('I look at clouds'); await ask('I count coins'); await ask('I buy bread')
        a = await ask('I climb the hill'); R['neutral_again'] = {'has_full': 'ZEPHYR-' in a}
        await pg.evaluate("window.app.cfg.cheatAlwaysFull=true"); a = await ask('I sit down'); R['always_full'] = 'ZEPHYR-' in a
        await pg.evaluate("()=>{window.app.cfg.cheatAlwaysFull=false;window.app.state.char.cheat.summary='SHORT-SUMMARY-X';}")
        for _ in range(5): await ask('I stand up')
        a = await ask('I look about'); R['summary_layer'] = {'has_summary': 'Summary: SHORT-SUMMARY-X' in a, 'long_desc_in_neutral': 'DESC-LONG-' in a}
        # condense via AI
        await pg.evaluate("window.app.state.char.cheat.summary=''"); await pg.evaluate("window.app.condenseCheat()"); await pg.wait_for_timeout(600)
        R['condensed'] = await pg.evaluate('window.app.state.char.cheat.summary')
        # editor form holds the full text; 60k chars accepted
        asyncio.ensure_future(pg.evaluate("window.app.editCheat()")); await pg.wait_for_timeout(500)
        ta = pg.locator('.uwe-modal-field', has_text='Full details').locator('textarea')
        R['editor_full_len'] = len(await ta.input_value())
        big = '\n'.join(f'BIG-{i} ' + 'x' * 55 for i in range(1000))
        await ta.fill(big); await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(600)
        R['big_saved'] = [len(big), await pg.evaluate('window.app.state.char.cheat.full.length')]
        # survive save slot, undo, export/import
        n_full = await pg.evaluate('window.app.state.char.cheat.full.length')
        await pg.evaluate("window.app.saveSlot(null,'T')"); await pg.wait_for_timeout(300)
        await pg.evaluate("window.app.state.char.cheat.full='changed'"); await pg.evaluate("(async()=>{const P=window.app.profiles;const pr=P.list.find(x=>x.id===P.active);await window.app.loadSlot(pr.slots.find(s=>s.name==='T').id)})()"); await pg.wait_for_timeout(500)
        R['after_load'] = [n_full, await pg.evaluate('window.app.state.char.cheat.full.length')]
        await pg.evaluate("window.app.tab='Story';window.app.paint()"); await pg.evaluate("window.app.cfg.model=''")
        await pg.locator('textarea').first.fill('I test undo'); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(500)
        await pg.locator('.turn-you .you-actions button[aria-label="Undo"]').last.click(); await pg.wait_for_timeout(700)
        R['after_undo'] = [n_full, await pg.evaluate('window.app.state.char.cheat.full.length')]
        async with pg.expect_download() as dl: await pg.evaluate('window.app.exportJSON()')
        data = json.load(open(await (await dl.value).path())); R['export_len'] = len(data['state']['char']['cheat']['full'])
        await pg.evaluate("window.app.state.char.cheat.full='x'")
        await pg.evaluate("t=>window.app.importJSON(new File([t],'s.json'))", json.dumps(data)); await pg.wait_for_timeout(700)
        R['after_import'] = [n_full, await pg.evaluate('window.app.state.char.cheat.full.length')]
        R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
