// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Vite and Vitest configuration.
// Connections: index.html entry, src/main.tsx, tests/.
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
