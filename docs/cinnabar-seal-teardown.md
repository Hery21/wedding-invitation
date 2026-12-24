# Teardown: "Cinnabar Seal"

Source: <https://our-wedding.link/design/cinnabar-seal>, inspected 2026-12-24 at 390×844 (mobile) and 1440×900 (desktop).

## 1. How it is made

The page is not hand-coded. It is a JSON layout drawn by a drag-and-drop page builder.

| Layer | What the site uses | Needed for a remake? |
|---|---|---|
| App | Nuxt 2 / Vue 2, server-rendered shell, BootstrapVue | No. Any static site or framework works |
| Layout | JSON from `api.our-wedding.link/subpreset/6ae6b5c40044e245bf1761d4`: 1 cover + 12 sections, 171 blocks | No. Use as a measurement reference |
| Styling | About 14 KB of design CSS (`cs-*` classes) stored inside that JSON | Recreate the techniques in section 4 |
| Scroll animation | WOW-style reveal + animate.css | Replace with `IntersectionObserver` + small CSS keyframes |
| Story slider | jQuery + Owl Carousel | Replace with CSS scroll-snap or a small slider |
| Gallery lightbox | Fancybox 4 is loaded; not exercised | Optional |
| Loaded for every theme | GSAP 2, ScrollMagic, lax.js, Masonry, typed.js, parallax.js | No. No parallax is enabled in this design |
| Tracking | GTM/GA, Meta, TikTok, Hotjar, Amplitude, OneSignal | No |

The two theme stylesheets linked in the HTML (`D2tG3I93C3i8IMKYbpaC.css` and its `custom-` twin) return 404 on the live site and have no effect.

## 2. Design tokens

| Token | Value | Use |
|---|---|---|
| background | `#4A0F12` | Main lacquer red, photo fades |
| secondary | `#9C1C22` | Seal, buttons, headings on ivory |
| title | `#D6B676` | Gold headings, line art |
| text | `#F3E8D8` | Ivory text; also the ivory section background |
| desktop sides | `#2C080A` | Either side of the phone-width column |
| ink sections | background + `rgba(9,5,6,.82)` | Quote, Dress Code |

Dress-code swatches: `#F3E8D8`, `#D6B676`, `#5E1418`, `#1E1416`.

**Fonts** (both on Google Fonts)

- Cormorant Garamond: names 46–54px / 300, section titles 38–42px / 300, one word in true italic 400.
- Montserrat: body 12.5–13px / 300, line-height 1.8–1.9. Eyebrows 10px / 500, uppercase, letter-spacing 3–6px.

Load Cormorant 300, 400 and italic, and Montserrat 300, 400, 500, 600.

## 3. Sections, in order

The design canvas is 390px wide. Cover and opening scale from a 390×844 frame.

| # | Section | Background | Contents |
|---|---|---|---|
| 0 | Cover | Photo | Eyebrow, seal with initials, names, gold rule, date, guest name, "Open invitation" |
| 1 | Opening | B&W photo | Seal top-left, names 54px, 4-box countdown, "Save the *Date*" |
| 2 | Quote | Ink | 囍 in a gold ring, plum branch crossing it, quote |
| 3 | Bride | Red | Vertical 新娘, rotated "The Bride", photo 250×334 with offset gold frame, name, parents, Instagram |
| 4 | Groom | Red | Mirror of the bride section, with 新郎 |
| 5 | Love story | Red | Round photo with offset ring and cloud; 3-slide carousel, loops, 5s autoplay |
| 6 | Gallery | Ivory | Greek-key strip, 8 photos in 2 columns, 3:4, 14px gap, right column 44px lower |
| 7 | Events | Red | Two hanging lanterns, round photo, two events (tea ceremony, reception), map buttons |
| 8 | Dress code | Ink | "Shades of *Red*", 4 colour circles |
| 9 | RSVP | Ivory | Underlined inputs: name, WhatsApp, address/company, position, attending yes/no |
| 10 | Gift | Ivory | Red envelope (−18°) and card (+18°) over a plum branch; button opens a popup |
| 11 | Wishes | Red | Guest messages (5 per page) and a form |
| 12 | Closing | Red → photo | Seal, thank-you, names, date, moon-gate photo, cloud |

Behaviour:

- **Opening the cover:** button fades down, then the cover slides up (0.65s ease).
- **Music:** loops, with a floating toggle at top right.
- **Guest name:** the bundle reads a `to` query parameter, e.g. `?to=Budi`.
- **Gift popup:** tabs for transfer / send gift, account cards, copy-number, QR.
- **Reveals:** mostly `fadeIn` / `fadeInUp`, delays 0–0.35s; a few `zoomIn` and `fadeInDown` (lanterns).
- **Desktop:** one centred phone-width column, plain dark sides.

## 4. Techniques worth copying

1. **Recolourable line art.** Ornaments are black transparent PNGs used as CSS `mask`; the visible colour is `background`. One file works in gold or red. SVG masks would be sharper and smaller.
2. **Photo fades.** Solid background-coloured blocks with a gradient alpha `mask` over photos, so fades follow the theme colour.
3. **The seal.** A rough-edged square mask in `#9C1C22`, two initials and a 1px line rotated about −60°, the initials rotated −5°. The markup holds the full nicknames and shows only the first letter through `::first-letter`.
4. **Offset frames and rings.** 1px gold outlines shifted from the photo they belong to.
5. **Staggered gallery.** `:nth-child(even) { transform: translateY(44px) }`.
6. **Reduced motion.** Animations are off under `prefers-reduced-motion`.

## 5. Assets

All images are at `https://cdn-uploads.owlink.id/<id>`. Every id below ends in `-d5a5-11f1-bf0e-2396c516d73e` unless given in full.

| Id | Size | What it is |
|---|---|---|
| `359f0490….jpg` | 768×1376 | Cover: couple in a red moon gate |
| `3520d3e0….jpg` | 768×1376 | Opening: B&W corridor (also in gallery) |
| `35cd6790….jpg` / `3592a880….jpg` | 600×800 | Bride / groom portraits, B&W |
| `35c32e60….jpg` | 640×640 | Story: pouring tea, shown round |
| `348f6950….jpg`, `349e0f50….jpg`, `34b23390….jpg` | 640×800 | Story slides: tea house, proposal, red door |
| `34e1cf10….jpg`, `34ef1580….jpg`, `3481adb0….jpg`, `34faae40….jpg` | 640×857 | Gallery: umbrella, window, portrait, bamboo |
| `35061ff0….jpg`, `34ce4710….jpg`, `35158940….jpg` | 640×640 | Gallery: close-up, hands, tea cups |
| `34345100….jpg` | 640×640 | Events: moon gate with lanterns, shown round |
| `1d9eff10-d5a7-11f1-bf0e-2396c516d73e.jpg` | 768×946 | Closing: couple walking through a moon gate |
| `35ace740….png` | 366×365 | Mask: rough seal square |
| `354aca10….png` | 635×640 | Mask: plum branch line art |
| `3446c790….png` | 720×259 | Mask: cloud |
| `35332360….png` | 178×520 | Mask: lantern |
| `35d7eee0….png` | 375×370 | Mask: 囍 |
| `35f19160….png` / `35e387a0….png` | 285×597 / 283×597 | Masks: 新娘 / 新郎 |
| `34c1eb00….png` | 960×48 | Mask: Greek-key strip |
| `4e8b4100-d5b2-11f1-a6c9-f139d2faac30.png` | 520×1231 | Red envelope (1.2 MB; compress an equivalent) |
| `4ec6c360-d5b2-11f1-a6c9-f139d2faac30.png` | 420×852 | Blank card |
| `4f29a3e0-d5b2-11f1-a6c9-f139d2faac30.png` | 440×457 | Plum branch, photographic |

Music: `https://api.our-wedding.link/uploads/445f8490-f681-11f0-b05e-6d4bf25a0da6.mp3`

### What to replace

This is a paid ("Eksklusif") design, and no reuse licence was found on the page. For the remake:

- **Photos:** use the couple's own. Needed: 2 tall (9:16), 2 portraits (3:4), 2 round, 3 story (4:5), 8 gallery, 1 closing.
- **Ornaments, envelope, card:** draw or license equivalents. 囍, 新娘 and 新郎 can be set in an open font such as Noto Serif SC.
- **Music:** choose a track you have the rights to use.
- **Fonts:** Cormorant Garamond and Montserrat are open-licensed and can be used as they are.

## 6. What a remake needs beyond the front end

A static page covers everything except stored data: **RSVP responses** and **guest wishes** need a backend (a form service, Google Sheets, Supabase, etc.). Guest names, countdown, music, maps and copy-number work without one.

## Not verified

The RSVP and wishes forms were not submitted, and the gallery lightbox and the guest-name link were not tried. Third-party libraries were served from npm copies during inspection.
