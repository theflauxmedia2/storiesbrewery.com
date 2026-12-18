# Blog posts (Stories Brewery & Kitchen)

One file per post: `content/blog/<slug>.json`, written by the Flaux Surface publisher. Commit it to `main` and the
`deploy` workflow builds the site and publishes it (Hostinger serves the `hostinger` branch). No other file needs
changing: the post page, the /blog list, the nav link, the sitemap and the structured data all pick it up.

Fields (all required unless marked optional):

- `slug` — must equal the file name (without `.json`); only `a-z`, `0-9` and single hyphens. The post lives at `/blog/<slug>/`.
- `title` (the page heading and browser title), `heroTitle` (short words for the big hero heading),
  `description` (search snippet, ~155 characters).
- `datePublished` — `YYYY-MM-DD`. Newest posts show first.
- `image` — a path under `public/`, e.g. `/blog/rooftop.webp` (the publisher writes the photo there) — and `imageAlt`.
- `keywords` — a list of phrases.
- `sections` — a non-empty list of `{ "heading": "…", "paragraphs": ["…"], "list": ["…"] }`.
  `list` is optional; `paragraphs` may be empty when the section has a `list`.
  A section may also have `"buttons": [{ "label": "Book a table", "url": "https://…" }]` (https only), shown side by side under its text.
  Bare web addresses in the text become links.

Text is shown as plain text (no HTML, no placeholders). Files whose name starts with `_` are ignored.
A missing field, invalid JSON, a slug/file-name mismatch, a bad date, an empty section or an image that is not in
`public/` fails the build with the file name, so a broken post never goes live.
