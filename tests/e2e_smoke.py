#!/usr/bin/env python3
"""Browser smoke test of the assembled site with Playwright (Chromium).

    python3 tests/e2e_smoke.py _site

The counter API and the analytics beacon are answered by the test itself, so it needs no network.
Exits 1 on the first failure.
"""
import functools
import http.server
import json
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

SITE = Path(sys.argv[1] if len(sys.argv) > 1 else '_site').resolve()
PORT = 8765
BASE = f'http://localhost:{PORT}'
failures = []


def check(cond, what):
    print(('  ok   ' if cond else '  FAIL ') + what)
    if not cond:
        failures.append(what)


def serve():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    handler = functools.partial(Quiet, directory=str(SITE))
    srv = http.server.ThreadingHTTPServer(('localhost', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def fake_network(ctx, state):
    def api(route):
        if route.request.method == 'POST':
            state['total'] += 1
        route.fulfill(status=200, headers={'Access-Control-Allow-Origin': BASE, 'Content-Type': 'application/json'},
                      body=json.dumps({'total': state['total']}))
    ctx.route('https://api.garabatia.com/**', api)
    ctx.route('https://static.cloudflareinsights.com/**', lambda r: r.fulfill(status=200, body=''))


def main():
    srv = serve()
    state = {'total': 120}
    with sync_playwright() as p:
        browser = p.chromium.launch()
        ctx = browser.new_context(viewport={'width': 1280, 'height': 860}, locale='es-ES', accept_downloads=True)
        fake_network(ctx, state)
        errors = []
        page = ctx.new_page()
        page.on('pageerror', lambda e: errors.append(str(e)))

        print('pages')
        for path in ['/', '/en/', '/colorear.html', '/en/colorear.html', '/legal.html', '/en/legal.html', '/carne.html']:
            page.goto(BASE + path)
            page.wait_for_timeout(400)
            check(page.title() != '', f'{path} has a title')
        check(not errors, 'no script errors on any page')

        print('cover')
        ctx2 = browser.new_context(viewport={'width': 1280, 'height': 860}, locale='es-ES')
        fake_network(ctx2, state)
        p2 = ctx2.new_page()
        p2.goto(BASE + '/')
        p2.wait_for_timeout(1200)
        check(p2.locator('.hero.revealing').count() == 1, 'first visit shows the pencil cover')
        p2.click('.reveal-skip')
        p2.wait_for_timeout(300)
        check(p2.locator('.hero.revealing').count() == 0, '"show in colour" skips it')
        p2.reload()
        p2.wait_for_timeout(600)
        check(p2.locator('.reveal').count() == 0, 'second visit starts in colour')
        check('arcoíris' in p2.locator('.hero .rainbow-count').inner_text(), 'the counter text is shown')
        before = state['total']
        p2.mouse.move(820, 200)
        p2.mouse.down()
        for i in range(20):
            p2.mouse.move(820 + i * 10, 200 + (i % 5) * 6)
        p2.mouse.up()
        p2.wait_for_timeout(500)
        check(state['total'] == before + 1, 'a drawn rainbow adds one to the counter')
        ctx2.close()

        print('colouring')
        page.goto(BASE + '/colorear.html?l=dragon')
        page.wait_for_timeout(1200)
        box = page.locator('#fill').bounding_box()
        page.locator('.swatch').nth(4).click()
        page.mouse.click(box['x'] + box['width'] * 30 / 800, box['y'] + box['height'] * 30 / 800)
        px = page.evaluate("Array.from(document.getElementById('fill').getContext('2d').getImageData(30,30,1,1).data)")
        check(px[:3] == [77, 143, 214], 'the paint bucket fills an area')
        page.click('[data-act=undo]')
        px = page.evaluate("Array.from(document.getElementById('fill').getContext('2d').getImageData(30,30,1,1).data)")
        check(px[:3] == [255, 255, 255], 'undo brings it back')
        check(page.locator('.picker-list a').count() >= 4, 'the sheet picker lists the pages')

        print('stars and licence')
        page.goto(BASE + '/carne.html')
        check(page.locator('.card-locked').is_visible(), 'the licence is locked without the stars')
        page.evaluate("localStorage.setItem('garabatia-estrellas','[1,2,3,4,5,6,7]')")
        page.reload()
        page.fill('#card-name', 'Prueba')
        page.click('.card-form button')
        page.wait_for_timeout(1000)
        check(page.locator('#card').is_visible(), 'with seven stars the licence is drawn')
        browser.close()
    srv.shutdown()
    print(f'{len(failures)} failures')
    sys.exit(1 if failures else 0)


if __name__ == '__main__':
    main()
