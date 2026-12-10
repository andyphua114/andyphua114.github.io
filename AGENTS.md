# Portfolio working instructions

- Build this site in Hugo using custom layouts that follow the Editorial V2 design. Use the Markdown in this repository for the original articles.
- Keep Writing at the site root. Maintain separate Projects and About pages and support projects with optional article links through [data/projects.yaml](data/projects.yaml).
- Keep every article and its images in a Markdown page bundle with YAML front matter. Preserve article URLs, dates, heading anchors, bundled image paths, and shortcode behavior.
- Use Hugo templates, CSS, and vanilla JavaScript. Keep the archive and articles usable with JavaScript disabled. Build the Pagefind index after Hugo.
- Run `npm run build` after changes to templates, assets, front matter, or site configuration. The build checks the imported routes, redirects, draft exclusion, and local references.
- Keep generated files under the ignored `public/` directory. Build pull requests with the existing workflow and publish artifacts from `main`.
- Use a verified Google Analytics 4 web stream through `GA4_MEASUREMENT_ID` when analytics is enabled. Preserve the no-analytics behavior for local development.

See [SPECIFICATION.md](SPECIFICATION.md) for the design and behavior requirements and [README.md](README.md) for authoring and publishing.
