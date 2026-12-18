export type Category = "lighting" | "furniture" | "decor" | "audio" | "kitchen";

export type ModelKind =
  | "lamp"
  | "vase"
  | "speaker"
  | "chair"
  | "mug"
  | "planter"
  | "clock"
  | "headphones"
  | "sideTable"
  | "pendant"
  | "bowl"
  | "shelf";

export type ColorOption = {
  name: string;
  hex: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  category: Category;
  price: number;
  compareAt?: number;
  rating: number;
  reviews: number;
  colors: ColorOption[];
  /** Secondary material colour (wood, metal, cord...) */
  accent: string;
  model: ModelKind;
  material: string;
  dimensions: string;
  features: string[];
  isNew?: boolean;
  featured?: boolean;
};

export const categories: { id: Category; label: string }[] = [
  { id: "lighting", label: "Lighting" },
  { id: "furniture", label: "Furniture" },
  { id: "decor", label: "Decor" },
  { id: "audio", label: "Audio" },
  { id: "kitchen", label: "Kitchen" },
];

export const categoryLabel = (id: Category) =>
  categories.find((c) => c.id === id)?.label ?? id;

export const products: Product[] = [
  {
    id: "p01",
    slug: "halo-table-lamp",
    name: "Halo Table Lamp",
    tagline: "Soft dome light for desks and bedsides",
    description:
      "A dome shade on a slim brass stem. Halo spreads a warm, even light that is easy on the eyes in the evening, and the weighted base keeps it steady on any surface.",
    category: "lighting",
    price: 149,
    compareAt: 179,
    rating: 4.8,
    reviews: 214,
    colors: [
      { name: "Clay", hex: "#d9825b" },
      { name: "Sage", hex: "#9bb39a" },
      { name: "Ivory", hex: "#efe7da" },
    ],
    accent: "#c9a46a",
    model: "lamp",
    material: "Powder-coated steel, brushed brass",
    dimensions: "Ø 30 × 46 cm",
    features: ["Dimmable warm LED, 2700K", "Weighted base", "1.8 m fabric cord"],
    featured: true,
  },
  {
    id: "p02",
    slug: "ripple-vase",
    name: "Ripple Vase",
    tagline: "Hand-thrown look, ribbed surface",
    description:
      "Fine ribs run around the whole body and catch the light as you walk past. Wide enough for a full bouquet, narrow enough for a single branch.",
    category: "decor",
    price: 64,
    rating: 4.7,
    reviews: 128,
    colors: [
      { name: "Sand", hex: "#e2cfb3" },
      { name: "Ink", hex: "#2f3a4a" },
      { name: "Terracotta", hex: "#c0643f" },
    ],
    accent: "#ffffff",
    model: "vase",
    material: "Glazed stoneware",
    dimensions: "Ø 18 × 32 cm",
    features: ["Watertight glaze", "Dishwasher safe", "Each piece slightly unique"],
    featured: true,
  },
  {
    id: "p03",
    slug: "orbit-speaker",
    name: "Orbit Speaker",
    tagline: "360° sound in a sphere",
    description:
      "Orbit fills a room evenly from wherever you place it. A metal ring doubles as a handle, and the battery lasts through a long weekend.",
    category: "audio",
    price: 229,
    rating: 4.6,
    reviews: 342,
    colors: [
      { name: "Graphite", hex: "#3a3d42" },
      { name: "Fog", hex: "#c9ccd1" },
      { name: "Coral", hex: "#e36f5c" },
    ],
    accent: "#b8bcc2",
    model: "speaker",
    material: "Acoustic fabric, anodised aluminium",
    dimensions: "Ø 16 × 19 cm",
    features: ["30 h battery", "Bluetooth 5.3", "Splash resistant"],
    isNew: true,
    featured: true,
  },
  {
    id: "p04",
    slug: "arc-lounge-chair",
    name: "Arc Lounge Chair",
    tagline: "Low, deep seat with a curved back",
    description:
      "Arc is made for long reading sessions. The seat is deep and low, the back curves around you, and the solid oak legs are angled for stability.",
    category: "furniture",
    price: 689,
    compareAt: 790,
    rating: 4.9,
    reviews: 87,
    colors: [
      { name: "Oat", hex: "#d8ccb6" },
      { name: "Moss", hex: "#6f7d5c" },
      { name: "Rust", hex: "#a5532f" },
    ],
    accent: "#a0784f",
    model: "chair",
    material: "Bouclé upholstery, solid oak",
    dimensions: "78 × 74 × 72 cm",
    features: ["Removable cover", "Solid oak legs", "Ships flat, tool-free assembly"],
    featured: true,
  },
  {
    id: "p05",
    slug: "stack-mug",
    name: "Stack Mug",
    tagline: "Everyday mug that stacks neatly",
    description:
      "A straight-sided mug with a comfortable loop handle. The shape lets several mugs stack without chipping, which saves space on open shelves.",
    category: "kitchen",
    price: 24,
    rating: 4.5,
    reviews: 506,
    colors: [
      { name: "Cream", hex: "#f1e8d6" },
      { name: "Cobalt", hex: "#2f5aa8" },
      { name: "Olive", hex: "#7c8452" },
    ],
    accent: "#f1e8d6",
    model: "mug",
    material: "Porcelain",
    dimensions: "350 ml",
    features: ["Microwave safe", "Stackable", "Matte outside, gloss inside"],
  },
  {
    id: "p06",
    slug: "pebble-planter",
    name: "Pebble Planter",
    tagline: "Rounded pot with a hidden drip tray",
    description:
      "A soft, rounded planter for small and medium plants. The drip tray sits inside the pot, so water stays off your shelves.",
    category: "decor",
    price: 48,
    rating: 4.6,
    reviews: 173,
    colors: [
      { name: "Stone", hex: "#bdb6aa" },
      { name: "Blush", hex: "#e3b7a7" },
      { name: "Charcoal", hex: "#45464a" },
    ],
    accent: "#5f8f52",
    model: "planter",
    material: "Recycled ceramic",
    dimensions: "Ø 22 × 18 cm",
    features: ["Hidden drip tray", "Drainage hole", "Plant not included"],
    isNew: true,
  },
  {
    id: "p07",
    slug: "totem-desk-clock",
    name: "Totem Desk Clock",
    tagline: "A quiet clock with a sweeping hand",
    description:
      "Totem has a silent sweep movement, so there is no ticking at night. In the 3D view the hands show the real current time.",
    category: "decor",
    price: 89,
    rating: 4.4,
    reviews: 64,
    colors: [
      { name: "Mint", hex: "#a9cfc0" },
      { name: "Lemon", hex: "#e8d27a" },
      { name: "Navy", hex: "#2c3e63" },
    ],
    accent: "#2b2b2b",
    model: "clock",
    material: "Lacquered birch, steel",
    dimensions: "Ø 20 × 24 cm",
    features: ["Silent sweep movement", "AA battery", "Free-standing"],
  },
  {
    id: "p08",
    slug: "loop-headphones",
    name: "Loop Headphones",
    tagline: "Over-ear, noise cancelling, all day",
    description:
      "Memory-foam cushions and a light band make Loop comfortable for a full working day. Noise cancelling turns the open office into a quiet room.",
    category: "audio",
    price: 299,
    compareAt: 349,
    rating: 4.7,
    reviews: 421,
    colors: [
      { name: "Bone", hex: "#e7e0d4" },
      { name: "Black", hex: "#26272b" },
      { name: "Sky", hex: "#8fb3d9" },
    ],
    accent: "#9a9ea6",
    model: "headphones",
    material: "Protein leather, aluminium",
    dimensions: "260 g",
    features: ["Active noise cancelling", "40 h battery", "USB-C fast charge"],
    featured: true,
  },
  {
    id: "p09",
    slug: "prism-side-table",
    name: "Prism Side Table",
    tagline: "Round top on three slim legs",
    description:
      "A small table for a coffee, a book and a lamp. Three legs mean it never wobbles, even on an uneven floor.",
    category: "furniture",
    price: 219,
    rating: 4.6,
    reviews: 59,
    colors: [
      { name: "Walnut", hex: "#7a5236" },
      { name: "Ash", hex: "#d9c4a1" },
      { name: "Black", hex: "#2a2a2c" },
    ],
    accent: "#2a2a2c",
    model: "sideTable",
    material: "Wood veneer, steel",
    dimensions: "Ø 45 × 52 cm",
    features: ["Never wobbles", "Scratch-resistant top", "Felt foot pads"],
  },
  {
    id: "p10",
    slug: "cone-pendant",
    name: "Cone Pendant",
    tagline: "A focused light over the dining table",
    description:
      "Cone throws a focused pool of light down onto the table and keeps the glare out of your eyes. Hang one alone or several in a row.",
    category: "lighting",
    price: 179,
    rating: 4.5,
    reviews: 98,
    colors: [
      { name: "Ochre", hex: "#d49a3a" },
      { name: "Forest", hex: "#3f5e4a" },
      { name: "White", hex: "#f2f0eb" },
    ],
    accent: "#2b2b2b",
    model: "pendant",
    material: "Spun aluminium",
    dimensions: "Ø 32 × 28 cm",
    features: ["Adjustable cord up to 2 m", "E27 bulb", "Matte inside, no glare"],
    isNew: true,
  },
  {
    id: "p11",
    slug: "dune-serving-bowl",
    name: "Dune Serving Bowl",
    tagline: "Wide bowl for salads and fruit",
    description:
      "A wide, shallow bowl with a gentle curve. It looks good empty on the table and holds a salad for six.",
    category: "kitchen",
    price: 58,
    rating: 4.8,
    reviews: 142,
    colors: [
      { name: "Dune", hex: "#d7b98e" },
      { name: "Lagoon", hex: "#4f8f94" },
      { name: "Snow", hex: "#f4f1ea" },
    ],
    accent: "#f4f1ea",
    model: "bowl",
    material: "Stoneware",
    dimensions: "Ø 30 × 10 cm",
    features: ["Serves 4–6", "Dishwasher safe", "Oven safe to 200°C"],
  },
  {
    id: "p12",
    slug: "grid-wall-shelf",
    name: "Grid Wall Shelf",
    tagline: "Modular shelf for small things",
    description:
      "Four open cells for books, plants and small objects. Several units can be hung side by side to grow with your collection.",
    category: "furniture",
    price: 159,
    rating: 4.3,
    reviews: 47,
    colors: [
      { name: "Birch", hex: "#e3cfa8" },
      { name: "Teal", hex: "#2f6f6c" },
      { name: "Sand", hex: "#cdbb9c" },
    ],
    accent: "#d9825b",
    model: "shelf",
    material: "Birch plywood",
    dimensions: "60 × 60 × 20 cm",
    features: ["Modular", "Wall fixings included", "Holds 15 kg per cell"],
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const priceBounds = {
  min: Math.min(...products.map((p) => p.price)),
  max: Math.max(...products.map((p) => p.price)),
};
