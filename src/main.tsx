import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/tokens.css';
import './styles/globals.css';
import './styles/sections.css';
import './styles/telemetry-dots.css';
import './styles/sections-flow.css';
import './styles/hero-product.css';
import './styles/differentiators.css';
import './styles/vscode-workflow.css';
import './styles/legal.css';
import App from './App';

const rootElement = document.getElementById('app');

if (!rootElement) {
  throw new Error('Root element #app was not found in index.html.');
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
