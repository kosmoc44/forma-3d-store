"use client";

import dynamic from "next/dynamic";

/*
 * The 3D library is large. These wrappers load it after the page text is on
 * screen, so the words and buttons show up at once and the 3D follows.
 */
export const ViewCanvas = dynamic(() => import("./view-canvas").then((m) => m.ViewCanvas), { ssr: false });
export const ProductThumb = dynamic(() => import("./product-thumb").then((m) => m.ProductThumb), { ssr: false });
