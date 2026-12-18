# Forma — 3D product store

A demo online store where every product can be rotated, zoomed and recoloured in real-time 3D.
Built as a portfolio project with Next.js, TypeScript and React Three Fiber.

**Live demo:** https://forma-3d-store-weld.vercel.app

## Features

- **Cinematic hero** — a dark studio stage with a reflective floor, a glowing plinth, bloom and ambient occlusion. Products swap with a smooth spin-and-scale and the camera follows the pointer.
- **Studio-quality rendering** — real HDRI studio light (CC0, Poly Haven), ACES tone mapping and post-processing (N8AO, bloom, vignette) via `@react-three/postprocessing`, with lighter settings on phones.
- **Scroll story** — a pinned section where scrolling turns the Arc chair, recolours it, and then pulls it apart into its parts (an exploded view), with text steps that follow along.
- **Smooth scrolling and motion** — Lenis smooth scroll, a 3D loader with progress, headline and section reveal animations, page fade transitions, and a ripple on the floor when a colour changes. All motion is reduced when the system asks for less motion.
- **Real-looking materials made in code** — procedural canvas textures for bouclé fabric, speaker knit, wood grain, brushed metal and speckled glaze, used with physical materials (sheen, clearcoat).
- **Live 3D on every product page** — drag to rotate, scroll or pinch to zoom, auto-rotate toggle, reset view.
- **Colour variants repaint the 3D model** instantly, on the product page and right on catalog cards.
- **Catalog with live 3D cards** — twelve products spin in one shared WebGL canvas (`drei` `<View>`), so the grid stays fast and never hits the browser's WebGL context limit.
- **Search, category filters, price slider, "on sale" toggle and sorting**, all kept in the URL so a filtered view can be shared.
- **Cart** in a slide-over drawer and on its own page, saved in `localStorage`, with quantity controls and a free-shipping progress bar.
- **Checkout** with form validation and delivery options, ending on an order confirmation page. No real payment is taken.
- **Light and dark theme**, responsive layout from phone to desktop, keyboard and screen-reader friendly controls.
- **No downloaded 3D models** — every product (lamp, chair, speaker, clock with real-time hands…) is built in code; the only asset is one small studio HDRI.

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Next.js 15 (App Router, static generation), React 19, TypeScript |
| 3D | three.js, @react-three/fiber, @react-three/drei, @react-three/postprocessing |
| Styling | Tailwind CSS v4, shadcn-style components, class-variance-authority |
| Motion | Lenis smooth scroll, CSS keyframe animations |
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
The studio HDRI is from [Poly Haven](https://polyhaven.com) (CC0), via `@pmndrs/assets`.
