<div align="center">

# Universe Studio

### Create your universe. Shape your worlds. Explore your imagination.

A local-first 3D solar system editor for building and customizing stars, planets, and moons — right in your browser.

<p>
  <a href="#-features">Features</a> •
  <a href="#-quick-start">Quick Start</a> •
  <a href="#-deployment">Deployment</a> •
  <a href="#-privacy">Privacy</a> •
  <a href="#-known-limitations">Limitations</a>
</p>

![Vite](https://img.shields.io/badge/Vite-powered-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/3D-Three.js-black?logo=threedotjs&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?logo=javascript&logoColor=black)
![Storage](https://img.shields.io/badge/Storage-Local%20Browser-2E8B57)
![License](https://img.shields.io/badge/License-See%20Repository-lightgrey)

</div>

---

## Contents

<details open>
<summary><strong>Open navigation</strong></summary>

- [About](#-about)
- [Features](#-features)
- [Quick Start](#-quick-start)
- [Available Commands](#-available-commands)
- [Deployment](#-deployment)
- [How Your Data Is Stored](#-how-your-data-is-stored)
- [Privacy and Security](#-privacy-and-security)
- [Project Format](#-project-format)
- [Known Limitations](#-known-limitations)
- [Verification](#-verification)
- [Contributing](#-contributing)

</details>

## 🌌 About

Universe Studio is a browser-based 3D editor for creating and managing small, customizable universe projects.

The public landing page is available at `/`, while the editor lives at `/app`. You can create multiple universes, add celestial bodies, customize their properties, and move projects between browsers or devices using import and export.

**The project is local-first:** universe data is stored in your browser rather than uploaded to a project backend.

## ✨ Features

<details open>
<summary><strong>Universe editor</strong></summary>

- Create and manage multiple universe projects.
- Add stars, planets, and moons.
- Customize object names and appearance.
- Adjust supported orbital and physical properties.
- Reopen saved projects in the browser.

</details>

<details>
<summary><strong>3D scene</strong></summary>

- View your celestial objects in a Three.js scene.
- Represent orbital paths using simplified ellipses.
- Customize body colors and surface settings.
- Explore the scene through the available camera controls.

</details>

<details>
<summary><strong>Project portability</strong></summary>

- Import universe project files.
- Export projects as JSON.
- Keep separate universes in browser storage.
- Continue working after a page reload.

</details>

<details>
<summary><strong>Built-in safeguards</strong></summary>

- Imported JSON is validated and rebuilt from recognized fields.
- Unknown fields are discarded during parsing.
- Project size is limited to 500 KB.
- A project can contain up to 200 objects.
- Content Security Policy and security headers are configured for deployment.

</details>

## 🚀 Quick Start

### Requirements

- Node.js **22.12 or newer**
- npm
- Git (optional, for cloning)

### 1. Get the source

```bash
git clone https://github.com/YOUR_USERNAME/universe-studio.git
cd universe-studio
```

Or download the repository as a ZIP and extract it.

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite in your browser. The editor is available at:

```text
http://localhost:5173/app
```

> **Note:** The exact port may change if the default Vite port is already in use.

<details>
<summary><strong>Run on Android using Termux</strong></summary>

Install Node.js and unzip support in Termux:

```bash
pkg update
pkg install nodejs-lts git
```

Move to the directory where you keep your projects, then install and run:

```bash
cd universe-studio
npm install
npm run dev -- --host 0.0.0.0
```

Open the local address shown by Vite in your Android browser.

</details>

<details>
<summary><strong>Windows, macOS, and Linux</strong></summary>

Install Node.js 22.12 or newer from the official Node.js website, then open a terminal in the project folder:

```bash
npm install
npm run dev
```

</details>

## 🧰 Available Commands

| Command | Description |
| --- | --- |
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm test` | Run the data tests |

<details>
<summary><strong>Production build</strong></summary>

```bash
npm run build
npm run preview
```

Vite generates the production files in the `dist` directory.

</details>

## ☁️ Deployment

Universe Studio is configured for Vercel.

<details open>
<summary><strong>Deploy with Vercel</strong></summary>

1. Push the project to a GitHub repository.
2. Open [Vercel](https://vercel.com/new).
3. Select **Add New → Project**.
4. Import the Universe Studio repository.
5. Select **Vite** as the framework preset.
6. Use the following build settings:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | `dist` |

7. Deploy the project.

After deployment, verify the landing page, `/app`, refreshing `/app`, and an unknown route. Also test saving and reopening a universe.

</details>

The included `vercel.json` configures deployment rewrites and response security headers.

## 💾 How Your Data Is Stored

Universe projects are saved in **IndexedDB**, which is storage provided by the browser on the device you are using.

- Projects remain in that browser's local site storage.
- They are not automatically synchronized between devices.
- Clearing the browser's site data can delete saved projects.
- Use the export option to keep a separate backup.
- Import an exported project to restore it.

**Important:** Local browser storage is not the same as permanent file storage. Export important projects regularly.

## 🔐 Privacy and Security

Universe Studio does not require an account or project backend. The current implementation stores universe data in browser IndexedDB and does not intentionally send project data to a remote service.

The project includes:
- Content Security Policy configuration.
- Additional HTTP security headers for deployment.
- JSON import validation.
- Rebuilding imported objects from recognized fields.
- Limits on project size and object count.

Because there is no application server, login system, or remote database, server-side controls such as password hashing, MFA, API authorization, SQL injection protection, and server rate limiting do not apply to this version.

## 🗂️ Project Format

Universe files use a versioned JSON structure.

At the top level, a project contains:

```text
version
id
name
updated
bodies[]
```

Each body stores fields for its identity, type, parent, appearance, size, mass, orbit, and rotation. The supported fields and value ranges are defined in `src/data.js`.

Current import limits:

| Limit | Value |
| --- | ---: |
| Maximum project size | 500 KB |
| Maximum objects | 200 |

## ⚠️ Known Limitations

This is an early version. The current simulation is intentionally simplified.

- No undo or redo.
- Orbits are simplified ellipses; gravity is not simulated.
- Mass does not affect orbital motion.
- Position is based on orbital distance and starting angle.
- A star with distance `0` is placed at the center.
- If the same universe is edited in two tabs, the last save wins.

## 🧪 Verification

The initial build was checked with the following results:

| Check | Result |
| --- | --- |
| Production build | Passed |
| Data tests | 3 passed |
| Production preview for `/` and `/app` | Passed |
| Unknown route response | 404 |
| Mobile-width browser check at 375 px | Passed |
| Add a planet and reload | Passed |
| Browser page errors in that check | None |
| Unexpected external requests in that check | None |
| Horizontal overflow in that check | None |

<details>
<summary><strong>What has not been verified yet?</strong></summary>

- Live Vercel deployment.
- Camera gestures on real touch devices.
- Visual quality of the 3D scene across devices.
- Desktop and tablet layouts.
- Import and export through the complete UI flow.
- Delete and duplicate flows.
- Keyboard accessibility and navigation.
- Performance with large scenes.

The build currently reports that the Three.js chunk exceeds 500 KB before compression (approximately 141 KB gzipped).

</details>

## 🤝 Contributing

Ideas, bug reports, and improvements are welcome. Before opening a pull request:

1. Install dependencies with `npm install`.
2. Run the tests with `npm test`.
3. Verify the production build with `npm run build`.
4. Describe the change and include reproduction steps for bug fixes.

---

<div align="center">

**Build a world of your own.**

[Back to top](#universe-studio)

</div>
