/**
 * Catalog data. The products are made up for this demo store, but every 3D
 * model is a real, scanned-quality asset from the Khronos glTF Sample Assets
 * (CC0 or CC BY 4.0). See CREDITS.md for each model's author and licence.
 */

export type Category = "seating" | "lighting" | "decor" | "tableware";

/** File name (without .glb) of the model in /public/models. */
export type ModelKind =
  | "lounge-chair"
  | "velvet-sofa"
  | "damask-chair"
  | "silk-pouf"
  | "barn-lamp"
  | "prism-lamp"
  | "potted-plant"
  | "teacup"
  | "olive-dish";

export type ColorOption = {
  name: string;
  hex: string;
  /** Name of the glTF material variant (KHR_materials_variants) that shows this colour. */
  variant?: string;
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
  model: ModelKind;
  material: string;
  dimensions: string;
  features: string[];
  isNew?: boolean;
  featured?: boolean;
};

export const categories: { id: Category; label: string }[] = [
  { id: "seating", label: "Seating" },
  { id: "lighting", label: "Lighting" },
  { id: "decor", label: "Decor" },
  { id: "tableware", label: "Tableware" },
];

export const categoryLabel = (id: Category) => categories.find((c) => c.id === id)?.label ?? id;

export const products: Product[] = [
  {
    id: "p01",
    slug: "halden-velvet-sofa",
    name: "Halden Velvet Sofa",
    tagline: "A long, low curve in soft velvet",
    description:
      "A three-seat sofa with one sweeping curve from arm to arm. The deep velvet catches the light differently from every side, and the slim metal legs keep it looking light in the room.",
    category: "seating",
    price: 1890,
    compareAt: 2190,
    rating: 4.9,
    reviews: 128,
    colors: [
      { name: "Navy", hex: "#2c3f86", variant: "Navy" },
      { name: "Champagne", hex: "#d6c3a0", variant: "Champagne" },
      { name: "Pale Pink", hex: "#e2b2ae", variant: "Pale Pink" },
      { name: "Gray", hex: "#8d8d8f", variant: "Gray" },
      { name: "Black", hex: "#232325", variant: "Black" },
    ],
    model: "velvet-sofa",
    material: "Cotton velvet, steel legs with brass caps",
    dimensions: "219 × 102 × 79 cm",
    features: ["Seats three", "Removable seat cushion covers", "Ships fully assembled"],
    featured: true,
    isNew: true,
  },
  {
    id: "p02",
    slug: "sol-lounge-chair",
    name: "Sol Lounge Chair",
    tagline: "Wide, low and made for slow mornings",
    description:
      "A generous seat and a curved back on splayed wooden legs. The velvet has a soft sheen that shifts as you move around it, so the colour always looks alive.",
    category: "seating",
    price: 489,
    rating: 4.8,
    reviews: 236,
    colors: [
      { name: "Mango", hex: "#d4692c", variant: "Mango Velvet" },
      { name: "Peacock", hex: "#1f5f6b", variant: "Peacock Velvet" },
    ],
    model: "lounge-chair",
    material: "Velvet, stained beech, brass hardware",
    dimensions: "83 × 57 × 69 cm",
    features: ["Foam and fibre seat", "Wood finish matched to each colour", "Easy-clean fabric"],
    featured: true,
  },
  {
    id: "p03",
    slug: "regent-tufted-chair",
    name: "Regent Tufted Chair",
    tagline: "A bold damask print on a classic frame",
    description:
      "The same easy shape as our lounge chair, dressed in a woven damask with a gold pattern. A statement piece for a reading corner or a hallway.",
    category: "seating",
    price: 640,
    rating: 4.6,
    reviews: 54,
    colors: [{ name: "Plum Damask", hex: "#5b2a6a" }],
    model: "damask-chair",
    material: "Woven damask, oak legs",
    dimensions: "83 × 57 × 69 cm",
    features: ["Hand-finished tufting", "Gold thread pattern", "Solid oak legs"],
  },
  {
    id: "p04",
    slug: "lune-silk-pouf",
    name: "Lune Silk Pouf",
    tagline: "A pleated cushion that glows in the light",
    description:
      "Round, low and pleated to a centre button. Shot silk is woven from two colours of thread, so the pouf turns from deep red to violet as the light moves across it.",
    category: "seating",
    price: 249,
    rating: 4.7,
    reviews: 91,
    colors: [{ name: "Shot Silk Ruby", hex: "#8c3150" }],
    model: "silk-pouf",
    material: "Shot silk, cotton filling",
    dimensions: "Ø 61 × 20 cm",
    features: ["Hand-pleated top", "Firm enough to sit on", "Dry clean only"],
    featured: true,
  },
  {
    id: "p05",
    slug: "prism-table-lamp",
    name: "Prism Table Lamp",
    tagline: "A glass globe that shows every colour",
    description:
      "A dark drum shade on a clear glass globe with a thin rainbow film. In daylight the base shimmers, and in the evening the shade throws a warm pool of light.",
    category: "lighting",
    price: 329,
    rating: 4.8,
    reviews: 77,
    colors: [{ name: "Iridescent", hex: "#a9b8cf" }],
    model: "prism-lamp",
    material: "Iridescent glass, linen shade, chrome",
    dimensions: "Ø 30 × 48 cm",
    features: ["Dimmable", "E27 bulb included", "1.8 m fabric cord"],
    featured: true,
    isNew: true,
  },
  {
    id: "p06",
    slug: "ember-wall-lamp",
    name: "Ember Wall Lamp",
    tagline: "A brushed copper sconce for porches and kitchens",
    description:
      "A wide copper shade on a short arm, with a clear glass bulb cover. The brushed metal shows long, soft highlights, and it ages to a deeper tone over time.",
    category: "lighting",
    price: 179,
    compareAt: 209,
    rating: 4.5,
    reviews: 63,
    colors: [{ name: "Brushed Copper", hex: "#b26d43" }],
    model: "barn-lamp",
    material: "Brushed copper, glass",
    dimensions: "19 × 23 × 26 cm",
    features: ["Indoor and covered outdoor use", "Wall plate included", "E27 bulb"],
  },
  {
    id: "p07",
    slug: "fern-terracotta-planter",
    name: "Terracotta Planter",
    tagline: "A round clay pot with a leafy friend",
    description:
      "A hand-thrown terracotta pot, sold with a soft-leaved houseplant ready to go. The unglazed clay breathes, which keeps roots healthy.",
    category: "decor",
    price: 89,
    rating: 4.6,
    reviews: 142,
    colors: [{ name: "Terracotta", hex: "#c06a3d" }],
    model: "potted-plant",
    material: "Unglazed terracotta, live plant",
    dimensions: "Ø 66 × 84 cm with plant",
    features: ["Drainage hole", "Plant care card included", "Each pot is unique"],
  },
  {
    id: "p08",
    slug: "willow-teacup-set",
    name: "Willow Teacup and Saucer",
    tagline: "Fine porcelain with a painted leaf band",
    description:
      "Thin porcelain that lets light through at the rim, with a hand-painted willow pattern and a gold line. For slow tea, or as a small gift.",
    category: "tableware",
    price: 39,
    rating: 4.9,
    reviews: 310,
    colors: [{ name: "Porcelain", hex: "#eee8dc" }],
    model: "teacup",
    material: "Bone china",
    dimensions: "Ø 15 × 7 cm",
    features: ["Dishwasher safe", "Holds 220 ml", "Gift box"],
  },
  {
    id: "p09",
    slug: "aurora-glass-dish",
    name: "Aurora Glass Dish",
    tagline: "A serving dish with a rainbow glass cover",
    description:
      "A wide gold-rimmed plate with a tall glass cloche. The cover has a thin iridescent film, so it changes colour as you walk past the table.",
    category: "tableware",
    price: 119,
    rating: 4.4,
    reviews: 38,
    colors: [{ name: "Iridescent", hex: "#7f8f6b" }],
    model: "olive-dish",
    material: "Iridescent glass, gold leaf rim",
    dimensions: "Ø 46 × 29 cm",
    features: ["Hand wash", "Cover lifts off", "Gold leaf edge"],
    isNew: true,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const priceBounds = {
  min: Math.min(...products.map((p) => p.price)),
  max: Math.max(...products.map((p) => p.price)),
};
