/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx}', // app 目录下所有文件和子目录
    './src/components/**/*.{js,ts,jsx,tsx}' // 如果有独立的 components 目录，也递归扫描
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
