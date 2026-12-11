# -*- coding: utf-8 -*-
"""Copy the header and footer from index.html into the sub-pages, rewriting in-page
anchors to point back at index. Run after any header or footer change."""
import re, sys
idx=open('index.html',encoding='utf-8').read()
HDR=idx[idx.index('<header class="site">'):idx.index('</header>')+len('</header>')]
FTR=idx[idx.index('<footer class="site">'):idx.index('</footer>')+len('</footer>')]
SECTIONS=['about','photos','officials','serbisyo','transparency','contact','register','faq','updates','programs']
PAGEFOR={'updates':'balita.html','programs':'proyekto.html'}
# resume.html is linked by file name from the footer, so it needs no anchor mapping
for page in ['balita.html','proyekto.html','resume.html']:
    src=open(page,encoding='utf-8').read()
    h,f=HDR,FTR
    for a in SECTIONS:
        dest = PAGEFOR.get(a, 'index.html#'+a)
        h=h.replace('href="#%s"'%a, 'href="%s"'%dest)
        f=f.replace('href="#%s"'%a, 'href="%s"'%dest)
    h=h.replace('href="#main"','href="index.html"')
    # the page you are on should not link to itself in the nav
    h=h.replace('href="%s"'%page, 'href="%s" aria-current="page"'%page)
    src=re.sub(r'<header class="site">.*?</header>', lambda m: h, src, count=1, flags=re.S)
    src=re.sub(r'<footer class="site">.*?</footer>', lambda m: f, src, count=1, flags=re.S)
    open(page,'w',encoding='utf-8').write(src)
    print('synced', page)
