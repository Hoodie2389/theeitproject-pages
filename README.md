# The EIT Project website

Static HTML, CSS, and JavaScript for theeitproject.com. No build or package installation is required.

## Editing and preview

Serve the repository root with a static HTTP server (for example, `python -m http.server 8765`) and open http://localhost:8765. Use a server rather than opening files directly because some asset paths start at the site root.

Run `python scripts/check_site.py` for local links, anchors, semantic page structure, media inventory, and sitemap coverage. Also check `node --check js/main.js` and preview desktop and mobile layouts before publishing.

- `index.html`: homepage carousel, testimonials, and partners.
- `initiatives.html` and `events/`: ongoing programmes and the existing event URLs.
- `past-events.html` and `past-events/`: four event recaps and their photo galleries.
- `css/style.css` and `js/main.js`: shared styling and interaction.
- `assets/data/website-update-media.json`: source links, dimensions, and paths for the 53 images supplied in the December update brief.
- `sitemap.xml`: add new public pages here. Preserve the four legacy Wix redirect folders.

The header and footer are static HTML repeated across pages. Keep navigation consistent when editing them. Increase the CSS/JS version query strings when changing shared assets.

Media under `assets/img/partners/` and the new event folders is optimized for the web. Untouched downloaded originals are kept in the separate local asset archive. Gallery links work without JavaScript; JavaScript adds the enlarged photo viewer. Reduced-motion preferences disable automatic slides and logo animation.

## December 2026 update decisions

The new concert collage leads the homepage carousel. Expired F1 and classical recruitment graphics were removed from the carousel; the ongoing Music Pen Pals and Next Wave slides remain. Testimonials reproduce the supplied wording. The partner strip has a white background and original logo colours. Past Events uses ordinary same-tab navigation. The classical pilot page is preserved separately from Echoes of Tomorrow because their relationship has not been confirmed. The old F1 URL now marks applications as closed and links to its recap.

## Git and rollback

The pre-update baseline is commit `457eb382a2444ff8374aa55a46fd07f0b9843ddf`, also retained on branch `codex/backup-before-website-update-2026-12-13`. The update is developed on `codex/website-update-2026-12-13`.

After deployment, roll back with a new `git revert` commit for the update commit (or the merge commit, using the appropriate mainline parent), then push that revert through the normal deployment branch. This preserves history. Check GitHub Pages settings before publishing; pushing a feature branch alone does not update the live site.
