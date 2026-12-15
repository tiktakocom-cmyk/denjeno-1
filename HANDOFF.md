# Handoff — denjeno-1
- Branch: arena/59a0fcbb-denjeno-1 (only writable). PRs #1–#20 merged (last: PR #20 portraits Reza Sadeghi & Ehsan Khajehamiri).
- Site: 19-page static Stitch design, local Tailwind build, images/ webp.
- Recent fixes: about "کارنامه اجرایی" cards → میکامال کیش (mikamal-kish.webp), رضا صادقی (reza-sadeghi-portrait.webp), خواجه‌امیری (ehsan-khajehamiri-portrait.webp). Remaining wrong: "چهل‌واحدی نفت" card uses taha-stage-1.webp (wrong, needs real photo).
- AI-detection audit: suspect images left: closet.webp (0.67, services + magazine), workspace.webp (0.37, unused), pasdaran-collage-before (0.29, real collage), wardrobe.webp (0.24), folding-bed-closed (0.20, 3 pages). Detector: /tmp/lingshu model (may vanish on new session).
- Tests: node /tmp/work/test_site.js (may vanish on new session).
- Never commit google_drive/ folder.
