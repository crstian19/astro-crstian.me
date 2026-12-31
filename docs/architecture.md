# crstian.me Architecture

<!-- In-repo doc. English. Relative Markdown links only. -->

This document describes how **crstian.me** is put together: a static Astro site, styled after the blog, laid out full screen over a three.js sky. It is for anyone changing the code, including an LLM working in the repo.

---

## Overview

The site is fully static: `astro build` renders every page to HTML, and Cloudflare Pages serves `dist/`. Data that changes over time (GitHub stars, container pulls, the latest blog posts) is fetched **at build time**, with fallbacks so a failing API never breaks the build. A few things run in the browser: the sky, the matrix portraits, the stack cloud or orbit, the theme toggle, the GitHub counters and the project sort.

```mermaid
flowchart LR
    subgraph Build["Build (astro build)"]
        C[Content collections<br/>work, projects, legal] --> P[Pages]
        GH[GitHub API<br/>stars, forks] --> L[src/lib/github.ts]
        GHCR[GHCR package pages<br/>total downloads] --> L
        RSS[blog.crstian.me RSS] --> B[src/lib/blog.ts]
        IMG[Photos and animations] --> PT[src/lib/portrait.ts<br/>sharp → ASCII frames]
        L --> P
        B --> P
        PT --> P
    end
    P --> D[dist/] --> CF[Cloudflare Pages]
    CF --> BR[Browser]
    BR --> SKY[three.js sky]
    BR --> MX[Matrix portraits]
    BR --> CNT[Counters refresh<br/>GitHub API, 1 h cache]
```

## Pages

| Route | File | Notes |
|---|---|---|
| `/` | `src/pages/index.astro` | Hero, projects bento, blog posts, contact (the tech stack section is hidden for now) |
| `/work` | `src/pages/work/index.astro` | One section per role, sticky dates, skills per role |
| `/projects` | `src/pages/projects/index.astro` | Featured cards and full list, with a button to the graph (also in the header's Projects menu, `MENU` in `LINKS`); Newest / Most stars sort (`?sort=stars`) |
| `/projects/graph` | `src/pages/projects/graph.astro` | The projects as a graph, full screen, on the sky without stars |
| `/projects/<slug>` | `src/pages/projects/[...slug].astro` | Logo, metadata and the project's markdown |
| `/search` | `src/pages/search/index.astro` | Fuse.js search over the projects (Svelte island) |
| `/legal/<slug>` | `src/pages/legal/[...slug].astro` | Terms and privacy |
| `/rss.xml` | `src/pages/rss.xml.ts` | Feed of the site's own collections |

## Design system

The look is shared with the blog (`~/Dev/My-blog`, Astro Litos theme):

- **Tokens** in `src/styles/global.css`: oklch "L C H" triplets around purple 285 (`--brand`, `--brand-2` cyan, `--brand-3` pink) and a pure-black (OLED) dark mode. Tailwind 4 is configured in the same file: `@theme inline` maps them to colours (`--color-primary: oklch(var(--primary))`, so `bg-primary/15` works), `@plugin` loads typography and `@iconify/tailwind4`, and `@custom-variant` keeps class-based dark mode.
- **Fonts**: Geist (body), Lexend (headings), Geist Mono (labels), in `src/assets/fonts/` and served by the Astro Fonts API (`fonts` in `astro.config.mjs`): size-adjusted fallbacks, and only Geist, the LCP text, is preloaded.
- **Shared classes**: `.frame` (page width), `.panel` (glass card), `.eyebrow` (numbered section label), `.pill`, `.tag`, `.gradient-text`, `.project-logo`.
- **Theme**: `src/scripts/theme.js` (light / dark / system, stored in `localStorage.theme`, with the blog's wipe transition), inlined in the `<head>` so the theme is set before the first paint, and toggled by `ThemeToggle.astro`.
- **Logos**: `public/stack.svg` is the blog's sprite of tech logos, one `<symbol>` per tool (single-colour ones use `currentColor`). `STACK` in `src/consts.ts` gives each its name and link. Project and UI icons come from Iconify (`icon-[set--name]` classes).
- No em dashes in the copy.

## The sky

`src/components/space/SpaceBackground.astro` mounts a fixed full-screen canvas, persisted across view transitions, and lazy-loads `space.ts`:

1. **Nebula**: a full-screen fbm shader in the brand colours with a Milky Way band.
2. **Stars**: about 7k point sprites, denser along the band, with twinkle, mouse parallax and a scroll dolly.
3. **Shooting stars**: a short streak now and then.

The stars are off by default; visitors turn them on with the header's button (`StarsToggle.astro`, `src/scripts/stars.js`), next to the one that stops the motion. The choice is kept in `localStorage` and applies to every page.

The canvas is opaque and *is* the page background (black or near-white). It pauses on hidden tabs, renders one frame under `prefers-reduced-motion` and caps the pixel ratio at 1.5. The nebula, the expensive part, renders at half resolution every other frame into a texture stretched over the screen; the stars stay at full resolution.

## Matrix portraits

`MatrixPortrait.astro` is used twice: the hero photo (circle) and the Charmander scene in the contact section (rounded rectangle, animated).

- **Build time** (`src/lib/portrait.ts`): sharp crops or keeps the image's proportions, samples a grid of cells, picks a glyph per cell from its luminance (optionally contrast-stretched for flat cartoons) and stores colours as 12-bit hex. Animated gif/webp sources produce one grid per frame.
- **Browser**: falling drops "print" each cell; a halo after Magic UI's Glyph Matrix surrounds the image with faint mutating glyphs tinted by the nearest edge; once formed, a few cells flicker. Hover, focus or tap fades to the real image.
- **Drawing**: three stacked canvases. The halo and the settled image are redrawn only where a cell changes (for animated images, only the cells that differ between frames); the top canvas holds the rain, flashes and flickers and stays idle when nothing moves.
- It only animates while on screen and draws a still frame under reduced motion.

## Tech & tools

The home page section that hosts this is hidden for now: the block is commented out in `src/pages/index.astro`. The components stay.

`TechOrbit.astro` renders the legend (three group cards, the blog's groups) and a Cloud / Orbit switch, remembered in `localStorage`:

- **Cloud**: `TechCloud.astro`, a port of Magic UI's Icon Cloud to plain TypeScript (canvas, Fibonacci sphere). Hovering a legend item turns that logo to the front.
- **Orbit**: CSS 3D rings around a Kubernetes core, animated with a registered `--spin` property.

## Projects data

`src/lib/github.ts` (`withGithubStats`) enriches the projects collection at build time:

| Data | Source | Fallback | In the browser |
|---|---|---|---|
| Stars, forks | `api.github.com/repos/<owner>/<repo>` | `stars` / `forks` in the frontmatter | Counted up by `GithubCounts.astro`; re-asked to GitHub only when the build is over 12 h old (1 h `localStorage` cache) |
| Container pulls | "Total downloads" on the GHCR package page | `pulls` in the frontmatter | Build time only: the page can't be fetched cross-origin |
| Commits, releases | The repo page on github.com (one request, outside the API's 60 an hour) | `commits` / `releases` in the frontmatter | Build time only |

Card logos are files next to each project (`logo.webp`), built by `scripts/project-logo.ts`. See [Content](./content.md).

## Project graph

`ProjectGraph.astro` shows the projects on `/projects/graph` like Obsidian's graph view. `src/lib/project-graph.ts` holds the logic, tested in `tests/project-graph.test.ts`:

- **Build time** (`buildGraph`): one ball per project, its area following commits + 5 × releases, and one small node (hub) per topic or per language. Topics are written by hand in `src/lib/project-themes.ts`, each with the reason its projects belong together; tags only say what they are built with.
- **Browser** (`createPhysics`): a d3-force simulation (springs, repulsion, collisions, edges that bounce); changing between topic and language swaps the hubs and links and keeps the balls, so they move to their new places. It is stepped at 60 Hz on any screen. Balls can be dragged and thrown, and keep the speed of the drag.
- The balls are plain links placed over an SVG with the lines, so keyboard and screen readers work; hubs and lines are `aria-hidden`, and each link names its topics and languages.
- The physics loads when the graph comes on screen and only runs while it is visible. Under reduced motion it draws the settled layout and doesn't drag. Without JavaScript, or if the physics can't load, a line points to the list instead.

## Key decisions

- **Static over SSR**: everything that changes is fetched at build time with fallbacks, so the site stays a plain `dist/` on Cloudflare Pages and never depends on an API being up.
- **Hand-ported components over adding React**: Magic UI is React; its Icon Cloud, Glyph Matrix and Scroll Progress were ported to plain TypeScript or CSS instead of adding a third island framework.
- **Same setup as the blog**: Tailwind 4 configured in CSS, the Fonts API and the same `_headers` cache policy, so both repos move together.
- **ASCII computed at build time**: the browser only draws; sharp does the image work, and the frames ship compressed in the HTML.
- **Entrances slide, they don't fade**: the hero and the staggered sections start visible and only move into place, so the browser paints them (and counts LCP) without waiting for a script.

## Performance

Mobile Lighthouse, measured locally on `bun preview` (headless Chrome without a GPU, so the canvas work is heavier than on a phone):

| Page | Performance | LCP | TBT | Accessibility · Best practices · SEO |
|---|---|---|---|---|
| `/` | 81–86 | 2.6 s | 0.4–0.6 s | 100 · 100 · 100 |
| `/projects` | 93 | 2.6 s | 0.2 s | 100 · 100 · 100 |
| `/work` | 85 | 3.5 s | 0.25 s | 100 · 100 · 100 |

The home was at 48 (TBT 7.3 s) before the canvas and sky work above. Hashed assets under `/_astro/` are cached for a year by `public/_headers`.

## Related docs

- [Content](./content.md): adding projects, jobs and legal pages.
- [Deployment](./deployment.md): Cloudflare Pages, previews and archiving versions.
