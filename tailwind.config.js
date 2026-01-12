/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'primary-blue': '#3B82F6',
        'primary-green': '#10B981',
        'primary-purple': '#8B5CF6',
        'bg-light': '#F9FAFB',
        'text-dark': '#1F2937',
        'text-gray': '#6B7280',
        'listening': '#3B82F6',
        'reading': '#10B981',
        'writing': '#F59E0B',
        'speaking': '#EF4444',
      },
    },
  },
  plugins: [],
}

