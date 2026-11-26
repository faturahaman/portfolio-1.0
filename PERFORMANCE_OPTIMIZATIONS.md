# Performance notes — portfolio website

Current state of the performance-relevant decisions in this repo, and the
reasoning behind them. Update this when you change any of it.

## Assets

| Asset | What it is | Note |
| --- | --- | --- |
| `app/icon.png` | 96×96 favicon, ~5 KB | File-convention icon; Next emits the `<link>` with `sizes`/`type` |
| `app/apple-icon.png` | 180×180, white background, ~22 KB | Flattened — iOS composites transparency onto black |
| `public/og.png` | 1200×630 social card, ~107 KB | Only fetched by crawlers/social unfurlers, never by visitors |
| `public/avatar.webp` | 460×460 real WebP, ~10 KB | Statically imported by both heroes and served through `next/image` with a content hash |
| `public/logo-no-bg.png` | 956×1087 source logo, ~803 KB | **Not referenced by the app.** Source for the icons above |

Regenerate the derived assets with `node scripts/gen-assets.mjs`.

Do not point `metadata.icons` at `logo-no-bg.png`. A favicon is fetched on every
page load, so an 803 KB one is 803 KB on every page load.

## Images

- The hero avatar is **one** `<Image>`, repositioned between mobile and desktop
  with flex `order`. Two elements toggled by `hidden`/`sm:hidden` both stay in
  the DOM, so `priority` on both emits two preloads and downloads two variants
  to paint one.
- Keep `quality` consistent across usages of the same source. Two different
  values produce two independent optimizer cache entries for the same picture.
- `next.config.ts` `images.qualities` is an allow-list. Anything not listed
  throws at request time — add a value there before using it.

## Preloading

`<Image preload>` emits its own `<link rel="preload">` pointing at
`/_next/image?url=…`. **Do not hand-write a preload for the raw file**: the page
never requests that URL, so it is a pure extra download. There used to be one
for `/avatar.webp` and it cost every visitor 146 KB for nothing.

The heroes use `preload`, the Next.js 16 replacement for the deprecated
`priority` prop. Static imports give the avatar a content-hashed URL, so it can
be cached immutably and still update when the file changes. Mutable remote
images use a four-hour minimum optimizer TTL rather than a year.

GitHub hosts are not preconnected globally: projects load near the viewport,
and the video-editor page does not use the GitHub API.

## Fonts

Body text and controls use the system Arial/Helvetica sans-serif stack. Hero,
contact, and statistics headings use Georgia. There are no font downloads.
Keep the body font and theme colors in layout.tsx's critical CSS synchronized
with globals.css to avoid a first-paint mismatch.

## Rendering

- Server Components ship no client JS. A Server Component's `dynamic()` import
  of a Client Component does not currently guarantee automatic code splitting
  in Next.js 16. `ProjectsSection` defers its network work explicitly using an
  IntersectionObserver rather than relying on the route's dynamic import.
- `RepoModal` is `dynamic({ ssr: false })` so `react-markdown` + `remark-gfm`
  only load when a project is opened.
- `CertificationsCarousel` uses `lazy()` and Suspense, but is rendered
  immediately; that boundary alone does not defer loading until scroll.

## Scroll reveal

A single IntersectionObserver reveals each existing route section once using
opacity only, starting 80px before it enters the viewport. The server-rendered
section wrappers are present before client-only descendants mount, so no
MutationObserver or nested child/heading observers are needed. The hero stays
visible from first paint. Missing observer support reveals all sections;
reduced motion is handled both in CSS and the hook.

## Data fetching

Repos and READMEs are fetched **client-side** from the public GitHub API.

- Repos start loading within 600px of the projects section. The observer
  disconnects after triggering and on unmount; browsers without
  IntersectionObserver fetch immediately. Retries remain available on error.
- `fetchRepos` guards on `reposLoading` as well as `reposFetched`, otherwise
  concurrent mounts fire duplicate requests against a 60/hour rate limit.
- `fetchReadme` deduplicates in-flight requests and runs at most 3 at a time.
  Cover images are decorative, so cards schedule them via `requestIdleCallback`
  rather than competing with LCP resources.
- Components subscribe with **narrow selectors**. `useGithubStore()` with no
  selector subscribes to the whole store, so every README that resolved
  re-rendered every card.

## Language changes

Setting the language cookie in a Server Action returns the updated Server
Components in the same roundtrip. The client no longer follows it with a
redundant `router.refresh()` request.

## Known remaining opportunity

`/` and `/video-editor` are **dynamic** (`ƒ` in the build output), not
prerendered. The cause is `cookies()` in `getServerLanguage()`, which the root
layout and every server section call. Cookie access opts the whole route out of
static rendering, so there is no CDN-cacheable HTML and every visit pays a
server render.

Fixing it means changing how the language is selected. The two realistic routes:

1. **`app/[lang]/…` with `generateStaticParams`** — fully static, but the URLs
   change (`/` → `/en`, `/id`), which needs redirects and has SEO consequences.
2. **`cacheComponents` + `use cache`** — keep the cookie, wrap the reads in
   Suspense so the static shell prerenders and the localized parts stream (PPR).

Both are architectural, not tuning. Neither has been done.

## UI motion

- Motion uses a shared LazyMotion provider with asynchronously loaded
  domAnimation features. The larger layout/drag feature bundle is not loaded.
  MotionConfig respects reduced motion.
- Persona and language controls use equal-width CSS sliders. Navigation uses
  CSS underlines. Neither needs React layout measurements or a spring engine.
- Menus, project dialogs, and page changes use short opacity/position
  transitions. The project dialog unmounts on animation completion.
- Theme changes use a 180ms native crossfade, with immediate fallback for
  reduced motion or unsupported browsers. There are no geometric clip masks.
- Radix Dialog handles mobile-menu focus trapping, Escape, focus restoration,
  and background scroll locking. Anchor scrolling waits for its exit cleanup.
- Header and modal surfaces are solid; there are no backdrop blur filters.
  Portraits and project covers use a static grayscale filter. All UI color
  tokens, including Tailwind gray utilities, use neutral monochrome values.
- Page transitions animate main content only so the sticky header does not
  acquire a transformed ancestor. There are no forced route layout reads.

## Selected-work showcase

- `WorkShowcase` curates three existing internship/freelance experiences from
  the resume into bilingual case studies. Metrics are resume claims, not live
  measurements. The illustrations are explicitly labelled simplified system
  maps, not screenshots of the delivered products.
- Project tabs support Arrow Left/Right, Home, and End, with one tab stop and
  an associated tab panel. Diagram layers are native toggle buttons; their
  descriptions announce updates through a polite live region.
- The module uses React state and local SVG/CSS only. There are no additional
  dependencies, remote assets, background timers, or continuous animations.
  Fades are disabled for reduced motion; mobile stacks the story and diagram.
- The primary Projects link opens selected work; the existing GitHub archive
  remains at `#projects`. The hero also links directly to selected work.
- Shared contact actions provide explicit email-copy feedback and a selectable
  address when clipboard access fails. They do not change the clipboard until
  a visitor presses Copy email.

Design references reviewed: [Brittany Chiang](https://brittanychiang.com/) for
project context/results and [Rauno Freiberg](https://rauno.me/) for careful,
small interactions and email-copy feedback. The implementation and diagrams
are original, based on this portfolio's existing content.

## Google Sheets content source

Selected work optionally reads a server-only Google Sheets CSV URL configured
through `GOOGLE_SHEETS_CASE_STUDIES_CSV_URL`. Next.js revalidates this response
on a 60-second cache interval; Sheets may also cache published CSV exports.
A five-second fetch timeout or invalid content falls back to the local cases.
A valid source with no published rows deliberately renders an empty state.
Server fetching sits behind Suspense so remote latency does not block the hero.

The client receives validated case-study props and preserves selection by stable
ID across reorders. Tabs support a dynamic number of cases and horizontal
scrolling. No API keys, source URLs, or account credentials are sent to clients.

See `docs/google-sheets.md` for setup, columns, permissions, and verification.
A live source still needs to be supplied/configured; no Sheet was published,
created, or granted access during implementation.
