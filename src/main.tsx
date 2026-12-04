import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import { loadPostHtml } from './content';

async function start() {
  const container = document.getElementById('root')!;
  // Blog post bodies are loaded on demand; fetch the current one before hydrating so it matches the prerendered HTML.
  const match = window.location.pathname.match(/^\/blog\/([^/]+\/[^/]+?)\/?$/);
  if (match) await loadPostHtml(decodeURIComponent(match[1]));

  const app = (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
  if (container.firstElementChild) hydrateRoot(container, app);
  else createRoot(container).render(app);
}

start();
