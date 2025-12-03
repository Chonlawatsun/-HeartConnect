import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc' // หรือ '@vitejs/plugin-react' ถ้าเป็นแบบนั้น
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
})
