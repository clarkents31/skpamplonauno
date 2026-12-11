# SK Pamplona Uno website — ano pa ang kailangang punan

Huling na-update: 11 Disyembre 2026

Ito ang kumpletong listahan ng mga bagay na placeholder pa sa website. Ipadala mo lang sa akin
ang alinman sa mga ito at ilalagay ko.

---

## 1. Mga opisyal (4 pa)

Sa `index.html`, seksyong **Officials**.

| Posisyon | Kailangan |
|---|---|
| SK Kagawad — Committee on Environment | Pangalan, litrato, Facebook link |
| SK Kagawad — Committee on Livelihood and Employment | Pangalan, litrato, Facebook link |
| SK Kagawad — Committee on Social Inclusion | Pangalan, litrato, Facebook link |
| SK Kagawad — Committee on Disaster Preparedness | Pangalan, litrato, Facebook link |
| SK Treasurer | Pangalan at litrato |
| SK Secretary (Edcel Banggoy) | Litrato na lang |

Kumpleto na: Hannah Joy Magdales (Chairperson), Clark Trinidad (Youth Empowerment),
Eric Antonio Jr. (Sports and Recreation), Mariella Ordoño (Health and Sanitation).

**Tandaan:** mas maganda kung headshot o litrato na naka-SK uniform, para pare-pareho ang hitsura
ng lahat ng card.

---

## 2. Mga litrato

| Saan | Ilan | Ano ang bagay |
|---|---|---|
| Gallery — "Mga mukha ng Pamplona Uno" | 8 slot | Album: SK League, Outreach, KK Assembly, Training, Kalikasan, Events |
| Projects page | 10 slot | Isang litrato kada proyekto |
| News page | 3 cover photo | Isa kada balita |

Ipadala mo lang nang sabay-sabay. Ako na ang bahala sa pag-crop at pag-compress — ang litrato
galing sa cellphone ay madalas 3–5 MB, masyadong mabigat para sa website.

---

## 3. Mga numero at petsa

| Saan | Ano |
|---|---|
| Contact — hotlines | Numero ng barangay health center |
| Contact — hotlines | Numero ng barangay tanod / BPSO |
| Updates — agenda | Petsa, oras, at venue ng susunod na KK assembly |
| Updates — agenda | Dalawa pang paparating na aktibidad |
| Updates — balita | Isang bagong anunsyo (pamagat at dalawang pangungusap) |

**Mahalaga:** 911 at (02) 8403 1882 lang ang naberipika ko. Huwag maglagay ng numerong hindi
sigurado — delikado ang maling numero sa emergency.

---

## 4. Mga dokumento (Transparency board)

| Dokumento | Status |
|---|---|
| CBYDP | Kailangan ng link o PDF |
| ABYIP | Kailangan ng link o PDF |
| Financial report | Kailangan ng link o PDF |
| Application para sa cash assistance | Kailangan ng link o PDF |
| Mga resolusyon ng SK | Kailangan ng link o PDF |

Ang KK Registration Form ay naka-link na sa Google Form ninyo.

---

## 5. Detalye ng bawat proyekto

Sa `proyekto.html`, may isang nakabracket na linya kada proyekto. Ito ang mga tanong na
sinasagot nito:

- **Fire Extinguisher Distribution** — schedule ng distribution, ilan ang available
- **Cash Assistance para sa Kolehiyo** — halaga, deadline, ilang beses kada taon
- **School Supplies Distribution** — laman ng kit, mga petsa
- **Libreng Unlimited Print** — oras ng serbisyo, lokasyon ng printer
- **Book Distribution** — uri ng libro, schedule, paano makakakuha
- **SK Sports at Barangay League** — division, venue, schedule ng laro
- **Mobile Legends Tournament** — format, premyo, petsa
- **Food Cart Project** — requirements, proseso ng aplikasyon
- **Trash Can Donation** — aling paaralan, ilan ang naipamigay
- **Gift Giving** — petsa, lugar, paano makakasali

---

## 6. Status ng mga proyekto

Lahat ng 10 proyekto ay nakatakda sa **"Patuloy"** ngayon. Sabihin mo lang kung alin ang dapat
maging **"Nakatakda"** (hindi pa nagsisimula) o **"Tapos"** (natapos na).

---

## Buod

| Kategorya | Bilang |
|---|---|
| Nakabracket na teksto | 29 |
| Photo slot | 21 |
| Dokumento o link | 5 |

---

## Mga teknikal na paalala

- Ang website ay may tatlong pahina: `index.html` (home), `balita.html` (news),
  `proyekto.html` (projects).
- Iisa lang ang `styles.css` at `site.js` ng tatlong pahina, kaya sabay-sabay nagbabago ang
  disenyo ng lahat.
- Kapag binago ang header o footer sa `index.html`, patakbuhin ang `sync_pages.py` para
  tumugma ang dalawa pang pahina.
- Private pa ang website. Para makita ng iba, buksan ang artifact page sa claude.ai at gamitin
  ang **share menu**.
