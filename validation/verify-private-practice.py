"""Read-only browser checks; member mode uses intercepted synthetic responses.

This does NOT sign in as an owner, write to the shared DB, or test a real phone.
Run: python3 validation/verify-private-practice.py [--origin URL] [--guest-only]
"""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

MODULES = {
    '/state': ('State', ['Emotional Guidance Scale', "Today's Declaration"]),
    '/story': ('Story', ['Belief Rewrite Lab', 'Identity Builder']),
    '/standards': ('Standards', ['Your Habit Stack', 'The Four Laws of Behavior Change']),
    '/strategy': ('Strategy', ['Decision Journal', 'Leverage Mapper']),
    '/stewardship': ('Stewardship', ['Daily Energy Audit', 'Energy Sources']),
}
EXTRA = [
    '/dashboard', '/pathway/align', '/pathway/reset', '/pathway/not-a-real-pathway',
    '/weave?module=story&prompt=identity', '/dimensions', '/first-honest-week',
    '/ground/ground-check', '/ground/enter-the-ground', '/ground/return?quick=fear',
    '/ground/state', '/ground/prayers', '/ground/gratitude', '/ground/words',
    '/habits', '/journal', '/ground-check',
]
ARTICLES = [
    '/library/processes-to-raise-emotional-set-point',
    '/library/load-bearing-beliefs-identification-guide',
    '/library/honest-step-framework', '/ground/library/the-examen',
]
COURSES = ['/course/' + name for name in [
    'alignment-fundamentals', 'alignment-current', 'identity-in-motion', 'meaning-foundation',
]]


def block_writes(route):
    if route.request.method == 'POST':
        route.fulfill(status=200, content_type='application/json', body='[{"result":{"data":{"json":{}}}}]')
    else:
        route.continue_()


def fixtures(route):
    names = urlparse(route.request.url).path.split('/api/trpc/', 1)[-1].split(',')
    user = {'id': 990001, 'openId': 'isolated-browser-fixture', 'name': 'Test Member',
            'email': None, 'role': 'user', 'membershipTier': 'oracle',
            'createdAt': '2026-12-01T00:00:00Z', 'hasCompletedOnboarding': True}
    replies = []
    for name in names:
        value = []
        if name == 'auth.me':
            value = user
        elif name == 'beta.myAccess':
            value = {'hasAccess': True, 'access': None}
        elif name == 'beta.claimFreeAccess':
            value = {'granted': False, 'reason': 'paid'}
        elif name == 'store.getAccess':
            value = {'tier': 'oracle', 'level': 2, 'isBetaMember': False}
        elif name == 'system.activationStatus':
            value = {'eligible': False}
        replies.append({'result': {'data': {'json': value}}})
    route.fulfill(status=200, content_type='application/json', body=json.dumps(replies))


def body(page):
    return page.locator('body').inner_text()


def check_guest(page, origin, path):
    page.goto(origin + path, wait_until='domcontentloaded', timeout=60000)
    page.get_by_role('link', name='Sign in to practice', exact=True).wait_for(timeout=30000)
    text = body(page)
    assert 'Create your private space' in text, path
    assert page.locator('#root textarea, #root blockquote').count() == 0, path
    assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), path
    for _, (_, private_markers) in MODULES.items():
        for marker in private_markers:
            assert marker.casefold() not in text.casefold(), (path, marker)
    if path in MODULES:
        assert page.locator('#root h1').all_text_contents() == [MODULES[path][0]], path
    href = page.get_by_role('link', name='Sign in to practice', exact=True).get_attribute('href')
    assert href.startswith('/login?returnTo=%2F'), (path, href)
    return {'route': path, 'passed': True, 'signInHref': href}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--origin', default='http://127.0.0.1:3000')
    parser.add_argument('--guest-only', action='store_true')
    parser.add_argument('--output', default='/tmp/lifewoven-private-practice-browser.json')
    args = parser.parse_args()
    results = {'origin': args.origin, 'device': 'Chromium phone-sized emulation (390x844)',
               'guest': [], 'memberFixtures': [], 'realPhoneTested': False}
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path='/usr/bin/chromium', headless=True, args=['--no-sandbox'])
        context = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                                      has_touch=True, service_workers='block')
        context.route('**/api/trpc/**', block_writes)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        for path in [*MODULES, *EXTRA]:
            result = check_guest(page, args.origin, path)
            results['guest'].append(result)
            print('GUEST PASS', path, flush=True)
        for path in [*ARTICLES, *COURSES]:
            page.goto(args.origin + path, wait_until='domcontentloaded', timeout=60000)
            page.get_by_role('link', name='Sign in to practice', exact=True).wait_for(timeout=30000)
            assert page.locator('#root textarea').count() == 0, path
            results['guest'].append({'route': path, 'passed': True})
            print('CONTENT GATE PASS', path, flush=True)
        page.goto(args.origin + '/audit', wait_until='domcontentloaded', timeout=60000)
        page.get_by_role('button', name='Start the Survey').wait_for(timeout=30000)
        assert 'Free, no account required' in body(page)
        page.get_by_role('button', name='Start the Survey').click()
        page.get_by_role('button', name='Rarely', exact=False).wait_for(timeout=10000)
        assert 'Question 1 of 12' in body(page)
        results['anonymousSurveyPreserved'] = True
        page.goto(args.origin + '/state?practice=return', wait_until='domcontentloaded', timeout=60000)
        page.get_by_role('link', name='Sign in to practice', exact=True).wait_for(timeout=30000)
        results['icons'] = page.locator('link[rel*="icon"]').evaluate_all('(els)=>els.map(e=>({rel:e.rel,href:e.getAttribute("href")}))')
        for icon in results['icons']:
            response = context.request.get(args.origin + icon['href'])
            assert response.status == 200, icon
            assert response.headers.get('content-type', '').startswith('image/'), icon
        results['entryScripts'] = page.locator('script[src]').evaluate_all('(els)=>els.map(e=>e.getAttribute("src"))')
        results['pageErrors'] = errors
        assert not errors, errors
        context.close()
        if not args.guest_only:
            member = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                                         has_touch=True, service_workers='block')
            member.add_init_script("localStorage.setItem('lifewoven_onboarded_v9_device','1');")
            member.route('**/api/trpc/**', fixtures)
            page = member.new_page()
            member_errors = []
            page.on('pageerror', lambda e: member_errors.append(str(e)))
            for path, (name, markers) in MODULES.items():
                page.goto(args.origin + path, wait_until='domcontentloaded', timeout=60000)
                page.get_by_role('heading', name=name, exact=True).wait_for(timeout=30000)
                page.get_by_text(markers[0], exact=False).first.wait_for(timeout=30000)
                text = body(page)
                for marker in markers:
                    assert marker.casefold() in text.casefold(), (path, marker)
                assert 'Sign in to practice' not in text, path
                assert not page.evaluate('document.documentElement.scrollWidth > innerWidth'), path
                results['memberFixtures'].append({'route': path, 'passed': True, 'markers': markers})
                print('ISOLATED MEMBER FIXTURE PASS', path, flush=True)
            results['memberFixtureErrors'] = member_errors
            assert not member_errors, member_errors
            member.close()
        browser.close()
    Path(args.output).write_text(json.dumps(results, indent=2) + '\n')
    print('RESULTS', args.output, flush=True)


if __name__ == '__main__':
    main()
