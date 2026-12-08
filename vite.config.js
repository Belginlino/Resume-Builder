import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: ['pdfjs-dist/build/pdf.worker.entry']
  },
  build: {
    rollupOptions: {
      output: {
        // Split heavy, rarely-changing libraries into long-lived cache chunks
        // so routine app deploys don't force users to re-download them.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'firebase-vendor': ['firebase/app', 'firebase/auth', 'firebase/firestore', 'firebase/storage'],
          'pdf-vendor': ['pdfjs-dist'],
          'export-vendor': ['jspdf', 'html2canvas'],
          'docx-vendor': ['mammoth']
        }
      }
    }
  }
});
