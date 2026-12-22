import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // I dati salvati nel browser dipendono dalla porta: meglio un errore che ripartire da zero su un'altra
  server: { port: 5173, strictPort: true },
});
