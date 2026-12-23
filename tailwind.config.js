/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sgCream: '#F4ECE4',
        sgSage: '#BDD0CE',
        sgSky: '#639AB8',
        sgMint: '#73B8B2',
        sgPeach: '#EED0BA',
        sgInk: '#3D4648',
      },
    },
  },
  plugins: [],
};
