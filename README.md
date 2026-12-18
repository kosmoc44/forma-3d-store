# Forma — 3D product store

A demo online store where every product can be rotated, zoomed and recoloured in real-time 3D.
Built as a portfolio project with Next.js, TypeScript and React Three Fiber.

**Live demo:** https://forma-3d-store-weld.vercel.app

## Features

- **Editorial 3D hero** — a paragraph of object names; hover (or tap) a name and that product cross-fades in, turning into place and tilting with the pointer. Two scenes render to textures and a shader mixes them. Based on the pmndrs example `dbismut-furniture` (MIT, see Credits).
- **Real product models** — nine detailed glTF models from the Khronos glTF Sample Assets (CC0 / CC BY 4.0): velvet with sheen, brushed copper with anisotropy, iridescent and see-through glass. Compressed to about 5 MB in total with glTF-Transform (meshopt + WebP).
- **Real colour variants** — the sofa and the lounge chair switch between the fabrics stored in their files (`KHR_materials_variants`), on cards and on the product page. three.js does not do this by itself, so `product-model.tsx` loads the variant materials through the glTF parser and swaps them in.
- **Product viewer with baked soft shadows** — `AccumulativeShadows` + `RandomizedLight` from drei, studio HDRI light, auto-rotate, drag to rotate, pinch or scroll to zoom, reset. Based on the pmndrs example `baking-soft-shadows` (MIT).
- **Scroll story** — a pinned section where scrolling turns the Halden sofa a full circle, steps through its five velvets, then moves the camera in close to the fabric.
- **Catalog with live 3D cards** — every card spins its model in one shared WebGL canvas (`drei` `<View>`), so the grid stays fast and never hits the browser's WebGL context limit.
- **Search, category filters, price slider, "on sale" toggle and sorting**, all kept in the URL so a filtered view can be shared.
- **Cart** in a slide-over drawer and on its own page, saved in `localStorage`, with quantity controls and a free-shipping progress bar.
- **Checkout** with form validation and delivery options, ending on an order confirmation page. No real payment is taken.
- **Smooth scrolling and motion** — Lenis smooth scroll, section reveals and page fades; all reduced when the system asks for less motion.
- **Light and dark theme**, responsive layout from phone to desktop, keyboard and screen-reader friendly controls.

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
    three/             model loader with variants, hero cross-fade scene, product viewer, scroll story, shared canvas
    ui/                buttons, inputs, quantity stepper, badges
  lib/products.ts      product catalog data
public/models/         compressed glTF product models (see CREDITS.md)
  store/cart.ts        cart state (Zustand)
```

## Credits

- 3D scenes are based on [pmndrs/examples](https://github.com/pmndrs/examples) (MIT License, Copyright (c) 2024 Poimandres): [`dbismut-furniture`](https://github.com/pmndrs/examples/tree/main/examples/dbismut-furniture) by dbismut for the hero and [`baking-soft-shadows`](https://github.com/pmndrs/examples/tree/main/examples/baking-soft-shadows) for the product viewer. Each ported file says so at the top.
- Product models are from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets), mostly by Eric Chadwick (CC0 1.0 and CC BY 4.0).
- The full list of authors, owners and licences is in [CREDITS.md](./CREDITS.md).

## Notes

Forma is a made-up brand. Product names, prices and reviews are sample data, and the store does not sell the items shown.
The studio HDRI is from [Poly Haven](https://polyhaven.com) (CC0), via `@pmndrs/assets`.
