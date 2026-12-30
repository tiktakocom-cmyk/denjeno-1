export type Photo = { w: number; h: number; remote: string; srcSet?: string; sizes?: string };

export const PHOTOS = {
  heroAzizi: { w: 1000, h: 563, remote: "images/home-kitchen-neoclassic.webp" },
  cardAzizi: { w: 400, h: 225, remote: "images/home-kitchen-neoclassic.webp" },
  // Match the actual photo content: these two legacy filenames are swapped.
  tileModernKitchen: { w: 512, h: 512, remote: "images/wardrobe-shelves.webp", srcSet: "images/responsive/wardrobe-shelves-480.webp 480w, images/wardrobe-shelves.webp 512w", sizes: "(min-width: 1024px) 180px, 33vw" },
  tileWardrobe: { w: 512, h: 288, remote: "images/modern-kitchen-project.webp", srcSet: "images/responsive/modern-kitchen-project-480.webp 480w, images/modern-kitchen-project.webp 512w", sizes: "(min-width: 1024px) 180px, 33vw" },
  iranGallery: { w: 400, h: 225, remote: "images/iran-gallery-amt-display.webp", srcSet: "images/responsive/iran-gallery-amt-display-480.webp 480w, images/iran-gallery-amt-display.webp 1000w", sizes: "(min-width: 1024px) 180px, 33vw" },
  fereshtehBefore1: { w: 640, h: 1138, remote: "images/home-renovation-before.webp" },
  fereshtehAfter1: { w: 640, h: 853, remote: "images/fereshteh-after-1.webp" },
  fereshtehBefore2: { w: 640, h: 1138, remote: "images/fereshteh-before-2.webp" },
  fereshtehAfter2: { w: 640, h: 842, remote: "images/home-renovation-after.webp" },
  taha: { w: 400, h: 318, remote: "images/taha-stage-4.webp" },
  damavand: { w: 400, h: 533, remote: "images/damavand-brick-arch.webp" },
  foldingBed: { w: 400, h: 300, remote: "images/folding-bed-closed.webp" },
  mehrshahr: { w: 400, h: 300, remote: "images/mehrshahr-kitchen-full.webp" },
  pasdaranBefore1: { w: 400, h: 285, remote: "images/pasdaran-collage-before.webp" },
  pasdaranAfter1: { w: 400, h: 314, remote: "images/pasdaran-collage-after.webp" },
  pasdaranBefore2: { w: 400, h: 225, remote: "images/pasdaran-opening-before.webp" },
  pasdaranAfter2: { w: 400, h: 299, remote: "images/pasdaran-open-after.webp" },
} satisfies Record<string, Photo>;
