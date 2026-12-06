"""v1.1b checks: safe name linking across naming conventions, autosave every N + on leave, cheat library + stage gating."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]; reply = {'t': 'ok'}
CASES = [  # (label, naming, people[(name, extra)], text, must_link, must_not_link)
 ('zh only Tianzhu', 'Chinese', [('Lin Tianzhu', {})], 'Lin Tianzhu bowed. Lin Wuyi sneered. Tianzhu left while Lin waited. Wuyi stayed.', ['Lin Tianzhu', 'Tianzhu'], ['Lin', 'Wuyi', 'Lin Wuyi']),
 ('zh both', 'Chinese', [('Lin Tianzhu', {}), ('Lin Wuyi', {})], 'Lin Tianzhu met Lin Wuyi. Tianzhu nodded, Wuyi did not. Lin shrugged.', ['Lin Tianzhu', 'Lin Wuyi', 'Tianzhu', 'Wuyi'], ['Lin']),
 ('ko', 'Korean', [('Kim Minjun', {}), ('Park Seojun', {})], 'Kim Minjun waved. Minjun smiled at Park and Kim.', ['Kim Minjun', 'Minjun'], ['Kim', 'Park']),
 ('ja', 'Japanese', [('Sato Haruto', {})], 'Sato Haruto spoke. Haruto left. Sato stayed.', ['Sato Haruto', 'Haruto'], ['Sato']),
 ('en shared given', 'English', [('Mira Solis', {}), ('Mira Vale', {})], 'Mira Solis smiled. Mira frowned. Solis sighed. Mira Vale left.', ['Mira Solis', 'Mira Vale'], ['Mira', 'Solis', 'Vale']),
 ('en unique given', 'English', [('Aldric Stone', {})], 'Aldric Stone arrived. Aldric sat. Stone nodded.', ['Aldric Stone', 'Aldric'], ['Stone']),
 ('fantasy single', 'Fantasy / Elven', [('Aelar', {})], 'Aelar watched the road. Aelar smiled.', ['Aelar'], []),
 ('alias', 'Chinese', [('Lin Tianzhu', {'aliases': 'Old Lin'})], 'Old Lin laughed. Lin Tianzhu agreed. Lin frowned.', ['Old Lin', 'Lin Tianzhu'], ['Lin']),
 ('order override', 'English', [('Wei Zhang', {'nameOrder': 'surname'})], 'Wei Zhang arrived. Zhang spoke. Wei nodded.', ['Wei Zhang', 'Zhang'], ['Wei']),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':900})).new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append(m.text[:200]) if m.type == 'error' else None)
        async def handler(route):
            await route.fulfill(status=200, content_type='application/json', body=json.dumps({"choices":[{"message":{"content": reply['t']}}]}))
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(900)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(900)
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false,autoDossier:false,slotAutosave:false};}")
        R = {'link_cases': {}}; bad = []
        for label, naming, people, text, yes, no in CASES:
            await pg.evaluate("([naming,people])=>{const a=window.app,S=a.state;S.char.persona=S.char.persona||{};S.char.persona.namingConvention=naming;S.rel={};S.npcRecords={};S.atlas.places={};people.forEach(([n,x],i)=>{S.rel['n'+i]={name:n,type:'ally',score:0};S.npcRecords['n'+i]={id:'n'+i,name:n,...x};});}", [naming, people])
            reply['t'] = text
            await pg.evaluate("window.app.play('I talk')"); await pg.wait_for_timeout(700)
            links = await pg.evaluate("[...[...document.querySelectorAll('.card.t')].pop().querySelectorAll('.ent-link')].map(e=>e.textContent)")
            ok = all(y in links for y in yes) and not any(n in links for n in no)
            R['link_cases'][label] = {'ok': ok, 'links': sorted(set(links))}
            if not ok: bad.append(label)
        # places: only the full name links
        await pg.evaluate("()=>{const S=window.app.state;S.rel={};S.npcRecords={};S.atlas.places={p1:{id:'p1',name:'Azure Cloud Sect',kind:'Sect',region:'North'}};}")
        reply['t'] = 'The Azure Cloud Sect stands high. Azure mist rolls down.'; await pg.evaluate("window.app.play('I look')"); await pg.wait_for_timeout(700)
        pl = await pg.evaluate("[...[...document.querySelectorAll('.card.t')].pop().querySelectorAll('.ent-link')].map(e=>e.textContent)")
        R['place_links'] = pl; R['place_ok'] = pl == ['Azure Cloud Sect']
        # autosave every N and on leave
        await pg.evaluate("()=>{const a=window.app;a.cfg.model='';a.cfg.slotAutosave=true;a.cfg.slotAutosaveEvery=3;a.cfg.slotAutosaveKeep=9;}")
        multiples = 0; ns = []
        for i in range(7):
            await pg.evaluate("window.app.play('I explore "+str(i)+"')"); await pg.wait_for_timeout(350)
            n = await pg.evaluate('window.app.state.n'); ns.append(n)
            if n % 3 == 0: multiples += 1; await pg.wait_for_timeout(3000)
        await pg.wait_for_timeout(1200)
        autos = await pg.evaluate("window.app.profiles.list.flatMap(p=>p.slots).filter(s=>s.auto).length")
        R['autosave'] = {'multiples_of_3_seen': multiples, 'auto_slots': autos, 'state_n_per_turn': ns, 'auto_slot_turns': await pg.evaluate("window.app.profiles.list.flatMap(p=>p.slots).filter(s=>s.auto).map(s=>s.turns)")}
        t0 = await pg.evaluate("Math.max(...window.app.profiles.list.flatMap(p=>p.slots).map(s=>s.savedAt))")
        await pg.evaluate("()=>{Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'));}"); await pg.wait_for_timeout(1800)
        t1 = await pg.evaluate("Math.max(...window.app.profiles.list.flatMap(p=>p.slots).map(s=>s.savedAt))")
        R['autosave']['leave_saved'] = t1 > t0
        # cheat library in the wizard + stage gating
        await pg.evaluate("()=>{window.app.state.char=window.app.state.char; }")
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1200)
        await pg.evaluate("indexedDB.databases && indexedDB.databases().then(d=>d.forEach(x=>indexedDB.deleteDatabase(x.name))); localStorage.clear();")
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1200)
        await pg.locator('.uw-sec[data-sec="cheat"] .uw-sec-head').click(); await pg.wait_for_timeout(150)   # v1.2: sections are collapsible
        await pg.locator('.cheat-card input[type=checkbox]').check(); await pg.wait_for_timeout(200)
        await pg.locator('.cheat-card select:not([aria-label])').select_option(label='Mentor Spirit in a Ring (the Grandpa)'); await pg.wait_for_timeout(250)
        R['wizard_stages'] = await pg.locator('.cheat-card input').evaluate_all("els=>els.map(e=>e.value).filter(v=>v.includes('Whispering'))")
        await pg.locator('.cheat-card input[type=text], .cheat-card input:not([type])').nth(2).fill('Grandpa Ring')
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1500)
        c = await pg.evaluate('window.app.state.char.cheat'); R['cheat_created'] = {'type': c and c['type'], 'stages': c and c['stages'], 'stage': c and c['stage']}
        await pg.route('https://mock.test/**', handler)
        await pg.evaluate("()=>{const a=window.app;a.cfg={...a.cfg,prov:'openai',url:'https://mock.test/v1',key:'k',model:'m',streaming:false,autoDossier:false};}")
        reply['t'] = 'The ring hums.\n```patch\n{"minutes":2,"cheat":{"stage":"guiding"}}\n```'; await pg.evaluate("window.app.play('I listen')"); await pg.wait_for_timeout(700)
        R['stage_valid_case_insensitive'] = await pg.evaluate('window.app.state.char.cheat.stage')
        reply['t'] = 'Silence.\n```patch\n{"minutes":2,"cheat":{"stage":"Godhood"}}\n```'; await pg.evaluate("window.app.play('I wait')"); await pg.wait_for_timeout(700)
        R['stage_invalid_ignored'] = await pg.evaluate('window.app.state.char.cheat.stage')
        R['bad_link_cases'] = bad; R['errors'] = errs
        print(json.dumps(R, indent=1)); await b.close()
asyncio.run(main())
