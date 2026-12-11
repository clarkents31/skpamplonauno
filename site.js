(function(){
"use strict";
  "use strict";

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* mobile nav */
  var btn = document.getElementById('menuBtn');
  var nav = document.getElementById('navMain');
  if (btn && nav) btn.addEventListener('click', function(){
    var open = nav.getAttribute('data-open') === 'true';
    nav.setAttribute('data-open', String(!open));
    btn.setAttribute('aria-expanded', String(!open));
    btn.setAttribute('aria-label', !open ? 'Close navigation menu' : 'Open navigation menu');
  });
  if (nav) nav.addEventListener('click', function(e){
    if (e.target.closest && e.target.closest('a')) {
      nav.setAttribute('data-open','false');
      btn.setAttribute('aria-expanded','false');
    }
  });

  /* Nav dropdowns: a disclosure on desktop, a plain labelled list in the mobile panel.
     Works with pointer, touch and keyboard; only one is open at a time. */
  (function(){
    var dds = Array.prototype.slice.call(document.querySelectorAll('.nav-dd'));
    if (!dds.length) return;
    var wide = window.matchMedia('(min-width:1341px)');
    var groups = dds.map(function(dd){
      var btn = dd.querySelector('.nav-dd-btn'), menu = dd.querySelector('.nav-dd-menu');
      return (btn && menu) ? { dd:dd, btn:btn, menu:menu } : null;
    }).filter(Boolean);

    function shut(g, focus){
      g.menu.hidden = true;
      g.btn.setAttribute('aria-expanded','false');
      if (focus) g.btn.focus();
    }
    function shutAll(except){
      groups.forEach(function(g){ if (g !== except && wide.matches) shut(g, false); });
    }
    function open(g){
      shutAll(g);
      g.menu.hidden = false;
      g.btn.setAttribute('aria-expanded','true');
    }
    function sync(){
      groups.forEach(function(g){
        if (wide.matches) { shut(g, false); }
        else { g.menu.hidden = false; g.btn.setAttribute('aria-expanded','false'); }
      });
    }
    sync();
    (wide.addEventListener ? wide.addEventListener('change', sync) : wide.addListener(sync));

    groups.forEach(function(g){
      /* pointerdown beats the document handler to the punch on touch, where a tap
         would otherwise open and immediately close the menu */
      g.btn.addEventListener('click', function(e){
        e.stopPropagation();
        g.menu.hidden ? open(g) : shut(g, false);
      });
      g.btn.addEventListener('keydown', function(e){
        if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
          if (e.key === 'ArrowDown') {
            e.preventDefault(); open(g);
            var first = g.menu.querySelector('a'); if (first) first.focus();
          }
        }
      });
      g.menu.addEventListener('keydown', function(e){
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        var links = Array.prototype.slice.call(g.menu.querySelectorAll('a'));
        var i = links.indexOf(document.activeElement);
        if (i < 0) return;
        e.preventDefault();
        var next = links[i + (e.key === 'ArrowDown' ? 1 : -1)];
        if (next) next.focus(); else if (e.key === 'ArrowUp') g.btn.focus();
      });
      g.menu.addEventListener('click', function(e){ if (e.target.closest('a')) shut(g, false); });
    });

    document.addEventListener('keydown', function(e){
      if (e.key !== 'Escape' || !wide.matches) return;
      groups.forEach(function(g){ if (!g.menu.hidden) shut(g, true); });
    });
    document.addEventListener('click', function(e){
      if (!wide.matches) return;
      groups.forEach(function(g){ if (!g.menu.hidden && !g.dd.contains(e.target)) shut(g, false); });
    });
    document.addEventListener('focusin', function(e){
      if (!wide.matches) return;
      groups.forEach(function(g){ if (!g.menu.hidden && !g.dd.contains(e.target)) shut(g, false); });
    });
  })();

  /* scroll progress, sticky header state, back to top */
  var bar = document.getElementById('progress');
  var head = document.querySelector('header.site');
  var top = document.getElementById('toTop');
  var ticking = false;
  function onScroll(){
    var y = window.scrollY || document.documentElement.scrollTop;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.width = (max > 0 ? (y / max) * 100 : 0) + '%';
    if (head) head.classList.toggle('scrolled', y > 12);
    if (top) top.classList.toggle('show', y > 700);
    ticking = false;
  }
  window.addEventListener('scroll', function(){
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive:true });
  onScroll();
  if (top) top.addEventListener('click', function(){
    window.scrollTo({ top:0, behavior: reduce ? 'auto' : 'smooth' });
  });

  /* count-up stats */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        var el = en.target;
        cio.unobserve(el);
        var target = parseFloat(el.getAttribute('data-count'));
        var div = parseFloat(el.getAttribute('data-div') || '1');
        var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
        var suffix = el.getAttribute('data-suffix') || '';
        if (reduce) return;
        var started = null, dur = 1400;
        function step(ts){
          if (!started) started = ts;
          var t = Math.min((ts - started) / dur, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          var val = (target * eased) / div;
          el.textContent = (dec ? val.toFixed(dec) : Math.round(val).toLocaleString('en-US')) + suffix;
          if (t < 1) requestAnimationFrame(step); else el.classList.add('counted');
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function(c){ cio.observe(c); });
  }


  /* project filter + search */
  var grid = document.getElementById('projGrid');
  if (grid) {
    var tiles = Array.prototype.slice.call(grid.querySelectorAll('.tile'));
    var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
    var search = document.getElementById('projSearch');
    var countEl = document.getElementById('projCount');
    var emptyEl = document.getElementById('projEmpty');
    var active = 'all';

    chips.forEach(function(c){
      var f = c.getAttribute('data-filter');
      var n = f === 'all' ? tiles.length : tiles.filter(function(t){ return t.getAttribute('data-cat') === f; }).length;
      var badge = c.querySelector('.chip-n');
      if (badge) badge.textContent = n;
    });

    function apply(){
      var q = (search ? search.value : '').trim().toLowerCase();
      var shown = 0;
      tiles.forEach(function(t){
        var okCat = active === 'all' || t.getAttribute('data-cat') === active;
        var okText = !q || t.textContent.toLowerCase().indexOf(q) !== -1;
        var show = okCat && okText;
        t.hidden = !show;
        if (show) shown++;
      });
      emptyEl.hidden = shown !== 0;
      countEl.textContent = shown === tiles.length
        ? 'Ipinapakita ang lahat ng ' + tiles.length + ' na proyekto.'
        : 'Ipinapakita ang ' + shown + ' sa ' + tiles.length + ' na proyekto.';
    }

    chips.forEach(function(c){
      c.addEventListener('click', function(){
        active = c.getAttribute('data-filter');
        chips.forEach(function(o){
          var on = o === c;
          o.classList.toggle('is-on', on);
          o.setAttribute('aria-pressed', String(on));
        });
        apply();
      });
    });
    if (search) search.addEventListener('input', apply);
    apply();
  }


  /* gallery: albums, paging, lightbox */
  var galGrid = document.getElementById('galGrid');
  if (galGrid) {
    var gals = Array.prototype.slice.call(galGrid.querySelectorAll('.gal'));
    var galChips = Array.prototype.slice.call(document.querySelectorAll('[data-album].chip'));
    var galCount = document.getElementById('galCount');
    var galEmpty = document.getElementById('galEmpty');
    var moreWrap = document.querySelector('.gal-more');
    var moreBtn = document.getElementById('galMore');
    var allBtn = document.getElementById('galAll');
    var PAGE = 12, shownMax = PAGE, album = 'all', matches = [];

    galChips.forEach(function(c){
      var k = c.getAttribute('data-album');
      var n = k === 'all' ? gals.length : gals.filter(function(g){ return g.getAttribute('data-album') === k; }).length;
      var badge = c.querySelector('.chip-n'); if (badge) badge.textContent = n;
    });

    function render(){
      matches = gals.filter(function(g){ return album === 'all' || g.getAttribute('data-album') === album; });
      gals.forEach(function(g){ g.hidden = true; });
      matches.slice(0, shownMax).forEach(function(g){ g.hidden = false; });
      galEmpty.hidden = matches.length !== 0;
      var left = Math.max(0, matches.length - shownMax);
      moreWrap.hidden = left === 0;
      moreBtn.textContent = 'Magpakita pa (' + Math.min(PAGE, left) + ' sa ' + left + ' natitira)';
      allBtn.hidden = left <= PAGE;
      galCount.textContent = matches.length === 0 ? '' :
        'Ipinapakita ang ' + Math.min(shownMax, matches.length) + ' sa ' + matches.length + ' na litrato.';
      gals.forEach(function(g){ g.setAttribute('tabindex', g.hidden ? '-1' : '0'); });
    }
    galChips.forEach(function(c){
      c.addEventListener('click', function(){
        album = c.getAttribute('data-album'); shownMax = PAGE;
        galChips.forEach(function(o){
          var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on));
        });
        render();
      });
    });
    moreBtn.addEventListener('click', function(){
      var first = Math.min(shownMax, matches.length);
      shownMax += PAGE; render();
      if (matches[first]) matches[first].focus();
    });
    allBtn.addEventListener('click', function(){ shownMax = matches.length; render(); });
    render();

    /* lightbox */
    var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg'),
        lbCap = document.getElementById('lbCap'), lbCount = document.getElementById('lbCount'),
        lbClose = document.getElementById('lbClose'), lbPrev = document.getElementById('lbPrev'),
        lbNext = document.getElementById('lbNext'), idx = 0, lastFocus = null;

    function show(i){
      var visible = matches.slice(0, shownMax);
      if (!visible.length) return;
      idx = (i + visible.length) % visible.length;
      var fig = visible[idx], img = fig.querySelector('img');
      lbImg.innerHTML = '';
      if (img) {
        var c = document.createElement('img');
        c.src = img.getAttribute('src'); c.alt = img.getAttribute('alt') || '';
        lbImg.appendChild(c);
      } else {
        var ph = document.createElement('div');
        ph.className = 'lb-ph';
        ph.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="m4 18 5-5 4 4 3-3 4 4"/></svg><span>Wala pang litrato sa slot na ito.</span>';
        lbImg.appendChild(ph);
      }
      var cap = fig.querySelector('figcaption');
      lbCap.innerHTML = cap ? cap.innerHTML : '';
      lbCount.textContent = (idx + 1) + ' / ' + visible.length;
    }
    function open(i){
      lastFocus = document.activeElement;
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      show(i);
      lbClose.focus();
    }
    function close(){
      lb.hidden = true;
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    gals.forEach(function(g){
      g.addEventListener('click', function(){ open(matches.slice(0, shownMax).indexOf(g)); });
      g.addEventListener('keydown', function(e){
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(matches.slice(0, shownMax).indexOf(g)); }
      });
    });
    lbClose.addEventListener('click', close);
    lbPrev.addEventListener('click', function(){ show(idx - 1); });
    lbNext.addEventListener('click', function(){ show(idx + 1); });
    lb.addEventListener('click', function(e){ if (e.target === lb) close(); });
    document.addEventListener('keydown', function(e){
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') {
        var f = [lbClose, lbPrev, lbNext];
        var i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }


  /* theme toggle (per-browser preference) */
  var root = document.documentElement, themeBtn = document.getElementById('themeBtn');
  if (!themeBtn) themeBtn = document.createElement('button');
  function readTheme(){
    try { return localStorage.getItem('skp1-theme'); } catch (e) { return null; }
  }
  function setTheme(t, save){
    root.setAttribute('data-theme', t);
    themeBtn.setAttribute('aria-label', t === 'dark' ? 'Gamitin ang light mode' : 'Gamitin ang dark mode');
    if (save) { try { localStorage.setItem('skp1-theme', t); } catch (e) {} }
  }
  var saved = readTheme();
  setTheme(saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'), false);
  themeBtn.addEventListener('click', function(){
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
  });

  /* scrollspy: highlight the section you are reading */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('nav.main a[href^="#"]'));
  var sections = navLinks.map(function(a){ return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
  if (sections.length && 'IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (!en.isIntersecting) return;
        navLinks.forEach(function(a){
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function(sec){ spy.observe(sec); });
  }

  var yr = document.getElementById('yr'); if (yr) yr.textContent = String(new Date().getFullYear());

  /* scroll reveal, skipped when reduced motion is preferred */
  if (!reduce && 'IntersectionObserver' in window) {
    var targets = document.querySelectorAll('.sec > .wrap > .head, .card, .person, .post, .fact, .formcta, .tile');
    for (var i=0;i<targets.length;i++) targets[i].classList.add('reveal');
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function(t){ io.observe(t); });
  }

  /* news page: category + search filter */
  var blogList = document.getElementById('blogList');
  if (blogList) {
    var posts = Array.prototype.slice.call(blogList.querySelectorAll('.bpost'));
    var bChips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-filter]'));
    var bSearch = document.getElementById('postSearch');
    var bCount = document.getElementById('postCount');
    var bEmpty = document.getElementById('postEmpty');
    var bActive = 'all';
    function applyPosts(){
      var q = (bSearch ? bSearch.value : '').trim().toLowerCase();
      var shown = 0;
      posts.forEach(function(a){
        var pill = a.querySelector('.pill');
        var cat = pill ? pill.textContent.trim() : '';
        var ok = (bActive === 'all' || cat === bActive) && (!q || a.textContent.toLowerCase().indexOf(q) !== -1);
        a.hidden = !ok; if (ok) shown++;
      });
      bEmpty.hidden = shown !== 0;
      bCount.textContent = shown === posts.length
        ? 'Ipinapakita ang lahat ng ' + posts.length + ' na balita.'
        : 'Ipinapakita ang ' + shown + ' sa ' + posts.length + ' na balita.';
    }
    bChips.forEach(function(c){
      c.addEventListener('click', function(){
        bActive = c.getAttribute('data-filter');
        bChips.forEach(function(o){
          var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on));
        });
        applyPosts();
      });
    });
    if (bSearch) bSearch.addEventListener('input', applyPosts);
    applyPosts();
    /* open the post named in the address bar */
    if (location.hash) {
      var target = document.querySelector(location.hash + ' .bpost-more');
      if (target) { target.open = true; target.scrollIntoView({ block: 'center' }); }
    }
  }

  /* projects page: category + search filter */
  var pList = document.getElementById('pList');
  if (pList) {
    var pcards = Array.prototype.slice.call(pList.querySelectorAll('.pcard'));
    var pChips = Array.prototype.slice.call(document.querySelectorAll('.chip[data-pf]'));
    var pSearch = document.getElementById('pSearch');
    var pCount = document.getElementById('pCount');
    var pEmpty = document.getElementById('pEmpty');
    var pActive = 'all';
    function applyP(){
      var q = (pSearch ? pSearch.value : '').trim().toLowerCase();
      var shown = 0;
      pcards.forEach(function(c){
        var ok = (pActive === 'all' || c.getAttribute('data-cat') === pActive)
              && (!q || c.textContent.toLowerCase().indexOf(q) !== -1);
        c.hidden = !ok; if (ok) shown++;
      });
      pEmpty.hidden = shown !== 0;
      pCount.textContent = shown === pcards.length
        ? 'Ipinapakita ang lahat ng ' + pcards.length + ' na proyekto.'
        : 'Ipinapakita ang ' + shown + ' sa ' + pcards.length + ' na proyekto.';
    }
    pChips.forEach(function(c){
      c.addEventListener('click', function(){
        pActive = c.getAttribute('data-pf');
        pChips.forEach(function(o){
          var on = o === c; o.classList.toggle('is-on', on); o.setAttribute('aria-pressed', String(on));
        });
        applyP();
      });
    });
    if (pSearch) pSearch.addEventListener('input', applyP);
    applyP();
    if (location.hash) {
      var t = document.querySelector(location.hash);
      if (t && t.classList.contains('pcard')) {
        t.classList.add('pcard-hl');
        t.scrollIntoView({ block: 'center' });
      }
    }
  }

  /* share bar */
  var shareFb = document.getElementById('shareFb'), copyBtn = document.getElementById('copyLink'),
      shareNote = document.getElementById('shareNote');
  if (shareFb) {
    var here = location.href.split('#')[0];
    if (/^https?:/.test(here)) {
      shareFb.href = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(here);
    }
  }
  if (copyBtn) {
    copyBtn.addEventListener('click', function(){
      var url = location.href.split('#')[0];
      function fallback(){
        shareNote.textContent = 'Kopyahin ang link mula sa address bar ng browser.';
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function(){
          shareNote.textContent = 'Nakopya na ang link. I-paste mo na lang kahit saan.';
        }).catch(fallback);
      } else { fallback(); }
    });
  }

  /* ---------- SK Assistant ---------- */
  /* Most questions are answered locally with no model call. Only an unmatched
     question goes to Claude, with a compact brief and a short-answer rule. */

  var FAQ = [
    { k:['register','rehistro','magparehistro','sumali','join','sign up','maging member','miyembro','kk member'],
      a:'Mag-register sa opisyal na form: https://forms.gle/tjdJUrCSBDqjmK2N7\nIhanda ang buong pangalan, petsa ng kapanganakan, address sa Pamplona Uno, at contact number. Dalhin din ang proof of residency (barangay certificate, valid ID, o school ID).' },
    { k:['qualified','kwalipikado','edad','age','pwede ba ako','sino pwede','requirements sa kk','eligible'],
      a:'KK member ka kung Filipino citizen ka, 15 hanggang 30 taong gulang, at anim na buwan ka nang naninirahan sa Barangay Pamplona Uno.' },
    { k:['proyekto','project','programa','program','ano ang ginagawa','services','serbisyo'],
      a:'Sampung proyekto ang mayroon kami:\n• Fire extinguisher distribution\n• Cash assistance para sa kolehiyo\n• School supplies at book distribution\n• Libreng unlimited print\n• SK Sports at barangay league\n• Mobile Legends tournament\n• Food cart project\n• Trash can donation sa paaralan\n• Gift giving sa kabataan\nBuong detalye: proyekto.html' },
    { k:['chairperson','chairman','chairwoman','namumuno','pinuno','sino ang opisyal','officials','opisyal','kagawad','secretary','tesorero','treasurer'],
      a:'Hannah Joy Magdales ang SK Chairperson. Kasama sa konseho sina Clark Trinidad (Youth Empowerment), Eric Antonio Jr. (Sports and Recreation), Mariella Ordoño (Health and Sanitation), at Edcel Banggoy (SK Secretary). Nasa Officials section ang buong listahan.' },
    { k:['print','printing','xerox','libreng print'],
      a:'Oo, may Libreng Unlimited Print kami para sa school requirements ng mga estudyante — walang bayad at walang limitasyon. Hindi pa naka-anunsyo ang oras at lokasyon ng serbisyo; i-check ang aming Facebook page.' },
    { k:['cash assistance','tulong pinansyal','ayuda','scholarship','kolehiyo','college','pang-aral','educational'],
      a:'May Cash Assistance para sa Kolehiyo kami. Dalhin ang certificate of enrollment, valid ID, at proof of residency sa SK office. Hindi pa naka-anunsyo ang halaga at deadline — abangan sa aming Facebook page.' },
    { k:['sports','league','basketball','laro','palakasan','ml','mobile legends','tournament','esports'],
      a:'May SK Sports at Barangay League kami, kasama ang SK League Championship, at may Mobile Legends tournament na libreng sali at bukas sa lahat ng KK member. Ia-anunsyo ang registration at schedule sa aming Facebook page.' },
    { k:['contact','email','number','numero','tawag','address','opisina','office','saan kayo','location','hall'],
      a:'SK Office: Pamplona Uno Barangay Hall, Alabang–Zapote Road cor. Trinidad, Las Piñas.\nEmail: sangguniangkabataanp1@gmail.com\nFacebook: facebook.com/SKKTPP2018 (pinakamabilis sumagot)\nBarangay hall: (02) 8403 1882' },
    { k:['emergency','sunog','fire','aksidente','tulong agad','ambulansya','rescue'],
      a:'Sa emergency, tumawag agad sa 911. Ito rin ang hotline ng Las Piñas DRRM. Ang barangay hall ay (02) 8403 1882.' },
    { k:['assembly','pulong','meeting','konsultasyon'],
      a:'Idinaraos ang KK assembly nang hindi bababa sa isang beses kada anim na buwan. Ia-anunsyo ang susunod na petsa sa aming Facebook page at sa Balita section.' },
    { k:['pondo','fund','budget','saan napupunta','magkano ang pondo','transparency'],
      a:'Sampung porsyento ng general fund ng barangay ang nakalaan sa SK, at ginagastos ayon sa CBYDP at ABYIP na kinonsulta sa Katipunan ng Kabataan. Nasa Transparency board ang mga dokumento.' },
    { k:['comelec','boto','bumoto','eleksyon','election','halalan'],
      a:'Magkaiba ang dalawa: ang KK registration namin ang maglalagay sa iyo sa listahan ng mga programa, habang ang COMELEC registration ang kailangan para makaboto sa SK election. Ginagawa ang COMELEC registration sa opisyal nilang registration period.' },
    { k:['volunteer','magboluntaryo','tumulong','makatulong'],
      a:'Welcome ang volunteers! Magparehistro bilang KK member, tapos mag-message sa aming Facebook page kung anong klaseng tulong ang kaya mong ibigay — clean-up drive, gift giving, o mga aktibidad.' },
    { k:['ano ang sk','what is sk','sangguniang kabataan','ano ang kk','katipunan ng kabataan'],
      a:'Ang Sangguniang Kabataan ang inihalal na youth council ng barangay sa ilalim ng RA 10742. Binubuo ito ng chairperson at pitong kagawad na tatlong taon ang termino, at inihalal ng Katipunan ng Kabataan — ang lahat ng rehistradong kabataang 15 hanggang 30 sa barangay.' }
  ];

  function norm(t){
    return (t || '').toLowerCase()
      .replace(/[à-å]/g,'a').replace(/[è-ë]/g,'e').replace(/[ì-ï]/g,'i')
      .replace(/[ò-ö]/g,'o').replace(/[ù-ü]/g,'u').replace(/ñ/g,'n')
      .replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  }
  function localAnswer(q){
    var n = norm(q), best = null, score = 0;
    FAQ.forEach(function(e){
      var s = 0;
      e.k.forEach(function(key){ if (n.indexOf(norm(key)) !== -1) s += norm(key).split(' ').length; });
      if (s > score) { score = s; best = e; }
    });
    return score > 0 ? best.a : null;
  }

  /* compact brief: only what the model needs when nothing matched locally */
  var BRIEF = [
    'Ikaw ang SK Assistant ng Sangguniang Kabataan ng Barangay Pamplona Uno, Las Pinas City.',
    'SAGOT: 2-3 pangungusap lang, wala pang 60 salita. Sagutin sa wikang ginamit ng nagtanong.',
    'Huwag mag-imbento ng petsa, halaga, numero, o pangalan. Kung wala sa ibaba, sabihin na hindi pa',
    'naka-anunsyo at ituro ang facebook.com/SKKTPP2018. Walang legal, medikal, o pulitikang payo.',
    'Emergency: 911.',
    'DATOS: KK = 15-30 anyos, 6 na buwan residente. Register: forms.gle/tjdJUrCSBDqjmK2N7.',
    'SK = chairperson + 7 kagawad, RA 10742, 3 taong termino, 10% ng barangay general fund.',
    'Chairperson: Hannah Joy Magdales. Kagawad: Clark Trinidad, Eric Antonio Jr., Mariella Ordono.',
    'Secretary: Edcel Banggoy. Proyekto: fire extinguisher, cash assistance sa kolehiyo, school supplies,',
    'libreng print, book distribution, SK league, ML tournament, food cart, trash can donation, gift giving.',
    'Email sangguniangkabataanp1@gmail.com. Barangay hall (02) 8403 1882. KK assembly kada 6 na buwan.'
  ].join('\n');

  var MAX_AI = 8;   /* kada bisita, para hindi lumobo ang gastos */

  function el(tag, cls, text){
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function buildChat(sample){
    var hasAI = typeof sample === 'function';
    var fab = el('button','chat-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label','Magtanong sa SK Assistant');
    fab.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true">'
      + '<path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.3-.6L3 21l1.8-5a8.3 8.3 0 0 1-.8-4.5 8.4 8.4 0 0 1 8.5-7.4 8.4 8.4 0 0 1 8.5 7.4z"/></svg>'
      + '<span>Magtanong</span>';

    var panel = el('div','chat-panel');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label','SK Assistant');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="chat-head">'
      + '<div><b>SK Assistant</b><span>Sagot tungkol sa SK Pamplona Uno</span></div>'
      + '<button type="button" class="chat-x" aria-label="Isara ang chat">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
      + '</button></div>'
      + '<div class="chat-log" id="chatLog" role="log" aria-live="polite" aria-atomic="false"></div>'
      + '<div class="chat-sugs" id="chatSugs"></div>'
      + '<form class="chat-form" id="chatForm">'
      + '<label class="sr-only" for="chatInput">Ang tanong mo</label>'
      + '<input id="chatInput" type="text" autocomplete="off" maxlength="300" placeholder="Magtanong tungkol sa SK…">'
      + '<button type="submit" class="chat-send" aria-label="Ipadala ang tanong">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>'
      + '</button></form>'
      + '<p class="chat-foot"></p>';

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    var log = panel.querySelector('#chatLog');
    var form = panel.querySelector('#chatForm');
    var input = panel.querySelector('#chatInput');
    var sugs = panel.querySelector('#chatSugs');
    var closeBtn = panel.querySelector('.chat-x');
    var busy = false, aiUsed = 0, lastQ = '', lastA = '';
    panel.querySelector('.chat-foot').textContent = hasAI
      ? 'Sagot ng AI gamit ang impormasyon sa website na ito. Kung mahalaga, kumpirmahin sa SK office.'
      : 'Mga handang sagot mula sa website na ito. Para sa ibang tanong, mag-message sa aming Facebook page.';

    function bubble(who, text){
      var row = el('div','chat-row chat-' + who);
      var bub = el('div','chat-bub', text);
      row.appendChild(bub);
      log.appendChild(row);
      log.scrollTop = log.scrollHeight;
      return bub;
    }

    bubble('bot','Kumusta! Ako ang SK Assistant ng Pamplona Uno. Magtanong tungkol sa mga proyekto, sa rehistro sa KK, o sa mga opisyal.');

    ['Paano mag-register sa KK?','Ano ang mga proyekto ninyo?','Sino ang SK chairperson?','May libreng print ba?']
      .forEach(function(q){
        var c = el('button','chat-sug', q);
        c.type = 'button';
        c.addEventListener('click', function(){ input.value = q; form.requestSubmit(); });
        sugs.appendChild(c);
      });

    function setBusy(on){
      busy = on;
      input.disabled = on;
      form.querySelector('.chat-send').disabled = on;
    }

    form.addEventListener('submit', function(e){
      e.preventDefault();
      var q = input.value.trim();
      if (!q || busy) return;
      bubble('me', q);
      input.value = '';
      sugs.hidden = true;

      /* repeated question: reuse the last answer, no call */
      if (norm(q) === norm(lastQ) && lastA) { bubble('bot', lastA); return; }

      /* answered from the page itself: no model call at all */
      var local = localAnswer(q);
      if (local) { bubble('bot', local); lastQ = q; lastA = local; return; }

      if (!hasAI) {
        bubble('bot','Hindi ko pa masagot iyan dito. Mag-message po sa aming Facebook page (facebook.com/SKKTPP2018) o sa sangguniangkabataanp1@gmail.com at sasagutin namin.');
        return;
      }

      if (aiUsed >= MAX_AI) {
        bubble('bot','Marami na tayong napag-usapan. Para sa iba pang tanong, mag-message po sa facebook.com/SKKTPP2018 o sa sangguniangkabataanp1@gmail.com.');
        return;
      }

      setBusy(true);
      aiUsed++;
      var out = bubble('bot','Nag-iisip…');
      out.classList.add('chat-wait');

      sample(BRIEF + '\n\nTANONG: ' + q, {
        cache: false,
        modelTier: 'quick',
        onText: function(ev){
          out.classList.remove('chat-wait');
          out.textContent = ev.text;
          log.scrollTop = log.scrollHeight;
        }
      }).then(function(res){
        out.classList.remove('chat-wait');
        out.textContent = res.text || 'Pasensya na, walang nabuong sagot. Subukan ulit.';
        lastQ = q; lastA = out.textContent;
        setBusy(false);
        input.focus();
      }).catch(function(err){
        out.classList.remove('chat-wait');
        var code = err && err.code;
        if (code === 'rate_limited') {
          out.textContent = 'Marami pong gumagamit ngayon. Subukan ulit mamaya, o mag-message sa aming Facebook page.';
        } else if (code === 'not_granted') {
          out.textContent = 'Hindi available ang assistant dito. Mag-message po sa facebook.com/SKKTPP2018';
        } else {
          out.textContent = 'Pasensya na, may problema sa pagsagot. Mag-message po sa aming Facebook page o sa sangguniangkabataanp1@gmail.com';
        }
        setBusy(false);
      });
    });

    var lastFocus = null;
    function open(){
      lastFocus = document.activeElement;
      panel.hidden = false;
      fab.classList.add('is-open');
      setTimeout(function(){ input.focus(); }, 60);
    }
    function close(){
      panel.hidden = true;
      fab.classList.remove('is-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    fab.addEventListener('click', function(){ panel.hidden ? open() : close(); });
    closeBtn.addEventListener('click', close);
    document.addEventListener('keydown', function(e){
      if (e.key === 'Escape' && !panel.hidden) close();
    });
  }

  /* The assistant always loads with its built-in answers. Where the Claude runtime
     is present it also handles questions the built-in answers do not cover. */
  var _c = window.claude;
  if (_c && _c.use) {
    var settled = false;
    var fallback = setTimeout(function(){
      if (!settled) { settled = true; buildChat(null); }
    }, 4000);
    _c.use('sample').then(function(sample){
      if (settled) return;
      settled = true; clearTimeout(fallback);
      buildChat(sample || null);
    }).catch(function(){
      if (settled) return;
      settled = true; clearTimeout(fallback);
      buildChat(null);
    });
  } else {
    buildChat(null);
  }

  /* ---------- motion layer ---------- */
  if (!reduce) {
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;

    /* 1. 3D tilt + cursor spotlight on cards */
    var cards = document.querySelectorAll('.tile, .person, .pcard, .card, .bpost, .gal');
    if (fine) {
      Array.prototype.forEach.call(cards, function(c){
        c.classList.add('tilt','spot');
        var raf = 0;
        c.addEventListener('pointermove', function(e){
          if (raf) return;
          raf = requestAnimationFrame(function(){
            raf = 0;
            var r = c.getBoundingClientRect();
            var px = (e.clientX - r.left) / r.width;
            var py = (e.clientY - r.top) / r.height;
            c.style.setProperty('--mx', (px * 100) + '%');
            c.style.setProperty('--my', (py * 100) + '%');
            c.classList.add('is-tilting');
            c.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * 5).toFixed(2)
              + 'deg) rotateY(' + ((px - 0.5) * 5).toFixed(2) + 'deg) translateY(-3px)';
          });
        }, { passive:true });
        c.addEventListener('pointerleave', function(){
          c.classList.remove('is-tilting');
          c.style.transform = '';
        });
      });
    }

    /* 2. parallax on the hero decoration */
    var blobs = document.querySelectorAll('.hero .blob, .pagehead .blob');
    var rings = document.querySelector('.rings');
    if (blobs.length || rings) {
      var pTick = false;
      window.addEventListener('scroll', function(){
        if (pTick) return;
        pTick = true;
        requestAnimationFrame(function(){
          pTick = false;
          var y = window.scrollY || 0;
          if (y > 900) return;
          Array.prototype.forEach.call(blobs, function(bl, i){
            bl.style.transform = 'translate3d(0,' + (y * (0.06 + i * 0.04)).toFixed(1) + 'px,0)';
          });
          if (rings) rings.style.transform = 'translate(-50%,-50%) translateY(' + (y * 0.1).toFixed(1) + 'px)';
        });
      }, { passive:true });
    }

    /* 3. directional reveals */
    var revs = document.querySelectorAll('.reveal');
    Array.prototype.forEach.call(revs, function(r, i){
      if (r.classList.contains('fact') || r.classList.contains('post')) r.classList.add('from-left');
      else if (i % 3 === 2) r.classList.add('from-right');
    });

    /* 4. progress ring on the back-to-top button */
    var tt = document.getElementById('toTop');
    if (tt) {
      var ns = 'http://www.w3.org/2000/svg';
      var svg = document.createElementNS(ns,'svg');
      svg.setAttribute('class','ring'); svg.setAttribute('viewBox','0 0 60 60');
      svg.setAttribute('aria-hidden','true');
      ['trk','bar'].forEach(function(cls){
        var c = document.createElementNS(ns,'circle');
        c.setAttribute('class',cls); c.setAttribute('cx','30'); c.setAttribute('cy','30'); c.setAttribute('r','27');
        svg.appendChild(c);
      });
      tt.appendChild(svg);
      var circ = 2 * Math.PI * 27;
      tt.style.setProperty('--circ', circ.toFixed(1));
      var rTick = false;
      window.addEventListener('scroll', function(){
        if (rTick) return;
        rTick = true;
        requestAnimationFrame(function(){
          rTick = false;
          var max = document.documentElement.scrollHeight - window.innerHeight;
          var pct = max > 0 ? Math.min((window.scrollY || 0) / max, 1) : 0;
          tt.style.setProperty('--off', (circ * (1 - pct)).toFixed(1));
        });
      }, { passive:true });
    }
  }

  /* ---------- eligibility checker ---------- */
  var quiz = document.getElementById('quiz');
  if (quiz) {
    var qcards = Array.prototype.slice.call(quiz.querySelectorAll('.qcard'));
    var qsteps = Array.prototype.slice.call(quiz.querySelectorAll('.qstep'));
    var qres = quiz.querySelector('.qresult');
    var qwhy = document.getElementById('qresWhy');
    var answers = [];

    var WHY = [
      'Ang Katipunan ng Kabataan ay para sa mga 15 hanggang 30 taong gulang. Balikan mo kami pagsapit ng 15, o kung lampas ka na sa 30, bukas pa rin ang aming mga aktibidad sa komunidad.',
      'Kailangan ng anim na buwang paninirahan sa Barangay Pamplona Uno bago maging KK member. Balikan mo kami kapag umabot na, at samantala welcome ka sa aming mga open na aktibidad.',
      'Ang Katipunan ng Kabataan ay para sa mga Filipino citizen, ayon sa Republic Act No. 10742. Pero welcome ka pa rin sa mga aktibidad na bukas sa lahat ng residente.'
    ];

    function showCard(i){
      qcards.forEach(function(c, n){ c.classList.toggle('is-on', n === i); });
      qsteps.forEach(function(s, n){ s.classList.toggle('is-on', n <= i && i < 3); });
    }

    quiz.addEventListener('click', function(e){
      var opt = e.target.closest('.qopt');
      if (!opt) return;
      var card = opt.closest('.qcard');
      var idx = parseInt(card.getAttribute('data-q'), 10);
      answers[idx] = opt.getAttribute('data-ok') === '1';
      if (idx < 2) {
        showCard(idx + 1);
      } else {
        var failed = answers.indexOf(false);
        var ok = failed === -1;
        qres.classList.toggle('is-yes', ok);
        qres.classList.toggle('is-no', !ok);
        if (!ok && qwhy) qwhy.textContent = WHY[failed];
        showCard(3);
        qres.scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });
        if (ok && !reduce) confetti();
      }
    });

    var again = document.getElementById('qAgain');
    if (again) again.addEventListener('click', function(){
      answers = [];
      qres.classList.remove('is-yes','is-no');
      showCard(0);
      quiz.scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });
    });

    /* a short burst of confetti in the brand colours */
    function confetti(){
      var cv = document.getElementById('qConfetti');
      if (!cv || !cv.getContext) return;
      var ctx = cv.getContext('2d');
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = quiz.clientWidth, h = quiz.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.scale(dpr, dpr);
      var colors = ['#fbbf24','#f59e0b','#2563eb','#1e40af','#dc2626','#16a34a'];
      var bits = [];
      for (var i = 0; i < 90; i++) {
        bits.push({
          x: w / 2 + (Math.random() - 0.5) * 120,
          y: h / 2 - 40,
          vx: (Math.random() - 0.5) * 9,
          vy: -6 - Math.random() * 9,
          s: 5 + Math.random() * 6,
          r: Math.random() * Math.PI,
          vr: (Math.random() - 0.5) * 0.3,
          c: colors[(Math.random() * colors.length) | 0]
        });
      }
      var start = performance.now();
      (function frame(now){
        var t = now - start;
        ctx.clearRect(0, 0, w, h);
        var alive = 0;
        bits.forEach(function(b){
          b.vy += 0.26; b.x += b.vx; b.y += b.vy; b.r += b.vr;
          if (b.y < h + 30) alive++;
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.rotate(b.r);
          ctx.globalAlpha = Math.max(0, 1 - t / 2600);
          ctx.fillStyle = b.c;
          ctx.fillRect(-b.s / 2, -b.s / 2, b.s, b.s * 0.62);
          ctx.restore();
        });
        if (alive && t < 2600) requestAnimationFrame(frame);
        else ctx.clearRect(0, 0, w, h);
      })(start);
    }
  }

  /* ---------- hero particle field ---------- */
  (function(){
    var cv = document.getElementById('heroStars');
    if (!cv || !cv.getContext || reduce) return;
    var hero = cv.parentElement;
    var ctx = cv.getContext('2d');
    var dots = [], w = 0, h = 0, dpr = 1, raf = 0, running = false;

    function size(){
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.max(18, Math.min(46, Math.round(w / 28)));
      dots = [];
      for (var i = 0; i < n; i++) {
        dots.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: 1.3 + Math.random() * 2.1,
          g: Math.random() < 0.25
        });
      }
    }

    function frame(){
      raf = 0;
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        d.x += d.vx; d.y += d.vy;
        if (d.x < -20) d.x = w + 20; else if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20; else if (d.y > h + 20) d.y = -20;
        for (var j = i + 1; j < dots.length; j++) {
          var o = dots[j], dx = d.x - o.x, dy = d.y - o.y, dist = dx * dx + dy * dy;
          if (dist < 16000) {
            ctx.globalAlpha = (1 - dist / 16000) * 0.34;
            ctx.strokeStyle = d.g || o.g ? '#fcd34d' : '#dbe9ff';
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(o.x, o.y); ctx.stroke();
          }
        }
        ctx.globalAlpha = d.g ? 0.95 : 0.66;
        ctx.fillStyle = d.g ? '#fbbf24' : '#e4edff';
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(frame);
    }

    function start(){ if (!running) { running = true; if (!raf) raf = requestAnimationFrame(frame); } }
    function stop(){ running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    size();
    start();

    var rz;
    window.addEventListener('resize', function(){
      clearTimeout(rz);
      rz = setTimeout(function(){ size(); }, 180);
    }, { passive:true });

    /* stop drawing when the hero is scrolled past or the tab is hidden */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(e){
        e[0].isIntersecting ? start() : stop();
      }, { threshold: 0 }).observe(hero);
    }
    document.addEventListener('visibilitychange', function(){
      document.hidden ? stop() : start();
    });
  })();

  /* ---------- résumé request form ---------- */
  var rqForm = document.getElementById('resumeForm');
  if (rqForm) {
    /* Apps Script web app that appends a row to the council's private Sheet. */
    var RQ_ENDPOINT = 'RESUME_ENDPOINT_PENDING';

    /* the record-keeping sentence is only true once the endpoint is wired up */
    (function(){
      var n = document.getElementById('rqSendNote');
      if (n && RQ_ENDPOINT.indexOf('http') === 0) n.hidden = false;
    })();
    var DRAFT_KEY = 'skp1-resume-draft';

    var rqErr = document.getElementById('rqErr');
    var rqErrList = document.getElementById('rqErrList');
    var rqDone = document.getElementById('rqDone');
    var rqFail = document.getElementById('rqFail');
    var rqSubmit = document.getElementById('rqSubmit');
    var rqSave = document.getElementById('rqSave');

    var REPS = {
      educ:  { wrap:'repEduc',  tpl:'tplEduc',  min:1 },
      work:  { wrap:'repWork',  tpl:'tplWork',  min:1 },
      train: { wrap:'repTrain', tpl:'tplTrain', min:1 },
      ref:   { wrap:'repRef',   tpl:'tplRef',   min:2 }
    };

    function addRow(kind, data){
      var cfg = REPS[kind];
      var wrap = document.getElementById(cfg.wrap);
      var node = document.getElementById(cfg.tpl).content.firstElementChild.cloneNode(true);
      if (data) {
        node.querySelectorAll('[data-k]').forEach(function(f){
          if (data[f.getAttribute('data-k')]) f.value = data[f.getAttribute('data-k')];
        });
      }
      node.querySelector('.rep-del').addEventListener('click', function(){
        node.remove();
        if (!wrap.children.length) addRow(kind);
        saveDraft();
      });
      wrap.appendChild(node);
      return node;
    }

    document.querySelectorAll('.rep-add').forEach(function(btn){
      btn.addEventListener('click', function(){
        var row = addRow(btn.getAttribute('data-add'));
        var first = row.querySelector('input,select,textarea');
        if (first) first.focus();
      });
    });

    /* "no work experience yet" hides the repeater rather than demanding entries */
    var noWork = document.getElementById('rqNoWork');
    var workWrap = document.getElementById('workWrap');
    if (noWork) noWork.addEventListener('change', function(){
      workWrap.hidden = noWork.checked;
      saveDraft();
    });

    function readRep(kind){
      var out = [];
      document.getElementById(REPS[kind].wrap).querySelectorAll('.rep-item').forEach(function(item){
        var o = {}, any = false;
        item.querySelectorAll('[data-k]').forEach(function(f){
          var v = (f.value || '').trim();
          o[f.getAttribute('data-k')] = v;
          if (v) any = true;
        });
        if (any) out.push(o);
      });
      return out;
    }

    function fmt(kind, rows){
      return rows.map(function(r){
        if (kind === 'educ')  return [r.school, r.level, r.taon, r.status].filter(Boolean).join(' — ');
        if (kind === 'work')  return [r.posisyon, r.saan, r.kailan, r.ginawa].filter(Boolean).join(' — ');
        if (kind === 'train') return [r.pangalan, r.saan, r.taon].filter(Boolean).join(' — ');
        return [r.pangalan, r.posisyon, r.contact].filter(Boolean).join(' — ');
      }).join('\n');
    }

    /* keep what they typed on their own device until it is sent */
    function saveDraft(){
      try {
        var d = {
          f: {}, educ: readRep('educ'), work: readRep('work'),
          train: readRep('train'), ref: readRep('ref'),
          noWork: noWork ? noWork.checked : false
        };
        ['pangalan','mobile','email','lugar','trabaho','availability','skills','wika','achievements']
          .forEach(function(n){ if (rqForm[n]) d.f[n] = rqForm[n].value; });
        localStorage.setItem(DRAFT_KEY, JSON.stringify(d));
        if (rqSave) { rqSave.hidden = false; rqSave.textContent = 'Naka-save sa device mo.'; }
      } catch (e) {}
    }
    function loadDraft(){
      var d = null;
      try { d = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) {}
      if (!d) return false;
      Object.keys(d.f || {}).forEach(function(n){ if (rqForm[n]) rqForm[n].value = d.f[n]; });
      if (noWork && d.noWork) { noWork.checked = true; workWrap.hidden = true; }
      ['educ','work','train','ref'].forEach(function(k){
        (d[k] || []).forEach(function(row){ addRow(k, row); });
      });
      return true;
    }
    function clearDraft(){ try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} }

    var restored = loadDraft();
    Object.keys(REPS).forEach(function(k){
      var wrap = document.getElementById(REPS[k].wrap);
      while (wrap.children.length < REPS[k].min) addRow(k);
    });
    if (restored && rqSave) { rqSave.hidden = false; rqSave.textContent = 'Ibinalik ang hindi mo pa naipadalang sagot.'; }

    var saveTimer;
    rqForm.addEventListener('input', function(){
      clearTimeout(saveTimer);
      saveTimer = setTimeout(saveDraft, 600);
    });


    /* optional photo: read on the device, embedded straight into the PDF, never uploaded */
    var photoData = null;
    var photoInput = document.getElementById('rqPhoto');
    var photoBox = document.getElementById('rqPhotoBox');
    var photoClear = document.getElementById('rqPhotoClear');
    if (photoInput) {
      photoInput.addEventListener('change', function(){
        var f = photoInput.files && photoInput.files[0];
        if (!f) return;
        if (!/^image\//.test(f.type)) { photoInput.value = ''; return; }
        var fr = new FileReader();
        fr.onload = function(){
          var img = new Image();
          img.onload = function(){
            /* square crop, 400px, so the PDF stays small */
            var side = Math.min(img.width, img.height), c = document.createElement('canvas');
            c.width = c.height = 400;
            c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2,
              side, side, 0, 0, 400, 400);
            photoData = c.toDataURL('image/jpeg', 0.82);
            photoBox.innerHTML = '';
            var prev = document.createElement('img');
            prev.src = photoData; prev.alt = '';
            photoBox.appendChild(prev);
            photoClear.hidden = false;
          };
          img.src = fr.result;
        };
        fr.readAsDataURL(f);
      });
      photoClear.addEventListener('click', function(){
        photoData = null; photoInput.value = ''; photoClear.hidden = true;
        photoBox.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="9" r="3.6"/><path d="M4.5 20.5a7.8 7.8 0 0 1 15 0"/></svg>';
      });
    }

    /* ---- build the résumé PDF in the browser ---- */
    /* ---------------------------------------------------------------
       Résumé PDF. Navy header band, gold accent rules, right-aligned
       dates, two-column skills and references. Single text column so
       applicant-tracking systems can still read it. Rendered at a few
       spacing scales so an entry-level résumé lands on one page.
    ---------------------------------------------------------------- */
    var P_INK   = [31,41,55],
        P_NAVY  = [17,42,78],
        P_MUTED = [99,114,138],
        P_GOLD  = [191,152,69],
        P_HAIR  = [211,219,231],
        P_LIGHT = [173,193,223],
        P_WHITE = [255,255,255];

    function buildPdf(d){
      if (!(window.jspdf && window.jspdf.jsPDF)) return null;
      var scales = [1, 0.96, 0.92, 0.88, 0.84], full = null;
      for (var i = 0; i < scales.length; i++) {
        var doc = renderResume(d, scales[i]);
        if (!doc) return null;
        if (i === 0) full = doc;
        if (doc.getNumberOfPages() === 1) return doc;
      }
      return full;                       /* genuinely long: keep it full size */
    }

    /* the form speaks Taglish so residents understand it; the résumé that
       comes out has to be English, which is what PH employers expect */
    var PDF_EN = {
      'Kahit anong oras / immediately available': 'Immediately available',
      'Pagkatapos ng klase o weekends lang': 'Available after class hours and on weekends',
      'Sa susunod na buwan': 'Available starting next month',
      'Pagkatapos mag-graduate': 'Available after graduation',
      'Nakapagtapos': 'Graduated',
      'Nag-aaral pa': 'Currently enrolled',
      'Natigil muna': 'Studies on hold'
    };
    function en(v){ return PDF_EN[String(v || '').trim()] || v; }

    /* dates are a closed vocabulary, so these are safe to put into English */
    var PDF_MONTHS = {
      enero:'January', pebrero:'February', marso:'March', abril:'April', mayo:'May',
      hunyo:'June', hulyo:'July', agosto:'August', setyembre:'September', septyembre:'September',
      oktubre:'October', nobyembre:'November', disyembre:'December',
      kasalukuyan:'Present', ngayon:'Present', hanggang:'\u2013'
    };
    function enDate(v){
      return String(v || '').replace(/[A-Za-zÀ-ÿ]+/g, function(w){
        var hit = PDF_MONTHS[w.toLowerCase()];
        return hit || w;
      }).replace(/\s{2,}/g, ' ').trim();
    }

    function renderResume(d, s){
      var JS = window.jspdf && window.jspdf.jsPDF;
      if (!JS) return null;
      var doc = new JS({ unit:'pt', format:'a4', compress:true });
      var W = 595.28, H = 841.89, M = 46, maxW = W - M * 2, BOT = H - 62;
      var f = 1 - (1 - s) * 0.6;         /* type shrinks more gently than space */
      var rows = d.rows || {}, y = 0;

      function sp(v){ return v * s; }
      function ink(c){ doc.setTextColor(c[0],c[1],c[2]); }
      function fill(c){ doc.setFillColor(c[0],c[1],c[2]); }
      function stroke(c){ doc.setDrawColor(c[0],c[1],c[2]); }
      function font(style, size){ doc.setFont('helvetica', style); doc.setFontSize(size * f); }
      function wrap(t, w){ return doc.splitTextToSize(String(t || ''), w); }

      /* ---------- header: measured first so the band always fits ---------- */
      var photoGap = photoData ? 106 : 0, headW = maxW - photoGap;
      var nameTxt = (d.pangalan || '').toUpperCase();
      font('bold', 23);
      var nameLines = wrap(nameTxt, headW), nameSize = 23;
      if (nameLines.length > 1) { nameSize = 18.5; font('bold', nameSize); nameLines = wrap(nameTxt, headW).slice(0,2); }
      var nameLH = nameSize * f * 1.1;
      font('normal', 9.2);
      var contactLines = wrap([d.mobile, d.email, d.lugar].filter(Boolean).join('   ·   '), headW);
      var bandH = Math.max(sp(108),
        sp(28) + nameLines.length * nameLH + sp(14) + (d.trabaho ? sp(16) : 0)
        + contactLines.length * sp(11.6) + sp(14));

      fill(P_NAVY); doc.rect(0, 0, W, bandH, 'F');
      fill(P_GOLD); doc.rect(0, bandH, W, 3.4, 'F');

      if (photoData) {
        var ps = Math.min(84, bandH - 30), px = W - M - ps, py = (bandH - ps) / 2;
        fill(P_WHITE); doc.rect(px - 3, py - 3, ps + 6, ps + 6, 'F');
        try { doc.addImage(photoData, 'JPEG', px, py, ps, ps); } catch (e) {}
      }

      y = sp(28) + nameSize * f * 0.82;
      font('bold', nameSize); ink(P_WHITE); doc.setCharSpace(0.5);
      nameLines.forEach(function(l){ doc.text(l, M, y); y += nameLH; });
      doc.setCharSpace(0);
      fill(P_GOLD); doc.rect(M, y - sp(8), 48, 2.2, 'F'); y += sp(11);
      if (d.trabaho) {
        font('bold', 10.2); ink(P_LIGHT); doc.setCharSpace(1);
        doc.text(wrap(d.trabaho.toUpperCase(), headW)[0], M, y);
        doc.setCharSpace(0); y += sp(16);
      }
      font('normal', 9.2); ink(P_LIGHT);
      contactLines.forEach(function(l){ doc.text(l, M, y); y += sp(11.6); });

      y = bandH + sp(32);

      /* ---------- layout helpers ---------- */
      function pageHead(){
        font('bold', 8.6); ink(P_NAVY); doc.setCharSpace(0.9);
        doc.text(nameTxt, M, 46); doc.setCharSpace(0);
        font('normal', 8.6); ink(P_MUTED);
        doc.text('Résumé', W - M, 46, { align:'right' });
        stroke(P_HAIR); doc.setLineWidth(0.8); doc.line(M, 54, W - M, 54);
      }
      function need(h){ if (y + h > BOT) { doc.addPage(); y = 78; pageHead(); } }
      function heading(t){
        need(sp(50));
        font('bold', 9.3); ink(P_NAVY); doc.setCharSpace(1.4);
        doc.text(t.toUpperCase(), M, y); doc.setCharSpace(0);
        y += sp(7);
        stroke(P_HAIR); doc.setLineWidth(0.9); doc.line(M, y, W - M, y);
        fill(P_GOLD); doc.rect(M, y - 1, 34, 2, 'F');
        y += sp(15);
      }
      function body(txt, size){
        font('normal', size || 9.8); ink(P_INK);
        wrap(txt, maxW).forEach(function(l){ need(sp(14)); doc.text(l, M, y); y += sp(13.2); });
        y += sp(8);
      }
      function bullets(list, size, tail){
        list.forEach(function(t){
          font('normal', size || 9.7); ink(P_INK);
          wrap(t, maxW - sp(15)).forEach(function(l, i){
            need(sp(14));
            if (i === 0) { fill(P_GOLD); doc.circle(M + 3.4, y - sp(3.2), 1.7, 'F'); }
            doc.text(l, M + sp(15), y); y += sp(13.2);
          });
          y += sp(3);
        });
        y += sp(tail == null ? 6 : tail);
      }
      /* bold title on the left, dates aligned right, grey place line, detail bullet */
      function entry(title, place, dates, detail){
        need(sp(42));
        var dw = 0;
        if (dates) { font('bold', 9); dw = doc.getTextWidth(dates) + sp(16); }
        font('bold', 10.3); ink(P_INK);
        wrap(title, maxW - dw).forEach(function(l, i){
          need(sp(14));
          doc.text(l, M, y);
          if (i === 0 && dates) {
            font('bold', 9); ink(P_NAVY);
            doc.text(dates, W - M, y, { align:'right' });
            font('bold', 10.3); ink(P_INK);
          }
          y += sp(13.6);
        });
        if (place) {
          font('italic', 9.3); ink(P_MUTED);
          wrap(place, maxW).forEach(function(l){ need(sp(13)); doc.text(l, M, y); y += sp(12.4); });
        }
        if (detail) { y += sp(2); bullets([detail], 9.6, 3); } else { y += sp(9); }
      }
      function twoCol(list){
        var colW = (maxW - sp(20)) / 2, cx = [M, M + colW + sp(20)], i = 0;
        while (i < list.length) {
          var wrapped = [list[i], list[i+1]].map(function(t){ return t ? wrap(t, colW - sp(15)) : []; });
          var h = Math.max(wrapped[0].length, wrapped[1].length) * sp(13.2);
          need(h + sp(4));
          var top = y;
          wrapped.forEach(function(ls, c){
            var yy = top;
            ls.forEach(function(l, k){
              if (k === 0) { fill(P_GOLD); doc.circle(cx[c] + 3.4, yy - sp(3.2), 1.7, 'F'); }
              font('normal', 9.7); ink(P_INK);
              doc.text(l, cx[c] + sp(15), yy); yy += sp(13.2);
            });
          });
          y = top + h + sp(2); i += 2;
        }
        y += sp(8);
      }
      function refs(list){
        var colW = (maxW - sp(26)) / 2, cx = [M, M + colW + sp(26)], i = 0;
        while (i < list.length) {
          need(sp(50));
          var top = y, bottom = y;
          [list[i], list[i+1]].forEach(function(r, c){
            if (!r) return;
            var yy = top;
            font('bold', 9.9); ink(P_INK);
            wrap(r.pangalan, colW).forEach(function(l){ doc.text(l, cx[c], yy); yy += sp(12.8); });
            if (r.posisyon) {
              font('italic', 9.1); ink(P_MUTED);
              wrap(r.posisyon, colW).forEach(function(l){ doc.text(l, cx[c], yy); yy += sp(11.8); });
            }
            if (r.contact) {
              font('normal', 9.1); ink(P_INK);
              wrap(r.contact, colW).forEach(function(l){ doc.text(l, cx[c], yy); yy += sp(11.8); });
            }
            bottom = Math.max(bottom, yy);
          });
          y = bottom + sp(9); i += 2;
        }
      }
      var lines = function(t){ return t ? String(t).split('\n').filter(Boolean) : []; };
      var join = function(a){ return a.filter(Boolean).join('  ·  '); };

      /* ---------- content ---------- */
      if (d.trabaho || d.availability) {
        heading('Objective');
        body((d.trabaho ? 'Seeking a position as ' + d.trabaho + '.' : 'Seeking a job or internship opportunity.')
          + (d.availability ? ' ' + en(d.availability) + '.' : ''));
      }

      if (rows.noWork) {
        heading('Work experience');
        body('No formal work experience yet.');
      } else if ((rows.work || []).length) {
        heading('Work experience');
        rows.work.forEach(function(r){ entry(r.posisyon || r.saan, r.posisyon ? r.saan : '', enDate(r.kailan), r.ginawa); });
      }

      if ((rows.educ || []).length) {
        heading('Education');
        rows.educ.forEach(function(r){
          entry(r.level || r.school, join([r.level ? r.school : '', en(r.status)]), enDate(r.taon), '');
        });
      }

      if ((rows.train || []).length) {
        heading('Training and certifications');
        rows.train.forEach(function(r){ entry(r.pangalan, r.saan, enDate(r.taon), ''); });
      }

      var skills = d.skills ? d.skills.split(/[,\n]/).map(function(t){ return t.trim(); }).filter(Boolean) : [];
      if (skills.length) { heading('Skills'); twoCol(skills); }
      if (d.wika) { heading('Languages'); body(d.wika); }
      if (d.achievements) { heading('Achievements and volunteer work'); bullets(lines(d.achievements)); }
      if ((rows.ref || []).length) { heading('Character references'); refs(rows.ref); }

      /* ---------- footer on every page ---------- */
      var pages = doc.getNumberOfPages();
      for (var p = 1; p <= pages; p++) {
        doc.setPage(p);
        stroke(P_HAIR); doc.setLineWidth(0.8); doc.line(M, H - 46, W - M, H - 46);
        font('normal', 7.5); ink(P_MUTED);
        doc.text('Prepared at skpamplonauno.com  ·  Sangguniang Kabataan ng Barangay Pamplona Uno', M, H - 34);
        if (pages > 1) doc.text('Page ' + p + ' of ' + pages, W - M, H - 34, { align:'right' });
      }
      return doc;
    }

    function rqSetErr(id, msg){
      var f = document.getElementById(id), slot = document.getElementById('e-' + id);
      if (slot) slot.textContent = msg || '';
      if (f) { msg ? f.setAttribute('aria-invalid','true') : f.removeAttribute('aria-invalid'); }
      return msg ? { id:id, msg:msg } : null;
    }

    function rqValidate(){
      var out = [];
      function push(e){ if (e) out.push(e); }
      push(rqSetErr('rqName', rqForm.pangalan.value.trim().length < 2 ? 'Ilagay ang buong pangalan mo.' : ''));
      var mob = rqForm.mobile.value.replace(/[^0-9]/g,'');
      push(rqSetErr('rqMobile', mob.length < 10 ? 'Ilagay ang mobile number na may 11 digits.' : ''));
      push(rqSetErr('rqEmail', !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(rqForm.email.value.trim()) ? 'Ilagay ang wastong email address.' : ''));
      push(rqSetErr('rqArea', rqForm.lugar.value.trim().length < 3 ? 'Ilagay ang barangay at lungsod mo.' : ''));
      push(rqSetErr('rqSkills', rqForm.skills.value.trim().length < 4 ? 'Maglagay kahit isa o dalawang bagay na kaya mong gawin.' : ''));
      push(rqSetErr('rqConsent', rqForm.pumayag.checked ? '' : 'Pakitiyak muna ito bago ipadala.'));
      if (!readRep('educ').length) {
        out.push({ id:'repEduc', msg:'Punan kahit isang school sa Edukasyon.' });
      }
      return out;
    }

    ['rqName','rqMobile','rqEmail','rqArea','rqSkills','rqConsent'].forEach(function(id){
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', function(){
        if (el.getAttribute('aria-invalid') === 'true' || rqErr.getAttribute('data-open') === 'true') rqValidate();
      });
    });

    function payload(){
      return {
        pangalan: rqForm.pangalan.value.trim(),
        mobile: rqForm.mobile.value.trim(),
        email: rqForm.email.value.trim(),
        lugar: rqForm.lugar.value.trim(),
        trabaho: rqForm.trabaho.value.trim(),
        availability: rqForm.availability.value,
        edukasyon: fmt('educ', readRep('educ')),
        karanasan: (noWork && noWork.checked) ? 'Wala pang karanasan sa trabaho' : fmt('work', readRep('work')),
        training: fmt('train', readRep('train')),
        skills: rqForm.skills.value.trim(),
        wika: rqForm.wika.value.trim(),
        achievements: rqForm.achievements.value.trim(),
        reperens: fmt('ref', readRep('ref')),
        pumayag: 'Oo'
      };
    }

    function summaryText(){
      var d = payload();
      return [
        'REQUEST NG RÉSUMÉ — SK Pamplona Uno', '',
        'Pangalan: ' + d.pangalan,
        'Mobile: ' + d.mobile,
        'Email: ' + d.email,
        'Lugar: ' + d.lugar,
        'Target na trabaho: ' + (d.trabaho || 'hindi pa sigurado'),
        'Puwedeng magsimula: ' + (d.availability || 'hindi nasagot'),
        '', 'EDUKASYON', d.edukasyon || '-',
        '', 'KARANASAN', d.karanasan || '-',
        '', 'TRAINING AT CERTIFICATE', d.training || '-',
        '', 'SKILLS', d.skills,
        'Wika: ' + (d.wika || '-'),
        '', 'ACHIEVEMENTS', d.achievements || '-',
        '', 'REFERENCES', d.reperens || '-'
      ].join('\n');
    }

    rqForm.addEventListener('submit', function(e){
      e.preventDefault();
      if (rqForm.website.value) return;
      var errs = rqValidate();
      if (errs.length) {
        rqErrList.innerHTML = '';
        errs.forEach(function(er){
          var li = document.createElement('li'), a = document.createElement('a');
          a.href = '#' + er.id; a.textContent = er.msg;
          a.addEventListener('click', function(ev){
            ev.preventDefault();
            var t = document.getElementById(er.id);
            var f = t.matches('input,select,textarea') ? t : t.querySelector('input,select,textarea');
            (f || t).scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });
            if (f && f.focus) f.focus({ preventScroll:true });
          });
          li.appendChild(a); rqErrList.appendChild(li);
        });
        rqErr.setAttribute('data-open','true');
        rqErr.focus();
        return;
      }
      rqErr.setAttribute('data-open','false');
      rqSubmit.disabled = true;
      rqSubmit.textContent = 'Ipinapadala…';

      var d = payload(), fd = new FormData();
      Object.keys(d).forEach(function(k){ fd.append(k, d[k]); });

      /* the PDF typesets the structured rows; the Sheet gets the flat text above */
      d.rows = {
        educ: readRep('educ'), work: readRep('work'),
        train: readRep('train'), ref: readRep('ref'),
        noWork: !!(noWork && noWork.checked)
      };

      function stop(isError){
        rqForm.hidden = true;
        if (rqSave) rqSave.hidden = true;
        rqFail.hidden = false;
        rqFail.classList.toggle('is-error', !!isError);
        if (isError) {
          document.getElementById('rqFailTitle').textContent = 'Hindi naipadala ang request';
          document.getElementById('rqFailMsg').textContent = 'May problema sa koneksyon, pero nandito pa ang mga sagot mo. I-send ito sa amin gamit ang button sa ibaba, o subukan ulit mamaya.';
        }
        document.getElementById('rqFailText').value = summaryText();
        document.getElementById('rqMail').href = 'mailto:sangguniangkabataanp1@gmail.com'
          + '?subject=' + encodeURIComponent('Request ng résumé - ' + d.pangalan)
          + '&body=' + encodeURIComponent(summaryText());
        rqFail.scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });
      }

      var rqGen = document.getElementById('rqGen');
      var rqReady = document.getElementById('rqReady');

      function makeResume(){
        rqForm.hidden = true;
        if (rqSave) rqSave.hidden = true;
        rqGen.hidden = false;
        rqGen.scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });

        setTimeout(function(){
          var doc = buildPdf(d);
          rqGen.hidden = true;
          if (!doc) {                       /* jsPDF unavailable: fall back to printing */
            stop(false);
            document.getElementById('rqFailTitle').textContent = 'Handa na ang mga sagot mo';
            document.getElementById('rqFailMsg').textContent = 'Hindi ma-load ang PDF maker sa browser mo. Kopyahin ang mga sagot sa ibaba at i-send sa amin — gagawin namin ang PDF para sa iyo.';
            return;
          }
          clearDraft();
          rqReady.hidden = false;
          rqReady.scrollIntoView({ block:'center', behavior: reduce ? 'auto' : 'smooth' });
          var fname = 'Resume - ' + d.pangalan.replace(/[^A-Za-z0-9 ]/g,'').trim() + '.pdf';
          document.getElementById('rqDl').addEventListener('click', function(){
            doc.save(fname);
            document.getElementById('rqDlNote').textContent = 'Na-download na. Hanapin ito sa Downloads ng device mo.';
          });
          document.getElementById('rqPrint').addEventListener('click', function(){
            try { doc.autoPrint(); window.open(doc.output('bloburl'), '_blank'); }
            catch (err) { document.getElementById('rqDlNote').textContent = 'Hindi mabuksan ang print. I-download muna ang PDF, tapos i-print ito.'; }
          });
        }, reduce ? 0 : 900);
      }

      /* the council still gets the record; the resident does not wait on it */
      if (RQ_ENDPOINT.indexOf('http') === 0) {
        fetch(RQ_ENDPOINT, { method:'POST', body: fd }).catch(function(){});
      }
      makeResume();
    });

    var rqCopy = document.getElementById('rqCopy');
    if (rqCopy) rqCopy.addEventListener('click', function(){
      var ta = document.getElementById('rqFailText'), note = document.getElementById('rqCopyNote');
      function fb(){ ta.focus(); ta.select(); note.textContent = 'Pindutin ang Ctrl+C o Cmd+C para kopyahin.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function(){
          note.textContent = 'Nakopya na. I-paste sa email o sa Facebook message.';
        }).catch(fb);
      } else { fb(); }
    });
  }

})();
