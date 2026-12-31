# The Human Manual

A small, responsive, static emotional-wellbeing website. Educational guides and tools for understanding emotions, processing stress, and building healthier habits.

## Run locally

Open `index.html` in a browser, or serve the directory:

```bash
python3 -m http.server 8000
```

Visit http://localhost:8000. No installation, API keys, server, build step, or third-party assets are required.

## Deploy on GitHub Pages

1. Create a GitHub repository named `the-human-manual`.
2. Extract the ZIP. Upload **the contents** of the folder (not the outer folder) to the repository root.
3. Commit the files to the main branch.
4. In the repository, open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**, select **main** and **/(root)**, then Save.
6. Once deployed, GitHub displays the site address, typically `https://YOUR-USERNAME.github.io/the-human-manual/`.

Alternatively, clone your empty repository and copy the files into it, then run:

```bash
git add .
git commit -m "Launch The Human Manual"
git push
```

## Add a guide

Open `guides.js`. Duplicate an existing entry in `window.HUMAN_GUIDES` and edit it. Give it a unique URL-friendly `id`, category, title, description, reading time, intro and sections. New categories appear automatically in library filters. Use tone `sage`, `sand`, or `rose`.

Each section supports:
- `title` (required), `subtitle`, `paragraphs` (array of strings)
- `steps` (array of [title, description] pairs)
- `questions` (array of strings), `callout` (string)
- `stop`, `iceberg`, `control` (booleans to display diagrams or exercises)
- `table` (object with `headers` and `rows`)

Guides have shareable hash URLs (for example, `#guide/anger-and-stress`), so GitHub Pages does not need server routing.

## Files

- `index.html` — homepage, interactive toolkit and reading layout
- `styles.css` — responsive design system
- `guides.js` — editable article content
- `app.js` — library search and filters, guide navigation, breathing timer, check-in, routine, reflection
- `.nojekyll` — disables Jekyll processing on GitHub Pages

## Privacy and wellbeing

There are no trackers, accounts, remote data requests or external libraries in the site code. The daily checklist uses localStorage on the current browser, if permitted; it resets when the local date changes. Reflection text is not stored by the app or submitted anywhere, but can be copied manually. The check-in is not saved and is not a clinical assessment. Hosting providers may keep their own access logs. Do not enter private information on a shared device.

The content is intended as general education, not medical or mental health advice. Review it with a qualified mental health professional before publishing it as a public health resource. Consult a professional for persistent distress; contact emergency services for immediate danger.
