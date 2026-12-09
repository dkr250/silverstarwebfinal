# Silverstar Ltd — Corporate Website, 3D Property Studio & Admin Dashboard

Corporate web platform and interactive 3D property walkthrough prototype for **Silverstar Ltd** (Kigali, Rwanda) — *"Building tomorrow, today."*

## Technology Stack

- **React 19** + **TypeScript**
- **Vite** + **Tailwind CSS v4**
- **Babylon.js** (`@babylonjs/core` & `@babylonjs/loaders`) for real-time 3D building exterior, first-person apartment walkthrough, and day/night lighting control
- **Lucide React** icons

## Running Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Building for Production (ALL-INKL Hosting)

To generate the production static bundle:

```bash
npm run build
```

This outputs the complete static website into the `dist/` directory.

### Uploading to ALL-INKL
1. Run `npm run build` locally.
2. Connect to your ALL-INKL webspace via FTP/SFTP or the KAS WebFTP tool.
3. Upload the **contents** of the `dist/` folder into your domain's document root (e.g. `/www/htdocs/.../`).
4. Because navigation uses hash routes (`#/about`, `#/projects`, `#/3d-experience`, `#/admin/login`), all subpages and browser refreshes work out of the box on Apache without additional `.htaccess` rewrite configuration.

## Administrator Dashboard (Stage 1 Prototype)

Access the Administrator Login via the **Administrator Dashboard** link in the website footer or directly at `#/admin/login`.

- **Demo Email:** `admin@silverstar.rw`
- **Demo Password:** `Silverstar2026!`

> **Security Notice:** These are temporary demonstration credentials using browser `sessionStorage` and `localStorage` for Stage 1 prototyping only. Do not treat client-side storage as production security.

## Data Layer Architecture (Ready for Stage 2 Database)

All persistence logic is isolated in `src/services/dataRepository.ts` behind the `SilverstarDataRepository` interface and consumed via `src/context/SiteDataContext.tsx`.

- **Stage 1 (Current):** Local browser storage (`localStorage`) retains draft edits, published snapshots, uploaded media, 3D configurations, and contact enquiries across sessions.
- **Stage 2 (Future):** Implement `SilverstarDataRepository` against your backend API/database without modifying any UI pages or 3D components.
