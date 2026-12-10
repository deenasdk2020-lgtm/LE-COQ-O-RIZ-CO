# LE COQ O'RIZ&CO — Website demo

A responsive, frontend-only restaurant landing page built with Next.js App Router, TypeScript, Tailwind CSS, Motion, GSAP/ScrollTrigger, Lenis and React Three Fiber. There are no API routes, backend, forms, payments, cart or ordering flow.

The hero plays the supplied local restaurant video, with the supplied chicken photo as its poster and reduced-motion fallback. The page includes two ceramic signature plates, a front-facing conveyor moving right to left, selectable formula cards on a moving rope, contact placeholders and a footer. The conveyor has no category or playback controls; hovering, focusing or tapping a plate reveals its category, exact menu name and price, plus clearly marked placeholder details. Reduced-motion mode uses a static belt.

## Brand colors, video and photography

The site palette follows the supplied `Images/logo.jpg`: near-black `#111112`, logo red `#E82030`, white `#FFFFFF` and warm orange `#F09030`. The header and footer render the wordmark as accessible text.

The supplied `Images/Video Project 1.mp4` is copied to `public/videos/rotisserie-hero.mp4` and used in the hero. It is 1920×1080 and about 8 seconds long. Replace `videos.hero` in `data/site.ts` to use another approved local clip.

Local photos are mapped in `data/site.ts`:

- `hero`: `rotisserie-hero.jpeg`
- `wholeRoast`: `whole-roast.jpeg`
- `chickenPortion`: `chicken-portions.jpeg`
- `chickenQuarter`: `roasted-quarter.jpeg`
- `rice`: not supplied; remains a development-only placeholder

Images render through `next/image` in fixed containers with `object-fit: cover`. The signature and conveyor scenes crop the available photos to square textures rather than stretching them. No remote or stock imagery is used.

## Setup and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build and lint

```bash
npm run lint
npm run build
```

## Replace the photography

Local chicken images are mapped in `data/site.ts`:

- `hero`: `rotisserie-hero.jpeg`
- `wholeRoast`: `whole-roast.jpeg`
- `chickenPortion`: `chicken-portions.jpeg`
- `chickenQuarter`: `roasted-quarter.jpeg`
- `rice`: not supplied; remains a placeholder

Images render through `next/image` in fixed containers with `object-fit: cover`. Their square 3D textures use a centered crop instead of stretching. Missing assets show charcoal placeholders with a TODO label during development.

## Replace the 3D scenes

- The signature plate, conveyor and offer-rope scenes are in `components/three/`.
- Map client-approved food photos in `data/site.ts` to apply them as textures on the 3D plates.
- Keep static fallbacks for WebGL-unavailable and reduced-motion users.

## Replace placeholders

- Replace generic signature copy in `data/site.ts` with client-approved wording.
- Update the address, phone and hours placeholders in `data/site.ts`.
- Add the approved Google Maps iframe where indicated in `components/site.tsx`.
- Replace social `#` links with verified profile URLs.
- Confirm final menu and offer information with the restaurant.
- Replace the demo intro timing and wording only if the client approves.

## TODOs and placeholders

- Add a client-approved rice photograph and map it in `data/site.ts`.
- Replace dish details and prices that are still marked for confirmation.
- Confirm address, telephone and opening hours.
- Add approved Google Maps iframe and verified social URLs.
- Confirm menu and offer details before launch.
- Current contact, dish and image copy is clearly identified as placeholder content.
