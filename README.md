# The EIT Project website

Static HTML, CSS, and JavaScript for [theeitproject.com](https://theeitproject.com/). No framework, build step, or package installation is required.

## Live deployment

The December website update was published on **13 December 2026** through [pull request #2](https://github.com/Hoodie2389/theeitproject-pages/pull/2). GitHub Pages completed its [build and deployment](https://github.com/Hoodie2389/theeitproject-pages/actions/runs/49068066181) successfully, and the public homepage and all four event galleries were verified.

- Production branch: `main`, served from the repository root by GitHub Pages.
- Published update merge: `02ddcadaf4b87c947d11df54565697478aedd3dd`.
- Implementation commit: `f8d6c50cc0c0413da80a356482063def56c80836`.
- Live event archive: [Past Events](https://theeitproject.com/past-events.html).

Pushing or merging changes into `main` triggers a deployment. A feature branch alone does not update the live site. Keep `CNAME` and `.nojekyll` in the repository root.

## Editing and preview

Serve the repository root with a static HTTP server (for example, `python -m http.server 8765`) and open http://localhost:8765. Use a server rather than opening files directly because some asset paths start at the site root.

Run `python scripts/check_site.py` for local links, anchors, semantic page structure, media inventory, and sitemap coverage. Also check `node --check js/main.js` and preview desktop and mobile layouts before publishing.

| Path | Purpose |
| --- | --- |
| `index.html` | Homepage carousel, EIT Stories testimonials, and partner logos. |
| `about.html`, `contact.html`, `support.html` | Organisation information, applications/contact form, and support information. |
| `initiatives.html`, `events/` | Ongoing programmes and the existing event URLs, including the closed 2026 F1 recruitment page. |
| `past-events.html`, `past-events/` | Archive index and four event recaps with photo galleries. |
| `css/style.css`, `js/main.js` | Shared styling, responsive navigation, carousel, logo animation, photo viewer, and contact form logic. |
| `assets/img/` | Site images, optimized event photographs, thumbnails, and partner logos. |
| `assets/data/website-update-media.json` | Source links, dimensions, and paths for the 53 images supplied in the December brief. |
| `scripts/check_site.py` | Dependency-free checks for local references, page structure, media inventory, and sitemap coverage. |
| `sitemap.xml`, `robots.txt`, `site.webmanifest` | Search indexing and browser/app metadata. |

Preserve these legacy Wix redirect routes: `about-us/`, `event-list/`, `get-involved-contact-us/`, and `event-details/the-next-wave/`.

The header and footer are static HTML repeated across pages. Keep navigation consistent when editing them. Increase the CSS/JS version query strings when changing shared assets.

Media under `assets/img/partners/` and the new event folders is optimized for the web. The 53 supplied images produce 102 WebP files including thumbnails. Untouched downloaded originals and their source inventory are kept outside Git in the local sibling archive `../theeitproject-update-assets/2026-12-13/`. Use those originals when preparing future crops or exports.

Gallery links work without JavaScript; JavaScript adds the enlarged photo viewer, previous/next controls, arrow-key navigation, and Escape to close. Reduced-motion preferences disable automatic slides and logo animation. Both animations also have explicit pause controls.

Volunteer and artist/member applications use the existing Google Forms destinations configured in `js/main.js`; member links also have an HTML fallback. Contact messages use Web3Forms. Editing the site does not provide access to the external form accounts or email inbox.

## Published event galleries

| Event | Page | Supplied images, including cover |
| --- | --- | ---: |
| Echoes of Tomorrow: Wishes for Rising Virtuosos | `past-events/echoes-of-tomorrow.html` | 10 |
| The Next Wave Series | `past-events/the-next-wave.html` | 23 |
| Beerfest Asia: Last Minute's Performance | `past-events/beerfest-asia.html` | 5 |
| Youth Music Matters Singapore × The EIT Project | `past-events/youth-music-matters.html` | 11 |

## December 2026 update decisions

The new concert collage leads the homepage carousel. Expired F1 and classical recruitment graphics were removed from the carousel; the ongoing Music Pen Pals and Next Wave slides remain. Testimonials reproduce the supplied wording. The partner strip has a white background and original logo colours. Past Events uses ordinary same-tab navigation. The classical pilot page is preserved separately from Echoes of Tomorrow because their relationship has not been confirmed. The old F1 URL now marks applications as closed and links to its recap.

## Validation before publishing

The December release passed local checks for 18 HTML pages, 647 local references, 14 sitemap entries, and the 53-image inventory. All 102 generated media files decoded successfully, the testimonials matched the brief, and the four designated covers matched their source links.

Browser checks covered widths of 320, 390, 768, 1280, and 1440 pixels, mobile-menu scroll restoration, gallery controls, carousel pause/resume, logo pause, and required-field validation. The live deployment was checked for the new homepage content, four galleries, and photo-viewer controls. A valid contact message was not sent as part of testing.

For later changes, run the static and JavaScript checks above, inspect the affected desktop and mobile pages, push a feature branch, and review the diff before merging into `main`. After merging, confirm the Pages deployment succeeds and verify the affected public URLs.

## Git and rollback

The pre-update baseline is commit `457eb382a2444ff8374aa55a46fd07f0b9843ddf`, retained on the GitHub branch [`codex/backup-before-website-update-2026-12-13`](https://github.com/Hoodie2389/theeitproject-pages/tree/codex/backup-before-website-update-2026-12-13). The implementation branch `codex/website-update-2026-12-13` has been merged into `main`.

To undo the published website update while preserving history, start from a clean checkout and create a revert of its merge commit:

```sh
git switch main
git pull --ff-only origin main
git switch -c codex/revert-website-update-2026-12-13
git revert -m 1 02ddcadaf4b87c947d11df54565697478aedd3dd
git push -u origin codex/revert-website-update-2026-12-13
```

Review and merge the rollback branch into `main`, then verify the GitHub Pages deployment. The `-m 1` option selects the pre-update `main` parent of this specific merge. Later edits to the same files may require resolving revert conflicts. Do not reset or force-push production history to roll back.
