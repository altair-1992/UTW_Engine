"""Extra checks: streaming (OpenAI + Anthropic SSE), export/import roundtrip, reload persistence."""
import asyncio, json, sys, os
from playwright.async_api import async_playwright
html = sys.argv[1]
TEXT = 'You step into the hall.\n```patch\n{"minutes": 7, "xpDelta": 4}\n```'
def sse_openai():
    ch = [TEXT[i:i+9] for i in range(0, len(TEXT), 9)]
    return ''.join('data: '+json.dumps({"choices":[{"delta":{"content":c}}]})+'\n\n' for c in ch)+'data: [DONE]\n\n'
def sse_anth():
    ch = [TEXT[i:i+9] for i in range(0, len(TEXT), 9)]
    return ''.join('event: content_block_delta\ndata: '+json.dumps({"type":"content_block_delta","delta":{"type":"text_delta","text":c}})+'\n\n' for c in ch)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':390,'height':800}, accept_downloads=True)
        pg = await ctx.new_page(); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.on('console', lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        async def handler(route):
            u = route.request.url
            body = sse_anth() if u.endswith('/messages') else sse_openai()
            await route.fulfill(status=200, content_type='text/event-stream', body=body)
        await pg.route('https://mock.test/**', handler)
        await pg.goto('file://'+os.path.abspath(html)); await pg.wait_for_timeout(1000)
        await pg.get_by_text('Start Campaign').click(); await pg.wait_for_timeout(1000)
        res = {}
        for prov in ['openai','anthropic']:
            await pg.evaluate("p=>{const a=window.app;a.cfg={...a.cfg,prov:p,url:'https://mock.test/v1',key:'k',model:'m',streaming:true};}", prov)
            t0 = await pg.evaluate('window.app.state.t')
            await pg.locator('textarea').first.fill('I enter the hall'); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(1200)
            t1 = await pg.evaluate('window.app.state.t'); txt = await pg.inner_text('#app')
            res[prov+'_stream'] = {'dt': t1-t0, 'fence_leaked': '```' in txt or '"minutes"' in txt, 'narrative_shown': 'You step into the hall.' in txt}
        n_before = await pg.evaluate('window.app.state.n')
        async with pg.expect_download() as dl:
            await pg.evaluate('window.app.exportJSON()')
        d = await dl.value; path = await d.path(); data = json.load(open(path))
        res['export'] = {'turns': len(data['turns']), 'key_blank': data['cfg'].get('key','')=='' , 'n': data['state']['n']}
        await pg.evaluate("window.app.cfg.model=''")
        for s in ['I rest', 'I wait']:
            await pg.locator('textarea').first.fill(s); await pg.locator('#act-btn').click(); await pg.wait_for_timeout(500)
        n_more = await pg.evaluate('window.app.state.n')
        await pg.evaluate("t=>window.app.importJSON(new File([t],'s.json'))", json.dumps(data)); await pg.wait_for_timeout(600)
        n_imp = await pg.evaluate('window.app.state.n')
        res['import'] = {'n_exported': n_before, 'n_after_more_turns': n_more, 'n_after_import': n_imp}
        await pg.reload(); await pg.wait_for_timeout(1500)
        n_rl = await pg.evaluate('window.app.state.n'); head = (await pg.inner_text('#app')).split('\n')[0]
        res['reload'] = {'n_after_reload': n_rl, 'header': head}
        res['errors'] = errs
        print(json.dumps(res, indent=1)); await b.close()
asyncio.run(main())
