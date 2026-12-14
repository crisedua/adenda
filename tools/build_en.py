#!/usr/bin/env python3
"""Builds the English pages under /en/ from the Spanish pages, using tools/en.json.

Run from the repo root:  python3 tools/build_en.py
Any Spanish text without a translation is listed and left as is.
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = ['', 'nimbo/', 'casa-alerce/', 'mar-de-fondo/', 'clinica-alba/']
ATTRS = ('alt', 'aria-label', 'content', 'placeholder', 'title', 'data-en')
META_OK = ('name="description"', 'property="og:title"', 'property="og:description"', 'name="claude:search"')
SITE = 'https://www.adenda.pro/'


def tokens(html):
    return re.split(r'(<!--.*?-->|<script.*?</script>|<style.*?</style>|<[^>]+>)', html, flags=re.S)


def strings(html):
    out = []
    for t in tokens(html):
        if t.startswith('<!--') or t.startswith('<script') or t.startswith('<style'):
            continue
        if t.startswith('<'):
            if t.startswith('<meta') and not any(k in t for k in META_OK):
                continue
            for a in ATTRS:
                for m in re.finditer(r'\b%s="([^"]*)"' % a, t):
                    if a == 'content' and not t.startswith('<meta'):
                        continue
                    out.append(m.group(1))
        elif t.strip():
            out.append(t.strip())
    return [s for s in out if re.search(r'[A-Za-zÁÉÍÓÚáéíóúñÑ]', s)]


def translate(html, tr, missing):
    def one(s):
        if not re.search(r'[A-Za-zÁÉÍÓÚáéíóúñÑ]', s):
            return s
        if s in tr:
            return tr[s]
        missing.add(s)
        return s
    res = []
    for t in tokens(html):
        if t.startswith('<!--') or t.startswith('<script') or t.startswith('<style'):
            res.append(t)
        elif t.startswith('<'):
            if not t.startswith('<meta') or any(k in t for k in META_OK):
                for a in ATTRS:
                    if a == 'content' and not t.startswith('<meta'):
                        continue
                    t = re.sub(r'\b(%s)="([^"]*)"' % a, lambda m: '%s="%s"' % (m.group(1), one(m.group(2))), t)
            res.append(t)
        elif t.strip():
            lead = t[:len(t) - len(t.lstrip())]
            tail = t[len(t.rstrip()):]
            res.append(lead + one(t.strip()) + tail)
        else:
            res.append(t)
    return ''.join(res)


def relink(html, page):
    up = '../' * (1 + page.count('/'))          # from /en/<page> back to the site root
    base = up + page                            # where the Spanish page's own files live
    def fix(m):
        attr, url = m.group(1), m.group(2)
        if re.match(r'(https?:|#|mailto:|tel:|data:)', url):
            return m.group(0)
        if attr == 'href' and (url.endswith('/') or url == '..'):   # page-to-page links stay inside /en/
            return m.group(0)
        return '%s="%s%s"' % (attr, base, url)
    return re.sub(r'\b(src|href)="([^"]+)"', fix, html)


def main():
    if '--list' in sys.argv:
        seen = []
        for p in PAGES:
            for s in strings(open(os.path.join(ROOT, p, 'index.html'), encoding='utf-8').read()):
                if s not in seen:
                    seen.append(s)
        json.dump(seen, sys.stdout, ensure_ascii=False, indent=0)
        return
    tr = json.load(open(os.path.join(ROOT, 'tools', 'en.json'), encoding='utf-8'))
    missing = set()
    for p in PAGES:
        html = open(os.path.join(ROOT, p, 'index.html'), encoding='utf-8').read()
        html = translate(html, tr, missing)
        html = html.replace('href="../?lang=es"', 'href="../"')   # back link: stay on the English home
        html = relink(html, p)
        html = html.replace('<html lang="es">', '<html lang="en">').replace('content="es_CL"', 'content="en_US"')
        html = html.replace('property="og:url" content="%s?lang=es"' % SITE, 'property="og:url" content="%s"' % SITE)
        html = html.replace('property="og:url" content="%s%s"' % (SITE, p), 'property="og:url" content="%sen/%s"' % (SITE, p))
        html = html.replace('property="og:image" content="%s%sog.jpg"' % (SITE, p), 'property="og:image" content="%sen/%sog.jpg"' % (SITE, p))
        html = re.sub(r'(wa\.me/\d+\?text=)[^"]*', lambda m: m.group(1) + tr['__wa__' + p], html)
        es_href = '../' * (1 + p.count('/')) + (p or '?lang=es')   # the root address opens English, so Spanish home needs ?lang=es
        html = re.sub(r'<div class="lang".*?</div>', '<div class="lang" role="group" aria-label="Language"><a href="%s" hreflang="es" lang="es">Español</a><a class="is-on" href="./" hreflang="en" lang="en" aria-current="true">English</a></div>' % es_href, html, flags=re.S)
        if not p:   # home thumbnails: use the English previews of the example sites
            html = re.sub(r'src="\.\./([a-z-]+)/og\.jpg"', r'src="\1/og.jpg"', html)
        out = os.path.join(ROOT, 'en', p)
        os.makedirs(out, exist_ok=True)
        open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(html)
    if missing:
        print('NOT TRANSLATED (%d):' % len(missing))
        for s in sorted(missing):
            print('  ' + s)
    else:
        print('English pages built, nothing left untranslated.')


if __name__ == '__main__':
    main()
