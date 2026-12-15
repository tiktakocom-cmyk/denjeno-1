/**
 * Design tokens for the static Tailwind build.
 * Keep in sync with the compiled utilities in assets/css/site.css.
 */
module.exports = {
  content: [
    "./*.html",
    "./about/**/*.html",
    "./services/**/*.html",
    "./portfolio/**/*.html",
    "./magazine/**/*.html",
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
      }
    }
  },
  plugins: []
};
