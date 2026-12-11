# -*- coding: utf-8 -*-
"""Copy the header and footer from index.html into the sub-pages, rewriting in-page
anchors to point back at index. Run after any header or footer change."""
import glob, re, sys
idx=open('index.html',encoding='utf-8').read()
HDR=idx[idx.index('<header class="site">'):idx.index('</header>')+len('</header>')]
FTR=idx[idx.index('<footer class="site">'):idx.index('</footer>')+len('</footer>')]
PAGEFOR={'updates':'balita.html','programs':'proyekto.html'}

def backlink(html):
    """Any in-page anchor in a shared header/footer has to point back at index."""
    def repl(m):
        a = m.group(1)
        if a == 'main':
            return 'href="index.html"'
        return 'href="%s"' % PAGEFOR.get(a, 'index.html#' + a)
    return re.sub(r'href="#([A-Za-z0-9_-]+)"', repl, html)

PAGES = ['balita.html','proyekto.html','resume.html','kuwento.html'] + sorted(glob.glob('kuwento-*.html'))
for page in PAGES:
    src=open(page,encoding='utf-8').read()
    h,f=backlink(HDR),backlink(FTR)
    # the page you are on should not link to itself in the nav
    h=h.replace('href="%s"'%page, 'href="%s" aria-current="page"'%page)
    # a single story marks the stories section as the current page
    if page.startswith('kuwento-'):
        h=h.replace('href="kuwento.html"', 'href="kuwento.html" aria-current="page"')
    src=re.sub(r'<header class="site">.*?</header>', lambda m: h, src, count=1, flags=re.S)
    src=re.sub(r'<footer class="site">.*?</footer>', lambda m: f, src, count=1, flags=re.S)
    open(page,'w',encoding='utf-8').write(src)
    print('synced', page)
