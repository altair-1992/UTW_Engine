"""v1.0b checks: scroll memory + buttons, failed message, in-app dialogs, 10-turn undo, profiles/slots, idle gains."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]; mode = {'v': 'ok'}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(accept_downloads=True) if False else await p.chromium.launch()
        ctx = await b.new_context(viewport={'width':390,'height':800}, accept_downloads=True); pg = await ctx.new_page()
        errs = []; native = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('dialog', lambda d: (native.append(d.type), asyncio.ensure_future(d.dismiss())))
        async def handler(route):
            if mode['v'] == 'err': return await route.fulfill(status=500, content_type='application/json', body='{"error":{"message":"boom"}}')
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content":"Time passes.\n```patch\n{\"minutes\": 7, \"xpDelta\": 40, \"res\": {}}\n```"}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1000)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1000)
        R = {}
        async def act(s):
            await pg.locator('textarea').first.fill(s); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(450)
        for i in range(6): await act(f'I explore the area {i}')          # local engine turns -> long page
        # 1. scroll memory + buttons
        sy = lambda: pg.evaluate('Math.round(window.scrollY)')
        gb = lambda: pg.evaluate('document.documentElement.scrollHeight - window.scrollY - window.innerHeight < 20')
        R['story_starts_at_bottom'] = await gb()
        await pg.evaluate('window.scrollTo(0,300)'); await pg.wait_for_timeout(200); R['y_set'] = await sy()
        for tab in ['Status','Atlas']: await pg.locator('button', has_text=tab).last.click(); await pg.wait_for_timeout(300)
        await pg.locator('button', has_text='Story').last.click(); await pg.wait_for_timeout(500)
        R['y_after_return'] = await sy()
        R['fab'] = await pg.evaluate("[document.querySelector('#scroll-fab .up').classList.contains('show'), document.querySelector('#scroll-fab .down').classList.contains('show')]")
        await pg.evaluate('window.scrollTo(0,document.documentElement.scrollHeight)'); await pg.wait_for_timeout(300)
        R['fab_at_bottom'] = await pg.evaluate("[document.querySelector('#scroll-fab .up').classList.contains('show'), document.querySelector('#scroll-fab .down').classList.contains('show')]")
        # 2. undo icons capped at 10 and stack capped
        for i in range(6): await act(f'I search the ruins {i}')
        R['undo_icons'] = await pg.locator('.turn-you .you-actions button[aria-label="Undo"]').count()
        R['undo_stack'] = await pg.evaluate('window.app.undoStack.length')
        # 3. multi-turn undo with full state revert
        before = await pg.evaluate('({t: window.app.state.t, n: window.app.state.n})')
        await pg.locator('.turn-you .you-actions button[aria-label="Undo"]').nth(-3).click(); await pg.wait_for_timeout(300)
        R['confirm_modal'] = await pg.locator('.uwe-modal-msg').inner_text()
        await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(700)
        after = await pg.evaluate('({t: window.app.state.t, n: window.app.state.n, d: window.app.draft})')
        R['undo3'] = {'n': [before['n'], after['n']], 't_reverted': after['t'] < before['t'], 'draft': after['d'][:22]}
        # 4. failed message stays + retry
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false};}")
        mode['v'] = 'err'; n0 = await pg.evaluate('window.app.state.n'); await act('I open the gate'); await pg.wait_for_timeout(500)
        R['failed_bubble'] = (await pg.locator('.turn-you.failed .turn-you-txt').inner_text()) if await pg.locator('.turn-you.failed').count() else None
        mode['v'] = 'ok'; await pg.locator('.turn-you.failed button[aria-label="Retry"]').click(); await pg.wait_for_timeout(900)
        R['retry_ok'] = [n0, await pg.evaluate('window.app.state.n'), await pg.locator('.turn-you.failed').count()]
        # 5. in-app dialog for editing a chat (no native dialogs)
        await pg.locator('.turn-you .you-actions button[aria-label="Edit"]').last.click(); await pg.wait_for_timeout(250)
        R['edit_modal'] = await pg.locator('.uwe-modal').count()
        await pg.locator('.uwe-modal textarea, .uwe-modal input').first.fill('I open the gate carefully'); await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(900)
        R['edited_turn'] = (await pg.locator('.turn-you .turn-you-txt').last.inner_text())
        # dossier form
        await pg.evaluate("()=>{const a=window.app;a.state.rel.npc1={name:'Mira Solis',type:'ally',score:5};}")
        asyncio.ensure_future(pg.evaluate("window.app.editNpcDossier('npc1')")); await pg.wait_for_timeout(500)
        R['dossier_form_fields'] = await pg.locator('.uwe-modal-field').count()
        await pg.locator('.uwe-modal-btns .btn.g').first.click(); await pg.wait_for_timeout(200)
        # 6. profiles & slots
        await pg.get_by_text('⚙️ Settings').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('#pop .subtab-pill', has_text='Profiles').click(); await pg.wait_for_timeout(500)
        await pg.locator('#pop button', has_text='Save as new slot').click(); await pg.wait_for_timeout(250)
        await pg.locator('.uwe-modal input').first.fill('Run A'); await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(700)
        R['slots_after_save'] = await pg.locator('#pop strong', has_text='Run A').count()
        nA = await pg.evaluate('window.app.state.n')
        await pg.evaluate("()=>{window.app.cfg.model=''}")
        await pg.evaluate('window.app.play("I rest here")'); await pg.wait_for_timeout(600)
        await pg.locator('#pop .btn', has_text='Load').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(900)
        R['load_slot_n'] = [nA, await pg.evaluate('window.app.state.n')]
        await pg.get_by_text('⚙️ Settings').first.click(); await pg.wait_for_timeout(300)
        await pg.locator('#pop .subtab-pill', has_text='Profiles').click(); await pg.wait_for_timeout(400)
        async with pg.expect_download() as dl: await pg.locator('#pop .btn', has_text='Export').click()
        data = json.load(open(await (await dl.value).path()))
        R['export_profile'] = [data['format'], len(data['slots'])]
        await pg.locator('#pop .btn', has_text='＋ New').click(); await pg.wait_for_timeout(250)
        await pg.locator('.uwe-modal input').first.fill('Second'); await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(600)
        R['profiles'] = await pg.evaluate("window.app.profiles.list.map(p=>[p.name,p.slots.length])")
        r = await pg.evaluate("""async(t)=>{await window.app.importProfile(new File([t],'p.json')); return window.app.profiles.list.map(p=>[p.name,p.slots.length])}""", json.dumps(data))
        R['after_import'] = r
        # 7. idle gains (local engine)
        await pg.evaluate("()=>{document.querySelector('#pop').hidden=true;window.app.cfg.key='';window.app.cfg.model='';window.app.tab='Story';window.app.paint();}"); await pg.wait_for_timeout(300)
        async def xp(s):
            a = await pg.evaluate('window.app.state.char.xp'); await act(s); return (await pg.evaluate('window.app.state.char.xp')) - a
        R['xp_idle_wait'] = await xp('I wait quietly'); R['xp_train'] = await xp('I train with the sword')
        R['native_dialogs'] = native; R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
