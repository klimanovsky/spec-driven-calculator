import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App.tsx';
import { applyTheme, browserStorage, readStoredTheme } from './ui/theme.ts';
import './index.css';

const root = document.getElementById('root');
if (root === null) {
  throw new Error('Missing #root element in index.html');
}
// Apply the stored theme before the first render (NFR-27, ADR-0011). createRoot().render commits
// asynchronously, so the browser may paint once before useTheme's layout effect runs; without this
// line that frame would show the OS scheme, not the stored one. useTheme then owns every change
// (review R2: kept on purpose; both paths go through browserStorage).
const storage = browserStorage();
applyTheme(readStoredTheme(storage), document.documentElement, storage);
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
