# Studio Shuzu

Furniture portfolio, and later a storefront. You land on a banner photo. Scroll down and the page opens into an astral sky, where each piece floats as a 3D model you can turn. Tap a piece to see its real photographs.

Built with Next.js 16 (App Router), React 19, Tailwind 4 and react-three-fiber. It uses the same anthroposophical look as our other apps: Lutz Baar's Antropos and Baar Sophia type, Goetheanum window colours laid on as lasur glazes, and soft, uneven corners instead of right angles.

```bash
npm install
npm run dev     # http://localhost:3000
```

## Layout

| Path | What it is |
| --- | --- |
| `lib/furniture.ts` | The catalogue. Every piece, its description, photos and model |
| `app/page.tsx` | Banner, then one showcase per piece in the sky |
| `app/furniture/[slug]/page.tsx` | A piece's photo page |
| `components/ui/` | Hero, header, tags |
| `components/furniture/` | `PieceShowcase` (model + description), `PhotoGallery` (grid + lightbox) |
| `components/three/AstralSky.tsx` | The fixed cloud shader behind the page, driven by scroll |
| `components/three/PieceStage.tsx` | A piece's turnable stage. Drag rotates it, a tap opens the photo page |
| `components/three/models/` | Hand-modelled pieces, plus the registry that also loads `.glb` scans |
| `components/three/charredWood.ts` | Procedural yaki sugi texture |

## Adding a piece

1. Put photos in `public/furniture/<slug>/`.
2. Add an entry to `pieces` in `lib/furniture.ts`, with a `summary` (shown under the model) and `photos`.
3. Give it a model:
   - **Scan or export** (Polycam, Luma, Blender…): save it as `public/furniture/<slug>/model.glb` and set `model: { kind: "glb", src: "/furniture/<slug>/model.glb" }`. Put the model's origin at floor level, centred, in metres.
   - **Model it in code**: add a component to `components/three/models/` and register it in `models/index.tsx`.

The current photos of the yaki sugi side table are stills from the turnaround video. Swap them for real photos when you have them.

## Contact form

`/contact` emails you through your own Gmail, from the server. Set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in `.env.local`, and the same two on Vercel (see `.env.example`). The app password needs 2-Step Verification: https://myaccount.google.com/apppasswords. Without it the form tells visitors the message couldn't be sent.
