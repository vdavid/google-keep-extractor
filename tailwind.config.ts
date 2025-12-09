import type { Config } from 'tailwindcss'

export default {
    content: ['./src/**/*.{html,ts}'],
    darkMode: 'media',
    theme: {
        extend: {
            colors: {
                // Google Keep note colors
                coral: '#faafa8',
                peach: '#f39f76',
                sand: '#fff8b8',
                mint: '#e2f6d3',
                sage: '#b4ddd3',
                fog: '#d4e4ed',
                storm: '#aeccdc',
                dusk: '#d3bfdb',
                blossom: '#f6e2dd',
                clay: '#e9e3d4',
                chalk: '#efeff1',
                // Google dark mode
                'keep-bg-dark': '#202124',
                'keep-text-dark': '#e8eaed',
                'keep-secondary-dark': '#9aa0a6',
                'keep-border-dark': '#5f6368',
                'keep-hover-dark': '#3c4043',
                'keep-hover-light-dark': '#4a4f54',
                'keep-active-dark': '#565c63',
            },
            fontFamily: {
                sans: ['-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'Roboto', 'sans-serif'],
            },
        },
    },
    plugins: [],
} satisfies Config
