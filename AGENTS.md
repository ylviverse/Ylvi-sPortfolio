# AGENTS.md — Ylvi's Portfolio

Quick reference for AI agents. Read this instead of re-exploring the codebase.

## Stack
- **Static single-page site.** No build step, no framework, no bundler.
- HTML + **Tailwind via CDN** (`cdn.tailwindcss.com`) + custom CSS + vanilla JS.
- CDN libs loaded in `<head>` of `index.html`: Tailwind, Lottie player, EmailJS v4, Swiper v11.
- Deployed on **Vercel** (`vercel.json` is `{}`), served from `public/`.
- `talwind.config.js` (typo in name) and `src/` are **unused** leftovers. The README's structure diagram is outdated.

## Run locally
```bash
npm start   # live-server public
```
All asset paths are root-absolute (`/assets/...`, `/css/...`, `/js/...`), so the site must be served with `public/` as the root (opening the file directly will break paths).

## Files that matter
| File | Purpose |
|---|---|
| `public/index.html` | Entire page (~620 lines). All content lives here. |
| `public/css/style.css` | Theme variables, custom fonts, component classes, animations. |
| `public/js/main.js` | EmailJS contact form, CV download, mobile menu, header scroll effect, fade-in observer, Swiper init. |
| `public/assets/` | `animation/` (Lottie JSON), `fonts/`, `logo/` (tech icons, app logos, profile pics), `screenshots/`, CV PDFs. |

## Design
Layout modeled on the Aurora template (aurora.yee.site), colors on the Bloom template (bloom.yee.site).
Content width: `max-w-5xl mx-auto px-6`, everything left-aligned.

## Page sections (in order, by id)
1. `header#siteHeader` — **fixed floating pill**: cat Lottie logo (no text), desktop nav (`.pill-link`), "Contact me" (`.btn-primary`), mobile hamburger (`#mobileMenuBtn`). Gets `.is-scrolled` (shadow) after 50px scroll. On mobile (≤767px) the pill itself is invisible (no fill/border/blur): only the cat bubble and hamburger float, and they get the shadow when scrolled.
2. `#mobileMenu` — full-screen overlay nav (toggled with `.open` class), links use `.mobile-link`.
3. `section#home` — hero with small decorative braille-art mascots scattered behind the content (braille text lives once in `template#heroArtTemplate`; `main.js` converts it to SVG dots — not a font, since macOS braille fonts draw empty dots as rings — and places copies in `#heroArtField` per its `desktopSpots` / `mobileWings` arrays (mobile ≤767px: fixed `mobileWings` list — 2 on the blue/left side, 3 on the pink/right side — positioned in px beside the hero phone (per-wing gap, shrunk on narrow screens so wings stay on screen); the phone isn't an overlap blocker on mobile; nothing is randomized; rebuilt when crossing the breakpoint); copies overlapping hero text, buttons or the phone are hidden automatically, re-checked on resize) (no own background — the page gradient is a fixed `body::before` layer behind the whole page). Left: big `h1.display-xl`, `.hero-sub` tagline, tech icons, `#downloadCV` + round `.social-btn`s (socials wrapped in a `w-full md:w-auto` div: own row below the CV button on mobile, inline on desktop). Right: phone mockup with `#profileImage` avatar + "Hello" Lottie (stacks above the text on mobile).
4. `section#project` — `h2.display-lg` + 2-column grid of `article.card` project cards.
5. `section#reviews` (replaced the old About bio/photo; nav + hero avatar link here) — one static braille drawing right after the heading (`.section-art.about-art` with `data-art="aboutArtTemplate"`, braille in `template#aboutArtTemplate`, rendered + cropped by `brailleToSvg()` in `main.js`); left card: Upwork track record (`.review-badge`s 100% Job Success / Top Rated, `.review-stat`s jobs/hours (earnings left out on purpose)); right `article.card`: client review (5 `.review-stars`, quote, job title, `.review-chip` endorsements). The cards themselves are not links; only the "View on Upwork ↗" `a.review-more` at the bottom of each opens the Upwork profile (https://www.upwork.com/freelancers/~01434ee636ad4a1bfd, new tab). Add more reviews as more `article.card`s.
6. `section#contact` — one floating wing (`.section-art.contact-art`, filled with the same SVG by `main.js`) right of the heading; short "Hi! Feel free to drop me a message…" intro + social buttons (IG, FB, LinkedIn) + email link on the left, `#contactForm` (EmailJS) in a card on the right.
7. `footer`.

## Current projects (in order in `#project`)
| Project | Logo | Screenshots | Tech icons | Links |
|---|---|---|---|---|
| Snuffle | `snuffle_logo.png` (full-bleed app icon shown rounded; can't be made transparent) | `Sn_ss1–9.jpg` (600px wide, resized from simulator shots) | Flutter, Laravel, Firebase, Google Maps, PayPal, DigitalOcean | App Store + Play Store (live; label reads "Available at selected countries:"). Description source: `/Users/ylvielat/snuffle/AGENTS.md` |
| My BusinessCoach | `MyBC_transparent.png` | `M_ss1–9.png` | Flutter, Supabase, Gemini | App Store + Play Store (live) |
| Agrolens | `agrolens_logo_transparent.png` | `A_ss1–8.PNG` | Flutter, Python, PyTorch | YouTube demo |
| Vehicall | `Logo_Final-removebg-preview.png` | `V_ss1–4.png` | Flutter, Supabase | YouTube demo |
| SheRoams Bali | `sheroams_logo.png` | `S_ss1–8.png` | Flutter, Firebase, Stripe, Gemini | "Coming soon" stores (`href="#"`) |
| Dormee | `dormee_logo.png` | `d1–6.PNG` | Flutter, Supabase | "Coming soon" stores (`href="#"`) |

## How to add a new project
1. Put logo in `public/assets/logo/` — **project logos must have a transparent background** (no tiles/boxes; originals kept alongside, e.g. `MyBC.png` → `MyBC_transparent.png`), screenshots in `public/assets/screenshots/` using a prefix convention (e.g. `X_ss1.png`). Note file extension case (`.PNG` vs `.png`) — Vercel is case-sensitive.
2. Copy an existing card block in `index.html` (each starts with a `<!-- ProjectName -->` comment and `<article class="card p-6 md:p-7">`).
3. Card anatomy: `<article class="card p-6 md:p-7">` → logo in a `glass project-logo tech-icon w-12 h-12 rounded-2xl` tile (img `w-7 h-7`) + `h3.card-title` → description `p.text-muted text-justify hyphens-auto` (justified on purpose) (in `md:h-[10rem]` box) → phone-frame Swiper (same black `.hero-phone` bezel + `.phone-btn`s as the hero, scaled down) → tech-icon row (same grey `glass tech-icon w-12 h-12 rounded-2xl` tiles as the hero, img `w-7 h-7`) → footer (store badges **or** "App demo:" + `a.btn-outline` YouTube link).
4. **Screenshot viewer:** tapping any `#project .hero-phone` opens `#lightbox` (fullscreen Swiper coverflow, `.lightboxSwiper`) starting at the phone's current slide. `main.js` reads each phone's `<img>` list into `data-shots` before the small carousels init, so a new card needs no extra wiring.
5. The Swiper container **must keep class `agrolensSwiper`** — `main.js` initializes Swiper only on `.agrolensSwiper` (all cards reuse it). `.vehicallSwiper` is initialized but unused.
6. Newest project goes first in the grid (latest commit "new project added" put My BusinessCoach on top).

## Other common edits
- **CV:** button downloads `/assets/yarl_mobileDev.pdf` (set in `main.js`, saved as `Villanueva_CV.pdf`). `flutter_ylviCV.pdf` is an older CV. **Source is `cv/yarl_mobileDev.html`** (outside `public/`, not deployed; must stay one Letter page). Edit it, then rebuild:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf=public/assets/yarl_mobileDev.pdf "file://$PWD/cv/yarl_mobileDev.html"`
- **Favicon (browser tab icon):** purple swirl from `~/Downloads/electro.jpg` (white background unblended to transparent): `public/favicon.ico` (16/32/48), `assets/logo/favicon-32.png`, `favicon-512.png`, `apple-touch-icon.png` (180px on `--bg` color, since iOS fills transparency black). Linked in `<head>`.
- **Hero tech icons:** `section#home` → "Technology Icons" div (Dart, Flutter, Firebase, Supabase, Git, Python, Laravel, DigitalOcean). Icons are SVG/PNG in `assets/logo/`; new ones come from svglogos.dev (files at `raw.githubusercontent.com/gilbarbara/logos/main/logos/<name>.svg`, prefer the `-icon` variant).
- **Reviews / freelance stats:** hard-coded in `#reviews` (update numbers from the Upwork profile).
- **Contact form:** EmailJS public key, service `service_k8ztpfa`, template `template_vu31f5c` in `main.js` (params `from_name`, `from_email`, `message`).

## Styling conventions
- **Colors:** single light theme (no dark mode — it was removed on purpose). CSS variables in `:root` in `style.css` (charcoal ink `#2a2a30` = same as buttons, grey body text `#5c5c66`, charcoal accent `#2a2a30` for all buttons/links (neutral on purpose — user found rose too pink); page gradient mint `#d3f3f1` → pink `#e9b7ce`).
- **Never hardcode colors** — use/add a variable in `:root`. Vars: `--bg`, `--surface` (glass fill), `--glass-border`, `--ink`, `--muted`, `--accent`, `--accent-hover`, `--on-accent`, `--border`, `--art` (hero mascot color), `--star` (review stars), `--hero-1/2` (page-wide left→right gradient on `body::before`: `--hero-1` left, `--hero-2` right), `--pill-bg`, `--menu-bg`, `--field-bg`, `--shadow`. Inline `style="background: var(--surface)"` is used for small tinted boxes.
- **Containers are grey frosted glass, not pink:** `.glass` (also built into `.card` and `.icon-btn`) = translucent grey fill `--surface`, darker outline `--glass-border`, backdrop blur. Use `.glass` for any new tile/bubble. Exception: the project logo tiles (`.project-logo`) are solid charcoal `--accent` (same as the Download CV button), except Vehicall and SheRoams which add `.logo-light` for the whiter glass `--surface-light` (their logos need a light tile); the project cards themselves stay grey.
- **No nested blur:** iOS Safari renders a `backdrop-filter` element inside another blurred element (e.g. a `.glass` tile inside a `.card`) as solid black. Tiles inside cards must turn their own blur off (see the `#project .card .tech-icon` rule at the end of `style.css`).
- Component classes: `display-xl` / `display-lg` (Inter 800, tight tracking), `hero-sub`, `card` (28px radius), `card-title`, `text-ink` / `text-muted` / `text-accent`, `btn-primary`, `btn-outline`, `icon-btn`, `social-btn`, `pill-link`, `field` (form inputs), `tech-icon`, `phone-shadow`.
- Fonts: Inter (Google Fonts) for headings, Poppins (local, `assets/fonts/`) for body text.
- Animations: `fade-in-up` / `fade-in-up-delay` (on load), `fade-in-element` (on scroll, gets `.is-visible` via IntersectionObserver). Sections start at `opacity: 0` until observed.
- The hero phone (`.hero-phone` + `.phone-btn` side buttons) is a dark iPhone-style bezel with a dynamic-island pill and a light grey screen (`bg-[#dcdde2]`); Swiper dots are white (they sit on screenshots).
- Mobile-first with Tailwind `md:` / `lg:` breakpoints.

## Known quirks (don't "fix" unless asked)
- `portfolioCustomizer` in `main.js` is legacy and unused.
- `.DS_Store` files are tracked in git — don't commit changes to them.

## Workflow
- No tests, no linter. Verify by running `npm start` and checking the page in a browser (desktop + mobile width).
- Commit messages are short and lowercase (e.g. "new project added", "new cv").
