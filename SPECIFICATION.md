# Editorial V2 specification

This specification records the Editorial V2 typography, palette, spacing, and page structure. Use the source Markdown for the full published articles.

| Page | Behavior |
| --- | --- |
| Writing | The homepage groups posts by publication year. Show each title, summary, date, reading time, and tags. Provide full-text Pagefind search, tag filtering, and pagination. Keep the archive reachable at `/posts/`. |
| Article | Render original Markdown and article assets with a collapsible table of contents when the article warrants one. Show the update date only after an explicit later edit. Support highlighted code with copy controls, responsive tables, callouts, LaTeX, Mermaid, image enlargement, related writing, and a back-to-top button. |
| Projects | Present a curated text-first list with links to repositories, demos, or articles when available. Include projects without a write-up. |
| About | Introduce Andy, his background, the purpose of the site, and his professional links. |

Use Georgia for editorial headings, Arial for body text, a warm off-white background and muted green accents. Follow the reader's system colour preference and remember manual theme changes. Reflow the navigation, archive rows, and article typography for narrow screens.

All posts use Markdown page bundles with YAML front matter and their images beside `index.md`. Preserve the five canonical article URLs and publication timestamps, heading anchors, tags, and article content. Keep RSS at `/index.xml`, tags at `/tags/`, and About at `/about/`. Redirect the older Table Transformer URL to the canonical 2025 entry, `/categories/portfolio/` to Projects, and `/contact/` to About. Exclude drafts and their bundled assets from the production site and search index.

GitHub Actions builds and validates the Hugo output, generates Pagefind, and deploys a Pages artifact from `main`. Social link previews use article metadata and optional existing image assets. GA4 uses the verified web stream once enabled.
