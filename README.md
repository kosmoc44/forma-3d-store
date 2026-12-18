# Forma — 3D product store

A demo online store where every product can be rotated, zoomed and recoloured in real-time 3D.
Built as a portfolio project with Next.js, TypeScript and React Three Fiber.

**Live demo:** https://forma-3d-store-weld.vercel.app

## Features

- **Live 3D on every product page** — drag to rotate, scroll or pinch to zoom, auto-rotate toggle, reset view.
- **Colour variants repaint the 3D model** instantly, on the product page and right on catalog cards.
- **Catalog with live 3D cards** — twelve products spin in one shared WebGL canvas (`drei` `<View>`), so the grid stays fast and never hits the browser's WebGL context limit.
- **Search, category filters, price slider, "on sale" toggle and sorting**, all kept in the URL so a filtered view can be shared.
- **Cart** in a slide-over drawer and on its own page, saved in `localStorage`, with quantity controls and a free-shipping progress bar.
- **Checkout** with form validation and delivery options, ending on an order confirmation page. No real payment is taken.
- **Light and dark theme**, responsive layout from phone to desktop, keyboard and screen-reader friendly controls.
- **No downloaded 3D files** — every model (lamp, chair, speaker, clock with real-time hands…) is built in code from simple shapes, and the studio lighting is generated in the scene.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 15 (App Router, static generation), React 19, TypeScript |
| 3D | three.js, @react-three/fiber, @react-three/drei |
| Styling | Tailwind CSS v4, shadcn-style components, class-variance-authority |
| State | Zustand with `persist` |
| Icons | lucide-react |

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

```bash
npm run build   # production build
npm run lint    # ESLint
```

## Project structure

```
src/
  app/                 routes: home, shop, product/[slug], cart, checkout
  components/
    three/             3D models, studio lighting, product viewer, shared canvas
    ui/                buttons, inputs, quantity stepper, badges
  lib/products.ts      product catalog data
  store/cart.ts        cart state (Zustand)
```

## Notes

Forma is a made-up brand. Products, prices and reviews are sample data.
