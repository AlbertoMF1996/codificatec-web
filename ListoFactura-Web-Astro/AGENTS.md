
# Project

Codificatec corporate website: https://codificatec.es/

- Corporate homepage at `/` and sections at `/servicios/`, `/productos/`, `/sobre-nosotros/` and `/contacto/`.
- ListoFactura and its product pages live under `/listofactura/`, with their own navigation and existing design.
- Legal pages remain at `/avisos-legales/` and `/terminos/`.

- Astro + TypeScript + native CSS.
- Static site deployed on an Ubuntu VPS using Nginx.
- Spanish website content and Spanish user-facing messages.
- Production output: `dist/`.

## Token Efficiency

- Minimize token usage without compromising correctness.
- Inspect only files directly related to the task.
- Use targeted searches instead of scanning the entire repository.
- Do not read generated files, dependencies, or unrelated documentation unless explicitly required.
- Reuse previously gathered context instead of reading the same files repeatedly.
- Prefer small, targeted edits over full file rewrites.
- Avoid unnecessary analysis, planning, and tool calls.
- Do not perform automatic validation.
- Consult external documentation only when necessary.
- Keep explanations and final summaries concise.
- Do not repeat the user's request or describe obvious implementation steps.
- Do not output complete files or large code blocks unless requested.

## Workflow

1. Locate the relevant files.
2. Identify the cause or required change.
3. Implement the smallest correct solution.
4. Review the changes for obvious errors without executing validation commands.
5. Validate only when explicitly requested.
6. Provide a concise summary.

Implement requested changes directly unless the user explicitly asks for analysis only.

Ask questions only when missing information prevents a correct implementation.

Do not generate detailed implementation plans unless requested.

## Code Standards

- Follow existing project structure and coding conventions.
- Reuse existing components, utilities, styles, and configuration.
- Prefer native Astro, TypeScript, CSS, and browser APIs.
- Avoid unnecessary abstractions and overengineering.
- Do not introduce dependencies unless strictly necessary.
- Do not refactor unrelated code.
- Preserve existing functionality.
- Do not modify unrelated files.
- Do not overwrite or revert existing user changes.
- Remove unused code introduced by your own changes.

## UI and Design

- Preserve the existing visual identity.
- Maintain responsive behavior on desktop and mobile.
- Reuse existing CSS classes and design patterns.
- Preserve accessibility and keyboard navigation.
- Respect reduced-motion preferences.
- Do not change layouts, colors, typography, spacing, or animations unless requested.
- Keep all visible website content in Spanish.

## SEO

- Preserve corporate and product URLs and trailing slashes. Keep permanent redirects from former ListoFactura routes in `deploy/nginx-redirects.conf.example`.
- Preserve canonical URLs, titles, and meta descriptions unless requested.
- Use https://codificatec.es/ as the canonical domain.
- Keep sitemap.xml consistent with indexable pages.
- Keep provisional pages out of the index and sitemap using the shared policy in `src/config/site.ts`.
- Exclude /avisos-legales/ and /terminos/ from the sitemap.
- Legal pages must use `noindex, follow`.
- Keep legal pages accessible to users and crawlers.
- Preserve robots.txt and existing compatibility redirects.
- Do not introduce duplicate metadata or contradictory indexing directives.
- Preserve structured data where applicable.

## Development

Do not start a development server unless explicitly requested.

When requested, use background mode:

```bash
astro dev --background
```

Manage it with:

```bash
astro dev status
astro dev logs
astro dev stop
```

Avoid starting duplicate server instances.

## Validation

- Do not run validation, tests, builds, linters, or type checks unless explicitly requested.
- Do not start the development server automatically.
- Do not perform browser testing or visual verification automatically.
- Review your own edits for obvious errors without executing validation commands.
- Do not inspect generated production output unless explicitly requested.
- When validation is requested, run only the necessary checks.
- Do not repeat successful checks unless subsequent changes require it.
- Do not install testing dependencies without approval.
- Never claim that unperformed tests passed.
- Do not suggest additional validation unless a critical issue is detected.

Available validation commands, only when requested:

```bash
npm run check
npm run build
```

## Deployment

- Production domain: https://codificatec.es/
- Production server: Nginx.
- Production directory: `/var/www/facturaapp/`.
- Deployable files are generated in `dist/`.
- Preserve static site generation.
- Do not access the VPS, deploy, or restore production automatically.
- Never run a deployment or restoration without explicit user authorization, including `npm run deploy`, `npm run deploy:only`, and `npm run rollback`.
- Do not modify server configuration, DNS, SSL, firewall, or databases.
- Do not include source files, credentials, or development files in production.
- Identify expected deployment files based on the implemented changes.
- Account for generated or hashed assets when identifying deployment files.
- Do not build the project solely to identify deployment files.
- Clearly distinguish expected deployment files from verified build output.

## Git

- Do not commit or push changes unless requested.
- Do not use destructive Git commands.
- Preserve unrelated working tree changes.
- Keep changes limited to the requested task.

## Documentation

Official Astro documentation:
https://docs.astro.build

- Consult only relevant sections when necessary.
- Do not fetch documentation for routine tasks that can be solved using existing project code.
- Do not perform unnecessary external searches.

## Final Response

Respond in Spanish.

Keep the final response short and include only:

- Changes implemented.
- Modified files.
- Validation results, only when requested.
- Expected files to deploy, when applicable.
- Relevant problems or limitations.

Avoid unnecessary explanations, suggestions, and repetition.
