# -*- coding: utf-8 -*-
"""Build Kuwentong Kabataan from the story records in stories/.

One record per story, one run of this script, and every place a story
appears is rebuilt from it: the stories index, the story's own page and
the preview block on the homepage.

    python3 build_stories.py
    python3 sync_pages.py      # always run this afterwards

A record is stories/<slug>.md and looks like this:

    title: Ang unang trabaho ko sa tindahan
    dek: Two sentences introducing the story.
    name: Ano ang gustong ipakitang pangalan
    date: 2026-12-20
    status: published
    photo: photos/slug.jpg
    photo_alt: Paglalarawan ng litrato
    photo_credit: Litrato: pangalan ng kumuha
    pullquote: Sipi mula mismo sa panayam.
    featured: yes
    ---
    Unang talata.

    Pangalawang talata.

Only status: published is built. Everything from photo: downwards is
optional. Nothing here is written by hand on the contributor's behalf.
"""
import glob, html, os, re, sys

SITE   = 'https://skpamplonauno.com/'
INDEX  = 'kuwento.html'
PREFIX = 'kuwento-'
EMAIL  = 'sangguniangkabataanp1@gmail.com'
FB     = 'https://www.facebook.com/SKKTPP2018'

BUWAN = ['Enero','Pebrero','Marso','Abril','Mayo','Hunyo',
         'Hulyo','Agosto','Setyembre','Oktubre','Nobyembre','Disyembre']

INTRO = ('Bawat kabataan sa Pamplona Uno ay may kuwentong dala. Kilalanin ang mga '
         'kabarangay natin at basahin ang kanilang mga karanasan, sa sarili nilang mga salita.')


def esc(t):
    return html.escape(str(t or ''), quote=True)


def read_records():
    out = []
    for path in sorted(glob.glob('stories/*.md')):
        slug = os.path.splitext(os.path.basename(path))[0]
        raw = open(path, encoding='utf-8').read()
        if '---' not in raw:
            sys.exit('%s: missing the --- line between the header and the story' % path)
        head, body = raw.split('---', 1)
        rec = {'slug': slug}
        for line in head.splitlines():
            line = line.strip()
            if not line or line.startswith('#'):
                continue
            if ':' not in line:
                sys.exit('%s: cannot read this header line: %s' % (path, line))
            k, v = line.split(':', 1)
            rec[k.strip().lower()] = v.strip()
        rec['body'] = [p.strip() for p in re.split(r'\n\s*\n', body.strip()) if p.strip()]
        if rec.get('status', 'draft').lower() != 'published':
            continue
        for need in ('title', 'dek', 'name', 'date'):
            if not rec.get(need):
                sys.exit('%s: %s is required before a story can be published' % (path, need))
        if not re.match(r'^\d{4}-\d{2}-\d{2}$', rec['date']):
            sys.exit('%s: date must be written as YYYY-MM-DD' % path)
        if rec.get('photo') and not os.path.exists(rec['photo']):
            sys.exit('%s: photo %s is not in the repository' % (path, rec['photo']))
        out.append(rec)
    out.sort(key=lambda r: r['date'], reverse=True)
    return out


def human_date(d):
    y, m, day = d.split('-')
    return '%d %s %s' % (int(day), BUWAN[int(m) - 1], y)


def portrait(rec, cls):
    """A figure when the record carries a photo, the house placeholder when it does not."""
    if rec.get('photo'):
        fig = ('<img src="%s" alt="%s" loading="lazy" decoding="async">'
               % (esc(rec['photo']), esc(rec.get('photo_alt') or rec['name'])))
        if rec.get('photo_credit'):
            fig += '\n        <figcaption>%s</figcaption>' % esc(rec['photo_credit'])
        return '<figure class="%s">\n        %s\n      </figure>' % (cls, fig)
    return ('<figure class="%s">\n'
            '        <div class="gal-ph"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            'stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/>'
            '<path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg><b>Kuwento</b>'
            '<span>Walang litratong ibinahagi</span></div>\n      </figure>' % cls)


# ---------------------------------------------------------------- page chrome
def shell(title, desc, body, og_image='sk-logo.png', extra_head='', canonical=''):
    return '''<!DOCTYPE html>
<html lang="fil">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%(title)s &mdash; SK Pamplona Uno</title>
<meta name="description" content="%(desc)s">
<meta name="theme-color" content="#1b3a8f">
<meta property="og:type" content="article">
<meta property="og:site_name" content="SK Pamplona Uno">
<meta property="og:title" content="%(title)s">
<meta property="og:description" content="%(desc)s">
<meta property="og:image" content="%(og)s">
%(canon)s<link rel="icon" href="sk-logo.png">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans@5.0.18/index.css">
<link rel="stylesheet" href="styles.css">
%(extra)s</head>
<body>
<a class="skip" href="#main">Skip to main content</a>
<div class="progress" id="progress" aria-hidden="true"></div>

<header class="site"></header>

<main id="main" tabindex="-1">
%(body)s
</main>

<footer class="site"></footer>

<button class="totop" id="toTop" aria-label="Back to top" hidden>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
</button>
<script src="site.js"></script>
</body>
</html>
''' % {'title': esc(title), 'desc': esc(desc), 'og': esc(og_image), 'body': body,
       'extra': extra_head, 'canon': ('<link rel="canonical" href="%s">\n' % esc(canonical)) if canonical else ''}


def invite(heading_level='h2'):
    subject = 'Kuwentong Kabataan - gusto kong magbahagi'
    lines = [
        'Kumusta SK Pamplona Uno! Gusto kong magbahagi ng kuwento.', '',
        'Pangalang gusto kong lumabas:',
        'Edad:',
        'Paano ninyo ako makokontak (mobile o Facebook):', '',
        'Ang kuwento ko:', '', '',
        'Gusto ko bang may litrato? (oo o hindi):', '',
        '(Alam kong walang ilalathala hangga’t hindi ko pa na-aaprubahan ang huling teksto.)'
    ]
    from urllib.parse import quote
    mailto = 'mailto:%s?subject=%s&body=%s' % (EMAIL, quote(subject), quote('\n'.join(lines)))
    return '''<section class="sec sec-alt" id="magbahagi">
  <div class="wrap">
    <div class="kk-invite">
      <span class="kicker">Para sa&rsquo;yo</span>
      <%(hl)s>May kuwento ka ba?</%(hl)s>
      <p>May karanasan ka bang gustong ibahagi? Kahit simpleng pangyayari, puwedeng may ibang kabataang makarelate. Magpakilala at ikuwento sa amin nang maikli.</p>
      <div class="kk-invite-btns">
        <a class="btn btn-primary" href="%(mailto)s">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M3 7.5 12 13l9-5.5"/><rect x="3" y="5" width="18" height="14" rx="2.5"/></svg>
          Ibahagi ang kuwento ko
        </a>
        <a class="btn btn-outline" href="%(fb)s" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12Z"/></svg>
          I-message kami sa Facebook
        </a>
      </div>
      <p class="kk-fineprint">Dumederetso ang mga kuwento sa SK team at kami lang ang nakakabasa nito sa simula. Walang ilalathala hangga&rsquo;t hindi mo pa inaaprubahan ang huling teksto, ang pangalang ipapakita at ang litrato. Kung hindi bumukas ang email app mo, i-send mo na lang sa <a href="mailto:%(email)s">%(email)s</a>.</p>
    </div>
  </div>
</section>''' % {'hl': heading_level, 'mailto': mailto, 'fb': FB, 'email': EMAIL}


# ---------------------------------------------------------------- the pages
def build_index(recs):
    if recs:
        feat = next((r for r in recs if r.get('featured', '').lower() in ('yes', 'oo', 'true')), recs[0])
        rest = [r for r in recs if r is not feat]
        body = '''<section class="kk-feature-wrap">
  <div class="wrap">
    <span class="kicker">Tampok na kuwento</span>
    <article class="kk-feature">
      %(fig)s
      <div class="kk-feature-text">
        <h2>%(title)s</h2>
        <p class="kk-dek">%(dek)s</p>
        <p class="kk-by">%(name)s &middot; <time datetime="%(iso)s">%(date)s</time></p>
        <a class="btn btn-primary" href="%(url)s">Basahin ang kuwento
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
        </a>
      </div>
    </article>
  </div>
</section>''' % {'fig': portrait(feat, 'kk-feature-ph'), 'title': esc(feat['title']),
                 'dek': esc(feat['dek']), 'name': esc(feat['name']),
                 'iso': esc(feat['date']), 'date': human_date(feat['date']),
                 'url': PREFIX + feat['slug'] + '.html'}
        if rest:
            cards = '\n'.join('''        <article class="kk-card">
          %(fig)s
          <div class="kk-card-text">
            <h3><a href="%(url)s">%(title)s</a></h3>
            <p>%(dek)s</p>
            <p class="kk-by">%(name)s &middot; <time datetime="%(iso)s">%(date)s</time></p>
          </div>
        </article>''' % {'fig': portrait(r, 'kk-card-ph'), 'url': PREFIX + r['slug'] + '.html',
                         'title': esc(r['title']), 'dek': esc(r['dek']), 'name': esc(r['name']),
                         'iso': esc(r['date']), 'date': human_date(r['date'])} for r in rest)
            body += '''

<section class="sec" id="iba-pang-kuwento">
  <div class="wrap">
    <div class="head"><h2>Iba pang kuwento</h2></div>
    <div class="kk-grid">
%s
    </div>
  </div>
</section>''' % cards
    else:
        body = '''<section class="sec">
  <div class="wrap">
    <p class="kk-soon">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H18a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 18.5Z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>
      Dito mo mababasa ang unang kuwento ng kabataang Pamplona Uno.
    </p>
  </div>
</section>'''

    page = '''<section class="pagehead">
  <div class="aurora" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span></div>
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap">
    <a class="crumb" href="index.html">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      Bumalik sa home
    </a>
    <h1>Kuwentong Kabataan</h1>
    <p>%s</p>
  </div>
  <svg class="wave" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 40c160 28 320 36 480 24s320-44 480-40 240 28 480 36v12H0z" fill="var(--bg)"/>
  </svg>
</section>

%s

%s''' % (esc(INTRO), body, invite())

    open(INDEX, 'w', encoding='utf-8').write(
        shell('Kuwentong Kabataan', INTRO, page, canonical=SITE + INDEX))
    return INDEX


def build_story(rec):
    url = PREFIX + rec['slug'] + '.html'
    paras = [p.replace('\n', ' ') for p in rec['body']]
    blocks = []
    for i, p in enumerate(paras):
        blocks.append('      <p>%s</p>' % esc(p))
        if rec.get('pullquote') and i == min(1, len(paras) - 1):
            blocks.append('      <blockquote class="kk-quote"><p>%s</p></blockquote>'
                          % esc(rec['pullquote']))
    if rec.get('pullquote') and not paras:
        blocks.append('      <blockquote class="kk-quote"><p>%s</p></blockquote>' % esc(rec['pullquote']))

    ld = ('<script type="application/ld+json">{"@context":"https://schema.org",'
          '"@type":"Article","headline":%s,"datePublished":%s,'
          '"author":{"@type":"Person","name":%s},'
          '"publisher":{"@type":"GovernmentOrganization","name":"Sangguniang Kabataan ng Barangay Pamplona Uno"},'
          '"mainEntityOfPage":%s}</script>\n'
          % (_json(rec['title']), _json(rec['date']), _json(rec['name']), _json(SITE + url)))

    page = '''<section class="pagehead kk-storyhead">
  <div class="aurora" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span></div>
  <div class="grain" aria-hidden="true"></div>
  <div class="wrap">
    <a class="crumb" href="%(index)s">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
      Lahat ng kuwento
    </a>
    <h1>%(title)s</h1>
    <p class="kk-story-by">%(name)s &middot; <time datetime="%(iso)s">%(date)s</time></p>
  </div>
  <svg class="wave" viewBox="0 0 1440 72" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 40c160 28 320 36 480 24s320-44 480-40 240 28 480 36v12H0z" fill="var(--bg)"/>
  </svg>
</section>

<section class="sec">
  <div class="wrap">
    <article class="kk-story">
      %(fig)s
      <p class="kk-lede">%(dek)s</p>
%(body)s
      <div class="kk-actions">
        <button type="button" class="btn btn-outline" id="copyLink">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/></svg>
          Kopyahin ang link
        </button>
        <a class="btn btn-outline" href="%(index)s">Lahat ng kuwento</a>
      </div>
      <p class="hint" id="shareNote" role="status"></p>
    </article>
  </div>
</section>

%(invite)s''' % {'index': INDEX, 'title': esc(rec['title']), 'name': esc(rec['name']),
                 'iso': esc(rec['date']), 'date': human_date(rec['date']),
                 'fig': portrait(rec, 'kk-story-ph'), 'dek': esc(rec['dek']),
                 'body': '\n'.join(blocks), 'invite': invite()}

    open(url, 'w', encoding='utf-8').write(
        shell(rec['title'], rec['dek'], page,
              og_image=rec.get('photo') or 'sk-logo.png',
              extra_head=ld, canonical=SITE + url))
    return url


def _json(s):
    import json
    return json.dumps(str(s), ensure_ascii=False)


# ---------------------------------------------------------------- homepage
START, END = '<!-- STORIES:START -->', '<!-- STORIES:END -->'


def build_homepage(recs):
    idx = open('index.html', encoding='utf-8').read()
    if START not in idx or END not in idx:
        sys.exit('index.html is missing the %s / %s markers' % (START, END))
    if recs:
        cards = '\n'.join('''      <article class="kk-card">
        %(fig)s
        <div class="kk-card-text">
          <h3><a href="%(url)s">%(title)s</a></h3>
          <p>%(dek)s</p>
          <p class="kk-by">%(name)s</p>
        </div>
      </article>''' % {'fig': portrait(r, 'kk-card-ph'), 'url': PREFIX + r['slug'] + '.html',
                       'title': esc(r['title']), 'dek': esc(r['dek']), 'name': esc(r['name'])}
                      for r in recs[:3])
        block = '''
<section class="sec" id="mukha">
  <div class="wrap">
    <div class="head">
      <span class="kicker">Kuwentong Kabataan</span>
      <h2>Mga mukha ng Pamplona Uno</h2>
      <p>%s</p>
    </div>
    <div class="kk-grid">
%s
    </div>
    <div style="margin-top:var(--sp-5)">
      <a class="btn btn-solid" href="%s">Basahin lahat ng kuwento
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
      </a>
    </div>
  </div>
</section>
''' % (esc(INTRO), cards, INDEX)
    else:
        block = '\n'
    a = idx.index(START) + len(START)
    b = idx.index(END)
    open('index.html', 'w', encoding='utf-8').write(idx[:a] + block + idx[b:])


def main():
    if not os.path.isdir('stories'):
        os.makedirs('stories')
    recs = read_records()
    # a story that is no longer published should not leave its page behind
    keep = {PREFIX + r['slug'] + '.html' for r in recs}
    for old in glob.glob(PREFIX + '*.html'):
        if old not in keep:
            os.remove(old)
            print('removed', old)
    build_index(recs)
    for r in recs:
        print('built', build_story(r))
    build_homepage(recs)
    print('built %s with %d published story/stories' % (INDEX, len(recs)))
    print('now run: python3 sync_pages.py')


if __name__ == '__main__':
    main()
