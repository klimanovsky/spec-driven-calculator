import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { applyTheme, readStoredTheme } from './ui/theme.ts';
import './index.css';

const root = document.getElementById('root');
if (root === null) {
  throw new Error('Missing #root element in index.html');
}
// Apply the stored theme before the first render, so the page never shows the other scheme first
// (NFR-27, ADR-0011). useTheme applies it again on every change.
applyTheme(readStoredTheme(localStorage), document.documentElement, localStorage);
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
