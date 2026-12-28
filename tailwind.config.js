/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        brand: {
          50: '#F5F0FF',
          100: '#ECE0FF',
          200: '#DAC4FF',
          300: '#BF96FF',
          400: '#9F60FC',
          500: '#8135E8',
          600: '#6D28D9',
          700: '#5B21B6',
          800: '#4C1D95',
          900: '#35106E',
          magenta: '#9C27B0',
          berry: '#813588',
        },
        sun: {
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
        },
        mint: {
          400: '#34D399',
          500: '#10B981',
          600: '#059669',
        },
        skyline: {
          400: '#38BDF8',
          500: '#0EA5E9',
          600: '#0284C7',
        },
        coral: {
          400: '#FB7185',
          500: '#F43F5E',
          600: '#E11D48',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 8px 30px -12px rgba(91, 33, 182, 0.14)',
        card: '0 4px 20px -4px rgba(53, 16, 110, 0.08), 0 1px 3px rgba(53, 16, 110, 0.04)',
        glow: '0 10px 35px -10px rgba(109, 40, 217, 0.45)',
        gold: '0 8px 24px -8px rgba(245, 158, 11, 0.5)',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-14px) rotate(2deg)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        popIn: {
          '0%': { opacity: '0', transform: 'scale(0.92) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(109, 40, 217, 0.35)' },
          '50%': { boxShadow: '0 0 0 10px rgba(109, 40, 217, 0)' },
        },
      },
      animation: {
        float: 'float 4.5s ease-in-out infinite',
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        shimmer: 'shimmer 2.4s linear infinite',
        'pop-in': 'popIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
        'pulse-glow': 'pulseGlow 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
