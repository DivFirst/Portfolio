# Divyanshu Garg · Portfolio

My portfolio, built as a retro arcade game: a 3D map of six worlds you can fly into and scroll
through, plus a fast one-page CV for anyone in a hurry.

Built with **React**, **Three.js / React Three Fiber**, **Vite** and **Tailwind CSS**.

## The three pages

| Address | What it is |
| --- | --- |
| `/` | The arcade game. Mode select, boot screen, then the 3D map of six worlds. |
| `/cv` | Recruiter Mode: the whole CV on one fast, printable page. No 3D. |
| `/projects` | Projects as flip cards, each with its case study, deck and other files. |

The six worlds, each a scroll-driven ride (`/#origin`, `/#career`, `/#bosses`, `/#quests`,
`/#library`, `/#explorer`):

1. **Origin Story**: growing up across six cities, school, IIT Ropar, XLRI.
2. **Career Mode**: ICICI Bank, Centrum Broking, Kotak Private, and skills.
3. **Boss Battles**: case competitions, engineering contests and product work.
4. **Side Quests**: badminton, music, fantasy and sci-fi.
5. **Lore Library**: books and reviews from The Unread Stack.
6. **Map Explorer**: trips across India and Vietnam.

## Good to know

- **Keyboard**: `1` to `6` open a world, `Esc` goes back to the map, arrow keys / Space scroll a ride.
- **Slow or old devices** are offered Recruiter Mode instead of the 3D world; devices without
  WebGL go straight to `/cv`.
- **Reduced motion** is respected (device setting, or add `?reduce` to the address to test it).
- **Sound** is made in the browser (Web Audio); there are no audio files.
- Test switches: `?intro` shows the full intro again, `?lite` fakes a slow phone, `?no3d` fakes a
  device without 3D.

## Run it

```bash
npm install
```

```bash
npm run dev
```

Opens on [http://localhost:3000](http://localhost:3000).

```bash
npm run build
```

Type-checks and builds the site into `dist/`.

## Deploy (Vercel)

Import the repository in Vercel; the defaults work (`npm run build`, output `dist`).
`vercel.json` sends every page address to `index.html` and lets browsers cache the hashed files in
`/assets` for a year.

Share previews and `sitemap.xml` need the site's full address. On Vercel it is picked up
automatically; anywhere else, set `SITE_URL` before building (for example
`SITE_URL=https://example.com`).

## Editing the content

Everything on the site is read from two typed files, so no component needs to change:

- `src/data/portfolioCore.ts`: name, headline, Player 1 card text, resume link, socials.
- `src/data/portfolioData.ts`: life story, experience, projects, hobbies, books, travel.

To show a project on `/projects`, give it `showOnProjectsPage: true` and an `order`.
Files are Google Drive share links set to "Anyone with the link can view".

Design rules live in `DESIGN.md`; the build plan is in `BUILD_GUIDE.md`.
