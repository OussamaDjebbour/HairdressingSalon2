/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', 'src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Fraunces', '"Cairo Variable"', 'serif'],
        sans: ['Inter', '"Cairo Variable"', 'sans-serif'],
        arabic: ['"Cairo Variable"', 'sans-serif'],
      },
      colors: {
        // The client page's grounds (html.site): a cool blush pearl, not the admin's cream.
        pearl: {
          50: '#FBF9F8',
          100: '#F4EFEC',
          200: '#E7DFDA',
        },
        cream: {
          50: '#FDFBF8',
          100: '#FAF6F1',
          200: '#F4ECE3',
          300: '#EBDFD0',
          400: '#DCC9B4',
          500: '#C7AC92',
        },
        rose: {
          50: 'rgb(var(--brand-50) / <alpha-value>)',
          100: 'rgb(var(--brand-100) / <alpha-value>)',
          200: 'rgb(var(--brand-200) / <alpha-value>)',
          300: 'rgb(var(--brand-300) / <alpha-value>)',
          400: 'rgb(var(--brand-400) / <alpha-value>)',
          500: 'rgb(var(--brand-500) / <alpha-value>)',
          600: 'rgb(var(--brand-600) / <alpha-value>)',
          700: 'rgb(var(--brand-700) / <alpha-value>)',
          800: 'rgb(var(--brand-800) / <alpha-value>)',
          900: 'rgb(var(--brand-900) / <alpha-value>)',
        },
        gold: {
          50: '#FBF7F0',
          100: '#F5EBD9',
          200: '#E9D5B3',
          300: '#DCBE8C',
          400: '#CDA86A',
          500: '#C2A878',
          600: '#A8895A',
          700: '#856B45',
          800: '#5F4C30',
          900: '#3D311F',
        },
        // WhatsApp actions: a deeper green than WhatsApp's own #25D366, so white text reads (5.3:1).
        whatsapp: {
          DEFAULT: '#1F7A4D',
          dark: '#18613D',
        },
        sage: {
          50: '#F4F7F4',
          100: '#E6EFE6',
          200: '#CDDFCD',
          300: '#A8C9A8',
          400: '#7FAE7F',
          500: '#5C915C',
          600: '#467446',
          700: '#375C37',
          800: '#284228',
          900: '#1A2C1A',
        },
        amber: {
          50: '#FDF8EE',
          100: '#FAEFCF',
          200: '#F4DD9E',
          300: '#EEC768',
          400: '#E8B040',
          500: '#D99A28',
          600: '#B87C1C',
          700: '#8C5D16',
          800: '#5E3E10',
          900: '#3A260A',
        },
        rust: {
          50: '#FCF4F1',
          100: '#F9E5DF',
          200: '#F0C8BC',
          300: '#E4A595',
          400: '#D67E68',
          500: '#C25E47',
          600: '#A04A37',
          700: '#7E3A2B',
          800: '#5C2B20',
          900: '#3B1C15',
        },
      },
      borderRadius: {
        xl: '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      boxShadow: {
        soft: '0 2px 8px -2px rgb(var(--brand-700) / 0.08), 0 1px 3px -1px rgb(var(--brand-700) / 0.06)',
        card: '0 4px 24px -6px rgb(var(--brand-700) / 0.10), 0 2px 6px -2px rgb(var(--brand-700) / 0.06)',
        lift: '0 12px 40px -8px rgb(var(--brand-700) / 0.16), 0 4px 12px -4px rgb(var(--brand-700) / 0.08)',
        glow: '0 0 0 3px rgb(var(--brand-500) / 0.18)',
        inner: 'inset 0 1px 3px -1px rgb(var(--brand-700) / 0.10)',
      },
      spacing: {
        18: '4.5rem',
        22: '5.5rem',
      },
      transitionTimingFunction: {
        silk: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        dialogIn: {
          from: { opacity: 0, transform: 'translateY(0.5rem) scale(0.97)' },
          to: { opacity: 1, transform: 'none' },
        },
        toastIn: {
          from: { opacity: 0, transform: 'translateY(100%)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        toastOut: {
          from: { opacity: 1 },
          to: { opacity: 0 },
        },
        toastSwipeOut: {
          from: { transform: 'translateY(var(--radix-toast-swipe-end-y))' },
          to: { opacity: 0, transform: 'translateY(100%)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.8s ease-in-out infinite',
        fadeIn: 'fadeIn 0.4s ease-out',
        dialogIn: 'dialogIn 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
        toastIn: 'toastIn 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
        toastOut: 'toastOut 0.15s ease-in forwards',
        toastSwipeOut: 'toastSwipeOut 0.15s ease-out forwards',
      },
      // Above the admin sheets (z-50): the confirm dialog, then the toasts.
      zIndex: {
        60: '60',
        70: '70',
      },
    },
  },
  plugins: [],
};
