# Universe Studio
Local-first 3D solar system editor. `/` is the landing page, `/app` the studio.

## Run
Node 22.12+. `npm install`, then `npm run dev`. Also `npm run build`, `npm run preview`, `npm test`.

## Deploy to Vercel
1. Create a GitHub repository and push this folder.
2. In Vercel choose Add New, Project, and import it.
3. Preset Vite, build command `npm run build`, output directory `dist`. Deploy.
4. Pushes to the production branch deploy automatically; other branches get previews. Leave Analytics and Speed Insights off.
5. Verify `/`, `/app`, a refresh on `/app`, an unknown URL, and that a new planet survives a reload.

## Project file (version 1)
`{version, id, name, updated, bodies[]}`; each body has `id, type, name, parent, color, surface, radius, mass, distance, period, inclination, eccentricity, spin, phase`. Ranges are in `src/data.js`. Limits: 500 KB, 200 objects.

## Privacy and security
Projects stay in IndexedDB; no accounts, analytics or remote calls. Clearing site data deletes them. Imports are parsed as JSON, rebuilt from known fields and shown as text only. CSP and headers are in `vercel.json`.

Not applicable, as there is no server, database or login: SQL injection, CSRF, BOLA/IDOR, row-level security, password hashing, MFA, JWT and API key secrets, server permissions, webhooks, rate limiting.

## Limits
No undo. Orbits are simplified ellipses without gravity; mass has no effect. Position comes from orbit distance and starting angle. Stars with distance 0 sit at the center. Two tabs editing one universe: the last save wins.

## Test report
Verified: production build; 3 unit tests (round trip, invalid input rejected, unknown keys dropped); preview returns 200 for `/` and `/app`, 404 for an unknown path; `npm audit` found 0 vulnerabilities at install; headless Chromium at 375 px on the preview with the CSP: added a planet, it survived reload, no page errors, external requests or horizontal overflow.

Not verified: Vercel deployment, `npm run dev`, camera gestures, visual rendering, desktop and tablet layouts, export and import through the UI, delete and duplicate flows, keyboard use, real touch devices, large scenes.

The build warns that the Three.js chunk exceeds 500 kB (about 141 kB gzipped).

## Sky and surfaces
Stars come from d3-celestial (`src/sky/`); galaxy shapes are illustrative. Earth and Moon are images; other bodies are generated. To use photographic maps, download 2k textures from solarsystemscope.com/textures (CC BY 4.0, add credit) into `src/textures/`, e.g. `2k_sun.jpg`, `2k_mars.jpg`, then rebuild.
