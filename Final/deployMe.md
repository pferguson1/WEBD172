# Deploy Frontend to GitHub Pages (WEBD172)

Goal: publish the React frontend so it is reachable at:

- [https://pferguson1.github.io/WEBD172/](https://pferguson1.github.io/WEBD172/)

---

## 1) Confirm your GitHub repository name

Your repository must be named:

- WEBD172

And your GitHub username must be:

- pferguson1

That produces this Pages URL pattern:

- YOUR_USERNAME.github.io/YOUR_REPO/ (URL format)
- [https://pferguson1.github.io/WEBD172/](https://pferguson1.github.io/WEBD172/)

---

## 2) Frontend location in this project

Your frontend is in:

- client/

So all frontend deployment changes apply to the `client` folder.

---

## 3) Set the frontend base path for GitHub Pages

Edit `client/vite.config.js` and set a base path for the repo:

```js
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  base: "/WEBD172/",
  devtools: {
    apply: "serve",
  },
  plugins: [react()],
});
```

Why: GitHub Pages serves project sites from `/WEBD172/`, not `/`.

---

## 4) Point frontend API calls to a public backend

GitHub Pages can only host static frontend files. Your Express + MongoDB backend must be hosted separately (Render, Railway, Fly.io, etc.).

Create this file:

- client/.env.production

With values like:

```env
VITE_USERS_API_BASE=https://<your-backend-domain>/api/users
VITE_COURSES_API_BASE=https://<your-backend-domain>/api/courses
```

Example:

```env
VITE_USERS_API_BASE=https://webd172-api.onrender.com/api/users
VITE_COURSES_API_BASE=https://webd172-api.onrender.com/api/courses
```

Also make sure backend CORS allows:

- [https://pferguson1.github.io](https://pferguson1.github.io)

(For your server, that means adding this origin in `CORS_ORIGINS`.)

---

## 5) Add a GitHub Actions workflow for auto-deploy

Create file:

- `.github/workflows/deploy-frontend.yml`

Paste:

```yml
name: Deploy Frontend to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

jobs:
  build:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: client

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
          cache-dependency-path: client/package-lock.json

      - name: Install deps
        run: npm ci

      - name: Build
        run: npm run build

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: client/dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build

    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

---

## 6) Enable Pages in GitHub settings

In your GitHub repo:

1. Open Settings → Pages.
2. Under Source, choose **GitHub Actions**.
3. Save.

---

## 7) Commit and push

From the project root:

```bash
git add .
git commit -m "Configure GitHub Pages deployment for frontend"
git push origin main
```

Then wait for workflow completion in the **Actions** tab.

---

## 8) Verify deployment

Open:

- [https://pferguson1.github.io/WEBD172/](https://pferguson1.github.io/WEBD172/)

Hard-refresh once (`Ctrl + F5`) after first deployment.

---

## 9) Troubleshooting quick checks

If page is blank or assets 404:

- confirm `base: '/WEBD172/'` in `client/vite.config.js`
- confirm workflow builds from `client` and uploads `client/dist`

If frontend loads but API fails:

- confirm `client/.env.production` has correct backend URLs
- confirm backend is live and supports HTTPS
- confirm backend CORS includes `https://pferguson1.github.io`

If workflow fails:

- ensure `client/package-lock.json` exists
- if missing, run `npm install` in `client` and commit the lock file

---

## 10) Optional local pre-check before push

```bash
cd client
npm install
npm run build
npm run preview
```

Then test `http://localhost:4173/WEBD172/` behavior and API calls.
