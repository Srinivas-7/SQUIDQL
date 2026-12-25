/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  // Kit classes (index.css) are sometimes built dynamically,
  // e.g. `nb-diff-${difficulty}`, so keep them all.
  safelist: [{ pattern: /^nb-/ }],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)'],
        mono: ['var(--font-code)'],
      },
    },
  },
  plugins: [],
}