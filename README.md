# Shan Platon — Developer Portfolio

[![CI](https://github.com/ShanPla/Shan-Platon-Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/ShanPla/Shan-Platon-Portfolio/actions/workflows/ci.yml)

![Shan Platon, Software & Web Developer](public/og.png)

My portfolio as a final-year Computer Science student at De La Salle Lipa:
a home page with About, Skills, Projects and Contact, and a page for each
project with its overview, my part in it, features and screenshots.

**Live:** https://shan-platon-portfolio.vercel.app · **Resume:** [PDF](public/Resume-Platon.pdf)

## Features

- A page per project (`/projects/:id`) with a screenshot carousel and a
  full-screen screenshot viewer (swipe, arrow keys, deep links like `?shot=3`,
  and zoom with a double tap or the Zoom button)
- Light and dark mode: follows the system setting, with a day/night switch in
  the header that is remembered per browser; switching draws the new theme in
  like a curtain from both sides
- The address follows the section being read, so a reload or a copied link
  lands there, and a reload keeps your exact spot
- The header shows which section you are reading, and on phones the section
  links get a second row
- Built for keyboard and screen-reader use: skip link, visible focus, 44px
  tap targets, reduced-motion support, WCAG AA contrast in both themes
- My GitHub contribution graph inside the More on GitHub tile, kept current by
  a Vercel function, which leaves just the link if GitHub can't be read
- Its own link-preview card per project, real 404s, a sitemap with
  last-changed dates, structured data for search engines, a home screen icon,
  and visit counts with Vercel Web Analytics (no cookies)
- A Content Security Policy and other security headers
- Tested on every push: content and unit tests with Vitest, browser tests and
  an accessibility scan with Playwright on a desktop and a phone screen, run by
  GitHub Actions

## Tech stack

- [React 18](https://react.dev) and [React Router](https://reactrouter.com)
- [Vite](https://vitejs.dev) for the dev server and the build
- [Tailwind CSS](https://tailwindcss.com), with the colours as CSS variables
  so one set of classes covers both themes
- Self-hosted variable fonts from [Fontsource](https://fontsource.org):
  Inter, Space Grotesk and JetBrains Mono
- [Vitest](https://vitest.dev) and [Playwright](https://playwright.dev) for tests
- Hosted on [Vercel](https://vercel.com), with CI on GitHub Actions

## Project structure

```
├── index.html               # Entry HTML: meta, preview tags, structured data, dark-mode script
├── vite.config.js           # Builds sitemap.xml, the project pages and 404.html
├── vercel.json              # Routes, redirects, caching, security headers and CSP
├── api/contributions.js     # Vercel function: my GitHub graph as JSON, cached 6 hours
├── playwright.config.js     # Browser tests: desktop and phone
├── .github/workflows/ci.yml # Tests on every push
├── tests/
│   ├── unit/                # npm test: helpers, content.js against public/, CSP hash
│   └── e2e/                 # npm run test:e2e: the site in a browser
├── tailwind.config.js       # Theme tokens (colours read from CSS variables)
├── scripts/
│   └── make-image-copies.js # npm run images: smaller screenshot copies
├── public/
│   ├── og.png               # The site's link-preview card
│   ├── og/<id>.png          # Each project's link-preview card
│   ├── Resume-Platon.pdf    # The resume the Resume buttons open
│   ├── site.webmanifest     # Home screen name and icons
│   └── projects/<id>/       # Screenshots and their smaller copies
└── src/
    ├── main.jsx             # Entry: fonts, router, error fallback, analytics
    ├── App.jsx              # Routes
    ├── Home.jsx             # Hero, About, Skills, Statement, Projects, Contact
    ├── ProjectDetail.jsx    # /projects/:id
    ├── NotFound.jsx         # Page not found
    ├── index.css            # Theme colours (light and dark), shared classes
    ├── data/content.js      # All the text, projects and links
    ├── utils.js             # Small shared helpers
    └── components/          # Sections, headers, theme switch, viewer, etc.
```

## Getting started

Requires [Node.js](https://nodejs.org) 20.9+ (`npm run images` uses sharp;
the site itself builds on 18+).

```bash
npm install
npm run dev       # dev server, usually http://localhost:5173
npm run build     # static site in dist/
npm run preview   # serves dist/ locally
```

## Tests

```bash
npm test          # Vitest: helpers, content.js checks, CSP hash
npm run test:e2e  # Playwright: builds, serves and tests the site, with axe
```

`npm test` checks that every screenshot named in `src/data/content.js`
exists at the size it says, with its smaller copies and alt text, and that
each project has a preview card. It also fails if the inline script in
`index.html` changes without a matching hash in the Content Security Policy
in `vercel.json`.

The browser tests use Playwright's Chromium (`npx playwright install
chromium` once). To use an installed Chrome instead, set `PW_CHANNEL=chrome`.
GitHub Actions runs both on every push to `main`.

## Routes and deployment

- `/` — the home page
- `/projects/:id` — a page per project, from the `projects` list in
  `src/data/content.js` (matched by `id`)
- `/projects` — redirects to the Projects section of the home page
- anything else — the Page not found page, with a real 404 status

Vercel builds and deploys every push to `main`. `npm run build` writes
`dist/projects/<id>/index.html` for each project, with that project's title,
description, address and preview card in the HTML, since link previews never
run the JavaScript. `vercel.json` serves those files, sends `404.html` for
any other address, and sets the caching and security headers.

## Editing content

The text, skills, projects and links live in `src/data/content.js`; the
components handle layout and styling. The comments on the first project
explain each field.

## Link previews

- `public/og.png` is the home page's 1200x630 card. The name, role and
  availability are part of the image, so replace it if any of them change.
- `public/og/<id>.png` is each project's card, with its name, a short line and
  its main screenshot. Redo a card when that project's name or main
  screenshot changes; a project without one uses `og.png`.
- `sitemap.xml` is generated from the project list on every build, and
  `public/robots.txt` points to it.

## Adding project screenshots

1. Add image files to `public/projects/<id>/` (WebP; about 1920px wide, phone
   shots about 780px).
2. Run `npm run images`. It writes smaller copies next to each screenshot
   (`<name>-640w.webp`, `-1024w` and `-1280w`; `-360w` and `-480w` for
   portrait phone shots), so phones and small windows download a smaller
   file. Run it again whenever a screenshot changes, and commit the copies
   with the screenshots. Don't end a screenshot's own name in `-<number>w`,
   as that marks a copy.
3. In `src/data/content.js`, on the project's entry, set `image` to the main
   shot's path (home card and Overview shot), with `imageAlt` and
   `imageCaption` beside it. `screenshots` (carousel) and the optional
   `phoneScreenshots` are lists of `{ src, caption, alt }`. Set `shotSize` /
   `phoneShotSize` to the files' pixel size; the pages work out which copies
   exist from these sizes, so keep them exact.
4. If left empty, the card and the project page show a
   "Screenshots coming soon" placeholder.
5. If the pictures aren't screenshots, set `shotsLabel` (the section's name) and
   `shotNoun` (what screen readers call each one), as the ESP32 project does.

## Adding a profile photo

1. Add a 4:5 portrait to `public/` (about 600x750 or larger, face near the
   centre), e.g. `public/profile.jpg`.
2. In `src/data/content.js`, set `profile.image` to `"/profile.jpg"`. It fills
   the photo frame beside the hero text on desktop and a small circle on
   phones. Left as `null`, both show initials.
3. For that circle, set `profile.avatar` to a square crop of the face, e.g.
   `"/profile-face.webp"`; without one, the circle shows the middle of the photo.

## Updating the resume

Replace `public/Resume-Platon.pdf` with the new file under the same name.
The Resume buttons in the hero and in Contact open whatever file
`profile.resume` in `src/data/content.js` points to; set it to `null` to hide
them.

## License

MIT, see [LICENSE](LICENSE). You may reuse and change the code, as long as
the copyright notice with my name stays in your copy.
