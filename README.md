SK PAMPLONA UNO WEBSITE — mga file
==================================

Mga pahina
  index.html      Home
  balita.html     Balita at mga aktibidad
  proyekto.html   Programa at proyekto
  resume.html     Magpagawa ng resume
  kuwento.html    Kuwentong Kabataan (ginagawa ng build_stories.py)
  kuwento-*.html  Isang pahina kada kuwento (ginagawa rin ng script)

Ibinabahaging file
  styles.css      Disenyo ng lahat ng pahina
  site.js         Lahat ng gumagalaw: menu, dark mode, gallery, assistant, quiz
  sk-logo.png     Logo
  *.jpg           Litrato ng mga opisyal

Mga kasangkapan
  sync_pages.py   Kapag binago ang header o footer sa index.html, patakbuhin ito
                  para tumugma ang lahat ng ibang pahina.
                  Utos: python3 sync_pages.py

  build_stories.py  Ginagawa ang Kuwentong Kabataan mula sa stories/*.md
                  Utos: python3 build_stories.py && python3 sync_pages.py
  CHECKLIST.md    Listahan ng lahat ng dapat pa punan.

PAANO I-HOST
============
Static site ito — walang server na kailangan. Puwede sa GitHub Pages, Netlify,
Cloudflare Pages, o kahit anong web host. I-upload lang ang lahat ng file na nasa
folder na ito, panatilihing magkakasama.

TANDAAN TUNGKOL SA ASSISTANT
============================
Ang chat assistant ay may 14 na handang sagot na gumagana kahit saan i-host.
Ang AI na sumasagot sa mga bagong tanong ay gumagana lamang habang nasa
claude.ai ang website. Sa sariling domain, ang mga handang sagot ang gagana at
ituturo nito ang Facebook page para sa ibang tanong.


PAANO MAGDAGDAG NG KUWENTO (Kuwentong Kabataan)
===============================================

Isang file lang ang binabago kada kuwento. Ang script na ang bahalang
gumawa ng pahina ng kuwento, ilagay ito sa listahan, at ilabas ito sa
home page. Hindi na kailangang i-edit nang kamay ang HTML.

1. Kumuha ng pahintulot muna.
   Ipabasa sa contributor ang huling teksto. Dapat pumayag siya sa
   teksto, sa pangalang ipapakita, at sa litrato. Kung menor de edad,
   kailangan ng pahintulot ng magulang o guardian. Walang ilalathala
   hangga't walang pahintulot.

2. Kopyahin ang template.
       cp stories/_template.md stories/unang-trabaho.md
   Ang pangalan ng file ang magiging URL:
   stories/unang-trabaho.md  ->  kuwento-unang-trabaho.html

3. Punan ang file.
   title     Pamagat ng kuwento
   dek       Dalawang pangungusap na panimula
   name      Pangalang pinili ng contributor
   date      YYYY-MM-DD
   status    palitan ng: published
   featured  yes kung ito ang tampok sa itaas ng pahina
   Opsyonal: photo, photo_alt, photo_credit, pullquote
   Pagkatapos ng linyang ---, ilagay ang kuwento. Blangkong linya
   sa pagitan ng bawat talata.

4. Kung may litrato, ilagay ito sa photos/ at isulat ang buong path:
       photo: photos/unang-trabaho.jpg

5. Patakbuhin ang dalawang script:
       python3 build_stories.py
       python3 sync_pages.py

6. I-commit at i-push. Ito na agad ang lalabas sa:
   - kuwento.html (tampok kung featured: yes, kung hindi, nasa
     "Iba pang kuwento")
   - kuwento-unang-trabaho.html (permanenteng link na puwedeng i-share)
   - "Mga mukha ng Pamplona Uno" sa home page (hanggang tatlong kuwento)

Para itago ulit ang isang kuwento, palitan ang status ng draft, saka
patakbuhin ulit ang dalawang script. Buburahin nito ang pahina nito.
