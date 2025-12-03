/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // ฟอนต์หลักทั้งเว็บ
        sans: ['"Kanit"', 'system-ui', 'sans-serif'],

        // เอาไว้ใช้เฉพาะหัวข้อ (ถ้าอยาก)
        heading: ['"Prompt"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [require("daisyui")],
};
