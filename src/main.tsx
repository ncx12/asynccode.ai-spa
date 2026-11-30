import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const rootElement = document.getElementById('app');

if (!rootElement) {
  throw new Error('Brak elementu głównego #app w index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <main aria-label="asyncode.ai" />
  </StrictMode>,
);
