"""v1.1c map checks: pin spreading, pan/zoom, nesting + breadcrumbs, routes, move pins (persisted), add inside, AI locParent + loop guard."""
import asyncio, json, sys, os, re
from playwright.async_api import async_playwright
html = sys.argv[1]; reply = {'t': ''}; bodies = []
SETUP = """()=>{const a=window.app,S=a.state;S.atlas={places:{},routes:[],currentPlaceId:'place:old-watch-inn'};
 const mk=(id,name,kind,parent,vis)=>{S.atlas.places['place:'+id]={id:'place:'+id,name,kind,region:'North',danger:'Low',controller:'Unclaimed',parentId:parent?'place:'+parent:'',desc:name+' desc',visited:vis,coords:{x:50,y:50}}};
 mk('azure-peaks','Azure Peaks','Mountain','',true);mk('old-watch-inn','Old Watch Inn','Inn','',true);mk('cloudport','Cloudport','City','',true);mk('jade-sea','Jade Sea','Sea','',false);
 mk('secret-realm','Secret Realm','Secret Realm','azure-peaks',true);mk('dragon-cave','Dragon Cave','Dungeon','azure-peaks',false);
 mk('jade-gate','Jade Gate','Gate','secret-realm',true);mk('core-hall','Core Hall','Hall','secret-realm',false);
 S.atlas.routes=[{from:'place:old-watch-inn',to:'place:cloudport'},{from:'place:cloudport',to:'place:azure-peaks'},{from:'place:jade-gate',to:'place:core-hall'}];
 a.atlasLevelId='';a._mapView={};a._seenAtlasCurrent='place:old-watch-inn';a.atlasSelectedPlaceId='place:old-watch-inn';a.tab='Atlas';a.paint();}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':900})).new_page(); errs = []; R = {}
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        async def handler(route):
            bodies.append(route.request.post_data or '')
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content": reply['t']}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(900)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(900)
        await pg.evaluate(SETUP); await pg.wait_for_timeout(300)
        n = await pg.locator('#app .subtab-pill').count()
        for i in range(n):
            await pg.locator('#app .subtab-pill').nth(i).click(); await pg.wait_for_timeout(200)
            if await pg.locator('.amap-vp').count(): break
        await pg.wait_for_timeout(400)
        pins = lambda: pg.evaluate("[...document.querySelectorAll('.amap-pin .amap-name')].map(e=>e.textContent.trim())")
        scale = lambda: pg.evaluate("(()=>{const m=/scale\\(([\\d.]+)\\)/.exec(document.querySelector('.amap-world').style.transform);return m?+m[1]:null})()")
        tx = lambda: pg.evaluate("(()=>{const m=/translate\\(([-\\d.]+)px, ?([-\\d.]+)px\\)/.exec(document.querySelector('.amap-world').style.transform);return m?[+m[1],+m[2]]:null})()")
        R['root_pins'] = await pins(); R['root_routes'] = await pg.locator('.amap-route').count()
        R['badge_on_peaks'] = await pg.locator('.amap-pin', has_text='Azure Peaks').locator('.amap-badge').inner_text()
        xy = await pg.evaluate("[...document.querySelectorAll('.amap-pin')].map(e=>[parseFloat(e.style.left),parseFloat(e.style.top)])")
        mind = min(((a[0]-c[0])**2+((a[1]-c[1])*1.5)**2)**.5 for i,a in enumerate(xy) for c in xy[i+1:]); R['min_pin_distance_world_px'] = round(mind)
        await pg.screenshot(path='/home/claude/v11b/map_root.png')
        # zoom + pan + fit
        vp = await pg.locator('.amap-vp').bounding_box(); cx, cy = vp['x']+vp['width']/2, vp['y']+vp['height']/2
        k0 = await scale(); await pg.mouse.move(cx, cy); await pg.mouse.wheel(0, -300); await pg.wait_for_timeout(150); k1 = await scale()
        t0 = await tx(); await pg.mouse.move(vp['x']+14, vp['y']+vp['height']-14); await pg.mouse.down(); await pg.mouse.move(vp['x']+80, vp['y']+vp['height']-70, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(150); t1 = await tx()
        await pg.locator('.amap-tools button[title="Fit all places"]').click(); await pg.wait_for_timeout(150)
        R['zoom'] = [round(k0,2), round(k1,2)]; R['pan_moved'] = t1 != t0; R['fit_restores_scale'] = abs((await scale()) - k0) < 0.05
        # select + enter
        await pg.locator('.amap-pin', has_text='Azure Peaks').click(); await pg.wait_for_timeout(300)
        R['enter_button'] = await pg.locator('#app button', has_text='Enter ▸').inner_text()
        await pg.locator('#app button', has_text='Enter ▸').click(); await pg.wait_for_timeout(400)
        R['level1_pins'] = await pins(); R['level1_here'] = await pg.locator('.amap-crumb.here').inner_text(); R['level1_routes'] = await pg.locator('.amap-route').count()
        # double-tap enters Secret Realm
        pin = pg.locator('.amap-pin', has_text='Secret Realm'); await pin.dblclick(); await pg.wait_for_timeout(400)
        R['level2_pins'] = await pins(); R['level2_crumbs'] = await pg.locator('.amap-crumbs').inner_text(); R['level2_routes'] = await pg.locator('.amap-route').count()
        await pg.screenshot(path='/home/claude/v11b/map_nested.png')
        await pg.locator('.amap-crumbs button[title="Up one level"]').click(); await pg.wait_for_timeout(300); R['after_up'] = (await pg.locator('.amap-crumb.here').inner_text())
        await pg.locator('.amap-crumb', has_text='World').first.click(); await pg.wait_for_timeout(300); R['after_root'] = await pins()
        # move pins persists
        await pg.locator('.amap-tools button[title="Move pins"]').click(); await pg.wait_for_timeout(300)
        pb = await pg.locator('.amap-pin', has_text='Cloudport').bounding_box()
        await pg.mouse.move(pb['x']+pb['width']/2, pb['y']+pb['height']/2); await pg.mouse.down(); await pg.mouse.move(pb['x']+pb['width']/2+60, pb['y']+pb['height']/2+50, steps=6); await pg.mouse.up(); await pg.wait_for_timeout(500)
        c = await pg.evaluate("window.app.state.atlas.places['place:cloudport'].coords"); R['moved_pin_coords'] = {k: (round(v,1) if isinstance(v,float) else v) for k,v in c.items()}
        await pg.reload(); await pg.wait_for_timeout(1200)
        R['coords_after_reload'] = await pg.evaluate("window.app.state.atlas.places['place:cloudport']?.coords?.manual")
        await pg.evaluate("window.app.tab='Atlas';window.app.atlasMode='MAP';window.app.paint()")
        # add inside
        await pg.evaluate("window.app.atlasLevelId='';window.app.atlasSelectedPlaceId='place:jade-sea';window.app.paint()"); await pg.wait_for_timeout(300)
        await pg.locator('#app button', has_text='＋ Add inside').click(); await pg.wait_for_timeout(250)
        await pg.locator('.uwe-modal input').first.fill('Sunken Temple'); await pg.locator('.uwe-modal input').nth(1).fill('Temple'); await pg.locator('.uwe-modal-btns .btn.sm').last.click(); await pg.wait_for_timeout(500)
        R['add_inside'] = {'level': await pg.evaluate('window.app.atlasLevelId'), 'pins': await pins(), 'parent': await pg.evaluate("window.app.state.atlas.places['place:sunken-temple']?.parentId")}
        # AI patch: nested location + loop guard + prompt path
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false,autoDossier:false,slotAutosave:false};}")
        reply['t'] = 'You step into the throne room.\n```patch\n{"minutes":3,"loc":"Throne Chamber","locParent":"Core Hall"}\n```'
        await pg.evaluate("window.app.play('I go deeper')"); await pg.wait_for_timeout(900)
        S = await pg.evaluate("(()=>{const a=window.app.state.atlas;const t=a.places['place:throne-chamber'];return {parent:t&&t.parentId,cur:a.currentPlaceId,level:window.app.atlasLevelId,hallParent:a.places['place:core-hall'].parentId,hallVisited:a.places['place:core-hall'].visited}})()")
        R['ai_nested'] = S
        reply['t'] = 'Odd.\n```patch\n{"minutes":1,"loc":"Azure Peaks","locParent":"Throne Chamber"}\n```'
        await pg.evaluate("window.app.play('I loop')"); await pg.wait_for_timeout(900)
        R['loop_guard_peaks_parent'] = await pg.evaluate("window.app.state.atlas.places['place:azure-peaks'].parentId")
        reply['t'] = 'Calm.'; await pg.evaluate("window.app.play('I rest here')"); await pg.wait_for_timeout(700)
        R['prompt_has_path'] = any('Location: ' in x and 'inside' in x for x in bodies[-1:]) 
        R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
