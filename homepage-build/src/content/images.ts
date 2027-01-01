export type Photo = { w: number; h: number; remote: string; srcSet?: string; sizes?: string };

export const PHOTOS = {
  heroMehrshahr: { w: 1008, h: 756, remote: "images/mehrshahr-kitchen-full.webp", srcSet: "images/responsive/mehrshahr-kitchen-full-480.webp 480w, images/mehrshahr-kitchen-full.webp 1008w", sizes: "(min-width: 1200px) 560px, (min-width: 1024px) 47vw, calc(100vw - 32px)" },
  cardAzizi: { w: 400, h: 225, remote: "images/home-kitchen-neoclassic.webp" , srcSet: "images/responsive/home-kitchen-neoclassic-480.webp 480w, images/home-kitchen-neoclassic.webp 1000w", sizes: "(min-width: 1024px) 400px, 92vw" },
  // Match the actual photo content: these two legacy filenames are swapped.
  tileModernKitchen: { w: 512, h: 512, remote: "images/wardrobe-shelves.webp", srcSet: "images/responsive/wardrobe-shelves-480.webp 480w, images/wardrobe-shelves.webp 512w", sizes: "(min-width: 1024px) 180px, 33vw" },
  tileWardrobe: { w: 512, h: 288, remote: "images/modern-kitchen-project.webp", srcSet: "images/responsive/modern-kitchen-project-480.webp 480w, images/modern-kitchen-project.webp 512w", sizes: "(min-width: 1024px) 180px, 33vw" },
  iranGallery: { w: 400, h: 225, remote: "images/iran-gallery-amt-display.webp", srcSet: "images/responsive/iran-gallery-amt-display-480.webp 480w, images/iran-gallery-amt-display.webp 1000w", sizes: "(min-width: 1024px) 180px, 33vw" },
  fereshtehBefore1: { w: 640, h: 1138, remote: "images/home-renovation-before.webp" , srcSet: "images/responsive/home-renovation-before-480.webp 480w, images/home-renovation-before.webp 720w", sizes: "(min-width: 1024px) 400px, 92vw" },
  fereshtehAfter1: { w: 640, h: 853, remote: "images/fereshteh-after-1.webp" , srcSet: "images/responsive/fereshteh-after-1-480.webp 480w, images/fereshteh-after-1.webp 960w", sizes: "(min-width: 1024px) 400px, 92vw" },
  fereshtehBefore2: { w: 640, h: 1138, remote: "images/fereshteh-before-2.webp" , srcSet: "images/responsive/fereshteh-before-2-480.webp 480w, images/fereshteh-before-2.webp 720w", sizes: "(min-width: 1024px) 400px, 92vw" },
  fereshtehAfter2: { w: 640, h: 842, remote: "images/home-renovation-after.webp" , srcSet: "images/responsive/home-renovation-after-480.webp 480w, images/home-renovation-after.webp 942w", sizes: "(min-width: 1024px) 400px, 92vw" },
  taha: { w: 400, h: 318, remote: "images/taha-stage-4.webp" , srcSet: "images/responsive/taha-stage-4-480.webp 480w, images/taha-stage-4.webp 547w", sizes: "(min-width: 1024px) 400px, 92vw" },
  damavand: { w: 400, h: 533, remote: "images/damavand-brick-arch.webp" , srcSet: "images/responsive/damavand-brick-arch-480.webp 480w, images/damavand-brick-arch.webp 750w", sizes: "(min-width: 1024px) 400px, 92vw" },
  foldingBed: { w: 400, h: 300, remote: "images/folding-bed-closed.webp" , srcSet: "images/responsive/folding-bed-closed-480.webp 480w, images/folding-bed-closed.webp 1195w", sizes: "(min-width: 1024px) 400px, 92vw" },
  mehrshahr: { w: 400, h: 300, remote: "images/mehrshahr-kitchen-full.webp" , srcSet: "images/responsive/mehrshahr-kitchen-full-480.webp 480w, images/mehrshahr-kitchen-full.webp 1008w", sizes: "(min-width: 1024px) 400px, 92vw" },
  pasdaranBefore1: { w: 400, h: 285, remote: "images/pasdaran-collage-before.webp" , srcSet: "images/responsive/pasdaran-collage-before-480.webp 480w, images/pasdaran-collage-before.webp 542w", sizes: "(min-width: 1024px) 400px, 92vw" },
  pasdaranAfter1: { w: 400, h: 314, remote: "images/pasdaran-collage-after.webp" , srcSet: "images/responsive/pasdaran-collage-after-480.webp 480w, images/pasdaran-collage-after.webp 494w", sizes: "(min-width: 1024px) 400px, 92vw" },
  pasdaranBefore2: { w: 400, h: 225, remote: "images/pasdaran-opening-before.webp" , srcSet: "images/responsive/pasdaran-opening-before-480.webp 480w, images/pasdaran-opening-before.webp 1280w", sizes: "(min-width: 1024px) 400px, 92vw" },
  pasdaranAfter2: { w: 400, h: 299, remote: "images/pasdaran-open-after.webp" , srcSet: "images/responsive/pasdaran-open-after-480.webp 480w, images/pasdaran-open-after.webp 1160w", sizes: "(min-width: 1024px) 400px, 92vw" },
} satisfies Record<string, Photo>;
