# Lucas Zheng portfolio

A dependency-free static portfolio with seven case studies and two project collections.

## Preview and build

Run `node build.mjs` from this directory with Node.js 22 or later. Open `dist/index.html` directly, or serve the `dist` directory with `python3 -m http.server 8000 --directory dist`. Each build regenerates `dist` from the source. Open `dist/stack/index.html` for the full computing-stack illustration and its technical notes. The [storyboard](docs/stack-storyboard.html) is available directly from the source tree.

## Update the site

- Edit `content.mjs` to update the profile, roles, project copy, figures, results, and collections. Project order within each homepage section follows the order of the array.
- Each project is rendered from its content record. Set its group to `systems`, `creative`, or `current` to control its homepage placement. Add media under `src/assets`. For a custom homepage visual, add a renderer in the relevant visual map in `build.mjs`.
- Social sharing artwork lives under `src/assets/social` as 1200 × 630 JPEGs. Use the project or collection slug as the filename. Pages without a custom image use the homepage artwork.
- The computing-stack tour shares one SVG across the homepage and the standalone page. Edit chapter stops, captions, and timing in `stack/data.mjs`, and edit individual scenes in `stack/art.mjs`. The browser timeline and styling are in `src/stack-tour.js` and `src/stack-tour.css`.
- Replace `src/assets/Lucas_Zheng_Resume.pdf` to update the one-page résumé.

## GitHub Pages

Use `portfolio-site` as the root of a standalone GitHub repository. Choose **Settings → Pages → Source → GitHub Actions**. The included workflow builds from `main`, obtains the Pages base URL, and publishes the generated files. For a manual build set `SITE_URL` to the production URL so canonical, sitemap, and social image URLs resolve correctly. The local default is `https://3lucasz.github.io/portfolio/`.

The collections link to the original published portfolios. Publish this site under a separate Pages path to retain those addresses.

[GitHub Pages custom workflow documentation](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Project assets

- Processor imagery and timing are from the EECS 151 team course report. Canny and Trainium2 benchmarks use the résumé and lab notes respectively. The Canny image comparison uses a photo from Lucas's CS 180 work and a reference edge render.
- The vision collection retains the original CS 180 write-ups and experiments. The early project collection reuses images and silent copies of three demos from the original portfolio alongside its full project links.
- Fieldhaven and Kasumi screenshots were rendered from their local project builds. Fieldhaven displays image credits in its species viewer. The belted kingfisher photo is credited in the Fieldhaven case study.
