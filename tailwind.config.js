/**
 * Design tokens for the static Tailwind build.
 * Values mirror the existing compiled styles; run npm run build:css after editing.
 */
module.exports = {
  content: [
    "./*.html",
    "./about/**/*.html",
    "./services/**/*.html",
    "./portfolio/**/*.html",
    "./magazine/**/*.html",
    "./cabinet-price/**/*.html",
    "./image-licenses/**/*.html",
    "./post/**/*.html",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        "light-primary": "#1E3A2F",
        "light-on-primary": "#FFFFFF",
        "light-primary-container": "#142820",
        "light-on-primary-container": "#C8DDD3",
        "light-secondary": "#7D602E",
        "light-on-secondary": "#FFFFFF",
        "light-secondary-container": "#C5A267",
        "light-on-secondary-container": "#1E2A23",
        "light-tertiary": "#A8874E",
        "light-tertiary-container": "#8C6D38",
        "light-on-tertiary-container": "#FBF6EC",
        "light-outline": "#B5945B",
        "light-outline-variant": "#DED4C3",
        "light-background": "#FAF7F2",
        "light-surface": "#FAF7F2",
        "light-surface-container": "#F2EEE6",
        "light-surface-container-low": "#F2EEE6",
        "light-surface-container-lowest": "#FFFFFF",
        "light-on-surface": "#1F2421",
        "light-on-surface-variant": "#4A524D",
        "light-inverse-surface": "#1E3A2F",
        "light-inverse-on-surface": "#FAF7F2",
        "light-inverse-primary": "#C8DDD3"
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "page-margin": "24px",
        section: "64px"
      },
      borderRadius: {
        sm: "6px",
        md: "12px",
        lg: "16px",
        xl: "24px"
      },
      fontFamily: {
        display: ["Estedad", "sans-serif"],
        body: ["Vazirmatn", "sans-serif"],
        headline: ["Vazirmatn", "sans-serif"],
        label: ["Vazirmatn", "sans-serif"],
        title: ["Vazirmatn", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"]
      },
      fontSize: {
        "body-lg": ["16px", { lineHeight: "28px", letterSpacing: "0", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "24px", letterSpacing: "0", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0", fontWeight: "600" }],
        "label-sm": ["12px", { lineHeight: "16px", letterSpacing: "0", fontWeight: "500" }],
        "title-lg": ["20px", { lineHeight: "28px", letterSpacing: "0", fontWeight: "700" }],
        "title-md": ["17px", { lineHeight: "26px", letterSpacing: "0", fontWeight: "600" }],
        "headline-lg": ["34px", { lineHeight: "44px", letterSpacing: "0", fontWeight: "700" }],
        "headline-lg-mobile": ["26px", { lineHeight: "34px", letterSpacing: "0", fontWeight: "700" }],
        "headline-md": ["24px", { lineHeight: "34px", letterSpacing: "0", fontWeight: "700" }],
        "display-lg-mobile": ["32px", { lineHeight: "40px", letterSpacing: "0", fontWeight: "400" }],
        "display-lg": ["48px", { lineHeight: "58px", letterSpacing: "0", fontWeight: "400" }],
        "mono-md": ["15px", { lineHeight: "22px", letterSpacing: "0", fontWeight: "500" }]
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "250ms"
      },
      transitionTimingFunction: {
        "state-change": "ease-out"
      }
    }
  },
  plugins: [require("@tailwindcss/forms")]
};
