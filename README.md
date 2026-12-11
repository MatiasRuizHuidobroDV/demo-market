# Hoardforge

A demo e-commerce storefront for a 3D modelling, printing and painting shop serving tabletop RPG players: miniatures, modular terrain, dice, table gear and paint commissions. It has a parchment (light) and dungeon (dark) theme in English and Spanish. It is statically hosted on GitHub Pages. Nothing is actually sold: "Buy" shows a demo warning, then forwards to an optional donation link.

Built with Vite, React 18 and TypeScript (strict).

## Scripts

| Command              | What it does                                                                  |
| -------------------- | ----------------------------------------------------------------------------- |
| `npm install`        | Install dependencies                                                          |
| `npm run dev`        | Start the dev server (served from `/`)                                        |
| `npm run build`      | Type-check and build the static site into `dist/` (base path `/demo-market/`) |
| `npm run preview`    | Serve the production build locally                                            |
| `npm run lint`       | Run ESLint                                                                    |
| `npm run format`     | Format sources with Prettier                                                  |
| `npm run typecheck`  | Run TypeScript checks for app and config files                                |
| `npm test`           | Run the test suite once (Vitest)                                              |
| `npm run test:watch` | Run tests in watch mode                                                       |

## Configuration

- **Donation link:** change `DONATION_URL` in [`src/config/site.ts`](src/config/site.ts).
- **Site name and carousel interval:** `SITE_NAME` and `CAROUSEL_INTERVAL_MS` in the same file.
- **Deployment base path:** defaults to `/demo-market/` for builds. Override with the `VITE_BASE` environment variable (for example `VITE_BASE=/ npm run build`).

## Deployment (GitHub Pages)

The workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) deploys on every push to `master` (and on manual dispatch). It runs lint, typecheck, tests and the build, then publishes `dist/`.

1. In the repository, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
2. Push to `master`. When the run finishes, the site is at `https://<owner>.github.io/<repo-name>/` (for this repository: `https://<owner>.github.io/demo-market/`).

The build sets `VITE_BASE` to `/<repo-name>/` automatically. The app uses client-side state only, with no routes, so no 404 fallback page is needed.

For a custom domain at the site root, change the base path in the workflow's `Build` step to `VITE_BASE: /`. To test the sub-path locally, run `VITE_BASE=/demo-market/ npm run build` and serve `dist/` under that path.
