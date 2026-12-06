"""v1.0a UI checks: instant bubble, spinner, error popup, multi-select chips, action icons, entity popup, system/chat styles, dossier auto-fill."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]
state = {'mode': 'ok', 'delay': 0}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width':390,'height':800})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        async def handler(route):
            await asyncio.sleep(state['delay'])
            if state['mode'] == 'err':
                return await route.fulfill(status=500, content_type='application/json', body='{"error":{"message":"Server exploded"}}')
            body = route.request.post_data or ''
            if 'character dossiers' in body:
                txt = '{"gender":"Female","appearance":"Tall, silver-haired.","personality":"Calm and watchful.","ambition":"Protect the realm.","background":"Raised in the border keep."}'
            else:
                txt = 'Mira Solis leads you to Ironhold.\n[SYSTEM NOTICE: Quest accepted]\n```patch\n{"minutes": 5}\n```'
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content":txt}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1000)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1000)
        R = {}
        await pg.evaluate("""()=>{const a=window.app; a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false,autoDossier:true};
          a.state.rel.npc1={name:'Mira Solis',type:'ally',score:10};
          a.state.atlas.places['place:ironhold']={id:'place:ironhold',name:'Ironhold',kind:'Fortress',region:'North',danger:'High',controller:'Crown',desc:'A walled fortress.'}; a.paint();}""")
        # 1. instant player bubble + spinner while waiting
        state['delay'] = 1.5
        await pg.locator('textarea').first.fill('I follow the guide')
        await pg.locator('#act-btn').click(); await pg.wait_for_timeout(300)
        R['pending_bubble'] = await pg.locator('.turn-you.pending .turn-you-txt').inner_text()
        R['spinners_while_waiting'] = await pg.locator('.spin').count()
        await pg.wait_for_timeout(2500); state['delay'] = 0
        # 2. entity links + popup + system window
        R['ent_links'] = await pg.locator('.ent-link').count()
        await pg.locator('.ent-link').first.click(); await pg.wait_for_timeout(150)
        R['ent_popup'] = (await pg.locator('#ent-pop').inner_text()).replace('\n',' | ')[:90]
        R['bg_fill_after_play'] = await pg.evaluate("()=>{const r=window.app.state.npcRecords?.npc1||{};return [r.appearance||'',r.personality||'',[...(window.app._dossierTried||[])]]}")
        R['sys_title'] = await pg.locator('.fx-system-title').last.inner_text()
        # 3. icons on player chat
        R['action_icons'] = await pg.locator('.turn-you .you-actions button').count()
        # 4. multi-select chips
        chips = pg.locator('.suggestion-chip'); n = await chips.count()
        if n >= 2:
            await chips.nth(0).click(); await chips.nth(1).click()
            R['chip_lines'] = len((await pg.locator('textarea').first.input_value()).split('\n'))
            R['chips_selected'] = await pg.locator('.suggestion-chip.selected').count()
            await chips.nth(0).click(); R['chip_lines_after_untoggle'] = len((await pg.locator('textarea').first.input_value()).split('\n'))
        R['chip_count'] = n
        # 5. styles
        await pg.evaluate("()=>{const a=window.app;a.cfg.chatStyle='bubbles';a.cfg.sysStyle='banner';a.applyAppearance();}")
        R['style_attrs'] = await pg.evaluate("[document.documentElement.dataset.chat, document.documentElement.dataset.sysstyle]")
        await pg.evaluate("()=>{window.app.cfg.sysStyle='window';window.app.applyAppearance();}"); await pg.screenshot(path='/tmp/ui.png')
        # 6. dossier auto-fill (manual + auto buttons) 
        await pg.evaluate("()=>{window.app.tab='Status';window.app.paint();}")
        r = await pg.evaluate("""async()=>{const a=window.app; a.state.rel.npc1.name='Mira Solis'; a.paint(); const ok=await a.autoFillDossier('npc1'); const r=a.state.npcRecords.npc1; return {ok, g:r.gender, ap:r.appearance, ps:r.personality, am:r.ambition, bg:r.background}}""")
        R['autofill'] = r
        await pg.evaluate("()=>{window.app.tab='Status';window.app.statusMode='SOCIAL';window.app.paint();}")
        # 7. error popup + rollback
        await pg.evaluate("()=>{window.app.tab='Story';window.app.paint();}")
        n0 = await pg.evaluate('window.app.state.n'); state['mode'] = 'err'
        await pg.locator('textarea').first.fill('I attack'); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(1200)
        R['error_popup'] = (await pg.locator('#toast.err').inner_text())[:80] if await pg.locator('#toast.err').count() else None
        R['toast_visible'] = await pg.locator('#toast').is_visible()
        R['turn_rolled_back'] = (await pg.evaluate('window.app.state.n')) == n0
        # 8. undo icon
        state['mode'] = 'ok'
        await pg.locator('.turn-you .you-actions button[aria-label="Undo"]').last.click(); await pg.wait_for_timeout(700)
        R['after_undo_n'] = [n0, await pg.evaluate('window.app.state.n')]; R['draft_after_undo'] = (await pg.locator('textarea').first.input_value())[:30]
        R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
