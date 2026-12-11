# SK Pamplona Uno website — ano pa ang kailangan

Huling na-update: 11 Disyembre 2026
Live na ang website sa **https://skpamplonauno.com**

Ipadala mo lang sa akin ang alinman sa mga nasa ibaba at ilalagay ko.

---

## 0. Ang pinakaimportante ngayon

### Résumé service: walang natatanggap ang SK team

Gumagana na ang résumé generator — nakukuha agad ng residente ang PDF niya. Pero
**walang napupunta sa Google Sheet ninyo.** Nakatakda pa sa `RESUME_ENDPOINT_PENDING`
ang website, kaya walang record ang SK ng sinumang humingi ng tulong.

Para maayos ito:

1. Buksan ang Sheet na **"SK Pamplona Uno — Résumé Requests (Private Tracking)"**
2. Extensions → Apps Script
3. I-paste ang laman ng `handover/apps-script.gs`, i-save
4. Deploy → New deployment → Web app
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Ipadala sa akin ang `/exec` URL

Pagkatapos nito, bawat submit ay papunta sa Sheet at may email notification. Lalabas
din ang linyang nagsasabi sa residente na may record ang SK — nakatago muna ito ngayon
dahil hindi pa totoo.

---

## 1. Mga opisyal

Nasa website na: Hannah Joy Magdales (Chairperson), Clark Trinidad (Youth Empowerment),
Eric Antonio Jr. (Sports and Recreation), Mariella Ordoño (Health and Sanitation),
Edcel Banggoy (SK Secretary, walang litrato pa).

| Kailangan | Ano ang ipadala |
|---|---|
| SK Kagawad — Environment | Pangalan, litrato, Facebook link |
| SK Kagawad — Livelihood and Employment | Pangalan, litrato, Facebook link |
| SK Kagawad — Social Inclusion | Pangalan, litrato, Facebook link |
| SK Kagawad — Disaster Preparedness | Pangalan, litrato, Facebook link |
| SK Treasurer | Pangalan at litrato |
| Edcel Banggoy | Litrato na lang |

Mas maganda ang headshot o naka-SK uniform para pare-pareho ang hitsura ng mga card.
Ako na ang bahala sa pag-crop at pag-compress.

---

## 2. Unang Kuwentong Kabataan

Handa na ang pahina sa https://skpamplonauno.com/kuwento.html pero wala pang kuwento.

Kailangan bago maglathala:
- Teksto ng kuwento (kahit maikli lang)
- Pangalang gustong ipakita ng contributor
- Litrato — opsyonal, may maayos na placeholder kung wala
- **Pahintulot ng contributor** sa teksto, pangalan at litrato. Kung menor de edad,
  pahintulot din ng magulang o guardian.

Ipadala mo lang ang mga ito at ako na ang gagawa ng record at maglalathala.
Nakasulat sa `README.md` ang buong proseso kung gusto ninyong kayo mismo.

---

## 3. Mga numero at petsa

| Saan | Ano |
|---|---|
| Contact — hotlines | Numero ng barangay health center |
| Contact — hotlines | Numero ng barangay tanod / BPSO |
| Updates | Petsa, oras at venue ng susunod na KK assembly |
| Updates | Dalawa pang paparating na aktibidad |
| Balita | Bagong anunsyo (pamagat at dalawang pangungusap) |

**Mahalaga:** 911 at (02) 8403 1882 lang ang naberipika at nakalagay ngayon. Huwag
maglalagay ng numerong hindi sigurado — delikado ang maling numero sa emergency.

---

## 4. Transparency board

| Dokumento | Status |
|---|---|
| CBYDP | Hindi pa nakapaskil |
| ABYIP | Hindi pa nakapaskil |
| Financial report | Hindi pa nakapaskil |
| Application para sa cash assistance | Hindi pa nakapaskil |
| Mga resolusyon ng SK | Hindi pa nakapaskil |

Puwedeng link sa Google Drive o PDF file. Naka-link na ang KK Registration Form.

May nakita akong form sa Drive ninyo: **"PaSKo Para sa Edukasyon: College Educational
Assistance Form"**. Ito ba ang dapat i-link sa cash assistance? Sabihin mo lang.

---

## 5. Detalye ng bawat proyekto

Totoo at buo na ang sampung proyekto sa `proyekto.html`, pero wala pang praktikal na
detalye. Ang sagot sa mga ito ang pinakamadalas hanapin ng residente:

- **Fire Extinguisher Distribution** — schedule, ilan ang available
- **Cash Assistance para sa Kolehiyo** — halaga, deadline, ilang beses kada taon
- **School Supplies Distribution** — laman ng kit, mga petsa
- **Libreng Unlimited Print** — oras ng serbisyo, saan ang printer
- **Book Distribution** — uri ng libro, schedule, paano kumuha
- **SK Sports at Barangay League** — division, venue, schedule
- **Mobile Legends Tournament** — format, premyo, petsa
- **Food Cart Project** — requirements, proseso ng aplikasyon
- **Trash Can Donation** — aling paaralan, ilan ang naipamigay
- **Gift Giving** — petsa, lugar, paano makakasali

Kung may proyektong tapos na o hindi pa nagsisimula, sabihin mo — walang status label
ngayon dahil ayaw nating magmukhang lahat ay "Patuloy" kung hindi naman totoo.

---

## 6. Litrato para sa mga pahina

| Saan | Ilan |
|---|---|
| Proyekto | 1 kada proyekto, hanggang 10 |
| Balita | 1 cover kada balita |
| Kuwentong Kabataan | 1 kada kuwento, opsyonal |

Walang gallery section ngayon — inalis natin ito noong wala pang litrato. Kapag
marami nang litrato, puwedeng ibalik nang may album at lightbox.

---

## 7. Mga mungkahi ko, kung gusto ninyo

Hindi ito kailangan, pero makakatulong sa residente:

- **"Ano ang kailangan mo?" sa home page** — apat na shortcut agad sa itaas: libreng
  print, tulong sa kolehiyo, sports at events, alamin kung kwalipikado.
- **Bawat serbisyo may kumpletong sagot** — sino ang puwede, ano ang dala, saan pumunta,
  ano ang susunod na hakbang. Ngayon ay maikli pa ang ilan.
- **Aral Hub** — mga gabay para sa kabataan: checklist para sa cash assistance,
  "Paano magmungkahi ng proyekto".

---

## Mga teknikal na paalala

Anim na pahina: `index.html`, `balita.html`, `proyekto.html`, `resume.html`,
`kuwento.html`, `404.html`. Iisa lang ang `styles.css` at `site.js` ng lahat.

| Script | Kailan patakbuhin |
|---|---|
| `python3 sync_pages.py` | Kapag binago ang header o footer sa `index.html` |
| `python3 build_stories.py` | Kapag may bago o binagong kuwento sa `stories/` |

Pagkatapos ng `build_stories.py`, patakbuhin din agad ang `sync_pages.py`.

Naka-host sa GitHub Pages mula sa `github.com/clarkents31/skpamplonauno`. Awtomatikong
nag-a-update ang website mga 2–3 minuto pagkatapos ng push. Siguraduhing naka-check ang
**Enforce HTTPS** sa Settings → Pages.
