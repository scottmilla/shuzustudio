/**
 * The catalogue. Every piece of furniture on the site lives here.
 *
 * To add a piece: drop its photos in /public/furniture/<slug>/, add an entry below,
 * and point `model` at either a procedural model (components/three/models) or a .glb scan.
 * Keep entries serializable (no functions): they are passed from server to client components.
 */

export type Photo = { src: string; alt: string; width: number; height: number };

export type PieceModel =
  /** a hand-modelled piece in code, registered in components/three/models/index.ts */
  | {
      kind: "procedural";
      id:
        | "yaki-sugi-side-table"
        | "walnut-lift-top-coffee-table"
        | "walnut-yaki-sugi-couch-side-tables"
        | "cedar-yaki-sugi-tv-stand"
        | "cherry-esherick-poster-frame"
        | "travel-tray";
    }
  /** a scanned/exported model in /public, e.g. /furniture/<slug>/model.glb */
  | {
      kind: "glb";
      src: string;
      scale?: number;
      /** metres, for framing the stage: overall height and the longest horizontal side */
      frame?: { height: number; span: number };
    };

export type Piece = {
  slug: string;
  name: string;
  type: string;
  year: number;
  /** leave empty when unknown */
  woods: string[];
  /** leave out when there's nothing to say about the finish */
  finish?: string;
  /** the quick description shown under the 3D model */
  summary: string;
  /** longer notes for the photo page, one paragraph per entry */
  story?: string[];
  /** inches, when known */
  dimensions?: { width: number; depth: number; height: number };
  model: PieceModel;
  photos: Photo[];
  /** future storefront; "retired" is a design no longer made */
  status: "portfolio" | "available" | "sold" | "retired";
  /** a short line shown with the status, e.g. why a design was retired */
  statusNote?: string;
  price?: number;
};

/** a portrait photo at /furniture/<slug>/photo-<n>.jpg */
const photo = (slug: string, n: number, alt: string, width = 1080, height = 1920): Photo => ({
  src: `/furniture/${slug}/photo-${n}.jpg`,
  alt,
  width,
  height,
});
const phone = (slug: string, n: number, alt: string) => photo(slug, n, alt, 1500, 2000);
const video720 = (slug: string, n: number, alt: string) => photo(slug, n, alt, 720, 1280);

export const pieces: Piece[] = [
  {
    slug: "yaki-sugi-side-table",
    name: "Yaki Sugi Side Table",
    type: "Side table",
    year: 2026,
    woods: ["Poplar"],
    finish: "Yaki sugi: charred, brushed and oiled",
    summary: "Poplar wood, yaki sugi treatment. Burned, brushed, and finished with pure tung oil",
    story: [
      "This was a wedding gift for my friend who had hinted at wanting something sleek and sculptural. Now it lives on his side of the bed.",
    ],
    model: { kind: "procedural", id: "yaki-sugi-side-table" },
    photos: [
      phone("yaki-sugi-side-table", 12, "The side table beside a couch in warm light, its octagonal top in front"),
      photo("yaki-sugi-side-table", 10, "The whole table from above, its octagonal top and single front leg", 1080, 1720),
      phone("yaki-sugi-side-table", 14, "From the end, the wide front leg with the two splayed back legs behind it"),
    ],
    status: "portfolio",
  },
  {
    slug: "walnut-lift-top-coffee-table",
    name: "Walnut Lift-Top Coffee Table",
    type: "Coffee table",
    year: 2026,
    woods: ["Walnut"],
    finish: "7 coats of pure tung oil",
    summary: "Live edge walnut, finished with 7 coats of pure tung oil.",
    model: { kind: "procedural", id: "walnut-lift-top-coffee-table" },
    photos: [
      phone("walnut-lift-top-coffee-table", 1, "The coffee table closed in front of a linen sectional"),
      phone("walnut-lift-top-coffee-table", 2, "Closed, with a cat walking past the live edge"),
      phone("walnut-lift-top-coffee-table", 3, "Closed, from low down, light on the live edge"),
      phone("walnut-lift-top-coffee-table", 4, "The top lifted, showing the steel arms and the open box"),
      phone("walnut-lift-top-coffee-table", 5, "Lifted, from across the room"),
      phone("walnut-lift-top-coffee-table", 6, "Lifted, the box boards and the lift arms up close"),
      phone("walnut-lift-top-coffee-table", 7, "Lifted, looking down into the box"),
    ],
    status: "portfolio",
  },
  {
    slug: "cherry-esherick-poster-frame",
    name: "Cherry Frame for Esherick's Spiral Staircase",
    type: "Picture frame",
    year: 2026,
    woods: ["Cherry"],
    summary: "A custom frame for a poster of Wharton Esherick's spiral staircase, made from cherry wood scraps.",
    model: { kind: "procedural", id: "cherry-esherick-poster-frame" },
    photos: [
      phone("cherry-esherick-poster-frame", 1, "The cherry frame on the wall, its stiles running past the rails at top and bottom"),
      phone("cherry-esherick-poster-frame", 2, "The frame from the side, beside a doorway"),
    ],
    status: "portfolio",
  },
  {
    slug: "walnut-yaki-sugi-couch-side-tables",
    name: "Walnut & Yaki Sugi Couch Side Tables",
    type: "Couch side tables, a pair",
    year: 2026,
    woods: ["Walnut", "Pine"],
    finish: "Yaki sugi base",
    summary: "Two couch side tables, walnut top, yaki sugi pine on bottom.",
    model: { kind: "procedural", id: "walnut-yaki-sugi-couch-side-tables" },
    photos: [
      video720("walnut-yaki-sugi-couch-side-tables", 1, "One of the side tables from the end, the faceted pine slab under the walnut top"),
      video720("walnut-yaki-sugi-couch-side-tables", 2, "Three-quarter view beside the couch"),
      video720("walnut-yaki-sugi-couch-side-tables", 3, "Both slabs seen from the corner"),
      video720("walnut-yaki-sugi-couch-side-tables", 4, "The long side, with a lamp on the walnut top"),
      video720("walnut-yaki-sugi-couch-side-tables", 5, "From above, the walnut grain and clipped corners"),
      video720("walnut-yaki-sugi-couch-side-tables", 6, "The slabs from the front corner"),
      video720("walnut-yaki-sugi-couch-side-tables", 7, "Looking down the side of the couch at the table"),
      video720("walnut-yaki-sugi-couch-side-tables", 8, "The table tucked in at the end of the couch"),
    ],
    status: "retired",
    statusNote: "Design deprecated (structural flaws)",
  },
  {
    slug: "cedar-yaki-sugi-tv-stand",
    name: "Cedar Yaki Sugi TV Stand",
    type: "TV stand",
    year: 2026,
    woods: ["Cedar"],
    finish: "Yaki sugi top, steel legs",
    summary: "Cedar yaki sugi tv stand on metal legs.",
    model: { kind: "procedural", id: "cedar-yaki-sugi-tv-stand" },
    photos: [
      phone("cedar-yaki-sugi-tv-stand", 1, "The long live-edge cedar slab under a television, charred black with golden edges"),
      phone("cedar-yaki-sugi-tv-stand", 2, "From the end, the steel trapezoid legs and the wandering live edge"),
    ],
    status: "portfolio",
  },
  {
    slug: "travel-tray",
    name: "Travel Tray",
    type: "Tray",
    year: 2026,
    woods: ["Red oak", "Walnut", "Poplar"],
    summary: "A travel tray with raised edges and two rough-hewn handles, pinned together with wooden dowels.",
    model: { kind: "procedural", id: "travel-tray" },
    photos: [
      photo("travel-tray", 1, "The travel tray on a table, pale strips along its long edges and a dark handle at each end", 1080, 810),
      photo("travel-tray", 2, "One of the dark, rough-hewn handles, with a dowel end showing in its outer face", 1080, 930),
      photo("travel-tray", 3, "Along the front edge, the pale strip pinned with two dowels", 1080, 1200),
    ],
    status: "portfolio",
  },
];

export const getPiece = (slug: string) => pieces.find((p) => p.slug === slug);
