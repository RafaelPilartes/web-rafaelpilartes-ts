const plugin = require('tailwindcss/plugin')
const {
  semanticColors,
  hexToRgbChannels
} = require('./src/styles/tokens/palette.ts')

// Every semantic colour becomes `--color-<role>` (RGB channels) on :root and a
// utility that reads it, so opacity modifiers (`bg-accent/10`) keep working.
const colorUtilities = Object.fromEntries(
  Object.keys(semanticColors).map(role => [
    role,
    `rgb(var(--color-${role}) / <alpha-value>)`
  ])
)
const colorVariables = Object.fromEntries(
  Object.entries(semanticColors).map(([role, hex]) => [
    `--color-${role}`,
    hexToRgbChannels(hex)
  ])
)

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',

    // Or if using `src` directory:
    './src/**/*.{js,ts,jsx,tsx,mdx}'
  ],
  theme: {
    fontFamily: {
      sans: ['var(--font-inter)', 'sans-serif']
    },
    container: {
      padding: {
        DEFAULT: '15px'
      }
    },
    screens: {
      sm: '640px',
      md: '768px',
      lg: '960px',
      xl: '1200px'
    },
    extend: {
      colors: colorUtilities,
      backgroundImage: {
        site: "url('/images/hero-bg.png')",
        heroImage: "url('/images/hero-bg.png')",
        heroWork:
          'https://colibriwp.com/blog/wp-content/uploads/2018/07/banner-redimensionat.jpg',
        explosion: 'url("/bg-explosion.png")',
        circles: 'url("/bg-circles.png")',
        circleStar: 'url("/circle-star.svg")',
        rafael: 'url("/rafaelPilarteCyber.png")'
        // site: 'url("/site-bg.svg")'
      },
      animation: {
        'spin-slow': 'spin 6s linear infinite'
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
        poppins: [`Poppins`, 'sans-serif'],
        sora: [`Sora`, 'sans-serif']
      }
    }
  },
  container: {
    padding: {
      DEFAULT: '15px'
    }
  },
  plugins: [
    plugin(({ addBase }) => addBase({ ':root': colorVariables })),
    require('flowbite/plugin'),
    require('@tailwindcss/typography')
  ]
}
