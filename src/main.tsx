// Author: Victor Ibhafidon
// Date: 26 Dec 2026
// Purpose: Application entry point.
// Connections: src/App.tsx, src/store.tsx, src/styles.css.
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { StoreProvider } from './store';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StoreProvider>
      <App />
    </StoreProvider>
  </StrictMode>,
);
